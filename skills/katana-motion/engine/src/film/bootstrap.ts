/**
 * bootstrap.ts — imported once by FilmComposition. Registers the built-ins and both component packs
 * (src/katana, src/premium) plus the pack scenes through the adapters. Safe to import many times.
 * To add another pack: create packs/<name>Pack.tsx that calls register*() from '../adapters' and import it here.
 */
import './builtins';
import './packs/katanaPack';
import './packs/premiumPack';
import './packs/scenesPack';
