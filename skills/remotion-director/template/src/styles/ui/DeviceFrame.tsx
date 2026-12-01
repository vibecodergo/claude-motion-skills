/**
 * DeviceFrame — marco de teléfono para insertar capturas/UI como children (pantalla).
 * Referencia: mockups de iPhone en ads de apps. Props: width (def 520), bezel (def 16), color (def #0a0a0c), screenBg (def #fff), rotate (grados, def 0), style, children.
 * La pantalla mide width × (width*19.5/9); el contenido se recorta con overflow hidden.
 */
import React from 'react';

export const DeviceFrame: React.FC<{
  width?: number;
  bezel?: number;
  color?: string;
  screenBg?: string;
  rotate?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({width = 520, bezel = 16, color = '#0a0a0c', screenBg = '#fff', rotate = 0, style, children}) => {
  const sw = width - bezel * 2;
  const sh = (sw * 19.5) / 9;
  const r = width * 0.14;
  return (
    <div
      style={{
        width,
        height: sh + bezel * 2,
        borderRadius: r,
        background: color,
        padding: bezel,
        boxSizing: 'border-box',
        boxShadow: '0 50px 100px rgba(0,0,0,0.45), inset 0 0 0 3px #2a2a30',
        transform: `rotate(${rotate}deg)`,
        position: 'relative',
        ...style,
      }}
    >
      <div style={{width: sw, height: sh, borderRadius: r - bezel, overflow: 'hidden', background: screenBg, position: 'relative'}}>
        {children}
        <div style={{position: 'absolute', top: 14, left: '50%', width: sw * 0.3, height: 28, marginLeft: -sw * 0.15, borderRadius: 14, background: '#000'}} />
      </div>
    </div>
  );
};
