/**
 * PaperCutTitles — 1920x1080, 8 s. PaperCut (Saul Bass) → BauhausBuild → TrackingClose sobre rojo, con wipes.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {z} from 'zod';
import {zColor} from '@remotion/zod-types';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {wipe, slide} from '../lib/transitions';
import {PaperCut} from '../styles/graphic/PaperCut';
import {BauhausBuild} from '../styles/graphic/BauhausBuild';
import {TrackingClose} from '../styles/type/TrackingClose';
import {Grain} from '../styles/effects/Grain';
import {MaskReveal} from '../styles/type/MaskReveal';
import {FONTS} from '../fonts';

export const paperSchema = z.object({
  title: z.string(),
  subtitle: z.string(),
  kicker: z.array(z.string()),
  red: zColor(),
  cream: zColor(),
  black: zColor(),
});
export type PaperProps = z.infer<typeof paperSchema>;

export const PaperCutTitles: React.FC<PaperProps> = ({title, subtitle, kicker, red, cream, black}) => {
  const T = 20;
  return (
    <AbsoluteFill style={{background: cream}}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={100}>
          <AbsoluteFill style={{background: cream}}>
            <PaperCut
              shapes={[
                {kind: 'circle', x: 0.34, y: 0.52, size: 0.78, color: red, delay: 0},
                {kind: 'rect', x: 0.62, y: 0.36, size: 0.5, color: black, delay: 8, rotate: -12, aspect: 0.35},
                {kind: 'tri', x: 0.72, y: 0.7, size: 0.45, color: black, delay: 16, rotate: 8},
                {kind: 'blob', x: 0.86, y: 0.25, size: 0.2, color: red, delay: 24},
              ]}
            />
            <div style={{position: 'absolute', left: 120, top: 100}}>
              <MaskReveal lines={kicker} fontSize={44} color={black} weight={700} family={FONTS.mono} delay={30} />
            </div>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={wipe({direction: 'from-right'})} timing={linearTiming({durationInFrames: T})} />
        <TransitionSeries.Sequence durationInFrames={90}>
          <AbsoluteFill style={{background: cream}}>
            <BauhausBuild colors={{circle: red, bar: black, tri: '#F2B632', line: black}} />
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={slide({direction: 'from-bottom'})} timing={linearTiming({durationInFrames: T})} />
        <TransitionSeries.Sequence durationInFrames={90}>
          <AbsoluteFill style={{background: red}}>
            <TrackingClose text={title} subtitle={subtitle} color={cream} fontSize={170} />
          </AbsoluteFill>
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <Grain opacity={0.18} />
    </AbsoluteFill>
  );
};
