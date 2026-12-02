/**
 * palettes.ts — curated, VERIFIED colour palettes + a distinguishability audit + a derive() that repairs brand colours.
 *
 * Why: palettes where two colours cannot be told apart (accent vs extra, text vs background, red vs green for colour-blind viewers)
 * make a film look broken. Every palette in PALETTES passes auditPalette() with zero errors and zero warnings (checked by selfcheck.ts).
 *
 * Rules enforced (numbers, not taste):
 *   ink on bg        WCAG contrast >= 4.5 (warning) / >= 3 (error)         — body text must be readable
 *   accent on bg     contrast >= 3 (warning) / >= 1.8 (error)               — the hero colour must separate from the background
 *   extras on bg     contrast >= 3 (warning) / >= 1.8 (error)
 *   accent vs extras pairwise CIE76 ΔE >= 25 (warning) / >= 10 (error)      — "two different colours" must look different
 *   colour blindness the same pairs simulated for protan/deutan/tritan must keep ΔE >= 12 (warning) — ~8 % of men
 * Pure functions, no React: usable from the CLI (scripts/palette-tool.mjs) and from the validator (spec.ts).
 */

export type Palette = {bg: string; ink: string; accent: string; extra: string[]};
export type NamedPalette = Palette & {mood: string; use: string};

// ───────────────────────── colour maths ─────────────────────────
export const normHex = (h: string): string => {
  const s = h.trim().replace('#', '');
  const f = s.length === 3 ? s.split('').map((c) => c + c).join('') : s;
  return '#' + f.toUpperCase();
};
const rgb = (h: string): [number, number, number] => {
  const n = parseInt(normHex(h).slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = (c: number[]) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
const lin = (v: number) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
const unlin = (x: number) => 255 * (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
const luminance = (h: string) => { const [r, g, b] = rgb(h); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
export const contrast = (a: string, b: string): number => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const lab = (h: string): [number, number, number] => {
  const [r, g, b] = rgb(h).map(lin);
  const X = (0.4124564 * r + 0.3575761 * g + 0.1804375 * b) / 0.95047;
  const Y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
  const Z = (0.0193339 * r + 0.119192 * g + 0.9503041 * b) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
};
/** CIE76 colour difference. ~2 = barely noticeable, ~10 = clearly different, 25+ = unmistakably different colours */
export const deltaE = (a: string, b: string): number => {
  const [l1, a1, b1] = lab(a), [l2, a2, b2] = lab(b);
  return Math.hypot(l1 - l2, a1 - a2, b1 - b2);
};
// Machado et al. 2009, severity 1.0, applied in linear RGB
const CVD: Record<string, number[][]> = {
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
};
const simulate = (h: string, kind: string): string => {
  const c = rgb(h).map(lin), m = CVD[kind];
  return toHex(m.map((row) => unlin(Math.max(0, Math.min(1, row[0] * c[0] + row[1] * c[1] + row[2] * c[2])))));
};
const hsl = (h: string): [number, number, number] => {
  const [r, g, b] = rgb(h).map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const hh = d === 0 ? 0 : mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [hh * 60, s, l];
};
const fromHsl = (h: number, s: number, l: number): string => {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return toHex([(r + m) * 255, (g + m) * 255, (b + m) * 255]);
};

// ───────────────────────── audit ─────────────────────────
export type PaletteAudit = {errors: string[]; warnings: string[]; metrics: {inkBg: number; accentBg: number; minExtraBg: number; minPairDE: number; minPairDECvd: number}; nearest?: string};

export const auditPalette = (p: Palette): PaletteAudit => {
  const errors: string[] = [], warnings: string[] = [];
  const bg = normHex(p.bg), ink = normHex(p.ink), accent = normHex(p.accent), extra = (p.extra ?? []).map(normHex);
  const inkBg = contrast(ink, bg);
  if (inkBg < 3) errors.push(`ink ${ink} on bg ${bg} has contrast ${inkBg.toFixed(1)}:1 (<3): text is unreadable`);
  else if (inkBg < 4.5) warnings.push(`ink ${ink} on bg ${bg} has contrast ${inkBg.toFixed(1)}:1 (<4.5): body text will be hard to read`);
  const accentBg = contrast(accent, bg);
  if (accentBg < 1.8) errors.push(`accent ${accent} on bg ${bg} has contrast ${accentBg.toFixed(1)}:1 (<1.8): the accent is invisible`);
  else if (accentBg < 3) warnings.push(`accent ${accent} on bg ${bg} has contrast ${accentBg.toFixed(1)}:1 (<3): weak accent`);
  let minExtraBg = 99;
  extra.forEach((e, i) => {
    const c = contrast(e, bg); minExtraBg = Math.min(minExtraBg, c);
    if (c < 1.8) errors.push(`extra[${i}] ${e} on bg ${bg} has contrast ${c.toFixed(1)}:1 (<1.8): it disappears into the background`);
    else if (c < 3) warnings.push(`extra[${i}] ${e} on bg ${bg} has contrast ${c.toFixed(1)}:1 (<3)`);
  });
  const set = [{n: 'accent', c: accent}, ...extra.map((c, i) => ({n: `extra[${i}]`, c}))];
  let minDE = 999, minCvd = 999;
  for (let i = 0; i < set.length; i++) for (let j = i + 1; j < set.length; j++) {
    const de = deltaE(set[i].c, set[j].c); minDE = Math.min(minDE, de);
    if (de < 10) errors.push(`${set[i].n} ${set[i].c} and ${set[j].n} ${set[j].c} are practically the same colour (ΔE ${de.toFixed(0)} <10)`);
    else if (de < 25) warnings.push(`${set[i].n} ${set[i].c} and ${set[j].n} ${set[j].c} are hard to tell apart (ΔE ${de.toFixed(0)} <25)`);
    for (const k of Object.keys(CVD)) {
      const d2 = deltaE(simulate(set[i].c, k), simulate(set[j].c, k)); minCvd = Math.min(minCvd, d2);
      if (d2 < 12 && de >= 25) warnings.push(`${set[i].n} and ${set[j].n} look the same to ${k} colour-blind viewers (ΔE ${d2.toFixed(0)} <12): differ in lightness too`);
    }
  }
  // do not repeat the same cvd warning for each kind
  const uniq = Array.from(new Set(warnings));
  const out: PaletteAudit = {errors, warnings: uniq, metrics: {inkBg, accentBg, minExtraBg: minExtraBg === 99 ? 0 : minExtraBg, minPairDE: minDE === 999 ? 0 : minDE, minPairDECvd: minCvd === 999 ? 0 : minCvd}};
  if (errors.length || uniq.length) out.nearest = nearestPalette(p);
  return out;
};

// ───────────────────────── library ─────────────────────────
export const PALETTES: Record<string, NamedPalette> = {
  // ── dark backgrounds ──
  'katana-acid':   {bg: '#0A0A0C', ink: '#F4F1EA', accent: '#D7FF1F', extra: ['#FF2E63', '#27E1FF', '#FFB020'], mood: 'agresivo, calle, drop', use: 'moda, sneakers, edits Katana, música urbana'},
  'neon-night':    {bg: '#0B0B1A', ink: '#F2F2FF', accent: '#00E5FF', extra: ['#FF3D81', '#FFD60A', '#A78BFA'], mood: 'nocturno, electrónico', use: 'gaming, eventos, música electrónica'},
  'signal-red':    {bg: '#0E0E10', ink: '#F6F3EE', accent: '#FF3B1F', extra: ['#FFC400', '#35D0BA', '#7AA2FF'], mood: 'urgente, deportivo', use: 'deporte, ofertas, lanzamientos'},
  'fintech-ink':   {bg: '#0A1730', ink: '#F3F1EC', accent: '#2EE6A6', extra: ['#A78BFA', '#FFB020', '#FF5C8A'], mood: 'confiable, tech', use: 'SaaS, fintech, apps'},
  'amber-prestige':{bg: '#14110D', ink: '#F2E8D5', accent: '#E3A857', extra: ['#8FB9A8', '#E0705A', '#377ABE'], mood: 'premium, cálido, serio', use: 'lujo, documental, inmobiliaria, hotelería'},
  'sodium-night':  {bg: '#0E1A2B', ink: '#F2EDE0', accent: '#F28C28', extra: ['#5AA9E6', '#7BC47F', '#E9D8A6'], mood: 'ciudad de noche, romántico', use: 'automotriz, moda nocturna, romance'},
  'ocean-day':     {bg: '#07263B', ink: '#EAF6FF', accent: '#FFC857', extra: ['#4CC9F0', '#FF6B6B', '#C7E6A8'], mood: 'fresco, optimista', use: 'viajes, bebidas, bienestar'},
  'forest-calm':   {bg: '#0F1F18', ink: '#EFF5EC', accent: '#B6F36B', extra: ['#F2A65A', '#6EC1E4', '#E56B8A'], mood: 'natural, tranquilo', use: 'salud, sostenibilidad, alimentos'},
  'violet-pop':    {bg: '#120B24', ink: '#F7F3FF', accent: '#FF5CAA', extra: ['#97F7E7', '#FFD166', '#7DB2FF'], mood: 'juvenil, creativo', use: 'apps sociales, cultura, belleza'},
  'mono-lime':     {bg: '#0B0B0B', ink: '#FFFFFF', accent: '#C6FF00', extra: ['#FF4D4D', '#4DB8FF', '#B9B9B9'], mood: 'minimal agresivo', use: 'tech, streetwear, trailers'},
  // ── light backgrounds ──
  'swiss-signal':  {bg: '#F4F1EA', ink: '#111111', accent: '#E8341C', extra: ['#0B1E3F', '#1B7F5C', '#8B7818'], mood: 'editorial, corporativo con carácter', use: 'B2B, tipografía cinética, manifiestos'},
  'paper-cut-red': {bg: '#F2E8D5', ink: '#111111', accent: '#D8301F', extra: ['#1F5FA8', '#2E7D4F', '#7E4325'], mood: 'artesanal, cine clásico', use: 'títulos, recorte de papel, historia'},
  'clinic-warm':   {bg: '#FAFAF7', ink: '#1F2A2E', accent: '#1F7A68', extra: ['#B5613A', '#5967C7', '#8B183F'], mood: 'limpio, humano', use: 'salud, skincare, educación'},
  'memphis-bold':  {bg: '#FFFFFF', ink: '#1D1D1D', accent: '#E8225F', extra: ['#00829B', '#5B3FE0', '#C25A00'], mood: 'pop, juguetón', use: 'humor, marcas jóvenes, retail'},
  'riso-zine':     {bg: '#F5F1E8', ink: '#14213D', accent: '#D6197E', extra: ['#2F4FB4', '#188B8B', '#C26A00'], mood: 'zine, cultura, evento', use: 'eventos, música indie, cultura'},
  'editorial-serif':{bg: '#F6F1E9', ink: '#1B1B1B', accent: '#9E2B25', extra: ['#1E3A5F', '#4B6B3C', '#AD7E1F'], mood: 'revista, lujo sobrio', use: 'moda, editorial, vinos, joyería'},
  'mono-print':    {bg: '#F2F2F2', ink: '#0A0A0A', accent: '#0050E6', extra: ['#D92D20', '#00794F', '#6B6B6B'], mood: 'técnico, neutro', use: 'documentación, datos, producto'},
  // ── mid-tone ──
  'desert-moebius':{bg: '#2B2D42', ink: '#F4EBDD', accent: '#FF9F7A', extra: ['#68F3C5', '#F2C14E', '#8FB8FF'], mood: 'viaje, ciencia ficción suave', use: 'turismo, narrativa, ilustración'},
};

export const paletteNames = () => Object.keys(PALETTES);

/** Accepts a palette name ("katana-acid") or an object; returns an object (unknown names are left as-is so zod reports a useful error). */
export const resolvePaletteInput = (v: unknown): unknown => {
  if (typeof v === 'string') {
    const k = v.trim().toLowerCase();
    const p = PALETTES[k];
    if (p) return {bg: p.bg, ink: p.ink, accent: p.accent, extra: p.extra};
    return {__unknownPalette: v};
  }
  return v;
};

/** The library palette whose bg+accent are closest to the given one (to suggest "use this instead"). */
export const nearestPalette = (p: Palette): string => {
  let best = '', score = 1e9;
  for (const [name, q] of Object.entries(PALETTES)) {
    const s = deltaE(p.bg, q.bg) + deltaE(p.accent, q.accent) * 0.6 + deltaE(p.ink, q.ink) * 0.3;
    if (s < score) { score = s; best = name; }
  }
  return best;
};

// ───────────────────────── derive: repair brand colours ─────────────────────────
export type DeriveResult = {palette: Palette; changes: string[]; audit: PaletteAudit};

/** Shift lightness (keeping hue/saturation) until `c` reaches `minRatio` contrast against `bg`; returns the adjusted colour. */
const fitContrast = (c: string, bg: string, minRatio: number): string => {
  if (contrast(c, bg) >= minRatio) return normHex(c);
  const [h, s, l] = hsl(c);
  const dir = luminance(bg) < 0.4 ? 1 : -1;
  for (let i = 1; i <= 50; i++) {
    const cand = fromHsl(h, s, Math.max(0, Math.min(1, l + dir * i * 0.015)));
    if (contrast(cand, bg) >= minRatio) return cand;
  }
  return normHex(c);
};

/**
 * Build a compliant palette from brand colours. brand[0] = the accent (hero colour); the rest are secondary brand colours.
 * bgMode 'auto' picks the dark or light background that serves the brand colours best. Colours that cannot be told apart are
 * re-hued / re-lit; missing extras are filled from a hue wheel with maximum distance to everything already chosen.
 */
export const derivePalette = (brand: string[], bgMode: 'auto' | 'dark' | 'light' | string = 'auto', extrasWanted = 3, inkHex?: string): DeriveResult => {
  const changes: string[] = [];
  const colours = brand.map(normHex);
  const dark = '#0A0A0C', light = '#F4F1EA';
  const minC = (bg: string) => Math.min(...colours.map((c) => contrast(c, bg)));
  const fixedBg = /^#?[0-9a-f]{3}([0-9a-f]{3})?$/i.test(bgMode) ? normHex(bgMode) : null; // a HEX = keep that exact background
  const bg = fixedBg ?? (bgMode === 'dark' ? dark : bgMode === 'light' ? light : minC(dark) >= minC(light) ? dark : light);
  const ink = inkHex && contrast(normHex(inkHex), bg) >= 4.5 ? normHex(inkHex) : luminance(bg) < 0.4 ? '#F4F1EA' : '#111111';
  changes.push(`bg ${bg} (${fixedBg ? 'kept' : bgMode === 'auto' ? 'best contrast for the brand colours' : bgMode}), ink ${ink} (${contrast(ink, bg).toFixed(1)}:1)`);
  const picked: string[] = [];
  const cvdMin = (a: string, b: string) => Math.min(...Object.keys(CVD).map((k) => deltaE(simulate(a, k), simulate(b, k))));
  // "distinct" = clearly different for normal vision (ΔE>=25) AND still different for protan/deutan/tritan viewers (ΔE>=12)
  // a colour must also be unmistakable from the text (ink) and the background — a near-black brown next to black text is "different" on paper only
  const distinct = (x: string, set: string[]) => set.every((q) => deltaE(x, q) >= 25 && cvdMin(x, q) >= 12) && deltaE(x, ink) >= 30 && deltaE(x, bg) >= 30;
  colours.forEach((c, i) => {
    let x = fitContrast(c, bg, 3);
    if (x !== c) changes.push(`${i === 0 ? 'accent' : 'brand colour ' + c} ${c} → ${x} (contrast with bg raised to ≥3:1)`);
    if (!distinct(x, picked)) {
      // nearest variant (smallest hue/lightness move) that is distinguishable from everything already chosen
      const [h, s, l] = hsl(x);
      const cands: {v: string; cost: number}[] = [];
      for (let dh = 0; dh <= 180; dh += 15) for (const sign of dh ? [1, -1] : [1]) for (const dl of [0, 0.08, -0.08, 0.16, -0.16, 0.24, -0.24]) {
        cands.push({v: fitContrast(fromHsl((h + sign * dh + 360) % 360, Math.max(0.55, s), Math.min(0.9, Math.max(0.15, l + dl))), bg, 3), cost: dh + Math.abs(dl) * 260});
      }
      cands.sort((a, b) => a.cost - b.cost);
      const hit = cands.find((k) => distinct(k.v, picked));
      if (!hit) { changes.push(`${c} dropped: cannot be made distinguishable from the other brand colours`); return; }
      changes.push(`${c} → ${hit.v} so it stays distinguishable from the other colours (also for colour-blind viewers)`);
      x = hit.v;
    }
    picked.push(x);
  });
  const accent = picked[0] ?? fitContrast('#D7FF1F', bg, 3);
  const extras = picked.slice(1, 1 + extrasWanted);
  // fill up from a hue wheel
  const wheel: string[] = [];
  for (let h = 0; h < 360; h += 20) for (const l of [0.45, 0.55, 0.65]) wheel.push(fitContrast(fromHsl(h, 0.8, l), bg, 3));
  while (extras.length < extrasWanted) {
    const cur = [accent, ...extras];
    let best = '', bs = -1;
    for (const w of wheel) {
      const sc = Math.min(...cur.map((q) => deltaE(w, q))), sc2 = Math.min(...cur.map((q) => Math.min(...Object.keys(CVD).map((k) => deltaE(simulate(w, k), simulate(q, k))))));
      if (sc >= 25 && sc2 >= 12 && deltaE(w, ink) >= 30 && deltaE(w, bg) >= 30 && sc + sc2 > bs) { bs = sc + sc2; best = w; }
    }
    if (!best) break;
    extras.push(best); changes.push(`added extra ${best} (maximum distance from the other colours, safe for colour-blind viewers)`);
  }
  const palette: Palette = {bg, ink, accent, extra: extras};
  return {palette, changes, audit: auditPalette(palette)};
};
