/**
 * TrackingClose — cierre de lujo en serif: tracking +30% → +8% en 30 frames con fade-in.
 * Referencia: títulos de moda/perfumería, créditos de cine.
 * Props: text, subtitle, color, fontSize, from (def .3), to (def .08), duration (def 30), delay.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {anim, ease} from '../../lib/motion';
import {FONTS} from '../../fonts';

export const TrackingClose: React.FC<{
  text: string;
  subtitle?: string;
  color?: string;
  fontSize?: number;
  from?: number;
  to?: number;
  duration?: number;
  delay?: number;
}> = ({text, subtitle, color = '#111', fontSize = 140, from = 0.3, to = 0.08, duration = 30, delay = 0}) => {
  const frame = useCurrentFrame();
  const ls = anim(frame, [from, to], [delay, delay + duration], ease.easeOutExpo);
  const o = anim(frame, [0, 1], [delay, delay + duration * 0.5], ease.easeInOutSine);
  const so = anim(frame, [0, 1], [delay + duration * 0.6, delay + duration * 1.1], ease.easeInOutSine);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
      <div
        style={{
          fontFamily: FONTS.serif,
          fontWeight: 400,
          fontSize,
          letterSpacing: `${ls}em`,
          marginRight: `-${ls}em`,
          color,
          opacity: o,
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </div>
      {subtitle && (
        <div
          style={{
            marginTop: fontSize * 0.25,
            fontFamily: FONTS.sans,
            fontSize: fontSize * 0.16,
            letterSpacing: '0.4em',
            color,
            opacity: so * 0.8,
            textTransform: 'uppercase',
          }}
        >
          {subtitle}
        </div>
      )}
    </AbsoluteFill>
  );
};
