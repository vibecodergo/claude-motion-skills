/**
 * Particles — seeded, stateless particle system. Every particle's position at frame f is a closed-form function of its
 * age (no simulation, no state, scrub-safe, identical on every render node).
 *
 * Technique: ballistic motion with linear drag k and constant gravity g:
 *   v(t) = (v0 − g/k)·e^(−kt) + g/k,   x(t) = x0 + (v0 − g/k)(1 − e^(−kt))/k + (g/k)·t
 * (k→0 falls back to x0 + v0 t + ½ g t²). Burst mode: `bursts` frames each spawn `count` particles. Continuous mode:
 * particle i is reborn every `life` seconds with a per-particle phase (a "looping emitter" without state).
 * Shapes: dot | spark (velocity-aligned streak) | square | confetti (flipping rectangles).
 *
 * Props: count [120], bursts number[] (frames; omit → continuous), x/y [960/540 emitter], area {w,h} [0,0], angle [-90 deg
 * up], spread [360], speed [[200,900] px/s], gravity [900], drag [1.6], life [[0.7,1.6] s], size [[4,12] px], colors
 * [[paper, vermilion, amber]], shape ['dot'], spin [360 deg/s], fade [0.35 of life], seed [1], opacity [1], blend
 * ['normal'|'screen'|'plus-lighter'], stretch [0.035 s of velocity for sparks].
 */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {hash, TOKENS, clamp, smoothstep} from '../core';

export type ParticleShape = 'dot' | 'spark' | 'square' | 'confetti';
export type ParticlesProps = {
  count?: number;
  bursts?: number[];
  x?: number;
  y?: number;
  area?: {w: number; h: number};
  angle?: number;
  spread?: number;
  speed?: [number, number];
  gravity?: number;
  drag?: number;
  life?: [number, number];
  size?: [number, number];
  colors?: string[];
  shape?: ParticleShape;
  spin?: number;
  fade?: number;
  seed?: number;
  opacity?: number;
  blend?: 'normal' | 'screen' | 'plus-lighter';
  stretch?: number;
  style?: React.CSSProperties;
};

/** Closed-form ballistic displacement with drag k and gravity g (per axis). */
export const ballistic = (v0: number, g: number, k: number, t: number): number => {
  if (k < 1e-4) return v0 * t + 0.5 * g * t * t;
  const e = Math.exp(-k * t);
  return (v0 - g / k) * ((1 - e) / k) + (g / k) * t;
};
export const ballisticVel = (v0: number, g: number, k: number, t: number): number => {
  if (k < 1e-4) return v0 + g * t;
  return (v0 - g / k) * Math.exp(-k * t) + g / k;
};

export const Particles: React.FC<ParticlesProps> = ({
  count = 120,
  bursts,
  x,
  y,
  area = {w: 0, h: 0},
  angle = -90,
  spread = 360,
  speed = [200, 900],
  gravity = 900,
  drag = 1.6,
  life = [0.7, 1.6],
  size = [4, 12],
  colors = [TOKENS.paper, TOKENS.vermilion, TOKENS.amber],
  shape = 'dot',
  spin = 360,
  fade = 0.35,
  seed = 1,
  opacity = 1,
  blend = 'normal',
  stretch = 0.035,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps, width: W, height: H} = useVideoConfig();
  const ex = x ?? W / 2, ey = y ?? H / 2;
  const els: React.ReactNode[] = [];

  const emit = (i: number, s: number, age: number, key: string) => {
    const lf = life[0] + hash(i, s, 1) * (life[1] - life[0]);
    if (age < 0 || age > lf) return;
    const a = ((angle + (hash(i, s, 2) - 0.5) * spread) * Math.PI) / 180;
    const sp = speed[0] + Math.pow(hash(i, s, 3), 0.7) * (speed[1] - speed[0]);
    const vx = Math.cos(a) * sp, vy = Math.sin(a) * sp;
    const ox = ex + (hash(i, s, 4) - 0.5) * area.w, oy = ey + (hash(i, s, 5) - 0.5) * area.h;
    const px = ox + ballistic(vx, 0, drag, age), py = oy + ballistic(vy, gravity, drag, age);
    const u = age / lf;
    const alpha = opacity * (1 - smoothstep(1 - fade, 1, u));
    const sz = (size[0] + hash(i, s, 6) * (size[1] - size[0])) * (1 - 0.55 * u * u);
    const col = colors[Math.floor(hash(i, s, 7) * colors.length) % colors.length];
    const rot = (hash(i, s, 8) * 360 + spin * (hash(i, s, 9) - 0.5) * 2 * age) % 360;
    if (shape === 'dot') {
      els.push(<circle key={key} cx={px} cy={py} r={sz / 2} fill={col} opacity={alpha} />);
    } else if (shape === 'square') {
      els.push(<rect key={key} x={-sz / 2} y={-sz / 2} width={sz} height={sz} fill={col} opacity={alpha} transform={`translate(${px} ${py}) rotate(${rot})`} />);
    } else if (shape === 'confetti') {
      const flip = Math.cos((hash(i, s, 10) * 6 + age * (6 + hash(i, s, 11) * 8)) * 1);
      els.push(<rect key={key} x={-sz / 2} y={-sz * 0.3} width={sz} height={sz * 0.6 * Math.max(0.08, Math.abs(flip))} fill={col} opacity={alpha} transform={`translate(${px} ${py}) rotate(${rot})`} />);
    } else {
      const vxn = ballisticVel(vx, 0, drag, age), vyn = ballisticVel(vy, gravity, drag, age);
      const L = Math.hypot(vxn, vyn);
      const len = Math.max(sz, L * stretch * (1 - u * 0.5));
      const ang = Math.atan2(vyn, vxn);
      const tx = px - Math.cos(ang) * len, ty = py - Math.sin(ang) * len;
      els.push(<line key={key} x1={tx} y1={ty} x2={px} y2={py} stroke={col} strokeWidth={Math.max(1.5, sz * 0.32)} strokeLinecap="round" opacity={alpha} />);
    }
  };

  if (bursts && bursts.length) {
    bursts.forEach((b, bi) => {
      const age = (frame - b) / fps;
      if (age < 0 || age > life[1]) return;
      for (let i = 0; i < count; i++) emit(i, seed + bi * 101, age, `${bi}-${i}`);
    });
  } else {
    const t = frame / fps;
    for (let i = 0; i < count; i++) {
      const lf = life[0] + hash(i, seed, 1) * (life[1] - life[0]);
      const ph = hash(i, seed, 12) * lf;
      const cyc = Math.floor((t + ph) / lf);
      const age = (t + ph) - cyc * lf;
      emit(i, seed + cyc * 53, age, String(i));
    }
  }
  void clamp;
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: blend, ...style}}>
      {els}
    </svg>
  );
};
