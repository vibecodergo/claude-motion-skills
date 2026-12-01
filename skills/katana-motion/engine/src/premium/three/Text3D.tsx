/**
 * Text3D — extruded, bevelled 3-D title (drei Text3D + bundled helvetiker_bold typeface) with a frame-driven camera
 * move, key light + coloured rim light and a procedural light-former environment so the bevels pick up reflections.
 *
 * Technique: studio product-title lighting — warm key from front-top-left, hard coloured rim from behind-right to cut
 * the silhouette off the dark, soft fill via Lightformer cubemap (no network HDRI). Camera pushes in on expo-out while
 * the text yaws from −28° to 0° and lifts into place (overshoot ~6 %); letters rise with a per-glyph offset via
 * `stagger` (each glyph is a separate Text3D so they can cascade).
 *
 * Props: text ['MOTION'], width/height [1920/1080] canvas, color [paper], rim [vermilion], keyLight [#FFF1E0], metalness [0.55],
 * roughness [0.28], size [1.2], depth [0.42] (extrude), bevel [0.035], stagger [3 f], start [0], duration [70], camera
 * (Cam3D: dolly, orbit, height, target, fov, ease), env [true], tilt [0.08 rad], style.
 */
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Text3D as DreiText3D, Environment, Lightformer} from '@react-three/drei';
import {E, TOKENS, prog, lerp} from '../core';
import {FrameCamera, Cam3D} from './FrameCamera';
import typeface from './fonts/helvetiker_bold.typeface.json';

export type Text3DProps = {
  text?: string;
  width?: number;
  height?: number;
  color?: string;
  rim?: string;
  keyLight?: string;
  metalness?: number;
  roughness?: number;
  size?: number;
  depth?: number;
  bevel?: number;
  stagger?: number;
  start?: number;
  duration?: number;
  camera?: Cam3D;
  env?: boolean;
  tilt?: number;
  style?: React.CSSProperties;
};

export const Text3D: React.FC<Text3DProps> = ({
  text = 'MOTION',
  width = 1920,
  height = 1080,
  color = TOKENS.paper,
  rim = TOKENS.vermilion,
  keyLight = '#FFF1E0',
  metalness = 0.4,
  roughness = 0.2,
  size = 1.2,
  depth = 0.42,
  bevel = 0.035,
  stagger = 3,
  start = 0,
  duration = 70,
  camera,
  env = true,
  tilt = 0.08,
  style,
}) => {
  const frame = useCurrentFrame();
  const chars = text.split('');
  // exact advances from the typeface metrics (ha / resolution · size) so glyphs are laid out individually
  const tf = typeface as unknown as {resolution: number; glyphs: Record<string, {ha: number}>};
  const adv = chars.map((c) => ((tf.glyphs[c]?.ha ?? tf.glyphs['o'].ha) / tf.resolution) * size * (1 + 0.03));
  const total = adv.reduce((a, b) => a + b, 0);
  let cursor = -total / 2;
  const back = E.backOut(1.1);
  return (
    <ThreeCanvas width={width} height={height} style={style} camera={{position: [0, 0.5, 9], fov: 34}} gl={{antialias: true, alpha: true, toneMappingExposure: 1.05}}>
      <FrameCamera start={start} duration={duration} dolly={[12.5, 8.4]} orbit={[-26, 4]} height={[1.4, 0.35]} target={[0, 0, 0]} {...camera} />
      <ambientLight intensity={0.25} />
      <directionalLight position={[-4, 5, 6]} intensity={2.6} color={keyLight} />
      <directionalLight position={[5, 1.5, -5]} intensity={5} color={rim} />
      <pointLight position={[0, -2, 4]} intensity={8} color="#6aa0ff" distance={14} />
      {env && (
        <Environment resolution={256} frames={1}>
          <Lightformer intensity={3.5} position={[0, 4, 4]} scale={[10, 2, 1]} color="#fff4e4" />
          <Lightformer intensity={2} position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} color="#ffffff" />
          <Lightformer intensity={4} position={[6, 1, -3]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color={rim} />
        </Environment>
      )}
      <group rotation={[tilt * (1 - E.expoOut(prog(frame, start, duration))), 0, 0]}>
        {chars.map((ch, i) => {
          const x = cursor;
          cursor += adv[i];
          if (ch === ' ') return null;
          const p = prog(frame, start + 6 + i * stagger, 22);
          const e = back(p);
          return (
            <group key={i} position={[x, lerp(-1.6, 0, e) - size * 0.36, lerp(-2.5, 0, E.expoOut(p)) - depth / 2]} rotation={[lerp(-0.9, 0, e), 0, 0]} scale={Math.max(0.0001, E.expoOut(Math.min(1, p * 1.6)))}>
              <>
                <DreiText3D font={typeface as never} size={size} height={depth} curveSegments={6} bevelEnabled bevelThickness={bevel} bevelSize={bevel * 0.8} bevelSegments={3}>
                  {ch}
                  <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} envMapIntensity={1.15} />
                </DreiText3D>
              </>
            </group>
          );
        })}
      </group>
    </ThreeCanvas>
  );
};
