/**
 * Overlay layers (absolute, pointer-less, no children). Sizes authored at 1080 px width.
 *
 *  <Glint from=[.18,.4] to=[.54,.4] r=175 d=.28 at=0 color="#fff">   sweeping 4-ray star (Katana `glint`); `at` local frame, d seconds.
 *  <Strobe every=2 color="#fff" amt=1 at=0 d?>                      alternate-frame flashes.
 *  <Leak color="#ff7a2a" color2="#ffd9a0" amt=.55 x=.85 y=.2 r=.6 drift=.1 seed=0 op="screen">   drifting light leak.
 *  <Vignette v=.35 r0=.45 r1=.95 color="#000">
 *  <Grain amt=.32 op="soft-light" mono cell=2 seed=0>               per-frame feTurbulence grain.
 *  <Dust n=14 seed=0 color="#fff" ink="#111">                       specks that change every 2 frames.
 *  <Border color="#111" w=14 seed=0>                                hand-inked ragged frame edge, boils every 2 frames.
 *  <Letterbox v=.1 top? bottom? color="#000" inFrames=0>            bars (fraction of H), optional slide-in.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {useFilterId} from '../../lib/useFilterId';
import {clamp, hash, lerp, out3, wScale} from '../util';

const fill: React.CSSProperties = {pointerEvents: 'none'};

export const Glint: React.FC<{
  from?: [number, number];
  to?: [number, number];
  r?: number;
  d?: number;
  at?: number;
  color?: string;
}> = ({from = [0.18, 0.4], to = [0.54, 0.4], r = 175, d = 0.28, at = 0, color = '#ffffff'}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const k = wScale(width);
  const p = (frame - at) / Math.max(1, d * fps);
  if (p < 0 || p > 1) return null;
  const e = out3(p);
  const x = lerp(from[0], to[0], e) * width;
  const y = lerp(from[1], to[1], e) * height;
  const env = Math.sin(Math.PI * p);
  const R = r * k * (0.5 + env * 0.6);
  const ray = (len: number, w: number, rot: number) => (
    <polygon points={`0,${-len} ${w},0 0,${len} ${-w},0`} transform={`rotate(${rot})`} />
  );
  return (
    <AbsoluteFill style={fill}>
      <svg width={width} height={height} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>
        <defs>
          <radialGradient id="gl-core">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="0.25" stopColor={color} stopOpacity="0.7" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform={`translate(${x} ${y}) rotate(${p * 40})`} fill={color} opacity={clamp(env * 1.4)}>
          <circle r={R * 0.5} fill="url(#gl-core)" />
          {ray(R * 1.6, R * 0.07, 0)}
          {ray(R * 1.6, R * 0.07, 90)}
          {ray(R * 0.8, R * 0.05, 45)}
          {ray(R * 0.8, R * 0.05, -45)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

export const Strobe: React.FC<{every?: number; color?: string; amt?: number; at?: number; d?: number}> = ({
  every = 2,
  color = '#ffffff',
  amt = 1,
  at = 0,
  d,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const rel = frame - at;
  if (rel < 0 || (d !== undefined && rel >= Math.round(d * fps))) return null;
  if (rel % Math.max(1, every) !== 0) return null;
  return <AbsoluteFill style={{...fill, background: color, opacity: Math.min(amt, 0.85)}} />; // guard: never above .85, never on consecutive frames
};

export const Leak: React.FC<{
  color?: string;
  color2?: string;
  amt?: number;
  x?: number;
  y?: number;
  r?: number;
  drift?: number;
  seed?: number;
  op?: React.CSSProperties['mixBlendMode'];
}> = ({color = '#ff7a2a', color2 = '#ffd9a0', amt = 0.55, x = 0.85, y = 0.2, r = 0.6, drift = 0.1, seed = 0, op = 'screen'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cx = (x + drift * Math.sin(t * 1.1 + seed * 2.3)) * 100;
  const cy = (y + drift * Math.cos(t * 0.8 + seed * 1.7)) * 100;
  const rr = r * 100;
  return (
    <AbsoluteFill
      style={{
        ...fill,
        mixBlendMode: op,
        opacity: amt,
        background: `radial-gradient(circle at ${cx}% ${cy}%, ${color2} 0%, ${color} ${rr * 0.45}%, rgba(0,0,0,0) ${rr}%), radial-gradient(circle at ${100 - cx}% ${100 - cy * 0.5}%, ${color} 0%, rgba(0,0,0,0) ${rr * 0.7}%)`,
      }}
    />
  );
};

export const Vignette: React.FC<{v?: number; r0?: number; r1?: number; color?: string}> = ({v = 0.35, r0 = 0.45, r1 = 0.95, color = '0,0,0'}) => (
  <AbsoluteFill
    style={{
      ...fill,
      background: `radial-gradient(ellipse at 50% 50%, rgba(${color},0) ${r0 * 100}%, rgba(${color},${v}) ${r1 * 100}%)`,
    }}
  />
);

export const Grain: React.FC<{amt?: number; op?: React.CSSProperties['mixBlendMode']; mono?: boolean; cell?: number; seed?: number}> = ({
  amt = 0.32,
  op = 'soft-light',
  mono = true,
  cell = 2,
  seed = 0,
}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const id = useFilterId('grain');
  const matrix = mono
    ? '5 0 0 0 -2  5 0 0 0 -2  5 0 0 0 -2  0 0 0 0 1'
    : '4 0 0 0 -1.5  0 4 0 0 -1.5  0 0 4 0 -1.5  0 0 0 0 1';
  return (
    <AbsoluteFill style={{...fill, mixBlendMode: op, opacity: clamp(amt * 1.6)}}>
      <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency={0.8 / Math.max(0.5, cell)} numOctaves={1} seed={frame + seed * 977 + 1} />
          <feColorMatrix type="matrix" values={matrix} />
        </filter>
        <rect width={width} height={height} filter={`url(#${id})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Dust: React.FC<{n?: number; seed?: number; color?: string; ink?: string; every?: number}> = ({
  n = 14,
  seed = 0,
  color = '#ffffff',
  ink = '#111111',
  every = 2,
}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const k = wScale(width);
  const f = Math.floor(frame / every);
  return (
    <AbsoluteFill style={fill}>
      <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: n}).map((_, i) => {
          const x = hash(seed, f, i, 1) * width;
          const y = hash(seed, f, i, 2) * height;
          const s = (1.2 + hash(seed, f, i, 3) * 3.2) * k;
          const line = hash(seed, f, i, 4) > 0.65;
          const c = hash(seed, f, i, 5) > 0.5 ? color : ink;
          const a = hash(seed, f, i, 6) * 18 * k - 9 * k;
          return line ? (
            <line key={i} x1={x} y1={y} x2={x + a} y2={y + s * 5} stroke={c} strokeWidth={s * 0.45} strokeLinecap="round" opacity={0.85} />
          ) : (
            <circle key={i} cx={x} cy={y} r={s} fill={c} opacity={0.85} />
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const Border: React.FC<{color?: string; w?: number; seed?: number; every?: number}> = ({color = '#111111', w = 14, seed = 0, every = 2}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const k = wScale(W);
  const t = w * k;
  const f = Math.floor(frame / every);
  const step = 44 * k;
  const j = (i: number, side: number) => t * (0.55 + hash(seed, f, i, side) * 0.9);
  const pts: string[] = [];
  const nx = Math.ceil(W / step);
  const ny = Math.ceil(H / step);
  for (let i = 0; i <= nx; i++) pts.push(`${Math.min(W, i * step)},${j(i, 1)}`);
  for (let i = 0; i <= ny; i++) pts.push(`${W - j(i, 2)},${Math.min(H, i * step)}`);
  for (let i = nx; i >= 0; i--) pts.push(`${Math.min(W, i * step)},${H - j(i, 3)}`);
  for (let i = ny; i >= 0; i--) pts.push(`${j(i, 4)},${Math.min(H, i * step)}`);
  const d = `M0,0H${W}V${H}H0Z M${pts.join(' L')}Z`;
  return (
    <AbsoluteFill style={fill}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <path d={d} fill={color} fillRule="evenodd" />
      </svg>
    </AbsoluteFill>
  );
};

export const Letterbox: React.FC<{v?: number; top?: number; bottom?: number; color?: string; inFrames?: number}> = ({
  v = 0.1,
  top,
  bottom,
  color = '#000',
  inFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const e = inFrames > 0 ? out3(frame / inFrames) : 1;
  return (
    <AbsoluteFill style={fill}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: `${(top ?? v) * 100 * e}%`, background: color}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: `${(bottom ?? v) * 100 * e}%`, background: color}} />
    </AbsoluteFill>
  );
};
