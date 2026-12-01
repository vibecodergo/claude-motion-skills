/**
 * test-entry.tsx — standalone Remotion entry for render-testing src/katana WITHOUT touching src/Root.tsx.
 *   npx remotion still src/katana/demo/test-entry.tsx KatanaFXDemo out/k_f60.png --frame=60 --scale=0.5 --browser-executable=/opt/pw-browsers/chromium
 *   npx remotion render src/katana/demo/test-entry.tsx KatanaFXDemo out/katana_demo.mp4 --scale=0.5 --browser-executable=/opt/pw-browsers/chromium
 * Compositions: KatanaFXDemo (12 s showcase), KatanaLooksLab (looks grid), KatanaLayersLab, KatanaTransLab (each transition at peak).
 */
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {katanaDemoComposition} from './KatanaFXDemo';
import {LayersLab, LooksLab, TransLab} from './Labs';

const Root: React.FC = () => (
  <>
    <Composition
      id={katanaDemoComposition.id}
      component={katanaDemoComposition.component}
      width={katanaDemoComposition.width}
      height={katanaDemoComposition.height}
      fps={katanaDemoComposition.fps}
      durationInFrames={katanaDemoComposition.durationInFrames}
    />
    <Composition id="KatanaLooksLab" component={LooksLab} width={1080} height={1920} fps={30} durationInFrames={30} />
    <Composition id="KatanaLayersLab" component={LayersLab} width={1080} height={1920} fps={30} durationInFrames={60} />
    <Composition id="KatanaTransLab" component={TransLab} width={1080} height={1920} fps={30} durationInFrames={30} />
  </>
);

registerRoot(Root);
