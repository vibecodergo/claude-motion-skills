/**
 * RisoLayers — dos tintas de risografía con desregistro que cambia cada frame, mix-blend-mode multiply
 * sobre papel crema. Referencia: impresión riso / zines.
 * Props: inkA, inkB, paper, misregistration (px máx, def 6), layerA, layerB (ReactNode; usa currentColor/fill),
 *        text (si no hay layers: texto demo).
 */
import React from 'react';
import {AbsoluteFill, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONTS} from '../../fonts';

export const RisoLayers: React.FC<{
  inkA?: string;
  inkB?: string;
  paper?: string;
  misregistration?: number;
  layerA?: React.ReactNode;
  layerB?: React.ReactNode;
  text?: string;
}> = ({inkA = '#FF48B0', inkB = '#0078BF', paper = '#F4F1EA', misregistration = 6, layerA, layerB, text = 'RISO'}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const dx = (random(`rx-${frame}`) - 0.5) * 2 * misregistration;
  const dy = (random(`ry-${frame}`) - 0.5) * 2 * misregistration;
  const u = Math.min(width, height);
  const defA = (
    <svg width={width} height={height} style={{position: 'absolute', inset: 0}}>
      <circle cx={width * 0.42} cy={height * 0.5} r={u * 0.3} fill="currentColor" />
    </svg>
  );
  const defB = (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heavy, fontSize: u * 0.33, color: 'currentColor'}}>
      {text}
    </div>
  );
  return (
    <AbsoluteFill style={{background: paper}}>
      <AbsoluteFill style={{color: inkA, mixBlendMode: 'multiply', transform: `translate(${-dx}px, ${-dy}px)`}}>
        {layerA ?? defA}
      </AbsoluteFill>
      <AbsoluteFill style={{color: inkB, mixBlendMode: 'multiply', transform: `translate(${dx}px, ${dy}px)`}}>
        {layerB ?? defB}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
