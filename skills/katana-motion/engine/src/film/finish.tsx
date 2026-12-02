/**
 * finish.tsx — the global finishing stack, in fixed order: grade → halation → (energy camera) → vignette → grain → chroma.
 * Each stage is a no-op when its identity.texture value is 0.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CameraShake} from '../styles/effects/CameraShake';
import {PunchIn} from '../styles/effects/PunchIn';
import {FlashCut} from '../styles/effects/FlashCut';
import {Grain} from '../styles/effects/Grain';
import {Vignette} from '../styles/effects/Vignette';
import {useFilterId} from '../lib/useFilterId';
import {useFilm} from './context';
import type {EnergyEvents} from './timeline';

export const Grade: React.FC<{children: React.ReactNode}> = ({children}) => {
  const g = useFilm().spec.identity.texture.grade;
  if (!g || (g.contrast === 1 && g.saturate === 1 && g.brightness === 1)) return <AbsoluteFill>{children}</AbsoluteFill>;
  return <AbsoluteFill style={{filter: `contrast(${g.contrast}) saturate(${g.saturate}) brightness(${g.brightness})`}}>{children}</AbsoluteFill>;
};

/**
 * Halation: warm lens bloom. Implemented as screen-blended gradients (NOT an image-based SVG/backdrop blur: any
 * whole-frame filter holding the TransitionSeries produced vertically duplicated frames in concurrent headless renders).
 * `children` is passed through untouched so the stage keeps its place in the stack.
 */
export const Halation: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {spec, palette} = useFilm();
  const h = spec.identity.texture.halation;
  return (
    <AbsoluteFill>
      {children}
      {h > 0 && (
        <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(255,150,70,0.55) 0%, rgba(255,120,60,0.18) 38%, transparent 70%)', opacity: Math.min(1, h * 0.9)}} />
          <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 120%, ${palette.accent}55 0%, transparent 55%)`, opacity: Math.min(1, h)}} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** Global energy: shake + punch-in driven by timeline events. Applied to the scenes, BEFORE grade/halation (filters must not sit under a moving transform: Chrome tiles them wrongly). */
export const EnergyCamera: React.FC<{events: EnergyEvents; children: React.ReactNode}> = ({events, children}) => {
  const {width} = useFilm();
  let el = <>{children}</>;
  if (events.punches.length) {
    const scale = Math.max(...events.punches.map((p) => p.scale));
    el = (
      <PunchIn frames={events.punches.map((p) => p.frame)} scale={scale} decayFrames={events.punches[0].decay}>
        {el}
      </PunchIn>
    );
  }
  if (events.shakes.length) {
    const amp = Math.max(...events.shakes.map((s) => s.amp)) * (width / 1080);
    el = (
      <CameraShake bursts={events.shakes.map((s) => s.frame)} intensity={amp} decayFrames={events.shakes[0].decay}>
        {el}
      </CameraShake>
    );
  }
  return <AbsoluteFill>{el}</AbsoluteFill>;
};

/** Chromatic fringe: constant 1–2px (texture.chroma) + spikes on glitch events. */
export const Chroma: React.FC<{events: EnergyEvents; children: React.ReactNode}> = ({events, children}) => {
  const fid = useFilterId('chroma');
  const frame = useCurrentFrame();
  const {spec, width, u} = useFilm();
  const base = spec.identity.texture.chroma * 2.6 * (width / 1080);
  let amt = base;
  for (const g of events.glitches) {
    if (frame >= g.frame && frame < g.frame + g.duration) amt = Math.max(amt, base + u * 0.011 * g.amount * (1 - (frame - g.frame) / g.duration));
  }
  if (amt < 0.35) return <AbsoluteFill>{children}</AbsoluteFill>;
  const ch = (r: number, g: number, b: number) => `${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0`;
  return (
    <AbsoluteFill style={{filter: `url(#${fid})`}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <filter id={fid} x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values={ch(1, 0, 0)} result="r" />
          <feColorMatrix in="SourceGraphic" type="matrix" values={ch(0, 1, 0)} result="g" />
          <feColorMatrix in="SourceGraphic" type="matrix" values={ch(0, 0, 1)} result="b" />
          <feOffset in="r" dx={-amt} dy={0} result="ro" />
          <feOffset in="b" dx={amt} dy={0} result="bo" />
          <feBlend in="ro" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="bo" mode="screen" />
        </filter>
      </svg>
      {children}
    </AbsoluteFill>
  );
};

export const FinishTop: React.FC<{events: EnergyEvents}> = ({events}) => {
  const {spec, palette} = useFilm();
  const tex = spec.identity.texture;
  const mode = spec.identity.flash;
  if (mode === 'off') return null;
  // soft: every energy flash is an accent-tinted 30% pulse (never white); full: alternating white 70% / accent 80%
  const white = mode === 'full' ? events.flashes.filter((f) => f.kind === 'white').map((f) => f.frame) : [];
  const accent = (mode === 'full' ? events.flashes.filter((f) => f.kind === 'accent') : events.flashes).map((f) => f.frame);
  const accentPeak = mode === 'full' ? 0.8 : 0.3;
  return (
    <>
      {/* peak < 1: a full-strength white frame on a dark scene swings luma by ~0.9 in one frame (reads as a screen blink) */}
      <FlashCut frames={white} duration={2} color="#ffffff" peak={0.7} />
      <FlashCut frames={accent} duration={2} color={palette.accent} peak={accentPeak} />
      {void tex}
    </>
  );
};

export const FinishLens: React.FC = () => {
  const {spec} = useFilm();
  const tex = spec.identity.texture;
  return (
    <>
      {tex.vignette > 0 && <Vignette strength={tex.vignette} color="#000" />}
      {tex.grain > 0 && <Grain opacity={Math.min(0.5, tex.grain * 0.9)} />}
    </>
  );
};
