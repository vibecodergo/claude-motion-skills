/**
 * SaaSCards — tarjetas de UI que entran con expo-out y stagger, inclinación 3D (8–12°) y un cursor
 * que se mueve con easing y hace click (ripple + highlight de la tarjeta).
 * Referencia: ads de producto SaaS (Linear, Notion, Stripe).
 * Props: cards [{title,value,sub}], accent, cardBg, fg, muted, tilt (def 10), stagger (def 5), clickAt (frame),
 *        clickCard (índice), width (ancho tarjeta), gap, delay.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {anim, ease} from '../../lib/motion';
import {FONTS} from '../../fonts';

export type SaaSCard = {title: string; value: string; sub?: string};

export const SaaSCards: React.FC<{
  cards: SaaSCard[];
  accent?: string;
  cardBg?: string;
  fg?: string;
  muted?: string;
  tilt?: number;
  stagger?: number;
  clickAt?: number;
  clickCard?: number;
  width?: number;
  gap?: number;
  delay?: number;
}> = ({
  cards,
  accent = '#2EE6A6',
  cardBg = '#F3F1EC',
  fg = '#0B1E3F',
  muted = '#5b6b86',
  tilt = 10,
  stagger = 5,
  clickAt = 70,
  clickCard = 1,
  width: cardW,
  gap = 36,
  delay = 0,
}) => {
  const frame = useCurrentFrame() - delay;
  const {width, height} = useVideoConfig();
  const w = cardW ?? Math.min(width * 0.78, 760);
  const h = 230;
  const totalH = cards.length * h + (cards.length - 1) * gap;
  const top0 = (height - totalH) / 2;
  const left = (width - w) / 2;
  const target = {x: left + w * 0.7, y: top0 + clickCard * (h + gap) + h * 0.55};
  const cx = anim(frame, [width + 80, target.x], [10, clickAt - 6], ease.easeInOutQuart);
  const cy = anim(frame, [height * 0.9, target.y], [10, clickAt - 6], ease.easeInOutQuart);
  const clickT = frame - clickAt;
  const press = clickT >= 0 && clickT < 6 ? 0.85 : 1;
  const ripple = clickT >= 0 ? anim(clickT, [0, 1], [0, 18], ease.easeOutExpo) : 0;
  return (
    <AbsoluteFill style={{perspective: 1600}}>
      {cards.map((c, i) => {
        const f0 = i * stagger;
        const p = anim(frame, [0, 1], [f0, f0 + 22], ease.easeOutExpo);
        const clicked = i === clickCard && clickT >= 0;
        const lift = clicked ? anim(clickT, [0, 1], [0, 10], ease.easeOutBack) : 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left,
              top: top0 + i * (h + gap),
              width: w,
              height: h,
              borderRadius: 36,
              background: clicked ? accent : cardBg,
              color: fg,
              boxShadow: '0 40px 80px rgba(0,0,0,0.35)',
              padding: 36,
              boxSizing: 'border-box',
              opacity: p,
              transform: `translateY(${(1 - p) * 260}px) rotateY(${-tilt * (1 - p * 0.2)}deg) rotateX(${tilt * 0.6}deg) translateZ(${lift * 3}px)`,
              transformOrigin: 'center',
              fontFamily: FONTS.sans,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div style={{fontSize: 30, fontWeight: 700, color: clicked ? fg : muted, letterSpacing: '0.02em', textTransform: 'uppercase'}}>{c.title}</div>
            <div style={{fontSize: 96, fontWeight: 900, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums'}}>{c.value}</div>
            {c.sub && <div style={{fontSize: 26, color: clicked ? fg : muted}}>{c.sub}</div>}
          </div>
        );
      })}
      {clickT >= 0 && ripple < 18 && (
        <div style={{position: 'absolute', left: target.x - 60, top: target.y - 60, width: 120, height: 120, borderRadius: 60, border: `4px solid ${fg}`, opacity: 1 - ripple / 18, transform: `scale(${0.3 + ripple / 12})`}} />
      )}
      <svg width={48} height={48} viewBox="0 0 24 24" style={{position: 'absolute', left: cx, top: cy, transform: `scale(${press})`, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,.4))'}}>
        <path d="M5 2 L5 19 L9.5 14.8 L12.5 21.5 L15 20.3 L12 13.7 L18 13.7 Z" fill="#fff" stroke="#000" strokeWidth={1.2} strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};
