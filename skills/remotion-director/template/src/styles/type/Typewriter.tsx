/**
 * Typewriter — monoespaciada, 1 carácter cada 2 frames, cursor bloque parpadeante.
 * Referencia: terminal / pantallas de código en ads tech.
 * Props: text, charEvery (def 2), color, fontSize, cursorColor, blinkEvery (def 8), delay.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONTS} from '../../fonts';

export const Typewriter: React.FC<{
  text: string;
  charEvery?: number;
  color?: string;
  fontSize?: number;
  cursorColor?: string;
  blinkEvery?: number;
  delay?: number;
  style?: React.CSSProperties;
}> = ({text, charEvery = 2, color = '#fff', fontSize = 56, cursorColor, blinkEvery = 8, delay = 0, style}) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor((frame - delay) / charEvery)));
  const typing = n < text.length && frame >= delay;
  const cursorOn = typing || Math.floor((frame - delay) / blinkEvery) % 2 === 0;
  return (
    <div style={{fontFamily: FONTS.mono, fontSize, color, lineHeight: 1.3, whiteSpace: 'pre-wrap', ...style}}>
      {text.slice(0, n)}
      <span
        style={{
          display: 'inline-block',
          width: '0.6em',
          height: '1em',
          verticalAlign: '-0.12em',
          background: cursorColor ?? color,
          opacity: cursorOn ? 1 : 0,
        }}
      />
    </div>
  );
};
