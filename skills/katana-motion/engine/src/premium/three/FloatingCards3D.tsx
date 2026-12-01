/**
 * FloatingCards3D — UI cards floating in 3-D space with real depth: thin rounded slabs whose faces are drawn to canvas
 * textures (title, metric, mini bars), layered at different z, drifting on seeded sine floats while the camera dollies and
 * orbits slightly, so parallax + perspective come from geometry.
 *
 * Technique: the "product UI in space" shot. Cards enter staggered (3–4 f) on expo-out from below/behind with ~6 % overshoot
 * and a rotation settle; back cards are dimmer + smaller (atmospheric depth) to push hierarchy. Faces are 2-D canvas draws
 * (system font), so no async font loading.
 *
 * Props: cards [{title, value, sub?, color?}] (default 5 cards), width/height [1920/1080], bg [ink; null = transparent], accent [vermilion],
 * start [0], stagger [4], duration [70], camera (Cam3D), spread [1] scale of the layout, style.
 */
import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Environment, Lightformer, RoundedBox} from '@react-three/drei';
import * as THREE from 'three';
import {E, TOKENS, prog, lerp, hash} from '../core';
import {FrameCamera, Cam3D} from './FrameCamera';

export type CardSpec = {title: string; value: string; sub?: string; color?: string};
export type FloatingCards3DProps = {
  cards?: CardSpec[];
  width?: number;
  height?: number;
  bg?: string | null;
  accent?: string;
  start?: number;
  stagger?: number;
  duration?: number;
  camera?: Cam3D;
  spread?: number;
  style?: React.CSSProperties;
};

const DEFAULT_CARDS: CardSpec[] = [
  {title: 'REVENUE', value: '$2.4M', sub: '+18.2% vs last month'},
  {title: 'ACTIVE USERS', value: '84,310', sub: 'live now', color: TOKENS.cobalt},
  {title: 'CONVERSION', value: '6.8%', sub: 'best week this year', color: TOKENS.lime},
  {title: 'LATENCY', value: '41 ms', sub: 'p95 · global'},
  {title: 'UPTIME', value: '99.99%', sub: '365 days', color: TOKENS.amber},
];

const drawCard = (c: CardSpec, idx: number, accent: string): THREE.CanvasTexture => {
  const w = 768, h = 480;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const x = cv.getContext('2d')!;
  const col = c.color ?? accent;
  const g = x.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#20202b'); g.addColorStop(1, '#101017');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = col; x.fillRect(0, 0, 12, h);
  x.fillStyle = 'rgba(242,238,230,0.55)';
  x.font = '600 30px Inter, Helvetica, Arial, sans-serif';
  (x as unknown as {letterSpacing: string}).letterSpacing = '6px';
  x.fillText(c.title, 56, 82);
  (x as unknown as {letterSpacing: string}).letterSpacing = '-3px';
  x.fillStyle = '#F2EEE6';
  x.font = '800 128px Inter, Helvetica, Arial, sans-serif';
  x.fillText(c.value, 52, 232);
  (x as unknown as {letterSpacing: string}).letterSpacing = '0px';
  x.fillStyle = col;
  x.font = '600 30px Inter, Helvetica, Arial, sans-serif';
  x.fillText(c.sub ?? '', 56, 288);
  // mini bars
  const n = 18;
  for (let i = 0; i < n; i++) {
    const bh = 30 + hash(i, idx * 7 + 3, 1) * 90 + i * 2.5;
    x.fillStyle = i > n - 4 ? col : 'rgba(242,238,230,0.18)';
    x.fillRect(56 + i * 38, h - 44 - bh, 26, bh);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const Card: React.FC<{spec: CardSpec; idx: number; accent: string; pos: [number, number, number]; rot: [number, number, number]; delay: number; duration: number; frame: number; dim: number}> = ({spec, idx, accent, pos, rot, delay, duration, frame, dim}) => {
  const tex = useMemo(() => drawCard(spec, idx, accent), [spec, idx, accent]);
  const p = prog(frame, delay, duration * 0.5);
  const e = E.backOut(1.1)(p);
  const float = (k: number) => Math.sin(frame * 0.035 + hash(idx, 5, k) * 6.28);
  const px = pos[0] + float(1) * 0.08;
  const py = pos[1] + float(2) * 0.12 + lerp(-2.2, 0, e);
  const pz = pos[2] + lerp(-3, 0, E.expoOut(p));
  const W = 3.2, H = 2.0;
  return (
    <group position={[px, py, pz]} rotation={[rot[0] + (1 - e) * 0.6 + float(3) * 0.02, rot[1] + (1 - e) * -0.5, rot[2] + float(4) * 0.015]} scale={Math.max(0.001, lerp(0.7, 1, E.expoOut(p)))}>
      <RoundedBox args={[W, H, 0.08]} radius={0.07} smoothness={4}>
        <meshStandardMaterial color="#14141c" metalness={0.6} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0, 0.042]}>
        <planeGeometry args={[W - 0.06, H - 0.06]} />
        <meshBasicMaterial map={tex} toneMapped={false} color={new THREE.Color(dim, dim, dim)} />
      </mesh>
    </group>
  );
};

export const FloatingCards3D: React.FC<FloatingCards3DProps> = ({cards = DEFAULT_CARDS, width = 1920, height = 1080, bg = TOKENS.ink, accent = TOKENS.vermilion, start = 0, stagger = 4, duration = 70, camera, spread = 1, style}) => {
  const frame = useCurrentFrame();
  const layout: {pos: [number, number, number]; rot: [number, number, number]; dim: number}[] = [
    {pos: [-3.4, 1.05, 0.2], rot: [0.04, 0.32, -0.03], dim: 1},
    {pos: [0.2, 0.2, 1.4], rot: [0.02, 0.08, 0.01], dim: 1},
    {pos: [3.6, 1.3, -0.6], rot: [-0.03, -0.3, 0.03], dim: 0.9},
    {pos: [-2.2, -1.7, -1.8], rot: [-0.05, 0.22, 0.02], dim: 0.62},
    {pos: [2.4, -1.5, -2.6], rot: [-0.04, -0.2, -0.02], dim: 0.5},
  ];
  return (
    <ThreeCanvas width={width} height={height} style={style} camera={{position: [0, 0, 11], fov: 34}} gl={{antialias: true, alpha: true}}>
      {bg && <color attach="background" args={[bg]} />}
      <FrameCamera start={start} duration={duration + 20} dolly={[14, 10.4]} orbit={[-14, 10]} height={[0.2, 0.1]} target={[0, 0, -0.4]} fov={34} {...camera} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 6]} intensity={2} />
      <Environment resolution={128} frames={1}>
        <Lightformer intensity={2.5} position={[0, 4, 4]} scale={[10, 2, 1]} />
        <Lightformer intensity={3} position={[6, 0, -2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} color={accent} />
      </Environment>
      {cards.slice(0, layout.length).map((c, i) => (
        <Card key={i} spec={c} idx={i} accent={accent} pos={[layout[i].pos[0] * spread, layout[i].pos[1] * spread, layout[i].pos[2]]} rot={layout[i].rot} dim={layout[i].dim} delay={start + i * stagger} duration={duration} frame={frame} />
      ))}
    </ThreeCanvas>
  );
};
