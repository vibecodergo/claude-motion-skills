/**
 * CameraShake — sacudida de cámara con noise2D (@remotion/noise), por ráfagas con decaimiento.
 * Referencia: "camera shake" de impactos en ads/trailers.
 * Props: bursts (frames de disparo), intensity (px), decayFrames (def 10), speed (def 1.2),
 *        rotation (grados máx, def 1.2), always (temblor continuo mínimo en px, def 0).
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {noise2D} from '@remotion/noise';
import {decayMulti} from '../../lib/motion';

export const CameraShake: React.FC<{
  bursts: number[];
  intensity?: number;
  decayFrames?: number;
  speed?: number;
  rotation?: number;
  always?: number;
  children: React.ReactNode;
}> = ({bursts, intensity = 12, decayFrames = 10, speed = 1.2, rotation = 1.2, always = 0, children}) => {
  const frame = useCurrentFrame();
  const amp = decayMulti(frame, bursts, decayFrames) * intensity + always;
  const t = frame * speed;
  const x = noise2D('shake-x', t, 0) * amp;
  const y = noise2D('shake-y', 0, t) * amp;
  const r = noise2D('shake-r', t, t) * rotation * (intensity > 0 ? amp / intensity : 0);
  return (
    <AbsoluteFill style={{transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(1.04)`}}>
      {children}
    </AbsoluteFill>
  );
};
