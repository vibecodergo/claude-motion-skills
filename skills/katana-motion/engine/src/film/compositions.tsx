/**
 * compositions.tsx — the Film composition metadata shared by Root.tsx and test-entry.tsx.
 * `filmCompositions` = generic `Film` (props {spec}; size/fps/duration from the spec) + one `Film-<example>` per example.
 */
import {Film, filmCalculateMetadata, prepareFilm} from './FilmComposition';
import {z} from 'zod';
import type {FilmSpecInput} from './spec';
import a from './examples/a-sneaker-drop.json';
import b from './examples/b-saas-launch.json';
import c from './examples/c-luxury-product.json';
import d from './examples/d-lyric.json';
import e from './examples/e-brand-reveal.json';

export const filmExamples: Record<string, FilmSpecInput> = {
  'a-sneaker-drop': a as FilmSpecInput,
  'b-saas-launch': b as FilmSpecInput,
  'c-luxury-product': c as FilmSpecInput,
  'd-lyric': d as FilmSpecInput,
  'e-brand-reveal': e as FilmSpecInput,
};

export const filmSchema = z.object({spec: z.any()});

export type FilmCompositionMeta = {
  id: string;
  component: typeof Film;
  schema: typeof filmSchema;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  defaultProps: {spec: FilmSpecInput};
  calculateMetadata: typeof filmCalculateMetadata;
};

const meta = (id: string, spec: FilmSpecInput): FilmCompositionMeta => {
  const {timeline} = prepareFilm(spec);
  return {id, component: Film, schema: filmSchema, width: timeline.width, height: timeline.height, fps: timeline.fps, durationInFrames: timeline.totalFrames, defaultProps: {spec}, calculateMetadata: filmCalculateMetadata};
};

export const filmCompositions: FilmCompositionMeta[] = [
  meta('Film', filmExamples['a-sneaker-drop']),
  ...Object.entries(filmExamples).map(([k, spec]) => meta(`Film-${k}`, spec)),
];
