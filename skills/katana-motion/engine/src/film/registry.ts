/**
 * registry.ts — scene registry: Record<string, SceneDef>. Built-in scene types are wired here;
 * other packs add theirs with registerScene() from adapters.ts.
 */
import type React from 'react';
import {z} from 'zod';
import type {Scheme} from './spec';
import * as S from './scenes';

export type SceneDef = {
  component: React.ComponentType<any>;
  /** zod schema of `scene.props`; every field must have a default so partial props always parse */
  propsSchema: z.ZodTypeAny;
  /** length in beats when the spec gives neither beats nor durationSec */
  defaultDurationBeats: number | ((props: Record<string, any>) => number);
  description: string;
  tags: string[];
  /** colour scheme when scene.scheme is not set (default 'base' = palette bg) */
  defaultScheme?: Scheme;
  /** identity.look is applied to this scene's content (footage-like scenes) */
  lookable?: boolean;
  /** energy sub-cut style: 'full' = zoom/pan re-framing + ladder (imagery), 'mild' = ≤5% ticks that keep text in the safe zone (default), 'off' */
  reframe?: 'full' | 'mild' | 'off';
  /** never apply looks (end card) */
  noLook?: boolean;
  /** props the AI/planner can start from (documentation + selfcheck) */
  example?: Record<string, unknown>;
};

const str = (d: string) => z.string().default(d);
const strs = (d: string[]) => z.array(z.string()).default(d);
const num = (d: number) => z.number().default(d);

const footageCommon = {
  src: z.string().optional(),
  inSec: num(0),
  rate: num(1),
  cutEveryBeats: num(0),
  inPoints: z.array(z.number()).default([]),
};

const shape = z.object({
  kind: z.enum(['circle', 'rect', 'tri', 'blob']),
  x: z.number(), y: z.number(), size: z.number(),
  color: z.string().default('accent'),
  delay: z.number().optional(),
  delayBeat: z.number().optional(),
  rotate: z.number().optional(),
  aspect: z.number().optional(),
});

export const SCENES: Record<string, SceneDef> = {
  'hook-word-slam': {
    component: S.HookWordSlam,
    propsSchema: z.object({words: strs(['STOP', 'SCROLLING']), beatsPerWord: num(1), bleed: z.boolean().default(false), blocks: z.boolean().default(false)}),
    defaultDurationBeats: (p) => Math.max(1, (p.words?.length ?? 2) * (p.beatsPerWord ?? 1)),
    description: 'One giant condensed word per beat (BigWordSlam): scale 130→100 + inversion flash on every impact. The hook.',
    tags: ['type', 'hook', 'high-energy'],
    example: {words: ['STOP', 'SCROLLING', 'NOW'], beatsPerWord: 1},
  },
  'kinetic-swiss': {
    component: S.KineticSwiss,
    propsSchema: z.object({mode: z.enum(['grid', 'statement']).default('grid'), words: strs(['MAKE', 'IT', 'MOVE']), lines: strs(['One idea.', 'Every beat.']), accentDot: z.boolean().default(true), cols: z.array(z.number()).optional(), fontScale: num(1)}),
    defaultDurationBeats: 4,
    description: "Swiss typographic grid. mode 'grid': words slide in on a 12-column grid (SwissGridSlide); mode 'statement': rule + masked-reveal lines + rule.",
    tags: ['type', 'swiss', 'editorial'],
    example: {mode: 'grid', words: ['FORM', 'FOLLOWS', 'RHYTHM']},
  },
  manifesto: {
    component: S.Manifesto,
    propsSchema: z.object({words: strs(['WE', 'BUILD', 'THINGS']), wordsPerCut: num(1), beatsPerCut: num(1), accentLast: z.boolean().default(true)}),
    defaultDurationBeats: (p) => Math.max(1, Math.ceil((p.words?.length ?? 3) / (p.wordsPerCut ?? 1)) * (p.beatsPerCut ?? 1)),
    description: 'Brand manifesto (WordByWord): 1–2 words per cut inside a rounded window, cuts locked to the beat; last cut can flip to the accent colour.',
    tags: ['type', 'manifesto', 'brand'],
    example: {words: ['WE', 'MAKE', 'NOISE'], beatsPerCut: 1},
  },
  typewriter: {
    component: S.TypewriterScene,
    propsSchema: z.object({lines: strs(['npx make-film "your idea"']), prompt: str('$ '), title: str('terminal')}),
    defaultDurationBeats: 4,
    description: 'Monospace typewriter in a terminal-like panel with a blinking accent cursor; typing finishes at ~70% of the scene.',
    tags: ['type', 'tech', 'mono'],
    defaultScheme: 'dark',
    example: {lines: ['npm run launch'], prompt: '$ '},
  },
  'luxury-title': {
    component: S.LuxuryTitle,
    propsSchema: z.object({text: str('MAISON'), subtitle: str('')}),
    defaultDurationBeats: 4,
    description: 'Luxury serif closing title (TrackingClose): tracking +30%→+8% with fade, hairline accent rules, optional spaced subtitle.',
    tags: ['type', 'luxury', 'editorial', 'calm'],
    example: {text: 'MAISON NOIR', subtitle: 'Paris — Autumn'},
  },
  'counter-stat': {
    component: S.CounterStat,
    propsSchema: z.object({value: num(100), from: num(0), prefix: str(''), suffix: str(''), decimals: num(0), label: str('users'), caption: str(''), align: z.enum(['left', 'center']).default('left'), numberColor: z.enum(['accent', 'fg']).default('accent')}),
    defaultDurationBeats: 4,
    description: 'Hero metric: number counts up with expo-out (CounterNumber), accent bar draws, label reveals under it.',
    tags: ['data', 'stat', 'proof'],
    example: {value: 98, suffix: '%', label: 'would recommend', caption: 'Survey 2026'},
  },
  'data-bars': {
    component: S.DataBarsScene,
    propsSchema: z.object({data: z.array(z.object({label: z.string(), value: z.number()})).default([{label: 'Q1', value: 20}, {label: 'Q2', value: 45}, {label: 'Q3', value: 80}]), title: strs([]), prefix: str(''), suffix: str('')}),
    defaultDurationBeats: 4,
    description: 'Animated bar chart (DataBars): bars overshoot-grow with exact counting values; the peak bar uses the accent colour; optional title lines.',
    tags: ['data', 'chart', 'proof'],
    example: {title: ['Growth'], data: [{label: 'Jan', value: 24}, {label: 'Feb', value: 51}, {label: 'Mar', value: 96}], suffix: '%'},
  },
  'saas-cards': {
    component: S.SaaSCardsScene,
    propsSchema: z.object({cards: z.array(z.object({title: z.string(), value: z.string(), sub: z.string().optional()})).default([{title: 'Revenue', value: '$12k', sub: '+18%'}, {title: 'Users', value: '4,210', sub: '+9%'}]), layout: z.enum(['stack', 'split']).default('stack'), clickCard: num(1), clickBeat: num(3), deviceTitle: str('Today')}),
    defaultDurationBeats: 6,
    description: "UI cards entering with 3D tilt + a cursor that clicks one (SaaSCards). layout 'split' adds a DeviceFrame phone mock (wide formats).",
    tags: ['ui', 'saas', 'product'],
    defaultScheme: 'dark',
    example: {layout: 'split', cards: [{title: 'MRR', value: '$48k', sub: '+22%'}, {title: 'Churn', value: '1.2%', sub: '-0.4'}]},
  },
  'paper-cut': {
    reframe: 'full',
    component: S.PaperCutScene,
    propsSchema: z.object({shapes: z.array(shape).optional()}),
    defaultDurationBeats: 4,
    description: 'Saul-Bass paper cut-outs (PaperCut): irregular flat shapes popping in stop-motion on twos. Colours are palette tokens (accent|fg|bg|extra0..).',
    tags: ['graphic', 'paper', 'bass'],
    example: {},
  },
  bauhaus: {
    reframe: 'full',
    component: S.BauhausScene,
    propsSchema: z.object({}),
    defaultDurationBeats: 4,
    description: 'Bauhaus build (BauhausBuild): circle, bar and triangle assemble into a composition in the brand palette.',
    tags: ['graphic', 'geometric'],
    example: {},
  },
  memphis: {
    reframe: 'full',
    component: S.MemphisScene,
    propsSchema: z.object({}),
    defaultDurationBeats: 4,
    description: 'Memphis pop (MemphisPop): bouncing shapes, squiggles and dots with hard offset shadows in palette colours.',
    tags: ['graphic', 'playful', 'kawaii'],
    example: {},
  },
  riso: {
    reframe: 'full',
    component: S.RisoScene,
    propsSchema: z.object({text: str('RISO')}),
    defaultDurationBeats: 4,
    description: 'Two-ink risograph (RisoLayers): multiply-blended accent circle + display word with per-frame mis-registration on cream paper.',
    tags: ['graphic', 'print', 'zine'],
    example: {text: 'PRINT'},
  },
  icons: {
    component: S.IconsScene,
    propsSchema: z.object({icons: strs(['chart', 'arrow', 'check', 'bolt']), labels: strs([])}),
    defaultDurationBeats: 4,
    description: 'Swiss stroke icons that draw themselves (SwissIcons: chart|arrow|check|bolt|circle|grid) with optional mono labels.',
    tags: ['graphic', 'icons', 'swiss'],
    example: {icons: ['chart', 'bolt', 'check'], labels: ['Track', 'Ship', 'Win']},
  },
  footage: {
    reframe: 'full',
    component: S.FootageScene,
    propsSchema: z.object({...footageCommon, fit: z.enum(['cover', 'contain']).default('cover'), ramp: z.object({startBeat: z.number(), endBeat: z.number(), rate: z.number().default(0.3)}).optional()}),
    defaultDurationBeats: 4,
    description: 'Video clip (Clip/OffthreadVideo from public/): in-point, playback rate, beat-based speed ramp, optional montage cut every N beats; placeholder footage when no src.',
    tags: ['footage', 'video'],
    defaultScheme: 'dark',
    lookable: true,
    example: {src: 'film/clip.mp4', inSec: 1.5, cutEveryBeats: 2},
  },
  'zine-footage': {
    reframe: 'full',
    component: S.ZineFootageScene,
    propsSchema: z.object({...footageCommon, lightKey: z.enum(['accent', 'paper']).default('accent'), doodles: z.boolean().default(true)}),
    defaultDurationBeats: 4,
    description: 'Xerox/zine footage: footage → ZineThreshold (ink→accent duotone, threshold varies per cut) + hand-drawn LineBoil doodles. One cut per beat by default.',
    tags: ['footage', 'zine', 'katana', 'high-energy'],
    defaultScheme: 'dark',
    example: {cutEveryBeats: 1, doodles: true},
  },
  'end-card': {
    component: S.EndCardScene,
    propsSchema: z.object({}),
    defaultDurationBeats: 4,
    description: 'Closing card (EndCard) built from spec.endCard: logo/brand, CTA pill, URL — inside the safe zone. Appended automatically.',
    tags: ['end', 'cta'],
    defaultScheme: 'dark',
    noLook: true,
    example: {},
  },
  solid: {
    component: S.SolidScene,
    propsSchema: z.object({}),
    defaultDurationBeats: 4,
    description: 'Plain scheme-coloured background; the scene text layers carry the content. Also the fallback for unknown scene types.',
    tags: ['basic'],
    example: {},
  },
};
