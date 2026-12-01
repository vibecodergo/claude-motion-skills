/**
 * StepPrint — step-printing de Wong Kar-wai: el contenido se congela cada `hold` frames
 * (Freeze) y deja estelas semitransparentes de los frames anteriores.
 * Referencia: Chungking Express / Fallen Angels.
 * Props: hold (frames de retención, def 4), trails (nº de estelas, def 2), trailOpacity (def .4).
 */
import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';

export const StepPrint: React.FC<{
  hold?: number;
  trails?: number;
  trailOpacity?: number;
  children: React.ReactNode;
}> = ({hold = 4, trails = 2, trailOpacity = 0.4, children}) => {
  const frame = useCurrentFrame();
  const held = Math.floor(frame / hold) * hold;
  const layers: React.ReactNode[] = [];
  for (let t = trails; t >= 1; t--) {
    const f = Math.max(0, held - t * hold);
    layers.push(
      <AbsoluteFill key={t} style={{opacity: trailOpacity / t}}>
        <Freeze frame={f}>{children}</Freeze>
      </AbsoluteFill>,
    );
  }
  return (
    <AbsoluteFill>
      {layers}
      <AbsoluteFill>
        <Freeze frame={held}>{children}</Freeze>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
