/**
 * Transition core: one frame-pure renderer shared by TransitionSeries presentations and standalone cut overlays.
 *
 * MODEL: every transition has an OUT side (last frames of shot A, effect envelope e rising 0->1) and an IN side
 * (first frames of shot B, e falling 1->0), meeting at the cut. Katana durations (compositing.md §6.5):
 *   flashlight  out .07 s / in .14 s (k .8 / 1)      glitch  .1 s total (amt .35)   mosaic .08 s total (56 -> 4 px)
 *   magenta     .2 s (from 40 px)                     blurIn  in .12 s max 14 px      blurOut out .5 s max 22 px
 *   white       2 frames                              flash   .1 s                    dip .15 s (to black)
 *   inkWipe     ~.4 s brush-stroke matte wipe         whip    .2 s directional blur  zoomThrough .2 s
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {useFilterId} from '../../lib/useFilterId';
import {clamp, hash, lerp, out2, out3, sec, wScale} from '../util';

export type TKind =
  | 'flashlight'
  | 'glitch'
  | 'mosaic'
  | 'magenta'
  | 'blurIn'
  | 'blurOut'
  | 'white'
  | 'flash'
  | 'dip'
  | 'inkWipe'
  | 'whip'
  | 'zoomThrough';

export type TOpts = {
  /** seconds of the OUT / IN halves (override Katana defaults) */
  outSec?: number;
  inSec?: number;
  /** flashlight strength (in 1, out .8) */
  k?: number;
  /** glitch amount (.35) */
  amt?: number;
  seed?: number;
  /** wash / flash / dip colour */
  color?: string;
  color2?: string;
  /** blur max px (blurIn 14, blurOut 22, whip 90, zoomThrough 18) */
  max?: number;
  /** mosaic px from -> to (56 -> 4; magenta from 40) */
  from?: number;
  to?: number;
  /** whip direction */
  direction?: 'left' | 'right' | 'up' | 'down';
  /** flashlight bloom centre (0..1) */
  cx?: number;
  cy?: number;
};

/** Katana default durations in seconds [out, in]. */
export const T_DURATIONS: Record<TKind, [number, number]> = {
  flashlight: [0.07, 0.14],
  glitch: [0.05, 0.05],
  mosaic: [0.04, 0.04],
  magenta: [0.1, 0.1],
  blurIn: [0, 0.12],
  blurOut: [0.5, 0],
  white: [1 / 30, 1 / 30],
  flash: [0.05, 0.05],
  dip: [0.075, 0.075],
  inkWipe: [0.2, 0.2],
  whip: [0.1, 0.1],
  zoomThrough: [0.1, 0.1],
};

export const transitionFrames = (kind: TKind, fps: number, o: TOpts = {}): {out: number; in: number; total: number} => {
  const [do_, di] = T_DURATIONS[kind];
  const out = sec(o.outSec ?? do_, fps);
  const inn = sec(o.inSec ?? di, fps);
  return {out, in: inn, total: out + inn};
};

const C = 'sRGB' as const;

const mosaicMap = (s: number, W: number, H: number): string => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="x" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient><linearGradient id="y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient><pattern id="p" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><rect width="${s}" height="${s}" fill="url(#x)"/><rect width="${s}" height="${s}" fill="url(#y)" style="mix-blend-mode:screen"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#p)"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

/** Ragged brush strip polygon between x=xa and x=xb for strip i of K. */
const strip = (W: number, H: number, k: number, seed: number, i: number, K: number, xa: number, xb: number): string => {
  const y0 = (i / K) * H - H / K / 2.4;
  const y1 = ((i + 1) / K) * H + H / K / 2.4;
  const n = Math.max(4, Math.ceil((y1 - y0) / (26 * k)));
  const right: string[] = [];
  const left: string[] = [];
  for (let j = 0; j <= n; j++) {
    const y = lerp(y0, y1, j / n);
    const bristle = (hash(seed, i, j, 1) - 0.5) * 70 * k + Math.sin(j * 1.9 + i) * 18 * k;
    right.push(`${(xb + bristle).toFixed(1)},${y.toFixed(1)}`);
    const bl = (hash(seed, i, j, 2) - 0.5) * 70 * k;
    left.push(`${(xa + bl).toFixed(1)},${y.toFixed(1)}`);
  }
  return `M${right.join(' L')} L${left.reverse().join(' L')}Z`;
};

const STRIPS = 8;
const delayOf = (seed: number, i: number) => hash(seed, i, 99) * 0.3;
/** Per-strip eased progress 0..1 for global progress p. */
const stripQ = (seed: number, i: number, p: number) => out2(clamp((p - delayOf(seed, i)) / 0.7));

/** Ink-wipe geometry: polygons for x in [a_i, b_i]. */
export const inkPaths = (
  W: number,
  H: number,
  k: number,
  seed: number,
  mode: 'cover' | 'uncover' | 'reveal',
  p: number,
  streak = 0,
): {clip: string; ink: string} => {
  const m = 90 * k;
  const clipP: string[] = [];
  const inkP: string[] = [];
  for (let i = 0; i < STRIPS; i++) {
    const q = stripQ(seed, i, p);
    const x = -m + q * (W + 2 * m);
    if (mode === 'cover') {
      inkP.push(strip(W, H, k, seed, i, STRIPS, -m * 2, x));
    } else if (mode === 'uncover') {
      inkP.push(strip(W, H, k, seed, i, STRIPS, x, W + m * 2));
    } else {
      clipP.push(strip(W, H, k, seed, i, STRIPS, -m * 2, x + 14 * k));
      inkP.push(strip(W, H, k, seed, i, STRIPS, x - streak, x + 14 * k));
    }
  }
  return {clip: clipP.join(' '), ink: inkP.join(' ')};
};

/**
 * Renders `children` under transition effect strength `e` (0 = untouched). `side` tells which half of the cut.
 * Used by both the standalone overlay and the TransitionSeries presentations.
 */
export const FXFrame: React.FC<{
  kind: TKind;
  e: number;
  side: 'out' | 'in';
  opts?: TOpts;
  children?: React.ReactNode;
  hidden?: boolean;
}> = ({kind, e, side, opts = {}, children, hidden}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const k = wScale(W);
  const id = useFilterId('tfx');
  const seed = opts.seed ?? 9;
  const on = e > 0.001;
  let style: React.CSSProperties = {};
  let svgFilter: React.ReactNode = null;
  let overlay: React.ReactNode = null;
  const wash = (bg: string, opacity: number, extra?: React.CSSProperties) => (
    <AbsoluteFill style={{background: bg, opacity: Math.min(0.85, clamp(opacity)), pointerEvents: 'none', ...extra}} />
  );

  if (on) {
    switch (kind) {
      case 'flashlight': {
        const kk = opts.k ?? (side === 'in' ? 1 : 0.8);
        const cx = (opts.cx ?? 0.5) * 100;
        const cy = (opts.cy ?? 0.42) * 100;
        style = {filter: `brightness(${1 + e * kk * 3.2}) contrast(${1 + e * kk * 0.5}) saturate(${1 - e * kk * 0.5})`};
        overlay = wash(`radial-gradient(circle at ${cx}% ${cy}%, #fff 0%, rgba(255,255,255,.85) ${20 + e * 40}%, rgba(255,255,255,0) ${55 + e * 40}%)`, e * kk, {mixBlendMode: 'screen'});
        break;
      }
      case 'glitch': {
        const amt = (opts.amt ?? 0.35) * e;
        const sc = amt * W * 0.55;
        style = {filter: `url(#${id})`};
        svgFilter = (
          <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters={C}>
            <feTurbulence type="fractalNoise" baseFrequency={`0 ${0.006 + hash(seed, frame) * 0.012}`} numOctaves={2} seed={seed * 17 + frame * 5} result="n" />
            <feColorMatrix in="n" type="matrix" values="5 0 0 0 -2  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 1" result="m0" />
            <feComponentTransfer in="m0" result="m">
              <feFuncR type="discrete" tableValues="0.5 0.5 0.1 0.5 0.9 0.5 0.5 0.15 0.85 0.5" />
            </feComponentTransfer>
            <feDisplacementMap in="SourceGraphic" in2="m" scale={sc} xChannelSelector="R" yChannelSelector="G" result="d" />
            <feColorMatrix in="d" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
            <feColorMatrix in="d" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="cy" />
            <feOffset in="r" dx={e * 14 * k} result="ro" />
            <feOffset in="cy" dx={-e * 14 * k} result="co" />
            <feBlend in="ro" in2="co" mode="screen" />
          </filter>
        );
        break;
      }
      case 'mosaic':
      case 'magenta': {
        const from = opts.from ?? (kind === 'mosaic' ? 56 : 40);
        const to = opts.to ?? 4;
        const s = Math.max(2, Math.round(lerp(to, from, e) * k));
        style = {filter: `url(#${id})`};
        // pixelation: displacement map whose per-tile gradient (R=x,G=y) points every pixel at its tile centre
        svgFilter = (
          <filter id={id} x="0" y="0" width={W} height={H} filterUnits="userSpaceOnUse" colorInterpolationFilters={C}>
            <feImage href={mosaicMap(s, W, H)} x="0" y="0" width={W} height={H} preserveAspectRatio="none" result="m" />
            <feDisplacementMap in="SourceGraphic" in2="m" scale={-s} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        );
        if (kind === 'magenta') {
          const c1 = opts.color ?? '#ff2fa8';
          const c2 = opts.color2 ?? '#7a2cff';
          overlay = wash(`linear-gradient(135deg, ${c1}, ${c2})`, e * 0.7, {mixBlendMode: 'color'});
        }
        break;
      }
      case 'blurIn':
      case 'blurOut': {
        const max = opts.max ?? (kind === 'blurIn' ? 14 : 22);
        style = {filter: `blur(${(e * max * k).toFixed(2)}px)`};
        overlay = wash(opts.color ?? '#fff0f6', e * 0.55);
        break;
      }
      case 'white':
        overlay = wash(opts.color ?? '#ffffff', 1);
        break;
      case 'flash':
        overlay = wash(opts.color ?? '#ffffff', e);
        break;
      case 'dip':
        overlay = wash(opts.color ?? '#000000', e);
        break;
      case 'whip': {
        const dir = opts.direction ?? 'left';
        const horiz = dir === 'left' || dir === 'right';
        const sign = dir === 'left' || dir === 'up' ? -1 : 1;
        const s2 = side === 'out' ? sign : -sign;
        const off = out2(e) * 0.5 * s2 * (horiz ? W : H);
        const blur = (opts.max ?? 90) * k * e;
        style = {transform: horiz ? `translateX(${-off}px)` : `translateY(${-off}px)`, filter: `url(#${id})`};
        svgFilter = (
          <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters={C}>
            <feGaussianBlur stdDeviation={horiz ? `${blur} 0` : `0 ${blur}`} />
          </filter>
        );
        break;
      }
      case 'zoomThrough': {
        const sc = 1 + out3(e) * 1.8;
        style = {transform: `scale(${sc})`, filter: `blur(${(e * (opts.max ?? 18) * k).toFixed(2)}px) brightness(${1 + e * 0.5})`};
        overlay = wash('#ffffff', e * e * e * 0.55);
        break;
      }
      case 'inkWipe': {
        // single-scene version: ink covers shot A (out) / uncovers shot B (in)
        const p = side === 'out' ? e : 1 - e;
        const {ink} = inkPaths(W, H, k, seed, side === 'out' ? 'cover' : 'uncover', p);
        overlay = (
          <AbsoluteFill style={{pointerEvents: 'none'}}>
            <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
              <path d={ink} fill={opts.color ?? '#0d0d0d'} />
            </svg>
          </AbsoluteFill>
        );
        break;
      }
    }
  }
  return (
    <AbsoluteFill style={{opacity: hidden ? 0 : 1}}>
      {svgFilter ? (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          {svgFilter}
        </svg>
      ) : null}
      <AbsoluteFill style={style}>{children}</AbsoluteFill>
      {overlay}
    </AbsoluteFill>
  );
};
