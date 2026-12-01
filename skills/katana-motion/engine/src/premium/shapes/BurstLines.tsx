/**
 * BurstLines — radial speed-line burst on an impact frame (manga / action-title "kaboom" lines).
 *
 * Technique: each line is a tapered triangle with a head and a tail radius; the head races outward on an
 * expo-out while the tail follows 35 % later on quart-out, so the line "shoots" and then gets swallowed.
 * Seeded angle/length/width variation breaks the mechanical look. Multiple impacts allowed.
 *
 * Props: at [0] impact frame(s) number | number[], x/y [960/540 centre], count [56], innerR [140],
 * outerR [1300], maxLen [0.55 of travel], width [14 px at base], duration [11 f], color [paper],
 * opacity [0.9], seed [5], skipAngle (deg gap, e.g. to leave headline space) [0], rotate [0].
 */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {E, hash, prog, TOKENS} from '../core';

export type BurstLinesProps = {
  at?: number | number[];
  x?: number;
  y?: number;
  count?: number;
  innerR?: number;
  outerR?: number;
  width?: number;
  duration?: number;
  color?: string;
  opacity?: number;
  seed?: number;
  rotate?: number;
  style?: React.CSSProperties;
};

export const BurstLines: React.FC<BurstLinesProps> = ({
  at = 0,
  x,
  y,
  count = 56,
  innerR = 140,
  outerR = 1300,
  width = 14,
  duration = 11,
  color = TOKENS.paper,
  opacity = 0.9,
  seed = 5,
  rotate = 0,
  style,
}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const cx = x ?? W / 2, cy = y ?? H / 2;
  const hits = Array.isArray(at) ? at : [at];
  const out: React.ReactNode[] = [];
  hits.forEach((hit, hi) => {
    const p = prog(frame, hit, duration);
    if (frame < hit || p >= 1) return;
    for (let i = 0; i < count; i++) {
      const a = ((i + (hash(i, seed + hi, 1) - 0.5) * 0.9) / count) * Math.PI * 2 + (rotate * Math.PI) / 180;
      const lenK = 0.35 + hash(i, seed + hi, 2) * 0.65;
      const lag = 0.28 + hash(i, seed + hi, 3) * 0.2;
      const pr = Math.min(1, p / (1 - lag * 0.5));
      const head = innerR + (outerR - innerR) * E.expoOut(clamp01(pr)) * lenK;
      const tailP = clamp01((p - lag) / (1 - lag));
      const tail = innerR + (head - innerR) * E.quartOut(tailP) * 0.995;
      if (head - tail < 2) continue;
      const w = (width * (0.4 + hash(i, seed + hi, 4))) / 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const pa = [cx + ca * head, cy + sa * head];
      const pb = [cx + ca * tail - sa * w, cy + sa * tail + ca * w];
      const pc = [cx + ca * tail + sa * w, cy + sa * tail - ca * w];
      out.push(<polygon key={`${hi}-${i}`} points={`${pa} ${pb} ${pc}`} />);
    }
  });
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none', ...style}}>
      <g fill={color} opacity={opacity}>
        {out}
      </g>
    </svg>
  );
};
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
