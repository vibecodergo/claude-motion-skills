/**
 * KFinish — Katana finish chain in the documented order: grade -> halation -> vignette -> dust -> grain -> border.
 * (Softness / chroma fringe are separate: wrap with <RGBSplit v={1.5}> if wanted.) Each stage is OFF unless a prop is given:
 * "No grain/vignette/accent by default on clean looks — only as an authored decision."
 *
 * flashFrames: frames of flashes/strobes; for 3 frames after each, halation and leak-like lift are suppressed (guard: flash + halation never stack).
 * Props: flashFrames, grade (GRADE_PRESETS name), halation (true | HalationProps), vignette (true | props), grain (true | props),
 *        dust (true | props), border (true | props), rgbsplit (px, e.g. 1.5).
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Grade} from '../looks/KLook';
import {Border, Dust, Grain, Vignette} from './overlays';
import {Halation, RGBSplit} from './wrappers';

type Opt<P> = boolean | P;
const props = <P,>(o: Opt<P> | undefined): P => (typeof o === 'object' ? o : ({} as P));

export const KFinish: React.FC<{
  grade?: string;
  halation?: Opt<React.ComponentProps<typeof Halation>>;
  vignette?: Opt<React.ComponentProps<typeof Vignette>>;
  grain?: Opt<React.ComponentProps<typeof Grain>>;
  dust?: Opt<React.ComponentProps<typeof Dust>>;
  border?: Opt<React.ComponentProps<typeof Border>>;
  rgbsplit?: number;
  flashFrames?: number[];
  children?: React.ReactNode;
}> = ({grade, halation, vignette, grain, dust, border, rgbsplit, flashFrames = [], children}) => {
  const frame = useCurrentFrame();
  const nearFlash = flashFrames.some((f) => frame >= f - 1 && frame <= f + 3);
  let c: React.ReactNode = children;
  if (grade) c = <Grade preset={grade}>{c}</Grade>;
  if (halation && !nearFlash) c = <Halation {...props(halation)}>{c}</Halation>;
  if (rgbsplit) c = <RGBSplit v={rgbsplit}>{c}</RGBSplit>;
  return (
    <AbsoluteFill>
      {c}
      {vignette ? <Vignette {...props(vignette)} /> : null}
      {dust ? <Dust {...props(dust)} /> : null}
      {grain ? <Grain {...props(grain)} /> : null}
      {border ? <Border {...props(border)} /> : null}
    </AbsoluteFill>
  );
};
