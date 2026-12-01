/**
 * Camera spec (compositing.md §6.1). Times are LOCAL frames of the shot unless stated; `d` is seconds.
 */
export type CameraSpec = {
  /** Place source point (ax,ay) at screen (sx,sy), scale z, rot rad, mirror. Defaults: z1 ax.5 ay.5 sx.5 sy.5 rot0. */
  frame?: {z?: number; ax?: number; ay?: number; sx?: number; sy?: number; rot?: number; mirror?: boolean};
  /** z0 1 -> z1 1.08 over the shot, ease out3. */
  zoom?: {z0?: number; z1?: number};
  /** Linear push, rate .1 per second (number or {rate}). */
  push?: number | {rate?: number};
  /** Punch-in: amt .07, d .25 s, curve 2, hits: local frames (default [0]). */
  punch?: {amt?: number; d?: number; curve?: number; hits?: number[]};
  /** Zoom ladder: steps [1,1.12,1.24,1.36]; `beats` = local frames where each step lands (default: equal split). */
  ladder?: {steps?: number[]; beats?: number[]};
  /** Drift in fraction of W/H per second. */
  pan?: {dx?: number; dy?: number};
  tilt?: {dx?: number; dy?: number};
  /** Rotation: v radians + rate rad/s. */
  roll?: {v?: number; rate?: number};
  /** Smooth noise drift: amp 6 px (at 1080 w), hz .7, rot .004 rad, seed 7. */
  handheld?: {amp?: number; hz?: number; rot?: number; seed?: number};
  /** Boil-stepped decaying shake: amp [16,12] px, d .25 s, every 1 frame, at (frame) or hits (frames[]). */
  shake?: {amp?: number | [number, number]; d?: number; every?: number; at?: number; hits?: number[]; seed?: number};
  /** Loop n source frames, `step` apart, from frame `from` (n 3, step 1). */
  stutter?: {n?: number; step?: number; from?: number};
  /** Ghost trail of earlier frames: n 3, step 2, alpha .35. */
  trail?: {n?: number; step?: number; alpha?: number};
  /** Constant extra scale to hide edges. */
  overscan?: number;
};
