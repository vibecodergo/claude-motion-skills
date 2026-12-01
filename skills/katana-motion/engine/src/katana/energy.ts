/**
 * energy.ts — Katana energy presets -> deterministic EnergyPlan on the beat grid.
 *
 * Katana source: brief.md §C ("Energy measured per second: cuts, flashes, shake bursts, camera moves, hits; output must keep
 * >= 0.6x the reference rates; beat grid t(b)=phase+b*period") and qa.md #19.
 *
 *   ENERGY_PRESETS: Calma | Media | Alta | Katana   (rates per second)
 *   generateEnergyPlan({preset, bpm, durationInFrames, fps=30, seed=1, phase=0}) -> EnergyPlan
 *       cuts / flashes / shakes / punches / glitches: frame lists; ladders: number[][] (each run = 4 beat frames of the 16th-note jump zoom)
 *       Rates are met with error-diffusion on the beat grid (cuts on the finest beat subdivision that fits), so measure ~= preset.
 *   measureEnergy(plan) -> rates per second (+ onBeatShare = share of cuts within 1 frame of a beat)
 *   checkEnergy(plan, target, ratio=.6) -> {ok, rows}: every target rate > 0 must be >= 0.6 x target
 *   planShots(plan) -> [{from,to,index}],  planToCamera(plan, from, to, base?) -> CameraSpec for that shot (local frames)
 */
import type {CameraSpec} from './camera/types';
import {hash} from './util';

export type EnergyName = 'Calma' | 'Media' | 'Alta' | 'Katana';

export type EnergyRates = {
  cutsPerSec: number;
  flashesPerSec: number;
  shakesPerSec: number;
  punchesPerSec: number;
  laddersPerSec: number;
  glitchesPerSec: number;
};

export type EnergyPreset = EnergyRates & {shakeAmp: [number, number]; punchAmt: number; grain: number};

export const ENERGY_PRESETS: Record<EnergyName, EnergyPreset> = {
  Calma: {cutsPerSec: 0.4, flashesPerSec: 0, shakesPerSec: 0, punchesPerSec: 0.2, laddersPerSec: 0, glitchesPerSec: 0, shakeAmp: [0, 0], punchAmt: 0.03, grain: 0.1},
  Media: {cutsPerSec: 1, flashesPerSec: 0.25, shakesPerSec: 0.25, punchesPerSec: 0.5, laddersPerSec: 0.08, glitchesPerSec: 0.1, shakeAmp: [8, 6], punchAmt: 0.05, grain: 0.18},
  Alta: {cutsPerSec: 2, flashesPerSec: 0.6, shakesPerSec: 0.7, punchesPerSec: 1.2, laddersPerSec: 0.2, glitchesPerSec: 0.3, shakeAmp: [14, 10], punchAmt: 0.07, grain: 0.26},
  Katana: {cutsPerSec: 3.5, flashesPerSec: 1.1, shakesPerSec: 1.4, punchesPerSec: 2, laddersPerSec: 0.45, glitchesPerSec: 0.6, shakeAmp: [16, 12], punchAmt: 0.09, grain: 0.32},
};

export type EnergyPlan = {
  preset: EnergyName;
  bpm: number;
  fps: number;
  durationInFrames: number;
  seed: number;
  beats: number[];
  cuts: number[];
  flashes: number[];
  shakes: number[];
  punches: number[];
  ladders: number[][];
  glitches: number[];
  /** sticker bursts: each = start frames of >=3 stickers (3 Alta, 4 Katana, 2 Media, 0 Calma), 3 frames apart */
  stickerBursts: number[][];
};

/** Error-diffusion pick of ~`rate*dur` items from an ordered candidate list (seeded phase). */
const pick = (cands: number[], ratio: number, seed: number, salt: number): number[] => {
  const out: number[] = [];
  let acc = hash(seed, salt) * 0.999;
  for (const c of cands) {
    acc += Math.min(1, ratio);
    if (acc >= 1) {
      out.push(c);
      acc -= 1;
    }
  }
  return out;
};

export const generateEnergyPlan = (o: {
  preset: EnergyName;
  bpm: number;
  durationInFrames: number;
  fps?: number;
  seed?: number;
  phase?: number;
}): EnergyPlan => {
  const fps = o.fps ?? 30;
  const seed = o.seed ?? 1;
  const phase = o.phase ?? 0;
  const P = ENERGY_PRESETS[o.preset];
  const fpb = (fps * 60) / o.bpm;
  const dur = o.durationInFrames;
  const beats: number[] = [];
  for (let b = 0; phase + b * fpb < dur; b++) beats.push(Math.round(phase + b * fpb));

  // cuts: finest subdivision (in beats) whose slot rate >= wanted rate, then thin by error diffusion
  const beatsPerSec = o.bpm / 60;
  const subs = [4, 2, 1, 0.5, 0.25];
  let sub = subs[0];
  for (const s of subs) if (beatsPerSec / s >= P.cutsPerSec) sub = s;
  const slots: number[] = [];
  for (let n = 1; phase + n * sub * fpb < dur - 3; n++) slots.push(Math.round(phase + n * sub * fpb));
  const slotRate = beatsPerSec / sub;
  const cuts = P.cutsPerSec > 0 ? pick(slots, P.cutsPerSec / slotRate, seed, 1).filter((f, i, a) => i === 0 || f - a[i - 1] >= 4) : [];

  const grid = Array.from(new Set([...cuts, ...beats.filter((b) => b > 0 && b < dur - 3)])).sort((a, b) => a - b);
  const dsec = dur / fps;
  const take = (cands: number[], rate: number, salt: number) =>
    cands.length ? pick(cands, (rate * dsec) / cands.length, seed, salt) : [];
  const flashes = take(cuts, P.flashesPerSec, 2);
  const glitchCands = cuts.filter((c) => !flashes.includes(c));
  const glitches = take(glitchCands, P.glitchesPerSec, 3);
  const shakes = take(cuts.length >= 3 ? cuts : grid, P.shakesPerSec, 4);
  const punches = take(grid, P.punchesPerSec, 5);
  // ladders: runs of 4 consecutive beats
  const runs: number[][] = [];
  for (let i = 0; i + 3 < beats.length; i += 4) runs.push(beats.slice(i, i + 4));
  const ladders = runs.length ? pick(runs.map((_, i) => i), (P.laddersPerSec * dsec) / runs.length, seed, 6).map((i) => runs[i]) : [];
  const per = {Calma: 0, Media: 2, Alta: 3, Katana: 4}[o.preset];
  const burstStarts = take(beats.filter((b) => b > 6 && b < dur - 40), P.cutsPerSec * 0.35, 7);
  const stickerBursts = per ? burstStarts.map((b) => Array.from({length: per}, (_, i) => b + i * 3)) : [];
  return {preset: o.preset, bpm: o.bpm, fps, durationInFrames: dur, seed, beats, cuts, flashes, shakes, punches, ladders, glitches, stickerBursts};
};

export type EnergyMeasure = EnergyRates & {onBeatShare: number};

export const measureEnergy = (plan: EnergyPlan): EnergyMeasure => {
  const s = plan.durationInFrames / plan.fps;
  const onBeat = plan.cuts.filter((c) => plan.beats.some((b) => Math.abs(b - c) <= 1)).length;
  const onGrid = plan.cuts.filter((c) => {
    const fpb = (plan.fps * 60) / plan.bpm;
    const r = (c / fpb) % 0.25;
    return Math.min(r, 0.25 - r) * fpb <= 1;
  }).length;
  return {
    cutsPerSec: plan.cuts.length / s,
    flashesPerSec: plan.flashes.length / s,
    shakesPerSec: plan.shakes.length / s,
    punchesPerSec: plan.punches.length / s,
    laddersPerSec: plan.ladders.length / s,
    glitchesPerSec: plan.glitches.length / s,
    onBeatShare: plan.cuts.length ? Math.max(onBeat, onGrid) / plan.cuts.length : 1,
  };
};

export type EnergyCheckRow = {key: keyof EnergyRates; target: number; ours: number; ratio: number; pass: boolean};
/** The 0.6x rule: every rate the target uses (> 0) must be >= 0.6 x target. */
export const checkEnergy = (
  plan: EnergyPlan,
  target: Partial<EnergyRates> | EnergyPlan | EnergyName,
  ratio = 0.6,
): {ok: boolean; rows: EnergyCheckRow[]; ratio: number} => {
  const t: Partial<EnergyRates> =
    typeof target === 'string' ? ENERGY_PRESETS[target] : 'cuts' in target && 'beats' in target ? measureEnergy(target as EnergyPlan) : (target as Partial<EnergyRates>);
  const ours = measureEnergy(plan);
  const keys: (keyof EnergyRates)[] = ['cutsPerSec', 'flashesPerSec', 'shakesPerSec', 'punchesPerSec', 'laddersPerSec', 'glitchesPerSec'];
  const rows: EnergyCheckRow[] = keys
    .filter((k) => (t[k] ?? 0) > 0)
    .map((k) => ({key: k, target: t[k] as number, ours: ours[k], ratio: ours[k] / (t[k] as number), pass: ours[k] >= ratio * (t[k] as number) - 1e-9}));
  return {ok: rows.every((r) => r.pass), rows, ratio};
};

export const planShots = (plan: EnergyPlan): {from: number; to: number; index: number}[] => {
  const edges = [0, ...plan.cuts, plan.durationInFrames];
  return edges.slice(0, -1).map((from, index) => ({from, to: edges[index + 1], index}));
};

/** Camera spec for the shot [from,to) from the plan (all frame lists local to the shot). */
export const planToCamera = (plan: EnergyPlan, from: number, to: number, base: CameraSpec = {}): CameraSpec => {
  const P = ENERGY_PRESETS[plan.preset];
  const inShot = (f: number) => f >= from && f < to;
  const punchHits = plan.punches.filter(inShot).map((f) => f - from);
  const shakeHits = plan.shakes.filter(inShot).map((f) => f - from);
  const run = plan.ladders.find((r) => inShot(r[0]));
  const cam: CameraSpec = {...base};
  if (punchHits.length) cam.punch = {amt: P.punchAmt, d: 0.25, curve: 2, hits: punchHits, ...base.punch};
  if (shakeHits.length && P.shakeAmp[0] > 0) cam.shake = {amp: P.shakeAmp, d: 0.25, every: 1, hits: shakeHits, seed: plan.seed, ...base.shake};
  if (run) {
    const beats = run.filter((f) => f < to).map((f) => f - from);
    cam.ladder = {steps: [1, 1.12, 1.24, 1.36], beats, ...base.ladder};
  }
  return cam;
};
