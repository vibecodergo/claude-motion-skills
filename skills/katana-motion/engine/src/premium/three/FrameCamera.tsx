import React from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {useCurrentFrame} from 'remotion';
import {EaseKey, getEase, lerp, prog} from '../core';

export type Cam3D = {
  /** Orbit radius from target [from,to] */
  dolly?: [number, number];
  /** Azimuth deg [from,to] */
  orbit?: [number, number];
  /** Camera height [from,to] */
  height?: [number, number];
  /** Look-at target */
  target?: [number, number, number];
  fov?: number;
  start?: number;
  duration?: number;
  ease?: EaseKey | ((t: number) => number);
};

/** Frame-driven camera: pure function of useCurrentFrame (never useFrame). */
export const FrameCamera: React.FC<Cam3D> = ({dolly = [9, 6.5], orbit = [-18, 0], height = [0.6, 0.2], target = [0, 0, 0], fov = 34, start = 0, duration = 80, ease}) => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const e = getEase(ease, 'expoOut')(prog(frame, start, duration));
  const r = lerp(dolly[0], dolly[1], e);
  const az = (lerp(orbit[0], orbit[1], e) * Math.PI) / 180;
  camera.position.set(target[0] + Math.sin(az) * r, target[1] + lerp(height[0], height[1], e), target[2] + Math.cos(az) * r);
  camera.fov = fov;
  camera.lookAt(target[0], target[1], target[2]);
  camera.updateProjectionMatrix();
  return null;
};
