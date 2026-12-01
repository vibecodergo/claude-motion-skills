/**
 * Parallax2_5D — true CSS-3D "2.5D" camera rig: flat layers placed at z depths inside a perspective scene; the camera
 * dollies, trucks, pedestals and orbits with pro easing, so parallax, scale and perspective emerge from real geometry
 * (not faked per-layer offsets). Each layer gets depth-of-field blur from its distance to a focus plane (rack-focusable).
 *
 * Technique (pro ref: AE 3D layers + null-camera, Mograph "2.5D photo" moves): eye sits at z = +perspective; layer at z
 * is scaled by (P − z)/P ("compensate") so it *appears* design-size at rest — leaving only the camera move to create
 * parallax. Moves use expo-out / quart in-out (never linear); `holdAfter` keeps the end pose.
 *
 * Props:
 *  layers   [{z, children, blur? (override px), opacity?, x?, y?, scale?}]  z: negative = further away, 0 = focal plane
 *  camera   {dolly [from,to] (z px; + moves toward layers), truck [from,to] px, pedestal [from,to] px, orbit [from,to] deg,
 *            roll [from,to] deg, start [0], duration [60], ease ['expoOut'|'quartInOut'|…]}
 *  perspective [1400], focusZ [0] (+ focusTo for rack: {z, start, duration}), aperture [0.9], maxBlur [26 px],
 *  pivotZ [-600] orbit pivot depth, compensate [true], dof [true]
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {EaseKey, getEase, lerp, prog, clamp} from '../core';

export type ParallaxLayer = {
  z: number;
  children: React.ReactNode;
  blur?: number;
  opacity?: number;
  x?: number;
  y?: number;
  scale?: number;
};
export type CameraMove = {
  dolly?: [number, number];
  truck?: [number, number];
  pedestal?: [number, number];
  orbit?: [number, number];
  roll?: [number, number];
  start?: number;
  duration?: number;
  ease?: EaseKey | ((t: number) => number);
};
export type Parallax2_5DProps = {
  layers: ParallaxLayer[];
  camera?: CameraMove;
  perspective?: number;
  focusZ?: number;
  focusTo?: {z: number; start: number; duration: number};
  aperture?: number;
  maxBlur?: number;
  pivotZ?: number;
  compensate?: boolean;
  dof?: boolean;
  style?: React.CSSProperties;
};

export const Parallax2_5D: React.FC<Parallax2_5DProps> = ({
  layers,
  camera = {},
  perspective = 1400,
  focusZ = 0,
  focusTo,
  aperture = 0.9,
  maxBlur = 26,
  pivotZ = -600,
  compensate = true,
  dof = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const P = perspective;
  const e = getEase(camera.ease, 'expoOut')(prog(frame, camera.start ?? 0, camera.duration ?? 60));
  const val = (r: [number, number] | undefined, d = 0) => (r ? lerp(r[0], r[1], e) : d);
  const dolly = val(camera.dolly), truck = val(camera.truck), ped = val(camera.pedestal), orbit = val(camera.orbit), roll = val(camera.roll);
  const fz = focusTo ? lerp(focusZ, focusTo.z, getEase('quartInOut')(prog(frame, focusTo.start, focusTo.duration))) : focusZ;

  return (
    <AbsoluteFill style={{perspective: P, perspectiveOrigin: '50% 50%', overflow: 'hidden', ...style}}>
      <AbsoluteFill
        style={{
          transformStyle: 'preserve-3d',
          transform: `translate3d(${-truck}px, ${-ped}px, ${dolly}px) rotateZ(${roll}deg) translateZ(${pivotZ}px) rotateY(${orbit}deg) translateZ(${-pivotZ}px)`,
        }}
      >
        {layers.map((l, i) => {
          const zEff = l.z + dolly;
          const dist = P - zEff;
          if (dist < 40) return null; // behind the lens
          const fd = P - (fz + dolly);
          const coc = dof ? clamp(aperture * maxBlur * 2 * (Math.abs(dist - fd) / dist), 0, maxBlur) : 0;
          const blur = l.blur ?? coc;
          const s = (compensate ? (P - l.z) / P : 1) * (l.scale ?? 1);
          return (
            <AbsoluteFill
              key={i}
              style={{
                transform: `translate3d(${l.x ?? 0}px, ${l.y ?? 0}px, ${l.z}px) scale(${s})`,
                filter: blur > 0.2 ? `blur(${blur.toFixed(2)}px)` : undefined,
                opacity: l.opacity ?? 1,
              }}
            >
              {l.children}
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
