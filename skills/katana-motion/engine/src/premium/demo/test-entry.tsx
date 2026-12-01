/**
 * Standalone entry so the showcase renders without touching src/Root.tsx:
 *   npx remotion render src/premium/demo/test-entry.tsx PremiumShowcase out.mp4 --gl=angle --browser-executable=...
 */
import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {PremiumShowcase, premiumShowcaseComposition} from './PremiumShowcase';

const Root: React.FC = () => <Composition {...premiumShowcaseComposition} component={PremiumShowcase} />;
registerRoot(Root);
