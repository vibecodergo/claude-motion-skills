/**
 * Grain — grano de película. SVG feTurbulence con seed = frame (cambia cada frame).
 * Referencia: grano 16mm / overlays "film grain" de TikTok.
 * Props: opacity (0..1), size (frecuencia base, def 0.8), blend (mix-blend-mode), everyNFrames (def 1).
 */
import React from 'react';
import {useFilterId} from '../../lib/useFilterId';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

export const Grain: React.FC<{
  opacity?: number;
  size?: number;
  blend?: React.CSSProperties['mixBlendMode'];
  everyNFrames?: number;
}> = ({opacity = 0.15, size = 0.8, blend = 'overlay', everyNFrames = 1}) => {
  const fid = useFilterId('grain');
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / everyNFrames) % 1000;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: blend, opacity}}>
      <svg width="100%" height="100%" style={{display: 'block'}}>
        <filter id={fid} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={size} numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${fid})`} />
      </svg>
    </AbsoluteFill>
  );
};
