/**
 * PunchIn — pop de escala en frames concretos (zoom brusco que se relaja).
 * Referencia: "punch-in" de editores de shorts sobre cada beat.
 * Props: frames (disparos), scale (def 1.1), decayFrames (def 8), origin (transform-origin).
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {decayMulti} from '../../lib/motion';

export const PunchIn: React.FC<{
  frames: number[];
  scale?: number;
  decayFrames?: number;
  origin?: string;
  children: React.ReactNode;
}> = ({frames, scale = 1.1, decayFrames = 8, origin = '50% 50%', children}) => {
  const frame = useCurrentFrame();
  const s = 1 + (scale - 1) * decayMulti(frame, frames, decayFrames);
  return <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: origin}}>{children}</AbsoluteFill>;
};
