/**
 * film/fonts.ts — identity.fonts {display, body, mono} → real families.
 *  - bundled fonts (src/fonts.ts): 'Anton' 'Inter' 'Space Mono' 'Playfair Display' 'Archivo Black' or aliases condensed|sans|mono|serif|heavy
 *  - any other name is looked up in @remotion/google-fonts and loaded lazily (delayRender-safe).
 * The existing style components read FONTS.* from src/fonts.ts, so `bindFonts` points those slots at the film's
 * identity (display → condensed/heavy/serif, body → sans, mono → mono) for the lifetime of the film.
 */
import {useEffect, useMemo, useState} from 'react';
import {continueRender, delayRender} from 'remotion';
import {getAvailableFonts} from '@remotion/google-fonts';
import {FONTS} from '../fonts';

const ORIGINAL = {...FONTS};
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export type FontTraits = {displayWeight: number; bodyWeight: number; upper: boolean};
const TRAITS: Record<string, FontTraits> = {
  anton: {displayWeight: 400, bodyWeight: 400, upper: true},
  archivoblack: {displayWeight: 400, bodyWeight: 400, upper: true},
  playfairdisplay: {displayWeight: 700, bodyWeight: 400, upper: false},
  inter: {displayWeight: 900, bodyWeight: 500, upper: false},
  spacemono: {displayWeight: 700, bodyWeight: 400, upper: false},
};
export const traitsOf = (family: string): FontTraits => TRAITS[norm(family)] ?? {displayWeight: 700, bodyWeight: 400, upper: false};

/** bundled-font lookup: returns the CSS family or null */
export const resolveBundled = (name: string): string | null => {
  if ((ORIGINAL as Record<string, string>)[name]) return (ORIGINAL as Record<string, string>)[name];
  const n = norm(name);
  for (const v of Object.values(ORIGINAL)) if (norm(v) === n) return v;
  return null;
};

let catalog: ReturnType<typeof getAvailableFonts> | null = null;
const lookupGoogle = (name: string) => {
  catalog = catalog ?? getAvailableFonts();
  const n = norm(name);
  return catalog.find((f) => norm(f.fontFamily) === n) ?? null;
};
/** true when the name is bundled or exists in Google Fonts (used by validateSpec warnings) */
export const isKnownFont = (name: string): boolean => !!resolveBundled(name) || !!lookupGoogle(name);

export type FilmFonts = {display: string; body: string; mono: string};
const warned = new Set<string>();

/** Resolves + (lazily) loads the 3 identity fonts. Blocks the render (delayRender) until Google fonts are in. */
export const useFilmFonts = (names: FilmFonts): FilmFonts => {
  const key = `${names.display}|${names.body}|${names.mono}`;
  const initial = useMemo(() => {
    const out = {} as Record<string, string>;
    (['display', 'body', 'mono'] as const).forEach((k) => {
      out[k] = resolveBundled(names[k]) ?? `${names[k]}, ${k === 'mono' ? ORIGINAL.mono : ORIGINAL.sans}`;
    });
    return out as FilmFonts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const [resolved, setResolved] = useState<FilmFonts>(initial);
  const [handle] = useState(() => delayRender('film-fonts'));
  useEffect(() => {
    let alive = true;
    (async () => {
      const next = {...initial};
      for (const k of ['display', 'body', 'mono'] as const) {
        if (resolveBundled(names[k])) continue;
        const f = lookupGoogle(names[k]);
        if (!f) {
          if (!warned.has(names[k])) { warned.add(names[k]); console.warn(`[film] font "${names[k]}" not found — falling back`); }
          next[k] = k === 'mono' ? ORIGINAL.mono : k === 'body' ? ORIGINAL.sans : ORIGINAL.condensed;
          continue;
        }
        try {
          const mod = await f.load();
          let loaded;
          try { loaded = mod.loadFont('normal', {weights: ['400', '700', '900'] as never, subsets: ['latin'] as never}); } catch { loaded = mod.loadFont(); }
          await loaded.waitUntilDone();
          next[k] = loaded.fontFamily;
        } catch (e) {
          console.warn(`[film] could not load font "${names[k]}"`, e);
        }
      }
      if (alive) setResolved(next);
      continueRender(handle);
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return resolved;
};

/** Point the legacy FONTS slots at the film identity. Returns a restore function. */
export const bindFonts = (f: FilmFonts): (() => void) => {
  const prev = {...FONTS};
  Object.assign(FONTS, {condensed: f.display, heavy: f.display, serif: f.display, sans: f.body, mono: f.mono});
  return () => { Object.assign(FONTS, prev); };
};
