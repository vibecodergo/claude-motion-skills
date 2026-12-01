/**
 * RGBSplit — aberración cromática (glitch) en frames concretos. Filtro SVG R/G/B desplazados.
 * Referencia: glitch de cyberpunk / TikTok transitions.
 * Props: frames, duration (def 4), offset (px máx, def 14), vertical (px extra en Y, def 0).
 */
import React from 'react';
import {useFilterId} from '../../lib/useFilterId';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';

export const RGBSplit: React.FC<{
  frames: number[];
  duration?: number;
  offset?: number;
  vertical?: number;
  children: React.ReactNode;
}> = ({frames, duration = 4, offset = 14, vertical = 0, children}) => {
  const fid = useFilterId('rgb');
  const frame = useCurrentFrame();
  let amt = 0;
  for (const f of frames) {
    if (frame >= f && frame < f + duration) amt = Math.max(amt, 1 - (frame - f) / duration);
  }
  if (amt <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  const o = offset * amt * (0.6 + 0.4 * random(`rgb-${frame}`));
  const v = vertical * amt;
  const ch = (r: number, g: number, b: number) => `${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0`;
  return (
    <AbsoluteFill style={{filter: `url(#${fid})`}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <filter id={fid} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values={ch(1, 0, 0)} result="r" />
          <feColorMatrix in="SourceGraphic" type="matrix" values={ch(0, 1, 0)} result="g" />
          <feColorMatrix in="SourceGraphic" type="matrix" values={ch(0, 0, 1)} result="b" />
          <feOffset in="r" dx={-o} dy={-v} result="ro" />
          <feOffset in="b" dx={o} dy={v} result="bo" />
          <feBlend in="ro" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="bo" mode="screen" />
        </filter>
      </svg>
      {children}
    </AbsoluteFill>
  );
};
