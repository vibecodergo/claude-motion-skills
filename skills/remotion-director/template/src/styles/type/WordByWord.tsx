/**
 * WordByWord — manifiesto: 1–2 palabras por corte dentro de una ventana redondeada.
 * Referencia: video-manifestos de marca (Apple "Think different", Nike).
 * Props: words, wordsPerCut (def 1), framesPerCut (def 12), bg, windowBg, fg, radius, windowInset, fontSize.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {anim, ease} from '../../lib/motion';
import {FONTS} from '../../fonts';

export const WordByWord: React.FC<{
  words: string[];
  wordsPerCut?: number;
  framesPerCut?: number;
  bg?: string;
  windowBg?: string;
  fg?: string;
  radius?: number;
  windowInset?: number;
  fontSize?: number;
}> = ({
  words,
  wordsPerCut = 1,
  framesPerCut = 12,
  bg = '#111',
  windowBg = '#F4F1EA',
  fg = '#111',
  radius = 64,
  windowInset = 60,
  fontSize = 170,
}) => {
  const frame = useCurrentFrame();
  const cut = Math.min(Math.ceil(words.length / wordsPerCut) - 1, Math.floor(frame / framesPerCut));
  const text = words.slice(cut * wordsPerCut, cut * wordsPerCut + wordsPerCut).join(' ');
  const local = frame - cut * framesPerCut;
  const s = anim(local, [0.92, 1], [0, 5], ease.easeOutBack);
  return (
    <AbsoluteFill style={{backgroundColor: bg}}>
      <div
        style={{
          position: 'absolute',
          inset: windowInset,
          borderRadius: radius,
          background: windowBg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            transform: `scale(${s})`,
            fontFamily: FONTS.sans,
            fontWeight: 900,
            fontSize,
            letterSpacing: '-0.04em',
            color: fg,
            textAlign: 'center',
            lineHeight: 1,
            padding: 40,
          }}
        >
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
