#!/usr/bin/env node
/**
 * palette-tool.mjs — pick, check and repair colour palettes so no two colours look the same.
 *
 *   node scripts/palette-tool.mjs list                              all verified palettes (name, mood, use, colours)
 *   node scripts/palette-tool.mjs show <name>                       JSON for a spec:  "palette": <json>   (or just  "palette": "<name>")
 *   node scripts/palette-tool.mjs check <bg> <ink> <accent> [extra…]   audit any palette (exit 1 on errors)
 *   node scripts/palette-tool.mjs derive <brandHex> [brandHex…] [--bg=auto|dark|light] [--extras=3]
 *                                                                   repair BRAND colours: first colour = accent. Raises contrast against
 *                                                                   the background, re-hues colours that look alike, fills missing extras
 *                                                                   with colours that stay distinct (also for colour-blind viewers).
 * Rules (src/film/palettes.ts): ink/bg >= 4.5 (error <3), accent & extras on bg >= 3 (error <1.8),
 *   accent/extras pairwise ΔE >= 25 (error <10), and still >= 12 under protan/deutan/tritan simulation.
 */
import {createRequire} from 'module';
import {fileURLToPath} from 'url';
import path from 'path';
import os from 'os';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(path.join(root, 'package.json'));
const esbuild = req('esbuild');
const out = path.join(os.tmpdir(), `palettes-${process.pid}.cjs`);
esbuild.buildSync({entryPoints: [path.join(root, 'src/film/palettes.ts')], bundle: true, platform: 'node', format: 'cjs', outfile: out, logLevel: 'error'});
const P = createRequire(import.meta.url)(out);

process.stdout.on('error', (e) => { if (e.code === 'EPIPE') process.exit(0); }); // e.g. `… | head`
const argv = process.argv.slice(2);
const flags = Object.fromEntries(argv.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('=')));
const args = argv.filter((a) => !a.startsWith('--'));
const cmd = args.shift();
const isHex = (s) => /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s || '');
const hx = (s) => (s.startsWith('#') ? s : '#' + s);
const report = (pal) => {
  const a = P.auditPalette(pal);
  const m = a.metrics;
  console.log(`  ink/bg ${m.inkBg.toFixed(1)}:1   accent/bg ${m.accentBg.toFixed(1)}:1   weakest extra/bg ${m.minExtraBg.toFixed(1)}:1   closest pair ΔE ${m.minPairDE.toFixed(0)}   closest pair (colour-blind) ΔE ${m.minPairDECvd.toFixed(0)}`);
  a.errors.forEach((e) => console.log('  ERROR  ' + e));
  a.warnings.forEach((w) => console.log('  warn   ' + w));
  if (a.nearest) console.log(`  closest verified palette: "${a.nearest}"`);
  console.log(a.errors.length ? '  RESULT: FAIL' : a.warnings.length ? '  RESULT: OK with warnings' : '  RESULT: PASS (every colour distinguishable)');
  return a;
};

if (cmd === 'list') {
  for (const [n, p] of Object.entries(P.PALETTES)) {
    console.log(`${n.padEnd(16)} ${p.mood}  —  ${p.use}`);
    console.log(`${' '.repeat(16)} bg ${p.bg}  ink ${p.ink}  accent ${p.accent}  extra ${p.extra.join(' ')}`);
  }
} else if (cmd === 'show') {
  const p = P.PALETTES[(args[0] || '').toLowerCase()];
  if (!p) { console.error(`unknown palette. Known: ${P.paletteNames().join(', ')}`); process.exit(2); }
  console.log(JSON.stringify({bg: p.bg, ink: p.ink, accent: p.accent, extra: p.extra}, null, 2));
} else if (cmd === 'check') {
  const [bg, ink, accent, ...extra] = args;
  if (![bg, ink, accent, ...extra].every(isHex) || !accent) { console.error('usage: check <bg> <ink> <accent> [extra…]  (HEX colours)'); process.exit(2); }
  const a = report({bg: hx(bg), ink: hx(ink), accent: hx(accent), extra: extra.map(hx)});
  process.exit(a.errors.length ? 1 : 0);
} else if (cmd === 'derive') {
  if (!args.length || !args.every(isHex)) { console.error('usage: derive <brandHex> [brandHex…] [--bg=auto|dark|light] [--extras=3]'); process.exit(2); }
  const r = P.derivePalette(args.map(hx), flags.bg || 'auto', flags.extras ? Number(flags.extras) : 3);
  console.log('Changes:');
  r.changes.forEach((c) => console.log('  • ' + c));
  console.log('\nPalette (paste into the spec as "palette"):');
  console.log(JSON.stringify(r.palette, null, 2));
  console.log('\nAudit:');
  const a = report(r.palette);
  process.exit(a.errors.length ? 1 : 0);
} else {
  console.log('usage: palette-tool.mjs list | show <name> | check <bg> <ink> <accent> [extra…] | derive <brandHex…> [--bg=auto|dark|light]');
  process.exit(cmd ? 2 : 0);
}
