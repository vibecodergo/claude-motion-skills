/**
 * ZineThreshold — look fotocopia: escala de grises + umbral duro (feComponentTransfer)
 * y duotono negro→`dark`, blanco→`light` (acento).
 * Referencia: zines punk, flyers xerox, estética Katana en blanco/negro con acento ácido.
 * Props: threshold (0..1, def .5), dark (def #000), light (def #fff), contrast (def 40).
 */
import React from 'react';
import {useFilterId} from '../../lib/useFilterId';
import {AbsoluteFill} from 'remotion';
import {hexToRgb01} from '../../lib/motion';

export const ZineThreshold: React.FC<{
  threshold?: number;
  dark?: string;
  light?: string;
  contrast?: number;
  children: React.ReactNode;
}> = ({threshold = 0.5, dark = '#000000', light = '#ffffff', contrast = 40, children}) => {
  const fid = useFilterId('zine');
  const d = hexToRgb01(dark);
  const l = hexToRgb01(light);
  const intercept = -contrast * threshold + 0.5;
  return (
    <AbsoluteFill style={{filter: `url(#${fid})`}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <filter id={fid} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
          <feColorMatrix type="matrix" values="0.33 0.59 0.11 0 0  0.33 0.59 0.11 0 0  0.33 0.59 0.11 0 0  0 0 0 1 0" />
          <feComponentTransfer>
            <feFuncR type="linear" slope={contrast} intercept={intercept} />
            <feFuncG type="linear" slope={contrast} intercept={intercept} />
            <feFuncB type="linear" slope={contrast} intercept={intercept} />
          </feComponentTransfer>
          <feComponentTransfer>
            <feFuncR type="linear" slope={l[0] - d[0]} intercept={d[0]} />
            <feFuncG type="linear" slope={l[1] - d[1]} intercept={d[1]} />
            <feFuncB type="linear" slope={l[2] - d[2]} intercept={d[2]} />
          </feComponentTransfer>
        </filter>
      </svg>
      {children}
    </AbsoluteFill>
  );
};
