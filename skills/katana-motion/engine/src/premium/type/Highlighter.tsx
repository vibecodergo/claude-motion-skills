/**
 * Highlighter — marker/highlight sweep that paints in behind words.
 *
 * Technique: the "text-marker" lower-third trick from editorial motion design — a skewed colour bar
 * scales on X from the left with a long expo tail, a thinner second pass lags 3 f behind to get the
 * hand-dragged double stroke, text sits above in its own layer (optionally flipping colour when the
 * bar passes).
 *
 * Props: children, start [0], duration [16], color [vermilion], textColor (colour of the glyphs under the bar —
 * revealed in lock-step with the sweep via a clipped copy; default unchanged), skew [-8deg], padX [0.14em], height [0.92 of line], double [true], blend
 * ['normal'|'multiply'], from ['left'|'right'].
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {E, TOKENS, prog} from '../core';

export type HighlighterProps = {
  children: React.ReactNode;
  start?: number;
  duration?: number;
  color?: string;
  textColor?: string;
  skew?: number;
  padX?: number;
  height?: number;
  double?: boolean;
  blend?: 'normal' | 'multiply';
  from?: 'left' | 'right';
  style?: React.CSSProperties;
};

export const Highlighter: React.FC<HighlighterProps> = ({
  children,
  start = 0,
  duration = 16,
  color = TOKENS.vermilion,
  textColor,
  skew = -8,
  padX = 0.14,
  height = 0.9,
  double = true,
  blend = 'normal',
  from = 'left',
  style,
}) => {
  const frame = useCurrentFrame();
  const p1 = E.expoOut(prog(frame, start, duration));
  const p2 = E.expoOut(prog(frame, start + 3, duration));
  const origin = from === 'left' ? '0% 50%' : '100% 50%';
  const bar = (p: number, top: string, h: string, o: number): React.CSSProperties => ({
    position: 'absolute',
    left: `${-padX}em`,
    right: `${-padX}em`,
    top,
    height: h,
    background: color,
    opacity: o,
    transform: `scaleX(${p}) skewX(${skew}deg)`,
    transformOrigin: origin,
    mixBlendMode: blend,
    borderRadius: '0.04em',
  });
  return (
    <span style={{position: 'relative', display: 'inline-block', ...style}}>
      <span aria-hidden style={bar(p1, `${(1 - height) * 50}%`, `${height * 100}%`, 1)} />
      {double && <span aria-hidden style={bar(p2, `${(1 - height) * 50 + height * 62}%`, `${height * 26}%`, 0.55)} />}
      <span style={{position: 'relative'}}>{children}</span>
      {textColor && (
        <span
          aria-hidden
          style={{position: 'absolute', left: 0, top: 0, color: textColor, whiteSpace: 'nowrap', clipPath: from === 'left' ? `inset(-10% ${(1 - p1) * 100}% -10% -10%)` : `inset(-10% -10% -10% ${(1 - p1) * 100}%)`}}
        >
          {children}
        </span>
      )}
    </span>
  );
};
