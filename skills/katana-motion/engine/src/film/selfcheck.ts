/**
 * selfcheck.ts — pure timeline sanity checks (no React/remotion). Run:
 *   npx esbuild src/film/selfcheck.ts --bundle --platform=node --format=cjs --outfile=/tmp/film-selfcheck.cjs && node /tmp/film-selfcheck.cjs
 * (tsx is not installed; esbuild ships with the project.) Exits 1 on failure.
 */
import {readFileSync, readdirSync} from 'fs';
import {join} from 'path';
import {validateSpec} from './spec';
import {beatFrame, buildTimeline, energyRates, sceneBeatAt} from './timeline';
import {PALETTES, auditPalette} from './palettes';

const dir = join(process.cwd(), 'src/film/examples');
// stand-in for the registry's transition defaults (katana kinds have their own tiny durations + asymmetric cut position)
const KATANA = new Set(['flashlight', 'glitch', 'mosaic', 'magenta', 'blurIn', 'blurOut', 'white', 'dip', 'inkWipe', 'whip', 'zoomThrough']);
const transitionInfo = (t: string) => (KATANA.has(t) ? {frames: 6, cut: 0.4} : undefined);
let failures = 0;
const ok = (cond: boolean, msg: string) => {
  if (!cond) { failures++; console.log(`  FAIL ${msg}`); }
};

// every library palette must be fully distinguishable: 0 errors and 0 warnings (palettes.ts rules)
for (const [name, pal] of Object.entries(PALETTES)) {
  const a = auditPalette(pal);
  ok(!a.errors.length && !a.warnings.length, `palette "${name}": ${[...a.errors, ...a.warnings].join(' | ')}`);
}
console.log(`palette library: ${Object.keys(PALETTES).length} palettes audited`);

for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const raw = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  const v = validateSpec(raw);
  console.log(`\n=== ${file}`);
  if (!v.ok) { failures++; console.log('  INVALID', v.errors); continue; }
  v.warnings.forEach((w) => console.log('  warn:', w));
  const t = buildTimeline(v.spec, {defaultBeats: () => 4, transitionInfo});
  console.log(`  ${t.width}x${t.height}@${t.fps}  bpm ${t.bpm} (${t.framesPerBeat.toFixed(3)} f/beat)  total ${t.totalFrames}f = ${t.durationSec.toFixed(2)}s  beats ${t.totalBeats}`);
  console.log('  scene            beats  nominal[start..end)   seq[from..+dur]   lead/tail  transition       cut@beat?');
  let sumDur = 0, sumT = 0;
  t.scenes.forEach((s, i) => {
    const onBeat = beatFrame(s.startBeat, t.bpm, t.fps) === s.nominalStart && Number.isInteger(s.startBeat * 2);
    const mid = s.from + s.lead; // visual cut = Sequence start + lead = nominalStart
    console.log(`  ${s.id.padEnd(16)} ${String(s.beats).padStart(4)}   [${String(s.nominalStart).padStart(3)}..${String(s.nominalEnd).padStart(3)})   [${String(s.from).padStart(3)}..+${String(s.durationInFrames).padStart(3)}]    ${s.lead}/${s.tail}      ${(s.transition.type + ' ' + s.transition.durationFrames + 'f').padEnd(16)} ${onBeat ? 'yes' : 'NO'}  (beat frame ${s.nominalStart}${i ? `, transition mid ${mid}` : ''})`);
    ok(onBeat, `${s.id}: nominalStart ${s.nominalStart} is not a beat frame`);
    if (i > 0) ok(t.beatFrames.includes(s.nominalStart) || !Number.isInteger(s.startBeat), `${s.id}: cut not in beatFrames`);
    ok(s.nominalFrames > 0, `${s.id}: empty scene`);
    if (i > 0) ok(mid === s.nominalStart || s.transition.durationFrames === 0, `${s.id}: transition midpoint ${mid} != beat ${s.nominalStart}`);
    sumDur += s.durationInFrames;
    sumT += s.transition.durationFrames;
    ok(sceneBeatAt(t, s, 0) === 0 || !Number.isInteger(s.startBeat), `${s.id}: beatAt(0) != 0`);
  });
  ok(sumDur - sumT === t.totalFrames, `TransitionSeries total ${sumDur - sumT} != totalFrames ${t.totalFrames}`);
  ok(t.scenes[t.scenes.length - 1].nominalEnd === t.totalFrames, 'last scene must end at totalFrames');
  if (v.spec.meta.durationSec) ok(Math.abs(t.durationSec - v.spec.meta.durationSec) < 0.01, `duration ${t.durationSec} != requested ${v.spec.meta.durationSec}`);
  const e = t.energy;
  const inRange = [...e.flashes, ...e.shakes, ...e.punches, ...e.glitches].every((x) => x.frame >= 0 && x.frame < t.totalFrames);
  ok(inRange, 'energy event outside the film');
  const r = energyRates(t);
  console.log(`  energy ${v.spec.music.energy}: flashes ${e.flashes.length} shakes ${e.shakes.length} punches ${e.punches.length} glitches ${e.glitches.length}  |  per sec: cuts ${r.cutsPerSec.toFixed(2)} flash ${r.flashesPerSec.toFixed(2)} shake ${r.shakesPerSec.toFixed(2)} punch ${r.punchesPerSec.toFixed(2)}`);
  console.log(`  flash frames: ${e.flashes.map((f) => f.frame).join(' ')}`);
  const beatSet = new Set(t.beatFrames);
  const offBeat = [...e.flashes, ...e.shakes, ...e.punches].filter((x) => !beatSet.has(x.frame));
  ok(offBeat.length === 0, `${offBeat.length} energy events are off the beat grid`);
  console.log(`  stickerBursts: ${(e.stickerBursts ?? []).length}`);
  console.log(`  safe zone: x ${t.safe.x.toFixed(0)} y ${t.safe.y.toFixed(0)} w ${t.safe.w.toFixed(0)} h ${t.safe.h.toFixed(0)}`);
  // determinism
  const t2 = buildTimeline(v.spec, {defaultBeats: () => 4, transitionInfo});
  ok(JSON.stringify(t) === JSON.stringify(t2), 'timeline is not deterministic');
}

// negative tests: helpful errors
const bad = validateSpec({meta: {title: 'x', format: '3:2'}, scenes: [], endCard: {}});
ok(!bad.ok, 'invalid spec must be rejected');
if (!bad.ok) console.log('\n=== validate errors sample:\n  ' + bad.errors.join('\n  '));
console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL CHECKS PASSED');
process.exit(failures ? 1 : 0);
