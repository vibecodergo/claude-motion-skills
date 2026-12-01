/**
 * packs/premiumPack.tsx — registers src/premium: transitions, overlays and text animations.
 * (Premium SCENES live in scenesPack.tsx.)
 */
import React from 'react';
import {liquidWipe, shapeMaskReveal, shatterTransition, slicedSlide, lightLeakPresentation} from '../../premium/transitions';
import {LightSweep, ChromaticAberration, Bloom} from '../../premium/light';
import {Particles, DustMotes, Sparks} from '../../premium/particles';
import {BurstLines, GridSystem, HUD} from '../../premium/shapes';
import {CharAnimator, Highlighter, KineticHeadline, charPresets, type PresetName} from '../../premium/type';
import {mix, useFilm, useScene} from '../context';
import {registerOverlay, registerTextAnim, registerTransition, type OverlayProps, type TextAnimProps} from '../adapters';

const useC = () => ({F: useFilm(), S: useScene()});

// ───────── overlays ─────────
const LightSweepO: React.FC<OverlayProps> = ({intensity, params}) => {
  const {S} = useC();
  const beats: number[] = params?.beats ?? [params?.beat ?? 1];
  return <>{beats.map((b, i) => <LightSweep key={i} start={S.beatAt(b)} duration={params?.duration ?? 12} angle={params?.angle ?? 20} intensity={0.85 * intensity} color={params?.color} />)}</>;
};
const hits = (S: ReturnType<typeof useScene>, params?: Record<string, any>) =>
  params?.beats ? (params.beats as number[]).map((b) => S.beatAt(b)) : params?.beat !== undefined ? [S.beatAt(params.beat)] : S.events.punches.length ? S.events.punches.filter((f) => f >= 0).slice(0, 8) : [S.beatAt(1)];
const ParticlesO: React.FC<OverlayProps> = ({intensity, params}) => {
  const {F, S} = useC();
  const k = F.u / 1080;
  const pal = params?.colors ?? [S.colors.fg, F.palette.accent, ...F.palette.extra];
  return (
    <Particles count={Math.round((params?.count ?? 70) * intensity)} bursts={params?.continuous ? undefined : hits(S, params)} x={F.width * (params?.x ?? 0.5)} y={F.height * (params?.y ?? 0.5)}
      speed={[200 * k, 900 * k]} gravity={900 * k} size={[5 * k, 14 * k]} colors={pal} shape={params?.shape ?? 'confetti'} seed={F.spec.meta.seed} />
  );
};
const DustMotesO: React.FC<OverlayProps> = ({intensity, params}) => {
  const {F} = useC();
  return <DustMotes count={Math.round(70 * intensity)} shaft={{x: F.width * 0.7, width: 520 * (F.u / 1080), intensity: 0.5}} showShaft={params?.shaft ?? true} color={params?.color ?? '#FFE6BF'} />;
};
const SparksO: React.FC<OverlayProps> = ({intensity, params}) => {
  const {F, S} = useC();
  return <Sparks at={hits(S, params)} x={F.width * (params?.x ?? 0.5)} y={F.height * (params?.y ?? 0.5)} power={intensity * (F.u / 1080)} colors={['#ffffff', F.palette.accent, '#ffb020']} ringRadius={420 * (F.u / 1080)} />;
};
const BurstLinesO: React.FC<OverlayProps> = ({intensity, params}) => {
  const {F, S} = useC();
  const k = F.u / 1080;
  return (
    <BurstLines at={hits(S, params)} x={F.width * (params?.x ?? 0.5)} y={F.height * (params?.y ?? 0.5)} innerR={140 * k} outerR={Math.hypot(F.width, F.height) * 0.55} width={14 * k} color={params?.color ?? S.colors.fg} opacity={0.9 * Math.min(1, intensity)} />
  );
};
const ChromaticO: React.FC<OverlayProps> = ({intensity, children}) => {
  const {F, S} = useC();
  return (
    <ChromaticAberration amount={2.5 * intensity * (F.width / 1080)} impacts={[...S.events.flashes, ...S.events.punches, ...S.events.glitches]} spike={10 * (F.width / 1080)}>
      {children}
    </ChromaticAberration>
  );
};
const BloomO: React.FC<OverlayProps> = ({intensity, params, children}) => {
  const {F} = useC();
  return <Bloom radius={(params?.radius ?? 22) * (F.u / 1080)} intensity={intensity * 1.1} threshold={params?.threshold ?? 0.55}>{children}</Bloom>;
};
const GridO: React.FC<OverlayProps> = ({params}) => {
  const {F, S} = useC();
  return <GridSystem cols={params?.cols ?? 12} rows={params?.rows ?? 6} margin={F.safe.x} color={S.colors.fg} accent={F.palette.accent} start={S.beatAt(params?.beat ?? 0)} fontFamily={F.fonts.mono} />;
};
const HudO: React.FC<OverlayProps> = ({params}) => {
  const {F, S} = useC();
  const size = F.u * (params?.size ?? 0.5);
  const cx = F.width * (params?.x ?? 0.5);
  const cy = F.height * (params?.y ?? 0.5);
  return (
    <div style={{position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size}}>
      <HUD size={size} color={S.colors.fg} accent={F.palette.accent} start={S.beatAt(params?.beat ?? 0)} value={params?.value ?? 87} unit={params?.unit ?? '%'} label={params?.label ?? 'ONLINE'} fontFamily={F.fonts.mono} />
    </div>
  );
};

// ───────── text anims ─────────
const charAnim = (preset: PresetName): React.FC<TextAnimProps> => ({content, style, color}) => (
  <CharAnimator text={content} preset={preset} fontSize={Number(style.fontSize)} fontFamily={String(style.fontFamily)} fontWeight={style.fontWeight} color={color} lineHeight={Number(style.lineHeight ?? 1)} align={(style.textAlign as 'left') ?? 'left'} letterSpacing={style.letterSpacing as string} style={{textTransform: undefined}} />
);
const KineticAnim: React.FC<TextAnimProps> = ({content, style, color, accent}) => (
  <KineticHeadline text={content} fontSize={Number(style.fontSize)} fontFamily={String(style.fontFamily)} fontWeight={style.fontWeight} color={color} emphasisColor={accent} align={(style.textAlign as 'left') ?? 'left'} lineHeight={Number(style.lineHeight ?? 1)} />
);
const HighlighterAnim: React.FC<TextAnimProps> = ({content, style, color, accent}) => (
  <Highlighter color={accent} start={0}>
    <span style={{...style, color}}>{content}</span>
  </Highlighter>
);

let done = false;
export const registerPremium = (): void => {
  if (done) return;
  done = true;
  const T = (key: string, f: (o: Parameters<Parameters<typeof registerTransition>[1]>[0]) => any, frames: number) => registerTransition(key, f as never, {linear: true, defaultFrames: () => frames});
  T('liquidWipe', (o) => liquidWipe({rimColor: o.palette.accent, seed: o.index, ...o.props}), 22);
  T('shapeMask', (o) => shapeMaskReveal({ringColor: o.palette.accent, ...o.props}), 22);
  T('shatter', (o) => shatterTransition({seed: o.index + 5, ...o.props}), 20);
  T('slicedSlide', (o) => slicedSlide(o.props), 20);
  T('lightLeak', (o) => lightLeakPresentation({colors: [o.palette.accent, mix(o.palette.accent, '#ff3b1f', 0.5), '#ff2e9a'], ...o.props} as never), 18);

  registerOverlay('lightSweep', LightSweepO);
  registerOverlay('particles', ParticlesO);
  registerOverlay('dustMotes', DustMotesO);
  registerOverlay('sparks', SparksO);
  registerOverlay('burstLines', BurstLinesO);
  registerOverlay('chromaticAberration', ChromaticO, {mode: 'wrap'});
  registerOverlay('bloom', BloomO, {mode: 'wrap'});
  registerOverlay('grid', GridO);
  registerOverlay('hud', HudO);

  (Object.keys(charPresets) as PresetName[]).forEach((p) => registerTextAnim(`char:${p}`, charAnim(p)));
  registerTextAnim('kinetic', KineticAnim);
  registerTextAnim('highlighter', HighlighterAnim);
};
registerPremium();
