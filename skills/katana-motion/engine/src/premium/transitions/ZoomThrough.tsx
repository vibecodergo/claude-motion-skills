/**
 * ZoomThrough — camera pushes into a point on the outgoing scene (scale with expo-in, growing blur and a
 * bright core), crosses a white-hot midpoint and the incoming scene emerges from a smaller scale, landing
 * with an expo-out. The classic "infinite zoom" cut used in kinetic reels.
 *
 * Props: point [{x:.5,y:.5}] zoom target, scaleOut [9], scaleIn [0.35], blur [26 px], flash [0.6] (midpoint
 * additive white), tint [#fff]. Standalone <ZoomThrough from to start duration=[24]/>; presentation zoomThrough().
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {E, clamp, lerp, smoothstep, rgba} from '../core';
import {makePresentation, makeStandalone, TransBody, useWH} from './common';

export type ZoomThroughOpts = {
  point?: {x: number; y: number};
  scaleOut?: number;
  scaleIn?: number;
  blur?: number;
  flash?: number;
  tint?: string;
};

const Body: React.FC<TransBody<ZoomThroughOpts>> = ({
  progress, direction, children, point = {x: 0.5, y: 0.5}, scaleOut = 9, scaleIn = 0.35, blur = 26, flash = 0.6, tint = '#ffffff',
}) => {
  const {W, H} = useWH();
  const origin = `${point.x * 100}% ${point.y * 100}%`;
  const f = flash * Math.sin(Math.PI * clamp((progress - 0.3) / 0.4)) ** 2;
  const flashEl = f > 0.01 && direction === 'entering' ? <AbsoluteFill style={{background: `radial-gradient(circle at ${origin}, ${rgba(tint, f)}, ${rgba(tint, f * 0.35)} 60%, transparent 90%)`, mixBlendMode: 'screen', zIndex: 10}} /> : null;
  if (direction === 'exiting') {
    const p = E.expoIn(clamp(progress / 0.7));
    const s = lerp(1, scaleOut, p);
    const op = 1 - smoothstep(0.45, 0.72, progress);
    return (
      <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: origin, filter: blur ? `blur(${p * blur}px)` : undefined, opacity: op}}>
        {children}
      </AbsoluteFill>
    );
  }
  const p = E.expoOut(clamp((progress - 0.3) / 0.7));
  const s = lerp(scaleIn, 1, p);
  const op = smoothstep(0.38, 0.62, progress);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: origin, filter: blur ? `blur(${(1 - p) * blur * 0.8}px)` : undefined, opacity: op}}>{children}</AbsoluteFill>
      {flashEl}
    </AbsoluteFill>
  );
};
void useWH;

export const zoomThrough = makePresentation<ZoomThroughOpts>(Body);
export const ZoomThrough = makeStandalone<ZoomThroughOpts>(Body, 24);
