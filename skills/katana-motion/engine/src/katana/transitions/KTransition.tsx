/**
 * Transitions as (1) standalone cut overlays and (2) TransitionSeries presentations.
 *
 * Standalone:  <KTransition kind="glitch" at={90} {...opts}>{scene}</KTransition>
 *   `at` = first frame of shot B (the cut). The effect covers [at-out, at-1] (out half) and [at, at+in-1] (in half).
 *   <TransitionTrack events={[{kind,at,...opts}]}>{scene}</TransitionTrack> applies a list of cut events.
 * TransitionSeries:  <TransitionSeries.Transition presentation={glitch()} timing={kTiming('glitch', fps)} />
 *   Every factory (flashlight, glitch, mosaic, magenta, blurIn, blurOut, white, flash, dip, inkWipe, whip, zoomThrough)
 *   returns a TransitionPresentation; the cut sits at progress out/(out+in), the incoming scene is hidden before it,
 *   the exiting scene after it (inkWipe overlaps: shot B is revealed through a ragged brush-stroke matte).
 * Katana params: flashlight in .14/out .07 k 1/.8; glitch .1 s amt .35 seed 9; mosaic .08 s 56->4 px; magenta .2 s from 40;
 * blurIn .12 s max 14; blurOut .5 s max 22; white 2 frames; flash .1 s; dip .15 s to black; inkWipe brush wipe.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {linearTiming, type TransitionPresentation, type TransitionPresentationComponentProps} from '@remotion/transitions';
import {wScale} from '../util';
import {FXFrame, inkPaths, transitionFrames, type TKind, type TOpts} from './core';

export type CutEvent = {kind: TKind; at: number} & TOpts;

const envelope = (kind: TKind, frame: number, at: number, fps: number, o: TOpts) => {
  const {out, in: inn} = transitionFrames(kind, fps, o);
  if (out > 0 && frame >= at - out && frame < at) return {side: 'out' as const, e: (frame - (at - out) + 1) / out};
  if (inn > 0 && frame >= at && frame < at + inn) return {side: 'in' as const, e: (inn - (frame - at)) / inn};
  return {side: 'out' as const, e: 0};
};

/** Standalone overlay for ONE cut. */
export const KTransition: React.FC<{kind: TKind; at: number; children?: React.ReactNode} & TOpts> = ({kind, at, children, ...opts}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const env = envelope(kind, frame, at, fps, opts);
  return (
    <FXFrame kind={kind} e={env.e} side={env.side} opts={opts}>
      {children}
    </FXFrame>
  );
};

/** Standalone overlay for several cuts (first active event wins). */
export const TransitionTrack: React.FC<{events: CutEvent[]; children?: React.ReactNode}> = ({events, children}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  let chosen: {kind: TKind; side: 'out' | 'in'; e: number; opts: TOpts} | null = null;
  for (const ev of events) {
    const {kind, at, ...opts} = ev;
    const env = envelope(kind, frame, at, fps, opts);
    if (env.e > 0) {
      chosen = {kind, side: env.side, e: env.e, opts};
      break;
    }
  }
  return (
    <FXFrame kind={chosen?.kind ?? 'flash'} e={chosen?.e ?? 0} side={chosen?.side ?? 'out'} opts={chosen?.opts}>
      {children}
    </FXFrame>
  );
};


// ---------------------------------------------------------------- TransitionSeries presentations
type PP = {kind: TKind; opts: TOpts};

const PresentationComp: React.FC<TransitionPresentationComponentProps<PP>> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  const {fps, width: W, height: H} = useVideoConfig();
  const {kind, opts} = passedProps;
  const k = wScale(W);
  const {out, in: inn} = transitionFrames(kind, fps, opts);
  const cut = out / Math.max(1, out + inn);
  const p = presentationProgress;
  const entering = presentationDirection === 'entering';

  if (kind === 'inkWipe') {
    const seed = opts.seed ?? 9;
    if (!entering) return <AbsoluteFill>{children}</AbsoluteFill>;
    const {clip, ink} = inkPaths(W, H, k, seed, 'reveal', p, 80 * k);
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{clipPath: `path('${clip}')`}}>{children}</AbsoluteFill>
        <AbsoluteFill style={{pointerEvents: 'none'}}>
          <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
            <path d={ink} fill={opts.color ?? '#0d0d0d'} />
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  const side: 'out' | 'in' = p < cut || cut >= 1 ? 'out' : 'in';
  const e = side === 'out' ? (cut <= 0 ? 0 : p / cut) : cut >= 1 ? 0 : 1 - (p - cut) / (1 - cut);
  const visible = entering ? (cut >= 1 ? p >= 0.999 : p >= cut) : cut <= 0 ? false : p < cut || cut >= 1;
  return (
    <FXFrame kind={kind} e={clampE(e)} side={side} opts={opts} hidden={!visible}>
      {children}
    </FXFrame>
  );
};
const clampE = (e: number) => Math.min(1, Math.max(0, e));

/** Generic presentation factory. */
export const kTransition = (kind: TKind, opts: TOpts = {}): TransitionPresentation<PP> => ({
  component: PresentationComp,
  props: {kind, opts},
});

/** Timing matching Katana durations: linearTiming over out+in frames. */
export const kTiming = (kind: TKind, fps: number, opts: TOpts = {}) =>
  linearTiming({durationInFrames: Math.max(2, transitionFrames(kind, fps, opts).total)});

export const flashlight = (o?: TOpts) => kTransition('flashlight', o);
export const glitch = (o?: TOpts) => kTransition('glitch', o);
export const mosaic = (o?: TOpts) => kTransition('mosaic', o);
export const magenta = (o?: TOpts) => kTransition('magenta', o);
export const blurIn = (o?: TOpts) => kTransition('blurIn', o);
export const blurOut = (o?: TOpts) => kTransition('blurOut', o);
export const white = (o?: TOpts) => kTransition('white', o);
export const flash = (o?: TOpts) => kTransition('flash', o);
export const dip = (o?: TOpts) => kTransition('dip', o);
export const inkWipe = (o?: TOpts) => kTransition('inkWipe', o);
export const whip = (o?: TOpts) => kTransition('whip', o);
export const zoomThrough = (o?: TOpts) => kTransition('zoomThrough', o);
