/**
 * BauhausBuild — círculo, barra y triángulo (@remotion/shapes) que construyen una composición.
 * Referencia: póster Bauhaus / Kandinsky. Props: colors {circle,bar,tri,line}, delay, size (px lado).
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Circle, Rect, Triangle} from '@remotion/shapes';
import {anim, ease} from '../../lib/motion';

export const BauhausBuild: React.FC<{
  colors?: {circle: string; bar: string; tri: string; line: string};
  delay?: number;
  size?: number;
}> = ({colors = {circle: '#E63B2E', bar: '#111', tri: '#F2B632', line: '#111'}, delay = 0, size}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const S = size ?? Math.min(width, height) * 0.8;
  const ox = (width - S) / 2;
  const oy = (height - S) / 2;
  const f = frame - delay;
  const cs = anim(f, [0, 1], [0, 16], ease.easeOutBack);
  const bx = anim(f, [-S, 0], [10, 28], ease.easeOutExpo);
  const tr = anim(f, [-90, 0], [22, 44], ease.easeOutBack);
  const ty = anim(f, [S * 0.6, 0], [22, 44], ease.easeOutExpo);
  const lw = anim(f, [0, S * 0.9], [34, 56], ease.easeInOutQuart);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: ox, top: oy, width: S, height: S}}>
        <div style={{position: 'absolute', left: S * 0.08, top: S * 0.08, transform: `scale(${cs})`, transformOrigin: 'center'}}>
          <Circle radius={S * 0.3} fill={colors.circle} />
        </div>
        <div style={{position: 'absolute', left: S * 0.3 + bx, top: S * 0.55}}>
          <Rect width={S * 0.7} height={S * 0.14} fill={colors.bar} />
        </div>
        <div style={{position: 'absolute', left: S * 0.52, top: S * 0.12 + ty, transform: `rotate(${tr}deg)`}}>
          <Triangle length={S * 0.34} direction="up" fill={colors.tri} />
        </div>
        <div style={{position: 'absolute', left: S * 0.04, top: S * 0.9, width: lw, height: 10, background: colors.line}} />
        <div style={{position: 'absolute', left: S * 0.04, top: S * 0.94, width: lw * 0.5, height: 10, background: colors.line}} />
      </div>
    </AbsoluteFill>
  );
};
