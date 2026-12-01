/**
 * EndCard — cierre: slot de logo (children o brandName), CTA en botón y URL; respeta safe zones del formato; hold.
 * Referencia: end cards de ads Meta/TikTok. Props: brandName, cta, url, bg, fg, accent, accentText, logo (ReactNode),
 *        delay. El formato se detecta del tamaño de la composición (getSafeZone).
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {anim, ease} from '../../lib/motion';
import {FONTS} from '../../fonts';
import {getSafeZone} from '../safeZones';

export const EndCard: React.FC<{
  brandName: string;
  cta: string;
  url?: string;
  bg?: string;
  fg?: string;
  accent?: string;
  accentText?: string;
  logo?: React.ReactNode;
  delay?: number;
}> = ({brandName, cta, url, bg = '#000', fg = '#fff', accent = '#C6FF00', accentText = '#000', logo, delay = 0}) => {
  const frame = useCurrentFrame() - delay;
  const {width, height} = useVideoConfig();
  const z = getSafeZone(width, height);
  const u = Math.min(width, height);
  const logoP = anim(frame, [0, 1], [0, 18], ease.easeOutBack);
  const ctaP = anim(frame, [0, 1], [10, 28], ease.easeOutExpo);
  const pulse = frame > 40 ? 1 + 0.03 * Math.sin((frame - 40) / 5) : 1;
  return (
    <AbsoluteFill style={{background: bg}}>
      <div style={{position: 'absolute', left: z.left, right: z.right, top: z.top, bottom: z.bottom, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: u * 0.06}}>
        <div style={{transform: `scale(${logoP})`, opacity: logoP}}>
          {logo ?? (
            <div style={{fontFamily: FONTS.condensed, fontSize: u * 0.17, color: fg, textTransform: 'uppercase', lineHeight: 1}}>
              {brandName}
              <span style={{color: accent}}>.</span>
            </div>
          )}
        </div>
        <div
          style={{
            transform: `translateY(${(1 - ctaP) * 80}px) scale(${pulse})`,
            opacity: ctaP,
            background: accent,
            color: accentText,
            fontFamily: FONTS.heavy,
            fontSize: u * 0.05,
            padding: `${u * 0.025}px ${u * 0.06}px`,
            borderRadius: 999,
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}
        >
          {cta}
        </div>
        {url && <div style={{fontFamily: FONTS.mono, fontSize: u * 0.026, color: fg, opacity: anim(frame, [0, 0.8], [24, 40]) }}>{url}</div>}
      </div>
    </AbsoluteFill>
  );
};
