import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {clamp} from '../core';

export type Direction = 'entering' | 'exiting';
/** Props every transition body receives (plus its own options). */
export type TransBody<O> = O & {progress: number; direction: Direction; children: React.ReactNode};

/** Turn a body component into a @remotion/transitions presentation factory. */
export function makePresentation<O extends Record<string, unknown>>(Body: React.FC<TransBody<O>>) {
  const Wrapper: React.FC<TransitionPresentationComponentProps<O>> = ({children, presentationProgress, presentationDirection, passedProps}) => (
    <Body {...(passedProps as O)} progress={presentationProgress} direction={presentationDirection}>
      {children}
    </Body>
  );
  return (props?: O): TransitionPresentation<O> => ({component: Wrapper as never, props: (props ?? {}) as O});
}

/**
 * Standalone renderer: <X from={A} to={B} progress={0..1} /> or time-driven with start/duration.
 * Renders A as exiting and B as entering using the same body the presentation uses.
 */
export type StandaloneProps<O> = O & {
  from: React.ReactNode;
  to: React.ReactNode;
  /** Manual 0..1. Omit to derive from frame/start/duration. */
  progress?: number;
  start?: number;
  duration?: number;
};
export function makeStandalone<O extends Record<string, unknown>>(Body: React.FC<TransBody<O>>, defaultDuration: number) {
  const C: React.FC<StandaloneProps<O>> = ({from, to, progress, start = 0, duration = defaultDuration, ...rest}) => {
    const frame = useCurrentFrame();
    const p = clamp(progress ?? (frame - start) / duration);
    const o = rest as unknown as O;
    return (
      <AbsoluteFill>
        <Body {...o} progress={p} direction="exiting">{from}</Body>
        <Body {...o} progress={p} direction="entering">{to}</Body>
      </AbsoluteFill>
    );
  };
  return C;
}

export const useWH = () => {
  const {width, height} = useVideoConfig();
  return {W: width, H: height};
};
