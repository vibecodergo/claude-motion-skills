/**
 * FilmComposition.tsx — <Film spec={FilmSpec}/> renders the whole finished film from one JSON spec.
 *
 *   scenes (TransitionSeries, cuts centred on beats) → energy camera (shake/punch)
 *     → grade → halation → vignette → grain → chroma → flash frames
 *   + per-scene: camera, look, overlays, text layers in the safe zone; music; end card (last scene).
 */
import React, {useEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, Audio, Freeze, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {validateFilm, knownKeys, defaultBeatsFor, getScene, getCamera, getLook, getOverlay, getTransition, getEnergyGenerator, transitionInfo, warnOnce} from './adapters';
import './bootstrap';
import {FilmContext, SceneContext, makeFilmCtx, makeSceneCtx, useFilm, useScene} from './context';
import {bindFonts, useFilmFonts} from './fonts';
import {Chroma, EnergyCamera, FinishLens, FinishTop, Grade, Halation} from './finish';
import {buildTimeline, energyRates, ENERGY_TARGETS, type SceneTiming, type Timeline} from './timeline';
import {z} from 'zod';
import {TextLayers} from './text';
import type {FilmSpec, FilmSpecInput, SceneSpec} from './spec';

/** transition types that already blow out / wash the frame at the cut */
export const FLASHY = new Set(['flashBurn', 'flashAccent', 'flashBurnSoft', 'flashlight', 'white', 'dip', 'lightLeak', 'crossZoom', 'zoomThrough', 'magenta']);

export type PreparedFilm = {spec: FilmSpec; timeline: Timeline; warnings: string[]};
const cache = new WeakMap<object, PreparedFilm>();

/** Validate + build the timeline. Throws one readable Error when the spec is invalid. */
export const prepareFilm = (input: FilmSpecInput | FilmSpec): PreparedFilm => {
  const hit = typeof input === 'object' && input ? cache.get(input) : undefined;
  if (hit) return hit;
  const v = validateFilm(input);
  if (!v.ok) throw new Error(`Invalid FilmSpec:\n - ${v.errors.join('\n - ')}`);
  v.warnings.forEach((w) => warnOnce(w));
  const timeline = buildTimeline(v.spec, {defaultBeats: defaultBeatsFor, energyGenerator: getEnergyGenerator(), transitionInfo});
  // guard: never stack an energy flash on a flash-type transition (that would hold a washed-out frame for >2 frames)
  const flashyCuts = timeline.scenes.filter((s) => FLASHY.has(s.transition.type)).map((s) => s.nominalStart);
  timeline.energy.flashes = timeline.energy.flashes.filter((fl) => flashyCuts.every((c) => Math.abs(fl.frame - c) > 5));
  if (v.spec.identity.flash === 'off') timeline.energy.flashes = []; // identity.flash:'off' → no energy flashes at all
  timeline.warnings.forEach((w) => warnOnce(w));
  const out = {spec: v.spec, timeline, warnings: [...v.warnings, ...timeline.warnings]};
  if (typeof input === 'object' && input) cache.set(input, out);
  return out;
};

/**
 * Strict validation against the LIVE registries: unknown scene / overlay / transition / look / text-anim keys and unknown
 * scene props are ERRORS (the renderer itself only warns and falls back). Used by the CLI (`strict` input prop).
 */
export const strictCheck = (spec: FilmSpec): string[] => {
  const k = knownKeys();
  const errs: string[] = [];
  const has = (list: string[] | undefined, key: string) => !list || list.includes(key);
  const look = (key: string, where: string) => { if (key !== 'clean' && !has(k.looks, key)) errs.push(`${where}: unknown look "${key}"`); };
  look(spec.identity.look, 'identity.look');
  spec.scenes.forEach((s, i) => {
    const w = `scenes[${i}] (${s.id})`;
    if (!has(k.scenes, s.type)) errs.push(`${w}.type: unknown scene type "${s.type}" (known: ${k.scenes?.join(', ')})`);
    else {
      const def = getScene(s.type);
      const sch = def.propsSchema;
      if (sch instanceof z.ZodObject) {
        const known = Object.keys(sch.shape);
        const unknown = Object.keys(s.props).filter((p) => !known.includes(p));
        if (unknown.length) errs.push(`${w}.props: unknown prop(s) ${unknown.map((u) => `"${u}"`).join(', ')} for "${s.type}" (known: ${known.join(', ')})`);
      }
      const r = sch.safeParse(s.props);
      if (!r.success) errs.push(`${w}.props: ${r.error.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; ')}`);
    }
    if (i > 0 && !has(k.transitions, s.transitionIn.type)) errs.push(`${w}.transitionIn.type: unknown transition "${s.transitionIn.type}"`);
    if (s.look) look(s.look, `${w}.look`);
    (s.overlays ?? []).forEach((o) => { const key = (typeof o === 'string' ? o : o.key).split(':')[0]; if (!has(k.overlays, key)) errs.push(`${w}.overlays: unknown overlay "${key}"`); });
    (s.text ?? []).forEach((t, j) => { if (!has(k.textAnims, t.anim)) errs.push(`${w}.text[${j}].anim: unknown text anim "${t.anim}"`); });
  });
  if (!has(k.transitions, spec.endCard.transitionIn.type)) errs.push(`endCard.transitionIn.type: unknown transition "${spec.endCard.transitionIn.type}"`);
  return errs;
};

/** JSON-serialisable summary (scene table, energy rates vs targets) — same generator/registries as the render. */
export const filmReport = (p: PreparedFilm) => {
  const t = p.timeline;
  const r = energyRates(t);
  const target = ENERGY_TARGETS[p.spec.music.energy];
  const rows = ([['cuts', r.cutsPerSec, target.cuts], ['flashes', r.flashesPerSec, target.flashes], ['shakes', r.shakesPerSec, target.shakes], ['punches', r.punchesPerSec, target.punches], ['glitches', r.glitchesPerSec, target.glitches]] as const).map(([key, ours, tgt]) => ({key, ours, target: tgt, ratio: tgt > 0 ? ours / tgt : null, pass: tgt <= 0 || ours >= 0.6 * tgt}));
  return {
    title: p.spec.meta.title,
    width: t.width, height: t.height, fps: t.fps, bpm: t.bpm, framesPerBeat: t.framesPerBeat, totalFrames: t.totalFrames, durationSec: t.durationSec, energy: p.spec.music.energy,
    scenes: t.scenes.map((s) => ({index: s.index, id: s.id, type: s.type, beats: s.beats, start: s.nominalStart, end: s.nominalEnd, transition: s.transition.type, transitionFrames: s.transition.durationFrames})),
    energyRates: {...r, sceneCuts: t.cuts.length, subCuts: t.subCuts.length, rows, ok: rows.every((x) => x.pass)},
    /** frame windows where a full-frame flash is allowed (energy flashes + flash-type transition cuts) */
    flashWindows: [
      ...t.energy.flashes.map((x) => [x.frame, x.frame + 3]),
      ...t.scenes.filter((s) => FLASHY.has(s.transition.type)).map((s) => [s.nominalStart - 3, s.nominalStart + 4]),
    ],
    warnings: p.warnings,
  };
};

/** For <Composition calculateMetadata={filmCalculateMetadata}> — size, fps and duration come from the spec. Input prop `strict` (CLI) makes unknown keys fatal. */
export const filmCalculateMetadata = ({props}: {props: {spec: FilmSpecInput; strict?: boolean}}) => {
  const prepared = prepareFilm(props.spec);
  if (props.strict) {
    const errs = strictCheck(prepared.spec);
    if (errs.length) throw new Error(`Invalid FilmSpec (strict):\n - ${errs.join('\n - ')}`);
  }
  const {timeline} = prepared;
  return {durationInFrames: timeline.totalFrames, fps: timeline.fps, width: timeline.width, height: timeline.height, props: {...props, report: filmReport(prepared)}};
};

// ───────── helpers ─────────
class Guard extends React.Component<{label: string; children: React.ReactNode}, {failed: boolean}> {
  state = {failed: false};
  static getDerivedStateFromError() { return {failed: true}; }
  componentDidCatch(e: unknown) { console.warn(`[film] scene "${this.props.label}" crashed — rendering an empty scene`, e); }
  render() { return this.state.failed ? null : this.props.children; }
}

/** Local frame 0 = nominal start: the first `lead` frames (transition lead-in) show frame 0 frozen. */
const TimeShift: React.FC<{lead: number; duration: number; children: React.ReactNode}> = ({lead, duration, children}) => {
  if (lead <= 0) return <>{children}</>;
  return (
    <>
      <Sequence from={0} durationInFrames={lead}>
        <Freeze frame={0}>{children}</Freeze>
      </Sequence>
      <Sequence from={lead} durationInFrames={Math.max(1, duration - lead)}>
        {children}
      </Sequence>
    </>
  );
};

/** Energy-driven shot changes inside a scene: hard re-framings (zoom/pan steps) on the plan's sub-cuts, and 16th-note zoom ladders. */
const FRAMINGS: [number, string][] = [[1.16, '35% 40%'], [1.3, '65% 55%'], [1.1, '60% 35%'], [1.22, '40% 62%'], [1.38, '50% 45%'], [1.12, '70% 60%']];
const LADDER = [1, 1.12, 1.24, 1.36];
const MILD: [number, string][] = [[1.04, '50% 50%'], [1, '50% 50%'], [1.05, '50% 50%'], [1, '50% 50%']];
const ReFrame: React.FC<{mode: 'full' | 'mild'; children: React.ReactNode}> = ({mode, children}) => {
  const frame = useCurrentFrame();
  const S = useScene();
  const {cuts, ladders} = S.events;
  if (!cuts.length && !ladders.length) return <>{children}</>;
  let z = 1;
  let origin = '50% 50%';
  const shot = cuts.filter((c) => c <= frame).length;
  if (shot > 0) [z, origin] = (mode === 'full' ? FRAMINGS : MILD)[(shot + S.index) % (mode === 'full' ? FRAMINGS.length : MILD.length)];
  for (const run of mode === 'full' ? ladders : []) {
    const last = run[run.length - 1];
    if (frame >= run[0] && frame < last + 15) {
      z = LADDER[Math.min(LADDER.length - 1, run.filter((b) => b <= frame).length - 1)];
      origin = '50% 50%';
    }
  }
  return <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: origin}}>{children}</AbsoluteFill>;
};

const parseOverlay = (o: string | {key: string; intensity?: number; params?: Record<string, any>}) => {
  if (typeof o !== 'string') return {key: o.key, intensity: o.intensity ?? 1, params: o.params};
  const [key, val] = o.split(':');
  const n = val === undefined ? 1 : Number(val);
  return {key, intensity: Number.isFinite(n) ? n : 1, params: undefined as Record<string, any> | undefined};
};

const SceneRoot: React.FC<{scene: SceneSpec; timing: SceneTiming}> = ({scene, timing}) => {
  const F = useFilm();
  const def = getScene(scene.type);
  const scheme = scene.scheme ?? def.defaultScheme ?? 'base';
  const parsed = def.propsSchema.safeParse(scene.props);
  let props: Record<string, any> = scene.props;
  if (parsed.success) props = parsed.data as Record<string, any>;
  else {
    warnOnce(`scene "${scene.id}" (${scene.type}) props invalid: ${parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')} — using defaults`);
    const d = def.propsSchema.safeParse({});
    props = d.success ? (d.data as Record<string, any>) : {};
  }
  const sctx = useMemo(() => makeSceneCtx(F, timing, scheme, props), [F, timing, scheme, scene.props]);
  const Comp = def.component;
  const lookKey = scene.look ?? F.spec.identity.look;
  const look = getLook(lookKey);
  const applyLook = !def.noLook && look && lookKey !== 'clean' && (!!scene.look || def.lookable || look.scope === 'all');
  const overlays = (scene.overlays ?? []).map(parseOverlay).map((o) => ({...o, entry: getOverlay(o.key)})).filter((o) => o.entry);
  const Camera = scene.camera ? getCamera() : null;

  let content: React.ReactNode = (
    <Guard label={scene.id}>
      <Comp {...props} />
    </Guard>
  );
  overlays.filter((o) => o.entry!.mode === 'wrap').forEach((o) => {
    const O = o.entry!.component;
    content = <O intensity={o.intensity} params={o.params}>{content}</O>;
  });
  if (applyLook && look) {
    const L = look.component;
    content = (
      <L palette={F.palette} colors={sctx.colors} strength={1}>
        {content}
      </L>
    );
  }
  const layers = overlays.filter((o) => o.entry!.mode === 'layer').map((o, i) => {
    const O = o.entry!.component;
    return <O key={i} intensity={o.intensity} params={o.params} />;
  });
  const scene3 = (
    <>
      {content}
      {layers}
    </>
  );
  const shot =
    Camera && scene.camera ? (
      <Camera spec={scene.camera} durationFrames={timing.nominalFrames + timing.tail}>
        {scene3}
      </Camera>
    ) : (
      scene3
    );
  return (
    <SceneContext.Provider value={sctx}>
      <TimeShift lead={timing.lead} duration={timing.durationInFrames}>
        <AbsoluteFill style={{background: sctx.colors.bg}} />
        {(scene.reframe ?? def.reframe ?? 'mild') === 'off' ? shot : <ReFrame mode={(scene.reframe ?? def.reframe ?? 'mild') as 'full' | 'mild'}>{shot}</ReFrame>}
        {scene.text && scene.text.length > 0 && def.tags.some((t) => ['footage', 'subject', 'photo'].includes(t)) && (
          // scrim: keeps text >= 4.5:1 over imagery
          <AbsoluteFill style={{pointerEvents: 'none', background: 'linear-gradient(to top, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.25) 32%, transparent 52%), linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, transparent 22%)'}} />
        )}
        {scene.text && scene.text.length > 0 && <TextLayers items={scene.text} shadow={def.tags.includes('footage')} />}
      </TimeShift>
    </SceneContext.Provider>
  );
};

const Scenes: React.FC = () => {
  const F = useFilm();
  const {spec, timeline} = F;
  const els: React.ReactElement[] = [];
  timeline.scenes.forEach((t, i) => {
    const isEnd = i === spec.scenes.length;
    const scene: SceneSpec = isEnd
      ? {id: 'end-card', type: 'end-card', props: {}, transitionIn: spec.endCard.transitionIn, text: undefined, overlays: undefined, scheme: undefined, camera: undefined, look: undefined}
      : spec.scenes[i];
    if (i > 0 && t.transition.durationFrames > 0) {
      const tr = getTransition(t.transition.type);
      if (tr) {
        els.push(
          <TransitionSeries.Transition
            key={`t${i}`}
            presentation={tr.factory({palette: F.palette, durationFrames: t.transition.durationFrames, index: i, props: {width: F.width, height: F.height, ...(t.transition.props ?? {})}, ease: F.ease, flash: F.spec.identity.flash})}
            timing={linearTiming({durationInFrames: t.transition.durationFrames, easing: tr.linear ? undefined : F.ease})}
          />,
        );
      }
    }
    els.push(
      <TransitionSeries.Sequence key={`s${i}`} durationInFrames={t.durationInFrames}>
        <SceneRoot scene={scene} timing={t} />
      </TransitionSeries.Sequence>,
    );
  });
  return <TransitionSeries>{els}</TransitionSeries>;
};

// ───────── the composition ─────────
export const Film: React.FC<{spec: FilmSpecInput}> = ({spec: input}) => {
  const {spec, timeline} = prepareFilm(input);
  const fonts = useFilmFonts(spec.identity.fonts);
  const restore = useRef<(() => void) | null>(null);
  restore.current?.();
  restore.current = bindFonts(fonts);
  useEffect(() => () => restore.current?.(), []);
  const ctx = useMemo(() => makeFilmCtx(spec, timeline, fonts), [spec, timeline, fonts]);
  const ev = timeline.energy;
  const {music} = spec;
  return (
    <FilmContext.Provider value={ctx}>
      <AbsoluteFill style={{background: spec.identity.palette.bg}}>
        <Chroma events={ev}>
          <Halation>
            <Grade>
              <EnergyCamera events={ev}>
                <Scenes />
              </EnergyCamera>
            </Grade>
          </Halation>
          <FinishLens />
        </Chroma>
        <FinishTop events={ev} />
        {music.src && (
          <Audio
            src={staticFile(music.src)}
            startFrom={Math.round(music.offsetSec * timeline.fps)}
            volume={(f) => music.volume * interpolate(f, [timeline.totalFrames - 15, timeline.totalFrames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
          />
        )}
      </AbsoluteFill>
    </FilmContext.Provider>
  );
};
