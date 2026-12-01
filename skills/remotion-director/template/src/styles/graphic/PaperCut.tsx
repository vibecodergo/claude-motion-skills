/**
 * PaperCut — formas planas con bordes irregulares (polígono con ruido seeded), stop-motion a doses.
 * Referencia: Saul Bass (Anatomy of a Murder, Vertigo), recortes de papel.
 * Props: shapes [{kind:'circle'|'rect'|'tri'|'blob', x,y,size,color,delay,rotate}] (coords 0..1), jitter (px, def 5),
 *        on (cada n frames cambia el jitter, def 2), shadow (def true).
 */
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {anim, ease} from '../../lib/motion';

export type PaperShape = {
  kind: 'circle' | 'rect' | 'tri' | 'blob';
  x: number;
  y: number;
  size: number; // fracción del lado menor
  color: string;
  delay?: number;
  rotate?: number;
  aspect?: number;
};

const basePoints = (kind: PaperShape['kind'], aspect: number): [number, number][] => {
  const pts: [number, number][] = [];
  if (kind === 'circle' || kind === 'blob') {
    const n = 36;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = kind === 'blob' ? 1 + 0.18 * Math.sin(a * 3) : 1;
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    return pts;
  }
  const corners: [number, number][] =
    kind === 'rect' ? [[-aspect, -1], [aspect, -1], [aspect, 1], [-aspect, 1]] : [[0, -1.1], [1.1, 0.9], [-1.1, 0.9]];
  corners.forEach((c, i) => {
    const d = corners[(i + 1) % corners.length];
    for (let s = 0; s < 8; s++) pts.push([c[0] + ((d[0] - c[0]) * s) / 8, c[1] + ((d[1] - c[1]) * s) / 8]);
  });
  return pts;
};

export const PaperCut: React.FC<{
  shapes: PaperShape[];
  jitter?: number;
  on?: number;
  shadow?: boolean;
  background?: string;
}> = ({shapes, jitter = 5, on = 2, shadow = true, background}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const step = Math.floor(frame / on) * on; // stop-motion a doses
  const m = Math.min(width, height);
  return (
    <AbsoluteFill style={background ? {background} : undefined}>
      <svg width={width} height={height}>
        {shapes.map((s, i) => {
          const d = s.delay ?? 0;
          const p = anim(step, [0, 1], [d, d + 14], ease.easeOutBack);
          if (p <= 0) return null;
          const R = (s.size * m) / 2;
          const pts = basePoints(s.kind, s.aspect ?? 1.6).map(([px, py], k) => {
            const jx = (random(`pc-${i}-${k}-${step}-x`) - 0.5) * jitter * 2;
            const jy = (random(`pc-${i}-${k}-${step}-y`) - 0.5) * jitter * 2;
            return `${px * R + jx},${py * R + jy}`;
          });
          const rot = (s.rotate ?? 0) + (1 - p) * 40;
          return (
            <g key={i} transform={`translate(${s.x * width} ${s.y * height}) rotate(${rot}) scale(${Math.max(0, p)})`}>
              {shadow && <polygon points={pts.join(' ')} fill="#000" opacity={0.25} transform="translate(8 10)" />}
              <polygon points={pts.join(' ')} fill={s.color} />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
