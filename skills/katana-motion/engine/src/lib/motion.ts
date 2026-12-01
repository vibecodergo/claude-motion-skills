/**
 * motion.ts — easings, helper `anim` y presets de spring.
 * Referencia: curvas "expo out" de After Effects / Linear / Apple keynote.
 */
import {Easing, interpolate, spring, type SpringConfig} from 'remotion';

export const ease = {
  /** Entrada brusca, frenada larga. Estándar para slides y slams. */
  easeOutExpo: Easing.bezier(0.16, 1, 0.3, 1),
  /** Simétrica, potente. Para movimientos de ida y vuelta. */
  easeInOutQuart: Easing.bezier(0.76, 0, 0.24, 1),
  /** Rebasa el objetivo y vuelve (bounce limpio). */
  easeOutBack: Easing.bezier(0.34, 1.56, 0.64, 1),
  /** Arranque lento, salida explosiva. */
  easeInExpo: Easing.bezier(0.7, 0, 0.84, 0),
  /** Suave, orgánica. */
  easeInOutSine: Easing.bezier(0.37, 0, 0.63, 1),
  linear: (t: number) => t,
} as const;

export type EaseName = keyof typeof ease;
export type EaseFn = (t: number) => number;

/**
 * anim(frame, [from,to], [startFrame,endFrame], ease) → valor con clamp en ambos extremos.
 * Ej: anim(frame, [0, 1080], [10, 25], ease.easeOutExpo)
 */
export const anim = (
  frame: number,
  [from, to]: [number, number],
  [a, b]: [number, number],
  easing: EaseFn = ease.easeOutExpo,
): number =>
  interpolate(frame, [a, b], [from, to], {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** Presets de spring para `spring({frame, fps, config: springs.snappy})`. */
export const springs: Record<'snappy' | 'soft' | 'bouncy', Partial<SpringConfig>> = {
  snappy: {damping: 22, stiffness: 220, mass: 0.6},
  soft: {damping: 200, stiffness: 90, mass: 1},
  bouncy: {damping: 9, stiffness: 160, mass: 0.7},
};

export const springIn = (
  frame: number,
  fps: number,
  preset: keyof typeof springs = 'snappy',
  delay = 0,
): number => spring({frame: frame - delay, fps, config: springs[preset]});

/** Decaimiento exponencial desde un frame de disparo: 1 en `at`, → 0. */
export const decay = (frame: number, at: number, lengthFrames: number): number => {
  if (frame < at) return 0;
  return Math.exp((-(frame - at) * 4) / Math.max(1, lengthFrames));
};

/** Máximo decaimiento entre varios disparos (para ráfagas superpuestas). */
export const decayMulti = (frame: number, ats: number[], lengthFrames: number): number =>
  ats.reduce((m, at) => Math.max(m, decay(frame, at, lengthFrames)), 0);

export const hexToRgb01 = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(f, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
