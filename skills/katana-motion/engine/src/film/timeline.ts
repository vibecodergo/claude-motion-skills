/**
 * timeline.ts — deterministic timeline builder (pure, no React, no remotion).
 *   FilmSpec  →  beat grid, scene frames snapped to beats, transition overlaps, energy events, safe zone.
 *
 * Conventions
 *  - Beat 0 is film frame 0. `music.offsetSec` is the downbeat position inside the audio file; the audio is trimmed to match.
 *  - A scene's NOMINAL window [nominalStart, nominalEnd) is on the beat grid. Its transition-in is CENTRED on nominalStart:
 *    the TransitionSeries sequence starts at `from = nominalStart - floor(T/2)` so the visual cut (transition midpoint) lands on the beat.
 *  - Scene components see local frame 0 = nominalStart (the renderer shifts time by `lead`), so `beatAt(k)` is exact.
 */
import {
  FORMAT_DIMS,
  SAFE_FRACTIONS,
  type EnergyLevel,
  type FilmSpec,
  type FormatKey,
} from './spec';

// ---------- beat grid ----------
export const framesPerBeat = (bpm: number, fps: number): number => (fps * 60) / bpm;
/** Global frame of (possibly fractional) beat n. Same rounding as src/lib/beat.ts → beatFrame. */
export const beatFrame = (n: number, bpm: number, fps: number): number => Math.round(n * framesPerBeat(bpm, fps));
const quant = (b: number) => Math.max(0.5, Math.round(b * 2) / 2);

// ---------- deterministic rng ----------
export const mulberry32 = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// ---------- types ----------
export type SceneTiming = {
  index: number;
  id: string;
  type: string;
  startBeat: number;
  beats: number;
  nominalStart: number;
  nominalEnd: number;
  nominalFrames: number;
  /** TransitionSeries.Sequence placement and length (global frames) */
  from: number;
  durationInFrames: number;
  /** frames of this sequence that precede nominalStart (= floor(T/2)) */
  lead: number;
  /** frames after nominalEnd (= ceil(T_next/2)) */
  tail: number;
  transition: {type: string; durationFrames: number; props?: Record<string, unknown>; /** fraction of the transition where the visual cut happens */ cut: number};
};

export type FlashEvent = {frame: number; kind: 'white' | 'accent'; duration: number};
export type ShakeEvent = {frame: number; amp: number; decay: number};
export type PunchEvent = {frame: number; scale: number; decay: number};
export type GlitchEvent = {frame: number; amount: number; duration: number};
export type EnergyEvents = {
  flashes: FlashEvent[];
  shakes: ShakeEvent[];
  punches: PunchEvent[];
  glitches: GlitchEvent[];
  /** sticker bursts: each = start frames (global) of a few stickers */
  stickerBursts?: number[][];
  /** energy sub-cuts INSIDE scenes (global frames): the renderer re-frames the shot on each (zoom/pan steps) */
  cuts?: number[];
  /** zoom-ladder runs: each = the 4 beat frames of a 16th-note jump zoom */
  ladders?: number[][];
};

export type EnergyContext = {
  energy: EnergyLevel;
  seed: number;
  fps: number;
  bpm: number;
  totalFrames: number;
  beatFrames: number[];
  cutFrames: number[];
  scenes: SceneTiming[];
  /** frame at which the end card starts (events stop there) */
  endCardStart: number;
};
export type EnergyGenerator = (ctx: EnergyContext) => EnergyEvents;

export type Timeline = {
  fps: number;
  width: number;
  height: number;
  format: FormatKey;
  bpm: number;
  framesPerBeat: number;
  totalFrames: number;
  totalBeats: number;
  durationSec: number;
  beatFrames: number[];
  /** nominal frames of every cut (scene i>0) */
  cuts: number[];
  /** energy sub-cuts inside scenes (see EnergyEvents.cuts); total cut rate = (cuts + subCuts)/duration */
  subCuts: number[];
  scenes: SceneTiming[];
  energy: EnergyEvents;
  safe: {top: number; bottom: number; left: number; right: number; x: number; y: number; w: number; h: number};
  warnings: string[];
};

/** Katana preset rates per second (src/katana/energy.ts ENERGY_PRESETS) — the film must reach >= 0.6x of these. */
export const ENERGY_TARGETS: Record<EnergyLevel, {cuts: number; flashes: number; shakes: number; punches: number; glitches: number}> = {
  calma: {cuts: 0.4, flashes: 0, shakes: 0, punches: 0.2, glitches: 0},
  media: {cuts: 1, flashes: 0.25, shakes: 0.25, punches: 0.5, glitches: 0.1},
  alta: {cuts: 2, flashes: 0.6, shakes: 0.7, punches: 1.2, glitches: 0.3},
  katana: {cuts: 3.5, flashes: 1.1, shakes: 1.4, punches: 2, glitches: 0.6},
};

/** Beat-grid sub-cuts hitting ~rate cuts/s: finest beat subdivision that fits, error-diffused (same idea as katana's plan). */
export const planSubCuts = (ctx: {bpm: number; fps: number; totalFrames: number; seed: number; endCardStart: number}, rate: number): number[] => {
  if (rate <= 0) return [];
  const fpb = framesPerBeat(ctx.bpm, ctx.fps);
  const bps = ctx.bpm / 60;
  let sub = 4;
  for (const s of [4, 2, 1, 0.5, 0.25]) if (bps / s >= rate) sub = s;
  const rnd = mulberry32(ctx.seed * 31 + 5);
  const out: number[] = [];
  let acc = rnd() * 0.999;
  const ratio = Math.min(1, rate / (bps / sub));
  for (let n = 1; Math.round(n * sub * fpb) < ctx.endCardStart - 3; n++) {
    acc += ratio;
    if (acc >= 1) { out.push(Math.round(n * sub * fpb)); acc -= 1; }
  }
  return out.filter((f, i, a) => i === 0 || f - a[i - 1] >= 4);
};

// ---------- energy (local generator; swap with setEnergyGenerator) ----------
type Level = {
  flashEvery: number;
  flashOnCuts: boolean;
  punchEvery: number;
  punchScale: number;
  punchOnCuts: boolean;
  shakeEvery: number;
  shakePx: number;
  shakeOnCuts: boolean;
  glitchProb: number;
  glitchOnCuts: boolean;
};
export const ENERGY_LEVELS: Record<EnergyLevel, Level> = {
  calma: {flashEvery: 0, flashOnCuts: false, punchEvery: 0, punchScale: 1.02, punchOnCuts: true, shakeEvery: 0, shakePx: 0, shakeOnCuts: false, glitchProb: 0, glitchOnCuts: false},
  media: {flashEvery: 8, flashOnCuts: false, punchEvery: 4, punchScale: 1.04, punchOnCuts: true, shakeEvery: 0, shakePx: 4, shakeOnCuts: true, glitchProb: 0, glitchOnCuts: false},
  alta: {flashEvery: 4, flashOnCuts: false, punchEvery: 2, punchScale: 1.07, punchOnCuts: true, shakeEvery: 4, shakePx: 10, shakeOnCuts: true, glitchProb: 0.25, glitchOnCuts: true},
  katana: {flashEvery: 2, flashOnCuts: true, punchEvery: 1, punchScale: 1.1, punchOnCuts: true, shakeEvery: 1, shakePx: 16, shakeOnCuts: true, glitchProb: 0.35, glitchOnCuts: true},
};

export const localEnergyGenerator: EnergyGenerator = (ctx) => {
  const L = ENERGY_LEVELS[ctx.energy];
  const rnd = mulberry32(ctx.seed * 7919 + 13);
  const ev: EnergyEvents = {flashes: [], shakes: [], punches: [], glitches: [], stickerBursts: []};
  const until = ctx.endCardStart; // calm down on the end card
  const cutSet = new Set(ctx.cutFrames);
  let flashN = 0;
  ctx.beatFrames.forEach((f, b) => {
    if (f >= until) return;
    const onCut = cutSet.has(f);
    if (L.flashEvery && b > 0 && b % L.flashEvery === 0) ev.flashes.push({frame: f, kind: flashN++ % 2 ? 'accent' : 'white', duration: 2});
    if (L.punchEvery && b % L.punchEvery === 0) ev.punches.push({frame: f, scale: 1 + (L.punchScale - 1) * (0.75 + 0.25 * rnd()), decay: 7});
    if (L.shakeEvery && b > 0 && b % L.shakeEvery === 0) ev.shakes.push({frame: f, amp: L.shakePx * (0.6 + 0.4 * rnd()), decay: 9});
    if (L.glitchProb && b > 0 && rnd() < L.glitchProb) ev.glitches.push({frame: f, amount: 0.5 + 0.5 * rnd(), duration: 4});
    void onCut;
  });
  ctx.cutFrames.forEach((f) => {
    if (f > until) return;
    if (L.flashOnCuts && f > 0 && !ev.flashes.some((x) => x.frame === f)) ev.flashes.push({frame: f, kind: flashN++ % 2 ? 'accent' : 'white', duration: 2});
    if (L.punchOnCuts && !ev.punches.some((x) => x.frame === f)) ev.punches.push({frame: f, scale: 1 + (L.punchScale - 1) * 0.9, decay: 7});
    if (L.shakeOnCuts && L.shakePx > 0 && !ev.shakes.some((x) => x.frame === f)) ev.shakes.push({frame: f, amp: L.shakePx, decay: 9});
    if (L.glitchOnCuts && !ev.glitches.some((x) => x.frame === f)) ev.glitches.push({frame: f, amount: 1, duration: 4});
  });
  const by = (a: {frame: number}, b: {frame: number}) => a.frame - b.frame;
  ev.flashes.sort(by); ev.punches.sort(by); ev.shakes.sort(by); ev.glitches.sort(by);
  ev.cuts = planSubCuts(ctx, ENERGY_TARGETS[ctx.energy].cuts);
  return ev;
};

// ---------- builder ----------
export type BuildOptions = {
  /** default length in beats of a scene type when neither beats nor durationSec are given */
  defaultBeats?: (type: string, props: Record<string, unknown>) => number;
  energyGenerator?: EnergyGenerator;
  /** per transition type: default length in frames (when spec says 0) and the progress where the cut sits (default 0.5) */
  transitionInfo?: (type: string, fps: number) => {frames?: number; cut?: number} | undefined;
};

export const buildTimeline = (spec: FilmSpec, opts: BuildOptions = {}): Timeline => {
  const {fps, format, seed} = spec.meta;
  const {bpm, energy} = spec.music;
  const fpb = framesPerBeat(bpm, fps);
  const secPerBeat = 60 / bpm;
  const dims = FORMAT_DIMS[format];
  const warnings: string[] = [];

  // 1) scene lengths in beats
  type Raw = {id: string; type: string; beats: number; transition: {type: string; durationFrames: number; props?: Record<string, unknown>}};
  const raw: Raw[] = spec.scenes.map((s) => ({
    id: s.id,
    type: s.type,
    beats: quant(s.beats ?? (s.durationSec ? s.durationSec / secPerBeat : (opts.defaultBeats?.(s.type, s.props) ?? 4))),
    transition: s.transitionIn,
  }));
  raw.push({id: 'end-card', type: 'end-card', beats: quant(spec.endCard.beats), transition: spec.endCard.transitionIn});

  // 2) optional fit to meta.durationSec: last content scene absorbs the difference
  if (spec.meta.durationSec) {
    const target = quant(spec.meta.durationSec / secPerBeat);
    const sum = raw.reduce((a, r) => a + r.beats, 0);
    if (Math.abs(target - sum) >= 0.5) {
      const idx = raw.length - 2;
      const nb = Math.max(0.5, raw[idx].beats + (target - sum));
      warnings.push(`durationSec fit: scene "${raw[idx].id}" ${raw[idx].beats} → ${nb} beats`);
      raw[idx].beats = nb;
    }
  }

  // 3) nominal frames on the grid
  let cum = 0;
  const nominal = raw.map((r) => {
    const startBeat = cum;
    cum += r.beats;
    const nominalStart = beatFrame(startBeat, bpm, fps);
    const nominalEnd = beatFrame(cum, bpm, fps);
    return {...r, startBeat, nominalStart, nominalEnd};
  });
  const totalFrames = nominal[nominal.length - 1].nominalEnd;
  const totalBeats = cum;

  // 4) transitions: clamp, place the visual cut (default: transition midpoint) on the beat
  const info = nominal.map((n) => (n.transition.type === 'cut' ? undefined : opts.transitionInfo?.(n.transition.type, fps)));
  const T = nominal.map((n, i) => {
    if (i === 0 || n.transition.type === 'cut') return 0;
    const want = n.transition.durationFrames > 0 ? n.transition.durationFrames : (info[i]?.frames ?? 0);
    if (want <= 0) return 0;
    const prev = nominal[i - 1].nominalEnd - nominal[i - 1].nominalStart;
    const cur = n.nominalEnd - n.nominalStart;
    const max = Math.max(0, Math.floor(0.6 * Math.min(prev, cur)));
    const t = Math.min(want, max);
    if (t < want) warnings.push(`scene "${n.id}": transition ${want}f clamped to ${t}f (scenes too short)`);
    return t;
  });
  const CUT = nominal.map((_, i) => Math.min(0.9, Math.max(0.1, info[i]?.cut ?? 0.5)));
  const LEAD = T.map((v, i) => (v ? Math.floor(v * CUT[i]) : 0));
  const scenes: SceneTiming[] = nominal.map((n, i) => {
    const lead = LEAD[i];
    const tail = i < nominal.length - 1 ? T[i + 1] - LEAD[i + 1] : 0;
    const from = n.nominalStart - lead;
    const durationInFrames = n.nominalEnd + tail - from;
    return {
      index: i,
      id: n.id,
      type: n.type,
      startBeat: n.startBeat,
      beats: n.beats,
      nominalStart: n.nominalStart,
      nominalEnd: n.nominalEnd,
      nominalFrames: n.nominalEnd - n.nominalStart,
      from,
      durationInFrames,
      lead,
      tail,
      transition: {type: T[i] ? n.transition.type : 'cut', durationFrames: T[i], props: n.transition.props, cut: CUT[i]},
    };
  });

  // 5) beat grid + energy
  const beatFrames: number[] = [];
  for (let b = 0; ; b++) {
    const f = beatFrame(b, bpm, fps);
    if (f >= totalFrames) break;
    beatFrames.push(f);
  }
  const cuts = scenes.slice(1).map((s) => s.nominalStart);
  const gen = opts.energyGenerator ?? localEnergyGenerator;
  const energyEvents = gen({
    energy,
    seed,
    fps,
    bpm,
    totalFrames,
    beatFrames,
    cutFrames: cuts,
    scenes,
    endCardStart: scenes[scenes.length - 1].nominalStart,
  });

  // 6) safe zone
  const sf = SAFE_FRACTIONS[format];
  const safe = {top: sf.top * dims.height, bottom: sf.bottom * dims.height, left: sf.left * dims.width, right: sf.right * dims.width, x: 0, y: 0, w: 0, h: 0};
  safe.x = safe.left;
  safe.y = safe.top;
  safe.w = dims.width - safe.left - safe.right;
  safe.h = dims.height - safe.top - safe.bottom;

  // sub-cuts: drop the ones that sit on / next to a scene cut or inside the end card
  const endStart = scenes[scenes.length - 1].nominalStart;
  const sub = (energyEvents.cuts ?? []).filter((f) => f > 3 && f < endStart - 3 && cuts.every((c) => Math.abs(c - f) > 5));
  const tl = {
    fps,
    width: dims.width,
    height: dims.height,
    format,
    bpm,
    framesPerBeat: fpb,
    totalFrames,
    totalBeats,
    durationSec: totalFrames / fps,
    beatFrames,
    cuts,
    subCuts: [] as number[],
    scenes,
    energy: energyEvents,
    safe,
    warnings,
  };
  tl.subCuts = sub;
  return tl;
};

/** Local frame (relative to scene nominalStart) of the k-th beat of a scene (k may be fractional). */
export const sceneBeatAt = (t: Timeline, s: SceneTiming, k: number): number =>
  beatFrame(s.startBeat + k, t.bpm, t.fps) - s.nominalStart;

/** Energy statistics per second (events / s) — compare against the Katana reference rates. */
export const energyRates = (t: Timeline) => {
  const d = t.durationSec;
  return {
    cutsPerSec: (t.cuts.length + t.subCuts.length) / d,
    sceneCutsPerSec: t.cuts.length / d,
    flashesPerSec: t.energy.flashes.length / d,
    shakesPerSec: t.energy.shakes.length / d,
    punchesPerSec: t.energy.punches.length / d,
    glitchesPerSec: t.energy.glitches.length / d,
    laddersPerSec: (t.energy.ladders ?? []).length / d,
  };
};
