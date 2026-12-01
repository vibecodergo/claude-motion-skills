/**
 * DataBars — gráfico de barras que crece con easeOutBack (rebasa y asienta); el valor mostrado es exacto
 * (cuenta con expo-out clampeado, termina en el valor real).
 * Referencia: gráficos de crecimiento en ads / pitch decks.
 * Props: data [{label,value}], max (def max(values)), color, highlightColor, fg, height, width, stagger (def 4),
 *        delay, suffix, prefix.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {anim, ease} from '../../lib/motion';
import {FONTS} from '../../fonts';

export const DataBars: React.FC<{
  data: {label: string; value: number}[];
  max?: number;
  color?: string;
  highlightColor?: string;
  fg?: string;
  width?: number;
  height?: number;
  stagger?: number;
  delay?: number;
  suffix?: string;
  prefix?: string;
}> = ({data, max, color = '#F3F1EC', highlightColor = '#2EE6A6', fg = '#F3F1EC', width = 860, height = 640, stagger = 4, delay = 0, suffix = '', prefix = ''}) => {
  const frame = useCurrentFrame() - delay;
  const m = max ?? Math.max(...data.map((d) => d.value));
  const gap = 28;
  const bw = (width - gap * (data.length - 1)) / data.length;
  const peak = data.reduce((a, d, i) => (d.value > data[a].value ? i : a), 0);
  return (
    <div style={{width, height: height + 120, position: 'relative', fontFamily: FONTS.sans}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: height, height: 3, background: fg, opacity: 0.4}} />
      {data.map((d, i) => {
        const f0 = i * stagger;
        const hPx = (d.value / m) * height * anim(frame, [0, 1], [f0, f0 + 28], ease.easeOutBack);
        const shown = Math.round(d.value * anim(frame, [0, 1], [f0, f0 + 28], ease.easeOutExpo));
        return (
          <div key={i} style={{position: 'absolute', left: i * (bw + gap), width: bw, top: 0, height: height + 120}}>
            <div style={{position: 'absolute', bottom: 120, left: 0, right: 0, height: Math.max(0, hPx), background: i === peak ? highlightColor : color, borderRadius: '18px 18px 0 0'}} />
            <div style={{position: 'absolute', bottom: 120 + Math.max(0, hPx) + 14, left: 0, right: 0, textAlign: 'center', color: fg, fontWeight: 900, fontSize: 44, fontVariantNumeric: 'tabular-nums', opacity: anim(frame, [0, 1], [f0 + 6, f0 + 14])}}>
              {prefix}
              {shown}
              {suffix}
            </div>
            <div style={{position: 'absolute', bottom: 40, left: 0, right: 0, textAlign: 'center', color: fg, fontSize: 30, fontWeight: 700, opacity: 0.8}}>{d.label}</div>
          </div>
        );
      })}
    </div>
  );
};
