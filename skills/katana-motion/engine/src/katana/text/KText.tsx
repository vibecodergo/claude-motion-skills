/**
 * KText — Katana `font` text events (compositing.md §6.6) as a frame-pure component.
 *
 * Props (defaults):
 *  text            string ('\n' = line break; for wordbeat/stack words are split on whitespace/newline)
 *  anim = 'pop'    none | pop (.18 s overshoot) | slam (frame-stepped overshoot) | fade | grow | type (.05 s/char)
 *                  | scramble (character-offset resolve) | stack (lines slam in one after another) | wordbeat (one word per beat)
 *  t0 = 0, t1 = Infinity   local frames (t1 exclusive)
 *  pos = [.5,.5]   centre as fraction of the frame
 *  size = 96       px at 1080 width (scaled by width/1080)
 *  fill = '#fff', stroke?, lw = 5 (outside stroke, paint-order), shadow = 'dark' | 'glow' | false, shadowColor
 *  fontFamily = FONTS.heavy (Archivo Black), weight, align = 'center', rot = 0 (rad), letterSpacing = 0 (em)
 *  animD (s)       duration override; pop = .18; dt = .05 (type); sc = slam scale list [1.9,1.2,.92,1.06,1]
 *  beats           frames list for wordbeat (default: every `beatFrames`=15 frames from t0)
 *  stagger = 4     frames between stack lines / scramble per-char delay = 2
 *  fadeOut = 0     frames of fade at the end;  boil = 0 px jitter every 2 frames;  alpha = 1;  maxWidth = .88 (fraction of W)
 *  seed = 1
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONTS} from '../../fonts';
import {clamp, hash, out2, out3, outBack, wScale} from '../util';

export type KTextAnim = 'none' | 'pop' | 'slam' | 'fade' | 'grow' | 'type' | 'scramble' | 'stack' | 'wordbeat';

export type KTextProps = {
  text: string;
  anim?: KTextAnim;
  t0?: number;
  t1?: number;
  pos?: [number, number];
  size?: number;
  fill?: string;
  stroke?: string;
  lw?: number;
  shadow?: 'glow' | 'dark' | false;
  shadowColor?: string;
  fontFamily?: string;
  weight?: number | string;
  align?: 'left' | 'center' | 'right';
  rot?: number;
  letterSpacing?: number;
  animD?: number;
  pop?: number;
  dt?: number;
  sc?: number[];
  beats?: number[];
  beatFrames?: number;
  stagger?: number;
  fadeOut?: number;
  boil?: number;
  alpha?: number;
  maxWidth?: number;
  seed?: number;
  wordAnim?: 'pop' | 'slam';
};

const CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@?!';
export const SLAM_SC = [1.9, 1.2, 0.92, 1.06, 1];

const slamScale = (f: number, sc: number[]) => (f < 0 ? sc[0] : f < sc.length ? sc[f] : 1);

export const scrambleText = (text: string, f: number, seed: number, per = 2, dur = 7): string =>
  text
    .split('')
    .map((c, i) => {
      const u = c.toUpperCase();
      const idx = CHARSET.indexOf(u);
      if (idx < 0) return c;
      const q = clamp((f - i * per) / dur);
      if (q >= 1) return c;
      const off = Math.floor(hash(seed, i, Math.floor(f / 2)) * CHARSET.length * (1 - q * 0.8)) + 1;
      return CHARSET[(idx + off) % CHARSET.length];
    })
    .join('');

export const KText: React.FC<KTextProps> = ({
  text,
  anim = 'pop',
  t0 = 0,
  t1 = Infinity,
  pos = [0.5, 0.5],
  size = 96,
  fill = '#ffffff',
  stroke,
  lw = 5,
  shadow = 'dark',
  shadowColor,
  fontFamily = FONTS.heavy,
  weight = 400,
  align = 'center',
  rot = 0,
  letterSpacing = 0,
  animD,
  pop = 0.18,
  dt = 0.05,
  sc = SLAM_SC,
  beats,
  beatFrames = 15,
  stagger = 4,
  fadeOut = 0,
  boil = 0,
  alpha = 1,
  maxWidth = 0.88,
  seed = 1,
  wordAnim = 'slam',
}) => {
  const frame = useCurrentFrame();
  const {width: W, fps} = useVideoConfig();
  const k = wScale(W);
  const f = frame - t0;
  if (f < 0 || frame >= t1) return null;

  let px = size * k;
  let scale = 1;
  let opacity = alpha;
  let shown: React.ReactNode = text;
  let jx = 0;
  let jy = 0;

  const fitTo = (len: number) => {
    const est = len * 0.7 * px;
    if (est > W * maxWidth) px = (W * maxWidth) / (len * 0.7);
  };

  switch (anim) {
    case 'pop': {
      const q = f / Math.max(1, (animD ?? pop) * fps);
      scale = outBack(q);
      opacity *= clamp(q * 3);
      break;
    }
    case 'slam': {
      scale = slamScale(f, sc);
      if (f < 4) {
        jx = (hash(seed, f, 1) - 0.5) * 22 * k * (1 - f / 4);
        jy = (hash(seed, f, 2) - 0.5) * 22 * k * (1 - f / 4);
      }
      break;
    }
    case 'fade':
      opacity *= out2(f / Math.max(1, (animD ?? 0.25) * fps));
      break;
    case 'grow': {
      const q = out3(f / Math.max(1, (animD ?? 0.3) * fps));
      scale = 0.6 + 0.4 * q;
      opacity *= clamp(q * 2);
      break;
    }
    case 'type': {
      const n = Math.min(text.length, Math.floor(f / Math.max(1, dt * fps)) + 1);
      shown = (
        <>
          {text.slice(0, n)}
          <span style={{opacity: n < text.length ? 1 : 0}}>▌</span>
        </>
      );
      break;
    }
    case 'scramble':
      shown = scrambleText(text, f, seed);
      break;
    case 'stack': {
      const lines = text.includes('\n') ? text.split('\n') : text.split(/\s+/);
      fitTo(Math.max(...lines.map((l) => l.length)));
      shown = (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', lineHeight: 0.95}}>
          {lines.map((l, i) => {
            const lf = f - i * stagger;
            if (lf < 0) return <div key={i} style={{visibility: 'hidden'}}>{l}</div>;
            return (
              <div key={i} style={{transform: `scale(${slamScale(lf, sc)})`}}>
                {l}
              </div>
            );
          })}
        </div>
      );
      break;
    }
    case 'wordbeat': {
      const words = text.split(/\s+/).filter(Boolean);
      const bl = beats ?? words.map((_, i) => t0 + i * beatFrames);
      let idx = -1;
      for (let i = 0; i < bl.length; i++) if (frame >= bl[i]) idx = i;
      if (idx < 0) return null;
      const w = words[idx % words.length];
      const wf = frame - bl[idx];
      fitTo(w.length);
      scale = wordAnim === 'slam' ? slamScale(wf, sc) : outBack(wf / Math.max(1, pop * fps));
      if (wordAnim === 'slam' && wf < 3) {
        jx = (hash(seed, idx, wf, 1) - 0.5) * 20 * k;
        jy = (hash(seed, idx, wf, 2) - 0.5) * 20 * k;
      }
      shown = w;
      break;
    }
    default:
      break;
  }
  if (anim !== 'stack' && anim !== 'wordbeat') {
    const longest = Math.max(...text.split('\n').map((l) => l.length));
    if (anim !== 'type') fitTo(longest);
  }
  if (fadeOut > 0 && Number.isFinite(t1)) opacity *= clamp((t1 - frame) / fadeOut);
  if (boil > 0) {
    const bf = Math.floor(frame / 2);
    jx += (hash(seed, bf, 7) - 0.5) * 2 * boil * k;
    jy += (hash(seed, bf, 8) - 0.5) * 2 * boil * k;
  }
  const glowC = shadowColor ?? '#ff3d8b';
  const textShadow =
    shadow === 'dark'
      ? `0 ${px * 0.06}px 0 ${shadowColor ?? 'rgba(0,0,0,.92)'}, 0 ${px * 0.1}px ${px * 0.14}px rgba(0,0,0,.5)`
      : shadow === 'glow'
        ? `0 0 ${px * 0.18}px ${glowC}, 0 0 ${px * 0.45}px ${glowC}aa, 0 0 ${px * 0.9}px ${glowC}66`
        : undefined;
  const style: React.CSSProperties = {
    position: 'absolute',
    left: `${pos[0] * 100}%`,
    top: `${pos[1] * 100}%`,
    width: W * maxWidth * 1.15,
    marginLeft: -(W * maxWidth * 1.15) / 2,
    transform: `translate(${jx}px, ${jy}px) translateY(-50%) rotate(${rot}rad) scale(${scale})`,
    transformOrigin: '50% 50%',
    textAlign: align,
    fontFamily,
    fontWeight: weight,
    fontSize: px,
    lineHeight: 1.02,
    letterSpacing: `${letterSpacing}em`,
    color: fill,
    opacity,
    whiteSpace: 'pre-wrap',
    textShadow,
    WebkitTextStroke: stroke ? `${lw * k}px ${stroke}` : undefined,
    paintOrder: 'stroke fill',
    pointerEvents: 'none',
  };
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={style}>{shown}</div>
    </AbsoluteFill>
  );
};
