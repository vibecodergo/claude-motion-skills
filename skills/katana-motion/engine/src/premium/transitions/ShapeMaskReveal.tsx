/**
 * ShapeMaskReveal — circle / rect / diamond / star / custom-path matte that grows to reveal the next scene.
 *
 * Technique: the AE "shape layer as track matte" reveal. Matte scale is expo-in-out so the shape snaps
 * open and lands softly; optional outline ring (stroke) rides the edge for graphic definition.
 * Custom path: pass `path` (any closed SVG path) plus `pathBox` [w,h] of its design box — it is scaled
 * about its centre by a factor that guarantees full cover at p=1.
 *
 * Props: shape ['circle'|'rect'|'diamond'|'star'|'path'], origin [{x:.5,y:.5}], path, pathBox [400,400],
 * ring [true], ringColor [vermilion], ringWidth [10], rotate [0] (deg spin of the matte over the move),
 * radiusBias [1]. Standalone <ShapeMaskReveal from to start duration=[24]/>; presentation shapeMaskReveal().
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {E, TOKENS, useFilterId} from '../core';
import {makePresentation, makeStandalone, TransBody, useWH} from './common';
import {shapePaths} from '../shapes/Morph';

export type ShapeMaskOpts = {
  shape?: 'circle' | 'rect' | 'diamond' | 'star' | 'path';
  origin?: {x: number; y: number};
  path?: string;
  pathBox?: [number, number];
  ring?: boolean;
  ringColor?: string;
  ringWidth?: number;
  rotate?: number;
};

const Body: React.FC<TransBody<ShapeMaskOpts>> = ({
  progress, direction, children, shape = 'circle', origin = {x: 0.5, y: 0.5}, path, pathBox = [400, 400], ring = true, ringColor = TOKENS.vermilion, ringWidth = 10, rotate = 0,
}) => {
  const {W, H} = useWH();
  const id = useFilterId('smr');
  if (direction === 'exiting') return <AbsoluteFill>{children}</AbsoluteFill>;
  if (progress <= 0) return <AbsoluteFill style={{opacity: 0}}>{children}</AbsoluteFill>;
  if (progress >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const ox = origin.x * W, oy = origin.y * H;
  const far = Math.max(Math.hypot(ox, oy), Math.hypot(W - ox, oy), Math.hypot(ox, H - oy), Math.hypot(W - ox, H - oy));
  const e = E.expoInOut(progress);
  const rot = rotate * e;
  let d: string, bw = 400, bh = 400;
  let scale: number;
  if (shape === 'circle') {
    const r = far * e;
    d = `M${ox - r},${oy} A${r},${r} 0 1,1 ${ox + r},${oy} A${r},${r} 0 1,1 ${ox - r},${oy}Z`;
    scale = 1;
  } else if (shape === 'rect') {
    const w = W * 1.05 * e, h = H * 1.05 * e;
    d = `M${ox - w / 2},${oy - h / 2}h${w}v${h}h${-w}Z`;
    scale = 1;
  } else {
    const src = shape === 'diamond' ? shapePaths.diamond : shape === 'star' ? shapePaths.star : path ?? shapePaths.star;
    [bw, bh] = shape === 'path' ? pathBox : [400, 400];
    // star/diamond have radius ~170 in a 400 box, so cover factor = far / 170 * 1.15
    const cover = shape === 'path' ? (far / (Math.min(bw, bh) / 2)) * 1.2 : (far / 165) * 1.25;
    scale = cover * e;
    d = src;
  }
  const transform = shape === 'circle' || shape === 'rect' ? undefined : `translate(${ox} ${oy}) rotate(${rot}) scale(${scale}) translate(${-bw / 2} ${-bh / 2})`;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <clipPath id={id} clipPathUnits="userSpaceOnUse">
            <path d={d} transform={transform} />
          </clipPath>
        </defs>
      </svg>
      <AbsoluteFill style={{clipPath: `url(#${id})`}}>{children}</AbsoluteFill>
      {ring && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
          <path d={d} transform={transform} fill="none" stroke={ringColor} strokeWidth={ringWidth * (1 - progress) / (shape === 'circle' || shape === 'rect' ? 1 : Math.max(scale, 0.001))} opacity={Math.min(1, (1 - progress) * 3)} />
        </svg>
      )}
    </AbsoluteFill>
  );
};

export const shapeMaskReveal = makePresentation<ShapeMaskOpts>(Body);
export const ShapeMaskReveal = makeStandalone<ShapeMaskOpts>(Body, 24);
