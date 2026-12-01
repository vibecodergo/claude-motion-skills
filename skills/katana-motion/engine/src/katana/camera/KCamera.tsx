/**
 * KCamera — Katana camera rig (compositing.md §6.1) as a frame-pure React wrapper.
 *
 * Katana source: `shot.cam` keys frame / zoom / push / punch / ladder / pan / tilt / roll / handheld / shake,
 * and fx stutter / trail. All times are LOCAL frames of the surrounding <Sequence> (shot start = 0).
 *
 * COMBINE ORDER (documented, deterministic):
 *   scale    = frame.z × zoom × push × (1+punch) × ladder                    (multiplicative)
 *   rotation = frame.rot + roll + handheld.rot                                (additive, radians)
 *   offset   = pan/tilt + handheld.xy + shake.xy                              (additive, px)
 *   matrix   = T(screen(sx,sy)+offset) · R(rotation) · S(mirror·scale, scale) · T(-anchor(ax,ay))
 *   then stutter (re-times children) and trail (ghost copies of earlier frames, under the main one).
 *
 * Props:
 *  cam                 CameraSpec (all keys optional, see types.ts)
 *  durationInFrames    shot length for zoom/ladder (default: Sequence/composition duration)
 *  overscan = 1        extra constant scale to hide plate edges when shake/handheld is strong
 *  style / children
 */
import React, {useMemo} from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp, hash, noise1, out3, wScale} from '../util';
import type {CameraSpec} from './types';

export type CameraState = {scale: number; rot: number; tx: number; ty: number; mirror: boolean; origin: [number, number]; css: string};

/** Pure camera solver: spec + local frame -> transform. Exported for tests / energy planning. */
export const solveCamera = (
  cam: CameraSpec,
  frame: number,
  fps: number,
  W: number,
  H: number,
  dur: number,
): CameraState => {
  const k = wScale(W);
  const t = frame / fps;
  const f = {z: 1, ax: 0.5, ay: 0.5, sx: 0.5, sy: 0.5, rot: 0, mirror: false, ...(cam.frame ?? {})};
  let scale = f.z;
  let rot = f.rot;
  let tx = 0;
  let ty = 0;

  if (cam.zoom) {
    const {z0 = 1, z1 = 1.08} = cam.zoom;
    scale *= z0 + (z1 - z0) * out3(frame / Math.max(1, dur - 1));
  }
  if (cam.push !== undefined) {
    const rate = typeof cam.push === 'number' ? cam.push : cam.push.rate ?? 0.1;
    scale *= 1 + rate * t;
  }
  if (cam.punch) {
    const {amt = 0.07, d = 0.25, curve = 2, hits = [0]} = cam.punch;
    let best = 0;
    for (const h of hits) {
      if (frame < h) continue;
      const p = 1 - (frame - h) / Math.max(1, d * fps);
      if (p > 0) best = Math.max(best, Math.pow(p, curve));
    }
    scale *= 1 + amt * best;
  }
  if (cam.ladder) {
    const steps = cam.ladder.steps ?? [1, 1.12, 1.24, 1.36];
    const beats = cam.ladder.beats;
    let idx: number;
    if (beats && beats.length) {
      idx = beats.filter((b) => frame >= b).length - 1;
    } else {
      idx = Math.floor((frame / Math.max(1, dur)) * steps.length);
    }
    scale *= idx < 0 ? 1 : steps[Math.min(steps.length - 1, idx)];
  }
  if (cam.pan) {
    tx += (cam.pan.dx ?? 0) * W * t;
    ty += (cam.pan.dy ?? 0) * H * t;
  }
  if (cam.tilt) {
    ty += (cam.tilt.dy ?? 0) * H * t;
    tx += (cam.tilt.dx ?? 0) * W * t;
  }
  if (cam.roll) {
    rot += (cam.roll.v ?? 0) + (cam.roll.rate ?? 0) * t;
  }
  if (cam.handheld) {
    const {amp = 6, hz = 0.7, rot: hr = 0.004, seed = 7} = cam.handheld;
    tx += amp * k * noise1(seed, t * hz);
    ty += amp * k * noise1(seed + 101, t * hz);
    rot += hr * noise1(seed + 202, t * hz);
  }
  if (cam.shake) {
    const {amp = [16, 12], d = 0.25, every = 1, seed = 3} = cam.shake;
    const hits = cam.shake.hits ?? (cam.shake.at !== undefined ? [cam.shake.at] : [0]);
    const [ax, ay] = Array.isArray(amp) ? amp : [amp, amp];
    const step = Math.max(1, every);
    const sf = Math.floor(frame / step) * step; // boil: value held for `every` frames
    let env = 0;
    let src = 0;
    for (const h of hits) {
      if (frame < h) continue;
      const e = Math.pow(clamp(1 - (frame - h) / Math.max(1, d * fps)), 2);
      if (e > env) {
        env = e;
        src = h;
      }
    }
    if (env > 0) {
      tx += (hash(seed, sf, src, 1) * 2 - 1) * ax * k * env;
      ty += (hash(seed, sf, src, 2) * 2 - 1) * ay * k * env;
    }
  }
  scale *= cam.overscan ?? 1;
  const css = `translate(${(f.sx * W + tx).toFixed(3)}px, ${(f.sy * H + ty).toFixed(3)}px) rotate(${rot.toFixed(5)}rad) scale(${(
    f.mirror ? -scale : scale
  ).toFixed(5)}, ${scale.toFixed(5)}) translate(${(-f.ax * W).toFixed(3)}px, ${(-f.ay * H).toFixed(3)}px)`;
  return {scale, rot, tx, ty, mirror: !!f.mirror, origin: [f.ax, f.ay], css};
};

export const KCamera: React.FC<{
  cam?: CameraSpec;
  durationInFrames?: number;
  overscan?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({cam = {}, durationInFrames, overscan, style, children}) => {
  const frame = useCurrentFrame();
  const {fps, width, height, durationInFrames: compDur} = useVideoConfig();
  const dur = durationInFrames ?? compDur;
  const spec = useMemo(() => (overscan ? {...cam, overscan} : cam), [cam, overscan]);
  const st = solveCamera(spec, frame, fps, width, height, dur);

  // stutter: loop n source frames from the in-point (step frames apart) -> children see an earlier local frame
  let content: React.ReactNode = children;
  if (cam.stutter) {
    const {n = 3, step = 1, from = 0} = cam.stutter;
    const loop = n * step;
    const f2 = frame < from ? frame : from + (Math.floor((frame - from) / step) % n) * step;
    void loop;
    content = (
      <Sequence from={frame - f2} layout="none">
        {children}
      </Sequence>
    );
  }
  const trail = cam.trail;
  const ghosts: React.ReactNode[] = [];
  if (trail) {
    const {n = 3, step = 2, alpha = 0.35} = trail;
    for (let i = n; i >= 1; i--) {
      if (frame - i * step < 0) continue;
      ghosts.push(
        <AbsoluteFill key={i} style={{opacity: alpha * (1 - (i - 1) / (n + 1))}}>
          <Sequence from={i * step} layout="none">
            {children}
          </Sequence>
        </AbsoluteFill>,
      );
    }
  }
  return (
    <AbsoluteFill style={{overflow: 'hidden', ...style}}>
      <AbsoluteFill style={{transformOrigin: '0 0', transform: st.css, willChange: 'transform'}}>
        {ghosts}
        <AbsoluteFill>{content}</AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
