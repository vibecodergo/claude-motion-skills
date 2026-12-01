/**
 * MemphisPop — garabatos (squiggles), puntos, formas con sombra dura desplazada y rebotes easeOutBack.
 * Referencia: Memphis Group / Ettore Sottsass, gráficos 80s.
 * Props: palette (4+ colores), delay, shadowColor, offset (px de sombra dura, def 14).
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {anim, ease} from '../../lib/motion';

const squiggle = (w: number, amp: number, waves: number): string => {
  let d = `M 0 0`;
  const n = waves * 8;
  for (let i = 1; i <= n; i++) d += ` L ${(i / n) * w} ${Math.sin((i / n) * waves * Math.PI * 2) * amp}`;
  return d;
};

export const MemphisPop: React.FC<{
  palette?: string[];
  delay?: number;
  shadowColor?: string;
  offset?: number;
}> = ({palette = ['#FF4FA3', '#00C2FF', '#FFD400', '#7A3CFF'], delay = 0, shadowColor = '#111', offset = 14}) => {
  const frame = useCurrentFrame() - delay;
  const {width, height} = useVideoConfig();
  const pop = (d: number) => Math.max(0, anim(frame, [0, 1], [d, d + 16], ease.easeOutBack));
  const cx = width / 2;
  const cy = height / 2;
  const u = Math.min(width, height) / 10;
  return (
    <AbsoluteFill>
      <svg width={width} height={height}>
        <g transform={`translate(${cx - u * 3} ${cy - u * 1.5}) scale(${pop(0)})`}>
          <circle r={u * 2} cx={offset} cy={offset} fill={shadowColor} />
          <circle r={u * 2} fill={palette[0]} />
        </g>
        <g transform={`translate(${cx + u * 2.5} ${cy - u * 2}) rotate(${15 + (1 - pop(4)) * 90}) scale(${pop(4)})`}>
          <rect x={-u * 1.5 + offset} y={-u * 1.5 + offset} width={u * 3} height={u * 3} fill={shadowColor} />
          <rect x={-u * 1.5} y={-u * 1.5} width={u * 3} height={u * 3} fill={palette[1]} />
        </g>
        <g transform={`translate(${cx - u * 1} ${cy + u * 2.8}) scale(${pop(8)})`}>
          <polygon points={`0,${-u * 1.8} ${u * 1.8},${u * 1.5} ${-u * 1.8},${u * 1.5}`} transform={`translate(${offset} ${offset})`} fill={shadowColor} />
          <polygon points={`0,${-u * 1.8} ${u * 1.8},${u * 1.5} ${-u * 1.8},${u * 1.5}`} fill={palette[2]} />
        </g>
        <g transform={`translate(${cx - u * 4.5} ${cy + u * 0.2}) scale(${pop(10)})`}>
          <path d={squiggle(u * 3.5, u * 0.35, 5)} stroke={palette[3]} strokeWidth={u * 0.25} fill="none" strokeLinecap="round" />
        </g>
        <g transform={`translate(${cx + u * 1} ${cy + u * 1.5}) scale(${pop(12)})`}>
          <path d={squiggle(u * 3.5, u * 0.35, 4)} stroke={shadowColor} strokeWidth={u * 0.22} fill="none" strokeLinecap="round" />
        </g>
        {Array.from({length: 25}).map((_, i) => (
          <circle
            key={i}
            cx={cx + u * 3.2 + (i % 5) * u * 0.42}
            cy={cy + u * 3 + Math.floor(i / 5) * u * 0.42}
            r={u * 0.1 * pop(14 + i)}
            fill={palette[(i + 1) % palette.length]}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
