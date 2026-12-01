/**
 * SwissGridSlide — palabras que deslizan por una rejilla de 12 columnas (expo-out, stagger 1–2 frames).
 * Referencia: Josef Müller-Brockmann / International Typographic Style.
 * Props: words, cols (col de inicio por palabra, 0..11), color, fontSize, margin, rowGap, stagger (def 2),
 *        showGrid, gridColor, from ('left'|'right'), delay.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {anim, ease} from '../../lib/motion';
import {FONTS} from '../../fonts';

export const SwissGridSlide: React.FC<{
  words: string[];
  cols?: number[];
  color?: string;
  fontSize?: number;
  margin?: number;
  rowGap?: number;
  stagger?: number;
  showGrid?: boolean;
  gridColor?: string;
  from?: 'left' | 'right';
  delay?: number;
}> = ({
  words,
  cols,
  color = '#111',
  fontSize = 150,
  margin = 70,
  rowGap = 1.0,
  stagger = 2,
  showGrid = true,
  gridColor = 'rgba(17,17,17,0.12)',
  from = 'left',
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const {width} = useVideoConfig();
  const colW = (width - margin * 2) / 12;
  const startCols = cols ?? words.map((_, i) => [0, 2, 1, 4, 0, 3][i % 6]);
  return (
    <AbsoluteFill>
      {showGrid &&
        Array.from({length: 13}).map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: margin + i * colW,
              top: 0,
              bottom: 0,
              width: 2,
              background: gridColor,
              opacity: anim(frame, [0, 1], [delay, delay + 12 + i], ease.easeOutExpo),
            }}
          />
        ))}
      {words.map((w, i) => {
        const f0 = delay + i * stagger;
        const dx = anim(frame, [from === 'left' ? -width : width, 0], [f0, f0 + 20], ease.easeOutExpo);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: margin + startCols[i] * colW,
              top: margin + i * fontSize * rowGap,
              width: width,
              overflow: 'hidden',
              height: fontSize * 1.05,
            }}
          >
            <div
              style={{
                transform: `translateX(${dx}px)`,
                fontFamily: FONTS.sans,
                fontWeight: 900,
                fontSize,
                lineHeight: 1,
                letterSpacing: '-0.04em',
                color,
                whiteSpace: 'nowrap',
                paddingTop: fontSize * 0.04,
              }}
            >
              {w}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
