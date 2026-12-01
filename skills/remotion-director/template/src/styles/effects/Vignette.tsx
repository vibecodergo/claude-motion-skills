/**
 * Vignette — oscurecimiento radial en bordes.
 * Referencia: viñeta de lente / etalonaje cinematográfico.
 * Props: strength (0..1, def .6), color (def #000), inner (% radio claro, def 45).
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';

export const Vignette: React.FC<{strength?: number; color?: string; inner?: number}> = ({
  strength = 0.6,
  color = '#000',
  inner = 45,
}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse at center, transparent ${inner}%, ${color} 150%)`,
      opacity: strength,
    }}
  />
);
