/**
 * SaaSLaunch — 1080x1920, 12 s. Headline + DeviceFrame → SaaSCards → DataBars → EndCard con TransitionSeries (fade/slide/wipe).
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {z} from 'zod';
import {zColor} from '@remotion/zod-types';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade, slide, wipe} from '../lib/transitions';
import {MaskReveal} from '../styles/type/MaskReveal';
import {SaaSCards} from '../styles/ui/SaaSCards';
import {DeviceFrame} from '../styles/ui/DeviceFrame';
import {DataBars} from '../styles/ui/DataBars';
import {EndCard} from '../styles/ui/EndCard';
import {anim, ease} from '../lib/motion';
import {FONTS} from '../fonts';
import {getSafeZone} from '../styles/safeZones';

export const saasSchema = z.object({
  brandName: z.string(),
  headline: z.array(z.string()),
  cards: z.array(z.object({title: z.string(), value: z.string(), sub: z.string()})),
  bars: z.array(z.object({label: z.string(), value: z.number()})),
  chartTitle: z.array(z.string()),
  cta: z.string(),
  url: z.string(),
  navy: zColor(),
  cream: zColor(),
  mint: zColor(),
});
export type SaaSProps = z.infer<typeof saasSchema>;

const MiniUI: React.FC<{mint: string; navy: string; cream: string}> = ({mint, navy, cream}) => {
  const f = useCurrentFrame();
  return (
    <div style={{width: '100%', height: '100%', background: cream, padding: 28, boxSizing: 'border-box', fontFamily: FONTS.sans, color: navy}}>
      <div style={{height: 14, width: '40%', background: navy, opacity: 0.8, borderRadius: 7, marginTop: 60}} />
      <div style={{fontSize: 80, fontWeight: 900, marginTop: 24, letterSpacing: '-0.04em'}}>Hoy</div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{marginTop: 22, height: 120, borderRadius: 24, background: i === 1 ? mint : '#fff', opacity: anim(f, [0, 1], [8 + i * 4, 20 + i * 4]), transform: `translateX(${anim(f, [60, 0], [8 + i * 4, 24 + i * 4])}px)`, boxShadow: '0 8px 20px rgba(0,0,0,.08)', padding: 20, boxSizing: 'border-box'}}>
          <div style={{height: 12, width: `${50 + i * 10}%`, background: navy, opacity: 0.7, borderRadius: 6}} />
          <div style={{height: 12, width: '30%', background: navy, opacity: 0.3, borderRadius: 6, marginTop: 14}} />
        </div>
      ))}
    </div>
  );
};

export const SaaSLaunch: React.FC<SaaSProps> = ({brandName, headline, cards, bars, chartTitle, cta, url, navy, cream, mint}) => {
  const T = 10;
  return (
    <AbsoluteFill style={{background: navy}}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={100}>
          <AbsoluteFill style={{background: navy}}>
            <div style={{position: 'absolute', left: 70, top: 260}}>
              <MaskReveal lines={headline} fontSize={150} color={cream} accent={mint} />
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 110, display: 'flex', justifyContent: 'flex-end', paddingRight: 50}}>
              <DeviceFrame width={500} rotate={-6}>
                <MiniUI mint={mint} navy={navy} cream={cream} />
              </DeviceFrame>
            </div>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={slide({direction: 'from-bottom'})} timing={linearTiming({durationInFrames: T})} />
        <TransitionSeries.Sequence durationInFrames={100}>
          <AbsoluteFill style={{background: navy}}>
            <SaaSCards cards={cards} accent={mint} cardBg={cream} fg={navy} clickAt={62} clickCard={1} />
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={wipe({direction: 'from-left'})} timing={linearTiming({durationInFrames: T})} />
        <TransitionSeries.Sequence durationInFrames={100}>
          <AbsoluteFill style={{background: navy}}>
            <div style={{position: 'absolute', left: 70, top: 260}}>
              <MaskReveal lines={chartTitle} fontSize={110} color={cream} />
            </div>
            <div style={{position: 'absolute', left: 110, top: 760}}>
              <DataBars data={bars} color={cream} highlightColor={mint} fg={cream} width={860} height={640} suffix="%" delay={10} />
            </div>
          </AbsoluteFill>
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: T})} />
        <TransitionSeries.Sequence durationInFrames={90}>
          <EndCard brandName={brandName} cta={cta} url={url} bg={navy} fg={cream} accent={mint} accentText={navy} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
