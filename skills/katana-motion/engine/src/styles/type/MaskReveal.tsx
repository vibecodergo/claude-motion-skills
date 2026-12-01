/**
 * MaskReveal — texto revelado por una máscara deslizante (línea sube desde debajo de su ventana).
 * Opcional barra de acento que barre antes de revelar. Referencia: títulos editoriales / lower thirds.
 * Props: lines, fontSize, color, accent (barra), stagger (def 4), duration (def 18), weight, family, delay, align.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {anim, ease} from '../../lib/motion';
import {FONTS} from '../../fonts';

export const MaskReveal: React.FC<{
  lines: string[];
  fontSize?: number;
  color?: string;
  accent?: string;
  stagger?: number;
  duration?: number;
  delay?: number;
  weight?: number;
  family?: string;
  align?: 'left' | 'center';
  style?: React.CSSProperties;
}> = ({
  lines,
  fontSize = 120,
  color = '#111',
  accent,
  stagger = 4,
  duration = 18,
  delay = 0,
  weight = 900,
  family = FONTS.sans,
  align = 'left',
  style,
}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: align === 'center' ? 'center' : 'flex-start', ...style}}>
      {lines.map((l, i) => {
        const f0 = delay + i * stagger;
        const y = anim(frame, [105, 0], [f0, f0 + duration], ease.easeOutExpo);
        const bar = accent ? anim(frame, [0, 1], [f0 - 4, f0 + duration * 0.6], ease.easeInOutQuart) : 0;
        return (
          <div key={i} style={{position: 'relative', overflow: 'hidden', paddingBottom: fontSize * 0.08}}>
            <div
              style={{
                transform: `translateY(${y}%)`,
                fontFamily: family,
                fontWeight: weight,
                fontSize,
                lineHeight: 1.02,
                letterSpacing: '-0.03em',
                color,
                whiteSpace: 'nowrap',
              }}
            >
              {l}
            </div>
            {accent && bar > 0 && bar < 1 && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: 0,
                  bottom: 0,
                  background: accent,
                  transform: `translateX(${(bar * 2 - 1) * 100}%)`,
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
