/**
 * util.ts — frame-pure helpers shared by the Katana kit (seeded RNG, noise, easings, rect math).
 * No Math.random / Date anywhere: every value is a function of (seed, frame).
 */

/** Clamp v into [a,b]. */
export const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
/** Katana "out3" ease: 1-(1-t)^3, clamped. */
export const out3 = (t: number): number => 1 - Math.pow(1 - clamp(t), 3);
export const out2 = (t: number): number => 1 - Math.pow(1 - clamp(t), 2);
export const in2 = (t: number): number => clamp(t) ** 2;
export const smooth = (t: number): number => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
/** easeOutBack, overshoot ~10% with c=1.70158. */
export const outBack = (t: number, c = 1.70158): number => {
  const x = clamp(t) - 1;
  return 1 + (c + 1) * x * x * x + c * x * x;
};
/** Seconds to whole frames (never 0 for a positive duration). */
export const sec = (s: number, fps: number): number => (s > 0 ? Math.max(1, Math.round(s * fps)) : 0);

/** Deterministic 32-bit mixer -> [0,1). hash(seed, a, b, c) */
export const hash = (...v: number[]): number => {
  let h = 2166136261 >>> 0;
  for (const x of v) {
    h ^= (Math.floor(x * 1000) | 0) + 0x9e3779b9;
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
  }
  return (h >>> 0) / 4294967296;
};

/** mulberry32 seeded generator. */
export const rng = (seed: number): (() => number) => {
  let a = (seed | 0) + 0x6d2b79f5;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Smooth 1D value noise in [-1,1] (cubic interpolation of hashed lattice values). */
export const noise1 = (seed: number, x: number): number => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  const a = hash(seed, i) * 2 - 1;
  const b = hash(seed, i + 1) * 2 - 1;
  return lerp(a, b, u);
};

export type Rect = [number, number, number, number]; // x0,y0,x1,y1 in 0..1 of the frame
export const rectsOverlap = (a: Rect, b: Rect, pad = 0): boolean =>
  a[0] < b[2] + pad && a[2] > b[0] - pad && a[1] < b[3] + pad && a[3] > b[1] - pad;

export const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(f, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
export type ColorIn = string | [number, number, number];
export const toRgb = (c: ColorIn): [number, number, number] => (typeof c === 'string' ? hexToRgb(c) : c);
export const rgba = (c: ColorIn, a = 1): string => {
  const [r, g, b] = toRgb(c);
  return `rgba(${r},${g},${b},${a})`;
};

/** Scale factor for sizes authored at 1080 px width. */
export const wScale = (width: number): number => width / 1080;
