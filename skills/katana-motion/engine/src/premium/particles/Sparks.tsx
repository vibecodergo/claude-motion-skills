/**
 * Sparks — impact burst: hot streaks + embers, with a 2-frame flash disc and an expanding shock ring at the hit.
 *
 * Technique: the "welder / metal hit" burst. Sparks are velocity-aligned streaks (white-hot → amber → vermilion),
 * strong drag so they decelerate hard (feels heavy), gravity pulls embers down; `Particles` provides the closed-form
 * motion. A short flash + ring sell the impact frame (flash = 1 f white at 70 %, ring = expo-out 12 f).
 *
 * Props: at [0] number | number[] impact frames, x/y [centre], count [70], power [1] (speed scale), colors, seed [9],
 * ring [true], flash [true], angle/spread [-90 / 360], gravity [1100], ringColor [paper], ringRadius [420].
 */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {Particles} from './Particles';
import {E, TOKENS, prog, rgba, useFilterId} from '../core';

export type SparksProps = {
  at?: number | number[];
  x?: number;
  y?: number;
  count?: number;
  power?: number;
  colors?: string[];
  seed?: number;
  ring?: boolean;
  flash?: boolean;
  angle?: number;
  spread?: number;
  gravity?: number;
  ringColor?: string;
  ringRadius?: number;
};

export const Sparks: React.FC<SparksProps> = ({
  at = 0, x, y, count = 70, power = 1, colors = ['#FFFFFF', '#FFE9A8', TOKENS.amber, TOKENS.vermilion], seed = 9, ring = true, flash = true, angle = -90, spread = 360, gravity = 1100, ringColor = TOKENS.paper, ringRadius = 420,
}) => {
  const frame = useCurrentFrame();
  const gid = useFilterId('spk');
  const {width: W, height: H} = useVideoConfig();
  const hits = Array.isArray(at) ? at : [at];
  const cx = x ?? W / 2, cy = y ?? H / 2;
  return (
    <>
      <Particles bursts={hits} x={cx} y={cy} count={count} speed={[350 * power, 1700 * power]} drag={2.6} gravity={gravity} life={[0.35, 0.95]} size={[5, 15]} shape="spark" colors={colors} seed={seed} angle={angle} spread={spread} blend="plus-lighter" stretch={0.045} />
      <Particles bursts={hits.map((h) => h + 1)} x={cx} y={cy} count={Math.round(count / 3)} speed={[80 * power, 520 * power]} drag={1.4} gravity={gravity * 0.5} life={[0.6, 1.5]} size={[3, 7]} shape="dot" colors={[TOKENS.amber, TOKENS.vermilion]} seed={seed + 5} angle={angle} spread={spread} blend="plus-lighter" />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'plus-lighter'}}>
        <defs>
          {hits.map((_, i) => (
            <radialGradient key={i} id={`${gid}-${i}`}>
              <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
              <stop offset="0.35" stopColor="#FFE9A8" stopOpacity="0.45" />
              <stop offset="1" stopColor={TOKENS.amber} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>
        {hits.map((h, i) => {
          const f = frame - h;
          if (f < 0 || f > 14) return null;
          const p = prog(f, 0, 12);
          return (
            <g key={i}>
              {flash && f < 4 && <circle cx={cx} cy={cy} r={(150 + f * 70) * power} fill={`url(#${gid}-${i})`} opacity={1 - f / 4} />}
              {ring && <circle cx={cx} cy={cy} r={ringRadius * power * E.expoOut(p)} fill="none" stroke={rgba(ringColor, (1 - p) * 0.8)} strokeWidth={14 * (1 - p) + 1} />}
            </g>
          );
        })}
      </svg>
    </>
  );
};
