/**
 * SwissIcons — iconos de trazo que se dibujan con evolvePath (@remotion/paths).
 * Referencia: iconografía suiza minimalista (stroke 2, esquinas rectas).
 * Props: icons (nombres: chart|arrow|check|bolt|circle|grid), size, stroke, strokeWidth, stagger (def 6), delay, gap.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {evolvePath} from '@remotion/paths';
import {anim, ease} from '../../lib/motion';

export const ICON_PATHS: Record<string, string[]> = {
  chart: ['M 3 3 L 3 21 L 21 21', 'M 7 16 L 11 11 L 14 14 L 20 7'],
  arrow: ['M 4 12 L 20 12', 'M 13 5 L 20 12 L 13 19'],
  check: ['M 4 12 L 10 18 L 20 6'],
  bolt: ['M 13 2 L 5 14 L 12 14 L 11 22 L 19 10 L 12 10 Z'],
  circle: ['M 12 3 A 9 9 0 1 1 11.99 3 Z'],
  grid: ['M 3 3 L 10 3 L 10 10 L 3 10 Z', 'M 14 3 L 21 3 L 21 10 L 14 10 Z', 'M 3 14 L 10 14 L 10 21 L 3 21 Z', 'M 14 14 L 21 14 L 21 21 L 14 21 Z'],
};

export const SwissIcons: React.FC<{
  icons?: string[];
  size?: number;
  stroke?: string;
  strokeWidth?: number;
  stagger?: number;
  delay?: number;
  gap?: number;
}> = ({icons = ['chart', 'arrow', 'check', 'bolt'], size = 200, stroke = '#111', strokeWidth = 1.6, stagger = 6, delay = 0, gap = 60}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', gap, flexWrap: 'wrap', justifyContent: 'center', maxWidth: '90%'}}>
        {icons.map((name, i) => {
          const paths = ICON_PATHS[name] ?? [];
          const p = anim(frame, [0, 1], [delay + i * stagger, delay + i * stagger + 24], ease.easeInOutQuart);
          return (
            <svg key={name + i} width={size} height={size} viewBox="0 0 24 24" fill="none">
              {paths.map((d, k) => {
                const e = evolvePath(p, d);
                return (
                  <path key={k} d={d} stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="square" strokeLinejoin="miter" strokeDasharray={e.strokeDasharray} strokeDashoffset={e.strokeDashoffset} />
                );
              })}
            </svg>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
