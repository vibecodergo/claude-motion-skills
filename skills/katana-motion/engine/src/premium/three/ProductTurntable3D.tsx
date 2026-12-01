/**
 * ProductTurntable3D — placeholder hero product (rounded device + glowing ring) rotating on a curved cyclorama (infinity
 * sweep) with a soft fake contact shadow, key/rim lights and a Lightformer studio environment.
 *
 * Technique: the "product hero" pack shot. Cyclorama = floor that curves up into the wall with radius R (no horizon line,
 * gradient falls off naturally); turntable spin eases in/out (quart in-out) over `duration` so it starts and settles softly
 * and never looks mechanical; camera sits low (6–10° above floor) with a slow push; object bobs ~1 %.
 * Swap the `children` prop with your own <mesh> / GLTF to replace the placeholder.
 *
 * Props: children (replace placeholder), width/height [1920/1080], bg [ink2] cyclorama colour, accent [vermilion], body
 * [paper], spin [220 deg total], startAngle [-30 deg], start [0], duration [110], camera (Cam3D), objectScale [1], style.
 */
import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Environment, Lightformer, RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {E, TOKENS, prog, lerp} from '../core';
import {FrameCamera, Cam3D} from './FrameCamera';

export type ProductTurntable3DProps = {
  children?: React.ReactNode;
  width?: number;
  height?: number;
  bg?: string;
  accent?: string;
  body?: string;
  spin?: number;
  startAngle?: number;
  start?: number;
  duration?: number;
  camera?: Cam3D;
  objectScale?: number;
  style?: React.CSSProperties;
};

const Cyclorama: React.FC<{color: string}> = ({color}) => {
  const geo = useMemo(() => {
    const W = 60, seg = 64, flat = 20, R = 6, wall = 18;
    const g = new THREE.PlaneGeometry(W, 1, 1, seg);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const arcLen = (Math.PI / 2) * R;
    const total = flat + arcLen + wall;
    for (let i = 0; i <= seg; i++) {
      const s = (i / seg) * total; // distance along the profile from the front edge
      let y: number, z: number;
      if (s < flat) { y = 0; z = 12 - s; }
      else if (s < flat + arcLen) { const a = (s - flat) / R; z = -8 - R * Math.sin(a); y = R - R * Math.cos(a); }
      else { z = -8 - R; y = R + (s - flat - arcLen); }
      for (let j = 0; j < 2; j++) pos.setXYZ(i * 2 + j, (j ? 1 : -1) * (W / 2), y, z);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo} position={[0, 0, 0]}>
      <meshStandardMaterial color={color} roughness={0.92} metalness={0} side={THREE.DoubleSide} />
    </mesh>
  );
};

const ShadowBlob: React.FC<{size: number; opacity: number}> = ({size, opacity}) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d')!;
    const g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,0,0,0.85)');
    g.addColorStop(0.5, 'rgba(0,0,0,0.35)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial map={tex} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
};

export const ProductTurntable3D: React.FC<ProductTurntable3DProps> = ({
  children, width = 1920, height = 1080, bg = TOKENS.ink2, accent = TOKENS.vermilion, body = TOKENS.paper, spin = 220, startAngle = -30, start = 0, duration = 110, camera, objectScale = 1, style,
}) => {
  const frame = useCurrentFrame();
  const ry = ((startAngle + lerp(0, spin, E.quartInOut(prog(frame, start, duration)))) * Math.PI) / 180;
  const bob = Math.sin(frame * 0.05) * 0.03;
  return (
    <ThreeCanvas width={width} height={height} style={style} camera={{position: [0, 1.4, 9], fov: 30}} gl={{antialias: true, alpha: true}}>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 14, 32]} />
      <FrameCamera start={start} duration={duration + 30} dolly={[11, 8.6]} orbit={[-8, 6]} height={[1.8, 1.2]} target={[0, 1.3, 0]} fov={30} {...camera} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[-4, 7, 5]} intensity={2.4} color="#fff1e0" />
      <directionalLight position={[6, 3, -4]} intensity={4.5} color={accent} />
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={3} position={[0, 5, 3]} scale={[12, 2.5, 1]} />
        <Lightformer intensity={1.6} position={[-6, 1, 0]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer intensity={3.5} position={[6, 2, -2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} color={accent} />
      </Environment>
      <Cyclorama color={bg} />
      <ShadowBlob size={4.4 * objectScale} opacity={0.9} />
      <group position={[0, 1.05 * objectScale + bob + 0.02, 0]} rotation={[0, ry, 0]} scale={objectScale}>
        {children ?? (
          <>
            <RoundedBox args={[1.5, 2.1, 0.32]} radius={0.16} smoothness={5} position={[0, 0, 0]}>
              <meshPhysicalMaterial color={body} metalness={0.35} roughness={0.22} clearcoat={1} clearcoatRoughness={0.12} />
            </RoundedBox>
            <RoundedBox args={[1.32, 1.92, 0.04]} radius={0.1} smoothness={4} position={[0, 0, 0.17]}>
              <meshStandardMaterial color="#0b0b10" metalness={0.8} roughness={0.12} />
            </RoundedBox>
            <mesh position={[0, 0.5, 0.2]}>
              <torusGeometry args={[0.34, 0.045, 24, 64]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.6} roughness={0.35} />
            </mesh>
            <mesh position={[0, -0.55, 0.2]}>
              <capsuleGeometry args={[0.07, 0.62, 8, 16]} />
              <meshStandardMaterial color={body} metalness={0.5} roughness={0.25} />
            </mesh>
          </>
        )}
      </group>
    </ThreeCanvas>
  );
};
