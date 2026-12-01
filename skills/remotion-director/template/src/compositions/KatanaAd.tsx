/**
 * KatanaAd — anuncio vertical 1080x1920 de alta energía (estilo Higgsfield Katana).
 * Escenas: BigWordSlam a beat → capa "footage" (placeholder) con ZineThreshold + LineBoil + flashes/shake/punch → EndCard.
 * Transiciones flashBurn. Grain + viñeta globales.
 */
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {z} from 'zod';
import {zColor} from '@remotion/zod-types';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {flashBurn} from '../lib/transitions';
import {beatFrame, cutsFromBeats} from '../lib/beat';
import {ENERGY} from '../lib/energy';
import {BigWordSlam} from '../styles/type/BigWordSlam';
import {CameraShake} from '../styles/effects/CameraShake';
import {PunchIn} from '../styles/effects/PunchIn';
import {FlashCut} from '../styles/effects/FlashCut';
import {ZineThreshold} from '../styles/effects/ZineThreshold';
import {LineBoil} from '../styles/effects/LineBoil';
import {RGBSplit} from '../styles/effects/RGBSplit';
import {Grain} from '../styles/effects/Grain';
import {Vignette} from '../styles/effects/Vignette';
import {PlaceholderFootage} from '../styles/footage/Placeholder';
import {Clip} from '../styles/footage/Clip';
import {EndCard} from '../styles/ui/EndCard';
import {FONTS} from '../fonts';

export const katanaSchema = z.object({
  brandName: z.string(),
  words: z.array(z.string()),
  bpm: z.number().min(60).max(200),
  accent: zColor(),
  cta: z.string(),
  url: z.string(),
  tagline: z.string(),
  tag: z.string(),
  clipSrc: z.string().default(''),
  textBlend: z.enum(['normal', 'difference']).default('normal'),
});
export type KatanaProps = z.infer<typeof katanaSchema>;

export const KATANA_TOTAL = 450;

const FootageScene: React.FC<{bpm: number; accent: string; tagline: string; tag: string; clipSrc: string; textBlend: 'normal' | 'difference'; duration: number}> = ({bpm, accent, tagline, tag, clipSrc, textBlend, duration}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const e = ENERGY.Katana;
  const beats = cutsFromBeats({bpm, fps, totalFrames: duration, everyNBeats: 1});
  const flashes = cutsFromBeats({bpm, fps, totalFrames: duration, everyNBeats: e.flashEveryNBeats});
  const cut = Math.max(0, beats.filter((b) => b <= frame).length - 1);
  const palettes: [string, string][] = [['#2b2b36', '#e4dfd2'], ['#5a5a66', '#f6f2e8'], ['#1b1b22', '#bdb7a8']];
  const [a, b] = palettes[cut % palettes.length];
  const thr = [0.5, 0.42, 0.58][cut % 3];
  const boilR = Math.min(width, height) * 0.23;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <CameraShake bursts={beats} intensity={e.shakeIntensityPx} decayFrames={8}>
        <PunchIn frames={beats} scale={e.punchInScale} decayFrames={7}>
          <RGBSplit frames={flashes} duration={4} offset={18}>
            <ZineThreshold threshold={thr} dark="#000000" light={accent}>
              {clipSrc ? <Clip src={clipSrc} /> : <PlaceholderFootage seed={cut * 3.7} a={a} b={b} label="DROP YOUR HIGGSFIELD CLIP HERE" />}
            </ZineThreshold>
            <LineBoil scale={9} frequency={0.015}>
              <svg width={width} height={height}>
                <circle cx={width * (0.5 + 0.12 * Math.sin((frame / 30 + cut * 3.7) * 1.3))} cy={height * 0.46} r={boilR} fill="none" stroke="#fff" strokeWidth={10} />
                <rect x={width * 0.08} y={height * 0.12} width={width * 0.84} height={height * 0.76} fill="none" stroke="#fff" strokeWidth={6} />
              </svg>
            </LineBoil>
          </RGBSplit>
        </PunchIn>
      </CameraShake>
      <div style={{position: 'absolute', left: 70, bottom: 520, fontFamily: FONTS.condensed, fontSize: 150, lineHeight: 0.92, color: '#fff', textTransform: 'uppercase', mixBlendMode: textBlend, maxWidth: width - 220}}>
        {tagline}
      </div>
      <div style={{position: 'absolute', left: 70, top: 280, fontFamily: FONTS.mono, fontSize: 34, color: accent, background: '#000', padding: '6px 14px'}}>
        {tag}
      </div>
      <FlashCut frames={flashes} duration={2} color="#ffffff" />
    </AbsoluteFill>
  );
};

export const KatanaAd: React.FC<KatanaProps> = ({brandName, words, bpm, accent, cta, url, tagline, tag, clipSrc, textBlend}) => {
  const {fps} = useVideoConfig();
  const T = 8; // transición
  const slamFrames = Math.max(30, beatFrame(words.length, bpm, fps));
  const endFrames = 120;
  const footage = Math.max(60, KATANA_TOTAL + 2 * T - slamFrames - endFrames);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={slamFrames}>
          <BigWordSlam
            words={words}
            bpm={bpm}
            colors={[['#000000', '#ffffff'], [accent, '#000000'], ['#ffffff', '#000000']]}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={flashBurn({color: '#ffffff'})} timing={linearTiming({durationInFrames: T})} />
        <TransitionSeries.Sequence durationInFrames={footage}>
          <FootageScene bpm={bpm} accent={accent} tagline={tagline} tag={tag} clipSrc={clipSrc} textBlend={textBlend} duration={footage} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={flashBurn({color: accent})} timing={linearTiming({durationInFrames: T})} />
        <TransitionSeries.Sequence durationInFrames={endFrames}>
          <EndCard brandName={brandName} cta={cta} url={url} accent={accent} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <Vignette strength={0.45} />
      <Grain opacity={ENERGY.Katana.grainOpacity} />
    </AbsoluteFill>
  );
};
