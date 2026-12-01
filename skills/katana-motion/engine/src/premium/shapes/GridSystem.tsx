/**
 * GridSystem — Swiss / HUD layout grid that draws itself on: margins frame, column + row guides grow from
 * the origin with a stagger, registration "+" marks pop at intersections, and small mono coordinate labels
 * type in. Reads as design-system scaffolding behind a headline.
 *
 * Technique: guides are 1-px elements scaled on X/Y (not stroke-dash) so they stay crisp; stagger 2 f per
 * guide, expo-out 24 f. `focus` lights a single column/row in the accent colour.
 *
 * Props: cols [12], rows [6], margin [64], gutter-less, color [paper @ 0.16], accent [vermilion],
 * lineWidth [1], start [0], stagger [2], duration [24], marks [true], labels [true], frameBorder [true],
 * focusCol/focusRow (index, accent highlight), outAt (frame to retract), fontFamily mono.
 */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {E, TOKENS, prog, rgba} from '../core';

export type GridSystemProps = {
  cols?: number;
  rows?: number;
  margin?: number;
  color?: string;
  alpha?: number;
  accent?: string;
  lineWidth?: number;
  start?: number;
  stagger?: number;
  duration?: number;
  marks?: boolean;
  labels?: boolean;
  frameBorder?: boolean;
  focusCol?: number;
  focusRow?: number;
  outAt?: number;
  fontFamily?: string;
  style?: React.CSSProperties;
};

export const GridSystem: React.FC<GridSystemProps> = ({
  cols = 12,
  rows = 6,
  margin = 64,
  color = TOKENS.paper,
  alpha = 0.16,
  accent = TOKENS.vermilion,
  lineWidth = 1,
  start = 0,
  stagger = 2,
  duration = 24,
  marks = true,
  labels = true,
  frameBorder = true,
  focusCol,
  focusRow,
  outAt,
  fontFamily = TOKENS.mono,
  style,
}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const gw = W - margin * 2, gh = H - margin * 2;
  const outK = outAt !== undefined ? 1 - E.quartInOut(prog(frame, outAt, 14)) : 1;
  const col = rgba(color, alpha);
  const els: React.ReactNode[] = [];
  const xs: number[] = [], ys: number[] = [];
  for (let c = 0; c <= cols; c++) xs.push(margin + (gw * c) / cols);
  for (let r = 0; r <= rows; r++) ys.push(margin + (gh * r) / rows);

  xs.forEach((x, c) => {
    const p = E.expoOut(prog(frame, start + c * stagger, duration)) * outK;
    const focus = focusCol === c;
    els.push(
      <div
        key={`c${c}`}
        style={{
          position: 'absolute', left: x - lineWidth / 2, top: margin, width: lineWidth, height: gh,
          background: focus ? accent : col, transform: `scaleY(${p})`, transformOrigin: c % 2 ? '50% 100%' : '50% 0%',
        }}
      />,
    );
  });
  ys.forEach((y, r) => {
    const p = E.expoOut(prog(frame, start + 6 + r * stagger * 1.5, duration)) * outK;
    const focus = focusRow === r;
    els.push(
      <div
        key={`r${r}`}
        style={{
          position: 'absolute', top: y - lineWidth / 2, left: margin, height: lineWidth, width: gw,
          background: focus ? accent : col, transform: `scaleX(${p})`, transformOrigin: r % 2 ? '100% 50%' : '0% 50%',
        }}
      />,
    );
  });
  if (marks) {
    xs.forEach((x, c) =>
      ys.forEach((y, r) => {
        const k = start + 10 + (c + r) * 1.5;
        const p = E.backOut(1.8)(prog(frame, k, 14)) * outK;
        const s = 7;
        els.push(
          <svg key={`m${c}-${r}`} width={s * 2 + 2} height={s * 2 + 2} style={{position: 'absolute', left: x - s - 1, top: y - s - 1, transform: `scale(${p}) rotate(${(1 - p) * 90}deg)`}}>
            <path d={`M${s + 1},1 V${s * 2 + 1} M1,${s + 1} H${s * 2 + 1}`} stroke={rgba(color, alpha * 3.2)} strokeWidth={lineWidth} />
          </svg>,
        );
      }),
    );
  }
  if (frameBorder) {
    const p = E.expoOut(prog(frame, start, duration * 1.3)) * outK;
    els.push(
      <div key="fb" style={{position: 'absolute', left: margin, top: margin, width: gw, height: gh, border: `${lineWidth}px solid ${rgba(color, alpha * 2.6)}`, opacity: p, transform: `scale(${0.985 + 0.015 * p})`}} />,
    );
  }
  if (labels) {
    const n = Math.min(cols, 12);
    for (let c = 0; c < n; c++) {
      const p = E.quartOut(prog(frame, start + 14 + c * 2, 12)) * outK;
      els.push(
        <div key={`lc${c}`} style={{position: 'absolute', left: xs[c] + 8, top: margin - 28, fontFamily, fontSize: 13, letterSpacing: '0.1em', color: rgba(color, 0.5), opacity: p, transform: `translateY(${(1 - p) * 8}px)`}}>
          {String(c + 1).padStart(2, '0')}
        </div>,
      );
    }
    for (let r = 0; r < rows; r++) {
      const p = E.quartOut(prog(frame, start + 18 + r * 3, 12)) * outK;
      els.push(
        <div key={`lr${r}`} style={{position: 'absolute', left: margin - 34, top: ys[r] + 8, fontFamily, fontSize: 13, color: rgba(color, 0.5), opacity: p}}>
          {String.fromCharCode(65 + r)}
        </div>,
      );
    }
  }
  return <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', ...style}}>{els}</div>;
};
