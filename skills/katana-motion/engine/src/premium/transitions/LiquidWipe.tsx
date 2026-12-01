/**
 * LiquidWipe — a set of noise-wobbling blobs swells out of an origin and swallows the frame, revealing
 * the next scene; an accent-coloured "rim" blob leads the reveal by ~18 % so the edge reads as a liquid
 * ink front rather than a hard mask.
 *
 * Technique: union of N seeded blobs (one compound clip-path, non-zero fill) whose radii grow with staggered
 * expo-in-out; the last blob radius is guaranteed ≥ distance to the farthest corner so p=1 is a full cover.
 * Wobble amplitude fades to 0 at the end so no sliver remains. Uses CSS `clip-path: path()`.
 *
 * Props: origin [{x:.5,y:.5}] (0..1), blobs [5], rimColor [vermilion], rim [true], rimWidth [110 px, peaks mid-wipe],
 * seed [7], wobble [0.13]. Standalone: <LiquidWipe from to start duration=[26]/>.
 * Presentation: liquidWipe(props) for <TransitionSeries.Transition presentation=…/>.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {blobPath} from '../shapes/LiquidBlob';
import {E, TOKENS, hash, clamp} from '../core';
import {makePresentation, makeStandalone, TransBody, useWH} from './common';

export type LiquidWipeOpts = {
  origin?: {x: number; y: number};
  blobs?: number;
  rimColor?: string;
  rim?: boolean;
  rimWidth?: number;
  seed?: number;
  wobble?: number;
};

const field = (W: number, H: number, ox: number, oy: number, p: number, n: number, seed: number, wobble: number, pad = 0) => {
  const far = Math.max(Math.hypot(ox, oy), Math.hypot(W - ox, oy), Math.hypot(ox, H - oy), Math.hypot(W - ox, H - oy));
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = hash(i, seed, 1) * Math.PI * 2;
    const dist = i === 0 ? 0 : (0.06 + hash(i, seed, 2) * 0.2) * far;
    const cx = ox + Math.cos(a) * dist, cy = oy + Math.sin(a) * dist;
    const delay = i === 0 ? 0 : hash(i, seed, 3) * 0.28;
    const pi = E.expoInOut(clamp((p - delay) / (1 - delay)));
    const need = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.25;
    const r = pi * need + pad * Math.min(1, pi * 6 + (i === 0 ? 0.3 : 0));
    if (pi * need + pad < 1) continue;
    const amp = wobble * (1 - pi) ** 0.7 * Math.min(1, pi * 4);
    d += blobPath(cx, cy, r, p * 1.6 + i, seed + i, amp, 10, 1.1);
  }
  return d;
};

const Body: React.FC<TransBody<LiquidWipeOpts>> = ({
  progress, direction, children, origin = {x: 0.5, y: 0.5}, blobs = 5, rimColor = TOKENS.vermilion, rim = true, rimWidth = 110, seed = 7, wobble = 0.13,
}) => {
  const {W, H} = useWH();
  if (direction === 'exiting') return <AbsoluteFill>{children}</AbsoluteFill>;
  if (progress <= 0) return <AbsoluteFill style={{opacity: 0}}>{children}</AbsoluteFill>;
  if (progress >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const ox = origin.x * W, oy = origin.y * H;
  const inner = field(W, H, ox, oy, progress, blobs, seed, wobble);
  const pad = rimWidth * Math.sin(Math.PI * progress) ** 0.8;
  const outer = rim ? field(W, H, ox, oy, progress, blobs, seed, wobble, pad) : '';
  return (
    <AbsoluteFill>
      {rim && <AbsoluteFill style={{background: rimColor, clipPath: `path('${outer}')`}} />}
      <AbsoluteFill style={{clipPath: `path('${inner}')`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const liquidWipe = makePresentation<LiquidWipeOpts>(Body);
export const LiquidWipe = makeStandalone<LiquidWipeOpts>(Body, 26);
