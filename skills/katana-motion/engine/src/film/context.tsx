/**
 * context.tsx — FilmContext (global identity) and SceneContext (per-scene timing + colours).
 * Every scene reads brand data from here, so scenes are on-brand without per-scene colour props.
 */
import React, {createContext, useContext} from 'react';
import {ease, type EaseFn} from '../lib/motion';
import {SAFE_FRACTIONS, defaultsFor, type FilmSpec, type Scheme} from './spec';
import {sceneBeatAt, type SceneTiming, type Timeline} from './timeline';
import type {FilmFonts} from './fonts';

// ---------- colour helpers ----------
export const hexRgb = (h: string): [number, number, number] => {
  const s = h.replace('#', '');
  const f = s.length === 3 ? s.split('').map((c) => c + c).join('') : s.slice(0, 6);
  const n = parseInt(f, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (r: number, g: number, b: number) =>
  '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number): string => {
  const x = hexRgb(a);
  const y = hexRgb(b);
  return toHex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
};
export const alpha = (h: string, a: number): string => {
  const [r, g, b] = hexRgb(h);
  return `rgba(${r},${g},${b},${a})`;
};
export const luminance = (h: string): number => {
  const [r, g, b] = hexRgb(h).map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** readable text colour on top of `bg` */
export const onColor = (bg: string, dark = '#0b0b0b', light = '#ffffff'): string => (luminance(bg) > 0.35 ? dark : light);

export const EASES: Record<string, EaseFn> = {
  expoOut: ease.easeOutExpo,
  quartInOut: ease.easeInOutQuart,
  backOut: ease.easeOutBack,
  sineInOut: ease.easeInOutSine,
};

export type SchemeColors = {bg: string; fg: string; accent: string; muted: string; onAccent: string; ink: string; paper: string};

export type FilmCtx = {
  spec: FilmSpec;
  timeline: Timeline;
  fonts: FilmFonts;
  fps: number;
  width: number;
  height: number;
  /** min(width, height): the unit all sizes derive from */
  u: number;
  bpm: number;
  fpb: number;
  ease: EaseFn;
  palette: FilmSpec['identity']['palette'];
  safe: Timeline['safe'];
  schemeColors: (scheme?: Scheme) => SchemeColors;
  /** resolve a colour token: fg|bg|ink|paper|accent|muted|extra0..n|#hex */
  color: (token: string | undefined, scheme?: SchemeColors) => string | undefined;
};

export const makeSchemeColors = (palette: FilmSpec['identity']['palette']) => (scheme: Scheme = 'base'): SchemeColors => {
  const {bg, ink, accent} = palette;
  const onAccent = onColor(accent, ink, bg);
  const lighter = luminance(bg) >= luminance(ink) ? bg : ink;
  const darker = lighter === bg ? ink : bg;
  const mk = (b: string, f: string): SchemeColors => ({bg: b, fg: f, accent, muted: mix(f, b, 0.5), onAccent, ink, paper: bg});
  if (scheme === 'light') return mk(lighter, darker);
  if (scheme === 'dark') return mk(darker, lighter);
  if (scheme === 'accent') return {bg: accent, fg: onAccent, accent: onAccent === ink ? ink : bg, muted: mix(onAccent, accent, 0.4), onAccent, ink, paper: bg};
  return mk(bg, ink);
};

export const makeFilmCtx = (spec: FilmSpec, timeline: Timeline, fonts: FilmFonts): FilmCtx => {
  const palette = spec.identity.palette;
  const schemeColors = makeSchemeColors(palette);
  return {
    spec,
    timeline,
    fonts,
    fps: timeline.fps,
    width: timeline.width,
    height: timeline.height,
    u: Math.min(timeline.width, timeline.height),
    bpm: timeline.bpm,
    fpb: timeline.framesPerBeat,
    ease: EASES[spec.identity.easing] ?? ease.easeOutExpo,
    palette,
    safe: timeline.safe,
    schemeColors,
    color: (token, sc) => {
      if (!token) return undefined;
      if (/^#[0-9a-fA-F]{3,6}$/.test(token)) return token;
      const c = sc ?? schemeColors('base');
      const m = /^extra(\d+)$/.exec(token);
      if (m) return palette.extra[Number(m[1]) % Math.max(1, palette.extra.length)] ?? palette.accent;
      const map: Record<string, string> = {fg: c.fg, bg: c.bg, ink: palette.ink, paper: palette.bg, accent: palette.accent, muted: c.muted};
      return map[token];
    },
  };
};

export const FilmContext = createContext<FilmCtx | null>(null);

let fallback: FilmCtx | null = null;
/** Outside <Film/> (e.g. a scene dropped in a plain composition) we fall back to default identity instead of crashing. */
export const useFilm = (): FilmCtx => {
  const c = useContext(FilmContext);
  if (c) return c;
  if (!fallback) {
    const d = defaultsFor('9:16');
    const spec = {version: 1, meta: {title: 'standalone', format: '9:16', fps: 30, seed: 1}, identity: d.identity, music: d.music, scenes: [], endCard: {brand: '', cta: '', url: '', beats: 4, transitionIn: {type: 'fade', durationFrames: 8}}} as unknown as FilmSpec;
    const safe = {top: 269, bottom: 480, left: 59, right: 119, x: 59, y: 269, w: 902, h: 1171};
    void SAFE_FRACTIONS;
    const timeline = {fps: 30, width: 1080, height: 1920, format: '9:16', bpm: 120, framesPerBeat: 15, totalFrames: 300, totalBeats: 20, durationSec: 10, beatFrames: [], cuts: [], subCuts: [], scenes: [], energy: {flashes: [], shakes: [], punches: [], glitches: []}, safe, warnings: []} as Timeline;
    fallback = makeFilmCtx(spec, timeline, {display: 'Anton', body: 'Inter', mono: 'Space Mono'});
  }
  return fallback;
};

// ---------- scene context ----------
export type SceneEvents = {flashes: number[]; punches: number[]; shakes: number[]; glitches: number[]; stickers: number[][]; /** energy sub-cuts (scene-local frames) */ cuts: number[]; ladders: number[][]};
const localEvents = (t: Timeline, s: SceneTiming): SceneEvents => {
  const lo = s.nominalStart - s.lead;
  const hi = s.nominalEnd + s.tail;
  const pick = <T extends {frame: number}>(a: T[]) => a.filter((e) => e.frame >= lo && e.frame < hi).map((e) => e.frame - s.nominalStart);
  const e = t.energy;
  return {
    flashes: pick(e.flashes),
    punches: pick(e.punches),
    shakes: pick(e.shakes),
    glitches: pick(e.glitches),
    cuts: t.subCuts.filter((f) => f >= s.nominalStart && f < s.nominalEnd).map((f) => f - s.nominalStart),
    ladders: (e.ladders ?? []).map((r) => r.filter((f) => f >= s.nominalStart && f < s.nominalEnd).map((f) => f - s.nominalStart)).filter((r) => r.length),
    stickers: (e.stickerBursts ?? []).map((b) => b.filter((f) => f >= lo && f < hi).map((f) => f - s.nominalStart)).filter((b) => b.length),
  };
};

export type SceneCtx = {
  timing: SceneTiming;
  index: number;
  scheme: Scheme;
  colors: SchemeColors;
  /** scene length in frames (nominal; local frame 0 = nominalStart) */
  frames: number;
  /** local frame of the k-th beat of this scene */
  beatAt: (k: number) => number;
  /** frames inside the nominal window until the end (frames - local) */
  props: Record<string, unknown>;
  /** energy events (flash/punch/shake/glitch frames, sticker bursts) in SCENE-LOCAL frames, window [-lead, frames+tail) */
  events: SceneEvents;
};
export const SceneContext = createContext<SceneCtx | null>(null);
export const useScene = (): SceneCtx => {
  const c = useContext(SceneContext);
  if (c) return c;
  const f = useFilm();
  const timing = {index: 0, id: 'standalone', type: 'solid', startBeat: 0, beats: 4, nominalStart: 0, nominalEnd: 120, nominalFrames: 120, from: 0, durationInFrames: 120, lead: 0, tail: 0, transition: {type: 'cut', durationFrames: 0}} as SceneTiming;
  return {timing, index: 0, scheme: 'base', colors: f.schemeColors('base'), frames: 120, beatAt: (k) => Math.round(k * f.fpb), props: {}, events: {flashes: [], punches: [], shakes: [], glitches: [], stickers: [], cuts: [], ladders: []}};
};

export const makeSceneCtx = (f: FilmCtx, timing: SceneTiming, scheme: Scheme, props: Record<string, unknown>): SceneCtx => ({
  timing,
  index: timing.index,
  scheme,
  colors: f.schemeColors(scheme),
  frames: timing.nominalFrames,
  beatAt: (k) => sceneBeatAt(f.timeline, timing, k),
  props,
  events: localEvents(f.timeline, timing),
});

/** SafeBox: absolutely positioned div covering the format's safe zone. */
export const SafeBox: React.FC<{style?: React.CSSProperties; children?: React.ReactNode}> = ({style, children}) => {
  const {safe} = useFilm();
  return <div style={{position: 'absolute', left: safe.x, top: safe.y, width: safe.w, height: safe.h, ...style}}>{children}</div>;
};
