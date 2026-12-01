/**
 * SpeedRamp — remapeo de tiempo: normal → lento → normal, usando <Freeze frame={mapeado}>
 * (sirve para capas React; para <OffthreadVideo> el frame congelado se convierte en seek por frame).
 * Referencia: speed ramp de edits deportivos/ads (velocity edit).
 * Props: slowStart, slowEnd (frames locales), slowRate (def .3), rampFrames (def 6).
 * Exporta `rampedTime(frame, opts)` para uso manual.
 */
import React from 'react';
import {Freeze, useCurrentFrame} from 'remotion';
import {ease} from '../../lib/motion';

export type RampOpts = {slowStart: number; slowEnd: number; slowRate?: number; rampFrames?: number};

const rateAt = (f: number, {slowStart, slowEnd, slowRate = 0.3, rampFrames = 6}: RampOpts): number => {
  if (f < slowStart - rampFrames || f > slowEnd + rampFrames) return 1;
  const inT = Math.min(1, Math.max(0, (f - (slowStart - rampFrames)) / rampFrames));
  const outT = Math.min(1, Math.max(0, (f - slowEnd) / rampFrames));
  const k = ease.easeInOutSine(inT) * (1 - ease.easeInOutSine(outT));
  return 1 + (slowRate - 1) * k;
};

/** Tiempo de fuente (en frames) tras la rampa. */
export const rampedTime = (frame: number, opts: RampOpts): number => {
  let t = 0;
  for (let i = 0; i < Math.floor(frame); i++) t += rateAt(i, opts);
  return t + rateAt(Math.floor(frame), opts) * (frame - Math.floor(frame));
};

export const SpeedRamp: React.FC<RampOpts & {children: React.ReactNode}> = ({children, ...opts}) => {
  const frame = useCurrentFrame();
  return <Freeze frame={Math.floor(rampedTime(frame, opts))}>{children}</Freeze>;
};
