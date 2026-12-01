/**
 * ShatterTransition — the outgoing scene splits into seeded polygon shards that fly apart from an impact
 * point (with rotation, gravity and fade) while the incoming scene settles in underneath.
 *
 * Technique: jittered grid → irregular quads (optionally split into triangles), each a clip-path polygon
 * of the same scene. Shard velocity ∝ 1/(distance to impact) so the crack radiates; stagger by distance so
 * the fracture travels outward over ~6 f. Keep cols×rows ≤ 24 shards: each shard re-renders the scene.
 *
 * Props: cols [5], rows [3], impact [{x:.5,y:.5}], seed [11], power [1], gravity [1400 px/s² equiv],
 * triangles [true], gap (px thin dark edge) [0]. Standalone <ShatterTransition from to start duration=[22]/>;
 * presentation shatterTransition(). The exiting scene is lifted above with zIndex.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {E, TOKENS, hash, clamp, lerp} from '../core';
import {makePresentation, makeStandalone, TransBody, useWH} from './common';

export type ShatterOpts = {
  cols?: number;
  rows?: number;
  impact?: {x: number; y: number};
  seed?: number;
  power?: number;
  gravity?: number;
  triangles?: boolean;
};

type Shard = {pts: [number, number][]; cx: number; cy: number; k: number};

const buildShards = (W: number, H: number, cols: number, rows: number, seed: number, tri: boolean): Shard[] => {
  const grid: [number, number][][] = [];
  for (let r = 0; r <= rows; r++) {
    grid[r] = [];
    for (let c = 0; c <= cols; c++) {
      const edge = r === 0 || r === rows || c === 0 || c === cols;
      const jx = edge && (c === 0 || c === cols) ? 0 : (hash(r * 31 + c, seed, 1) - 0.5) * (W / cols) * 0.7;
      const jy = edge && (r === 0 || r === rows) ? 0 : (hash(r * 31 + c, seed, 2) - 0.5) * (H / rows) * 0.7;
      grid[r][c] = [(c / cols) * W + jx, (r / rows) * H + jy];
    }
  }
  const out: Shard[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const a = grid[r][c], b = grid[r][c + 1], cc = grid[r + 1][c + 1], d = grid[r + 1][c];
      const polys: [number, number][][] = tri ? (hash(r * 7 + c, seed, 9) > 0.5 ? [[a, b, cc], [a, cc, d]] : [[a, b, d], [b, cc, d]]) : [[a, b, cc, d]];
      polys.forEach((pts, i) => {
        const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
        const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
        out.push({pts, cx, cy, k: r * 97 + c * 13 + i});
      });
    }
  return out;
};

const Body: React.FC<TransBody<ShatterOpts>> = ({
  progress, direction, children, cols = 5, rows = 3, impact = {x: 0.5, y: 0.5}, seed = 11, power = 1, gravity = 1, triangles = true,
}) => {
  const {W, H} = useWH();
  const shards = React.useMemo(() => buildShards(W, H, cols, rows, seed, triangles), [W, H, cols, rows, seed, triangles]);
  if (direction === 'entering') {
    // settle: slight scale-down from 1.06 so the new scene "arrives" behind the debris
    const s = lerp(1.06, 1, E.expoOut(progress));
    return <AbsoluteFill style={{transform: `scale(${s})`, opacity: progress <= 0 ? 0 : 1}}>{children}</AbsoluteFill>;
  }
  if (progress <= 0) return <AbsoluteFill style={{zIndex: 5}}>{children}</AbsoluteFill>;
  if (progress >= 1) return null;
  const ix = impact.x * W, iy = impact.y * H;
  const maxD = Math.hypot(W, H);
  return (
    <AbsoluteFill style={{zIndex: 5}}>
      {shards.map((s, i) => {
        const dx = s.cx - ix, dy = s.cy - iy;
        const dist = Math.hypot(dx, dy) || 1;
        const delay = (dist / maxD) * 0.35;
        const p = clamp((progress - delay) / (1 - delay));
        const e = E.expoIn(p) * 0.35 + p * 0.65;
        const v = (0.55 + hash(s.k, seed, 3) * 0.9) * power;
        const tx = (dx / dist) * W * 0.55 * v * e * e * 1.6;
        const ty = (dy / dist) * H * 0.35 * v * e * e * 1.6 + gravity * H * 0.9 * e * e * e;
        const rot = (hash(s.k, seed, 4) - 0.5) * 260 * e;
        const sc = 1 - 0.25 * e;
        const op = 1 - E.quartInOut(clamp((p - 0.55) / 0.45));
        const poly = s.pts.map((p2) => `${p2[0]}px ${p2[1]}px`).join(',');
        return (
          <AbsoluteFill
            key={i}
            style={{clipPath: `polygon(${poly})`, transform: `translate(${tx}px,${ty}px) rotate(${rot}deg) scale(${sc})`, transformOrigin: `${s.cx}px ${s.cy}px`, opacity: op}}
          >
            {children}
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

export const shatterTransition = makePresentation<ShatterOpts>(Body);
export const ShatterTransition = makeStandalone<ShatterOpts>(Body, 22);
void TOKENS;
