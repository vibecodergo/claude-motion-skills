/**
 * Morph — shape-to-shape SVG path morph over frames using flubber (point-resampling interpolation).
 *
 * Technique: same as AE "Mask Path" keyframes between differently-sized shapes: flubber resamples both
 * outlines to equal point counts and interpolates, so a star can become a circle becomes a squircle
 * without self-intersection. A sequence of N paths runs morph (expo in-out) → hold → morph …
 *
 * Props: paths (string[] ≥2, all closed), viewBox ["0 0 400 400"], size [400], start [0], morphFrames [22],
 * holdFrames [14], loop [false], ease [expoInOut], fill [vermilion], stroke, strokeWidth [0], maxSegmentLength
 * [6], rotate (deg, spin across the whole morph) [0], wobble (scale pulse 0..0.1 mid-morph) [0.04].
 * Exports `shapePaths` (circle/star/hex/squircle/diamond/plus in a 400×400 box) for convenience.
 */
import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {interpolate as flubber} from 'flubber';
import {E, EaseKey, getEase, TOKENS, clamp} from '../core';

const circ = (cx: number, cy: number, r: number) =>
  `M${cx - r},${cy} A${r},${r} 0 1,1 ${cx + r},${cy} A${r},${r} 0 1,1 ${cx - r},${cy} Z`;
const poly = (n: number, r: number, inner = 1, rot = -Math.PI / 2, cx = 200, cy = 200) => {
  const pts: string[] = [];
  const m = inner === 1 ? n : n * 2;
  for (let i = 0; i < m; i++) {
    const rr = inner === 1 ? r : i % 2 ? r * inner : r;
    const a = rot + (i / m) * Math.PI * 2;
    pts.push(`${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
};
export const shapePaths = {
  circle: circ(200, 200, 150),
  star: poly(5, 170, 0.45),
  hexagon: poly(6, 165),
  diamond: poly(4, 170),
  squircle: 'M200,50 C340,50 350,60 350,200 C350,340 340,350 200,350 C60,350 50,340 50,200 C50,60 60,50 200,50 Z',
  burst: poly(12, 175, 0.62),
  plus: 'M165,50 H235 V165 H350 V235 H235 V350 H165 V235 H50 V165 H165 Z',
};

export type MorphProps = {
  paths: string[];
  viewBox?: string;
  size?: number;
  start?: number;
  morphFrames?: number;
  holdFrames?: number;
  loop?: boolean;
  ease?: EaseKey | ((t: number) => number);
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  maxSegmentLength?: number;
  rotate?: number;
  wobble?: number;
  style?: React.CSSProperties;
};

export const Morph: React.FC<MorphProps> = ({
  paths,
  viewBox = '0 0 400 400',
  size = 400,
  start = 0,
  morphFrames = 22,
  holdFrames = 14,
  loop = false,
  ease,
  fill = TOKENS.vermilion,
  stroke,
  strokeWidth = 0,
  maxSegmentLength = 6,
  rotate = 0,
  wobble = 0.04,
  style,
}) => {
  const frame = useCurrentFrame();
  const interps = useMemo(
    () => paths.map((p, i) => flubber(p, paths[(i + 1) % paths.length], {maxSegmentLength})),
    [paths, maxSegmentLength],
  );
  const easeFn = getEase(ease, 'expoInOut');
  const n = loop ? paths.length : paths.length - 1;
  const cycle = morphFrames + holdFrames;
  let t = Math.max(0, frame - start);
  let seg = Math.floor(t / cycle);
  if (loop) seg = seg % n;
  else seg = Math.min(seg, n); // beyond last: rest on final shape
  const local = loop ? t % cycle : t - Math.floor(t / cycle) * cycle;
  let d: string, mp = 0;
  if (!loop && seg >= n) {
    d = paths[paths.length - 1];
  } else {
    mp = clamp(local / morphFrames);
    d = interps[seg](easeFn(mp));
  }
  const pulse = 1 + wobble * Math.sin(Math.PI * mp);
  const rotDeg = rotate * (seg + easeFn(mp));
  return (
    <svg viewBox={viewBox} width={size} height={size} style={{overflow: 'visible', ...style}}>
      <g transform={`translate(200 200) rotate(${rotDeg}) scale(${pulse}) translate(-200 -200)`}>
        <path d={d} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
      </g>
    </svg>
  );
};
