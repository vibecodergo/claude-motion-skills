/**
 * Filter-wrapper layers: they take `children` and return them processed.
 *
 *  <Outline r=14 blur=3 dx=16 dy=6 color="#fff" alpha=.95>   Katana `outline` (subject): offset glow outline of alpha. Works on any child with alpha.
 *  <Glow v=.14 blur=5>                                       Katana `glow`: screen-blended soft glow.
 *  <RGBSplit v=6 at? hits? d?=.25 angle=0>                         Katana `rgbsplit`: red/cyan channel offset (px at 1080 w); with `at` (local frame) decays over d s.
 *  <Invert at? d? amt=1>                                     Katana `invert` (whole child incl. graphics) over window [at, at+d s].
 *  <Halation threshold=.62 radius=26 strength=.55 color="#ff7a30">  warm bloom of highlights (finish order: grade -> halation -> ...).
 * All sizes are authored at 1080 px width and scaled by width/1080.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {useFilterId} from '../../lib/useFilterId';
import {clamp, hexToRgb, wScale} from '../util';

const C = 'sRGB' as const;

export const Outline: React.FC<{
  r?: number;
  blur?: number;
  dx?: number;
  dy?: number;
  color?: string;
  alpha?: number;
  children?: React.ReactNode;
}> = ({r = 14, blur = 3, dx = 16, dy = 6, color = '#ffffff', alpha = 0.95, children}) => {
  const id = useFilterId('outline');
  const {width} = useVideoConfig();
  const k = wScale(width);
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters={C}>
          <feMorphology in="SourceAlpha" operator="dilate" radius={Math.max(0.5, r * k)} result="d" />
          <feGaussianBlur in="d" stdDeviation={blur * k} result="b" />
          <feOffset in="b" dx={dx * k} dy={dy * k} result="o" />
          <feFlood floodColor={color} floodOpacity={alpha} result="c" />
          <feComposite in="c" in2="o" operator="in" result="oc" />
          <feMerge>
            <feMergeNode in="oc" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </svg>
      <AbsoluteFill style={{filter: `url(#${id})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Glow: React.FC<{v?: number; blur?: number; children?: React.ReactNode}> = ({v = 0.14, blur = 5, children}) => {
  const id = useFilterId('glow');
  const {width} = useVideoConfig();
  const k = wScale(width);
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters={C}>
          <feGaussianBlur in="SourceGraphic" stdDeviation={blur * k} result="b" />
          <feComponentTransfer in="b" result="bv">
            <feFuncR type="linear" slope={v * 4} />
            <feFuncG type="linear" slope={v * 4} />
            <feFuncB type="linear" slope={v * 4} />
          </feComponentTransfer>
          <feBlend in="bv" in2="SourceGraphic" mode="screen" />
        </filter>
      </svg>
      <AbsoluteFill style={{filter: `url(#${id})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const RGBSplit: React.FC<{
  v?: number;
  at?: number;
  d?: number;
  angle?: number;
  /** several hit frames (local); amount = max decaying envelope over hits */
  hits?: number[];
  children?: React.ReactNode;
}> = ({v = 6, at, d = 0.25, angle = 0, hits, children}) => {
  const id = useFilterId('rgbs');
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const k = wScale(width);
  let amt = v;
  if (at !== undefined || hits) {
    amt = 0;
    for (const h of hits ?? [at as number]) {
      const p = 1 - (frame - h) / Math.max(1, d * fps);
      if (frame >= h && p > 0) amt = Math.max(amt, v * p * p);
    }
  }
  const dx = Math.cos(angle) * amt * k;
  const dy = Math.sin(angle) * amt * k;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters={C}>
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="cy" />
          <feOffset in="r" dx={dx} dy={dy} result="ro" />
          <feOffset in="cy" dx={-dx} dy={-dy} result="co" />
          <feBlend in="ro" in2="co" mode="screen" />
        </filter>
      </svg>
      <AbsoluteFill style={{filter: amt > 0.01 ? `url(#${id})` : undefined}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Invert: React.FC<{at?: number; d?: number; amt?: number; children?: React.ReactNode}> = ({at = 0, d, amt = 1, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const on = frame >= at && (d === undefined || frame < at + Math.max(1, Math.round(d * fps)));
  return <AbsoluteFill style={{filter: on ? `invert(${amt})` : undefined}}>{children}</AbsoluteFill>;
};

export const Halation: React.FC<{
  threshold?: number;
  radius?: number;
  strength?: number;
  color?: string;
  children?: React.ReactNode;
}> = ({threshold = 0.62, radius = 26, strength = 0.55, color = '#ff7a30', children}) => {
  const id = useFilterId('halation');
  const {width} = useVideoConfig();
  const k = wScale(width);
  const [cr, cg, cb] = hexToRgb(color).map((x) => x / 255);
  const th = clamp(threshold, 0, 0.98);
  const s = 1 / (1 - th);
  const i = -th * s;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters={C}>
          <feComponentTransfer in="SourceGraphic" result="hi">
            <feFuncR type="linear" slope={s} intercept={i} />
            <feFuncG type="linear" slope={s} intercept={i} />
            <feFuncB type="linear" slope={s} intercept={i} />
          </feComponentTransfer>
          <feGaussianBlur in="hi" stdDeviation={radius * k} result="bl" />
          <feColorMatrix
            in="bl"
            type="matrix"
            values={`${(0.299 * cr * strength * 2).toFixed(3)} ${(0.587 * cr * strength * 2).toFixed(3)} ${(0.114 * cr * strength * 2).toFixed(3)} 0 0
                     ${(0.299 * cg * strength * 2).toFixed(3)} ${(0.587 * cg * strength * 2).toFixed(3)} ${(0.114 * cg * strength * 2).toFixed(3)} 0 0
                     ${(0.299 * cb * strength * 2).toFixed(3)} ${(0.587 * cb * strength * 2).toFixed(3)} ${(0.114 * cb * strength * 2).toFixed(3)} 0 0
                     0 0 0 1 0`}
            result="warm"
          />
          <feBlend in="warm" in2="SourceGraphic" mode="screen" />
        </filter>
      </svg>
      <AbsoluteFill style={{filter: `url(#${id})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};
