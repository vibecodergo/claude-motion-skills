/**
 * Halftone — trama de puntos (overlay). Con `children` aplica la trama como máscara (solo puntos).
 * Referencia: impresión offset / cómic pop-art (Lichtenstein).
 * Props: size (px de celda, def 18), dot (radio px, def 5), color, angle (def 45), opacity,
 *        fade ('none'|'down'|'up'|'radial': degradado que apaga la trama), blend.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';

export const Halftone: React.FC<{
  size?: number;
  dot?: number;
  color?: string;
  angle?: number;
  opacity?: number;
  fade?: 'none' | 'down' | 'up' | 'radial';
  blend?: React.CSSProperties['mixBlendMode'];
  children?: React.ReactNode;
}> = ({size = 18, dot = 5, color = '#000', angle = 45, opacity = 1, fade = 'none', blend = 'normal', children}) => {
  const grad: Record<string, string> = {
    none: 'none',
    down: 'linear-gradient(to bottom, #000, transparent)',
    up: 'linear-gradient(to top, #000, transparent)',
    radial: 'radial-gradient(circle at 50% 50%, #000 10%, transparent 75%)',
  };
  const dots = `radial-gradient(circle at center, ${color} ${dot}px, transparent ${dot + 0.8}px)`;
  const maskDots = `radial-gradient(circle at center, #000 ${dot}px, transparent ${dot + 0.8}px)`;
  if (children) {
    return (
      <AbsoluteFill
        style={{
          WebkitMaskImage: maskDots,
          maskImage: maskDots,
          WebkitMaskSize: `${size}px ${size}px`,
          maskSize: `${size}px ${size}px`,
        }}
      >
        {children}
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        opacity,
        mixBlendMode: blend,
        WebkitMaskImage: grad[fade] === 'none' ? undefined : grad[fade],
        maskImage: grad[fade] === 'none' ? undefined : grad[fade],
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: '-30%',
          backgroundImage: dots,
          backgroundSize: `${size}px ${size}px`,
          transform: `rotate(${angle}deg)`,
        }}
      />
    </AbsoluteFill>
  );
};
