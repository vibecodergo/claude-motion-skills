/**
 * PremiumShowcase — 20 s, 1920×1080 @30 fps reel that cuts between every component in src/premium with intentional
 * choreography: ink open → paper kinetic type → impact (shatter out) → shape shift → 2.5D parallax → 3D title →
 * turntable → HUD → floating cards → end card. Transitions are the library's own presentations.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {liquidWipe, slicedSlide, shatterTransition, zoomThrough, lightLeakPresentation, shapeMaskReveal} from '../transitions';
import {TOKENS} from '../core';
import {Finish} from './helpers';
import {SceneOpen, SceneKinetic, SceneImpact, SceneMorph, SceneParallax, SceneText3D, SceneTurntable, SceneHUD, SceneCards, SceneEnd} from './scenes';

const T = (n: number) => linearTiming({durationInFrames: n});

export const PremiumShowcase: React.FC = () => (
  <AbsoluteFill style={{background: TOKENS.ink}}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={72}><SceneOpen /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={liquidWipe({origin: {x: 0.5, y: 0.5}, rimColor: TOKENS.vermilion})} timing={T(22)} />
      <TransitionSeries.Sequence durationInFrames={84}><SceneKinetic /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slicedSlide({slices: 8, from: 'right'})} timing={T(18)} />
      <TransitionSeries.Sequence durationInFrames={66}><SceneImpact /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={shatterTransition({impact: {x: 0.5, y: 0.52}})} timing={T(20)} />
      <TransitionSeries.Sequence durationInFrames={78}><SceneMorph /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={zoomThrough({point: {x: 0.3, y: 0.5}})} timing={T(20)} />
      <TransitionSeries.Sequence durationInFrames={84}><SceneParallax /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={lightLeakPresentation({})} timing={T(18)} />
      <TransitionSeries.Sequence durationInFrames={72}><SceneText3D /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={shapeMaskReveal({shape: 'circle', origin: {x: 0.5, y: 0.5}, ringColor: TOKENS.vermilion})} timing={T(20)} />
      <TransitionSeries.Sequence durationInFrames={78}><SceneTurntable /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={liquidWipe({origin: {x: 0.5, y: 1}, rimColor: TOKENS.cobalt, seed: 3})} timing={T(22)} />
      <TransitionSeries.Sequence durationInFrames={66}><SceneHUD /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={shapeMaskReveal({shape: 'diamond', ringColor: TOKENS.lime, rotate: 45})} timing={T(16)} />
      <TransitionSeries.Sequence durationInFrames={72}><SceneCards /></TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={zoomThrough({point: {x: 0.5, y: 0.45}})} timing={T(20)} />
      <TransitionSeries.Sequence durationInFrames={104}><SceneEnd /></TransitionSeries.Sequence>
    </TransitionSeries>
    <Finish grain={0.05} vignette={0.4} />
  </AbsoluteFill>
);

/** Metadata for the integrator: <Composition {...premiumShowcaseComposition} component={PremiumShowcase} /> */
export const premiumShowcaseComposition = {
  id: 'PremiumShowcase',
  component: PremiumShowcase,
  durationInFrames: 600, // scenes 776 f − transitions 176 f
  fps: 30,
  width: 1920,
  height: 1080,
} as const;
