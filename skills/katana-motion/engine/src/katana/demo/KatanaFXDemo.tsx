/**
 * KatanaFXDemo — 12 s / 1080x1920 / 30 fps high-energy showcase of the whole kit.
 * Plates + a magenta-haired subject cut-out per shot; shot boundaries, flashes, shakes, punches, ladders and glitches
 * come from an EnergyPlan (Alta preset @ 128 bpm). Looks cycle: xerox+accent key, duotone, negative, grades.
 * Layers: outline, doodles (avoiding the subject + text boxes), stickers, glint, KText wordbeat/slam/scramble/stack/pop, Graffiti,
 * transitions on cuts (TransitionTrack), finish: halation -> vignette -> dust -> grain.
 * Props: bpm = 128, preset = 'Alta', seed = 7.  Export `katanaDemoComposition` to register it (not registered in Root.tsx).
 */
import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {KCamera} from '../camera';
import {KLook, type LookSpec} from '../looks';
import {Doodles, Glint, KFinish, Leak, Outline, RGBSplit, Strobe} from '../layers';
import {TransitionTrack, type CutEvent} from '../transitions';
import {Graffiti, KText, Stickers} from '../text';
import {generateEnergyPlan, planShots, planToCamera, type EnergyName} from '../energy';
import type {Rect} from '../util';
import {DemoPlate, DemoSubject} from './Plate';

export const DEMO_FPS = 30;
export const DEMO_DURATION = 360;

const SUBJECT_BOX: Rect = [0.2, 0.26, 0.8, 0.9];
const TEXT_BOXES: Rect[] = [
  [0.05, 0.08, 0.95, 0.27], // top title
  [0.05, 0.7, 0.95, 0.85], // wordbeat + stack
];

const LOOKS: LookSpec[] = [
  {type: 'xerox', keyed: {hue: [300, 345], light: '#ff3d8b'}},
  'kawaii',
  {type: 'duotone', accent: '#ffe14a'},
  'sodium',
  {type: 'neg'},
  'vivid',
  'cold-steel',
  {type: 'xerox', keyed: {hue: [300, 345], light: '#3df0ff'}, black: 0.1, white: 0.85},
  'bleach-bypass',
  'clean',
];

export type KatanaFXDemoProps = {bpm?: number; preset?: EnergyName; seed?: number};

const Shot: React.FC<{index: number; seed: number; look: LookSpec; accent: string}> = ({index, seed, look, accent}) => (
  <KLook look={look} accent={accent} source="graphic">
    <DemoPlate seed={seed + index} pal={index} />
    <Outline r={14} blur={3} dx={16} dy={6} color="#ffffff">
      <DemoSubject seed={index * 0.7} />
    </Outline>
  </KLook>
);

export const KatanaFXDemo: React.FC<KatanaFXDemoProps> = ({bpm = 128, preset = 'Alta', seed = 7}) => {
  const plan = useMemo(() => generateEnergyPlan({preset, bpm, durationInFrames: DEMO_DURATION, fps: DEMO_FPS, seed}), [preset, bpm, seed]);
  const shots = useMemo(() => planShots(plan), [plan]);
  const accents = ['#ff3d8b', '#ffe14a', '#3df0ff', '#7cff6b'];

  const events: CutEvent[] = useMemo(() => {
    const extra = ['mosaic', 'whip', 'zoomThrough', 'magenta', 'inkWipe', 'blurOut', 'white', 'dip'] as const;
    let ex = 0;
    const out: CutEvent[] = [];
    plan.cuts.forEach((c, i) => {
      if (plan.flashes.includes(c)) out.push({kind: i % 2 ? 'flash' : 'flashlight', at: c});
      else if (plan.glitches.includes(c)) out.push({kind: 'glitch', at: c, seed: i + 3});
      else if (i % 4 === 1) out.push({kind: extra[ex++ % extra.length], at: c, seed: i});
    });
    return out;
  }, [plan]);

  const stickerStarts = useMemo(() => plan.stickerBursts.flat(), [plan]);
  const beatWords = useMemo(() => plan.beats.slice(0, 5), [plan]);

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <KFinish flashFrames={[...plan.flashes, ...Array.from({length: 6}, (_, i) => 344 + i * 2)]} halation={{threshold: 0.8, radius: 22, strength: 0.28}} vignette={{v: 0.35, r0: 0.45, r1: 0.95}} dust={{n: 14}} grain={{amt: 0.32, cell: 2}}>
        <RGBSplit v={9} hits={plan.shakes} d={0.2}>
        <TransitionTrack events={events}>
          <AbsoluteFill>
            {shots.map((s) => {
              const cam = planToCamera(plan, s.from, s.to, {push: 0.04 + (s.index % 3) * 0.03});
              const density = 1 + (s.index % 3);
              return (
                <Sequence key={s.index} from={s.from} durationInFrames={s.to - s.from} layout="none">
                  <KCamera cam={cam} durationInFrames={s.to - s.from} overscan={1.04}>
                    <Shot index={s.index} seed={seed} look={LOOKS[s.index % LOOKS.length]} accent={accents[s.index % accents.length]} />
                    <Doodles density={density} seed={seed + s.index} avoid={[SUBJECT_BOX, ...TEXT_BOXES]} hits={[0]} />
                  </KCamera>
                </Sequence>
              );
            })}
            <Stickers starts={stickerStarts} n={stickerStarts.length} life={26} avoid={[SUBJECT_BOX, ...TEXT_BOXES]} hardAvoid={TEXT_BOXES.length} seed={seed} size={[190, 300]} maxArea={0.25} />
          </AbsoluteFill>
        </TransitionTrack>
        </RGBSplit>

        <Leak amt={0.35} x={0.9} y={0.15} seed={seed} />
        <Sequence from={120} durationInFrames={10} layout="none">
          <Glint from={[0.2, 0.42]} to={[0.62, 0.42]} d={0.28} />
        </Sequence>
        <Sequence from={185} durationInFrames={10} layout="none">
          <Glint from={[0.7, 0.3]} to={[0.3, 0.55]} d={0.28} color="#fff6c8" />
        </Sequence>

        {/* text */}
        <KText text={'NO LIMITS JUST CUTS FRAME PURE'} anim="wordbeat" t0={0} t1={95} beats={beatWords} pos={[0.5, 0.77]} size={150} stroke="#111" lw={14} fill="#fff" />
        <KText text="KATANA" anim="slam" t0={100} t1={190} pos={[0.5, 0.17]} size={230} fill="#ffe14a" stroke="#111" lw={16} />
        <KText text="FX KIT" anim="scramble" t0={190} t1={262} pos={[0.5, 0.17]} size={200} fill="#fff" stroke="#111" lw={14} shadow="glow" shadowColor="#ff3d8b" />
        <KText text={'HIGH\nENERGY'} anim="stack" t0={196} t1={262} pos={[0.5, 0.77]} size={170} fill="#fff" stroke="#111" lw={14} />
        <Graffiti text={'NO LIMITS'} mode="write" t0={268} t1={330} region="lower" cap={260} seed={3} />
        <KText text="KATANA" anim="pop" t0={322} t1={360} pos={[0.5, 0.17]} size={210} fill="#ff3d8b" stroke="#fff" lw={14} />
        <Sequence from={344} layout="none">
          <Strobe every={3} amt={0.7} d={0.3} />
        </Sequence>
      </KFinish>
    </AbsoluteFill>
  );
};

/** Metadata for the integrator (NOT registered in Root.tsx). */
export const katanaDemoComposition = {
  id: 'KatanaFXDemo',
  component: KatanaFXDemo,
  width: 1080,
  height: 1920,
  fps: DEMO_FPS,
  durationInFrames: DEMO_DURATION,
} as const;
