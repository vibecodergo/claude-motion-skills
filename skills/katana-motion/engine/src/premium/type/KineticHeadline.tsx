/**
 * KineticHeadline — multi-line kinetic headline with masked line reveals and per-word emphasis.
 *
 * Technique: the classic "text rises out of a mask" title: each line is an overflow:hidden slot, words
 * travel from 110 % below with a slight rotation (settles with ~6 % overshoot), lines stagger 5 f,
 * words 2 f. Emphasis words (wrapped in *asterisks*) get accent colour, italic serif option and an extra
 * scale pop 3 f after landing.
 *
 * Props: text ("Line one\n*Emphasis* line"), start [0], lineStagger [5], wordStagger [2], duration [22],
 * fontSize [130], lineHeight [0.98], fontFamily, fontWeight [800], color [paper], emphasisColor
 * [vermilion], emphasisFont (alt family for emphasis, e.g. serif italic), align ['left'], tracking
 * ['-0.035em'], outAt (frame to exit, lines drop back out of the mask), overshoot [1.0].
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {E, TOKENS, clamp, prog} from '../core';

export type KineticHeadlineProps = {
  text: string;
  start?: number;
  lineStagger?: number;
  wordStagger?: number;
  duration?: number;
  fontSize?: number;
  lineHeight?: number;
  fontFamily?: string;
  fontWeight?: number | string;
  color?: string;
  emphasisColor?: string;
  emphasisFont?: string;
  emphasisItalic?: boolean;
  align?: 'left' | 'center' | 'right';
  tracking?: string;
  outAt?: number;
  overshoot?: number;
  style?: React.CSSProperties;
};

export const KineticHeadline: React.FC<KineticHeadlineProps> = ({
  text,
  start = 0,
  lineStagger = 5,
  wordStagger = 2,
  duration = 22,
  fontSize = 130,
  lineHeight = 0.98,
  fontFamily = TOKENS.sans,
  fontWeight = 800,
  color = TOKENS.paper,
  emphasisColor = TOKENS.vermilion,
  emphasisFont,
  emphasisItalic = false,
  align = 'left',
  tracking = '-0.035em',
  outAt,
  overshoot = 1.0,
  style,
}) => {
  const frame = useCurrentFrame();
  const lines = text.split('\n');
  const back = E.backOut(overshoot);
  return (
    <div
      style={{
        fontFamily,
        fontWeight: fontWeight as never,
        fontSize,
        lineHeight,
        letterSpacing: tracking,
        color,
        textAlign: align,
        ...style,
      }}
    >
      {lines.map((ln, li) => {
        const words = ln.split(' ').filter(Boolean);
        return (
          <div
            key={li}
            style={{overflow: 'hidden', paddingBottom: '0.14em', marginBottom: '-0.14em', paddingTop: '0.06em', marginTop: '-0.06em'}}
          >
            {words.map((raw, wi) => {
              const emph = /^\*.*\*[.,!?]?$/.test(raw);
              const word = raw.replace(/\*/g, '');
              const k = li * lineStagger + wi * wordStagger;
              const pin = prog(frame, start + k, duration);
              const eIn = back(pin);
              let pout = 0;
              if (outAt !== undefined) pout = E.quartInOut(prog(frame, outAt + li * 3, 12));
              const y = (1 - eIn) * 112 + pout * 112;
              const rot = (1 - E.expoOut(pin)) * 5;
              const pop = emph ? 1 + 0.06 * Math.sin(Math.PI * clamp((frame - start - k - duration * 0.7) / 12)) : 1;
              return (
                <span
                  key={wi}
                  style={{
                    display: 'inline-block',
                    transform: `translateY(${y}%) rotate(${rot}deg) scale(${pop})`,
                    transformOrigin: '0% 100%',
                    marginRight: '0.24em',
                    color: emph ? emphasisColor : undefined,
                    fontFamily: emph && emphasisFont ? emphasisFont : undefined,
                    fontStyle: emph && emphasisItalic ? 'italic' : undefined,
                    fontWeight: emph && emphasisFont ? 400 : undefined,
                    opacity: pin > 0 ? 1 : 0,
                  }}
                >
                  {word}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
