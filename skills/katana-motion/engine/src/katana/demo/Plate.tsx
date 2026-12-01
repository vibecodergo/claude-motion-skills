/**
 * Demo plate + subject placeholders (self-contained, frame-pure). The subject is a separate alpha layer
 * (magenta hair, teal jacket) so outline / accent-key / cut-out layers have something real to work on.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {hash} from '../util';

export const PLATE_PALETTES: [string, string, string][] = [
  ['#1c3a5e', '#f0a33c', '#e8f1ff'],
  ['#0f5c4d', '#d9f2a4', '#fff7d6'],
  ['#2a2a72', '#59c3ff', '#ffe1a8'],
  ['#7a3b10', '#ffd27a', '#fff3da'],
  ['#12304a', '#6ee0c6', '#f2ffee'],
  ['#3b2f6e', '#ffb35c', '#ffeede'],
];

export const DemoPlate: React.FC<{seed?: number; pal?: number}> = ({seed = 0, pal = 0}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const [a, b, c] = PLATE_PALETTES[pal % PLATE_PALETTES.length];
  const t = frame + seed * 13;
  return (
    <AbsoluteFill style={{background: `linear-gradient(${165 + hash(seed, 1) * 30}deg, ${a}, ${b})`, overflow: 'hidden'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <circle cx={W * (0.2 + hash(seed, 2) * 0.6)} cy={H * 0.2} r={W * 0.2} fill={c} opacity={0.9} />
        {Array.from({length: 9}).map((_, i) => {
          const bw = W / 6;
          const bh = H * (0.16 + hash(seed, i, 3) * 0.3);
          const x = ((i * bw * 0.85 - t * (1.5 + (i % 3))) % (W + bw)) - bw * 0.4;
          return <rect key={i} x={x < -bw ? x + W + bw : x} y={H * 0.78 - bh} width={bw * 0.8} height={bh} fill="#0b0f1a" opacity={0.78} />;
        })}
        <rect x={0} y={H * 0.78} width={W} height={H * 0.22} fill="#05070d" opacity={0.85} />
        {Array.from({length: 6}).map((_, i) => (
          <line key={i} x1={0} x2={W} y1={H * (0.82 + i * 0.03)} y2={H * (0.82 + i * 0.03)} stroke={c} strokeOpacity={0.25} strokeWidth={3} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const DemoSubject: React.FC<{seed?: number}> = ({seed = 0}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const t = frame / 30 + seed;
  const cx = W * (0.5 + 0.05 * Math.sin(t * 1.6));
  const cy = H * (0.5 + 0.012 * Math.cos(t * 2.3));
  const r = W * 0.17;
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {/* body */}
        <path d={`M${cx - r * 1.5},${cy + r * 3.4} C${cx - r * 1.6},${cy + r * 1.3} ${cx - r * 0.9},${cy + r * 0.9} ${cx},${cy + r * 0.9} C${cx + r * 0.9},${cy + r * 0.9} ${cx + r * 1.6},${cy + r * 1.3} ${cx + r * 1.5},${cy + r * 3.4}Z`} fill="#18b0a6" />
        <path d={`M${cx - r * 0.45},${cy + r * 0.9} L${cx},${cy + r * 1.8} L${cx + r * 0.45},${cy + r * 0.9}Z`} fill="#f4f1ea" />
        {/* neck + head */}
        <rect x={cx - r * 0.28} y={cy + r * 0.45} width={r * 0.56} height={r * 0.6} fill="#e9b48f" />
        <ellipse cx={cx} cy={cy} rx={r * 0.78} ry={r * 0.95} fill="#f1c4a2" />
        {/* hair (magenta accent) */}
        <path d={`M${cx - r * 0.95},${cy + r * 0.2} C${cx - r * 1.1},${cy - r * 1.3} ${cx + r * 1.1},${cy - r * 1.3} ${cx + r * 0.95},${cy + r * 0.2} C${cx + r * 0.75},${cy - r * 0.35} ${cx + r * 0.3},${cy - r * 0.62} ${cx - r * 0.1},${cy - r * 0.6} C${cx - r * 0.5},${cy - r * 0.55} ${cx - r * 0.8},${cy - r * 0.3} ${cx - r * 0.95},${cy + r * 0.2}Z`} fill="#e8329a" />
        <path d={`M${cx - r * 0.95},${cy + r * 0.2} C${cx - r * 1.15},${cy + r * 1.1} ${cx - r * 0.9},${cy + r * 1.6} ${cx - r * 0.7},${cy + r * 1.8} L${cx - r * 0.6},${cy + r * 0.3}Z`} fill="#e8329a" />
        {/* face */}
        <ellipse cx={cx - r * 0.3} cy={cy + r * 0.05} rx={r * 0.09} ry={r * 0.12} fill="#2a1a20" />
        <ellipse cx={cx + r * 0.3} cy={cy + r * 0.05} rx={r * 0.09} ry={r * 0.12} fill="#2a1a20" />
        <path d={`M${cx - r * 0.22},${cy + r * 0.45} Q${cx},${cy + r * 0.62} ${cx + r * 0.22},${cy + r * 0.45}`} stroke="#8a2b3a" strokeWidth={r * 0.06} fill="none" strokeLinecap="round" />
        <circle cx={cx - r * 0.5} cy={cy + r * 0.32} r={r * 0.11} fill="#f08a96" opacity={0.55} />
        <circle cx={cx + r * 0.5} cy={cy + r * 0.32} r={r * 0.11} fill="#f08a96" opacity={0.55} />
      </svg>
    </AbsoluteFill>
  );
};
