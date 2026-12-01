/**
 * Looks — whole-plate grades built from SVG filters / CSS filters (never face-specific).
 *
 * Katana source: compositing.md §6.2 LOOKS (xerox, xerox.key, duotone, neg, levels, threshold, grade, bw, presets).
 * Everything is a function of the current frame (grain boils via feTurbulence seed = f(frame)).
 *
 * Components (each wraps `children`, fills the frame):
 *  <Xerox black=.13 white=.80 grit=.42 hard=.62 ink=[10,10,10] paper=[255,255,255] invert=false grainEvery=1 seed=0 cell=1 key={KeySpec}/>
 *      KeySpec = {hue:[h0,h1] deg (default [300,345]), soft:15, sat:.25, val:.16, dark:[10,38,0], light:[196,255,52], amt:1}
 *      hue key is APPROXIMATE: two half-plane tests in the (R-.5G-.5B, .866(G-B)) chroma plane + sat/val gates.
 *  <Duotone paper="#ffcc00" ink=[8,12,4] grit=.5 hard=.9/>   <Negative .../> (xerox, inverted)
 *  <Levels black=.06 white=.94 hard=.85/>  <Threshold at=.5 grit=0/>  <BW contrast=1.22 brightness=1.04/>
 *  <Grade preset="kawaii" | filter="css" layers=[{op,color,alpha}]/>
 *  <KLook look="xerox"|"x"|"xl"|"duo"|"neg"|"kawaii"|"bw"|"clean"|<grade preset>|{type:..., ...}/>   (dispatcher)
 * GRADE_PRESETS: clean, kawaii, cold-steel, sodium, bleach-bypass, sepia, vivid, noir.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useFilterId} from '../../lib/useFilterId';
import {clamp, toRgb, type ColorIn} from '../util';

const C = 'sRGB' as const;
const LUM = '0.299 0.587 0.114 0 0';
const LUM_MATRIX = `${LUM} ${LUM} ${LUM} 0 0 0 1 0`;

export type KeySpec = {
  hue?: [number, number];
  soft?: number;
  sat?: number;
  val?: number;
  dark?: ColorIn;
  light?: ColorIn;
  amt?: number;
};

export type XeroxProps = {
  black?: number;
  white?: number;
  grit?: number;
  hard?: number;
  ink?: ColorIn;
  paper?: ColorIn;
  invert?: boolean;
  grainEvery?: number;
  /** 'photo' (default, Katana values) | 'graphic' (grit ~.12, coarse 2.5 px grain so flat fields stay solid) */
  source?: 'photo' | 'graphic';
  seed?: number;
  /** noise grain size multiplier (1 = ~1px) */
  cell?: number;
  /** accent key (true = default pink hue key). NB: not named `key` (reserved by React). */
  keyed?: KeySpec | boolean;
  children?: React.ReactNode;
};

const rad = (d: number) => (d * Math.PI) / 180;

/** Alpha-only half-plane matrix rows (premult-safe): out alpha = slope*(c·rgb) + off, RGB = 0. */
const alphaMatrix = (cr: number, cg: number, cb: number, off: number) =>
  `0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${cr.toFixed(4)} ${cg.toFixed(4)} ${cb.toFixed(4)} 0 ${off.toFixed(4)}`;

export const Xerox: React.FC<XeroxProps> = ({
  black = 0.13,
  white = 0.8,
  grit: gritIn,
  hard = 0.62,
  ink = [10, 10, 10],
  paper = [255, 255, 255],
  invert = false,
  grainEvery = 1,
  source = 'photo',
  seed = 0,
  cell: cellIn,
  keyed,
  children,
}) => {
  const frame = useCurrentFrame();
  const id = useFilterId('xerox');
  const grit = gritIn ?? (source === 'graphic' ? 0.12 : 0.42);
  const cell = cellIn ?? (source === 'graphic' ? 2.5 : 1);
  let inkC = toRgb(ink);
  let paperC = toRgb(paper);
  if (invert) [inkC, paperC] = [paperC, inkC];
  const slope = 1 / Math.max(0.01, white - black);
  const icpt = -black * slope;
  const noiseSeed = Math.floor(frame / Math.max(1, grainEvery)) + seed * 131 + 1;
  const kk: KeySpec | null = keyed ? (keyed === true ? {} : keyed) : null;

  // hue wedge
  let keyNodes: React.ReactNode = null;
  let merge: React.ReactNode = null;
  if (kk) {
    const [h0r, h1r] = kk.hue ?? [300, 345];
    const h0 = h0r;
    const h1 = h1r < h0r ? h1r + 360 : h1r;
    const hm = (h0 + h1) / 2;
    const soft = kk.soft ?? 15;
    const s = 1 / (0.5 * Math.sin(rad(Math.max(2, soft))));
    const sat = kk.sat ?? 0.25;
    const val = kk.val ?? 0.16;
    // a = R-.5G-.5B ; b = .866(G-B)
    const a = [1, -0.5, -0.5];
    const b = [0, 0.866, -0.866];
    const comb = (ca: number, cb: number) => a.map((v, i) => v * ca + b[i] * cb);
    const half1 = comb(-Math.sin(rad(h0)), Math.cos(rad(h0))).map((v) => v * s); // theta > h0
    const half2 = comb(Math.sin(rad(h1)), -Math.cos(rad(h1))).map((v) => v * s); // theta < h1
    const satV = comb(Math.cos(rad(hm)), Math.sin(rad(hm))).map((v) => v * 8);
    const dark = toRgb(kk.dark ?? [10, 38, 0]);
    const light = toRgb(kk.light ?? [196, 255, 52]);
    keyNodes = (
      <>
        <feColorMatrix in="SourceGraphic" type="matrix" values={alphaMatrix(half1[0], half1[1], half1[2], 0.0)} result="k1" />
        <feColorMatrix in="SourceGraphic" type="matrix" values={alphaMatrix(half2[0], half2[1], half2[2], 0.0)} result="k2" />
        <feColorMatrix in="SourceGraphic" type="matrix" values={alphaMatrix(satV[0], satV[1], satV[2], -sat * 4)} result="k3" />
        <feColorMatrix in="SourceGraphic" type="matrix" values={alphaMatrix(0.299 * 14, 0.587 * 14, 0.114 * 14, -val * 14)} result="k4" />
        <feComposite in="k1" in2="k2" operator="in" result="k12" />
        <feComposite in="k12" in2="k3" operator="in" result="k123" />
        <feComposite in="k123" in2="k4" operator="in" result="kmask" />
        <feComponentTransfer in="mixed" result="ramp">
          <feFuncR type="linear" slope={(light[0] - dark[0]) / 255} intercept={dark[0] / 255} />
          <feFuncG type="linear" slope={(light[1] - dark[1]) / 255} intercept={dark[1] / 255} />
          <feFuncB type="linear" slope={(light[2] - dark[2]) / 255} intercept={dark[2] / 255} />
        </feComponentTransfer>
        <feComposite in="ramp" in2="kmask" operator="in" result="accent" />
      </>
    );
    merge = (
      <feMerge>
        <feMergeNode in="base" />
        <feMergeNode in="accent" />
      </feMerge>
    );
  }
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters={C}>
          <feColorMatrix in="SourceGraphic" type="matrix" values={LUM_MATRIX} result="lum" />
          <feTurbulence type="fractalNoise" baseFrequency={0.85 / Math.max(0.5, cell)} numOctaves={1} seed={noiseSeed} result="n0" />
          <feColorMatrix in="n0" type="matrix" values="2.6 0 0 0 -0.8  2.6 0 0 0 -0.8  2.6 0 0 0 -0.8  0 0 0 0 1" result="n" />
          <feComposite in="lum" in2="n" operator="arithmetic" k1="0" k2="1" k3={grit * 0.9} k4={-grit * 0.45} result="ln" />
          <feComponentTransfer in="ln" result="lv">
            <feFuncR type="linear" slope={slope} intercept={icpt} />
            <feFuncG type="linear" slope={slope} intercept={icpt} />
            <feFuncB type="linear" slope={slope} intercept={icpt} />
          </feComponentTransfer>
          <feComponentTransfer in="lv" result="th">
            <feFuncR type="discrete" tableValues="0 1" />
            <feFuncG type="discrete" tableValues="0 1" />
            <feFuncB type="discrete" tableValues="0 1" />
          </feComponentTransfer>
          <feComposite in="lv" in2="th" operator="arithmetic" k1="0" k2={1 - hard} k3={hard} k4="0" result="mixed" />
          <feComponentTransfer in="mixed" result="base">
            <feFuncR type="linear" slope={(paperC[0] - inkC[0]) / 255} intercept={inkC[0] / 255} />
            <feFuncG type="linear" slope={(paperC[1] - inkC[1]) / 255} intercept={inkC[1] / 255} />
            <feFuncB type="linear" slope={(paperC[2] - inkC[2]) / 255} intercept={inkC[2] / 255} />
          </feComponentTransfer>
          {keyNodes}
          {merge}
        </filter>
      </svg>
      <AbsoluteFill style={{filter: `url(#${id})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Duotone: two-colour threshold. Katana defaults: paper=accent, ink [8,12,4], grit .5. */
export const Duotone: React.FC<XeroxProps & {accent?: ColorIn}> = ({accent, paper, ink = [8, 12, 4], grit, hard = 0.9, black = 0.1, white = 0.85, ...rest}) => (
  <Xerox ink={ink} paper={paper ?? accent ?? '#ff3d8b'} grit={grit ?? (rest.source === 'graphic' ? 0.15 : 0.5)} hard={hard} black={black} white={white} {...rest} />
);

/** Negative: inverted xerox. */
export const Negative: React.FC<XeroxProps> = (p) => <Xerox {...p} invert />;

/** Pure threshold at level `at` (default .5), optional grit. */
export const Threshold: React.FC<XeroxProps & {at?: number}> = ({at = 0.5, grit = 0, ...rest}) => (
  <Xerox black={at - 0.5} white={at + 0.5} grit={grit} hard={1} {...rest} />
);

/** Per-channel S-curve levels (colour preserved). Katana: `levels` black/white/hard .85. */
export const Levels: React.FC<{black?: number; white?: number; hard?: number; children?: React.ReactNode}> = ({
  black = 0.06,
  white = 0.94,
  hard = 0.85,
  children,
}) => {
  const id = useFilterId('levels');
  const N = 33;
  const table = Array.from({length: N}, (_, i) => {
    const v = i / (N - 1);
    const l = clamp((v - black) / Math.max(0.01, white - black));
    const sc = l * l * (3 - 2 * l);
    return (l + (sc - l) * hard).toFixed(4);
  }).join(' ');
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters={C}>
          <feComponentTransfer>
            <feFuncR type="table" tableValues={table} />
            <feFuncG type="table" tableValues={table} />
            <feFuncB type="table" tableValues={table} />
          </feComponentTransfer>
        </filter>
      </svg>
      <AbsoluteFill style={{filter: `url(#${id})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** B&W: grayscale + contrast 1.22 + brightness 1.04. */
export const BW: React.FC<{contrast?: number; brightness?: number; children?: React.ReactNode}> = ({contrast = 1.22, brightness = 1.04, children}) => (
  <AbsoluteFill style={{filter: `grayscale(1) contrast(${contrast}) brightness(${brightness})`}}>{children}</AbsoluteFill>
);

export type GradeWash = {op: React.CSSProperties['mixBlendMode']; color: string; alpha: number};
export type GradeSpec = {filter?: string; layers?: GradeWash[]};

export const GRADE_PRESETS: Record<string, GradeSpec> = {
  clean: {},
  kawaii: {
    filter: 'brightness(1.08) contrast(1.02) saturate(1.12)',
    layers: [
      {op: 'soft-light', color: 'rgb(255,160,210)', alpha: 0.24},
      {op: 'screen', color: 'rgb(255,240,248)', alpha: 0.03},
    ],
  },
  'cold-steel': {
    filter: 'contrast(1.14) saturate(0.7) brightness(0.98) hue-rotate(-6deg)',
    layers: [
      {op: 'soft-light', color: 'rgb(90,140,200)', alpha: 0.4},
      {op: 'multiply', color: 'rgb(170,195,225)', alpha: 0.18},
    ],
  },
  sodium: {
    filter: 'sepia(0.35) saturate(1.4) contrast(1.12) brightness(0.98)',
    layers: [
      {op: 'soft-light', color: 'rgb(255,140,20)', alpha: 0.42},
      {op: 'multiply', color: 'rgb(255,196,110)', alpha: 0.14},
    ],
  },
  'bleach-bypass': {
    filter: 'contrast(1.4) saturate(0.4) brightness(1.02)',
    layers: [{op: 'soft-light', color: 'rgb(220,225,230)', alpha: 0.25}],
  },
  sepia: {
    filter: 'sepia(0.9) contrast(1.06) brightness(1.02)',
    layers: [{op: 'multiply', color: 'rgb(255,228,185)', alpha: 0.22}],
  },
  vivid: {filter: 'saturate(1.55) contrast(1.14) brightness(1.04)', layers: [{op: 'soft-light', color: 'rgb(255,120,60)', alpha: 0.08}]},
  noir: {filter: 'grayscale(1) contrast(1.4) brightness(0.92)', layers: [{op: 'multiply', color: 'rgb(200,200,205)', alpha: 0.12}]},
};

/** Grade: CSS filter string + soft-light/screen/multiply washes. `preset` picks from GRADE_PRESETS. */
export const Grade: React.FC<{preset?: string; filter?: string; layers?: GradeWash[]; children?: React.ReactNode}> = ({
  preset = 'clean',
  filter,
  layers,
  children,
}) => {
  const base = GRADE_PRESETS[preset] ?? {};
  const f = filter ?? base.filter;
  const ls = layers ?? base.layers ?? [];
  return (
    <AbsoluteFill style={{isolation: 'isolate'}}>
      <AbsoluteFill style={{filter: f}}>{children}</AbsoluteFill>
      {ls.map((l, i) => (
        <AbsoluteFill
          key={i}
          style={{background: l.color, opacity: l.alpha, mixBlendMode: l.op, pointerEvents: 'none'}}
        />
      ))}
    </AbsoluteFill>
  );
};

export type LookSpec =
  | string
  | ({type: 'xerox'} & XeroxProps)
  | ({type: 'duotone'} & XeroxProps & {accent?: ColorIn})
  | ({type: 'neg'} & XeroxProps)
  | ({type: 'threshold'} & XeroxProps & {at?: number})
  | {type: 'levels'; black?: number; white?: number; hard?: number}
  | {type: 'bw'; contrast?: number; brightness?: number}
  | ({type: 'grade'} & GradeSpec & {preset?: string});

/** Dispatcher: string presets (clean, x, xl, duo, neg, bw, any grade preset) or an object with `type`. */
export const KLook: React.FC<{look?: LookSpec; accent?: ColorIn; source?: 'photo' | 'graphic'; children?: React.ReactNode}> = ({look = 'clean', accent = '#ff3d8b', source = 'photo', children}) => {
  if (typeof look === 'string') {
    switch (look) {
      case 'clean':
        return <AbsoluteFill>{children}</AbsoluteFill>;
      case 'x':
        return <Xerox source={source} keyed={{light: accent}}>{children}</Xerox>;
      case 'xerox':
        return <Xerox source={source}>{children}</Xerox>;
      case 'xl':
        return (
          <Xerox source={source} black={0} white={0.5}>
            {children}
          </Xerox>
        );
      case 'duo':
        return <Duotone source={source} accent={accent}>{children}</Duotone>;
      case 'neg':
        return <Negative source={source}>{children}</Negative>;
      case 'bw':
        return <BW>{children}</BW>;
      default:
        return <Grade preset={look}>{children}</Grade>;
    }
  }
  const {type, ...rest} = look as {type: string} & Record<string, never>;
  switch (type) {
    case 'xerox':
      return <Xerox source={source} {...rest}>{children}</Xerox>;
    case 'duotone':
      return <Duotone source={source} {...rest}>{children}</Duotone>;
    case 'neg':
      return <Negative source={source} {...rest}>{children}</Negative>;
    case 'threshold':
      return <Threshold source={source} {...rest}>{children}</Threshold>;
    case 'levels':
      return <Levels {...rest}>{children}</Levels>;
    case 'bw':
      return <BW {...rest}>{children}</BW>;
    default:
      return <Grade {...rest}>{children}</Grade>;
  }
};
