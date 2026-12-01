/**
 * WhipBlur — emborronado direccional ("smear") de 3 frames sobre el contenido, con desplazamiento.
 * Referencia: whip pan entre planos. Para transiciones entre escenas usa `whipPan` (lib/transitions).
 * Props: at (frames de disparo), duration (def 3), amount (px de blur, def 80), direction ('x'|'y').
 */
import React from 'react';
import {useFilterId} from '../../lib/useFilterId';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

export const WhipBlur: React.FC<{
  at: number[];
  duration?: number;
  amount?: number;
  direction?: 'x' | 'y';
  children: React.ReactNode;
}> = ({at, duration = 3, amount = 80, direction = 'x', children}) => {
  const fid = useFilterId('whip');
  const frame = useCurrentFrame();
  let k = 0;
  for (const f of at) {
    if (frame >= f && frame < f + duration) k = Math.max(k, Math.sin((Math.PI * (frame - f + 0.5)) / duration));
  }
  if (k <= 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  const sd = amount * k;
  const sh = (direction === 'x' ? 1 : 0) * k * 40;
  const sv = (direction === 'y' ? 1 : 0) * k * 40;
  return (
    <AbsoluteFill style={{filter: `url(#${fid})`, transform: `translate(${sh}px, ${sv}px)`}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={direction === 'x' ? `${sd} 0` : `0 ${sd}`} />
        </filter>
      </svg>
      {children}
    </AbsoluteFill>
  );
};
