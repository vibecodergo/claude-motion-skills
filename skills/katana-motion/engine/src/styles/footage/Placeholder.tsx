/**
 * PlaceholderFootage — capa React generada (sin vídeo) que simula un plano: degradado,
 * sujeto (silueta) moviéndose y líneas de cámara. Se usa mientras no haya clips de Higgsfield.
 * Props: seed (variación), a, b (colores de degradado), label (texto pequeño), hue-agnostic.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONTS} from '../../fonts';

export const PlaceholderFootage: React.FC<{
  seed?: number;
  a?: string;
  b?: string;
  label?: string;
}> = ({seed = 0, a = '#3a3a48', b = '#d8d2c4', label = 'PLACEHOLDER CLIP'}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = frame / 30 + seed;
  const cx = width * (0.5 + 0.12 * Math.sin(t * 1.3));
  const cy = height * (0.46 + 0.04 * Math.cos(t * 1.7));
  const r = Math.min(width, height) * 0.2;
  return (
    <AbsoluteFill style={{background: `linear-gradient(${160 + Math.sin(t) * 20}deg, ${a}, ${b})`, overflow: 'hidden'}}>
      <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
        {/* sol */}
        <circle cx={width * 0.2 + Math.sin(t * 0.7) * 40} cy={height * 0.18} r={r * 0.7} fill="#fff" opacity={0.85} />
        {/* suelo */}
        <rect x={0} y={height * 0.72} width={width} height={height * 0.28} fill="#000" opacity={0.55} />
        {/* sujeto: cuerpo + cabeza */}
        <rect x={cx - r * 0.55} y={cy + r * 0.2} width={r * 1.1} height={r * 2.1} rx={r * 0.4} fill="#111" />
        <circle cx={cx} cy={cy} r={r * 0.55} fill="#111" />
        <circle cx={cx + r * 0.18} cy={cy - r * 0.05} r={r * 0.14} fill="#fff" />
        {/* edificios */}
        {Array.from({length: 7}).map((_, i) => {
          const h = height * (0.18 + 0.1 * ((i * 37 + seed * 11) % 5) / 5);
          return <rect key={i} x={i * (width / 7) + 10 - ((frame * 2) % 20)} y={height * 0.72 - h} width={width / 7 - 24} height={h} fill="#222" opacity={0.7} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: 24, bottom: 24, fontFamily: FONTS.mono, fontSize: 22, color: '#fff', opacity: 0.8, mixBlendMode: 'difference'}}>
        {label} · f{String(frame).padStart(3, '0')}
      </div>
    </AbsoluteFill>
  );
};
