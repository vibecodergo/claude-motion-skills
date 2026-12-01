/**
 * Doodles — seeded hand-drawn marks (stars, arrows, hearts, sparkles, scribbles, bolts, crosses) with line boil.
 *
 * Katana source: compositing.md §6.3 `doodles` (`v` density 0..3 = 0/5/10/16 marks; avoid face + text) and §6.9 shape library.
 * Placement is a pure function of (seed, density, avoid): rejection sampling, min spacing, margin; nothing random at render time.
 *
 * Props:
 *  density = 2                 0..3 -> 0/5/10/16 marks (or explicit `n`)
 *  n                           explicit mark count (overrides density)
 *  seed = 1
 *  avoid = []                  Rect[] [x0,y0,x1,y1] in 0..1 (face / subject / text boxes) that marks never touch
 *  types                       subset of ['star','arrow','heart','sparkle','scribble','bolt','cross']
 *  colors = ['#111']           stroke colours (cycled by seed); halo '#fff' drawn behind for legibility
 *  size = [70,150]             px range at 1080 width
 *  boil = 3                    frames between line-jitter steps
 *  stagger = 2                 frames between consecutive mark pops (pop = 3 frames, 1.3->1)
 *  hits = []                   local frames at which a burst of `burst` extra scratch marks appears (punch cuts add scratches)
 *  burst = 3, burstLife = 8
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, hash, rectsOverlap, rng, wScale, type Rect} from '../util';

export type DoodleType = 'star' | 'arrow' | 'heart' | 'sparkle' | 'scribble' | 'bolt' | 'cross';
export const DOODLE_TYPES: DoodleType[] = ['star', 'arrow', 'heart', 'sparkle', 'scribble', 'bolt', 'cross'];
export const DENSITY_COUNT = [0, 5, 10, 16];

type P = [number, number];
/** Polylines in [-1,1]^2. */
const SHAPES: Record<DoodleType, P[][]> = {
  star: [
    Array.from({length: 11}, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 === 0 ? 1 : 0.42;
      return [Math.cos(a) * r, Math.sin(a) * r] as P;
    }),
  ],
  heart: [
    Array.from({length: 27}, (_, i) => {
      const t = (i / 26) * Math.PI * 2;
      const x = 16 * Math.sin(t) ** 3;
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      return [x / 17, y / 17 + 0.05] as P;
    }),
  ],
  sparkle: [
    [[0, -1], [0.17, -0.17], [1, 0], [0.17, 0.17], [0, 1], [-0.17, 0.17], [-1, 0], [-0.17, -0.17], [0, -1]],
  ],
  arrow: [
    [[-1, 0.45], [-0.55, -0.05], [0.1, -0.2], [0.85, -0.05]],
    [[0.35, -0.6], [0.95, -0.02], [0.4, 0.45]],
  ],
  scribble: [
    [[-1, 0.5], [-0.7, -0.5], [-0.45, 0.55], [-0.15, -0.55], [0.1, 0.5], [0.4, -0.5], [0.65, 0.45], [1, -0.4]],
  ],
  bolt: [[[0.25, -1], [-0.55, 0.15], [-0.05, 0.12], [-0.3, 1], [0.6, -0.2], [0.08, -0.17], [0.25, -1]]],
  cross: [
    [[-0.8, -0.8], [0.8, 0.8]],
    [[0.8, -0.8], [-0.8, 0.8]],
  ],
};

export type DoodleMark = {type: DoodleType; x: number; y: number; size: number; rot: number; color: number; born: number};

/** Pure placement. Exported so callers can inspect / test it. */
export const layoutDoodles = (
  n: number,
  seed: number,
  avoid: Rect[],
  types: DoodleType[],
  aspect: number,
  sizeRange: [number, number],
  W: number,
): DoodleMark[] => {
  const r = rng(seed * 7919 + 13);
  const out: DoodleMark[] = [];
  let guard = 0;
  while (out.length < n && guard++ < 600) {
    const type = types[Math.floor(r() * types.length)];
    const size = sizeRange[0] + r() * (sizeRange[1] - sizeRange[0]);
    const x = 0.07 + r() * 0.86;
    const y = 0.06 + r() * 0.88;
    const hw = (size / 2 / W) * 1.05;
    const hh = hw * aspect;
    const box: Rect = [x - hw, y - hh, x + hw, y + hh];
    if (avoid.some((a) => rectsOverlap(box, a, 0.01))) continue;
    if (out.some((m) => Math.hypot((m.x - x) * 1, (m.y - y) * (1 / aspect)) < (m.size + size) / 2 / W * 1.15)) continue;
    out.push({type, x, y, size, rot: (r() - 0.5) * 0.9, color: Math.floor(r() * 100), born: out.length});
  }
  return out;
};

const toPath = (poly: P[], size: number, jit: (i: number) => P): string =>
  poly
    .map(([x, y], i) => {
      const [jx, jy] = jit(i);
      return `${i ? 'L' : 'M'}${(x * size * 0.5 + jx).toFixed(2)},${(y * size * 0.5 + jy).toFixed(2)}`;
    })
    .join(' ');

export const Doodles: React.FC<{
  density?: number;
  n?: number;
  seed?: number;
  avoid?: Rect[];
  types?: DoodleType[];
  colors?: string[];
  halo?: string;
  size?: [number, number];
  boil?: number;
  stagger?: number;
  hits?: number[];
  burst?: number;
  burstLife?: number;
}> = ({
  density = 2,
  n,
  seed = 1,
  avoid = [],
  types = DOODLE_TYPES,
  colors = ['#111111'],
  halo = '#ffffff',
  size = [70, 150],
  boil = 3,
  stagger = 2,
  hits = [],
  burst = 3,
  burstLife = 8,
}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const k = wScale(W);
  const count = n ?? DENSITY_COUNT[Math.round(clamp(density, 0, 3))];
  const marks = layoutDoodles(count, seed, avoid, types, W / H, size, W);
  const extra: (DoodleMark & {at: number})[] = [];
  hits.forEach((h, hi) => {
    if (frame < h || frame >= h + burstLife) return;
    layoutDoodles(burst, seed * 31 + hi + 5, avoid, ['scribble', 'cross', 'bolt'], W / H, [size[0] * 0.8, size[1]], W).forEach((m) =>
      extra.push({...m, at: h}),
    );
  });
  const sw = 8 * k;
  const draw = (m: DoodleMark, key: string, born: number) => {
    const a = frame - born;
    if (a < 0) return null;
    const pop = a >= 3 ? 1 : 1.3 - 0.1 * a; // 1.3 -> 1.2 -> 1.1 -> 1
    const bf = Math.floor((frame + m.born) / Math.max(1, boil));
    const s = m.size * k;
    const polys = SHAPES[m.type];
    const color = colors[m.color % colors.length];
    const jit = (pi: number) => (i: number): P => [
      (hash(seed, bf, pi * 50 + i, 1) - 0.5) * s * 0.05,
      (hash(seed, bf, pi * 50 + i, 2) - 0.5) * s * 0.05,
    ];
    const rot = m.rot + (hash(seed, bf, m.born, 3) - 0.5) * 0.06;
    const paths = polys.map((p, pi) => toPath(p, s, jit(pi)));
    return (
      <g key={key} transform={`translate(${m.x * W} ${m.y * H}) rotate(${(rot * 180) / Math.PI}) scale(${pop})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {paths.map((d, i) => (
          <path key={'h' + i} d={d} stroke={halo} strokeWidth={sw * 2} />
        ))}
        {paths.map((d, i) => (
          <path key={'c' + i} d={d} stroke={color} strokeWidth={sw} />
        ))}
      </g>
    );
  };
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        {marks.map((m) => draw(m, 'm' + m.born, m.born * stagger))}
        {extra.map((m, i) => draw(m, 'x' + i, m.at))}
      </svg>
    </AbsoluteFill>
  );
};
