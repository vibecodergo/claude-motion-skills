/**
 * scenes.tsx — scene components of the registry. Each one wraps an existing src/styles component and takes its
 * colours / fonts / safe zone / beat grid from FilmContext + SceneContext (so it is on-brand automatically).
 * Local frame 0 of every scene = its nominal start on the beat grid (the renderer shifts time for the transition lead).
 */
import React from 'react';
import {AbsoluteFill, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {anim, ease} from '../lib/motion';
import {BigWordSlam} from '../styles/type/BigWordSlam';
import {SwissGridSlide} from '../styles/type/SwissGridSlide';
import {MaskReveal} from '../styles/type/MaskReveal';
import {WordByWord} from '../styles/type/WordByWord';
import {Typewriter} from '../styles/type/Typewriter';
import {TrackingClose} from '../styles/type/TrackingClose';
import {CounterNumber} from '../styles/type/CounterNumber';
import {DataBars} from '../styles/ui/DataBars';
import {SaaSCards, type SaaSCard} from '../styles/ui/SaaSCards';
import {DeviceFrame} from '../styles/ui/DeviceFrame';
import {EndCard} from '../styles/ui/EndCard';
import {PaperCut, type PaperShape} from '../styles/graphic/PaperCut';
import {BauhausBuild} from '../styles/graphic/BauhausBuild';
import {MemphisPop} from '../styles/graphic/MemphisPop';
import {RisoLayers} from '../styles/graphic/RisoLayers';
import {SwissIcons} from '../styles/graphic/SwissIcons';
import {Clip} from '../styles/footage/Clip';
import {ZineThreshold} from '../styles/effects/ZineThreshold';
import {LineBoil} from '../styles/effects/LineBoil';
import {alpha, mix, SafeBox, useFilm, useScene} from './context';
import {traitsOf} from './fonts';

/** Moves content that is centred on the full frame to the centre of the safe zone. */
const CenterShift: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {safe, width, height} = useFilm();
  const dx = safe.x + safe.w / 2 - width / 2;
  const dy = safe.y + safe.h / 2 - height / 2;
  return <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px)`}}>{children}</AbsoluteFill>;
};
const longestWord = (words: string[]) => Math.max(1, ...words.flatMap((w) => w.split(/\s+/).map((x) => x.length)));
const maxLen = (lines: string[]) => Math.max(1, ...lines.map((l) => l.length));

// ───────────────────────── hook-word-slam ─────────────────────────
export const HookWordSlam: React.FC<{words: string[]; beatsPerWord: number; bleed: boolean; blocks?: boolean}> = ({words, beatsPerWord, bleed, blocks = false}) => {
  const F = useFilm();
  const S = useScene();
  const c = S.colors;
  // fit so the slam overshoot (130%) and the global punch-in (≈110%) still stay inside the frame; bleed:true opts out
  const symSafe = F.width - 2 * Math.max(F.safe.left, F.safe.right);
  const fitW = bleed ? F.width - 2 * 0.04 * F.u : Math.min(symSafe, (F.width * 0.97) / (1.3 * 1.12 * 1.04));
  const padding = (F.width - fitW) / 2;
  // default: the background stays on the scene colour and only the TEXT changes colour; `blocks: true` restores full-screen colour blocks
  // (accent / ink backgrounds held for a whole beat = 0.5 s white/lime screens, which read as flicker on dark pieces)
  const pairs: [string, string][] = blocks
    ? [[c.bg, c.fg], [c.accent === c.bg ? c.fg : c.accent, c.onAccent], [c.fg, c.bg]]
    : [[c.bg, c.fg], [c.bg, c.accent === c.bg ? c.fg : c.accent], [c.bg, c.fg]];
  return (
    <AbsoluteFill>
      {words.map((w, i) => {
        const from = S.beatAt(i * beatsPerWord);
        const next = i < words.length - 1 ? S.beatAt((i + 1) * beatsPerWord) : S.frames + S.timing.tail + 60;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, next - from)}>
            <BigWordSlam words={[w]} bpm={F.bpm} colors={[pairs[i % 3]]} padding={padding} maxFontSize={F.height * 0.5} invertFrames={blocks ? 2 : i === 0 || F.spec.identity.flash !== 'full' ? 0 : 1} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────────────────────── kinetic-swiss ─────────────────────────
const Rule: React.FC<{color: string; delay?: number; width: number}> = ({color, delay = 0, width}) => {
  const f = useCurrentFrame();
  return <div style={{height: 10, background: color, width: anim(f, [0, width], [delay, delay + 20], ease.easeInOutQuart)}} />;
};

export const KineticSwiss: React.FC<{mode: 'grid' | 'statement'; words: string[]; lines: string[]; accentDot: boolean; cols?: number[]; fontScale: number}> = ({mode, words, lines, accentDot, cols, fontScale}) => {
  const F = useFilm();
  const S = useScene();
  const c = S.colors;
  const f = useCurrentFrame();
  const {safe, width, u} = F;
  const dot = (
    accentDot && (
      <div style={{position: 'absolute', right: width - (safe.x + safe.w), top: safe.y, width: u * 0.1, height: u * 0.1, borderRadius: '50%', background: c.accent, transform: `scale(${anim(f, [0, 1], [0, 12], ease.easeOutBack)})`}} />
    )
  );
  if (mode === 'statement') {
    const fs = Math.min(0.12 * u * fontScale, safe.w / (maxLen(lines) * 0.56));
    return (
      <AbsoluteFill>
        <SafeBox style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
          <Rule color={c.accent} width={safe.w} />
          <div style={{height: u * 0.045}} />
          <MaskReveal lines={lines} fontSize={fs} color={c.fg} accent={c.accent} family={F.fonts.body} />
          <div style={{height: u * 0.045}} />
          <Rule color={c.fg} delay={14} width={safe.w} />
        </SafeBox>
        {dot}
      </AbsoluteFill>
    );
  }
  const margin = safe.left;
  const colW = (width - margin * 2) / 12;
  const rowGap = 0.98;
  const fs = Math.min(0.2 * u * fontScale, safe.w / (longestWord(words) * 0.72), (safe.h * 0.92) / (words.length * rowGap));
  const req = cols ?? words.map((_, i) => [0, 2, 1, 4, 0, 3][i % 6]);
  const safeRight = safe.x + safe.w;
  const fitted = words.map((w, i) => {
    const wordW = w.length * 0.72 * fs;
    const maxCol = Math.floor((safeRight - wordW - margin) / colW);
    return Math.max(0, Math.min(req[i] ?? 0, maxCol));
  });
  const block = words.length * fs * rowGap;
  const shift = safe.y + Math.max(0, (safe.h - block) / 2) - margin;
  return (
    <AbsoluteFill>
      {Array.from({length: 13}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: margin + i * colW, top: 0, bottom: 0, width: 2, background: alpha(c.fg, 0.12), opacity: anim(f, [0, 1], [0, 12 + i], ease.easeOutExpo)}} />
      ))}
      <AbsoluteFill style={{transform: `translateY(${shift}px)`}}>
        <SwissGridSlide words={words} cols={fitted} color={c.fg} fontSize={fs} margin={margin} rowGap={rowGap} stagger={2} showGrid={false} />
      </AbsoluteFill>
      {dot}
    </AbsoluteFill>
  );
};

// ───────────────────────── manifesto ─────────────────────────
export const Manifesto: React.FC<{words: string[]; wordsPerCut: number; beatsPerCut: number; accentLast: boolean}> = ({words, wordsPerCut, beatsPerCut, accentLast}) => {
  const F = useFilm();
  const S = useScene();
  const c = S.colors;
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += wordsPerCut) chunks.push(words.slice(i, i + wordsPerCut).join(' '));
  const inset = 0.055 * F.u;
  const innerW = F.width - 2 * inset - 80 - (F.width - F.safe.x - F.safe.w - inset > 0 ? 0 : 0);
  const fs = Math.min(0.17 * F.u, innerW / (longestWord(chunks) * 0.72));
  return (
    <AbsoluteFill>
      {chunks.map((t, i) => {
        const from = S.beatAt(i * beatsPerCut);
        const next = i < chunks.length - 1 ? S.beatAt((i + 1) * beatsPerCut) : S.frames + S.timing.tail + 60;
        const last = accentLast && i === chunks.length - 1;
        return (
          <Sequence key={i} from={from} durationInFrames={Math.max(1, next - from)}>
            <WordByWord words={[t]} bg={c.fg} windowBg={last ? c.accent : c.bg} fg={last ? c.onAccent : c.fg} radius={0.06 * F.u} windowInset={inset} fontSize={fs} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────────────────────── typewriter ─────────────────────────
export const TypewriterScene: React.FC<{lines: string[]; prompt: string; title: string}> = ({lines, prompt, title}) => {
  const F = useFilm();
  const S = useScene();
  const c = S.colors;
  const pad = 0.04 * F.u;
  const text = lines.map((l, i) => (i === 0 ? prompt : '') + l).join('\n');
  const typeFrames = Math.round(S.frames * 0.7);
  const charEvery = Math.max(1, Math.floor(typeFrames / text.length));
  const fs = Math.min(0.052 * F.u, (F.safe.w - 2 * pad - 4) / (maxLen(text.split('\n')) * 0.62));
  const f = useCurrentFrame();
  return (
    <SafeBox style={{display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
      <div style={{border: `2px solid ${alpha(c.fg, 0.25)}`, borderRadius: 0.02 * F.u, padding: pad, background: alpha(c.fg, 0.05), opacity: anim(f, [0, 1], [0, 6]), transform: `translateY(${anim(f, [24, 0], [0, 14], ease.easeOutExpo)}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 0.012 * F.u, marginBottom: pad * 0.8, fontFamily: F.fonts.mono, fontSize: fs * 0.55, color: c.muted, textTransform: 'uppercase', letterSpacing: '0.1em'}}>
          {[c.accent, c.muted, c.muted].map((col, i) => <div key={i} style={{width: fs * 0.4, height: fs * 0.4, borderRadius: '50%', background: col}} />)}
          <span style={{marginLeft: fs * 0.3}}>{title}</span>
        </div>
        <Typewriter text={text} charEvery={charEvery} color={c.fg} cursorColor={c.accent} fontSize={fs} delay={S.beatAt(0.5)} />
      </div>
    </SafeBox>
  );
};

// ───────────────────────── luxury-title ─────────────────────────
export const LuxuryTitle: React.FC<{text: string; subtitle: string}> = ({text, subtitle}) => {
  const F = useFilm();
  const S = useScene();
  const c = S.colors;
  const f = useCurrentFrame();
  const fs = Math.min(0.1 * F.u, F.safe.w / (text.length * 0.97));
  const dur = Math.max(24, Math.round(S.frames * 0.65));
  const rule = anim(f, [0, 0.16 * F.u], [4, 4 + dur * 0.6], ease.easeInOutQuart);
  const gap = fs * 0.9 + (subtitle ? fs * 0.25 + fs * 0.16 : 0);
  return (
    <CenterShift>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
        <div style={{position: 'absolute', top: '50%', marginTop: -gap - 6, width: rule, height: 2, background: c.accent}} />
        <div style={{position: 'absolute', top: '50%', marginTop: gap, width: rule, height: 2, background: c.accent}} />
      </AbsoluteFill>
      <TrackingClose text={text} subtitle={subtitle || undefined} color={c.fg} fontSize={fs} from={0.18} to={0.08} duration={dur} delay={4} />
    </CenterShift>
  );
};

// ───────────────────────── counter-stat ─────────────────────────
export const CounterStat: React.FC<{value: number; from: number; prefix: string; suffix: string; decimals: number; label: string; caption: string; align: 'left' | 'center'; numberColor: 'accent' | 'fg'}> = ({value, from, prefix, suffix, decimals, label, caption, align, numberColor}) => {
  const F = useFilm();
  const S = useScene();
  const c = S.colors;
  const f = useCurrentFrame();
  const chars = (prefix + value.toLocaleString('en-US', {minimumFractionDigits: decimals, maximumFractionDigits: decimals}) + suffix).length;
  const fs = Math.min(0.4 * F.u, F.safe.w / (chars * 0.6));
  const tr = traitsOf(F.fonts.display);
  const dur = Math.round(S.frames * 0.6);
  const barW = anim(f, [0, F.safe.w * (align === 'center' ? 0.4 : 0.25)], [6, 6 + dur * 0.5], ease.easeInOutQuart);
  const ai = align === 'center' ? 'center' : 'flex-start';
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', right: -F.u * 0.25, top: F.safe.y + F.safe.h * 0.5 - F.u * 0.55, width: F.u * 1.1, height: F.u * 1.1, borderRadius: '50%', border: `${F.u * 0.05}px solid ${alpha(c.fg, 0.2)}`, transform: `scale(${anim(f, [0.7, 1], [0, 18], ease.easeOutExpo)})`}} />
    <SafeBox style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: ai}}>
      {caption && <div style={{fontFamily: F.fonts.mono, fontSize: 0.03 * F.u, color: c.muted, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 0.02 * F.u, opacity: anim(f, [0, 1], [0, 8])}}>{caption}</div>}
      <CounterNumber from={from} to={value} start={2} duration={dur} decimals={decimals} prefix={prefix} suffix={suffix} fontSize={fs} color={numberColor === 'accent' ? c.accent : c.fg} family={F.fonts.display} weight={tr.displayWeight} style={{textShadow: 'none'}} />
      <div style={{height: 0.03 * F.u}} />
      <div style={{height: 10, width: barW, background: numberColor === 'accent' ? c.fg : c.accent}} />
      <div style={{height: 0.03 * F.u}} />
      <MaskReveal lines={[label]} fontSize={Math.min(0.06 * F.u, F.safe.w / (label.length * 0.52))} color={c.fg} weight={700} family={F.fonts.body} delay={S.beatAt(1)} align={align} />
    </SafeBox>
    </AbsoluteFill>
  );
};

// ───────────────────────── data-bars ─────────────────────────
export const DataBarsScene: React.FC<{data: {label: string; value: number}[]; title: string[]; prefix: string; suffix: string}> = ({data, title, prefix, suffix}) => {
  const F = useFilm();
  const S = useScene();
  const c = S.colors;
  const h = Math.min(F.safe.h * 0.45, F.safe.w * 0.6);
  const fs = Math.min(0.09 * F.u, F.safe.w / (maxLen(title) * 0.56));
  return (
    <SafeBox style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 0.03 * F.u}}>
      {title.length > 0 && <MaskReveal lines={title} fontSize={fs} color={c.fg} weight={900} family={F.fonts.display} />}
      <DataBars data={data} color={c.fg} highlightColor={c.accent} fg={c.fg} width={F.safe.w} height={h} suffix={suffix} prefix={prefix} delay={S.beatAt(0.5)} />
    </SafeBox>
  );
};

// ───────────────────────── saas-cards ─────────────────────────
const MiniUI: React.FC<{title: string}> = ({title}) => {
  const f = useCurrentFrame();
  const F = useFilm();
  const c = useScene().colors;
  return (
    <div style={{width: '100%', height: '100%', background: c.fg, padding: 24, boxSizing: 'border-box', fontFamily: F.fonts.body, color: c.bg}}>
      <div style={{height: 12, width: '40%', background: c.bg, opacity: 0.8, borderRadius: 6, marginTop: 56}} />
      <div style={{fontSize: 64, fontWeight: 900, marginTop: 20, letterSpacing: '-0.04em', lineHeight: 1}}>{title}</div>
      {[0, 1, 2, 3].map((i) => (
        <div key={i} style={{marginTop: 18, height: 96, borderRadius: 20, background: i === 1 ? c.accent : alpha(c.bg, 0.08), opacity: anim(f, [0, 1], [8 + i * 4, 20 + i * 4]), transform: `translateX(${anim(f, [60, 0], [8 + i * 4, 24 + i * 4])}px)`, padding: 18, boxSizing: 'border-box'}}>
          <div style={{height: 10, width: `${50 + i * 10}%`, background: i === 1 ? c.onAccent : c.bg, opacity: 0.7, borderRadius: 5}} />
          <div style={{height: 10, width: '30%', background: i === 1 ? c.onAccent : c.bg, opacity: 0.3, borderRadius: 5, marginTop: 12}} />
        </div>
      ))}
    </div>
  );
};

export const SaaSCardsScene: React.FC<{cards: SaaSCard[]; layout: 'stack' | 'split'; clickCard: number; clickBeat: number; deviceTitle: string}> = ({cards, layout, clickCard, clickBeat, deviceTitle}) => {
  const F = useFilm();
  const S = useScene();
  const c = S.colors;
  const f = useCurrentFrame();
  const cardW = Math.min(F.width * 0.78, 760);
  const split = layout === 'split';
  const dx = split ? F.safe.x + cardW / 2 - F.width / 2 : 0;
  const devW = Math.min(F.safe.h * 0.5, 400);
  const p = anim(f, [0, 1], [S.beatAt(0.5), S.beatAt(0.5) + 22], ease.easeOutExpo);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `translate(${dx}px, ${split ? 0 : F.safe.y + F.safe.h / 2 - F.height / 2}px)`}}>
        <SaaSCards cards={cards} accent={c.accent} cardBg={c.fg} fg={c.bg} muted={mix(c.bg, c.fg, 0.4)} clickAt={S.beatAt(clickBeat)} clickCard={Math.min(clickCard, cards.length - 1)} width={cardW} delay={0} />
      </AbsoluteFill>
      {split && (
        <div style={{position: 'absolute', right: F.width - (F.safe.x + F.safe.w), top: F.safe.y + (F.safe.h - ((devW - 32) * 19.5) / 9 - 32) / 2, opacity: p, transform: `translateY(${(1 - p) * 300}px)`}}>
          <DeviceFrame width={devW} rotate={-4} color={mix(c.bg, '#000000', 0.5)}>
            <MiniUI title={deviceTitle} />
          </DeviceFrame>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── graphic scenes ─────────────────────────
export const PaperCutScene: React.FC<{shapes?: (Omit<PaperShape, 'color'> & {color: string; delayBeat?: number})[]}> = ({shapes}) => {
  const F = useFilm();
  const S = useScene();
  const c = S.colors;
  const {safe, width, height} = F;
  const ex = (i: number) => F.color(`extra${i}`, c) ?? c.accent;
  const preset: (Omit<PaperShape, 'color'> & {color: string; delayBeat?: number})[] = [
    {kind: 'circle', x: 0.5, y: 0.4, size: 0.62, color: 'accent', delayBeat: 0},
    {kind: 'rect', x: 0.42, y: 0.74, size: 0.34, aspect: 2.0, rotate: -8, color: 'fg', delayBeat: 0.5},
    {kind: 'tri', x: 0.74, y: 0.62, size: 0.34, rotate: 12, color: 'extra0', delayBeat: 1},
    {kind: 'blob', x: 0.2, y: 0.22, size: 0.22, color: 'extra1', delayBeat: 1.5},
  ];
  const list = (shapes && shapes.length ? shapes : preset).map((s) => {
    const col = F.color(s.color, c) ?? (s.color.startsWith('extra') ? ex(0) : s.color);
    return {...s, color: col, x: (safe.x + s.x * safe.w) / width, y: (safe.y + s.y * safe.h) / height, delay: s.delay ?? (s.delayBeat !== undefined ? S.beatAt(s.delayBeat) : 0)} as PaperShape;
  });
  return <PaperCut shapes={list} jitter={5} on={2} />;
};

export const BauhausScene: React.FC<{}> = () => {
  const F = useFilm();
  const S = useScene();
  const c = S.colors;
  const size = Math.min(F.safe.w, F.safe.h) * 0.92;
  return (
    <CenterShift>
      <BauhausBuild colors={{circle: c.accent, bar: c.fg, tri: F.color('extra0', c) ?? c.fg, line: c.fg}} delay={S.beatAt(0)} size={size} />
    </CenterShift>
  );
};

export const MemphisScene: React.FC<{}> = () => {
  const F = useFilm();
  const c = useScene().colors;
  const ex = F.palette.extra;
  const pal = [c.accent, ex[0] ?? mix(c.accent, c.fg, 0.4), ex[1] ?? mix(c.accent, c.bg, 0.5), ex[2] ?? c.fg];
  return (
    <CenterShift>
      <MemphisPop palette={pal} shadowColor={c.fg} offset={Math.round(F.u * 0.013)} />
    </CenterShift>
  );
};

export const RisoScene: React.FC<{text: string}> = ({text}) => {
  const F = useFilm();
  const c = useScene().colors;
  const fs = Math.min(0.33 * F.u, F.safe.w / (text.length * 0.78));
  const inkB = F.palette.extra[0] ?? c.fg;
  return (
    <CenterShift>
      <RisoLayers
        inkA={c.accent}
        inkB={inkB}
        paper={c.bg}
        misregistration={Math.round(F.u * 0.006)}
        layerB={
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.fonts.display, fontSize: fs, fontWeight: traitsOf(F.fonts.display).displayWeight, color: 'currentColor', textTransform: 'uppercase', whiteSpace: 'nowrap'}}>
            {text}
          </div>
        }
      />
    </CenterShift>
  );
};

export const IconsScene: React.FC<{icons: string[]; labels: string[]}> = ({icons, labels}) => {
  const F = useFilm();
  const S = useScene();
  const c = S.colors;
  const f = useCurrentFrame();
  const gap = 0.04 * F.u;
  const size = Math.min(0.24 * F.u, (F.safe.w - gap * (icons.length - 1)) / icons.length);
  return (
    <CenterShift>
      <SwissIcons icons={icons} size={size} gap={gap} stroke={c.fg} strokeWidth={1.5} stagger={Math.max(3, Math.round(F.fpb / 2))} delay={S.beatAt(0)} />
      {labels.length > 0 && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <div style={{display: 'flex', gap, marginTop: size * 1.35}}>
            {icons.map((_, i) => (
              <div key={i} style={{width: size, textAlign: 'center', fontFamily: F.fonts.mono, fontSize: size * 0.12, color: c.fg, textTransform: 'uppercase', letterSpacing: '0.1em', opacity: anim(f, [0, 1], [8 + i * 6, 18 + i * 6])}}>
                {labels[i] ?? ''}
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}
    </CenterShift>
  );
};

// ───────────────────────── footage ─────────────────────────

/** Brand-coloured stand-in when a footage scene has no src: gradient plate, drifting light, a moving tower and a light sweep. */
export const Plate: React.FC<{seed: number; a: string; b: string; accent: string}> = ({seed, a, b, accent}) => {
  const f = useCurrentFrame();
  const {width, height, u} = useFilm();
  const t = f / 30 + seed;
  return (
    <AbsoluteFill style={{background: `linear-gradient(${165 + Math.sin(t * 0.8) * 18}deg, ${a}, ${b})`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: width * (0.5 + 0.22 * Math.sin(t * 1.1)) - u * 0.42, top: height * (0.38 + 0.06 * Math.cos(t * 0.9)) - u * 0.42, width: u * 0.84, height: u * 0.84, borderRadius: '50%', background: `radial-gradient(circle, ${accent} 0%, transparent 68%)`, opacity: 0.55}} />
      <div style={{position: 'absolute', left: width * (0.18 + 0.5 * ((t * 0.17) % 1)) , top: height * 0.22, width: u * 0.16, height: height * 0.6, background: '#000', opacity: 0.55, borderRadius: u * 0.02}} />
      <div style={{position: 'absolute', left: width * (0.62 - 0.4 * ((t * 0.11) % 1)), top: height * 0.4, width: u * 0.3, height: height * 0.42, background: '#000', opacity: 0.4, borderRadius: u * 0.03}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: height * 0.3, background: 'linear-gradient(to top, rgba(0,0,0,0.65), transparent)'}} />
      <div style={{position: 'absolute', top: -height * 0.2, bottom: -height * 0.2, width: u * 0.22, left: width * (((t * 0.35) % 1.6) - 0.3), background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)', transform: 'rotate(18deg)'}} />
    </AbsoluteFill>
  );
};
type Ramp = {startBeat: number; endBeat: number; rate: number};
const FootageSource: React.FC<{src?: string; startFrom: number; rate: number; seed: number; ramp?: Ramp; fit: 'cover' | 'contain'}> = ({src, startFrom, rate, seed, ramp, fit}) => {
  const F = useFilm();
  const S = useScene();
  const c = F.schemeColors('dark');
  if (!src) return <Plate seed={seed} a={mix(c.bg, '#000000', 0.25)} b={mix(c.bg, F.palette.accent, 0.35)} accent={F.palette.accent} />;
  return <Clip src={src} startFrom={startFrom} playbackRate={rate} objectFit={fit} speedRamp={ramp ? {slowStart: S.beatAt(ramp.startBeat), slowEnd: S.beatAt(ramp.endBeat), slowRate: ramp.rate} : undefined} />;
};

const useSegments = (cutEveryBeats: number) => {
  const S = useScene();
  if (!cutEveryBeats) return [{from: 0, dur: S.frames + S.timing.tail + 60, i: 0}];
  const n = Math.max(1, Math.ceil(S.timing.beats / cutEveryBeats));
  return Array.from({length: n}, (_, i) => {
    const from = S.beatAt(i * cutEveryBeats);
    const next = i < n - 1 ? S.beatAt((i + 1) * cutEveryBeats) : S.frames + S.timing.tail + 60;
    return {from, dur: Math.max(1, next - from), i};
  });
};

export const FootageScene: React.FC<{src?: string; inSec: number; rate: number; cutEveryBeats: number; inPoints: number[]; ramp?: Ramp; fit: 'cover' | 'contain'}> = ({src, inSec, rate, cutEveryBeats, inPoints, ramp, fit}) => {
  const F = useFilm();
  const S = useScene();
  const segs = useSegments(cutEveryBeats);
  return (
    <AbsoluteFill>
      {segs.map((s) => {
        const startSec = inPoints.length ? inPoints[s.i % inPoints.length] : inSec + s.i * cutEveryBeats * (60 / F.bpm) * rate;
        return (
          <Sequence key={s.i} from={s.from} durationInFrames={s.dur}>
            <FootageSource src={src} startFrom={Math.round(startSec * F.fps)} rate={rate} seed={S.index * 5 + s.i * 3.7} ramp={cutEveryBeats ? undefined : ramp} fit={fit} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export const ZineFootageScene: React.FC<{src?: string; inSec: number; rate: number; cutEveryBeats: number; inPoints: number[]; lightKey: 'accent' | 'paper'; doodles: boolean}> = ({src, inSec, rate, cutEveryBeats, inPoints, lightKey, doodles}) => {
  const F = useFilm();
  const S = useScene();
  const f = useCurrentFrame();
  const segs = useSegments(cutEveryBeats);
  const light = lightKey === 'accent' ? F.palette.accent : F.palette.bg;
  const dark = F.palette.ink;
  const boilR = F.u * 0.23;
  return (
    <AbsoluteFill>
      {segs.map((s) => {
        const startSec = inPoints.length ? inPoints[s.i % inPoints.length] : inSec + s.i * cutEveryBeats * (60 / F.bpm) * rate;
        return (
          <Sequence key={s.i} from={s.from} durationInFrames={s.dur}>
            <ZineThreshold threshold={[0.5, 0.42, 0.58][s.i % 3]} dark={dark} light={light}>
              <FootageSource src={src} startFrom={Math.round(startSec * F.fps)} rate={rate} seed={S.index * 5 + s.i * 3.7} fit="cover" />
            </ZineThreshold>
          </Sequence>
        );
      })}
      {doodles && (
        <LineBoil scale={Math.round(F.u * 0.008)} frequency={0.015}>
          <svg width={F.width} height={F.height}>
            <circle cx={F.width * (0.5 + 0.1 * Math.sin((f / 30) * 1.3))} cy={F.safe.y + F.safe.h * 0.42} r={boilR} fill="none" stroke={F.palette.bg} strokeWidth={F.u * 0.009} />
            <rect x={F.safe.x} y={F.safe.y} width={F.safe.w} height={F.safe.h} fill="none" stroke={F.palette.bg} strokeWidth={F.u * 0.005} />
          </svg>
        </LineBoil>
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── end-card ─────────────────────────
export const EndCardScene: React.FC<{}> = () => {
  const F = useFilm();
  const c = useScene().colors;
  const e = F.spec.endCard;
  return (
    <AbsoluteFill>
      {/* soft brand glow so the end card is never an empty frame while the logo scales in */}
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 45%, ${F.palette.accent}66 0%, ${F.palette.accent}22 40%, transparent 70%)`}} />
    <EndCard
      brandName={e.brand}
      cta={e.cta}
      url={e.url || undefined}
      bg="transparent"
      fg={c.fg}
      accent={F.palette.accent}
      accentText={c.onAccent === c.fg ? c.onAccent : c.onAccent}
      delay={0}
      logo={
        e.logoSrc ? (
          <Img src={staticFile(e.logoSrc)} style={{height: F.u * 0.14, objectFit: 'contain'}} />
        ) : (
          <div style={{fontFamily: F.fonts.display, fontWeight: traitsOf(F.fonts.display).displayWeight, fontSize: Math.min(0.22 * F.u, F.safe.w / (e.brand.length * 0.8)), color: c.fg, textTransform: traitsOf(F.fonts.display).upper ? 'uppercase' : 'none', whiteSpace: 'nowrap', lineHeight: 1}}>
            {e.brand}
            <span style={{color: F.palette.accent}}>.</span>
          </div>
        )
      }
    />
    </AbsoluteFill>
  );
};

export const SolidScene: React.FC<{}> = () => null;
