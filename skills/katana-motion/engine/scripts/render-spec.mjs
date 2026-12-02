#!/usr/bin/env node
/**
 * render-spec.mjs — JSON FilmSpec → validated → rendered film (or stills / contact sheet).
 *
 *   node scripts/render-spec.mjs <spec.json> [out.mp4] [--scale=0.5] [--concurrency=N] [--frames=A-B] [--gl=angle|swangle|swiftshader|egl] [--stills[=0,2.5s,90]]
 *
 *   <spec.json>   a FilmSpec (or {"spec": FilmSpec})
 *   out.mp4       default out/film/<spec-name>.mp4
 *   --scale       render scale (0.5 = half size, faster)
 *   --stills      no value: 12 evenly spaced frames → out/film/sheet-<name>.png (contact sheet).
 *                 with a list: frames ("90") or seconds ("2.5s") → out/film/<name>-<frame>.png (+ the sheet)
 *   --concurrency tabs (default: 1 — values > 1 can corrupt frames with big filters/3D, see note below)
 *   --props-only  validate + print the timeline, do not render
 * Browser: env REMOTION_BROWSER_EXECUTABLE, else /opt/pw-browsers/chromium if present, else Remotion's own.
 * Prints validation errors (exit 1) and warnings, the scene/beat table, and [film] warnings from the browser while rendering.
 */
import fs from 'fs';
import path from 'path';
import {createRequire} from 'module';
import {execFileSync} from 'child_process';
import {fileURLToPath} from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(path.join(root, 'package.json'));
const args = process.argv.slice(2);
const flag = (n) => args.find((a) => a === `--${n}` || a.startsWith(`--${n}=`));
const val = (n, d) => { const f = flag(n); return f && f.includes('=') ? f.split('=').slice(1).join('=') : d; };
const pos = args.filter((a) => !a.startsWith('--'));
if (!pos[0]) { console.error('usage: node scripts/render-spec.mjs <spec.json> [out.mp4] [--scale=0.5] [--stills[=0,2.5s]] [--concurrency=N]'); process.exit(2); }

const specPath = path.resolve(pos[0]);
const name = path.basename(specPath).replace(/\.json$/i, '');
const raw = JSON.parse(fs.readFileSync(specPath, 'utf8'));
const spec = raw.spec && raw.scenes === undefined ? raw.spec : raw;
const outDir = path.join(root, 'out/film');
fs.mkdirSync(outDir, {recursive: true});

// ── 1. validate + timeline (pure TS bundled in memory with esbuild) ──
const esbuild = req('esbuild');
const built = await esbuild.build({
  stdin: {contents: "export {validateSpec} from './src/film/spec'; export {buildTimeline, energyRates} from './src/film/timeline';", resolveDir: root, loader: 'ts'},
  bundle: true, platform: 'node', format: 'cjs', write: false, logLevel: 'error',
});
const mod = {exports: {}};
new Function('module', 'exports', 'require', built.outputFiles[0].text)(mod, mod.exports, req);
const {validateSpec, buildTimeline, energyRates} = mod.exports;
const v = validateSpec(spec);
if (!v.ok) { console.error(`INVALID FilmSpec (${specPath}):\n  - ` + v.errors.join('\n  - ')); process.exit(1); }
v.warnings.forEach((w) => console.warn('warn:', w));
// (the scene table + energy numbers below come from the live registries inside the bundle — same generator as the render)

// ── 2. bundle + render ──
const {bundle} = req('@remotion/bundler');
const {renderMedia, renderStill, selectComposition} = req('@remotion/renderer');
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE || (fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const scale = Number(val('scale', 1));
// IMPORTANT: default is ONE browser tab. With concurrency >= 2 Chromium renders frames carrying large filters (bloom/glow, SVG filters,
// WebGL) as tiled/duplicated images (verified: 41-49 of 71 frames corrupted at concurrency 2+, 0 at concurrency 1, and concurrency 1 is
// bit-for-bit reproducible). Stills (renderStill) are single-frame and unaffected, so a contact sheet can look fine while the mp4 is broken.
const concurrency = val('concurrency') ? Number(val('concurrency')) : 1;
if (concurrency > 1) console.warn(`WARNING: --concurrency=${concurrency} can produce tiled/duplicated frames on scenes with big filters or 3D. Use the default (1) for deliverables.`);
const glMode = val('gl') || 'angle'; // angle | swangle | swiftshader | egl | vulkan (diagnostics: see docs on tiled/duplicated frames)
const frameRange = val('frames') ? val('frames').split('-').map(Number) : null; // --frames=355-420
const onBrowserLog = (l) => { if (/\[film\]/.test(l.text)) console.warn('  ', l.text.replace(/^.*\[film\]/, '[film]').slice(0, 220)); };
// ── automatic frame QA: washed-out / near-empty / flat (low-contrast) frames, flash windows exempt ──
const qaFrame = (file) => {
  const buf = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', file, '-vf', 'scale=64:-1,format=gray', '-f', 'rawvideo', '-'], {maxBuffer: 1 << 24});
  const px = Array.from(buf, (v) => v / 255);
  const mean = px.reduce((a, b) => a + b, 0) / px.length;
  const sorted = [...px].sort((a, b) => a - b);
  const median = sorted[sorted.length >> 1];
  const std = Math.sqrt(px.reduce((a, b) => a + (b - mean) ** 2, 0) / px.length);
  const content = px.filter((v) => Math.abs(v - median) > 0.08).length / px.length;
  return {mean, std, content};
};
const qaReport = (frames, files) => {
  const rows = [];
  frames.forEach((f, i) => {
    let q;
    try { q = qaFrame(files[i]); } catch { return; }
    const flash = (rep.flashWindows ?? []).some(([a, b]) => f >= a && f < b);
    const flags = [];
    if (!flash && q.mean > 0.85) flags.push('WASHED-OUT (mean luma ' + q.mean.toFixed(2) + ')');
    if (!flash && q.content < 0.15) flags.push('NEAR-EMPTY (content ' + Math.round(q.content * 100) + '%)');
    if (!flash && q.std < 0.04) flags.push('LOW-CONTRAST (std ' + q.std.toFixed(3) + ')');
    rows.push({f, flash, ...q, flags});
  });
  const bad = rows.filter((r) => r.flags.length);
  console.log(`QA: ${rows.length} frames checked, ${bad.length} flagged` + (rows.some((r) => r.flash) ? ` (${rows.filter((r) => r.flash).length} in flash windows, exempt)` : ''));
  bad.forEach((r) => console.log(`  frame ${r.f}: ${r.flags.join(', ')}`));
  return bad.length;
};
const t0 = Date.now();
const serveUrl = await bundle({entryPoint: path.join(root, 'src/film/test-entry.tsx'), onProgress: () => {}});
const inputProps = {spec};
// strict validation against the live registries: unknown scene/overlay/transition/look/textAnim keys and unknown scene props are fatal
let comp;
try {
  comp = await selectComposition({serveUrl, id: 'Film', inputProps: {spec, strict: true}, browserExecutable, logLevel: 'error'});
} catch (e) {
  console.error(String(e.message ?? e).split('\n').filter((l) => !/^\s*at /.test(l)).join('\n'));
  process.exit(1);
}
const rep = comp.props.report;
console.log(`${name}: ${rep.width}x${rep.height}@${rep.fps}  ${rep.bpm} bpm (${rep.framesPerBeat.toFixed(2)} f/beat)  ${rep.totalFrames}f = ${rep.durationSec.toFixed(2)}s  energy ${rep.energy}`);
rep.scenes.forEach((s) => console.log(`  ${String(s.index).padStart(2)} ${s.id.padEnd(16)} ${s.type.padEnd(18)} beats ${String(s.beats).padStart(4)}  [${String(s.start).padStart(4)}..${String(s.end).padStart(4)})  in: ${s.transition}${s.transitionFrames ? ' ' + s.transitionFrames + 'f' : ''}`));
const er = rep.energyRates;
console.log(`  energy (scene cuts ${er.sceneCuts} + sub-cuts ${er.subCuts}):  ` + er.rows.map((x) => `${x.key} ${x.ours.toFixed(2)}/s${x.target ? ` (${Math.round(x.ratio * 100)}% of ${x.target})` : ''}${x.pass ? '' : ' FAIL<60%'}`).join('  '));
rep.warnings.forEach((w) => console.warn('warn:', w));
if (!er.ok) console.warn('warn: film does not reach 0.6x of the declared energy preset on every rate');
if (flag('props-only')) process.exit(0);

if (flag('stills')) {
  const list = val('stills');
  let frames;
  if (list) frames = list.split(',').map((x) => (x.endsWith('s') ? Math.round(parseFloat(x) * comp.fps) : parseInt(x, 10))).map((f) => Math.min(comp.durationInFrames - 1, Math.max(0, f)));
  else frames = Array.from({length: 12}, (_, i) => Math.min(comp.durationInFrames - 1, Math.round(((i + 0.5) / 12) * comp.durationInFrames) + 3));
  const files = [];
  for (const f of frames) {
    const o = path.join(outDir, `${name}-${String(f).padStart(4, '0')}.png`);
    await renderStill({composition: comp, serveUrl, output: o, frame: f, inputProps, scale, browserExecutable, chromiumOptions: {gl: glMode}, onBrowserLog, logLevel: 'error'});
    files.push(o);
    console.log('still', f, o);
  }
  const qaBad = qaReport(frames, files);
  if (!list || frames.length > 1) {
    try {
      const tmp = path.join(outDir, `.sheet-${name}`);
      fs.mkdirSync(tmp, {recursive: true});
      files.forEach((f, i) => fs.copyFileSync(f, path.join(tmp, `${String(i + 1).padStart(2, '0')}.png`)));
      const cols = frames.length > 6 ? 6 : frames.length;
      const rows = Math.ceil(frames.length / cols);
      const sheet = path.join(outDir, `sheet-${name}.png`);
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', '1', '-i', path.join(tmp, '%02d.png'), '-vf', `scale=${Math.round(comp.width * scale >= 1000 ? 360 : 300)}:-1,tile=${cols}x${rows}:padding=4:color=gray`, '-frames:v', '1', sheet]);
      fs.rmSync(tmp, {recursive: true, force: true});
      console.log('contact sheet', sheet);
      if (!list) files.forEach((f) => fs.rmSync(f, {force: true}));
    } catch (e) { console.warn('contact sheet needs ffmpeg on PATH:', e.message); }
  }
} else {
  const out = path.resolve(pos[1] ?? path.join(outDir, `${name}.mp4`));
  let last = -1;
  await renderMedia({composition: comp, serveUrl, codec: 'h264', outputLocation: out, inputProps, scale, concurrency, ...(frameRange ? {frameRange} : {}), browserExecutable, chromiumOptions: {gl: glMode}, onBrowserLog, logLevel: 'error', timeoutInMilliseconds: 180000,
    onProgress: ({progress}) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; process.stdout.write(`\r  rendering ${p * 10}%`); } }});
  console.log(`\nrendered ${out}  (${((fs.statSync(out).size) / 1e6).toFixed(1)} MB)`);
}
console.log(`done in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
