/**
 * adapters.ts — the plug-in points of the film engine. Other component packs (src/katana, src/premium, ...) register
 * themselves here WITHOUT touching the core:
 *
 *   registerScene(key, def)            new scene type for FilmSpec.scenes[].type
 *   registerOverlay(key, C, {mode})    new overlay key for scenes[].overlays  (mode 'layer' = drawn on top, 'wrap' = wraps the scene)
 *   registerTransition(key, factory)   new transition for transitionIn.type    (factory → TransitionPresentation)
 *   registerLook(key, C, {scope})      new look for identity.look / scenes[].look (scope 'footage' = lookable scenes only, 'all')
 *   registerTextAnim(key, C)           new text animation for text[].anim
 *   registerCamera(C)                  replace the built-in camera rig (receives scenes[].camera verbatim)
 *   setEnergyGenerator(fn)             replace the local energy-event generator (flash/shake/punch/glitch frames)
 *
 * Unknown keys never crash: lookups warn once and fall back to a safe default.
 */
import type React from 'react';
import type {z} from 'zod';
import type {TransitionPresentation} from '@remotion/transitions';
import type {EaseFn} from '../lib/motion';
import {SCENES, type SceneDef} from './registry';
import type {EnergyGenerator} from './timeline';
import {localEnergyGenerator} from './timeline';
import type {SchemeColors} from './context';
import {validateSpec, type KnownKeys, type ValidationResult} from './spec';
import {isKnownFont} from './fonts';

export type {SceneDef};

export type OverlayProps = {intensity: number; params?: Record<string, any>; children?: React.ReactNode};
export type LookProps = {children: React.ReactNode; palette: {bg: string; ink: string; accent: string; extra: string[]}; colors: SchemeColors; strength?: number};
export type CameraProps = {spec: Record<string, any>; durationFrames: number; children: React.ReactNode};
export type TextAnimProps = {
  content: string;
  /** frames since the text started (negative before) */
  frame: number;
  fps: number;
  durationFrames: number;
  ease: EaseFn;
  style: React.CSSProperties;
  color: string;
  accent: string;
  role: 'headline' | 'sub' | 'tag' | 'cta';
  /** region of the safe zone the item sits in */
  pos: 'top' | 'center' | 'bottom';
  /** frames (relative to the text start) of the scene's beats that fall after the text starts */
  beats: number[];
};
export type TransitionOpts = {
  palette: {bg: string; ink: string; accent: string; extra: string[]};
  durationFrames: number;
  /** index of the incoming scene (use for alternating directions) */
  index: number;
  props: Record<string, any>;
  ease: EaseFn;
  /** identity.flash — factories of flash-like transitions must not produce white hits unless 'full' */
  flash?: 'off' | 'soft' | 'full';
};
export type TransitionFactory = (o: TransitionOpts) => TransitionPresentation<any>;

type OverlayEntry = {component: React.ComponentType<OverlayProps>; mode: 'layer' | 'wrap'};
type LookEntry = {component: React.ComponentType<LookProps>; scope: 'footage' | 'all'};

export const OVERLAYS: Record<string, OverlayEntry> = {};
export type TransitionMeta = {linear?: boolean; defaultFrames?: (fps: number) => number; cutAt?: (fps: number) => number};
export const TRANSITIONS: Record<string, {factory: TransitionFactory; linear: boolean; meta: TransitionMeta}> = {};
export const LOOKS: Record<string, LookEntry> = {};
export const TEXT_ANIMS: Record<string, React.ComponentType<TextAnimProps>> = {};
let CAMERA: React.ComponentType<CameraProps> | null = null;
let ENERGY: EnergyGenerator = localEnergyGenerator;

export const registerScene = (key: string, def: SceneDef): void => { SCENES[key] = def; };
export const registerOverlay = (key: string, component: React.ComponentType<OverlayProps>, opts: {mode?: 'layer' | 'wrap'} = {}): void => {
  OVERLAYS[key] = {component, mode: opts.mode ?? 'layer'};
};
/**
 * `linear:true` = timing is linear (default: timing uses the film easing).
 * `defaultFrames(fps)` = length used when the spec says durationFrames 0; `cutAt(fps)` = progress (0..1) at which the
 * visual cut happens (default .5) — the timeline puts THAT moment on the beat.
 */
export const registerTransition = (key: string, factory: TransitionFactory, opts: TransitionMeta = {}): void => {
  TRANSITIONS[key] = {factory, linear: opts.linear ?? false, meta: opts};
};
export const transitionInfo = (type: string, fps: number): {frames?: number; cut?: number} | undefined => {
  const m = TRANSITIONS[type]?.meta;
  return m ? {frames: m.defaultFrames?.(fps), cut: m.cutAt?.(fps)} : undefined;
};
export const registerLook = (key: string, component: React.ComponentType<LookProps>, opts: {scope?: 'footage' | 'all'} = {}): void => {
  LOOKS[key] = {component, scope: opts.scope ?? 'footage'};
};
export const registerTextAnim = (key: string, component: React.ComponentType<TextAnimProps>): void => { TEXT_ANIMS[key] = component; };
export const registerCamera = (component: React.ComponentType<CameraProps> | null): void => { CAMERA = component; };
export const setEnergyGenerator = (fn: EnergyGenerator | null): void => { ENERGY = fn ?? localEnergyGenerator; };

export const getEnergyGenerator = (): EnergyGenerator => ENERGY;
export const getCamera = (): React.ComponentType<CameraProps> | null => CAMERA;

const warned = new Set<string>();
export const warnOnce = (msg: string): void => {
  if (warned.has(msg)) return;
  warned.add(msg);
  console.warn(`[film] ${msg}`);
};

export const getScene = (key: string): SceneDef => {
  const d = SCENES[key];
  if (d) return d;
  warnOnce(`unknown scene type "${key}" — rendering a plain 'solid' scene`);
  return SCENES.solid;
};
export const getOverlay = (key: string): OverlayEntry | null => {
  const e = OVERLAYS[key];
  if (!e) warnOnce(`unknown overlay "${key}" — ignored`);
  return e ?? null;
};
export const getLook = (key: string | undefined): LookEntry | null => {
  if (!key || key === 'clean') return LOOKS.clean ?? null;
  const e = LOOKS[key];
  if (!e) warnOnce(`unknown look "${key}" — using 'clean'`);
  return e ?? LOOKS.clean ?? null;
};
export const getTransition = (key: string): {factory: TransitionFactory; linear: boolean; meta: TransitionMeta} | null => {
  if (key === 'cut' || key === 'none') return null;
  const e = TRANSITIONS[key];
  if (!e) {
    warnOnce(`unknown transition "${key}" — using 'fade'`);
    return TRANSITIONS.fade ?? null;
  }
  return e;
};
export const getTextAnim = (key: string): React.ComponentType<TextAnimProps> => {
  const c = TEXT_ANIMS[key];
  if (c) return c;
  warnOnce(`unknown text anim "${key}" — using 'fade'`);
  return TEXT_ANIMS.fade ?? TEXT_ANIMS.none;
};

export const knownKeys = (): KnownKeys => ({
  scenes: Object.keys(SCENES),
  transitions: ['cut', 'none', ...Object.keys(TRANSITIONS)],
  overlays: Object.keys(OVERLAYS),
  looks: Object.keys(LOOKS),
  textAnims: Object.keys(TEXT_ANIMS),
  fonts: isKnownFont,
});

/** validateSpec with the live registries (so warnings list unknown keys, including ones other packs registered). */
export const validateFilm = (input: unknown): ValidationResult => validateSpec(input, knownKeys());

/** scene default length (beats) resolver for buildTimeline */
export const defaultBeatsFor = (type: string, props: Record<string, unknown>): number => {
  const d = SCENES[type] ?? SCENES.solid;
  const raw = d.defaultDurationBeats;
  const parsed = d.propsSchema.safeParse(props);
  return typeof raw === 'function' ? raw(parsed.success ? (parsed.data as Record<string, unknown>) : props) : raw;
};

export type {z};
