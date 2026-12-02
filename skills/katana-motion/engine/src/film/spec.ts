/**
 * spec.ts — FilmSpec: the JSON contract between "one prompt" and the renderer.
 * Claude writes a FilmSpec; <Film spec={...}/> renders the whole finished film from it.
 * Pure (zod only) so it can run in node (validation, selfcheck) as well as in the browser.
 */
import {z} from 'zod';
import {PALETTES, auditPalette, paletteNames, resolvePaletteInput} from './palettes';

export const FORMATS = ['9:16', '4:5', '1:1', '16:9'] as const;
export type FormatKey = (typeof FORMATS)[number];

export const FORMAT_DIMS: Record<FormatKey, {width: number; height: number}> = {
  '9:16': {width: 1080, height: 1920},
  '4:5': {width: 1080, height: 1350},
  '1:1': {width: 1080, height: 1080},
  '16:9': {width: 1920, height: 1080},
};

/** Same fractions as src/styles/safeZones.tsx (duplicated so this file stays node-pure). */
export const SAFE_FRACTIONS: Record<FormatKey, {top: number; bottom: number; left: number; right: number}> = {
  '9:16': {top: 0.14, bottom: 0.25, left: 0.055, right: 0.11},
  '4:5': {top: 0.08, bottom: 0.12, left: 0.05, right: 0.05},
  '1:1': {top: 0.06, bottom: 0.06, left: 0.06, right: 0.06},
  '16:9': {top: 0.08, bottom: 0.08, left: 0.07, right: 0.07},
};

export const EASINGS = ['expoOut', 'quartInOut', 'backOut', 'sineInOut'] as const;
export const ENERGIES = ['calma', 'media', 'alta', 'katana'] as const;
export type EnergyLevel = (typeof ENERGIES)[number];
export const TEXT_ROLES = ['headline', 'sub', 'tag', 'cta'] as const;
/** base = palette bg as background; light/dark = the lighter/darker of bg|ink as background; accent = accent as background */
export const SCHEMES = ['base', 'light', 'dark', 'accent'] as const;
export type Scheme = (typeof SCHEMES)[number];

const hex = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'must be a HEX colour such as "#C6FF00" or "#fff"');

export const textItemSchema = z.object({
  content: z.string().min(1, 'text content must not be empty'),
  /** key in the text-anim registry: none|fade|pop|slam|slide-up|mask|type|tracking|word-stagger (+ registered) */
  anim: z.string().default('fade'),
  role: z.enum(TEXT_ROLES).default('headline'),
  /** when the text starts, relative to the scene start: {beat: n} or {sec: s} */
  at: z.union([z.object({beat: z.number().min(0)}), z.object({sec: z.number().min(0)})]).default({beat: 0}),
  /** visible length in beats (default: until the scene ends) */
  holdBeats: z.number().positive().optional(),
  /** region inside the safe zone (default by role: tag=top, headline/sub/cta=bottom) */
  pos: z.enum(['top', 'center', 'bottom']).optional(),
  align: z.enum(['left', 'center', 'right']).optional(),
  /** size multiplier on the role's base size */
  size: z.number().min(0.3).max(3).optional(),
  /** 'fg'|'accent'|'bg'|'ink'|'extra0'.. or a HEX */
  color: z.string().optional(),
});
export type TextItem = z.infer<typeof textItemSchema>;

export const transitionInSchema = z.object({
  /** key in the transition registry (cut|fade|slide|wipe|filmBurn|linearBlur|flashBurn|whipPan|...) */
  type: z.string().default('cut'),
  /** frames; 0 = the transition type's own default duration (cut stays a cut) */
  durationFrames: z.number().int().min(0).max(60).default(0),
  props: z.record(z.any()).optional(),
});
export type TransitionIn = z.infer<typeof transitionInSchema>;

export const sceneSchema = z.object({
  id: z.string().min(1),
  /** key into the scene registry (see registry.ts) */
  type: z.string().min(1),
  /** length in beats (quantised to 0.5) — wins over durationSec; if both missing the type's default is used */
  beats: z.number().positive().optional(),
  durationSec: z.number().positive().optional(),
  props: z.record(z.any()).default({}),
  /** colour scheme of this scene (default: the scene type's own default) */
  scheme: z.enum(SCHEMES).optional(),
  transitionIn: transitionInSchema.default({}),
  /** camera spec, passed through to the registered camera (built-in: zoom, pan, roll, handheld) */
  camera: z.record(z.any()).optional(),
  text: z.array(textItemSchema).optional(),
  /** overlay keys, "key:intensity" (e.g. "grain:0.3") or {key, intensity?, params?} for per-overlay options */
  overlays: z.array(z.union([z.string(), z.object({key: z.string(), intensity: z.number().optional(), params: z.record(z.any()).optional()})])).optional(),
  /** energy sub-cuts re-frame this scene on beats (default per scene type: 'full' zoom/pan steps for imagery, 'mild' ≤5% ticks for type/UI; 'off' keeps the framing locked) */
  reframe: z.enum(['full', 'mild', 'off']).optional(),
  /** per-scene look override (key in the look registry) */
  look: z.string().optional(),
});
export type SceneSpec = z.infer<typeof sceneSchema>;

const paletteObject = z.object({
  bg: hex.default('#F4F1EA'),
  ink: hex.default('#111111'),
  // defaults = the verified library palette "swiss-signal" (lime #C6FF00 on cream was the old default: contrast 1.1 = invisible)
  accent: hex.default('#E8341C'),
  extra: z.array(hex).default([]),
});
/** A palette is either an object {bg, ink, accent, extra[]} or the NAME of a verified library palette (see palettes.ts / references/paletas.md). */
export const paletteSchema = z.any().transform((v, ctx) => {
  const r = resolvePaletteInput(v) as Record<string, unknown>;
  if (r && typeof r === 'object' && '__unknownPalette' in r) {
    ctx.addIssue({code: 'custom', message: `unknown palette "${String(r.__unknownPalette)}" — use one of: ${paletteNames().join(', ')} (or give {bg, ink, accent, extra})`});
    return z.NEVER;
  }
  const parsed = paletteObject.safeParse(r);
  if (!parsed.success) { parsed.error.issues.forEach((i) => ctx.addIssue({...i} as never)); return z.NEVER; }
  return parsed.data;
}) as unknown as typeof paletteObject;

export const identitySchema = z.object({
  trickLine: z.string().min(8, 'trickLine is required: "The trick is <device> on <timing> so that <effect>"').default('The trick is one idea on every beat so that it sticks.'),
  motif: z.string().default(''),
  // palette omitted entirely → the verified "swiss-signal" palette; a PARTIAL palette keeps its own colours (no inherited extras)
  palette: paletteSchema.default({bg: PALETTES['swiss-signal'].bg, ink: PALETTES['swiss-signal'].ink, accent: PALETTES['swiss-signal'].accent, extra: PALETTES['swiss-signal'].extra}),
  fonts: z
    .object({
      display: z.string().default('Anton'),
      body: z.string().default('Inter'),
      mono: z.string().default('Space Mono'),
    })
    .default({}),
  easing: z.enum(EASINGS).default('expoOut'),
  texture: z
    .object({
      grain: z.number().min(0).max(1).default(0.1),
      halation: z.number().min(0).max(1).default(0),
      vignette: z.number().min(0).max(1).default(0),
      chroma: z.number().min(0).max(1).default(0),
      grade: z
        .object({
          contrast: z.number().min(0.5).max(2).default(1),
          saturate: z.number().min(0).max(2).default(1),
          brightness: z.number().min(0.5).max(1.5).default(1),
        })
        .optional(),
    })
    .default({}),
  /** global look preset (clean|zine|... + registered). Applies to 'lookable' scenes (footage) unless a look registers scope 'all' */
  look: z.string().default('clean'),
  /**
   * Full-screen flash policy.  off  = no energy flashes, no flash-type transitions (they become fades / dips), no word-invert flash.
   *                            soft = (default) accent-tinted energy flashes at 30% peak, flash transitions softened (never white), no word-invert flash.
   *                            full = classic Katana white/accent hits (peak 70/80%), flashlight/flashBurn transitions, 1-frame word invert.
   */
  flash: z.enum(['off', 'soft', 'full']).default('soft'),
});
export type Identity = z.infer<typeof identitySchema>;

export const musicSchema = z.object({
  /** free-form note (e.g. licensing); ignored by the renderer */
  comment: z.string().optional(),
  /** file under public/ (staticFile). Omit for a silent film */
  src: z.string().optional(),
  bpm: z.number().min(40).max(220).default(120),
  /** position (seconds) of the first downbeat inside the audio file; the audio is trimmed so it lands on film frame 0 */
  offsetSec: z.number().min(0).default(0),
  energy: z.enum(ENERGIES).default('media'),
  volume: z.number().min(0).max(1).default(1),
});

export const endCardSchema = z.object({
  brand: z.string().min(1),
  cta: z.string().default(''),
  url: z.string().default(''),
  logoSrc: z.string().optional(),
  beats: z.number().positive().default(4),
  transitionIn: transitionInSchema.default({type: 'fade', durationFrames: 8}),
});

export const filmSpecSchema = z.object({
  version: z.literal(1).default(1),
  meta: z.object({
    title: z.string().min(1),
    format: z.enum(FORMATS).default('9:16'),
    fps: z.union([z.literal(24), z.literal(30), z.literal(60)]).default(30),
    /** optional target; the last content scene absorbs the difference (with a warning) */
    durationSec: z.number().positive().optional(),
    seed: z.number().int().default(1),
  }),
  identity: identitySchema.default({}),
  music: musicSchema.default({}),
  scenes: z.array(sceneSchema).min(1, 'a film needs at least one scene'),
  endCard: endCardSchema,
});
export type FilmSpec = z.infer<typeof filmSpecSchema>;
export type FilmSpecInput = z.input<typeof filmSpecSchema>;

/** Render defaults for a format: pixel size, safe-zone fractions and sensible identity defaults. */
export const defaultsFor = (format: FormatKey = '9:16') => {
  const dims = FORMAT_DIMS[format];
  return {
    format,
    ...dims,
    fps: 30 as const,
    safe: SAFE_FRACTIONS[format],
    identity: identitySchema.parse({}),
    music: musicSchema.parse({}),
    /** bpm whose beat is an integer number of frames at 30 fps: 150, 120, 100, 90, 75, 60 */
    cleanBpms: [150, 120, 100, 90, 75, 60],
  };
};

export type KnownKeys = {
  scenes?: string[];
  transitions?: string[];
  overlays?: string[];
  looks?: string[];
  textAnims?: string[];
  fonts?: (name: string) => boolean;
};

export type ValidationResult =
  | {ok: true; spec: FilmSpec; warnings: string[]}
  | {ok: false; errors: string[]; warnings: string[]};

const lum = (h: string): number => {
  const s = h.replace('#', '');
  const f = s.length === 3 ? s.split('').map((c) => c + c).join('') : s;
  const n = parseInt(f, 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const contrastRatio = (a: string, b: string): number => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

/**
 * Validate (and normalise) a FilmSpec. Never throws. `errors` are human-readable ("scenes[2].type: ..."),
 * `warnings` are non-fatal findings (unknown registry keys fall back safely at render time).
 */
export const validateSpec = (input: unknown, known: KnownKeys = {}): ValidationResult => {
  const parsed = filmSpecSchema.safeParse(input);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((i) => {
      const path = i.path.map((p, k) => (typeof p === 'number' ? `[${p}]` : (k ? '.' : '') + p)).join('') || '(root)';
      return `${path}: ${i.message}`;
    });
    return {ok: false, errors, warnings: []};
  }
  const spec = parsed.data;
  const warnings: string[] = [];
  const check = (list: string[] | undefined, key: string, where: string, what: string) => {
    if (list && !list.includes(key)) warnings.push(`${where}: unknown ${what} "${key}" (known: ${list.slice(0, 12).join(', ')}${list.length > 12 ? ', …' : ''}) — a safe fallback will be used`);
  };
  const ids = new Set<string>();
  spec.scenes.forEach((s, i) => {
    const w = `scenes[${i}] (${s.id})`;
    if (ids.has(s.id)) warnings.push(`${w}: duplicate scene id`);
    ids.add(s.id);
    check(known.scenes, s.type, w, 'scene type');
    if (i > 0) check(known.transitions, s.transitionIn.type, w + '.transitionIn', 'transition');
    if (s.look) check(known.looks, s.look, w, 'look');
    (s.overlays ?? []).forEach((o) => check(known.overlays, (typeof o === 'string' ? o : o.key).split(':')[0], w + '.overlays', 'overlay'));
    (s.text ?? []).forEach((t, k) => {
      check(known.textAnims, t.anim, `${w}.text[${k}]`, 'text anim');
      if (t.role === 'headline' && t.content.length > 60) warnings.push(`${w}.text[${k}]: headline has ${t.content.length} chars — keep headlines under ~60 for legibility`);
    });
    if (i === 0 && s.transitionIn.type !== 'cut') warnings.push(`${w}: transitionIn on the first scene is ignored`);
  });
  check(known.looks, spec.identity.look, 'identity.look', 'look');
  check(known.transitions, spec.endCard.transitionIn.type, 'endCard.transitionIn', 'transition');
  if (known.fonts) (['display', 'body', 'mono'] as const).forEach((k) => { if (!known.fonts!(spec.identity.fonts[k])) warnings.push(`identity.fonts.${k}: "${spec.identity.fonts[k]}" is not a bundled font nor a known Google font`); });
  const pal = auditPalette(spec.identity.palette);
  warnings.push(...pal.warnings.map((w) => `identity.palette: ${w}`));
  if (pal.errors.length) {
    return {ok: false, errors: pal.errors.map((e) => `identity.palette: ${e}`).concat(`identity.palette: use a verified palette instead — closest: "${pal.nearest}" → "palette": "${pal.nearest}" (all: ${paletteNames().join(', ')}) or repair brand colours with \`node scripts/palette-tool.mjs derive <hex> ...\``), warnings};
  }
  if (pal.warnings.length && pal.nearest) warnings.push(`identity.palette: closest verified palette is "${pal.nearest}" (\`"palette": "${pal.nearest}"\`)`);
  const secPerBeat = 60 / spec.music.bpm;
  if (spec.meta.durationSec) {
    const total = spec.scenes.reduce((a, s) => a + (s.beats ?? (s.durationSec ? s.durationSec / secPerBeat : 0)), 0) + spec.endCard.beats;
    if (spec.scenes.every((s) => s.beats || s.durationSec) && Math.abs(total * secPerBeat - spec.meta.durationSec) > secPerBeat)
      warnings.push(`meta.durationSec=${spec.meta.durationSec}s but scenes sum to ${(total * secPerBeat).toFixed(1)}s — the last content scene will be stretched/trimmed to fit`);
  }
  if (spec.meta.fps === 30 && !Number.isInteger((30 * 60) / spec.music.bpm)) warnings.push(`music.bpm=${spec.music.bpm}: a beat is ${((30 * 60) / spec.music.bpm).toFixed(2)} frames at 30 fps (cuts are rounded to the nearest frame; ${defaultsFor().cleanBpms.join('/')} give exact beats)`);
  return {ok: true, spec, warnings};
};
