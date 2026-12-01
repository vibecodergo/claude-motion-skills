/**
 * StyleGallery — 1920x1080. Catálogo: cada efecto/estilo ~2 s con su nombre. Útil para elegir estilos.
 */
import React from 'react';
import {AbsoluteFill, Series, useCurrentFrame, useVideoConfig} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {flashBurn, whipPan} from '../lib/transitions';
import * as FX from '../styles/effects';
import * as TY from '../styles/type';
import * as GR from '../styles/graphic';
import * as UI from '../styles/ui';
import {Clip} from '../styles/footage/Clip';
import {PlaceholderFootage} from '../styles/footage/Placeholder';
import {SafeZoneOverlay} from '../styles/safeZones';
import {FONTS} from '../fonts';

const P = () => <PlaceholderFootage label="DEMO" />;
const Dark: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = '#111'}) => <AbsoluteFill style={{background: bg}}>{children}</AbsoluteFill>;

type Item = {name: string; cat: string; el: React.ReactNode};

const Scene: React.FC<{c: string; bg: string; label: string}> = ({c, bg, label}) => (
  <AbsoluteFill style={{background: bg, alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.condensed, fontSize: 300, color: c}}>{label}</AbsoluteFill>
);

const items: Item[] = [
  {name: 'Grain', cat: 'effects', el: <><P /><FX.Grain opacity={0.5} /></>},
  {name: 'CameraShake', cat: 'effects', el: <FX.CameraShake bursts={[5, 30]} intensity={26}><P /></FX.CameraShake>},
  {name: 'PunchIn', cat: 'effects', el: <FX.PunchIn frames={[5, 25, 45]} scale={1.2}><P /></FX.PunchIn>},
  {name: 'FlashCut', cat: 'effects', el: <><P /><FX.FlashCut frames={[8, 28, 48]} duration={3} /></>},
  {name: 'RGBSplit', cat: 'effects', el: <FX.RGBSplit frames={[5, 25, 45]} duration={8} offset={30} vertical={6}><P /></FX.RGBSplit>},
  {name: 'LineBoil', cat: 'effects', el: <Dark bg="#F4F1EA"><FX.LineBoil scale={14}><svg width={1920} height={1080}><circle cx={960} cy={540} r={300} fill="none" stroke="#111" strokeWidth={12} /><rect x={560} y={240} width={800} height={600} fill="none" stroke="#E63B2E" strokeWidth={10} /></svg></FX.LineBoil></Dark>},
  {name: 'ZineThreshold', cat: 'effects', el: <FX.ZineThreshold dark="#000" light="#C6FF00"><P /></FX.ZineThreshold>},
  {name: 'Halftone', cat: 'effects', el: <><P /><FX.Halftone size={22} dot={8} color="#000" fade="radial" opacity={0.8} /></>},
  {name: 'Vignette', cat: 'effects', el: <><P /><FX.Vignette strength={0.9} inner={25} /></>},
  {name: 'StepPrint', cat: 'effects', el: <FX.StepPrint hold={6} trails={2}><P /></FX.StepPrint>},
  {name: 'SpeedRamp', cat: 'effects', el: <FX.SpeedRamp slowStart={15} slowEnd={40} slowRate={0.15}><P /></FX.SpeedRamp>},
  {name: 'WhipBlur', cat: 'effects', el: <FX.WhipBlur at={[10, 30, 50]} amount={60}><P /></FX.WhipBlur>},
  {name: 'SwissGridSlide', cat: 'type', el: <Dark bg="#F4F1EA"><TY.SwissGridSlide words={['Grid', 'Type', 'Slide']} fontSize={280} color="#111" /></Dark>},
  {name: 'BigWordSlam', cat: 'type', el: <TY.BigWordSlam words={['SLAM', 'THE', 'WORD', 'NOW']} bpm={120} beatsPerWord={0.5} colors={[['#000', '#fff'], ['#C6FF00', '#000']]} />},
  {name: 'WordByWord', cat: 'type', el: <TY.WordByWord words={['One', 'word', 'at a', 'time']} wordsPerCut={1} framesPerCut={14} />},
  {name: 'Typewriter', cat: 'type', el: <Dark><div style={{padding: 160}}><TY.Typewriter text={'> npx remotion render\n> rendering 100%_'} color="#C6FF00" fontSize={72} /></div></Dark>},
  {name: 'MaskReveal', cat: 'type', el: <Dark bg="#F4F1EA"><div style={{padding: 160}}><TY.MaskReveal lines={['Revealed', 'by a mask.']} fontSize={220} color="#111" accent="#FF3B1F" /></div></Dark>},
  {name: 'TrackingClose', cat: 'type', el: <Dark bg="#F2E8D5"><TY.TrackingClose text="Lumen" subtitle="Atelier - Est. 1974" color="#111" fontSize={200} /></Dark>},
  {name: 'CounterNumber', cat: 'type', el: <Dark bg="#0B1E3F"><AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}><TY.CounterNumber to={12480} prefix="$" fontSize={380} color="#2EE6A6" duration={50} /></AbsoluteFill></Dark>},
  {name: 'PaperCut', cat: 'graphic', el: <Dark bg="#F2E8D5"><GR.PaperCut shapes={[{kind: 'circle', x: 0.4, y: 0.5, size: 0.8, color: '#E63B2E'}, {kind: 'tri', x: 0.65, y: 0.6, size: 0.5, color: '#111', delay: 8}]} /></Dark>},
  {name: 'BauhausBuild', cat: 'graphic', el: <Dark bg="#F2E8D5"><GR.BauhausBuild /></Dark>},
  {name: 'MemphisPop', cat: 'graphic', el: <Dark bg="#FFF3D6"><GR.MemphisPop /></Dark>},
  {name: 'RisoLayers', cat: 'graphic', el: <GR.RisoLayers />},
  {name: 'SwissIcons', cat: 'graphic', el: <Dark bg="#F4F1EA"><GR.SwissIcons size={260} strokeWidth={1.4} /></Dark>},
  {name: 'SaaSCards', cat: 'ui', el: <Dark bg="#0B1E3F"><UI.SaaSCards cards={[{title: 'MRR', value: '$48k', sub: '+12%'}, {title: 'Users', value: '9,204', sub: 'active'}]} clickAt={35} width={700} /></Dark>},
  {name: 'DeviceFrame', cat: 'ui', el: <Dark bg="#0B1E3F"><AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}><UI.DeviceFrame width={400} rotate={-5}><P /></UI.DeviceFrame></AbsoluteFill></Dark>},
  {name: 'DataBars', cat: 'ui', el: <Dark bg="#0B1E3F"><AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}><UI.DataBars data={[{label: 'Q1', value: 32}, {label: 'Q2', value: 51}, {label: 'Q3', value: 78}, {label: 'Q4', value: 95}]} width={1000} height={560} suffix="%" /></AbsoluteFill></Dark>},
  {name: 'EndCard', cat: 'ui', el: <UI.EndCard brandName="Brand" cta="Try it free" url="brand.com" />},
  {name: 'Clip (placeholder + zine + speed ramp)', cat: 'footage', el: <Clip speedRamp={{slowStart: 15, slowEnd: 40, slowRate: 0.2}} zine={{light: '#FF3B1F'}} grain={0.2} />},
  {name: 'SafeZoneOverlay (16:9)', cat: 'safe zones', el: <><P /><SafeZoneOverlay /></>},
  {
    name: 'flashBurn transition',
    cat: 'transitions',
    el: (
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={40}><Scene c="#fff" bg="#111" label="A" /></TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={flashBurn()} timing={linearTiming({durationInFrames: 20})} />
        <TransitionSeries.Sequence durationInFrames={40}><Scene c="#111" bg="#C6FF00" label="B" /></TransitionSeries.Sequence>
      </TransitionSeries>
    ),
  },
  {
    name: 'whipPan transition',
    cat: 'transitions',
    el: (
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={40}><Scene c="#fff" bg="#111" label="A" /></TransitionSeries.Sequence>
        <TransitionSeries.Transition presentation={whipPan({direction: 'left'})} timing={linearTiming({durationInFrames: 20})} />
        <TransitionSeries.Sequence durationInFrames={40}><Scene c="#111" bg="#C6FF00" label="B" /></TransitionSeries.Sequence>
      </TransitionSeries>
    ),
  },
];

export const GALLERY_ITEM_FRAMES = 60;
export const GALLERY_TOTAL = items.length * GALLERY_ITEM_FRAMES;

const Label: React.FC<{name: string; cat: string; i: number}> = ({name, cat, i}) => (
  <div style={{position: 'absolute', left: 40, top: 36, display: 'flex', gap: 16, alignItems: 'center', fontFamily: FONTS.mono, fontSize: 34, background: '#000', color: '#fff', padding: '10px 20px', border: '2px solid #C6FF00', zIndex: 999}}>
    <span style={{color: '#C6FF00'}}>{String(i + 1).padStart(2, '0')}/{items.length}</span>
    <b>{name}</b>
    <span style={{opacity: 0.6}}>{cat}</span>
  </div>
);

export const StyleGallery: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Series>
      {items.map((it, i) => (
        <Series.Sequence key={it.name} durationInFrames={GALLERY_ITEM_FRAMES}>
          <AbsoluteFill>{it.el}</AbsoluteFill>
          <Label name={it.name} cat={it.cat} i={i} />
        </Series.Sequence>
      ))}
    </Series>
  </AbsoluteFill>
);
