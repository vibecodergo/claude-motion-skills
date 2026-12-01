/**
 * MotionBlurWrap — real temporal motion blur for any DOM subtree via @remotion/motion-blur `CameraMotionBlur`
 * (renders the children at N sub-frame offsets inside the shutter and averages them with plus-lighter).
 *
 * Technique: 180° shutter ≙ half-frame exposure; samples 8 for previews, 12–16 for finals. Cost scales linearly with
 * `samples` — wrap only the layer that actually moves fast (a whip, a slide) and set `enabled={false}` elsewhere.
 * Do not wrap WebGL (ThreeCanvas) subtrees.
 *
 * Props: children, samples [10], shutterAngle [180], enabled [true].
 */
import React from 'react';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {AbsoluteFill} from 'remotion';

export type MotionBlurWrapProps = {
  children: React.ReactNode;
  samples?: number;
  shutterAngle?: number;
  enabled?: boolean;
};

export const MotionBlurWrap: React.FC<MotionBlurWrapProps> = ({children, samples = 10, shutterAngle = 180, enabled = true}) =>
  enabled ? (
    <CameraMotionBlur samples={samples} shutterAngle={shutterAngle}>
      {children}
    </CameraMotionBlur>
  ) : (
    <AbsoluteFill>{children}</AbsoluteFill>
  );
