/**
 * builtins.tsx — transitions, overlays, looks, text animations and the camera that ship with the engine.
 * Importing this module registers them (idempotent). Other packs call the same register* functions from adapters.ts.
 */
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {noise2D} from '@remotion/noise';
import {clockWipe, fade, filmBurn, flashBurn, iris, linearBlur, slide, whipPan, wipe, crossZoom, blurSlide, pushCut, flip} from '../lib/transitions';
import {Grain} from '../styles/effects/Grain';
import {Vignette} from '../styles/effects/Vignette';
import {Halftone} from '../styles/effects/Halftone';
import {RGBSplit} from '../styles/effects/RGBSplit';
import {ZineThreshold} from '../styles/effects/ZineThreshold';
import {BUILTIN_TEXT_ANIMS} from './text';
import {registerCamera, registerLook, registerOverlay, registerTextAnim, registerTransition, type CameraProps, type LookProps, type OverlayProps, type TransitionFactory} from './adapters';
import {useFilm, useScene} from './context';

// ───────── transitions ─────────
/** Flash transition: full-alpha colour for at most 2 frames at the cut, decaying within 3 frames, then the new scene. */
const FlashCutComp: React.FC<TransitionPresentationComponentProps<{color: string; frames: number}>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  const p = presentationProgress;
  const d = Math.abs(p - 0.5) * passedProps.frames; // frames away from the midpoint
  const a = d <= 0.75 ? 1 : d <= 1.5 ? 0.45 : d <= 2.25 ? 0.15 : 0;
  const visible = presentationDirection === 'exiting' ? p < 0.5 : p >= 0.5;
  return (
    <AbsoluteFill style={{opacity: visible ? 1 : 0}}>
      <AbsoluteFill>{children}</AbsoluteFill>
      {a > 0 && <AbsoluteFill style={{backgroundColor: passedProps.color, opacity: a, pointerEvents: 'none'}} />}
    </AbsoluteFill>
  );
};
const flashCut = (color: string, frames: number): TransitionPresentation<{color: string; frames: number}> => ({component: FlashCutComp, props: {color, frames}});

const DIRS = ['from-right', 'from-left', 'from-bottom', 'from-top'] as const;
const dir = (o: {index: number; props: Record<string, any>}) => (o.props.direction as (typeof DIRS)[number]) ?? DIRS[o.index % 2];
const T: Record<string, TransitionFactory> = {
  fade: () => fade(),
  slide: (o) => slide({direction: dir(o)}),
  wipe: (o) => wipe({direction: dir(o)}),
  filmBurn: (o) => filmBurn({seed: o.index, ...o.props}) as never,
  linearBlur: (o) => linearBlur({intensity: 0.4, ...o.props}) as never,
  // identity.flash !== 'full' → these become plain fades (no white/accent hit)
  flashBurn: (o) => (o.flash && o.flash !== 'full' ? fade() : flashCut(o.props.color ?? '#ffffff', o.durationFrames)),
  flashAccent: (o) => (o.flash && o.flash !== 'full' ? fade() : flashCut(o.palette.accent, o.durationFrames)),
  flashBurnSoft: (o) => (o.flash && o.flash !== 'full' ? fade() : flashBurn({color: o.props.color ?? '#ffffff'})),
  whipPan: (o) => whipPan({direction: (o.props.direction as 'left' | 'right' | 'up' | 'down') ?? (o.index % 2 ? 'right' : 'left'), blur: o.props.blur ?? 90}),
  crossZoom: (o) => crossZoom({strength: 0.4, ...o.props}) as never,
  blurSlide: (o) => blurSlide({direction: dir(o), ...o.props}) as never,
  pushCut: (o) => pushCut(o.props),
  flip: (o) => flip({direction: dir(o)}),
  iris: (o) => iris({width: o.props.width ?? 1080, height: o.props.height ?? 1920}),
  clockWipe: (o) => clockWipe({width: o.props.width ?? 1080, height: o.props.height ?? 1920}),
};

// ───────── overlays ─────────
const GrainOverlay: React.FC<OverlayProps> = ({intensity}) => <Grain opacity={0.16 * intensity} />;
const VignetteOverlay: React.FC<OverlayProps> = ({intensity}) => <Vignette strength={0.55 * intensity} />;
const HalftoneOverlay: React.FC<OverlayProps> = ({intensity}) => {
  const F = useFilm();
  const c = useScene().colors;
  return <Halftone size={F.u * 0.017} dot={F.u * 0.0045} color={c.fg} opacity={0.35 * intensity} fade="down" blend="multiply" />;
};
const RgbSplitWrap: React.FC<OverlayProps> = ({intensity, children}) => {
  const F = useFilm();
  const S = useScene();
  const frames = Array.from({length: Math.ceil(S.timing.beats)}, (_, k) => S.beatAt(k));
  return (
    <RGBSplit frames={frames} duration={4} offset={F.u * 0.013 * intensity}>
      {children}
    </RGBSplit>
  );
};

// ───────── looks ─────────
const CleanLook: React.FC<LookProps> = ({children}) => <>{children}</>;
const ZineLook: React.FC<LookProps> = ({children, palette}) => (
  <ZineThreshold dark={palette.ink} light={palette.accent}>
    {children}
  </ZineThreshold>
);

// ───────── camera ─────────
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** Built-in rig. spec: {zoom: [z0,z1] | z1, pan: [dx,dy] (fraction of frame over the scene), roll: deg, handheld: px, seed} */
export const BasicCamera: React.FC<CameraProps> = ({spec, durationFrames, children}) => {
  const f = useCurrentFrame();
  const F = useFilm();
  const t = F.ease(clamp01(f / Math.max(1, durationFrames)));
  const z = Array.isArray(spec.zoom) ? interpolate(t, [0, 1], [spec.zoom[0], spec.zoom[1]]) : spec.zoom ? 1 + (Number(spec.zoom) - 1) * t : 1;
  const pan = Array.isArray(spec.pan) ? spec.pan : [0, 0];
  const hh = Number(spec.handheld ?? 0);
  const hx = hh ? noise2D(`hh-x-${spec.seed ?? 7}`, f * 0.025, 0) * hh : 0;
  const hy = hh ? noise2D(`hh-y-${spec.seed ?? 7}`, 0, f * 0.025) * hh : 0;
  const roll = Number(spec.roll ?? 0) * t + (hh ? noise2D('hh-r', f * 0.02, 1) * 0.004 * 57.3 * (hh / 6) : 0);
  const tx = pan[0] * F.width * t + hx;
  const ty = pan[1] * F.height * t + hy;
  return <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) rotate(${roll}deg) scale(${z})`}}>{children}</AbsoluteFill>;
};

/** default length (frames) used when a spec leaves durationFrames at 0 — every key gets one */
const DEFAULT_FRAMES: Record<string, number> = {fade: 8, slide: 10, wipe: 10, filmBurn: 14, linearBlur: 12, flashBurn: 6, flashAccent: 6, flashBurnSoft: 10, whipPan: 8, crossZoom: 12, blurSlide: 10, pushCut: 10, flip: 14, iris: 14, clockWipe: 16};

let done = false;
export const registerBuiltins = (): void => {
  if (done) return;
  done = true;
  Object.entries(T).forEach(([k, f]) => registerTransition(k, f, {linear: ['flashBurn', 'flashAccent', 'filmBurn', 'linearBlur', 'crossZoom'].includes(k), defaultFrames: () => DEFAULT_FRAMES[k] ?? 10}));
  registerOverlay('grain', GrainOverlay);
  registerOverlay('vignette', VignetteOverlay);
  registerOverlay('halftone', HalftoneOverlay);
  registerOverlay('rgbsplit', RgbSplitWrap, {mode: 'wrap'});
  registerLook('clean', CleanLook, {scope: 'footage'});
  registerLook('zine', ZineLook, {scope: 'footage'});
  Object.entries(BUILTIN_TEXT_ANIMS).forEach(([k, c]) => registerTextAnim(k, c));
  registerCamera(BasicCamera);
};
registerBuiltins();
