/**
 * text.tsx — per-scene text layers (headline/sub/tag/cta) placed inside the format's safe zone, + built-in text animations.
 * Layout is stable: every item reserves its final size (hidden sizer) so nothing jumps when items appear.
 */
import React from 'react';
import {interpolate, Sequence, useCurrentFrame} from 'remotion';
import {fitText} from '@remotion/layout-utils';
import {anim, ease} from '../lib/motion';
import type {TextItem} from './spec';
import {SafeBox, useFilm, useScene} from './context';
import {traitsOf} from './fonts';
import {getTextAnim, type TextAnimProps} from './adapters';

// ---------- built-in animations ----------
const T: React.FC<TextAnimProps & {extra?: React.CSSProperties; children?: React.ReactNode}> = ({content, style, extra, children}) => (
  <div style={{...style, ...extra}}>{children ?? content}</div>
);
const cl = (v: number) => Math.max(0, Math.min(1, v));

export const TextNone: React.FC<TextAnimProps> = (p) => <T {...p} extra={{opacity: p.frame >= 0 ? 1 : 0}} />;
export const TextFade: React.FC<TextAnimProps> = (p) => <T {...p} extra={{opacity: cl(p.frame / 8)}} />;
export const TextPop: React.FC<TextAnimProps> = (p) => {
  const s = anim(p.frame, [0.6, 1], [0, 9], ease.easeOutBack);
  return <T {...p} extra={{opacity: cl(p.frame / 4), transform: `scale(${s})`, transformOrigin: 'left center'}} />;
};
export const TextSlam: React.FC<TextAnimProps> = (p) => {
  const f = p.frame;
  const s = f < 0 ? 1.3 : interpolate(f, [0, 2, 4, 6], [1.3, 0.9, 1.06, 1], {extrapolateRight: 'clamp'});
  return <T {...p} extra={{opacity: f >= 0 ? 1 : 0, transform: `scale(${s})`, transformOrigin: 'left center'}} />;
};
export const TextSlideUp: React.FC<TextAnimProps> = (p) => {
  const t = p.ease(cl(p.frame / 14));
  return <T {...p} extra={{opacity: cl(p.frame / 6), transform: `translateY(${(1 - t) * 0.6}em)`}} />;
};
export const TextMask: React.FC<TextAnimProps> = (p) => {
  const t = p.ease(cl(p.frame / 16));
  return (
    <div style={{overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em'}}>
      <div style={{...p.style, transform: `translateY(${(1 - t) * 105}%)`}}>{p.content}</div>
    </div>
  );
};
export const TextType: React.FC<TextAnimProps> = (p) => {
  const per = p.content.length > 24 ? 1 : 2;
  const n = Math.max(0, Math.min(p.content.length, Math.floor(p.frame / per)));
  const caret = p.frame >= 0 && n < p.content.length;
  return (
    <div style={p.style}>
      {p.content.slice(0, n)}
      {caret && <span style={{display: 'inline-block', width: '0.5em', height: '0.9em', background: p.accent, verticalAlign: '-0.1em'}} />}
    </div>
  );
};
export const TextTracking: React.FC<TextAnimProps> = (p) => {
  const t = p.ease(cl(p.frame / 28));
  const ls = 0.3 + (0.04 - 0.3) * t;
  return <T {...p} extra={{opacity: cl(p.frame / 14), letterSpacing: `${ls}em`}} />;
};
export const TextWordStagger: React.FC<TextAnimProps> = (p) => {
  const words = p.content.split(' ');
  return (
    <div style={p.style}>
      {words.map((w, i) => {
        const t = p.ease(cl((p.frame - i * 3) / 10));
        return (
          <span key={i} style={{display: 'inline-block', opacity: t, transform: `translateY(${(1 - t) * 0.5}em)`, marginRight: '0.28em'}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

export const BUILTIN_TEXT_ANIMS: Record<string, React.ComponentType<TextAnimProps>> = {
  none: TextNone,
  fade: TextFade,
  pop: TextPop,
  slam: TextSlam,
  'slide-up': TextSlideUp,
  mask: TextMask,
  type: TextType,
  tracking: TextTracking,
  'word-stagger': TextWordStagger,
};

// ---------- layout ----------
const fitCache = new Map<string, number>();
const fitSize = (text: string, family: string, weight: number, within: number, fallback: number): number => {
  const key = `${text}|${family}|${weight}|${Math.round(within)}`;
  const hit = fitCache.get(key);
  if (hit) return hit;
  let v = fallback;
  try {
    v = fitText({text, withinWidth: within, fontFamily: family, fontWeight: String(weight)}).fontSize;
  } catch {
    v = fallback;
  }
  fitCache.set(key, v);
  return v;
};

const DEFAULT_POS: Record<TextItem['role'], 'top' | 'center' | 'bottom'> = {tag: 'top', headline: 'bottom', sub: 'bottom', cta: 'bottom'};

export const TextLayers: React.FC<{items: TextItem[]; shadow?: boolean}> = ({items, shadow}) => {
  const frame = useCurrentFrame();
  const F = useFilm();
  const S = useScene();
  const {u, safe, fonts, fps} = F;
  const c = S.colors;
  const beatsRel = (start: number) => Array.from({length: Math.ceil(S.timing.beats) + 1}, (_, k) => S.beatAt(k) - start).filter((b) => b >= 0);
  const longest = (s: string) => s.split(/\s+/).reduce((a, w) => (w.length > a.length ? w : a), '');

  const nodes = items.map((it, i) => {
    const role = it.role;
    const startFrame = 'beat' in it.at ? S.beatAt(it.at.beat) : Math.round(it.at.sec * fps);
    const endFrame = it.holdBeats ? ('beat' in it.at ? S.beatAt(it.at.beat + it.holdBeats) : startFrame + Math.round(it.holdBeats * F.fpb)) : Infinity;
    const local = frame - startFrame;
    const visible = frame >= startFrame && frame < endFrame;
    const dTraits = traitsOf(fonts.display);
    const bTraits = traitsOf(fonts.body);
    const mult = it.size ?? 1;
    let fontFamily = fonts.display;
    let fontWeight = dTraits.displayWeight;
    let fs = 0.095 * u * mult;
    let upper = dTraits.upper;
    let lh = 1;
    let ls = '-0.01em';
    let color = F.color(it.color, c) ?? c.fg;
    const chrome: React.CSSProperties = {};
    if (role === 'sub') {
      fontFamily = fonts.body; fontWeight = bTraits.bodyWeight + 100; fs = 0.04 * u * mult; upper = false; lh = 1.25; ls = '0';
      color = F.color(it.color, c) ?? c.fg;
    } else if (role === 'tag') {
      fontFamily = fonts.mono; fontWeight = 700; fs = 0.026 * u * mult; upper = true; ls = '0.08em';
      color = F.color(it.color, c) ?? c.bg;
      Object.assign(chrome, {background: c.fg, padding: `${fs * 0.35}px ${fs * 0.7}px`, borderRadius: 4});
    } else if (role === 'cta') {
      fontFamily = fonts.display; fs = 0.04 * u * mult; upper = true; ls = '0.02em';
      color = F.color(it.color, c) ?? c.onAccent;
      Object.assign(chrome, {background: c.accent, padding: `${fs * 0.45}px ${fs * 1.1}px`, borderRadius: 999});
    } else {
      lh = 0.98;
      const shown = upper ? it.content.toUpperCase() : it.content;
      fs = Math.min(fs, fitSize(longest(shown), fontFamily, fontWeight, safe.w - 4, fs) * 0.98);
    }
    let display = upper ? it.content.toUpperCase() : it.content;
    // char:* animators lay glyphs out themselves: keep them on ONE line, fitted to the safe width, so the reserved
    // (sizer) box and the animated copy have identical height and stacked roles never overlap
    const oneLine = it.anim.startsWith('char:');
    if (oneLine) {
      display = display.replace(/\s+/g, ' ');
      fs = Math.min(fs, fitSize(display, fontFamily, fontWeight, (safe.w - 4) * 0.96, fs) * 0.98);
    }
    const style: React.CSSProperties = {
      fontFamily, fontWeight, fontSize: fs, lineHeight: lh, letterSpacing: ls, color,
      textAlign: it.align ?? 'left', textTransform: 'none', margin: 0, boxSizing: 'border-box',
      textShadow: shadow ? '0 2px 18px rgba(0,0,0,0.45)' : undefined,
      overflowWrap: 'break-word',
      ...(oneLine ? {whiteSpace: 'nowrap' as const} : {}),
    };
    const Anim = getTextAnim(it.anim);
    const align = it.align ?? 'left';
    const pos = it.pos ?? DEFAULT_POS[role];
    const node = (
      <div
        key={i}
        style={{
          alignSelf: align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center',
          maxWidth: '100%',
          visibility: visible ? 'visible' : 'hidden',
          opacity: chrome.background ? Math.max(0, Math.min(1, local / 5)) : 1,
          ...chrome,
        }}
      >
        <div style={{position: 'relative'}}>
          <div style={{...style, visibility: 'hidden'}}>{it.anim === 'kinetic' ? display.replace(/\*/g, '') : display}</div>
          <div style={{position: 'absolute', left: 0, top: 0, minWidth: '100%', width: 'max-content'}}>
            <Sequence from={Math.max(0, startFrame)} layout="none">
              <Anim content={display} frame={local} fps={fps} durationFrames={Math.max(1, endFrame - startFrame)} ease={F.ease} style={style} color={color} accent={c.accent} role={role} pos={pos} beats={beatsRel(startFrame)} />
            </Sequence>
          </div>
        </div>
      </div>
    );
    return {pos, node};
  });
  const region = (p: 'top' | 'center' | 'bottom') => nodes.filter((n) => n.pos === p).map((n) => n.node);
  const col = (justify: string, grow = 0): React.CSSProperties => ({display: 'flex', flexDirection: 'column', gap: 0.02 * u, justifyContent: justify, flex: grow, minHeight: 0});
  return (
    <SafeBox style={{display: 'flex', flexDirection: 'column', justifyContent: 'space-between', pointerEvents: 'none'}}>
      <div style={col('flex-start')}>{region('top')}</div>
      <div style={col('center', 1)}>{region('center')}</div>
      <div style={col('flex-end')}>{region('bottom')}</div>
    </SafeBox>
  );
};
