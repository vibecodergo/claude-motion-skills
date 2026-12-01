import React from 'react';
import {Composition} from 'remotion';
import {KatanaAd, katanaSchema, KATANA_TOTAL} from './compositions/KatanaAd';
import {SwissKinetic, swissSchema} from './compositions/SwissKinetic';
import {SaaSLaunch, saasSchema} from './compositions/SaaSLaunch';
import {PaperCutTitles, paperSchema} from './compositions/PaperCutTitles';
import {StyleGallery, GALLERY_TOTAL} from './compositions/StyleGallery';
import {filmCompositions} from './film/compositions';
import {katanaDemoComposition} from './katana/demo/KatanaFXDemo';
import {LayersLab, LooksLab, TransLab} from './katana/demo/Labs';
import {PremiumShowcase, premiumShowcaseComposition} from './premium/demo/PremiumShowcase';

export const RemotionRoot: React.FC = () => (
  <>
    {/* ── Film engine: one JSON FilmSpec → finished film. `Film` renders any spec ({spec} props; size/fps/duration from the spec) ── */}
    {filmCompositions.map((m) => (
      <Composition key={m.id} id={m.id} component={m.component as never} schema={m.schema} width={m.width} height={m.height} fps={m.fps} durationInFrames={m.durationInFrames} defaultProps={m.defaultProps as never} calculateMetadata={m.calculateMetadata as never} />
    ))}
    {/* ── Kit demos ── */}
    <Composition id={katanaDemoComposition.id} component={katanaDemoComposition.component} width={katanaDemoComposition.width} height={katanaDemoComposition.height} fps={katanaDemoComposition.fps} durationInFrames={katanaDemoComposition.durationInFrames} />
    <Composition id="KatanaLooksLab" component={LooksLab} width={1080} height={1920} fps={30} durationInFrames={30} />
    <Composition id="KatanaLayersLab" component={LayersLab} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="KatanaTransLab" component={TransLab} width={1080} height={1920} fps={30} durationInFrames={30} />
    <Composition id={premiumShowcaseComposition.id} component={PremiumShowcase} width={premiumShowcaseComposition.width} height={premiumShowcaseComposition.height} fps={premiumShowcaseComposition.fps} durationInFrames={premiumShowcaseComposition.durationInFrames} />
    {/* ── Older demos ── */}
    <Composition
      id="KatanaAd"
      component={KatanaAd}
      schema={katanaSchema}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={KATANA_TOTAL}
      defaultProps={{
        brandName: 'Pulsar',
        words: ['STOP', 'SCROLLING', 'THIS', 'IS', 'THE', 'ONE', 'YOU', 'WANTED'],
        bpm: 120,
        accent: '#C6FF00',
        cta: 'Get it now',
        url: 'pulsar.example',
        tagline: 'Built different.',
        tag: 'NEW DROP // OUT NOW',
        clipSrc: '',
        textBlend: 'normal' as const,
      }}
    />
    <Composition
      id="SwissKinetic"
      component={SwissKinetic}
      schema={swissSchema}
      width={1080}
      height={1080}
      fps={30}
      durationInFrames={300}
      defaultProps={{
        words: ['Less', 'noise,', 'more', 'signal.'],
        statement: ['Form follows', 'the grid.'],
        metric: 98,
        metricSuffix: '%',
        metricLabel: 'clarity, measured.',
        brandName: 'Studio Raster',
        paper: '#F4F1EA',
        ink: '#111111',
        accent: '#FF3B1F',
      }}
    />
    <Composition
      id="SaaSLaunch"
      component={SaaSLaunch}
      schema={saasSchema}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={360}
      defaultProps={{
        brandName: 'Orbitly',
        headline: ['Work', 'finally', 'flows.'],
        cards: [
          {title: 'Revenue', value: '$48.2k', sub: '+12% this week'},
          {title: 'Active users', value: '9,204', sub: 'live now'},
          {title: 'Tasks done', value: '1,337', sub: 'on schedule'},
        ],
        bars: [
          {label: 'Jan', value: 32},
          {label: 'Feb', value: 48},
          {label: 'Mar', value: 61},
          {label: 'Apr', value: 87},
        ],
        chartTitle: ['Growth you', 'can see.'],
        cta: 'Start free',
        url: 'orbitly.example',
        navy: '#0B1E3F',
        cream: '#F3F1EC',
        mint: '#2EE6A6',
      }}
    />
    <Composition
      id="PaperCutTitles"
      component={PaperCutTitles}
      schema={paperSchema}
      width={1920}
      height={1080}
      fps={30}
      durationInFrames={240}
      defaultProps={{
        title: 'Paper City',
        subtitle: 'A city in paper',
        kicker: ['TITLE SEQUENCE', 'NO. 07'],
        red: '#E63B2E',
        cream: '#F2E8D5',
        black: '#111111',
      }}
    />
    <Composition id="StyleGallery" component={StyleGallery} width={1920} height={1080} fps={30} durationInFrames={GALLERY_TOTAL} />
  </>
);
