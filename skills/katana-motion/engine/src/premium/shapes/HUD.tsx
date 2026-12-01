/**
 * HUD — functional FUI (fantasy UI) cluster: concentric rings with rotating arc segments, a 72-tick
 * dial with majors every 6, crosshair, counting readout and mono data lines. Everything is a pure
 * function of frame: rings rotate at different speeds/directions (never all in sync), arcs draw on with
 * a stagger, the counter counts up on an expo curve.
 *
 * Technique: Iron-Man / Oblivion style interface motion: layered rotation speeds (parallax of rotation),
 * thin strokes (1.5–3 px), one accent element, lots of small data text for scale.
 *
 * Props: size [720], color [paper], accent [vermilion], start [0], rotationSpeed [0.35 deg/f], value [87]
 * (counter target), unit ['%'], label ['SYSTEM ONLINE'], readouts string[] (small mono lines),
 * outAt (frame to collapse), fontFamily.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {E, TOKENS, prog, rgba, hash} from '../core';

export type HUDProps = {
  size?: number;
  color?: string;
  accent?: string;
  start?: number;
  rotationSpeed?: number;
  value?: number;
  unit?: string;
  label?: string;
  readouts?: string[];
  outAt?: number;
  fontFamily?: string;
  style?: React.CSSProperties;
};

const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 ${large} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`;
};

export const HUD: React.FC<HUDProps> = ({
  size = 720,
  color = TOKENS.paper,
  accent = TOKENS.vermilion,
  start = 0,
  rotationSpeed = 0.35,
  value = 87,
  unit = '%',
  label = 'SYSTEM ONLINE',
  readouts = ['LAT 35.6762 N', 'LON 139.6503 E', 'ALT 0042 M', 'SIG -61 DBM'],
  outAt,
  fontFamily = TOKENS.mono,
  style,
}) => {
  const frame = useCurrentFrame();
  const c = size / 2;
  const t = Math.max(0, frame - start);
  const outK = outAt !== undefined ? 1 - E.quartInOut(prog(frame, outAt, 16)) : 1;
  const gp = (delay: number, dur = 28) => E.expoOut(prog(frame, start + delay, dur)) * outK;
  const rings = [
    {r: 0.46, w: 2, dir: 1, sp: 1, segs: [[0, 1.1], [1.6, 2.4], [3.4, 5.2]], col: color, a: 0.9},
    {r: 0.39, w: 5, dir: -1, sp: 1.7, segs: [[0.3, 1.0], [2.2, 3.0], [4.4, 5.0]], col: accent, a: 1},
    {r: 0.31, w: 1.5, dir: 1, sp: 2.6, segs: [[0, 0.5], [0.8, 1.5], [2.5, 4.4], [5.0, 6.0]], col: color, a: 0.7},
  ];
  const ticks: React.ReactNode[] = [];
  const nT = 72;
  for (let i = 0; i < nT; i++) {
    const major = i % 6 === 0;
    const a = (i / nT) * Math.PI * 2;
    const r0 = size * 0.485, r1 = r0 + (major ? size * 0.035 : size * 0.016);
    const tp = E.quartOut(prog(frame, start + 4 + i * 0.35, 14)) * outK;
    ticks.push(
      <line key={i} x1={c + Math.cos(a) * r0} y1={c + Math.sin(a) * r0} x2={c + Math.cos(a) * (r0 + (r1 - r0) * tp)} y2={c + Math.sin(a) * (r0 + (r1 - r0) * tp)} stroke={rgba(color, major ? 0.9 : 0.45)} strokeWidth={major ? 2.5 : 1.5} />,
    );
  }
  const counter = Math.round(value * E.expoOut(prog(frame, start + 10, 40)));
  const fs = size * 0.16;
  return (
    <div style={{position: 'relative', width: size, height: size, ...style}}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <g>{ticks}</g>
        {rings.map((rg, i) => {
          const g = gp(i * 6);
          const rot = rg.dir * rg.sp * rotationSpeed * t * 4 + (1 - g) * 120 * rg.dir;
          return (
            <g key={i} transform={`rotate(${rot} ${c} ${c})`} opacity={g}>
              <circle cx={c} cy={c} r={size * rg.r} fill="none" stroke={rgba(rg.col, 0.14)} strokeWidth={1} />
              {rg.segs.map(([a0, a1], j) => (
                <path key={j} d={arc(c, c, size * rg.r, a0, a0 + (a1 - a0) * g)} fill="none" stroke={rg.col} strokeOpacity={rg.a} strokeWidth={rg.w} strokeLinecap="butt" />
              ))}
            </g>
          );
        })}
        {/* crosshair */}
        {[0, 1, 2, 3].map((q) => {
          const g = gp(14 + q * 2, 18);
          const a = (q * Math.PI) / 2 + Math.PI / 4 * 0;
          const r0 = size * 0.12, r1 = size * 0.2;
          return <line key={q} x1={c + Math.cos(a) * r0} y1={c + Math.sin(a) * r0} x2={c + Math.cos(a) * (r0 + (r1 - r0) * g)} y2={c + Math.sin(a) * (r0 + (r1 - r0) * g)} stroke={rgba(color, 0.8)} strokeWidth={2} />;
        })}
        {/* scanning dot that orbits */}
        {(() => {
          const a = t * 0.09 * 4 + hash(1, 9) * 6;
          return <circle cx={c + Math.cos(a) * size * 0.39} cy={c + Math.sin(a) * size * 0.39} r={size * 0.012} fill={accent} opacity={gp(10)} />;
        })()}
      </svg>
      <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', fontFamily, color, opacity: outK}}>
        <div style={{fontSize: fs, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums'}}>
          {counter}
          <span style={{fontSize: fs * 0.4, color: accent, marginLeft: 6}}>{unit}</span>
        </div>
        <div style={{marginTop: size * 0.02, fontSize: size * 0.024, letterSpacing: '0.28em', color: rgba(color, 0.7), opacity: E.quartOut(prog(frame, start + 22, 14))}}>{label}</div>
      </div>
      {readouts.map((txt, i) => {
        const p = E.quartOut(prog(frame, start + 20 + i * 4, 14)) * outK;
        const left = i % 2 === 0;
        return (
          <div
            key={i}
            style={{position: 'absolute', top: size * (0.04 + Math.floor(i / 2) * 0.05 + (left ? 0 : 0.02)), [left ? 'left' : 'right']: -size * 0.28, fontFamily, fontSize: size * 0.022, letterSpacing: '0.16em', color: rgba(color, 0.65), opacity: p, transform: `translateX(${(left ? -1 : 1) * (1 - p) * 30}px)`, textAlign: left ? 'left' : 'right'} as React.CSSProperties}
          >
            {txt}
          </div>
        );
      })}
    </div>
  );
};
