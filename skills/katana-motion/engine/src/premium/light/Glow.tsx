/**
 * Glow / Bloom — threshold-style glow on children using one SVG filter chain (no WebGL needed).
 *
 * Technique (pro ref: AE Glow / Deadline "bloom"): (1) feColorMatrix drops the alpha of pixels below a luminance
 * threshold (alpha' = k·(L − threshold)), (2) blur the survivors at one (Glow) or two radii (Bloom: r and 3r merged
 * ~60/40 for a tight core + wide halation), (3) optional tint, (4) `screen`-blend back on the source. Radius 20–40 px
 * at 1080p, high threshold so only highlights bloom — everything else stays crisp.
 *
 * Glow props: children, threshold [0.55], radius [28], intensity [1.1], tint (hex; multiplies the glow colour),
 * pad [0 — raise if halo is cut off], enabled [true].
 * Bloom adds: radius2 [3×radius], mix [0.6 weight of the tight core].
 */
import React from 'react';
import {useFilterId, clamp, hexToRgb} from '../core';

export type GlowProps = {
  children: React.ReactNode;
  threshold?: number;
  radius?: number;
  intensity?: number;
  tint?: string;
  enabled?: boolean;
  style?: React.CSSProperties;
};

const lumRow = (k: number, th: number) => `${(0.2126 * k).toFixed(4)} ${(0.7152 * k).toFixed(4)} ${(0.0722 * k).toFixed(4)} 0 ${(-th * k).toFixed(4)}`;

const Inner: React.FC<GlowProps & {radius2?: number; mix?: number; prefix: string}> = ({children, threshold = 0.55, radius = 28, intensity = 1.1, tint, enabled = true, radius2, mix = 0.6, prefix, style}) => {
  const id = useFilterId(prefix);
  const th = clamp(threshold, 0, 0.98);
  const k = 1 / Math.max(0.02, 1 - th);
  const tintMat = tint
    ? (() => {
        const [r, g, b] = hexToRgb(tint).map((v) => v / 255);
        return `${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0`;
      })()
    : '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0';
  if (!enabled) return <div style={{position: 'absolute', inset: 0, ...style}}>{children}</div>;
  return (
    <div style={{position: 'absolute', inset: 0, filter: `url(#${id})`, ...style}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id={id} x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
            <feColorMatrix in="SourceGraphic" type="matrix" values={`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  ${lumRow(k, th)}`} result="bright" />
            <feGaussianBlur in="bright" stdDeviation={radius} result="b1" />
            {radius2 ? <feGaussianBlur in="bright" stdDeviation={radius2} result="b2" /> : null}
            {radius2 ? (
              <feComposite in="b1" in2="b2" operator="arithmetic" k1="0" k2={mix} k3={1 - mix} k4="0" result="bm" />
            ) : (
              <feOffset in="b1" dx="0" dy="0" result="bm" />
            )}
            <feColorMatrix in="bm" type="matrix" values={tintMat} result="tinted" />
            <feComponentTransfer in="tinted" result="gain">
              <feFuncR type="linear" slope={intensity} />
              <feFuncG type="linear" slope={intensity} />
              <feFuncB type="linear" slope={intensity} />
              <feFuncA type="linear" slope={intensity} />
            </feComponentTransfer>
            <feBlend in="SourceGraphic" in2="gain" mode="screen" />
          </filter>
        </defs>
      </svg>
      {children}
    </div>
  );
};

export const Glow: React.FC<GlowProps> = (p) => <Inner {...p} prefix="glow" />;
export const Bloom: React.FC<GlowProps & {radius2?: number; mix?: number}> = ({radius = 22, radius2, ...p}) => (
  <Inner {...p} radius={radius} radius2={radius2 ?? radius * 3} prefix="bloom" />
);
