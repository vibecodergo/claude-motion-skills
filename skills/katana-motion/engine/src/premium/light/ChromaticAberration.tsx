/**
 * ChromaticAberration — radial RGB split, zero at the centre and strongest at the corners, with impact spikes.
 *
 * Technique: the three colour channels are rendered as separate copies of the children, each channel-isolated by an
 * feColorMatrix, scaled about the frame centre by (1 + k), 1, (1 − k) and summed with `plus-lighter`. Scale-based
 * offset is exactly how real lateral CA behaves (displacement ∝ distance from the optical axis). Resting 2–4 px,
 * spike +8–12 px on impact frames, decay 4–8 f (exponential).
 *
 * Props: children, amount [3 px at the corner], impacts number[] [] (frames), spike [10 px], decay [6 f],
 * enabled [true]. Note: renders children 3× — keep heavy WebGL scenes outside it.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {decayMulti, useFilterId} from '../core';

export type ChromaticAberrationProps = {
  children: React.ReactNode;
  amount?: number;
  impacts?: number[];
  spike?: number;
  decay?: number;
  enabled?: boolean;
};

export const ChromaticAberration: React.FC<ChromaticAberrationProps> = ({children, amount = 3, impacts = [], spike = 10, decay = 6, enabled = true}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const id = useFilterId('ca');
  const px = amount + spike * decayMulti(frame, impacts, decay);
  if (!enabled || px < 0.15) return <AbsoluteFill>{children}</AbsoluteFill>;
  const half = Math.hypot(W, H) / 2;
  const k = px / half; // scale delta so the corner moves `px`
  const ch = (m: string, s: number, key: string) => (
    <AbsoluteFill key={key} style={{filter: `url(#${id}-${key})`, transform: `scale(${s})`, mixBlendMode: 'plus-lighter'}}>
      {children}
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{isolation: 'isolate', background: '#000'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          {(
            [
              ['r', '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'],
              ['g', '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0'],
              ['b', '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0'],
            ] as const
          ).map(([key, m]) => (
            <filter key={key} id={`${id}-${key}`} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
              <feColorMatrix type="matrix" values={m} />
            </filter>
          ))}
        </defs>
      </svg>
      {ch('', 1 + k, 'r')}
      {ch('', 1, 'g')}
      {ch('', 1 - k, 'b')}
    </AbsoluteFill>
  );
};
