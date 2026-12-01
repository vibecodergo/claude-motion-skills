/**
 * TrimPath — stroke draw-on/off exactly like After Effects "Trim Paths" (Start / End / Offset).
 *
 * Technique: uses `pathLength=1` so Start/End are normalised 0..1 and survive any path. End eases with
 * expo-out and a small overshoot (`overshoot`) — on closed paths the overshoot reads as the line
 * "snapping" shut; `tail` makes Start chase End (comet / draw-through) after `tailDelay` frames.
 * Optional glow = duplicated blurred stroke (no filter ids needed).
 *
 * Props: d | paths[], viewBox ["0 0 1920 1080"], width/height [100%], stroke [paper], strokeWidth [6],
 * linecap ['round'], delay [0], duration [30], ease [expoOut], overshoot [0.05], trimStart [0] (static
 * start), tail [false], tailDelay [10], tailDuration [= duration], progress (manual 0..1, overrides time),
 * fill (fades in after draw), fillDelay [0], glow [0 px], outAt (frame the stroke wipes out from the start).
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {E, EaseKey, getEase, prog, TOKENS, clamp} from '../core';

export type TrimPathProps = {
  d?: string;
  paths?: string[];
  viewBox?: string;
  width?: number | string;
  height?: number | string;
  stroke?: string;
  strokeWidth?: number;
  linecap?: 'round' | 'butt' | 'square';
  delay?: number;
  duration?: number;
  ease?: EaseKey | ((t: number) => number);
  overshoot?: number;
  trimStart?: number;
  tail?: boolean;
  tailDelay?: number;
  tailDuration?: number;
  progress?: number;
  fill?: string;
  fillDelay?: number;
  glow?: number;
  outAt?: number;
  outDuration?: number;
  stagger?: number;
  style?: React.CSSProperties;
};

export const TrimPath: React.FC<TrimPathProps> = ({
  d,
  paths,
  viewBox = '0 0 1920 1080',
  width = '100%',
  height = '100%',
  stroke = TOKENS.paper,
  strokeWidth = 6,
  linecap = 'round',
  delay = 0,
  duration = 30,
  ease,
  overshoot = 0.05,
  trimStart = 0,
  tail = false,
  tailDelay = 10,
  tailDuration,
  progress,
  fill,
  fillDelay = 0,
  glow = 0,
  outAt,
  outDuration = 18,
  stagger = 4,
  style,
}) => {
  const frame = useCurrentFrame();
  const list = paths ?? (d ? [d] : []);
  const easeFn = getEase(ease, 'expoOut');
  const back = E.backOut(overshoot * 10 + 0.2);

  const one = (path: string, i: number) => {
    const f0 = delay + i * stagger;
    const pr = progress ?? prog(frame, f0, duration);
    // Mix expo tail with a tiny back overshoot so End lands, kisses 1+ε and settles.
    const e = overshoot > 0 ? back(easeFn(pr)) : easeFn(pr);
    const end = clamp(progress !== undefined ? pr : e, 0, 1);
    let start = trimStart;
    if (tail) start = E.expoOut(prog(frame, f0 + tailDelay, tailDuration ?? duration)) * (1 - 1e-4);
    if (outAt !== undefined) start = Math.max(start, E.quartInOut(prog(frame, outAt + i * 2, outDuration)));
    const seg = Math.max(0, end - start);
    const visible = seg > 0.0005 && frame >= f0;
    const common = {
      d: path,
      pathLength: 1,
      fill: 'none',
      strokeLinecap: linecap,
      strokeLinejoin: 'round' as const,
      strokeDasharray: `0 ${start} ${seg} 10`,
      strokeDashoffset: 0,
    };
    const fillP = fill ? E.quartOut(prog(frame, f0 + duration * 0.6 + fillDelay, 16)) : 0;
    return (
      <g key={i} opacity={visible ? 1 : 0}>
        {fill && <path d={path} fill={fill} opacity={fillP * (outAt !== undefined ? 1 - prog(frame, outAt, outDuration) : 1)} />}
        {glow > 0 && <path {...common} stroke={stroke} strokeWidth={strokeWidth * 2.2} opacity={0.55} style={{filter: `blur(${glow}px)`}} />}
        <path {...common} stroke={stroke} strokeWidth={strokeWidth} />
      </g>
    );
  };

  return (
    <svg viewBox={viewBox} width={width} height={height} style={{position: 'absolute', inset: 0, overflow: 'visible', ...style}}>
      {list.map(one)}
    </svg>
  );
};
