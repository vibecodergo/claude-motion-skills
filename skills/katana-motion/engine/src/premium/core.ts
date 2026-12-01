/**
 * core.ts — shared, frame-pure math for every premium component.
 * No Math.random / Date: all randomness comes from `rng(seed)` / `hash(i, seed)`.
 */
import {ease, anim, decay, decayMulti} from '../lib/motion';
export {ease, anim, decay, decayMulti};
export {useFilterId} from '../lib/useFilterId';

export const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Hermite smoothstep: 0 below e0, 1 above e1. */
export const smoothstep = (e0: number, e1: number, x: number): number => {
  const t = clamp((x - e0) / (e1 - e0 || 1e-6));
  return t * t * (3 - 2 * t);
};
/** Normalised progress of `frame` through [start, start+duration]. */
export const prog = (frame: number, start: number, duration: number): number =>
  clamp((frame - start) / Math.max(1e-6, duration));

/** mulberry32 seeded PRNG → () => [0,1). */
export const rng = (seed: number): (() => number) => {
  let a = (seed | 0) + 0x6d2b79f5;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
/** Stateless hash → [0,1). `hash(i, seed, salt)` is stable for the same inputs. */
export const hash = (i: number, seed = 0, salt = 0): number => {
  let h = (Math.imul(i | 0, 374761393) + Math.imul(seed | 0, 668265263) + Math.imul(salt | 0, 2246822519)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
};
export const seededShuffle = <T,>(arr: T[], seed: number): T[] => {
  const r = rng(seed);
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/** Pro-curve library on top of lib/ease. All map 0..1 → 0..1 (back/elastic overshoot past 1). */
export const E = {
  expoOut: ease.easeOutExpo,
  expoInOut: Easing_bezier(0.87, 0, 0.13, 1),
  quartOut: Easing_bezier(0.25, 1, 0.5, 1),
  quartInOut: ease.easeInOutQuart,
  expoIn: ease.easeInExpo,
  sine: ease.easeInOutSine,
  /** Overshoot parameterised: c=1.70158 ≈ 10%, 1.0 ≈ 5%. */
  backOut:
    (c = 1.2) =>
    (t: number): number => {
      const x = t - 1;
      return 1 + (c + 1) * x * x * x + c * x * x;
    },
  /** Elastic settle, 2–3 decreasing oscillations. */
  elasticOut:
    (period = 0.42, amp = 1) =>
    (t: number): number => {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      const s = (period / (2 * Math.PI)) * Math.asin(1 / amp);
      return amp * Math.pow(2, -10 * t) * Math.sin(((t - s) * 2 * Math.PI) / period) + 1;
    },
  linear: (t: number): number => t,
};

function Easing_bezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  // Newton/bisection cubic-bezier (same maths as CSS), kept local so core has no extra deps.
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 24; i++) {
      const v = sx(t);
      if (Math.abs(v - x) < 1e-5) break;
      if (v < x) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}
export const bezier = Easing_bezier;

export type EaseKey = 'expoOut' | 'expoInOut' | 'quartOut' | 'quartInOut' | 'expoIn' | 'sine' | 'linear';
export const getEase = (e: EaseKey | ((t: number) => number) | undefined, fallback: EaseKey = 'expoOut') =>
  typeof e === 'function' ? e : E[e ?? fallback];

/** Design tokens shared by the premium library + showcase. */
export const TOKENS = {
  ink: '#0A0A0F',
  ink2: '#14141C',
  paper: '#F2EEE6',
  vermilion: '#FF3B1F',
  cobalt: '#2447FF',
  lime: '#CDFF3A',
  amber: '#FFB020',
  mute: '#8B8B96',
  sans: 'Inter, "Helvetica Neue", Arial, sans-serif',
  mono: '"Space Mono", "JetBrains Mono", ui-monospace, Menlo, monospace',
} as const;

export const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(f, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export const rgba = (hex: string, a: number): string => {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};
export const mixHex = (a: string, b: string, t: number): string => {
  const A = hexToRgb(a), B = hexToRgb(b);
  return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`;
};
