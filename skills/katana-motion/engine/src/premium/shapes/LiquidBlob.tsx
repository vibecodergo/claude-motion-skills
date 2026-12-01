/**
 * LiquidBlob — organic blob: a circle whose radius is perturbed by seeded 3-D simplex noise
 * (angle on a unit circle × time), closed with Catmull-Rom→Bézier so it stays silky at any radius.
 *
 * Technique: the "liquid shape layer + wiggle" of motion design, but deterministic. Noise is sampled on
 * a ring (cos θ, sin θ, t) so the loop closes perfectly. `blobPath()` is exported and reused by LiquidWipe.
 *
 * Props: size [600], color [vermilion] or gradient [colorA,colorB], amp [0.18] (radius wobble), speed
 * [0.045] noise travel per frame, points [9], seed [3], start [0] + popFrames [24] (scale-in with
 * overshoot), highlight [true] (specular crescent), stroke/strokeWidth, blur (px, for glow-blob).
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {noise3D} from '@remotion/noise';
import {E, TOKENS, prog, useFilterId} from '../core';

/** Closed smooth path through points (Catmull-Rom → cubic Bézier). */
export const smoothClosed = (pts: [number, number][], tension = 1): string => {
  const n = pts.length;
  let d = `M${pts[0][0].toFixed(2)},${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + ((p2[0] - p0[0]) / 6) * tension, p1[1] + ((p2[1] - p0[1]) / 6) * tension];
    const c2 = [p2[0] - ((p3[0] - p1[0]) / 6) * tension, p2[1] - ((p3[1] - p1[1]) / 6) * tension];
    d += `C${c1[0].toFixed(2)},${c1[1].toFixed(2)} ${c2[0].toFixed(2)},${c2[1].toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }
  return d + 'Z';
};

/** Noise-perturbed circle path. `t` is in noise-time units (frame*speed). */
export const blobPath = (
  cx: number,
  cy: number,
  r: number,
  t: number,
  seed = 3,
  amp = 0.18,
  points = 9,
  freq = 0.9,
): string => {
  const pts: [number, number][] = [];
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2;
    const n = noise3D(String(seed), Math.cos(a) * freq, Math.sin(a) * freq, t);
    const rr = r * (1 + amp * n);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return smoothClosed(pts);
};

export type LiquidBlobProps = {
  size?: number;
  color?: string;
  gradient?: [string, string];
  amp?: number;
  speed?: number;
  points?: number;
  seed?: number;
  start?: number;
  popFrames?: number;
  highlight?: boolean;
  stroke?: string;
  strokeWidth?: number;
  blur?: number;
  style?: React.CSSProperties;
};

export const LiquidBlob: React.FC<LiquidBlobProps> = ({
  size = 600,
  color = TOKENS.vermilion,
  gradient,
  amp = 0.18,
  speed = 0.045,
  points = 9,
  seed = 3,
  start = 0,
  popFrames = 24,
  highlight = true,
  stroke,
  strokeWidth = 0,
  blur = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const gid = useFilterId('lb');
  const s = E.backOut(1.4)(prog(frame, start, popFrames));
  const r = size * 0.36;
  const c = size / 2;
  const t = frame * speed;
  const d = blobPath(c, c, r, t, seed, amp, points);
  const d2 = blobPath(c, c, r * 0.82, t + 3.1, seed + 11, amp * 1.3, points);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{overflow: 'visible', ...style}}>
      <defs>
        <radialGradient id={gid} cx="35%" cy="28%" r="85%">
          <stop offset="0" stopColor={gradient?.[0] ?? color} />
          <stop offset="1" stopColor={gradient?.[1] ?? color} />
        </radialGradient>
        <clipPath id={`${gid}c`}>
          <path d={d} />
        </clipPath>
      </defs>
      <g transform={`translate(${c} ${c}) scale(${Math.max(0, s)}) translate(${-c} ${-c})`} style={blur ? {filter: `blur(${blur}px)`} : undefined}>
        <path d={d} fill={`url(#${gid})`} stroke={stroke} strokeWidth={strokeWidth} />
        {highlight && (
          <g clipPath={`url(#${gid}c)`}>
            <path d={d2} fill="rgba(255,255,255,0.16)" transform={`translate(${-r * 0.22} ${-r * 0.28})`} />
            <path d={d} fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth={r * 0.18} transform={`translate(${r * 0.05} ${r * 0.08})`} />
          </g>
        )}
      </g>
    </svg>
  );
};
