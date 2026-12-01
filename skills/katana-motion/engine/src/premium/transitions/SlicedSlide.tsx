/**
 * SlicedSlide — the incoming scene arrives as N horizontal (or vertical) slices that slide in from alternating
 * sides with an offset stagger, each on an expo-out; the outgoing scene recedes (slight scale + dim) behind them.
 *
 * Technique: "venetian blind slide" — every slice is the same scene clipped to its band. Stagger 1.5–2.5 f per
 * slice keeps the whole move inside ~16 f. Alternating direction reads as machined precision.
 *
 * Props: slices [8], vertical [false], stagger [0.06 of progress per slice], alternate [true], from
 * ['right'|'left'], dim [0.5], overshoot [0.04]. Standalone <SlicedSlide from to start duration=[22]/>; presentation slicedSlide().
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {E, clamp, lerp} from '../core';
import {makePresentation, makeStandalone, TransBody, useWH} from './common';

export type SlicedSlideOpts = {
  slices?: number;
  vertical?: boolean;
  stagger?: number;
  alternate?: boolean;
  from?: 'left' | 'right';
  dim?: number;
};

const Body: React.FC<TransBody<SlicedSlideOpts>> = ({
  progress, direction, children, slices = 8, vertical = false, stagger = 0.045, alternate = true, from = 'right', dim = 0.55,
}) => {
  const {W, H} = useWH();
  if (direction === 'exiting') {
    const e = E.quartOut(progress);
    return (
      <AbsoluteFill style={{transform: `scale(${lerp(1, 0.94, e)})`, filter: `brightness(${lerp(1, 1 - dim, e)})`}}>{children}</AbsoluteFill>
    );
  }
  if (progress <= 0) return <AbsoluteFill style={{opacity: 0}}>{children}</AbsoluteFill>;
  if (progress >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const span = vertical ? W : H;
  const sw = span / slices;
  const dirSign = from === 'right' ? 1 : -1;
  return (
    <AbsoluteFill>
      {Array.from({length: slices}, (_, i) => {
        const delay = i * stagger;
        const p = clamp((progress - delay) / (1 - stagger * slices));
        const e = E.expoOut(p);
        const sgn = alternate && i % 2 ? -dirSign : dirSign;
        const off = (1 - e) * (vertical ? H : W) * sgn;
        const a = Math.floor(i * sw) - 0.5, b = Math.ceil((i + 1) * sw) + 0.5;
        const clip = vertical ? `inset(0px ${W - b}px 0px ${a}px)` : `inset(${a}px 0px ${H - b}px 0px)`;
        return (
          <AbsoluteFill key={i} style={{clipPath: clip}}>
            <AbsoluteFill style={{transform: vertical ? `translateY(${off}px)` : `translateX(${off}px)`}}>{children}</AbsoluteFill>
          </AbsoluteFill>
        );
      })}
    </AbsoluteFill>
  );
};

export const slicedSlide = makePresentation<SlicedSlideOpts>(Body);
export const SlicedSlide = makeStandalone<SlicedSlideOpts>(Body, 22);
