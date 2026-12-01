/**
 * Lab compositions used for visual verification (3x3 contact sheets). Frame selects the page (every 10/30 frames).
 */
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {FONTS} from '../../fonts';
import {KLook, GRADE_PRESETS, type LookSpec} from '../looks';
import {Border, Dust, Glint, Glow, Grain, Halation, Invert, Leak, Letterbox, Outline, RGBSplit, Vignette, Doodles} from '../layers';
import {KTransition, type TKind} from '../transitions';
import {Graffiti, KText, Stickers, STICKER_KINDS} from '../text';
import {DemoPlate, DemoSubject} from './Plate';

const CW = 360;
const CH = 640;

const Cell: React.FC<{i: number; label: string; children: React.ReactNode}> = ({i, label, children}) => (
  <div style={{position: 'absolute', left: (i % 3) * CW, top: Math.floor(i / 3) * CH, width: CW, height: CH, overflow: 'hidden', background: '#222'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'scale(0.3333)', transformOrigin: '0 0'}}>{children}</div>
    <div style={{position: 'absolute', left: 6, top: 6, padding: '2px 6px', background: 'rgba(0,0,0,.75)', color: '#fff', font: `700 15px ${FONTS.mono}`}}>{label}</div>
  </div>
);

/** Render children at a fixed local frame n. */
export const AtFrame: React.FC<{n: number; children: React.ReactNode}> = ({n, children}) => {
  const f = useCurrentFrame();
  return (
    <Sequence from={f - n} layout="none">
      {children}
    </Sequence>
  );
};

const Scene: React.FC<{seed?: number}> = ({seed = 2}) => (
  <AbsoluteFill>
    <DemoPlate seed={seed} pal={seed} />
    <Outline>
      <DemoSubject seed={seed} />
    </Outline>
  </AbsoluteFill>
);

const LOOK_PAGES: [string, LookSpec][][] = [
  [
    ['xerox', {type: 'xerox'}],
    ['xerox+key pink', {type: 'xerox', keyed: {hue: [300, 345], light: '#ff3d8b'}}],
    ['duotone', {type: 'duotone', accent: '#ffe14a'}],
    ['neg', {type: 'neg'}],
    ['threshold', {type: 'threshold', at: 0.5}],
    ['levels', {type: 'levels'}],
    ['bw', 'bw'],
    ['clean', 'clean'],
    ['xl', 'xl'],
  ],
  Object.keys(GRADE_PRESETS)
    .filter((k) => k !== 'clean')
    .concat(['x', 'duo'])
    .map((k) => [k, k] as [string, LookSpec]),
];

export const LooksLab: React.FC = () => {
  const f = useCurrentFrame();
  const page = LOOK_PAGES[Math.min(LOOK_PAGES.length - 1, Math.floor(f / 10))];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {page.map(([label, look], i) => (
        <Cell key={label} i={i} label={label}>
          <KLook look={look} accent="#ff3d8b" source="graphic">
            <Scene />
          </KLook>
        </Cell>
      ))}
    </AbsoluteFill>
  );
};

export const LayersLab: React.FC = () => {
  const f = useCurrentFrame();
  const page = Math.floor(f / 30);
  const cells: [string, React.ReactNode][] =
    page === 0
      ? [
          ['outline r14', <Scene />],
          ['glow v.6', <Glow v={0.6} blur={12}><Scene /></Glow>],
          ['rgbsplit 14', <RGBSplit v={14}><Scene /></RGBSplit>],
          ['halation', <Halation><Scene seed={1} /></Halation>],
          ['invert', <Invert><Scene /></Invert>],
          ['vignette .6', <><Scene /><Vignette v={0.6} /></>],
          ['leak', <><Scene /><Leak amt={0.8} /></>],
          ['grain .6', <><Scene /><Grain amt={0.6} /></>],
          ['dust + border', <><Scene /><Dust n={40} /><Border /></>],
        ]
      : [
          ['glint', <><Scene /><AtFrame n={4}><Glint from={[0.15, 0.4]} to={[0.6, 0.4]} /></AtFrame></>],
          ['doodles d3', <><Scene /><Doodles density={3} seed={4} avoid={[[0.2, 0.26, 0.8, 0.9]]} /></>],
          ['stickers', <><Scene /><AtFrame n={10}><Stickers n={8} starts={[0, 1, 2, 3, 4, 5, 6, 7]} life={40} kinds={STICKER_KINDS} seed={5} /></AtFrame></>],
          ['graffiti', <><Scene /><AtFrame n={30}><Graffiti text={'NO LIMITS'} region="center" mode="slam" /></AtFrame></>],
          ['letterbox+text pop', <><Scene /><Letterbox v={0.12} /><AtFrame n={10}><KText text="HELLO" anim="pop" /></AtFrame></>],
          ['scramble@5', <><Scene /><AtFrame n={5}><KText text="SCRAMBLE" anim="scramble" /></AtFrame></>],
          ['type@6', <><Scene /><AtFrame n={6}><KText text="TYPEWRITER" anim="type" /></AtFrame></>],
          ['stack', <><Scene /><AtFrame n={12}><KText text={'ONE\nTWO\nTHREE'} anim="stack" size={150} /></AtFrame></>],
          ['text glow', <><Scene /><AtFrame n={12}><KText text="GLOW" anim="none" shadow="glow" size={220} /></AtFrame></>],
        ];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {cells.map(([label, node], i) => (
        <Cell key={label} i={i} label={label}>
          {node}
        </Cell>
      ))}
    </AbsoluteFill>
  );
};

const KINDS: TKind[] = ['flashlight', 'glitch', 'mosaic', 'magenta', 'blurIn', 'blurOut', 'white', 'flash', 'dip', 'inkWipe', 'whip', 'zoomThrough'];

export const TransLab: React.FC = () => {
  const f = useCurrentFrame();
  const page = Math.floor(f / 10);
  const kinds = KINDS.slice(page * 9, page * 9 + 9);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {kinds.map((k, i) => (
        <Cell key={k} i={i} label={k}>
          <AtFrame n={k === 'inkWipe' ? 17 : k === 'blurIn' ? 20 : 19}>
            <KTransition kind={k} at={20}>
              <Scene />
            </KTransition>
          </AtFrame>
        </Cell>
      ))}
    </AbsoluteFill>
  );
};
