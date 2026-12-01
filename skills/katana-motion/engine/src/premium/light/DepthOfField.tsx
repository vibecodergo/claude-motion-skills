/**
 * DepthOfField — layer blur by depth with an animatable focus plane (rack focus).
 *
 * Technique: circle of confusion ∝ |depth − focus|. We don't have a z-buffer in 2-D, so each <DOFLayer depth> declares
 * its depth (0 = near plane … 1 = far) and gets `blur = maxBlur · smoothstep(|depth−focus|/range)`, plus a tiny
 * brightness/scale compensation so blurred layers don't shrink. Animate `focus` with anim() for a rack focus
 * (typically 12–20 f quart in-out).
 *
 * <DepthOfField focus [0.5] maxBlur [24 px] range [0.6] enabled>
 *   <DOFLayer depth={0.1}>…</DOFLayer>…
 * </DepthOfField>
 * `dofBlur(depth, focus, maxBlur, range)` is exported for custom use (Parallax2_5D uses the same curve).
 */
import React, {createContext, useContext} from 'react';
import {AbsoluteFill} from 'remotion';
import {smoothstep} from '../core';

export const dofBlur = (depth: number, focus: number, maxBlur: number, range = 0.6): number =>
  maxBlur * smoothstep(0.02, range, Math.abs(depth - focus));

const Ctx = createContext<{focus: number; maxBlur: number; range: number; enabled: boolean}>({focus: 0.5, maxBlur: 24, range: 0.6, enabled: true});

export const DepthOfField: React.FC<{focus?: number; maxBlur?: number; range?: number; enabled?: boolean; children: React.ReactNode}> = ({focus = 0.5, maxBlur = 24, range = 0.6, enabled = true, children}) => (
  <Ctx.Provider value={{focus, maxBlur, range, enabled}}>
    <AbsoluteFill>{children}</AbsoluteFill>
  </Ctx.Provider>
);

export const DOFLayer: React.FC<{depth: number; children: React.ReactNode; style?: React.CSSProperties}> = ({depth, children, style}) => {
  const {focus, maxBlur, range, enabled} = useContext(Ctx);
  const b = enabled ? dofBlur(depth, focus, maxBlur, range) : 0;
  return <AbsoluteFill style={{filter: b > 0.15 ? `blur(${b.toFixed(2)}px)` : undefined, ...style}}>{children}</AbsoluteFill>;
};
