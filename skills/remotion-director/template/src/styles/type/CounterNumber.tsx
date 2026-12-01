/**
 * CounterNumber — número animado con easing y cifras tabulares.
 * Referencia: contadores de métricas en ads SaaS / infografías.
 * Props: from, to, start (frame), duration (def 45), decimals, prefix, suffix, fontSize, color, family, weight, easing (def easeOutExpo), locale (def 'en-US'), style.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {anim, ease as easings, type EaseFn} from '../../lib/motion';
import {FONTS} from '../../fonts';

export const CounterNumber: React.FC<{
  from?: number;
  to: number;
  start?: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  fontSize?: number;
  color?: string;
  family?: string;
  weight?: number;
  easing?: EaseFn;
  locale?: string;
  style?: React.CSSProperties;
}> = ({
  from = 0,
  to,
  start = 0,
  duration = 45,
  decimals = 0,
  prefix = '',
  suffix = '',
  fontSize = 200,
  color = '#111',
  family = FONTS.sans,
  weight = 900,
  easing = easings.easeOutExpo,
  locale = 'en-US',
  style,
}) => {
  const frame = useCurrentFrame();
  const v = anim(frame, [from, to], [start, start + duration], easing);
  const txt = v.toLocaleString(locale, {minimumFractionDigits: decimals, maximumFractionDigits: decimals});
  return (
    <div
      style={{
        fontFamily: family,
        fontWeight: weight,
        fontSize,
        color,
        fontVariantNumeric: 'tabular-nums',
        letterSpacing: '-0.04em',
        lineHeight: 1,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {prefix}
      {txt}
      {suffix}
    </div>
  );
};
