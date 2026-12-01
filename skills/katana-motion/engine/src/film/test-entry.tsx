/**
 * test-entry.tsx — standalone Remotion entry for the film engine (Root.tsx also registers the same compositions).
 *   npx remotion render src/film/test-entry.tsx Film-a-sneaker-drop out.mp4
 *   generic: npx remotion render src/film/test-entry.tsx Film out.mp4 --props=spec-wrapper.json   ({"spec": {...}})
 * Prefer the CLI:  node scripts/render-spec.mjs <spec.json> [out.mp4] [--scale=0.5] [--stills=0,2.5s]
 */
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {filmCompositions} from './compositions';

export {filmCompositions, filmExamples} from './compositions';

export const FilmRoot: React.FC = () => (
  <>
    {filmCompositions.map((m) => (
      <Composition key={m.id} id={m.id} component={m.component as never} schema={m.schema} width={m.width} height={m.height} fps={m.fps} durationInFrames={m.durationInFrames} defaultProps={m.defaultProps as never} calculateMetadata={m.calculateMetadata as never} />
    ))}
  </>
);

registerRoot(FilmRoot);
