/**
 * packs/scenesPack.tsx — the pack scenes (katana + premium components composed into registry scene types).
 * Every scene reads palette / fonts / safe zone / beat grid from FilmContext + SceneContext.
 */
import React, {Suspense, useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {z} from 'zod';
import {ThreeCanvas} from '@remotion/three';
import {useLoader} from '@react-three/fiber';
import {RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {Text3D, ProductTurntable3D, FloatingCards3D} from '../../premium/three';
import {KineticHeadline, Highlighter, CharAnimator} from '../../premium/type';
import {GridSystem, HUD, TrimPath, Morph, LiquidBlob, BurstLines, shapePaths} from '../../premium/shapes';
import {Particles, DustMotes, Sparks} from '../../premium/particles';
import {Bloom, ChromaticAberration, LightSweep, DepthOfField, DOFLayer} from '../../premium/light';
import {Parallax2_5D} from '../../premium/camera';
import {Xerox, Duotone} from '../../katana/looks';
import {Doodles, Glint, Leak, Outline, Halation as KHalation, Dust as KDust, Grain as KGrain} from '../../katana/layers';
import {Graffiti, KText, Stickers} from '../../katana/text';
import {DemoPlate, DemoSubject} from '../../katana/demo/Plate';
import {anim, ease} from '../../lib/motion';
import {mix, SafeBox, useFilm, useScene} from '../context';
import {traitsOf} from '../fonts';
import {Plate} from '../scenes';
import {registerScene} from '../adapters';
import type {SceneDef} from '../registry';

// ───────── helpers ─────────
const isVideo = (s: string) => /\.(mp4|mov|webm|m4v)$/i.test(s);
const hex6 = (h: string) => (h.length === 4 ? '#' + h.slice(1).split('').map((c) => c + c).join('') : h);
const maxLine = (t: string) => Math.max(1, ...t.split('\n').map((l) => l.replace(/\*/g, '').length));
const useDims = () => {
  const F = useFilm();
  const S = useScene();
  return {F, S, c: S.colors, k: F.u / 1080};
};

/** image or video from public/, or a fallback node. */
const Media: React.FC<{src?: string; startSec?: number; fallback: React.ReactNode}> = ({src, startSec = 0, fallback}) => {
  const {fps} = useVideoConfig();
  if (!src) return <>{fallback}</>;
  if (isVideo(src)) return <OffthreadVideo src={staticFile(src)} startFrom={Math.round(startSec * fps)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
  return <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />;
};

// ───────── text3d-title ─────────
const Text3DTitle: React.FC<{text: string; tilt: number}> = ({text, tilt}) => {
  const {F, S, c} = useDims();
  const visW = 3.97 * (F.width / F.height);
  const size = Math.min(1.4, (visW * 0.74) / (text.length * 0.8));
  return (
    <AbsoluteFill>
      <Text3D text={text} width={F.width} height={F.height} color={hex6(c.fg)} rim={hex6(F.palette.accent)} size={size} depth={size * 0.35} duration={Math.round(S.frames * 0.85)} start={0} tilt={tilt} />
    </AbsoluteFill>
  );
};

// ───────── product-3d ─────────
const DelayHold: React.FC = () => {
  const [h] = useState(() => delayRender('film-3d-texture'));
  useEffect(() => () => continueRender(h), [h]);
  return null;
};
const Poster: React.FC<{src: string; accent: string}> = ({src, accent}) => {
  const tex = useLoader(THREE.TextureLoader, staticFile(src));
  tex.colorSpace = THREE.SRGBColorSpace;
  return (
    <group>
      <RoundedBox args={[2.1, 2.8, 0.12]} radius={0.08} smoothness={4}>
        <meshPhysicalMaterial color="#111111" metalness={0.6} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0, 0.065]}>
        <planeGeometry args={[1.94, 2.64]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <mesh position={[0, -1.55, 0.05]}>
        <boxGeometry args={[1.2, 0.04, 0.04]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.4} />
      </mesh>
    </group>
  );
};
const Product3D: React.FC<{src?: string; spin: number}> = ({src, spin}) => {
  const {F, S, c} = useDims();
  return (
    <AbsoluteFill>
      <ProductTurntable3D width={F.width} height={F.height} bg={hex6(c.bg)} accent={hex6(F.palette.accent)} body={hex6(c.fg)} spin={spin} duration={Math.round(S.frames * 0.9)} objectScale={F.width > F.height ? 1 : 0.85}>
        {src ? (
          <Suspense fallback={<DelayHold />}>
            <Poster src={src} accent={hex6(F.palette.accent)} />
          </Suspense>
        ) : undefined}
      </ProductTurntable3D>
    </AbsoluteFill>
  );
};

// ───────── cards-3d ─────────
const Cards3D: React.FC<{cards: {title: string; value: string; sub?: string}[]}> = ({cards}) => {
  const {F, S} = useDims();
  return (
    <AbsoluteFill>
      <FloatingCards3D cards={cards} width={F.width} height={F.height} bg={null} accent={hex6(F.palette.accent)} duration={Math.round(S.frames * 0.85)} spread={F.width > F.height ? 0.8 : 0.7} />
    </AbsoluteFill>
  );
};

// ───────── kinetic-headline ─────────
const KineticHeadlineScene: React.FC<{text: string; label: string; grid: boolean}> = ({text, label, grid}) => {
  const {F, S, c} = useDims();
  const lines = text.split('\n').length;
  const fs = Math.min(0.13 * F.u, F.safe.w / (maxLine(text) * 0.52), (F.safe.h * 0.6) / (lines * 1.0));
  return (
    <AbsoluteFill>
      {grid && <GridSystem cols={12} rows={6} margin={F.safe.x} color={c.fg} accent={F.palette.accent} start={0} fontFamily={F.fonts.mono} />}
      <SafeBox style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: F.u * 0.04}}>
        <KineticHeadline text={text} fontSize={fs} fontFamily={F.fonts.display} fontWeight={traitsOf(F.fonts.display).displayWeight} color={c.fg} emphasisColor={F.palette.accent} start={S.beatAt(0.25)} lineHeight={1.0} />
        {label && (
          <div style={{alignSelf: 'flex-start'}}>
            <Highlighter color={F.palette.accent} start={S.beatAt(1.5)} duration={16}>
              <span style={{fontFamily: F.fonts.mono, fontWeight: 700, fontSize: 0.034 * F.u, color: c.onAccent === c.fg ? c.fg : c.fg, padding: '0 0.3em', textTransform: 'uppercase', letterSpacing: '0.06em'}}>{label}</span>
            </Highlighter>
          </div>
        )}
      </SafeBox>
    </AbsoluteFill>
  );
};

// ───────── morph-logo ─────────
const MorphLogo: React.FC<{shapes: string[]; brand: string; tagline: string}> = ({shapes, brand, tagline}) => {
  const {F, S, c} = useDims();
  const size = Math.min(F.safe.w * 0.7, F.height * 0.95);
  const paths = shapes.map((s) => (shapePaths as Record<string, string>)[s]).filter(Boolean);
  const name = brand || F.spec.endCard.brand;
  const fs = Math.min(0.16 * F.u, F.safe.w / (name.length * 0.7));
  const f = useCurrentFrame();
  const a = F.palette.accent;
  const rot = f * 0.4;
  return (
    <AbsoluteFill>
      {/* composed backdrop so the frame is never empty: accent glow + slow rotating rings */}
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 46%, ${a}55 0%, ${a}18 38%, transparent 68%)`}} />
      {[0.9, 1.35].map((r, i) => (
        <div key={i} style={{position: 'absolute', left: F.width / 2 - F.u * r * 0.5, top: F.height * 0.46 - F.u * r * 0.5, width: F.u * r, height: F.u * r, borderRadius: '50%', border: `${F.u * 0.004}px solid ${mix(a, c.bg, 0.45)}`, transform: `rotate(${i ? -rot : rot}deg) scale(${0.9 + 0.1 * Math.sin(f / 20 + i)})`, borderStyle: i ? 'dashed' : 'solid'}} />
      ))}
      <div style={{position: 'absolute', left: F.width / 2 - size / 2, top: F.height * 0.44 - size / 2}}>
        <Morph paths={paths.length > 1 ? paths : [shapePaths.circle, shapePaths.star]} size={size} fill={a} morphFrames={Math.round(F.fpb * 0.9)} holdFrames={Math.round(F.fpb * 0.6)} start={S.beatAt(0)} />
      </div>
      <SafeBox style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: F.u * 0.02}}>
        <CharAnimator text={name} preset="elasticPop" delay={S.beatAt(1)} fontSize={fs} fontFamily={F.fonts.display} fontWeight={traitsOf(F.fonts.display).displayWeight} color={c.fg} align="center" />
        {tagline && <CharAnimator text={tagline} preset="trackingIn" delay={S.beatAt(2)} fontSize={0.035 * F.u} fontFamily={F.fonts.mono} color={c.muted} align="center" letterSpacing="0.2em" />}
      </SafeBox>
    </AbsoluteFill>
  );
};

// ───────── liquid-hero ─────────
const LiquidHero: React.FC<{text: string; preset: string}> = ({text, preset}) => {
  const {F, S, c} = useDims();
  const size = F.u * 1.9;
  const a = F.palette.accent;
  const b = F.palette.extra[0] ?? mix(a, c.fg, 0.4);
  const fs = Math.min(0.12 * F.u, F.safe.w / (maxLine(text) * 0.55));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, ${a}44 0%, ${b}22 45%, transparent 75%)`}} />
      <div style={{position: 'absolute', left: F.width * 0.5 - size / 2, top: F.height * 0.5 - size / 2}}>
        <LiquidBlob size={size} gradient={[a, b]} amp={0.2} seed={3} start={-Math.round(F.fpb * 0.35)} popFrames={Math.round(F.fpb * 0.7)} />
      </div>
      <div style={{position: 'absolute', left: F.width * 0.8 - size * 0.25, top: F.height * 0.85 - size * 0.25, opacity: 0.85}}>
        <LiquidBlob size={size * 0.5} color={F.palette.extra[1] ?? c.fg} amp={0.25} seed={9} start={S.beatAt(0.5)} highlight={false} />
      </div>
      <SafeBox style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <CharAnimator text={text} preset={(preset as never) ?? 'blurIn'} delay={S.beatAt(0.1)} fontSize={fs} fontFamily={F.fonts.display} fontWeight={traitsOf(F.fonts.display).displayWeight} color={c.fg} align="center" lineHeight={1} />
      </SafeBox>
    </AbsoluteFill>
  );
};

// ───────── hud-stat ─────────
const HudStat: React.FC<{value: number; unit: string; label: string; readouts: string[]}> = ({value, unit, label, readouts}) => {
  const {F, S, c} = useDims();
  const size = Math.min(F.safe.w, F.safe.h) * 0.92;
  return (
    <SafeBox style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <HUD size={size} color={c.fg} accent={F.palette.accent} start={S.beatAt(0)} value={value} unit={unit} label={label} readouts={readouts.length ? readouts : undefined} fontFamily={F.fonts.mono} />
    </SafeBox>
  );
};

// ───────── grid-intro ─────────
const GridIntro: React.FC<{text: string; sub: string}> = ({text, sub}) => {
  const {F, S, c} = useDims();
  const fs = Math.min(0.14 * F.u, F.safe.w / (maxLine(text) * 0.6));
  const W = F.width, H = F.height;
  const y = F.safe.y + F.safe.h / 2 + fs * 0.75;
  const br = fs * 0.5;
  return (
    <AbsoluteFill>
      <GridSystem cols={12} rows={6} margin={F.safe.x} color={c.fg} accent={F.palette.accent} start={0} focusCol={3} fontFamily={F.fonts.mono} />
      <TrimPath viewBox={`0 0 ${W} ${H}`} paths={[`M ${F.safe.x} ${y} H ${F.safe.x + F.safe.w}`, `M ${F.safe.x} ${F.safe.y} h ${br} M ${F.safe.x} ${F.safe.y} v ${br}`, `M ${F.safe.x + F.safe.w} ${F.safe.y + F.safe.h} h ${-br} M ${F.safe.x + F.safe.w} ${F.safe.y + F.safe.h} v ${-br}`]} stroke={F.palette.accent} strokeWidth={Math.max(4, F.u * 0.006)} delay={S.beatAt(0.5)} duration={Math.round(F.fpb * 1.2)} />
      <SafeBox style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: F.u * 0.03}}>
        <CharAnimator text={text} preset="slamStack" delay={S.beatAt(0.25)} stagger={Math.max(2, Math.round(F.fpb / 6))} fontSize={fs} fontFamily={F.fonts.display} fontWeight={traitsOf(F.fonts.display).displayWeight} color={c.fg} lineHeight={1} />
        {sub && <CharAnimator text={sub} preset="riseFade" delay={S.beatAt(1.5)} fontSize={0.034 * F.u} fontFamily={F.fonts.mono} color={c.muted} letterSpacing="0.12em" />}
      </SafeBox>
    </AbsoluteFill>
  );
};

// ───────── parallax-stack ─────────
const ParallaxStack: React.FC<{text: string; src?: string}> = ({text, src}) => {
  const {F, S, c, k} = useDims();
  const fs = Math.min(0.16 * F.u, F.safe.w / (maxLine(text) * 0.58));
  const a = F.palette.accent;
  const ex = F.palette.extra;
  const dur = Math.round(S.frames * 0.9);
  const centered = (n: React.ReactNode) => <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>{n}</AbsoluteFill>;
  return (
    <AbsoluteFill>
      <DepthOfField focus={0.5} maxBlur={14}>{null}</DepthOfField>
      <Parallax2_5D
        camera={{dolly: [0, 260], truck: [-60 * k, 40 * k], duration: dur, ease: 'quartInOut'}}
        focusZ={0}
        maxBlur={16 * k}
        layers={[
          {z: -700, children: centered(<div style={{width: F.u * 1.5, height: F.u * 1.5, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, ${a}, ${mix(a, c.bg, 0.8)})`}} />)},
          {z: -300, children: <AbsoluteFill>{src ? <div style={{position: 'absolute', left: F.safe.x, top: F.safe.y + F.safe.h * 0.08, width: F.safe.w, height: F.safe.h * 0.7, borderRadius: F.u * 0.02, overflow: 'hidden'}}><Media src={src} fallback={null} /></div> : <div style={{position: 'absolute', left: F.width * 0.12, top: F.height * 0.2, width: F.u * 0.5, height: F.u * 0.7, background: ex[0] ?? mix(a, c.fg, 0.5), borderRadius: F.u * 0.03, opacity: 0.9}} />}</AbsoluteFill>},
          {z: 0, children: <SafeBox style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}><div style={{fontFamily: F.fonts.display, fontWeight: traitsOf(F.fonts.display).displayWeight, fontSize: fs, lineHeight: 1, color: c.fg, textAlign: 'center', textTransform: traitsOf(F.fonts.display).upper ? 'uppercase' : 'none', textShadow: `0 ${6 * k}px ${30 * k}px rgba(0,0,0,0.35)`}}>{text}</div></SafeBox>},
          {z: 260, children: <AbsoluteFill><div style={{position: 'absolute', right: F.width * 0.06, bottom: F.height * 0.18, width: F.u * 0.22, height: F.u * 0.22, borderRadius: '50%', background: ex[1] ?? a, opacity: 0.95}} /><div style={{position: 'absolute', left: F.width * 0.05, bottom: F.height * 0.1, width: F.u * 0.4, height: F.u * 0.04, background: c.fg}} /></AbsoluteFill>},
        ]}
      />
      <DustMotes count={60} shaft={{x: F.width * 0.72, width: 520 * k, intensity: 0.4}} />
      <LightSweep start={S.beatAt(1)} duration={14} intensity={0.7} />
    </AbsoluteFill>
  );
};

// ───────── particles-finale ─────────
const ParticlesFinale: React.FC<{text: string; bursts: number[]}> = ({text, bursts}) => {
  const {F, S, c, k} = useDims();
  const fs = Math.min(0.2 * F.u, F.safe.w / (maxLine(text) * 0.62));
  const pal = [c.fg, F.palette.accent, ...F.palette.extra];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 52%, ${F.palette.accent}44 0%, ${F.palette.accent}14 40%, transparent 70%)`}} />
      <Bloom radius={24 * k} intensity={1.1} threshold={0.6}>
        <Particles count={90} bursts={bursts.map((b) => S.beatAt(b))} x={F.width / 2} y={F.height * 0.52} speed={[260 * k, 1100 * k]} gravity={800 * k} size={[6 * k, 16 * k]} colors={pal} shape="confetti" seed={F.spec.meta.seed} />
        <Particles count={40} bursts={bursts.map((b) => S.beatAt(b))} x={F.width / 2} y={F.height * 0.52} speed={[200 * k, 800 * k]} gravity={400 * k} size={[3 * k, 8 * k]} colors={[F.palette.accent, '#ffffff']} shape="spark" blend="plus-lighter" seed={F.spec.meta.seed + 3} />
        <SafeBox style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <CharAnimator text={text} preset="trackingIn" delay={S.beatAt(0.1)} fontSize={fs} fontFamily={F.fonts.display} fontWeight={traitsOf(F.fonts.display).displayWeight} color={c.fg} align="center" lineHeight={1} />
        </SafeBox>
      </Bloom>
    </AbsoluteFill>
  );
};

// ───────── shatter-impact ─────────
const ShatterImpact: React.FC<{word: string; impactBeat: number}> = ({word, impactBeat}) => {
  const {F, S, c, k} = useDims();
  const f = S.beatAt(impactBeat);
  const fs = Math.min(0.5 * F.u, (F.safe.w * 0.95) / (word.length * 0.5));
  const frame = useCurrentFrame();
  const s = frame < f ? 0 : anim(frame - f, [1.35, 1], [0, 5], ease.easeOutExpo);
  return (
    <ChromaticAberration amount={2 * k} impacts={[f, ...S.events.punches.filter((p) => p > f)]} spike={14 * k}>
      <AbsoluteFill>
        <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, ${F.palette.accent}55 0%, ${F.palette.accent}18 40%, transparent 70%)`}} />
        <BurstLines at={f} x={F.width / 2} y={F.height / 2} innerR={fs * 0.6} outerR={Math.hypot(F.width, F.height) * 0.55} width={16 * k} color={c.fg} duration={12} />
        <SafeBox style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: F.fonts.display, fontWeight: traitsOf(F.fonts.display).displayWeight, fontSize: fs, lineHeight: 1, color: c.fg, textTransform: 'uppercase', opacity: frame >= f ? 1 : 0, transform: `scale(${s || 1})`, whiteSpace: 'nowrap', WebkitTextStroke: `${3 * k}px ${c.bg}`}}>{word}</div>
        </SafeBox>
        <Sparks at={f} x={F.width / 2} y={F.height / 2} power={k * 1.1} colors={['#ffffff', F.palette.accent, '#ffb020']} ringRadius={420 * k} />
      </AbsoluteFill>
    </ChromaticAberration>
  );
};

// ───────── zine-subject ─────────
const ZineSubject: React.FC<{src?: string; inSec: number; tag: string; doodles: number; stickers: boolean; look: 'xerox' | 'duotone'; paper: string}> = ({src, inSec, tag, doodles, stickers, look, paper}) => {
  const {F, S, c} = useDims();
  const dark = hex6(F.palette.bg === c.bg ? c.bg : c.bg);
  const nearBlack = '#0b0b0b';
  const paperCol = hex6(F.color(paper, c) ?? F.palette.accent);
  const plate = (
    <Media src={src} startSec={inSec} fallback={<AbsoluteFill style={{filter: 'brightness(0.6) contrast(1.3)'}}><DemoPlate seed={S.index} pal={S.index} /></AbsoluteFill>} />
  );
  const stickerStarts = S.events.stickers.flat().length ? S.events.stickers.flat() : [S.beatAt(1), S.beatAt(1) + 3, S.beatAt(1) + 6];
  return (
    <AbsoluteFill>
      {look === 'duotone' ? <Duotone accent={hex6(F.palette.accent)} ink={dark}>{plate}</Duotone> : <Xerox source={src ? 'photo' : 'graphic'} ink={nearBlack} paper={paperCol}>{plate}</Xerox>}
      {/* strong cut-out: dark-ink subject with a solid light outline and a hard offset shadow (placeholder subject only; real photos stay in the xerox plate) */}
      {!src && (
        <>
          <Outline r={20} blur={0} dx={14} dy={14} color={nearBlack} alpha={1}>
            <AbsoluteFill style={{filter: 'grayscale(1) brightness(0.3) contrast(1.6)'}}><DemoSubject seed={S.index} /></AbsoluteFill>
          </Outline>
          <Outline r={14} blur={0} dx={0} dy={0} color={hex6(c.fg)} alpha={1}>
            <AbsoluteFill style={{filter: 'grayscale(1) brightness(0.3) contrast(1.6)'}}><DemoSubject seed={S.index} /></AbsoluteFill>
          </Outline>
        </>
      )}
      {doodles > 0 && <Doodles density={doodles} hits={S.events.punches} colors={[nearBlack, hex6(c.fg)]} halo={paperCol} avoid={[[0.2, 0.26, 0.8, 0.9]]} seed={F.spec.meta.seed} />}
      {stickers && <Stickers starts={stickerStarts} n={stickerStarts.length} life={36} palette={[F.palette.accent, ...F.palette.extra, c.fg]} avoid={[[0.2, 0.3, 0.8, 0.88]]} seed={F.spec.meta.seed} />}
      {tag && <Graffiti text={tag} t0={S.beatAt(1.5)} mode="write" region="lower" cap={170} ink={hex6(c.fg)} echo={hex6(F.palette.accent)} halo={0.05} haloColor={nearBlack} />}
    </AbsoluteFill>
  );
};

// ───────── aura-subject ─────────
const AuraSubject: React.FC<{src?: string; inSec: number; push: number; glintBeat: number; halation: number}> = ({src, inSec, push, glintBeat, halation}) => {
  const {F, S, c} = useDims();
  const f = useCurrentFrame();
  const t = Math.min(1, f / Math.max(1, S.frames));
  const s = 1 + push * ease.easeInOutSine(t);
  const dx = Math.sin(f / 40) * F.u * 0.008;
  const dy = Math.cos(f / 53) * F.u * 0.006;
  const media = (
    <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(${s})`}}>
      <Media src={src} startSec={inSec} fallback={<><DemoPlate seed={S.index + 2} pal={S.index + 2} /><DemoSubject seed={S.index} /></>} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill>
      {halation > 0 ? <KHalation strength={halation} threshold={0.6} radius={26} color={hex6(F.palette.accent)}>{media}</KHalation> : media}
      <Leak color={hex6(F.palette.accent)} amt={0.35} x={0.9} y={0.15} />
      <Glint at={S.beatAt(glintBeat)} from={[0.2, 0.35]} to={[0.6, 0.35]} color="#ffffff" />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, transparent 50%, ${c.bg}aa 100%)`}} />
    </AbsoluteFill>
  );
};

// ───────── photo-series ─────────
const PhotoSeries: React.FC<{srcs: string[]; count: number; step: number; burst: number}> = ({srcs, count, step, burst}) => {
  const {F, S} = useDims();
  const f = useCurrentFrame();
  const n = srcs.length || count;
  // locked camera: on every beat the image changes every `step` frames for `burst` frames, then holds
  let beat = 0;
  while (S.beatAt(beat + 1) <= f && beat < 200) beat++;
  const rel = f - S.beatAt(beat);
  const idx = (beat * 3 + Math.min(Math.floor(rel / Math.max(1, step)), Math.floor(burst / Math.max(1, step)))) % n;
  const src = srcs[idx];
  return (
    <AbsoluteFill>
      <Media src={src} fallback={<><DemoPlate seed={idx * 7 + 1} pal={idx} /><DemoSubject seed={idx * 3} /></>} />
      <AbsoluteFill style={{background: `linear-gradient(to top, ${F.palette.ink}66, transparent 40%)`}} />
    </AbsoluteFill>
  );
};

// ───────── lyric-wordbeat ─────────
const Y_STEPS = [0.5, 0.36, 0.62, 0.44, 0.58, 0.4];
const SIZE_STEPS = [1, 0.8, 1.18, 0.92, 1.08];
const ROT_STEPS = [-0.05, 0.04, -0.02, 0.06, -0.04];

/** Layered lyric frame: moving backdrop (shapes + stripes [+ duotone photo]) + word with ghost-outline depth + beat accents + texture. */
const LyricWordbeat: React.FC<{lines: string[]; beatsPerLine: number; perBeat: number; srcs: string[]}> = ({lines, beatsPerLine, perBeat, srcs}) => {
  const {F, S, c, k} = useDims();
  const frame = useCurrentFrame();
  const tr = traitsOf(F.fonts.display);
  const acc = F.palette.accent;
  const ex = F.palette.extra;
  const tail = S.timing.tail + 30;
  // flatten every word with its start frame
  const words: {w: string; from: number; to: number; line: number; j: number}[] = [];
  lines.forEach((line, li) => {
    const ws = line.split(/\s+/).filter(Boolean);
    const gap = Math.min(1 / perBeat, beatsPerLine / Math.max(1, ws.length));
    ws.forEach((w, j) => words.push({w, from: S.beatAt(li * beatsPerLine + j * gap), to: 0, line: li, j}));
  });
  words.forEach((w, i) => { w.to = i < words.length - 1 ? words[i + 1].from : S.frames + tail; });
  const cur = [...words].reverse().find((w) => w.from <= frame) ?? words[0];
  const li = cur.line;
  const sinceBeat = frame - cur.from;
  const pulse = 1 + 0.05 * Math.exp((-Math.max(0, sinceBeat) * 4) / 8);
  const shapeCols = [acc, ex[0] ?? acc, ex[1] ?? c.fg];
  const t = frame / F.fps;
  const U = F.u;
  const photo = srcs.length ? srcs[li % srcs.length] : undefined;
  return (
    <AbsoluteFill style={{transform: `scale(${pulse})`}}>
      {/* 1. backdrop plate */}
      <AbsoluteFill style={{background: `linear-gradient(${160 + li * 25}deg, ${c.bg}, ${mix(c.bg, shapeCols[li % 3], 0.38)})`}} />
      {photo && (
        <AbsoluteFill style={{opacity: 0.55, transform: `scale(${1.05 + 0.06 * Math.min(1, frame / Math.max(1, S.frames))})`}}>
          <Duotone accent={hex6(acc)} ink={hex6(c.bg)}><Media src={photo} fallback={null} /></Duotone>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{opacity: 0.1, backgroundImage: `repeating-linear-gradient(45deg, ${c.fg} 0 ${U * 0.012}px, transparent ${U * 0.012}px ${U * 0.06}px)`, backgroundPosition: `${frame * 3 * k}px 0`}} />
      <div style={{position: 'absolute', left: F.width * (0.5 + 0.28 * Math.sin(t * 0.9 + li)) - U * 0.55, top: F.height * (0.45 + 0.12 * Math.cos(t * 0.7 + li)) - U * 0.55, width: U * 1.1, height: U * 1.1, borderRadius: li % 2 ? '12%' : '50%', background: shapeCols[(li + 1) % 3], opacity: 0.55, transform: `rotate(${t * 18 + li * 20}deg)`}} />
      <div style={{position: 'absolute', right: -U * 0.15, bottom: F.height * 0.12 + Math.sin(t * 1.3) * U * 0.03, width: U * 0.5, height: U * 0.5, borderRadius: '50%', border: `${U * 0.012}px solid ${c.fg}`, opacity: 0.5}} />
      {/* 2. words with depth */}
      {words.map((w, i) => {
        const fs = Math.min(0.2 * U * SIZE_STEPS[i % SIZE_STEPS.length], (F.safe.w * 0.9) / (Math.max(...w.w.split(' ').map((x) => x.length), 1) * 0.85));
        const py = (F.safe.y + F.safe.h * Y_STEPS[i % Y_STEPS.length]) / F.height;
        const rot = ROT_STEPS[i % ROT_STEPS.length];
        const px = 0.5 + (i % 3 === 1 ? -0.06 : i % 3 === 2 ? 0.05 : 0);
        const size = fs / (F.width / 1080);
        return (
          <Sequence key={i} from={w.from} durationInFrames={Math.max(1, w.to - w.from)}>
            <KText text={w.w} anim="slam" pos={[px + 0.014, py + 0.012]} size={size * 1.04} fill="transparent" stroke={acc} lw={7} fontFamily={F.fonts.display} weight={tr.displayWeight} rot={rot} shadow={false} maxWidth={F.safe.w / F.width} />
            <KText text={w.w} anim="slam" pos={[px, py]} size={size} fill={i % 2 ? acc : c.fg} stroke={c.bg} lw={6} fontFamily={F.fonts.display} weight={tr.displayWeight} rot={rot} shadow="dark" maxWidth={F.safe.w / F.width} />
            <BeatAccent px={px * F.width} py={py * F.height} col={i % 2 ? c.fg : acc} i={i} />
          </Sequence>
        );
      })}
      {/* 3. beat doodles + 4. texture */}
      <Doodles density={1} hits={words.map((w) => w.from)} colors={[hex6(c.fg), hex6(acc)]} halo={hex6(c.bg)} seed={F.spec.meta.seed + li} />
      <KDust n={16} />
      <KGrain amt={0.28} />
    </AbsoluteFill>
  );
};

/** ring burst + accent bar on every word beat */
const BeatAccent: React.FC<{px: number; py: number; col: string; i: number}> = ({px, py, col, i}) => {
  const f = useCurrentFrame();
  const {F} = useDims();
  const U = F.u;
  const p = Math.min(1, f / 10);
  const bar = Math.min(1, f / 8);
  return (
    <>
      <div style={{position: 'absolute', left: px - U * 0.3, top: py - U * 0.3, width: U * 0.6, height: U * 0.6, borderRadius: '50%', border: `${U * 0.01}px solid ${col}`, opacity: 1 - p, transform: `scale(${0.4 + 1.6 * ease.easeOutExpo(p)})`}} />
      <div style={{position: 'absolute', left: i % 2 ? F.width - F.safe.right - U * 0.5 : F.safe.x, top: py + U * 0.14, width: U * 0.5 * ease.easeOutExpo(bar), height: U * 0.018, background: col}} />
    </>
  );
};

// ───────── registry ─────────
const str = (d: string) => z.string().default(d);
const num = (d: number) => z.number().default(d);
const strs = (d: string[]) => z.array(z.string()).default(d);

const defs: Record<string, SceneDef> = {
  'text3d-title': {component: Text3DTitle, propsSchema: z.object({text: str('MOTION'), tilt: num(0.08)}), defaultDurationBeats: 4, description: 'Extruded, bevelled 3D title (Text3D) with rim light, push-in and per-glyph rise. Needs GL (angle).', tags: ['3d', 'title', 'premium'], defaultScheme: 'dark', example: {text: 'LUMEN'}},
  'product-3d': {component: Product3D, propsSchema: z.object({src: z.string().optional(), spin: num(220)}), defaultDurationBeats: 6, description: 'Product turntable on an infinity cyclorama (placeholder device, or `src` image mapped on a poster card). Needs GL.', tags: ['3d', 'product', 'premium'], defaultScheme: 'dark', example: {spin: 220}},
  'cards-3d': {component: Cards3D, propsSchema: z.object({cards: z.array(z.object({title: z.string(), value: z.string(), sub: z.string().optional()})).default([{title: 'REVENUE', value: '$2.4M', sub: '+18% vs last month'}, {title: 'USERS', value: '84,310', sub: 'live now'}, {title: 'LATENCY', value: '41 ms', sub: 'p95'}])}), defaultDurationBeats: 6, description: 'UI cards floating in 3D space with a dolly/orbit camera (FloatingCards3D). Needs GL.', tags: ['3d', 'ui', 'saas', 'premium'], defaultScheme: 'dark', example: {}},
  'kinetic-headline': {component: KineticHeadlineScene, propsSchema: z.object({text: str('Ship the\n*future*, faster.'), label: str(''), grid: z.boolean().default(true)}), defaultDurationBeats: 4, description: 'Masked-line kinetic headline with *emphasis* words (KineticHeadline), marker Highlighter label and a self-drawing GridSystem.', tags: ['type', 'premium', 'editorial'], example: {text: 'Less noise,\n*more* signal.', label: 'v2.0 live'}},
  'morph-logo': {component: MorphLogo, propsSchema: z.object({shapes: strs(['circle', 'star', 'hex', 'squircle']), brand: str(''), tagline: str('')}), defaultDurationBeats: 4, description: 'Shape-to-shape morph (flubber) in the accent colour, then the brand name pops in per glyph.', tags: ['logo', 'brand', 'premium'], example: {shapes: ['circle', 'star', 'squircle'], tagline: 'make things move'}},
  'liquid-hero': {component: LiquidHero, propsSchema: z.object({text: str('FLOW'), preset: str('blurIn')}), defaultDurationBeats: 4, description: 'Big noise-wobbling liquid blobs (LiquidBlob) with a CharAnimator headline over them.', tags: ['hero', 'liquid', 'premium'], example: {text: 'MAKE IT FLOW'}},
  'hud-stat': {component: HudStat, propsSchema: z.object({value: num(87), unit: str('%'), label: str('SYSTEM ONLINE'), readouts: strs([])}), defaultDurationBeats: 4, description: 'Sci-fi HUD dial (rings, 72 ticks, counting readout) — a stat as an interface.', tags: ['data', 'hud', 'tech', 'premium'], defaultScheme: 'dark', example: {value: 99, unit: '%', label: 'UPTIME'}},
  'grid-intro': {component: GridIntro, propsSchema: z.object({text: str('THE GRID'), sub: str('')}), defaultDurationBeats: 4, description: 'GridSystem draws itself, a TrimPath underline + corner brackets, headline slams in per glyph (slamStack).', tags: ['type', 'swiss', 'premium', 'intro'], example: {text: 'BUILD ON\nTHE GRID', sub: 'design system 3.0'}},
  'parallax-stack': {reframe: 'mild', component: ParallaxStack, propsSchema: z.object({text: str('DEPTH'), src: z.string().optional()}), defaultDurationBeats: 4, description: '2.5D parallax stack (Parallax2_5D + depth of field) with DustMotes and a LightSweep; optional `src` image as a mid layer.', tags: ['3d', 'parallax', 'premium'], example: {text: 'DEPTH'}},
  'particles-finale': {component: ParticlesFinale, propsSchema: z.object({text: str('THANK YOU'), bursts: z.array(z.number()).default([0, 1, 2])}), defaultDurationBeats: 4, description: 'Confetti + spark particle bursts on beats under Bloom, with a tracking-in headline.', tags: ['finale', 'particles', 'premium'], defaultScheme: 'dark', example: {text: 'WE DID IT', bursts: [0, 1.5, 3]}},
  'shatter-impact': {component: ShatterImpact, propsSchema: z.object({word: str('BOOM'), impactBeat: num(0.5)}), defaultDurationBeats: 2, description: 'One slam word on the impact beat with BurstLines, Sparks and a chromatic-aberration spike.', tags: ['impact', 'type', 'high-energy', 'premium'], example: {word: 'DROP', impactBeat: 0.5}},
  'zine-subject': {reframe: 'full', component: ZineSubject, propsSchema: z.object({src: z.string().optional(), inSec: num(0), tag: str('NEW'), doodles: num(2), stickers: z.boolean().default(true), look: z.enum(['xerox', 'duotone']).default('xerox'), paper: str('extra0')}), defaultDurationBeats: 4, description: 'Xerox/duotone photo or footage subject (placeholder subject when no src) with Outline, Doodles, Stickers (energy-planned) and a Graffiti tag.', tags: ['zine', 'katana', 'subject', 'high-energy'], defaultScheme: 'dark', noLook: true, example: {tag: 'DROP', doodles: 2, stickers: true}},
  'aura-subject': {reframe: 'full', component: AuraSubject, propsSchema: z.object({src: z.string().optional(), inSec: num(0), push: num(0.08), glintBeat: num(1), halation: num(0.45)}), defaultDurationBeats: 4, description: 'Aspirational subject shot: slow push + drift, accent light leak, a glint sweep and halation bloom.', tags: ['subject', 'luxury', 'katana'], defaultScheme: 'dark', lookable: true, example: {push: 0.08}},
  'photo-series': {reframe: 'off', component: PhotoSeries, propsSchema: z.object({srcs: z.array(z.string()).default([]), count: num(6), step: num(2), burst: num(6)}), defaultDurationBeats: 4, description: 'Locked-camera photo series: on every beat the picture changes every 1–2 frames for a few frames, then holds. N image srcs or placeholder variants.', tags: ['photo', 'katana', 'rhythm'], defaultScheme: 'dark', lookable: true, example: {step: 2, burst: 6}},
  'lyric-wordbeat': {reframe: 'off', component: LyricWordbeat, propsSchema: z.object({lines: strs(['feel the', 'beat drop']), beatsPerLine: num(2), perBeat: num(1), srcs: strs([])}), defaultDurationBeats: (p) => Math.max(1, (p.lines?.length ?? 2) * (p.beatsPerLine ?? 2)), description: 'Layered lyric frames: moving backdrop (shapes, stripes, optional duotone photos via `srcs`), one word per beat with ghost-outline depth and varied placement/scale/tilt, ring + bar accents and doodles on beats, dust + grain, beat pulse.', tags: ['type', 'lyric', 'rhythm', 'katana'], example: {lines: ['feel the', 'beat drop'], beatsPerLine: 2}},
};

export const registerPackScenes = (): void => {
  Object.entries(defs).forEach(([k, d]) => registerScene(k, d));
};
registerPackScenes();
void Plate;
