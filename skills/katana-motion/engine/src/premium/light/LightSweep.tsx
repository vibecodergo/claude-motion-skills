/**
 * LightSweep — diagonal additive light band that sweeps across a layer (the "glint"/shine pass on a logo, card
 * or title). 8–12 f, expo-in-out so it accelerates through and trails off.
 *
 * Technique: a skewed linear-gradient band (soft shoulders, hot core) translated across a clipped box, composited
 * with `plus-lighter`/`screen`. `variant="text"` instead clips the band to the glyph shapes (background-clip:text)
 * for a metallic shine on a title — children must be a string in that mode.
 *
 * Props: children (optional content swept over; omit for a full-frame sweep overlay), start [0], duration [10],
 * angle [20 deg], bandWidth [0.28 of width], color [#fff], intensity [0.85], blend ['plus-lighter'|'screen'],
 * variant ['overlay'|'text'], baseColor (text variant text colour), repeatEvery (frames; loops sweep), style.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {E, prog, rgba} from '../core';

export type LightSweepProps = {
  children?: React.ReactNode;
  start?: number;
  duration?: number;
  angle?: number;
  bandWidth?: number;
  color?: string;
  intensity?: number;
  blend?: 'plus-lighter' | 'screen';
  variant?: 'overlay' | 'text';
  baseColor?: string;
  repeatEvery?: number;
  style?: React.CSSProperties;
};

export const LightSweep: React.FC<LightSweepProps> = ({
  children,
  start = 0,
  duration = 10,
  angle = 20,
  bandWidth = 0.28,
  color = '#ffffff',
  intensity = 0.85,
  blend = 'plus-lighter',
  variant = 'overlay',
  baseColor,
  repeatEvery,
  style,
}) => {
  const frame = useCurrentFrame();
  let f = frame - start;
  if (repeatEvery && f >= 0) f = f % repeatEvery;
  const p = E.expoInOut(prog(f, 0, duration));
  const active = f >= 0 && f <= duration;
  const pos = -bandWidth * 100 - 10 + p * (100 + bandWidth * 200 + 20); // % across
  const band = `linear-gradient(${90 + angle}deg, transparent ${pos - bandWidth * 50}%, ${rgba(color, intensity * 0.25)} ${pos - bandWidth * 22}%, ${rgba(color, intensity)} ${pos}%, ${rgba(color, intensity * 0.25)} ${pos + bandWidth * 22}%, transparent ${pos + bandWidth * 50}%)`;
  if (variant === 'text' && typeof children === 'string') {
    return (
      <span style={{position: 'relative', display: 'inline-block', ...style}}>
        <span style={{color: baseColor}}>{children}</span>
        {active && (
          <span aria-hidden style={{position: 'absolute', inset: 0, color: 'transparent', backgroundImage: band, WebkitBackgroundClip: 'text', backgroundClip: 'text'}}>
            {children}
          </span>
        )}
      </span>
    );
  }
  return (
    <div style={{position: children ? 'relative' : 'absolute', inset: children ? undefined : 0, overflow: 'hidden', isolation: 'isolate', pointerEvents: 'none', ...style}}>
      {children}
      {active && <div style={{position: 'absolute', inset: 0, backgroundImage: band, mixBlendMode: blend}} />}
    </div>
  );
};
