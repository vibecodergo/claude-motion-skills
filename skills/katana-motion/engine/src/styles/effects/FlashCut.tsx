/**
 * FlashCut — flash blanco/color de 1–3 frames sobre el corte.
 * Referencia: flash frames de montaje de ads y trailers.
 * Props: frames (disparos), duration (1..3, def 2), color (def #fff), peak (opacidad máx, def 1).
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';

export const FlashCut: React.FC<{
  frames: number[];
  duration?: number;
  color?: string;
  peak?: number;
}> = ({frames, duration = 2, color = '#ffffff', peak = 1}) => {
  const frame = useCurrentFrame();
  let o = 0;
  for (const f of frames) {
    if (frame >= f && frame < f + duration) {
      o = Math.max(o, peak * (1 - (frame - f) / duration));
    }
  }
  if (o <= 0) return null;
  return <AbsoluteFill style={{backgroundColor: color, opacity: o, pointerEvents: 'none'}} />;
};
