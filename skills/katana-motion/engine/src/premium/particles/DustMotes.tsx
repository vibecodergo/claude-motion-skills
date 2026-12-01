/**
 * DustMotes — floating dust lit by a light shaft: slow seeded drift (summed sines, no state), depth-scaled size/blur,
 * twinkle, and motes only *glow* inside the shaft volume (outside they fall to ~12 % brightness) — that contrast is
 * what makes it read as volumetric light rather than snow.
 *
 * Technique: god-ray = rotated gradient quad composited with `screen`; motes brightness = smoothstep of distance to the
 * shaft's centre line. Near motes (depth→1) are larger and blurred (cheap DoF). 
 *
 * Props: count [90], shaft {angle [24 deg from vertical], width [520 px], x [0.7*W origin at top], intensity [0.5]},
 * showShaft [true], color [#FFE6BF], seed [2], drift [26 px amplitude], speed [0.012], size [[1.5,6]], style.
 */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {hash, smoothstep, rgba, lerp} from '../core';

export type DustMotesProps = {
  count?: number;
  shaft?: {angle?: number; width?: number; x?: number; intensity?: number};
  showShaft?: boolean;
  color?: string;
  seed?: number;
  drift?: number;
  speed?: number;
  size?: [number, number];
  style?: React.CSSProperties;
};

export const DustMotes: React.FC<DustMotesProps> = ({count = 90, shaft = {}, showShaft = true, color = '#FFE6BF', seed = 2, drift = 26, speed = 0.012, size = [1.5, 6], style}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const angle = shaft.angle ?? 24, sw = shaft.width ?? 520, sx = shaft.x ?? W * 0.7, si = shaft.intensity ?? 0.5;
  const rad = (angle * Math.PI) / 180;
  // shaft centre line: from (sx, -H*0.1) going down-left at `angle`
  const ox = sx, oy = -H * 0.15;
  const dx = -Math.sin(rad), dy = Math.cos(rad);
  const motes = [];
  for (let i = 0; i < count; i++) {
    const depth = hash(i, seed, 1);
    const bx = hash(i, seed, 2) * W, by = hash(i, seed, 3) * H;
    const ph = hash(i, seed, 4) * 100;
    const sp = speed * (0.5 + hash(i, seed, 5));
    const x = bx + Math.sin(frame * sp * 3 + ph) * drift * (0.4 + depth) + Math.sin(frame * sp * 1.7 + ph * 2) * drift * 0.5;
    // slow upward float, wrapped
    const y = (((by - frame * (0.25 + depth * 0.6)) % (H + 40)) + (H + 40)) % (H + 40) - 20 + Math.cos(frame * sp * 2.3 + ph) * drift * 0.4;
    // perpendicular distance to shaft centre line
    const vx = x - ox, vy = y - oy;
    const along = vx * dx + vy * dy;
    const perp = Math.abs(vx * dy - vy * dx);
    const halfW = (sw / 2) * (0.6 + 0.5 * Math.max(0, along) / H);
    const inShaft = 1 - smoothstep(halfW * 0.55, halfW * 1.05, perp);
    const tw = 0.65 + 0.35 * Math.sin(frame * 0.11 * (0.6 + hash(i, seed, 6)) + ph);
    const bright = lerp(0.12, 1, inShaft) * tw;
    const sz = lerp(size[0], size[1], depth * depth);
    const blur = depth > 0.8 ? (depth - 0.8) * 14 : 0;
    motes.push(<circle key={i} cx={x} cy={y} r={sz / 2} fill={rgba(color, bright * (0.35 + depth * 0.65))} style={blur ? {filter: `blur(${blur}px)`} : undefined} />);
  }
  const g = showShaft ? (
    <div style={{position: 'absolute', left: ox - sw * 1.2, top: oy, width: sw * 2.4, height: H * 1.6, transformOrigin: '50% 0%', transform: `rotate(${angle}deg)`, background: `linear-gradient(90deg, transparent, ${rgba(color, si * 0.35)} 32%, ${rgba(color, si * 0.6)} 50%, ${rgba(color, si * 0.35)} 68%, transparent)`, maskImage: 'linear-gradient(180deg, #000 0%, rgba(0,0,0,0.65) 55%, transparent 100%)', WebkitMaskImage: 'linear-gradient(180deg, #000 0%, rgba(0,0,0,0.65) 55%, transparent 100%)', filter: 'blur(26px)', mixBlendMode: 'screen', opacity: 0.55 + 0.1 * Math.sin(frame * 0.04)}} />
  ) : null;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', ...style}}>
      {g}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen'}}>{motes}</svg>
    </div>
  );
};
