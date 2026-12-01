/**
 * LineBoil — "hervor" de línea dibujada a mano: feTurbulence + feDisplacementMap con seed
 * que cambia cada `everyNFrames` (def 2) → wobble de animación tradicional.
 * Referencia: A-ha "Take On Me", Spider-Verse line boil.
 * Props: scale (px de desplazamiento, def 6), frequency (def 0.02), everyNFrames.
 */
import React from 'react';
import {useFilterId} from '../../lib/useFilterId';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

export const LineBoil: React.FC<{
  scale?: number;
  frequency?: number;
  everyNFrames?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({scale = 6, frequency = 0.02, everyNFrames = 2, style, children}) => {
  const fid = useFilterId('boil');
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / everyNFrames) % 50;
  return (
    <AbsoluteFill style={{filter: `url(#${fid})`, ...style}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <filter id={fid} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency={frequency} numOctaves={2} seed={seed} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={scale} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      {children}
    </AbsoluteFill>
  );
};
