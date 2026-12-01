import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {
  CharAnimator, KineticHeadline, Highlighter,
  TrimPath, Morph, shapePaths, LiquidBlob, BurstLines, GridSystem, HUD,
  LightSweep, Bloom, ChromaticAberration, LensFlareStreak, DOFLayer, DepthOfField,
  Particles, Sparks, DustMotes,
  Parallax2_5D, MotionBlurWrap,
  Text3D, ProductTurntable3D, FloatingCards3D,
  LightLeakOverlay,
} from '../index';
import {TOKENS, E, prog, rgba, lerp} from '../core';
import {F, Shake, Stage, Flash} from './helpers';

const {ink, paper, vermilion, cobalt, lime, amber} = TOKENS;
const center: React.CSSProperties = {position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column'};
const circle = (r: number) => `M${960 - r},540 A${r},${r} 0 1,1 ${960 + r},540 A${r},${r} 0 1,1 ${960 - r},540Z`;

/* ───────────────────────── S1 · Ink open ───────────────────────── */
export const SceneOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.012 * Math.sin(frame * 0.12);
  return (
    <Stage bg={ink} glow="#1d1d2b">
      <GridSystem start={0} alpha={0.1} focusCol={6} />
      <AbsoluteFill style={{transform: `scale(${pulse})`}}>
        <TrimPath d={circle(300)} stroke={paper} strokeWidth={3} delay={2} duration={36} />
        <TrimPath d={circle(352)} stroke={vermilion} strokeWidth={6} delay={6} duration={40} glow={10} />
        <TrimPath paths={['M200,540 H760', 'M1160,540 H1720']} stroke={paper} strokeWidth={2} delay={10} duration={26} stagger={3} />
        <TrimPath d="M960,120 V250 M960,830 V960" stroke={paper} strokeWidth={2} delay={14} duration={22} stagger={2} />
      </AbsoluteFill>
      <div style={center}>
        <MotionBlurWrap samples={8}>
          <div style={center}>
            <CharAnimator text="PREMIUM" preset="slamStack" delay={24} fontSize={238} fontFamily={F.sans} fontWeight={900} align="center" letterSpacing="-0.04em" />
          </div>
        </MotionBlurWrap>
        <div style={{height: 28}} />
        <CharAnimator text="STUDIO-GRADE MOTION GRAPHICS" preset="trackingIn" delay={44} fontSize={24} fontFamily={F.mono} fontWeight={400} align="center" letterSpacing="0.34em" color={rgba(paper, 0.75)} />
      </div>
      <Flash at={[26]} opacity={0.35} />
    </Stage>
  );
};

/* ───────────────────────── S2 · Kinetic headline on paper ───────────────────────── */
export const SceneKinetic: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage bg={paper}>
      <GridSystem color={ink} alpha={0.09} accent={vermilion} focusCol={3} labels start={0} />
      <MotionBlurWrap samples={8}>
        <div style={{position: 'absolute', left: 200, top: 156, color: ink}}>
          <KineticHeadline text={'Every frame\nis a *decision.*'} fontSize={178} color={ink} emphasisColor={vermilion} emphasisFont={F.serif} emphasisItalic start={4} fontFamily={F.sans} fontWeight={900} tracking="-0.045em" />
        </div>
      </MotionBlurWrap>
      <div style={{position: 'absolute', left: 204, top: 612, fontFamily: F.sans, fontWeight: 600, fontSize: 52, color: ink, letterSpacing: '-0.01em', lineHeight: 1.35}}>
        <div style={{opacity: E.quartOut(prog(frame, 26, 14)), transform: `translateY(${(1 - E.quartOut(prog(frame, 26, 14))) * 24}px)`}}>
          Hand-tuned eases with{' '}
          <Highlighter start={36} duration={16} color={vermilion} textColor={paper} blend="normal">long tails</Highlighter>,
        </div>
        <div style={{opacity: E.quartOut(prog(frame, 32, 14)), transform: `translateY(${(1 - E.quartOut(prog(frame, 32, 14))) * 24}px)`}}>
          honest overshoot, and room to{' '}
          <Highlighter start={50} duration={14} color={lime} blend="multiply">breathe.</Highlighter>
        </div>
      </div>
      <TrimPath d="M204,596 C560,570 900,628 1300,592" viewBox="0 0 1920 1080" stroke={cobalt} strokeWidth={5} delay={20} duration={26} />
      <div style={{position: 'absolute', right: -90, bottom: -150}}>
        <LiquidBlob size={760} start={10} gradient={[vermilion, '#c01e08']} amp={0.2} />
      </div>
      <div style={{position: 'absolute', right: 150, top: 120, fontFamily: F.mono, fontSize: 18, letterSpacing: '0.2em', color: rgba(ink, 0.6), opacity: E.quartOut(prog(frame, 30, 14))}}>
        FIG. 02 / TYPE
      </div>
    </Stage>
  );
};

/* ───────────────────────── S3 · Impact ───────────────────────── */
export const SceneImpact: React.FC = () => {
  const hits = [10, 34];
  return (
    <Stage bg={vermilion}>
      <Shake hits={hits} amp={24}>
        <ChromaticAberration amount={2.5} impacts={hits} spike={13} decay={6}>
          <Stage bg={vermilion} glow="#ff6a3d" glowAt="50% 50%">
            <BurstLines at={hits} count={60} color={ink} innerR={170} outerR={1500} width={18} duration={12} />
            <div style={center}>
              <CharAnimator text="IMPACT" preset="slamStack" delay={6} stagger={2} fontSize={400} fontFamily={F.sans} fontWeight={900} align="center" letterSpacing="-0.05em" color={paper} style={{textShadow: `0 14px 0 ${rgba(ink, 0.9)}`}} />
              <div style={{marginTop: 26}}>
                <CharAnimator text="SPARKS · SPEED LINES · CHROMATIC SPIKES" preset="riseFade" delay={32} stagger={1} duration={14} fontSize={30} fontFamily={F.mono} fontWeight={700} letterSpacing="0.22em" align="center" color={ink} />
              </div>
            </div>
            <Sparks at={[10, 34]} x={960} y={560} count={80} power={1.1} />
          </Stage>
        </ChromaticAberration>
      </Shake>
      <Flash at={[10]} opacity={0.85} />
      <Flash at={[34]} opacity={0.5} />
    </Stage>
  );
};

/* ───────────────────────── S4 · Shape shift ───────────────────────── */
export const SceneMorph: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage bg={ink} glow="#10163a" glowAt="30% 50%">
      <div style={{position: 'absolute', left: -120, top: 80}}>
        <LiquidBlob size={900} color={cobalt} gradient={[cobalt, '#0a1a8a']} blur={48} highlight={false} start={0} amp={0.28} />
      </div>
      <div style={{position: 'absolute', left: 230, top: 290}}>
        <Morph paths={[shapePaths.star, shapePaths.circle, shapePaths.burst, shapePaths.squircle]} size={500} start={6} morphFrames={16} holdFrames={6} fill={lime} rotate={38} />
      </div>
      <div style={{position: 'absolute', left: 900, top: 270}}>
        <CharAnimator text={'SHAPE\nSHIFT'} preset="scrambleResolve" delay={10} stagger={2} duration={20} fontSize={210} fontFamily={F.sans} fontWeight={900} letterSpacing="-0.045em" lineHeight={0.92} />
        <div style={{marginTop: 34}}>
          <CharAnimator text="CODE 0427 · ONLINE" preset="splitFlap" delay={34} stagger={2} duration={14} fontSize={54} fontFamily={F.mono} fontWeight={700} color={lime} letterSpacing="0.06em" />
        </div>
      </div>
      <div style={{position: 'absolute', left: 904, top: 238, width: 740 * E.expoOut(prog(frame, 8, 24)), height: 3, background: lime}} />
    </Stage>
  );
};

/* ───────────────────────── S5 · 2.5D parallax ───────────────────────── */
const tile = (i: number, w: number, h: number, col: string): React.ReactNode => (
  <div key={i} style={{width: w, height: h, borderRadius: 18, background: col, border: `1px solid ${rgba(paper, 0.14)}`}} />
);
export const SceneParallax: React.FC = () => {
  const frame = useCurrentFrame();
  const layers = [
    {z: -1000, children: <AbsoluteFill style={{background: `linear-gradient(160deg, #1b2a8c, ${ink} 62%)`}} />},
    {z: -820, children: (
      <div style={center}>
        <div style={{fontFamily: F.sans, fontWeight: 900, fontSize: 640, letterSpacing: '-0.06em', color: 'transparent', WebkitTextStroke: `3px ${rgba(paper, 0.22)}`}}>DEPTH</div>
      </div>
    )},
    {z: -430, x: 0, children: (
      <div style={{position: 'absolute', left: 120, top: 560, display: 'flex', gap: 36}}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{width: 300, height: 380, borderRadius: 24, background: i === 2 ? vermilion : rgba(paper, 0.1), border: `1px solid ${rgba(paper, 0.18)}`, transform: `translateY(${Math.sin(frame * 0.05 + i) * 14}px)`}} />
        ))}
      </div>
    )},
    {z: -200, children: (
      <div style={{position: 'absolute', left: 1180, top: 120, width: 520, height: 300, borderRadius: 28, background: `linear-gradient(135deg, ${lime}, #7fd100)`, boxShadow: '0 40px 80px rgba(0,0,0,0.4)', padding: 36, fontFamily: F.sans, color: ink}}>
        <div style={{fontFamily: F.mono, fontSize: 18, letterSpacing: '0.2em'}}>PARALLAX</div>
        <div style={{fontSize: 120, fontWeight: 900, letterSpacing: '-0.05em', marginTop: 20}}>2.5D</div>
      </div>
    )},
    {z: 0, children: (
      <div style={{position: 'absolute', left: 230, top: 190}}>
        <KineticHeadline text={'Real\nparallax.'} start={6} fontSize={230} fontFamily={F.sans} fontWeight={900} tracking="-0.05em" lineHeight={0.92} />
      </div>
    )},
    {z: 300, children: (
      <>
        <div style={{position: 'absolute', left: 1560, top: 720, width: 240, height: 240, borderRadius: '50%', border: `10px solid ${lime}`}} />
        <div style={{position: 'absolute', left: 90, top: 880, width: 120, height: 120, borderRadius: '50%', background: vermilion}} />
      </>
    )},
  ];
  return (
    <Stage bg={ink}>
      <Parallax2_5D layers={layers} camera={{dolly: [-200, 110], truck: [-130, 40], pedestal: [30, -10], orbit: [-10, 4], duration: 70, ease: 'expoOut'}} focusZ={-430} focusTo={{z: 0, start: 12, duration: 26}} maxBlur={16} aperture={0.8} />
      <DustMotes count={100} shaft={{angle: 26, x: 1500, width: 620, intensity: 0.5}} seed={4} />
      <LightSweep start={34} duration={11} angle={22} intensity={0.55} />
      <div style={{position: 'absolute', left: 150, bottom: 90, fontFamily: F.mono, fontSize: 20, letterSpacing: '0.24em', color: rgba(paper, 0.7), opacity: E.quartOut(prog(frame, 40, 14))}}>
        DOLLY · TRUCK · ORBIT · RACK FOCUS
      </div>
    </Stage>
  );
};

/* ───────────────────────── S6 · 3D title ───────────────────────── */
export const SceneText3D: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage bg={ink} glow="#23233a" glowAt="50% 55%">
      <GridSystem alpha={0.07} labels={false} marks={false} cols={8} rows={4} />
      <Text3D text="MOTION" color={paper} rim={vermilion} start={0} duration={64} />
      <div style={{position: 'absolute', bottom: 110, width: '100%', textAlign: 'center'}}>
        <CharAnimator text="EXTRUDED · BEVELLED · RIM-LIT" preset="trackingIn" delay={30} fontSize={24} fontFamily={F.mono} fontWeight={400} letterSpacing="0.3em" align="center" color={rgba(paper, 0.8)} />
      </div>
      <LightSweep start={44} duration={10} angle={18} intensity={0.35} />
    </Stage>
  );
};

/* ───────────────────────── S7 · Turntable ───────────────────────── */
export const SceneTurntable: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage bg={ink}>
      <ProductTurntable3D start={0} duration={72} spin={190} startAngle={-200} objectScale={1.3} />
      <div style={{position: 'absolute', left: 130, top: 330}}>
        <KineticHeadline text={'Hero.\nShot.'} start={8} fontSize={190} fontFamily={F.sans} fontWeight={900} tracking="-0.05em" lineHeight={0.92} />
        <div style={{marginTop: 28}}>
          <CharAnimator text="CYCLORAMA · TURNTABLE · KEY + RIM" preset="blurIn" delay={30} fontSize={22} fontFamily={F.mono} fontWeight={400} letterSpacing="0.22em" color={rgba(paper, 0.75)} />
        </div>
      </div>
      <LensFlareStreak source={{x: 1450, y: 300}} start={34} duration={30} intensity={0.9} />
      <div style={{position: 'absolute', right: 120, bottom: 90, fontFamily: F.mono, fontSize: 18, letterSpacing: '0.2em', color: rgba(paper, 0.55), opacity: E.quartOut(prog(frame, 36, 12))}}>FIG. 07 / PRODUCT</div>
    </Stage>
  );
};

/* ───────────────────────── S8 · HUD ───────────────────────── */
export const SceneHUD: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage bg={ink} glow="#16162a">
      <GridSystem alpha={0.12} focusRow={3} focusCol={9} start={0} />
      <div style={{position: 'absolute', left: 560, top: 150}}>
        <HUD size={800} value={87} label="SYSTEM ONLINE" start={2} readouts={['LAT 35.6762 N', 'LON 139.6503 E', 'ALT 0042 M', 'SIG -61 DBM']} />
      </div>
      <div style={{position: 'absolute', left: 130, bottom: 110}}>
        <CharAnimator text={'FUNCTIONAL\nINTERFACE'} preset="riseFade" delay={6} stagger={1} duration={16} fontSize={64} fontFamily={F.sans} fontWeight={800} lineHeight={1} letterSpacing="-0.03em" />
      </div>
      <div style={{position: 'absolute', right: 130, bottom: 120, textAlign: 'right', fontFamily: F.mono, fontSize: 20, letterSpacing: '0.2em', color: rgba(paper, 0.6), opacity: E.quartOut(prog(frame, 22, 12))}}>
        RINGS · TICKS · COUNTERS
      </div>
      <LightSweep start={24} duration={10} intensity={0.3} />
    </Stage>
  );
};

/* ───────────────────────── S9 · Floating cards ───────────────────────── */
export const SceneCards: React.FC = () => (
  <Stage bg={ink} glow="#1c1c2c" glowAt="50% 50%">
    <FloatingCards3D start={0} duration={58} bg={null} />
    <div style={{position: 'absolute', left: 130, top: 100}}>
      <CharAnimator text="Depth you can feel." preset="waveIn" delay={8} stagger={1.5} duration={24} fontSize={78} fontFamily={F.sans} fontWeight={800} letterSpacing="-0.03em" />
    </div>
  </Stage>
);

/* ───────────────────────── S10 · End card ───────────────────────── */
export const SceneEnd: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeOut = 1 - E.quartInOut(prog(frame, 90, 14));
  return (
    <Stage bg={ink} glow="#2a1410" glowAt="50% 60%">
      <Particles bursts={[18]} count={170} x={960} y={720} shape="confetti" speed={[600, 1700]} angle={-90} spread={80} gravity={1300} drag={1.3} life={[1.4, 2.6]} size={[14, 28]} colors={[vermilion, paper, lime, cobalt, amber]} seed={12} />
      <div style={{...center, opacity: fadeOut, justifyContent: 'center'}}>
        <Bloom threshold={0.72} radius={22} intensity={0.8}>
          <div style={{...center, paddingBottom: 90}}>
            <KineticHeadline text={'Make it\n*move.*'} start={6} fontSize={250} align="center" fontFamily={F.sans} fontWeight={900} emphasisColor={vermilion} emphasisFont={F.serif} emphasisItalic tracking="-0.05em" lineHeight={0.95} />
          </div>
        </Bloom>
        <div style={{position: 'absolute', top: 842, left: 0, right: 0}}>
          <CharAnimator text="PREMIUM MOTION LIBRARY · v1.0" preset="elasticPop" delay={34} stagger={1.2} duration={26} fontSize={26} fontFamily={F.mono} fontWeight={700} letterSpacing="0.2em" align="center" color={rgba(paper, 0.85)} />
        </div>
      </div>
      <LensFlareStreak source={{x: 1330, y: 420}} start={40} duration={36} intensity={0.8} />
      <LightLeakOverlay start={0} duration={34} intensity={0.55} peak={0.2} />
      <AbsoluteFill style={{background: ink, opacity: 1 - fadeOut}} />
    </Stage>
  );
};
void lerp; void DOFLayer; void DepthOfField;
