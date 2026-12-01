/**
 * LensFlareStreak — anamorphic horizontal streak + hot core + small ghosts, only visible while a light source is
 * "placed" (i.e. `source` provided and the envelope > 0).
 *
 * Technique: the cinematic anamorphic flare — a very wide, ~6 px tall blue-cyan streak (gaussian-ish gradient), a white
 * core bloom, 2–3 ghost discs mirrored through the frame centre. Envelope: fast attack (3 f), slow decay, optional
 * `flicker` from seeded hash. Composited with `screen`.
 *
 * Props: source {x,y} px (omit → renders nothing), start [0], duration [28], attack [3], length [1500], thickness [7],
 * color [#6FB8FF], core [#FFF4E0], intensity [1], ghosts [true], flicker [0.08], style.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {E, clamp, hash, rgba} from '../core';

export type LensFlareStreakProps = {
  source?: {x: number; y: number};
  start?: number;
  duration?: number;
  attack?: number;
  length?: number;
  thickness?: number;
  color?: string;
  core?: string;
  intensity?: number;
  ghosts?: boolean;
  flicker?: number;
  style?: React.CSSProperties;
};

export const LensFlareStreak: React.FC<LensFlareStreakProps> = ({
  source, start = 0, duration = 28, attack = 3, length = 1500, thickness = 7, color = '#6FB8FF', core = '#FFF4E0', intensity = 1, ghosts = true, flicker = 0.08, style,
}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  if (!source) return null;
  const f = frame - start;
  if (f < 0 || f > duration) return null;
  const env = f < attack ? E.quartOut(f / attack) : 1 - E.quartInOut(clamp((f - attack) / (duration - attack)));
  const k = env * intensity * (1 - flicker * hash(frame, 3, 7));
  if (k < 0.01) return null;
  const {x, y} = source;
  const cx = W / 2, cy = H / 2;
  const ghostDefs = ghosts ? [[0.35, 90, 0.22], [-0.25, 56, 0.28], [0.7, 150, 0.12]] : [];
  return (
    <AbsoluteFill style={{mixBlendMode: 'screen', pointerEvents: 'none', ...style}}>
      <div style={{position: 'absolute', left: x - length / 2, top: y - thickness / 2, width: length, height: thickness, background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${rgba(core, k)} 0%, ${rgba(color, k * 0.85)} 22%, ${rgba(color, k * 0.25)} 60%, transparent 100%)`, transform: `scaleX(${0.5 + 0.5 * E.expoOut(clamp(f / 10))})`, filter: 'blur(1.2px)'}} />
      <div style={{position: 'absolute', left: x - length * 0.18, top: y - thickness * 3, width: length * 0.36, height: thickness * 6, background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${rgba(color, k * 0.4)} 0%, transparent 100%)`, filter: 'blur(8px)'}} />
      <div style={{position: 'absolute', left: x - 140, top: y - 140, width: 280, height: 280, background: `radial-gradient(circle, ${rgba('#ffffff', k)} 0%, ${rgba(core, k * 0.7)} 10%, ${rgba(color, k * 0.22)} 38%, transparent 70%)`}} />
      {ghostDefs.map(([t, r, a], i) => {
        const gx = x + (cx - x) * (1 + t) * 1.0, gy = y + (cy - y) * (1 + t);
        return <div key={i} style={{position: 'absolute', left: gx - r, top: gy - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `2px solid ${rgba(color, k * a * 1.4)}`, background: `radial-gradient(circle, ${rgba(color, k * a * 0.5)}, transparent 70%)`}} />;
      })}
    </AbsoluteFill>
  );
};
