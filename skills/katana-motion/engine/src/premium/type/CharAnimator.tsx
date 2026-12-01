/**
 * CharAnimator — After Effects "text animator + range selector" engine.
 *
 * Technique (pro reference): AE Animate-Text → Range Selector (Start/End/Offset, Shape = smoothstep,
 * Based On = Characters, Randomize Order). Every glyph gets its own delay = orderIndex × stagger and
 * runs the same from→to property set through an eased window. Easing with overshoot (outBack/elastic)
 * pushes values past `to`, which is what gives the 5–10 % settle.
 *
 * Props (defaults in brackets):
 *  text            string ("\n" makes lines)
 *  preset          riseFade|blurIn|slamStack|waveIn|scrambleResolve|splitFlap|elasticPop|trackingIn
 *  delay [0]       frame the first glyph starts (relative to the parent Sequence)
 *  stagger [2]     frames between glyph starts
 *  duration [18]   frames each glyph takes
 *  order [forward] forward | reverse | center | edges | random (seeded)
 *  seed [1]        for order=random + scramble characters
 *  from / to       per-glyph {opacity,y,x,scale,rotate,blur,letterSpacing(em),color}
 *  ease            EaseKey | fn (default expoOut)
 *  scramble        'random' | 'cycle' (split-flap) — glyph shows noise until its window resolves
 *  outAt           frame the exit starts (glyphs animate back to `from`), outStagger [1], outDuration [10]
 *  fontSize, fontFamily, fontWeight, color, lineHeight, align, letterSpacing, style
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {E, EaseKey, getEase, clamp, lerp, hash, seededShuffle, TOKENS} from '../core';

export type GlyphProps = {
  opacity?: number;
  y?: number;
  x?: number;
  scale?: number;
  rotate?: number;
  rotateX?: number;
  blur?: number;
  /** em */
  letterSpacing?: number;
  color?: string;
};
export type CharOrder = 'forward' | 'reverse' | 'center' | 'edges' | 'random';
export type PresetName =
  | 'riseFade'
  | 'blurIn'
  | 'slamStack'
  | 'waveIn'
  | 'scrambleResolve'
  | 'splitFlap'
  | 'elasticPop'
  | 'trackingIn';

export type CharPreset = {
  from: GlyphProps;
  to?: GlyphProps;
  stagger: number;
  duration: number;
  order?: CharOrder;
  ease?: EaseKey | ((t: number) => number);
  scramble?: 'random' | 'cycle';
};

const OFF: GlyphProps = {opacity: 1, y: 0, x: 0, scale: 1, rotate: 0, rotateX: 0, blur: 0, letterSpacing: 0};

/** The eight house presets. Spread into CharAnimator or read for custom builds. */
export const charPresets: Record<PresetName, CharPreset> = {
  riseFade: {from: {opacity: 0, y: 46}, stagger: 2, duration: 20, ease: 'expoOut'},
  blurIn: {from: {opacity: 0, blur: 26, scale: 1.12, y: 8}, stagger: 2, duration: 22, ease: 'quartOut'},
  slamStack: {from: {opacity: 0, scale: 2.6, y: -40, blur: 10}, stagger: 3, duration: 10, ease: E.backOut(0.9) as never},
  waveIn: {from: {opacity: 0, y: 70, rotate: -14}, stagger: 2, duration: 26, ease: E.backOut(1.5) as never, order: 'forward'},
  scrambleResolve: {from: {opacity: 1}, stagger: 2, duration: 22, ease: 'linear', scramble: 'random'},
  splitFlap: {from: {opacity: 1}, stagger: 3, duration: 20, ease: 'linear', scramble: 'cycle'},
  elasticPop: {from: {opacity: 0, scale: 0, y: 24}, stagger: 3, duration: 30, ease: E.elasticOut(0.5) as never},
  trackingIn: {from: {opacity: 0, letterSpacing: 0.55, blur: 12}, stagger: 1, duration: 34, ease: 'expoOut', order: 'center'},
};

export type CharAnimatorProps = {
  text: string;
  preset?: PresetName;
  delay?: number;
  stagger?: number;
  duration?: number;
  order?: CharOrder;
  seed?: number;
  from?: GlyphProps;
  to?: GlyphProps;
  ease?: EaseKey | ((t: number) => number);
  scramble?: 'random' | 'cycle';
  scrambleChars?: string;
  outAt?: number;
  outStagger?: number;
  outDuration?: number;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: number | string;
  color?: string;
  lineHeight?: number;
  align?: 'left' | 'center' | 'right';
  letterSpacing?: string | number;
  style?: React.CSSProperties;
  /** Colour override per word index (e.g. emphasis). */
  wordColors?: Record<number, string>;
};

const CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@*+=?';

export const CharAnimator: React.FC<CharAnimatorProps> = ({
  text,
  preset = 'riseFade',
  delay = 0,
  stagger,
  duration,
  order,
  seed = 1,
  from,
  to,
  ease,
  scramble,
  scrambleChars = CHARSET,
  outAt,
  outStagger = 1,
  outDuration = 10,
  fontSize = 120,
  fontFamily = TOKENS.sans,
  fontWeight = 800,
  color = TOKENS.paper,
  lineHeight = 1.02,
  align = 'left',
  letterSpacing = '-0.02em',
  style,
  wordColors,
}) => {
  const frame = useCurrentFrame();
  const p = charPresets[preset];
  const st = stagger ?? p.stagger;
  const dur = duration ?? p.duration;
  const ord = order ?? p.order ?? 'forward';
  const fromV = {...OFF, ...p.from, ...from};
  const toV = {...OFF, ...p.to, ...to};
  const easeFn = getEase(ease ?? p.ease);
  const scr = scramble ?? p.scramble;

  // flatten into glyph records (keeping word grouping for wrapping)
  const lines = text.split('\n');
  type G = {ch: string; gi: number; word: number};
  const words: G[][][] = [];
  let gi = 0, wi = 0;
  for (const ln of lines) {
    const ws: G[][] = [];
    for (const w of ln.split(' ')) {
      ws.push(w.split('').map((ch) => ({ch, gi: gi++, word: wi})));
      wi++;
    }
    words.push(ws);
  }
  const total = gi;
  const orderIdx = React.useMemo(() => {
    const idx = Array.from({length: total}, (_, i) => i);
    if (ord === 'reverse') return idx.map((i) => total - 1 - i);
    if (ord === 'center') {
      const c = (total - 1) / 2;
      const sorted = idx.slice().sort((a, b) => Math.abs(a - c) - Math.abs(b - c) || a - b);
      const rank = new Array<number>(total);
      sorted.forEach((g, r) => (rank[g] = r));
      return rank;
    }
    if (ord === 'edges') {
      const c = (total - 1) / 2;
      const sorted = idx.slice().sort((a, b) => Math.abs(b - c) - Math.abs(a - c) || a - b);
      const rank = new Array<number>(total);
      sorted.forEach((g, r) => (rank[g] = r));
      return rank;
    }
    if (ord === 'random') {
      const sh = seededShuffle(idx, seed);
      const rank = new Array<number>(total);
      sh.forEach((g, r) => (rank[g] = r));
      return rank;
    }
    return idx;
  }, [total, ord, seed]);

  const renderGlyph = (g: G) => {
    const k = orderIdx[g.gi];
    const raw = (frame - delay - k * st) / dur;
    const rc = clamp(raw);
    const pe = easeFn(rc);
    let outP = 0;
    if (outAt !== undefined) outP = E.quartInOut(clamp((frame - outAt - k * outStagger) / outDuration));
    const v = (key: keyof GlyphProps) => {
      const a = fromV[key] as number, b = toV[key] as number;
      const inV = lerp(a, b, pe);
      return outP > 0 ? lerp(inV, a, outP) : inV;
    };
    const opacity = clamp(v('opacity'));
    const blur = Math.max(0, v('blur') ?? 0);
    const ls = v('letterSpacing') ?? 0;
    let ch = g.ch;
    let flip = 0;
    if (scr && ch !== ' ' && raw > 0 && raw < 1 && outP === 0) {
      if (scr === 'random') {
        const tick = Math.floor(frame / 2);
        ch = scrambleChars[Math.floor(hash(g.gi, seed, tick) * scrambleChars.length)];
      } else {
        // split-flap: step through the charset in order and land on the target glyph
        const target = Math.max(0, scrambleChars.indexOf(ch.toUpperCase()));
        const steps = 5 + (g.gi % 4) * 2;
        const f = rc * steps;
        const stepI = Math.floor(f);
        ch = scrambleChars[(target - (steps - stepI) + scrambleChars.length * 4) % scrambleChars.length];
        flip = f - stepI; // 0..1 inside one tick
      }
    }
    const hidden = scr && raw <= 0 && ch !== ' ';
    const col = wordColors?.[g.word] ?? undefined;
    const tf = [
      `translate(${v('x')}px, ${v('y')}px)`,
      `rotate(${v('rotate')}deg)`,
      `scale(${Math.max(0, v('scale'))})`,
      flip > 0 || v('rotateX') ? `rotateX(${(v('rotateX') ?? 0) + (flip > 0 ? -86 * (1 - E.expoOut(flip)) : 0)}deg)` : '',
    ].join(' ');
    return (
      <span
        key={g.gi}
        style={{
          display: 'inline-block',
          whiteSpace: 'pre',
          opacity: hidden ? 0 : opacity,
          transform: tf,
          transformOrigin: '50% 60%',
          filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
          marginRight: ls ? `${ls}em` : undefined,
          color: col,
          willChange: 'transform',
          // keep a fixed advance for scrambled glyphs so lines don't jitter
          minWidth: scr && raw > 0 && raw < 1 ? '0.62em' : undefined,
          textAlign: 'center',
        }}
      >
        {ch}
      </span>
    );
  };

  return (
    <div
      style={{
        fontFamily,
        fontWeight: fontWeight as never,
        fontSize,
        lineHeight,
        color,
        textAlign: align,
        letterSpacing,
        ...style,
      }}
    >
      {words.map((ws, li) => (
        <div key={li}>
          {ws.map((w, wj) => (
            <React.Fragment key={wj}>
              <span style={{display: 'inline-block', whiteSpace: 'nowrap'}}>{w.map(renderGlyph)}</span>
              {wj < ws.length - 1 ? <span style={{display: 'inline-block', width: '0.26em'}} /> : null}
            </React.Fragment>
          ))}
        </div>
      ))}
    </div>
  );
};

