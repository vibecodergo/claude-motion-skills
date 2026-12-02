/**
 * packs/katanaPack.tsx — registers src/katana into the film engine: camera, energy, looks (+ grades), overlays,
 * transitions and text animations. Pure registration; no core changes needed to add more.
 */
import React from 'react';
import {useVideoConfig} from 'remotion';
import {KCamera, type CameraSpec} from '../../katana/camera';
import {Xerox, Duotone, Negative, Threshold, Levels, BW, Grade, GRADE_PRESETS} from '../../katana/looks';
import {Dust, Border, Glint, Grain as KGrain, Leak, Letterbox, Strobe, Vignette as KVignette, Doodles} from '../../katana/layers';
import {Graffiti, KText, Stickers, type KTextAnim} from '../../katana/text';
import {flashlight, glitch, mosaic, magenta, blurIn, blurOut, white, dip, inkWipe, whip, zoomThrough, kTransition} from '../../katana/transitions';
import {transitionFrames, type TKind, type TOpts} from '../../katana/transitions/core';
import {ENERGY_PRESETS, generateEnergyPlan, type EnergyName} from '../../katana/energy';
import {BasicCamera} from '../builtins';
import {mix, useFilm, useScene} from '../context';
import {
  registerCamera, registerLook, registerOverlay, registerTextAnim, registerTransition, setEnergyGenerator,
  type CameraProps, type LookProps, type OverlayProps, type TextAnimProps,
} from '../adapters';
import type {EnergyGenerator} from '../timeline';

// ───────── camera ─────────
/** KCamera for Katana CameraSpec objects; the engine's BasicCamera for the legacy array form (zoom:[a,b], pan:[x,y]). */
const HybridCamera: React.FC<CameraProps> = ({spec, durationFrames, children}) =>
  Array.isArray(spec.zoom) || Array.isArray(spec.pan) ? (
    <BasicCamera spec={spec} durationFrames={durationFrames}>{children}</BasicCamera>
  ) : (
    <KCamera cam={spec as CameraSpec} durationInFrames={durationFrames}>{children}</KCamera>
  );

// ───────── energy ─────────
const NAME: Record<string, EnergyName> = {calma: 'Calma', media: 'Media', alta: 'Alta', katana: 'Katana'};
/** Katana generateEnergyPlan → film EnergyEvents (the plan's own cuts are ignored: scenes define the cuts). */
export const katanaEnergyGenerator: EnergyGenerator = (ctx) => {
  const preset = NAME[ctx.energy] ?? 'Media';
  const plan = generateEnergyPlan({preset, bpm: ctx.bpm, durationInFrames: ctx.totalFrames, fps: ctx.fps, seed: ctx.seed, phase: 0});
  const P = ENERGY_PRESETS[preset];
  const live = (f: number) => f < ctx.endCardStart && f >= 0;
  // Beat-lock + spacing. The plan's slots sit on a half-beat grid, so ~70% of its flashes/shakes landed OFF the beat at irregular
  // 23–34 frame gaps — which reads as random flicker and does not pulse with the music. Snap to the beat grid and keep a minimum gap.
  const fpb = (ctx.fps * 60) / ctx.bpm;
  const snap = (f: number) => Math.round(Math.round(f / fpb) * fpb);
  const spaced = (arr: number[], gap: number) => {
    const out: number[] = [];
    for (const f of Array.from(new Set(arr.map(snap))).sort((a, b) => a - b)) if (!out.length || f - out[out.length - 1] >= gap) out.push(f);
    return out;
  };
  const flashFrames = spaced(plan.flashes.filter((f) => live(f) && f > 0), Math.round(2 * fpb) - 1);
  const shakeFrames = spaced(plan.shakes.filter(live), Math.round(fpb) - 1);
  const punchFrames = spaced(plan.punches.filter(live), Math.round(fpb) - 1);
  return {
    flashes: flashFrames.filter((f) => f > 0).map((frame, i) => ({frame, kind: i % 2 ? ('accent' as const) : ('white' as const), duration: 2})),
    shakes: shakeFrames.map((frame) => ({frame, amp: P.shakeAmp[0], decay: 8})),
    punches: punchFrames.map((frame) => ({frame, scale: 1 + P.punchAmt, decay: 7})),
    glitches: plan.glitches.filter(live).map((frame) => ({frame, amount: 0.9, duration: 4})),
    stickerBursts: plan.stickerBursts.map((b) => b.filter(live)).filter((b) => b.length),
    cuts: plan.cuts.filter(live),
    ladders: plan.ladders.filter((r) => r.every(live)),
  };
};

// ───────── looks ─────────
const inkPaper = (p: LookProps) => {
  const lum = (h: string) => parseInt(h.slice(1, 3), 16) + parseInt(h.slice(3, 5), 16) + parseInt(h.slice(5, 7), 16);
  const [ink, paper] = lum(p.palette.bg) < lum(p.palette.ink) ? [p.palette.bg, p.palette.ink] : [p.palette.ink, p.palette.bg];
  return {ink, paper};
};
const hex6 = (h: string) => (h.length === 4 ? '#' + h.slice(1).split('').map((c) => c + c).join('') : h);
const XeroxLook: React.FC<LookProps> = (p) => { const {ink, paper} = inkPaper(p); return <Xerox source="photo" ink={hex6(ink)} paper={hex6(paper)}>{p.children}</Xerox>; };
const XeroxGraphicLook: React.FC<LookProps> = (p) => { const {ink, paper} = inkPaper(p); return <Xerox source="graphic" ink={hex6(ink)} paper={hex6(paper)}>{p.children}</Xerox>; };
const XeroxKeyLook: React.FC<LookProps> = (p) => { const {ink, paper} = inkPaper(p); return <Xerox source="photo" ink={hex6(ink)} paper={hex6(paper)} keyed={{light: hex6(p.palette.accent)}}>{p.children}</Xerox>; };
const DuotoneLook: React.FC<LookProps> = (p) => <Duotone accent={hex6(p.palette.accent)} ink={hex6(inkPaper(p).ink)}>{p.children}</Duotone>;
const NegativeLook: React.FC<LookProps> = (p) => <Negative>{p.children}</Negative>;
const ThresholdLook: React.FC<LookProps> = (p) => <Threshold>{p.children}</Threshold>;
const LevelsLook: React.FC<LookProps> = (p) => <Levels>{p.children}</Levels>;
const BWLook: React.FC<LookProps> = (p) => <BW>{p.children}</BW>;
const gradeLook = (preset: string): React.FC<LookProps> => ({children}) => <Grade preset={preset}>{children}</Grade>;

// ───────── overlays ─────────
const useC = () => ({F: useFilm(), S: useScene()});
const GrainO: React.FC<OverlayProps> = ({intensity}) => <KGrain amt={0.32 * intensity} />;
const DustO: React.FC<OverlayProps> = ({intensity}) => <Dust n={Math.round(14 * intensity)} />;
const LeakO: React.FC<OverlayProps> = ({intensity, params}) => {
  const {F} = useC();
  return <Leak color={params?.color ?? F.palette.accent} color2={mix(F.palette.accent, '#ffffff', 0.6)} amt={0.55 * intensity} x={params?.x ?? 0.85} y={params?.y ?? 0.2} />;
};
const GlintO: React.FC<OverlayProps> = ({intensity, params}) => {
  const {S} = useC();
  const beats: number[] = params?.beats ?? [params?.beat ?? 1];
  return <>{beats.map((b, i) => <Glint key={i} at={S.beatAt(b)} r={175 * intensity} from={params?.from} to={params?.to} />)}</>;
};
const StrobeO: React.FC<OverlayProps> = ({intensity, params}) => {
  const {F, S} = useC();
  // guard: a strobe is at most 2 single frames (never a long run of washed-out frames)
  return <Strobe every={2} at={S.beatAt(params?.beat ?? 0)} d={3 / F.fps} amt={Math.min(0.6, intensity)} />;
};
const VignetteO: React.FC<OverlayProps> = ({intensity}) => <KVignette v={0.35 * intensity} />;
const BorderO: React.FC<OverlayProps> = ({params}) => {
  const {S} = useC();
  return <Border color={params?.color ?? S.colors.fg} w={params?.w ?? 14} />;
};
const LetterboxO: React.FC<OverlayProps> = ({intensity}) => <Letterbox v={0.1 * intensity} inFrames={8} />;
const DoodlesO: React.FC<OverlayProps> = ({intensity, params}) => {
  const {F, S} = useC();
  return <Doodles density={params?.density ?? Math.min(3, 2 * intensity)} hits={S.events.punches} colors={params?.colors ?? [S.colors.fg]} halo={S.colors.bg} avoid={params?.avoid ?? []} seed={F.spec.meta.seed} />;
};
/** Stickers planned from the energy plan's stickerBursts in this scene (fallback: a burst at params.beat, default 1). */
const StickersO: React.FC<OverlayProps> = ({params}) => {
  const {F, S} = useC();
  let starts = S.events.stickers.flat();
  if (params?.beat !== undefined || !starts.length) {
    const b = S.beatAt(params?.beat ?? 1);
    starts = Array.from({length: params?.n ?? 3}, (_, i) => b + i * 3);
  }
  const pal = [F.palette.accent, ...F.palette.extra, S.colors.fg];
  return <Stickers starts={starts} n={starts.length} palette={params?.palette ?? pal} life={params?.life ?? 40} avoid={params?.avoid ?? []} seed={F.spec.meta.seed} kinds={params?.kinds} />;
};

// ───────── text anims (KText) ─────────
const kText = (anim: KTextAnim): React.FC<TextAnimProps> => ({content, style, color, beats}) => {
  const {width} = useVideoConfig();
  return (
    <KText text={content} anim={anim} t0={0} pos={[0.5, 0.5]} size={Number(style.fontSize) / (width / 1080)} fill={color} fontFamily={String(style.fontFamily)} weight={style.fontWeight as number} align="center" beats={beats} shadow={false} />
  );
};
/** Graffiti draws in FRAME coordinates, so it is rendered full-frame (position: fixed escapes the text box) in the item's region. */
const GraffitiAnim: React.FC<TextAnimProps> = ({content, style, color, accent, pos}) => {
  const {width} = useVideoConfig();
  const region = pos === 'top' ? 'top' : pos === 'center' ? 'center' : 'lower';
  return (
    <div style={{position: 'fixed', left: 0, top: 0, right: 0, bottom: 0, pointerEvents: 'none'}}>
      <Graffiti text={content} t0={0} mode="slam" region={region} cap={(Number(style.fontSize) * 2.2) / (width / 1080)} ink={color} echo={accent} halo={0.03} haloColor="#000000" />
    </div>
  );
};

// ───────── registration ─────────
let done = false;
export const registerKatana = (): void => {
  if (done) return;
  done = true;
  registerCamera(HybridCamera);
  setEnergyGenerator(katanaEnergyGenerator);

  registerLook('xerox', XeroxLook);
  registerLook('xerox-graphic', XeroxGraphicLook);
  registerLook('xerox-key', XeroxKeyLook);
  registerLook('duotone', DuotoneLook);
  registerLook('negative', NegativeLook);
  registerLook('threshold', ThresholdLook);
  registerLook('levels', LevelsLook);
  registerLook('bw', BWLook);
  Object.keys(GRADE_PRESETS).forEach((k) => registerLook(`grade:${k}`, gradeLook(k), {scope: 'all'}));

  registerOverlay('grain', GrainO);
  registerOverlay('dust', DustO);
  registerOverlay('leak', LeakO);
  registerOverlay('glint', GlintO);
  registerOverlay('strobe', StrobeO);
  registerOverlay('vignette', VignetteO);
  registerOverlay('border', BorderO);
  registerOverlay('letterbox', LetterboxO);
  registerOverlay('doodles', DoodlesO);
  registerOverlay('stickers', StickersO);

  const kinds: [string, (o?: TOpts) => ReturnType<typeof kTransition>, TKind][] = [
    ['flashlight', flashlight, 'flashlight'], ['glitch', glitch, 'glitch'], ['mosaic', mosaic, 'mosaic'], ['magenta', magenta, 'magenta'],
    ['blurIn', blurIn, 'blurIn'], ['blurOut', blurOut, 'blurOut'], ['white', white, 'white'], ['dip', dip, 'dip'],
    ['inkWipe', inkWipe, 'inkWipe'], ['whip', whip, 'whip'], ['zoomThrough', zoomThrough, 'zoomThrough'],
  ];
  kinds.forEach(([key, make, kind]) =>
    registerTransition(key, (o) => {
      // identity.flash !== 'full': white-out transitions become a quick dip to black (a cut that never flashes white)
      const calm = o.flash && o.flash !== 'full' && (key === 'flashlight' || key === 'white');
      return (calm ? dip : make)({color: key === 'dip' || calm ? '#000000' : undefined, ...o.props} as TOpts);
    }, {
      linear: true,
      // katana durations are a few frames: min 3f so the effect reads without holding a washed-out frame
      defaultFrames: (fps) => Math.max(3, transitionFrames(kind, fps).total),
      cutAt: (fps) => {
        const t = transitionFrames(kind, fps);
        return t.out / Math.max(1, t.total);
      },
    }),
  );

  (['pop', 'slam', 'type'] as const).forEach((a) => registerTextAnim(`k:${a}`, kText(a)));
  (['scramble', 'stack', 'wordbeat', 'grow'] as const).forEach((a) => registerTextAnim(a, kText(a)));
  registerTextAnim('graffiti', GraffitiAnim);
};
registerKatana();
