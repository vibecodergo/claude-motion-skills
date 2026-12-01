/**
 * safeZones — márgenes seguros por formato (fracciones del lienzo) + overlay de debug.
 * Referencia: UI de TikTok/Reels (botones laterales, caption inferior), title-safe de TV.
 * `getFormat(w,h)` detecta formato; `getSafeZone(w,h)` devuelve px; <SafeZoneOverlay/> dibuja el área.
 */
import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';

export type FormatKey = '9:16' | '4:5' | '1:1' | '16:9';

export const SAFE_ZONES: Record<FormatKey, {top: number; bottom: number; left: number; right: number; label: string}> = {
  '9:16': {top: 0.14, bottom: 0.25, left: 0.055, right: 0.11, label: 'TikTok / Reels / Shorts'},
  '4:5': {top: 0.08, bottom: 0.12, left: 0.05, right: 0.05, label: 'Feed 4:5'},
  '1:1': {top: 0.06, bottom: 0.06, left: 0.06, right: 0.06, label: 'Cuadrado 1:1'},
  '16:9': {top: 0.08, bottom: 0.08, left: 0.07, right: 0.07, label: 'TV title-safe / YouTube'},
};

export const getFormat = (w: number, h: number): FormatKey => {
  const r = w / h;
  if (r < 0.6) return '9:16';
  if (r < 0.9) return '4:5';
  if (r < 1.2) return '1:1';
  return '16:9';
};

export const getSafeZone = (w: number, h: number) => {
  const z = SAFE_ZONES[getFormat(w, h)];
  return {top: z.top * h, bottom: z.bottom * h, left: z.left * w, right: z.right * w, label: z.label};
};

/** Overlay de depuración: sombrea zonas no seguras. Props: format (override), opacity. */
export const SafeZoneOverlay: React.FC<{format?: FormatKey; opacity?: number}> = ({format, opacity = 0.35}) => {
  const {width, height} = useVideoConfig();
  const z = SAFE_ZONES[format ?? getFormat(width, height)];
  const t = z.top * height;
  const b = z.bottom * height;
  const l = z.left * width;
  const r = z.right * width;
  const shade = `rgba(255,0,60,${opacity})`;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 9999}}>
      <div style={{position: 'absolute', left: 0, top: 0, width, height: t, background: shade}} />
      <div style={{position: 'absolute', left: 0, bottom: 0, width, height: b, background: shade}} />
      <div style={{position: 'absolute', left: 0, top: t, width: l, height: height - t - b, background: shade}} />
      <div style={{position: 'absolute', right: 0, top: t, width: r, height: height - t - b, background: shade}} />
      <div style={{position: 'absolute', left: l, top: t, right: r, bottom: b, border: '2px dashed #00ffd0'}} />
      <div style={{position: 'absolute', left: l + 8, top: t + 8, font: '700 22px monospace', color: '#00ffd0'}}>
        {z.label}
      </div>
    </AbsoluteFill>
  );
};
