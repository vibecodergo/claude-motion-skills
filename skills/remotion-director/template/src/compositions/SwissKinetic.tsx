/**
 * SwissKinetic — 1080x1080, 10 s. SwissGridSlide → MaskReveal → CounterNumber sobre papel crema con grano.
 */
import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {z} from 'zod';
import {zColor} from '@remotion/zod-types';
import {SwissGridSlide} from '../styles/type/SwissGridSlide';
import {MaskReveal} from '../styles/type/MaskReveal';
import {CounterNumber} from '../styles/type/CounterNumber';
import {Grain} from '../styles/effects/Grain';
import {anim, ease} from '../lib/motion';
import {FONTS} from '../fonts';
import {useCurrentFrame} from 'remotion';

export const swissSchema = z.object({
  words: z.array(z.string()),
  statement: z.array(z.string()),
  metric: z.number(),
  metricSuffix: z.string(),
  metricLabel: z.string(),
  brandName: z.string(),
  paper: zColor(),
  ink: zColor(),
  accent: zColor(),
});
export type SwissProps = z.infer<typeof swissSchema>;

const Rule: React.FC<{color: string; delay?: number; width?: number}> = ({color, delay = 0, width = 940}) => {
  const f = useCurrentFrame();
  return <div style={{height: 10, background: color, width: anim(f, [0, width], [delay, delay + 20], ease.easeInOutQuart)}} />;
};

export const SwissKinetic: React.FC<SwissProps> = ({words, statement, metric, metricSuffix, metricLabel, brandName, paper, ink, accent}) => (
  <AbsoluteFill style={{background: paper}}>
    <Sequence durationInFrames={110}>
      <SwissGridSlide words={words} color={ink} fontSize={215} margin={70} rowGap={0.98} gridColor={`${ink}1f`} />
      <div style={{position: 'absolute', right: 70, top: 70, width: 110, height: 110, borderRadius: 55, background: accent}} />
    </Sequence>
    <Sequence from={110} durationInFrames={95}>
      <AbsoluteFill style={{padding: 70, justifyContent: 'center'}}>
        <Rule color={accent} />
        <div style={{height: 50}} />
        <MaskReveal lines={statement} fontSize={130} color={ink} accent={accent} />
        <div style={{height: 50}} />
        <Rule color={ink} delay={14} />
      </AbsoluteFill>
    </Sequence>
    <Sequence from={205} durationInFrames={95}>
      <AbsoluteFill style={{padding: 70, justifyContent: 'space-between'}}>
        <div style={{fontFamily: FONTS.mono, fontSize: 30, color: ink, textTransform: 'uppercase', letterSpacing: '0.08em'}}>{brandName}</div>
        <div>
          <CounterNumber to={metric} suffix={metricSuffix} fontSize={420} color={accent} duration={50} />
          <MaskReveal lines={[metricLabel]} fontSize={64} color={ink} weight={700} delay={20} />
        </div>
      </AbsoluteFill>
    </Sequence>
    <Grain opacity={0.14} />
  </AbsoluteFill>
);
