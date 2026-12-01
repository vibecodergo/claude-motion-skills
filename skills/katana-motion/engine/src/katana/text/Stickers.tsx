/**
 * Stickers — seeded die-cut stickers (compositing.md §6.7). Pop in over 4 frames, scale [1.4,.9,1.05,1], boil,
 * hard offset shadow, planner keeps live sticker area <= maxArea (.25) and avoids given exclusion rects and each other.
 *
 * <Stickers .../> props (defaults):
 *  n = 6, from = 0 (first start frame), step = 8 (frames between starts) or `starts` (explicit frames, e.g. beats), life = 36 frames
 *  kinds = all 'star'|'heart'|'bolt'|'flame'|'crown'|'smiley'|'chrome'|'sparkle'
 *  palette = ['#ff3d8b','#ffd23f','#3ddcff','#7cff6b','#b36bff']
 *  size = [200,330] px at 1080 w (first one is the hero: x1.25)
 *  Relaxation: strict -> shrink to >=60% -> overlap non-text avoid rects (all but the last `hardAvoid`), so the count requested appears.
 *  avoid = []  Rect[] 0..1 to keep clear (faces, text boxes, subject)     maxArea = .25     seed = 1
 *  items?: explicit StickerItem[] {kind,t0,t1,x,y,size,rot,palette?} (x,y centre 0..1) overrides the planner
 * Also exports <Sticker kind size colors/> (single art), planStickers() (pure), STICKER_KINDS.
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {useFilterId} from '../../lib/useFilterId';
import {hash, rectsOverlap, rng, type Rect} from '../util';

export type StickerKind = 'star' | 'heart' | 'bolt' | 'flame' | 'crown' | 'smiley' | 'chrome' | 'sparkle';
export const STICKER_KINDS: StickerKind[] = ['star', 'heart', 'bolt', 'flame', 'crown', 'smiley', 'chrome', 'sparkle'];
export const STICKER_POP = [1.4, 0.9, 1.05, 1];

const starPts = (cx: number, cy: number, R: number, r: number, n = 5, rot = -90) =>
  Array.from({length: n * 2}, (_, i) => {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    const rr = i % 2 === 0 ? R : r;
    return `${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`;
  }).join(' ');

type Art = {sil: string; silKind: 'poly' | 'path' | 'circle'; body: (c: string[], uid: string) => React.ReactNode};

const ART: Record<StickerKind, Art> = {
  star: {
    sil: starPts(50, 52, 46, 20),
    silKind: 'poly',
    body: (c) => (
      <>
        <polygon points={starPts(50, 52, 46, 20)} fill={c[0]} />
        <polygon points={starPts(50, 52, 24, 10)} fill={c[1]} opacity={0.55} />
        <ellipse cx="38" cy="32" rx="5" ry="3" fill="#fff" opacity={0.8} transform="rotate(-30 38 32)" />
      </>
    ),
  },
  sparkle: {
    sil: '50,2 61,39 98,50 61,61 50,98 39,61 2,50 39,39',
    silKind: 'poly',
    body: (c) => (
      <>
        <polygon points="50,2 61,39 98,50 61,61 50,98 39,61 2,50 39,39" fill={c[2]} />
        <polygon points="50,22 56,44 78,50 56,56 50,78 44,56 22,50 44,44" fill="#fff" opacity={0.85} />
      </>
    ),
  },
  heart: {
    sil: 'M50 90 C8 60 4 28 27 20 C40 16 48 24 50 33 C52 24 60 16 73 20 C96 28 92 60 50 90Z',
    silKind: 'path',
    body: (c) => (
      <>
        <path d="M50 90 C8 60 4 28 27 20 C40 16 48 24 50 33 C52 24 60 16 73 20 C96 28 92 60 50 90Z" fill={c[0]} />
        <path d="M22 34 C22 28 28 25 33 27" stroke="#fff" strokeWidth="5" strokeLinecap="round" fill="none" opacity={0.85} />
        <circle cx="26" cy="43" r="2.6" fill="#fff" opacity={0.85} />
      </>
    ),
  },
  bolt: {
    sil: '58,2 16,56 44,56 34,98 84,40 54,40',
    silKind: 'poly',
    body: (c) => (
      <>
        <polygon points="58,2 16,56 44,56 34,98 84,40 54,40" fill={c[1]} />
        <polygon points="56,14 30,50 50,50 44,80 70,44 52,44" fill="#fff" opacity={0.6} />
      </>
    ),
  },
  flame: {
    sil: 'M50 2 C58 24 80 34 80 60 C80 80 66 96 50 96 C34 96 20 80 20 60 C20 46 28 38 34 28 C37 40 44 44 47 40 C50 30 45 16 50 2Z',
    silKind: 'path',
    body: (c) => (
      <>
        <path d="M50 2 C58 24 80 34 80 60 C80 80 66 96 50 96 C34 96 20 80 20 60 C20 46 28 38 34 28 C37 40 44 44 47 40 C50 30 45 16 50 2Z" fill={c[0]} />
        <path d="M50 44 C56 58 68 62 68 74 C68 86 60 92 50 92 C40 92 32 86 32 74 C32 66 40 62 42 54 C46 58 49 56 50 44Z" fill={c[1]} />
        <path d="M50 70 C54 76 58 78 58 84 C58 90 54 92 50 92 C46 92 42 90 42 84 C42 78 48 76 50 70Z" fill="#fff" opacity={0.8} />
      </>
    ),
  },
  crown: {
    sil: '6,82 12,26 34,52 50,12 66,52 88,26 94,82',
    silKind: 'poly',
    body: (c) => (
      <>
        <polygon points="6,82 12,26 34,52 50,12 66,52 88,26 94,82" fill={c[1]} />
        <rect x="6" y="70" width="88" height="12" fill={c[0]} />
        <circle cx="50" cy="52" r="6" fill={c[0]} />
        <circle cx="26" cy="62" r="4" fill="#fff" />
        <circle cx="74" cy="62" r="4" fill="#fff" />
        <circle cx="12" cy="26" r="4" fill="#fff" />
        <circle cx="88" cy="26" r="4" fill="#fff" />
        <circle cx="50" cy="12" r="4" fill="#fff" />
      </>
    ),
  },
  smiley: {
    sil: '',
    silKind: 'circle',
    body: (c) => (
      <>
        <circle cx="50" cy="50" r="46" fill={c[1]} />
        <ellipse cx="35" cy="40" rx="5.5" ry="8" fill="#222" />
        <ellipse cx="65" cy="40" rx="5.5" ry="8" fill="#222" />
        <path d="M27 58 C33 80 67 80 73 58" stroke="#222" strokeWidth="6" strokeLinecap="round" fill="none" />
        <circle cx="22" cy="56" r="6" fill={c[0]} opacity={0.6} />
        <circle cx="78" cy="56" r="6" fill={c[0]} opacity={0.6} />
      </>
    ),
  },
  chrome: {
    sil: starPts(50, 52, 46, 18),
    silKind: 'poly',
    body: (_c, uid) => (
      <>
        <defs>
          <linearGradient id={`chr-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.28" stopColor="#9fb2cc" />
            <stop offset="0.48" stopColor="#2a3346" />
            <stop offset="0.55" stopColor="#d9e4f2" />
            <stop offset="0.8" stopColor="#6c7d98" />
            <stop offset="1" stopColor="#e9f0fa" />
          </linearGradient>
        </defs>
        <polygon points={starPts(50, 52, 46, 18)} fill={`url(#chr-${uid})`} stroke="#1b2233" strokeWidth="2.5" strokeLinejoin="round" />
        <polygon points={starPts(50, 52, 22, 8)} fill="#fff" opacity={0.35} />
      </>
    ),
  },
};

/** Single sticker art in a 100x100 box (white die-cut border + hard shadow). */
export const Sticker: React.FC<{kind: StickerKind; size: number; colors?: string[]; shadow?: boolean}> = ({
  kind,
  size,
  colors = ['#ff3d8b', '#ffd23f', '#3ddcff'],
  shadow = true,
}) => {
  const uid = useFilterId('stk');
  const a = ART[kind];
  const silhouette = (props: React.SVGProps<SVGElement>) => {
    const p = props as Record<string, unknown>;
    if (a.silKind === 'circle') return <circle cx="50" cy="50" r="46" {...p} />;
    if (a.silKind === 'poly') return <polygon points={a.sil} {...p} />;
    return <path d={a.sil} {...p} />;
  };
  return (
    <svg width={size} height={size} viewBox="-8 -8 116 116" style={{overflow: 'visible'}}>
      {shadow ? <g transform="translate(6 7)">{silhouette({fill: 'rgba(0,0,0,.92)', stroke: 'rgba(0,0,0,.92)', strokeWidth: 12, strokeLinejoin: 'round'} as never)}</g> : null}
      {silhouette({fill: '#fff', stroke: '#fff', strokeWidth: 12, strokeLinejoin: 'round'} as never)}
      {a.body(colors, uid)}
    </svg>
  );
};

export type StickerItem = {kind: StickerKind; t0: number; t1: number; x: number; y: number; size: number; rot?: number; palette?: string[]};

export const planStickers = (o: {
  n: number;
  starts: number[];
  life: number;
  kinds: StickerKind[];
  palette: string[];
  size: [number, number];
  avoid: Rect[];
  maxArea: number;
  hardAvoid?: number;
  seed: number;
  W: number;
  H: number;
}): StickerItem[] => {
  const r = rng(o.seed * 104729 + 7);
  const out: StickerItem[] = [];
  const kindOffset = Math.floor(r() * o.kinds.length);
  const frameArea = o.W * o.H;
  for (let i = 0; i < o.n; i++) {
    const t0 = o.starts[i] ?? o.starts[o.starts.length - 1] + (i - o.starts.length + 1) * 8;
    const t1 = t0 + o.life;
    const live = out.filter((s) => s.t0 < t1 && s.t1 > t0);
    let placed = false;
    // pass 0: strict; pass 1: shrink to >=60%; pass 2: allow overlap with non-text avoid rects (avoidHard = text boxes)
    for (let pass = 0; pass < 3 && !placed; pass++) {
      for (let attempt = 0; attempt < 90 && !placed; attempt++) {
        const shrink = pass === 0 ? 1 : 0.6 + 0.4 * (1 - attempt / 90);
        let size = (o.size[0] + r() * (o.size[1] - o.size[0])) * (i === 0 ? 1.25 : 1) * shrink * (o.W / 1080);
        const hw = size / 2 / o.W;
        const hh = size / 2 / o.H;
        const x = 0.1 + r() * 0.8;
        const y = 0.08 + r() * 0.84;
        const box: Rect = [x - hw, y - hh, x + hw, y + hh];
        if (box[0] < 0.02 || box[2] > 0.98 || box[1] < 0.02 || box[3] > 0.98) continue;
        const avoidSet = pass < 2 ? o.avoid : o.avoid.filter((_, ai) => ai >= (o.avoid.length - (o.hardAvoid ?? 0)));
        if (avoidSet.some((a) => rectsOverlap(box, a, 0.005))) continue;
        if (live.some((s) => rectsOverlap(box, [s.x - s.size / 2 / o.W, s.y - s.size / 2 / o.H, s.x + s.size / 2 / o.W, s.y + s.size / 2 / o.H], 0.01))) continue;
        const area = live.reduce((a, s) => a + s.size * s.size, 0) + size * size;
        if (area > o.maxArea * frameArea) continue;
        size = Math.round(size);
        out.push({kind: o.kinds[(i + kindOffset) % o.kinds.length], t0, t1, x, y, size, rot: (r() - 0.5) * 0.7, palette: [o.palette[i % o.palette.length], o.palette[(i + 1) % o.palette.length], o.palette[(i + 2) % o.palette.length]]});
        placed = true;
      }
    }
  }
  return out;
};

export const Stickers: React.FC<{
  n?: number;
  from?: number;
  step?: number;
  starts?: number[];
  life?: number;
  kinds?: StickerKind[];
  palette?: string[];
  size?: [number, number];
  avoid?: Rect[];
  maxArea?: number;
  /** the LAST `hardAvoid` rects of `avoid` are text boxes that are never overlapped (default 0 = all avoid rects are relaxable in pass 3) */
  hardAvoid?: number;
  seed?: number;
  items?: StickerItem[];
}> = ({
  n = 6,
  from = 0,
  step = 8,
  starts,
  life = 36,
  kinds = STICKER_KINDS,
  palette = ['#ff3d8b', '#ffd23f', '#3ddcff', '#7cff6b', '#b36bff'],
  size = [200, 330],
  avoid = [],
  maxArea = 0.25,
  hardAvoid = 0,
  seed = 1,
  items,
}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H} = useVideoConfig();
  const plan =
    items ??
    planStickers({n, starts: starts ?? Array.from({length: n}, (_, i) => from + i * step), life, kinds, palette, size, avoid, maxArea, hardAvoid, seed, W, H});
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {plan.map((s, i) => {
        if (frame < s.t0 || frame >= s.t1) return null;
        const a = frame - s.t0;
        const pop = a < STICKER_POP.length ? STICKER_POP[a] : 1;
        const bf = Math.floor(frame / 3);
        const boilScale = 1 + (hash(seed, bf, i, 1) - 0.5) * 0.04;
        const boilRot = (hash(seed, bf, i, 2) - 0.5) * 0.06;
        const rot = (s.rot ?? 0) + boilRot;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: s.x * W - s.size / 2,
              top: s.y * H - s.size / 2,
              width: s.size,
              height: s.size,
              transform: `rotate(${rot}rad) scale(${pop * boilScale})`,
            }}
          >
            <Sticker kind={s.kind} size={s.size} colors={s.palette} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
