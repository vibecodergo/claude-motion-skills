/**
 * LightLeakOverlay — film-burn style light leak: layered warm radial blobs (amber/vermilion/magenta) drift and
 * swell on a sine envelope that peaks at the cut, composited with `screen` so blacks stay black.
 *
 * Technique: the analog "leak" you drop on a cut. Peak intensity at ~45 % of the duration (so the cut hides in
 * the brightest frame), 3 blobs with different drift phases (seeded), a hot white core, slight overexposure.
 *
 * Props: progress (manual 0..1) or start/duration (default: whole parent Sequence), intensity [0.9], colors
 * [amber, vermilion, magenta], seed [4], peak [0.45]. Use as <TransitionSeries.Overlay><LightLeakOverlay/></…>
 * or over any layer. Also `lightLeakPresentation()` = crossfade at the peak with the leak on top.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {E, clamp, hash, rgba, smoothstep} from '../core';
import {makePresentation, TransBody} from './common';

export type LightLeakProps = {
  progress?: number;
  start?: number;
  duration?: number;
  intensity?: number;
  colors?: [string, string, string];
  seed?: number;
  peak?: number;
  style?: React.CSSProperties;
};

export const LightLeakLayer: React.FC<{p: number; intensity: number; colors: [string, string, string]; seed: number; peak: number; style?: React.CSSProperties}> = ({p, intensity, colors, seed, peak, style}) => {
  const env = p <= peak ? E.quartOut(p / peak) : 1 - E.quartInOut((p - peak) / (1 - peak));
  const k = clamp(env) * intensity;
  if (k < 0.003) return null;
  const blobs = colors.map((c, i) => {
    const x = 20 + hash(i, seed, 1) * 60 + (p - 0.5) * (40 + i * 25) * (i % 2 ? -1 : 1);
    const y = 15 + hash(i, seed, 2) * 70 + Math.sin(p * 3 + i) * 8;
    const r = 55 + hash(i, seed, 3) * 35;
    return `radial-gradient(ellipse ${r}% ${r * 0.85}% at ${x}% ${y}%, ${rgba(c, k)} 0%, ${rgba(c, k * 0.45)} 38%, transparent 72%)`;
  });
  const core = `radial-gradient(ellipse 38% 46% at ${50 + (p - 0.5) * 50}% 50%, rgba(255,246,230,${k * 0.95}), transparent 70%)`;
  return <AbsoluteFill style={{background: [core, ...blobs].join(','), mixBlendMode: 'screen', pointerEvents: 'none', ...style}} />;
};

export const LightLeakOverlay: React.FC<LightLeakProps> = ({progress, start = 0, duration, intensity = 0.9, colors = ['#FFB020', '#FF3B1F', '#FF2E9A'], seed = 4, peak = 0.45, style}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const d = duration ?? durationInFrames;
  const p = clamp(progress ?? (frame - start) / d);
  return <LightLeakLayer p={p} intensity={intensity} colors={colors} seed={seed} peak={peak} style={style} />;
};

type LLOpts = {intensity?: number; colors?: [string, string, string]; seed?: number; peak?: number};
const Body: React.FC<TransBody<LLOpts>> = ({progress, direction, children, intensity = 1, colors = ['#FFB020', '#FF3B1F', '#FF2E9A'], seed = 4, peak = 0.5}) => {
  const op = direction === 'exiting' ? 1 : smoothstep(peak - 0.12, peak + 0.12, progress);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: direction === 'entering' ? op : 1}}>{children}</AbsoluteFill>
      {direction === 'entering' && <LightLeakLayer p={progress} intensity={intensity} colors={colors} seed={seed} peak={peak} style={{zIndex: 10}} />}
    </AbsoluteFill>
  );
};
export const lightLeakPresentation = makePresentation<LLOpts>(Body);
