import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {decayMulti, TOKENS} from '../core';
import {FONTS} from '../../fonts';

/** Typography for the showcase (Google fonts via the engine's fonts.ts; system fallbacks). */
export const F = {
  sans: `${FONTS.sans}, Inter, Arial, sans-serif`,
  mono: `${FONTS.mono}, ui-monospace, monospace`,
  serif: `${FONTS.serif}, Georgia, serif`,
  heavy: `${FONTS.heavy}, Inter, sans-serif`,
  cond: `${FONTS.condensed}, Impact, sans-serif`,
};

/** Noise camera shake: 3–6 Hz-ish, decays after each hit. Returns px offsets + rotation. */
export const useShake = (hits: number[], amp = 22, decayF = 12) => {
  const frame = useCurrentFrame();
  const k = decayMulti(frame, hits, decayF);
  const t = frame * 0.9;
  return {
    x: noise2D('sx', t, 0) * amp * k,
    y: noise2D('sy', t, 9) * amp * k,
    r: noise2D('sr', t, 4) * 0.8 * (amp / 22) * k,
    k,
  };
};

export const Shake: React.FC<{hits: number[]; amp?: number; decayF?: number; children: React.ReactNode}> = ({hits, amp, decayF, children}) => {
  const s = useShake(hits, amp, decayF);
  return <AbsoluteFill style={{transform: `translate(${s.x}px, ${s.y}px) rotate(${s.r}deg) scale(${1 + s.k * 0.02})`}}>{children}</AbsoluteFill>;
};

/** Solid stage with soft radial falloff. */
export const Stage: React.FC<{bg?: string; glow?: string; glowAt?: string; children?: React.ReactNode}> = ({bg = TOKENS.ink, glow, glowAt = '50% 40%', children}) => (
  <AbsoluteFill style={{background: glow ? `radial-gradient(ellipse 70% 65% at ${glowAt}, ${glow}, ${bg} 70%)` : bg}}>{children}</AbsoluteFill>
);

/** Final finishing pass: vignette + animated grain (frame-seeded feTurbulence). */
export const Finish: React.FC<{grain?: number; vignette?: number}> = ({grain = 0.07, vignette = 0.42}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 75% at 50% 50%, transparent 55%, rgba(0,0,0,${vignette}) 100%)`}} />
      <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, mixBlendMode: 'overlay', opacity: grain * 5}}>
        <filter id="premium-grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 97} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#premium-grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/** 1-frame full-frame flash on hits. */
export const Flash: React.FC<{at: number[]; color?: string; opacity?: number}> = ({at, color = '#fff', opacity = 0.7}) => {
  const frame = useCurrentFrame();
  const on = at.some((a) => frame === a);
  return on ? <AbsoluteFill style={{background: color, opacity, mixBlendMode: 'screen'}} /> : null;
};
