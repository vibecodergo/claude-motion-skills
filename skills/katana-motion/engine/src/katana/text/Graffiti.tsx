/**
 * Graffiti — chisel-marker caps with slam scale + stroke write-on (compositing.md §6.6 `graffiti`).
 * Glyphs A-Z 0-9 ! ? . , : - ' / + * # & ; lower case drawn as caps. Strokes are single-line skeletons swept by a flat chisel nib.
 *
 * Props (defaults):
 *  text / lines    string (use '\n') or string[]
 *  t0 = 0, t1 = Infinity   local frames
 *  mode = 'slam'   'write' (stroke write-on, wdur frames per letter, default 3) | 'slam' (all at once, scale sc) | 'hold'
 *  region = 'center'  name (left right top bottom center full lower title tl tr bl br) or [x0,y0,x1,y1] 0..1
 *  cap = 300       cap height px at 1080 w (shrinks to fit region width)
 *  seed = 1, nib = .2 (chisel width as fraction of cap height; Katana .14 reads thin at this size), nibAngle = 0.7 rad, halo = .02 (+ halo_color), ink = '#111',
 *  echo = '#ff3d8b' (offset colour pass, null to disable), echoOffset = [.03,.03] (of cap)
 *  sc = [1.3,.9,1.06,1]  slam scale per frame;  rot = -.05;  slant = .1;  bounce = .11;  leading = .25;  wdur = 3
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {hash, wScale} from '../util';

type P = [number, number];
const G = (s: string): P[][] =>
  s.split(';').map((st) =>
    st
      .trim()
      .split(/\s+/)
      .map((p) => p.split(',').map(Number) as P),
  );

export const GLYPHS: Record<string, P[][]> = {
  A: G('0,6 2,0 4,6; 0.8,4 3.2,4'),
  B: G('0,0 0,6; 0,0 3,0 4,1 4,2 3,3 0,3; 3,3 4,4 4,5 3,6 0,6'),
  C: G('4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5'),
  D: G('0,0 0,6; 0,0 2.5,0 4,1.5 4,4.5 2.5,6 0,6'),
  E: G('4,0 0,0 0,6 4,6; 0,3 3,3'),
  F: G('4,0 0,0 0,6; 0,3 3,3'),
  G: G('4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5 4,3 2.2,3'),
  H: G('0,0 0,6; 4,0 4,6; 0,3 4,3'),
  I: G('0.5,0 3.5,0; 2,0 2,6; 0.5,6 3.5,6'),
  J: G('4,0 4,5 3,6 1,6 0,5'),
  K: G('0,0 0,6; 4,0 0,3.5; 1.2,2.6 4,6'),
  L: G('0,0 0,6 4,6'),
  M: G('0,6 0,0 2,3.5 4,0 4,6'),
  N: G('0,6 0,0 4,6 4,0'),
  O: G('1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,1 1,0'),
  P: G('0,6 0,0 3,0 4,1 4,2 3,3 0,3'),
  Q: G('1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,1 1,0; 2.5,4.5 4.2,6.3'),
  R: G('0,6 0,0 3,0 4,1 4,2 3,3 0,3; 2,3 4,6'),
  S: G('4,1 3,0 1,0 0,1 0,2 1,3 3,3 4,4 4,5 3,6 1,6 0,5'),
  T: G('0,0 4,0; 2,0 2,6'),
  U: G('0,0 0,5 1,6 3,6 4,5 4,0'),
  V: G('0,0 2,6 4,0'),
  W: G('0,0 1,6 2,2.5 3,6 4,0'),
  X: G('0,0 4,6; 4,0 0,6'),
  Y: G('0,0 2,3 4,0; 2,3 2,6'),
  Z: G('0,0 4,0 0,6 4,6'),
  '0': G('1,0 3,0 4,1 4,5 3,6 1,6 0,5 0,1 1,0; 1.2,4.8 2.8,1.2'),
  '1': G('0.8,1.5 2.4,0 2.4,6; 0.8,6 4,6'),
  '2': G('0,1 1,0 3,0 4,1 4,2 0,6 4,6'),
  '3': G('0,0 4,0 2,2.6 3.2,2.8 4,3.8 4,5 3,6 1,6 0,5'),
  '4': G('3,6 3,0 0,4 4,4'),
  '5': G('4,0 0,0 0,2.8 3,2.8 4,3.8 4,5 3,6 1,6 0,5'),
  '6': G('3.6,0.4 2,0 1,0 0,1 0,5 1,6 3,6 4,5 4,4 3,3 1,3 0,4'),
  '7': G('0,0 4,0 1.5,6'),
  '8': G('1,0 3,0 4,1 4,2 3,3 1,3 0,2 0,1 1,0; 1,3 0,4 0,5 1,6 3,6 4,5 4,4 3,3'),
  '9': G('0.4,5.6 2,6 3,6 4,5 4,1 3,0 1,0 0,1 0,2 1,3 3,3 4,2'),
  '!': G('2,0 2,4; 2,5.3 2,5.8'),
  '?': G('0,1 1,0 3,0 4,1 4,2 2,3.5 2,4.2; 2,5.3 2,5.8'),
  '.': G('2,5.3 2,5.8'),
  ',': G('2,5.2 1.4,6.7'),
  ':': G('2,1.8 2,2.3; 2,4.7 2,5.2'),
  '-': G('0.5,3 3.5,3'),
  "'": G('2,0 2,1.7'),
  '/': G('4,0 0,6'),
  '+': G('2,1.6 2,4.4; 0.6,3 3.4,3'),
  '*': G('2,1.4 2,4.6; 0.6,2.2 3.4,3.8; 3.4,2.2 0.6,3.8'),
  '#': G('1.3,0.5 0.8,5.5; 3.2,0.5 2.7,5.5; 0,2 4,2; 0,4 4,4'),
  '&': G('4,6 1,2.5 1,1 2,0 3,0 4,1 3.4,2.3 0,4.5 0,5.2 1,6 2.5,6 4,4.2'),
};
const ADV = 5.3;
const SPACE = 3;

const REGIONS: Record<string, [number, number, number, number]> = {
  full: [0.04, 0.05, 0.96, 0.95],
  center: [0.06, 0.3, 0.94, 0.7],
  top: [0.06, 0.1, 0.94, 0.32],
  bottom: [0.06, 0.68, 0.94, 0.9],
  lower: [0.06, 0.6, 0.94, 0.82],
  title: [0.06, 0.16, 0.94, 0.42],
  left: [0.04, 0.2, 0.52, 0.8],
  right: [0.48, 0.2, 0.96, 0.8],
  tl: [0.04, 0.06, 0.55, 0.26],
  tr: [0.45, 0.06, 0.96, 0.26],
  bl: [0.04, 0.74, 0.55, 0.94],
  br: [0.45, 0.74, 0.96, 0.94],
};

const lineAdv = (l: string) => l.split('').reduce((a, c) => a + (c === ' ' ? SPACE : ADV), 0) - 1.3;

/** Truncate a set of strokes to `frac` (0..1) of their total length. */
const partial = (strokes: P[][], frac: number): P[][] => {
  const lens = strokes.map((s) => s.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - s[i][0], p[1] - s[i][1]), 0));
  let rest = frac * lens.reduce((a, b) => a + b, 0);
  const out: P[][] = [];
  strokes.forEach((s, si) => {
    if (rest <= 0) return;
    if (rest >= lens[si]) {
      out.push(s);
      rest -= lens[si];
      return;
    }
    const pts: P[] = [s[0]];
    for (let i = 1; i < s.length && rest > 0; i++) {
      const d = Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);
      if (d <= rest) {
        pts.push(s[i]);
        rest -= d;
      } else {
        const t = rest / d;
        pts.push([s[i - 1][0] + (s[i][0] - s[i - 1][0]) * t, s[i - 1][1] + (s[i][1] - s[i - 1][1]) * t]);
        rest = 0;
      }
    }
    out.push(pts);
  });
  return out;
};

export const Graffiti: React.FC<{
  text?: string;
  lines?: string[];
  t0?: number;
  t1?: number;
  mode?: 'write' | 'slam' | 'hold';
  region?: string | [number, number, number, number];
  cap?: number;
  seed?: number;
  nib?: number;
  nibAngle?: number;
  halo?: number;
  haloColor?: string;
  ink?: string;
  echo?: string | null;
  echoOffset?: [number, number];
  sc?: number[];
  rot?: number;
  slant?: number;
  bounce?: number;
  leading?: number;
  wdur?: number;
}> = ({
  text = '',
  lines,
  t0 = 0,
  t1 = Infinity,
  mode = 'slam',
  region = 'center',
  cap = 300,
  seed = 1,
  nib = 0.2,
  nibAngle = 0.7,
  halo = 0.02,
  haloColor = '#ffffff',
  ink = '#111111',
  echo = '#ff3d8b',
  echoOffset = [0.035, 0.03],
  sc = [1.3, 0.9, 1.06, 1],
  rot = -0.05,
  slant = 0.1,
  bounce = 0.11,
  leading = 0.25,
  wdur = 3,
}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const k = wScale(W);
  const f = frame - t0;
  if (f < 0 || frame >= t1) return null;
  const L = (lines ?? text.split('\n')).map((l) => l.toUpperCase());
  const rg = typeof region === 'string' ? REGIONS[region] ?? REGIONS.center : region;
  const rw = (rg[2] - rg[0]) * W;
  const rh = (rg[3] - rg[1]) * H;
  const maxAdv = Math.max(...L.map(lineAdv));
  let capPx = Math.min(cap * k, (rw / maxAdv) * 6 * 0.96);
  const lineH = capPx * (1 + leading);
  if (lineH * L.length > rh) capPx = (rh / (L.length * (1 + leading))) * 0.98;
  const s = capPx / 6; // px per grid unit
  const lh = capPx * (1 + leading);
  const blockH = lh * L.length - capPx * leading;
  const cx = ((rg[0] + rg[2]) / 2) * W;
  const cy = ((rg[1] + rg[3]) / 2) * H;
  const nibV: P = [Math.cos(nibAngle) * nib * capPx * 0.5 * 1.35, -Math.sin(nibAngle) * nib * capPx * 0.5 * 1.35];

  // letter indexing for write-on
  let letterIdx = 0;
  const totalLetters = L.reduce((a, l) => a + l.replace(/ /g, '').length, 0);
  const quads: string[] = [];
  const outl: string[] = [];
  L.forEach((line, li) => {
    const adv = lineAdv(line) * s;
    let x = cx - adv / 2;
    const yTop = cy - blockH / 2 + li * lh;
    for (let ci = 0; ci < line.length; ci++) {
      const c = line[ci];
      if (c === ' ') {
        x += SPACE * s;
        continue;
      }
      const gl = GLYPHS[c] ?? GLYPHS['?'];
      const myIdx = letterIdx++;
      let strokes = gl;
      if (mode === 'write') {
        const q = (f - myIdx * wdur) / Math.max(1, wdur * 1.4);
        if (q <= 0) {
          x += ADV * s;
          continue;
        }
        strokes = partial(gl, Math.min(1, q));
      }
      const bf = Math.floor(frame / 3);
      const by = (hash(seed, bf, myIdx, 1) - 0.5) * 2 * bounce * capPx * 0.12;
      const br = (hash(seed, bf, myIdx, 2) - 0.5) * 0.05;
      const ox = x + 2 * s;
      const oy = yTop + 3 * s + by;
      const tf = (p: P): P => {
        const dx = p[0] - 2;
        const dy = p[1] - 3;
        const cr = Math.cos(br);
        const sr = Math.sin(br);
        const rx = dx * cr - dy * sr;
        const ry = dx * sr + dy * cr;
        return [ox + (rx - ry * slant) * s, oy + ry * s];
      };
      for (const st of strokes) {
        const pts = st.map(tf);
        if (pts.length === 1) pts.push([pts[0][0] + 0.01, pts[0][1] + 0.01]);
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1];
          const b = pts[i];
          const q = `M${(a[0] + nibV[0]).toFixed(1)},${(a[1] + nibV[1]).toFixed(1)} L${(b[0] + nibV[0]).toFixed(1)},${(b[1] + nibV[1]).toFixed(1)} L${(b[0] - nibV[0]).toFixed(1)},${(b[1] - nibV[1]).toFixed(1)} L${(a[0] - nibV[0]).toFixed(1)},${(a[1] - nibV[1]).toFixed(1)}Z`;
          quads.push(q);
        }
      }
      x += ADV * s;
    }
  });
  void totalLetters;
  const d = quads.join(' ');
  const scale = mode === 'slam' ? (f < sc.length ? sc[f] : 1) : mode === 'write' ? 1 : 1;
  const haloW = halo * capPx + 8 * k;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${cx} ${cy}) rotate(${(rot * 180) / Math.PI}) scale(${scale}) translate(${-cx} ${-cy})`}>
          <path d={d} fill={haloColor} stroke={haloColor} strokeWidth={haloW * 2} strokeLinejoin="round" />
          {echo ? <path d={d} fill={echo} transform={`translate(${echoOffset[0] * capPx} ${echoOffset[1] * capPx})`} /> : null}
          <path d={d} fill={ink} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
