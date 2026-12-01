/**
 * BigWordSlam — una palabra gigante condensada por beat, llenando el cuadro.
 * Escala 130→100 en 4 frames y flash de inversión (fondo/texto) en el impacto.
 * Referencia: ads Katana/Higgsfield, lyric videos kinetic. Usa fitText de @remotion/layout-utils.
 * Props: words, bpm, beatsPerWord (def 1), colors ([[bg,fg],...] alterna), invertFrames (def 2),
 *        padding (px, def 40), maxFontSize (px, def 900).
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {fitText} from '@remotion/layout-utils';
import {anim, ease} from '../../lib/motion';
import {beatFrame, framesPerBeat} from '../../lib/beat';
import {FONTS, useFontsReady} from '../../fonts';

export const BigWordSlam: React.FC<{
  words: string[];
  bpm?: number;
  beatsPerWord?: number;
  colors?: [string, string][];
  invertFrames?: number;
  padding?: number;
  maxFontSize?: number;
}> = ({
  words,
  bpm = 120,
  beatsPerWord = 1,
  colors = [
    ['#000000', '#ffffff'],
    ['#C6FF00', '#000000'],
    ['#ffffff', '#000000'],
  ],
  invertFrames = 2,
  padding = 40,
  maxFontSize = 900,
}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const ready = useFontsReady();
  const per = framesPerBeat(bpm, fps) * beatsPerWord;
  const idx = Math.min(words.length - 1, Math.floor(frame / per));
  const start = beatFrame(idx * beatsPerWord, bpm, fps);
  const local = frame - start;
  const word = words[idx];
  const [bg, fg] = colors[idx % colors.length];
  const flash = local < invertFrames;
  const scale = anim(local, [1.3, 1], [0, 4], ease.easeOutExpo);
  const fs = ready
    ? Math.min(
        maxFontSize,
        fitText({text: word, withinWidth: width - padding * 2, fontFamily: FONTS.condensed, fontWeight: '400'}).fontSize,
      )
    : 200;
  return (
    <AbsoluteFill style={{backgroundColor: flash ? fg : bg, alignItems: 'center', justifyContent: 'center'}}>
      <div
        style={{
          transform: `scale(${scale})`,
          fontFamily: FONTS.condensed,
          fontSize: fs,
          lineHeight: 0.95,
          textTransform: 'uppercase',
          color: flash ? bg : fg,
          whiteSpace: 'nowrap',
          maxHeight: height,
        }}
      >
        {word}
      </div>
    </AbsoluteFill>
  );
};
