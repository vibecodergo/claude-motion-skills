# QA — checklist, comandos y rúbrica

Principio Katana: **un render nunca se juzga por el código de salida**. Se mira el archivo codificado. El orden es: validar spec → stills a media resolución → revisión → arreglos → render → compuertas máquina (ffprobe, duplicados, flashes) → contact sheets de **todo** el mp4 → rúbrica.

Convención de rutas (proyecto = copia de `engine/`): stills en `out/qa/`, mp4 en `out/`. Todos los comandos se ejecutan desde la raíz del proyecto. Si Chromium no se descarga: `--browser-executable=/opt/pw-browsers/chromium` (o `export REMOTION_BROWSER_EXECUTABLE=/opt/pw-browsers/chromium`).

## 1. Validar el spec (antes de renderizar nada)

El CLI ya valida con schema + registros vivos + props de cada escena (claves/props desconocidas = fatal). `validate.ts` (b) queda como comprobación independiente opcional:
```bash
# (a) validación completa + tabla de escenas/beats
node scripts/render-spec.mjs spec.json --props-only
# (b) opcional: lo mismo con un script propio
mkdir -p tmp   # y guarda el bloque de abajo como tmp/validate.ts
npx esbuild tmp/validate.ts --bundle --platform=node --format=cjs --loader:.json=json --outfile=tmp/validate.cjs --log-level=error && node tmp/validate.cjs spec.json
```
`tmp/validate.ts` (probado; sale con código 3 si hay avisos):
```ts
import '../src/film/bootstrap';
import {readFileSync} from 'fs';
import {validateFilm} from '../src/film/adapters';
import {SCENES} from '../src/film/registry';

const raw = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const v = validateFilm(raw.spec && !raw.scenes ? raw.spec : raw);
if (!v.ok) { console.log('INVALID\n  - ' + v.errors.join('\n  - ')); process.exit(1); }
const w = [...v.warnings];
for (const s of v.spec.scenes) {
  const def = SCENES[s.type];
  if (!def) continue;
  const r = def.propsSchema.safeParse(s.props);
  if (!r.success) w.push(`${s.id}: props invalid -> ${r.error.issues.map((i) => i.path.join('.') + ': ' + i.message).join('; ')}`);
  const shape = (def.propsSchema as any).shape ?? {};
  Object.keys(s.props).filter((k) => !(k in shape)).forEach((k) => w.push(`${s.id} (${s.type}): unknown prop "${k}" (valid: ${Object.keys(shape).join(', ')})`));
}
console.log(w.length ? 'WARNINGS\n  - ' + w.join('\n  - ') : 'OK: no warnings');
process.exit(w.length ? 3 : 0);
```
(Un spec con `{"spec": {...}}` también vale.) El tipo/clave de overlay, transición, look y textAnim desconocidos salen como aviso de `validateFilm`.

Lee la salida completa:
- `errors` → bloquean. Mensajes literales del schema: `scenes[2].type: …`, `identity.palette.accent: must be a HEX colour such as "#C6FF00" or "#fff"`, `scenes[0].text[1].content: text content must not be empty`, `scenes: a film needs at least one scene`, `endCard.brand: String must contain at least 1 character(s)`, `identity.trickLine: trickLine is required: "The trick is <device> on <timing> so that <effect>"`.
- `warnings` → **se arreglan todos** salvo los que sean decisión consciente. Los que verás: `unknown scene type|transition|overlay|look|text anim "x" (known: …) — a safe fallback will be used` (typo de clave: arreglar siempre); `duplicate scene id`; `headline has N chars — keep headlines under ~60`; `transitionIn on the first scene is ignored`; `ink on bg contrast is X (<4.5)`; `accent is nearly invisible against both bg and ink`; `identity.fonts.display: "X" is not a bundled font nor a known Google font`; `meta.durationSec=… but scenes sum to …`; `music.bpm=…: a beat is N.NN frames at 30 fps` (usar bpm limpio); `transition Nf clamped to Mf (scenes too short)`; `durationSec fit: scene "x" a → b beats`.

## 2. Stills y contact sheets

```bash
# contact sheet de 12 frames repartidos (borra los PNG sueltos): out/film/sheet-<nombre>.png
node scripts/render-spec.mjs spec.json --scale=0.5 --stills
# frames concretos (frames o segundos con "s") → out/film/<nombre>-<frame>.png + hoja
node scripts/render-spec.mjs spec.json --scale=0.5 --stills=0,15,60,2.5s,89,90
# un frame con Remotion directo:
npx remotion still src/film/test-entry.tsx Film out/qa/f060.png --props=spec-props.json --frame=60 --scale=0.5 --browser-executable=/opt/pw-browsers/chromium
```
El CLI usa `/opt/pw-browsers/chromium` si existe (o `REMOTION_BROWSER_EXECUTABLE`), fija GL `angle` y **imprime las líneas `[film] …` de la consola del navegador** (claves desconocidas, props inválidas, escenas que fallan: `scene "x" crashed — rendering an empty scene`): léelas.

(`spec-props.json` = `{"spec": <el FilmSpec>}`; la composición genérica se llama `Film` y toma tamaño, fps y duración del spec.) Frames que **siempre** se miran:

| Qué | Frame |
|---|---|
| Frame 0 de cada escena | `nominalStart` de cada escena (un frame antes y uno después del corte: ¿limpio?) |
| Cada impacto de texto | `startFrame + 3` y `+ 12` (animación a medias y asentada) |
| Mitad de cada transición | `nominalStart` (el punto de corte cae en el beat) |
| Hold final | frame `totalFrames − 5` (end card completa) |
| Peor caso de texto | la escena con el headline más largo, a su frame asentado |

Contact sheet de **todo** el mp4 (cobertura completa, 1 celda cada 4 frames a 30 fps; ajusta `fps=` para más densidad):

```bash
ffmpeg -y -i out/film.mp4 -vf "fps=7.5,scale=270:-2,tile=8x6" -frames:v 1 out/qa/sheet_all.png      # navegación
ffmpeg -y -ss 0 -t 4 -i out/film.mp4 -vf "fps=30,scale=360:-2,tile=8x6" -frames:v 1 out/qa/sheet_0_4s.png  # cada frame de los 4 primeros s
```

Para etiquetar con el número de frame **absoluto** el `drawtext %{n}` debe ir **antes** de `select`/`fps`. Para un frame exacto no uses `-ss` (cae 1–2 frames fuera con x264): `-vf "select=eq(n\,60)" -frames:v 1`.

## 3. Compuertas máquina sobre el mp4 codificado

### 3.1 ffprobe — recuento y formato

```bash
ffprobe -v error -count_frames -select_streams v:0 \
  -show_entries stream=width,height,r_frame_rate,avg_frame_rate,nb_read_frames,pix_fmt,codec_name:format=duration \
  -of compact=p=0 out/film.mp4
```
Pasa si: `nb_read_frames` = `timeline.totalFrames` (= Σ beats × frames/beat, incluida la end card); `r_frame_rate` = `meta.fps`; `width×height` = formato (1080×1920, 1080×1350, 1080×1080, 1920×1080; × `--scale`); `pix_fmt=yuv420p`. Con audio: `ffprobe -select_streams a:0 …` y pico: `ffmpeg -i out/film.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:"` (pico ≤ −1 dBTP).

### 3.2 Duplicados / judder / bug de frames duplicados

Hay **dos** cosas distintas:

**(a) Frames idénticos consecutivos.** Estáticos legítimos: end card, holds, escenas «on twos» (paper-cut). Ilegítimos: movimiento que se congela.
```bash
ffmpeg -v error -i out/film.mp4 -f framemd5 - | grep -v '^#' | awk -F, '{print $6}' > tmp/md5.txt
python3 - <<'PY'
runs=[];prev=None;n=0;start=0
for i,h in enumerate(open('tmp/md5.txt').read().split()):
    if h==prev: n+=1
    else:
        if n>=2: runs.append((start,n+1))
        prev=h;n=0;start=i
if n>=2: runs.append((start,n+1))
print("runs of identical frames (start,len):",runs)
PY
```
Cada run debe corresponder a un hold diseñado (end card, `holdBeats`, tipografía quieta). Un run de ≥ 3 frames en pleno movimiento = FIX.

**(b) Frames corruptos por render en paralelo (troceados / duplicados) — verificación OBLIGATORIA del mp4.** Con `--concurrency` ≥ 2 Chromium puede renderizar frames con filtros grandes (bloom, glow, SVG, 3D) como imágenes **repetidas en cuadrícula** (2×1, 3×3, mitades duplicadas), de forma no determinista (~15 % de los frames en una pieza con bloom). Los **stills no se corrompen** (un frame cada vez), así que una hoja de contacto (`--stills`) puede verse perfecta con el mp4 roto. Los detectores por simetría (mitad superior == inferior, izquierda == derecha) **no son fiables**: los patrones 3×3 o desplazados los esquivan. La verificación fiable compara el mp4 con stills del mismo frame:
```bash
python3 scripts/verify-render.py specs/<slug>.json out/<slug>_half.mp4 --scale=0.5 --n=24    # 0 = limpio, 1 = frames corruptos
```
Renderiza N stills limpios del mismo spec y los compara con esos frames del mp4 (tolera ±1 frame de desfase en los destellos). Un frame sano da diff ≈ 0.003; un frame corrupto > 0.05. Con una tasa de corrupción *p* falla en detectarla con probabilidad (1−*p*)^N: usa `--n=40` o más en el render final. **Si marca frames:** re-renderiza con el valor por defecto (`--concurrency=1`; el CLI ya lo usa) y verifica otra vez; no hace falta cambiar el spec. Para aislar un tramo: `--frames=A-B`.

### 3.3 Flashes ≤ 2 frames

Luminosidad media por frame; un flash = salto brusco que vuelve en ≤ 2 frames.
```bash
ffmpeg -v error -i out/film.mp4 -vf "signalstats,metadata=print:key=lavfi.signalstats.YAVG:file=tmp/yavg.txt" -f null -
python3 - <<'PY'
import re
y=[float(m) for m in re.findall(r'YAVG=([0-9.]+)',open('tmp/yavg.txt').read())]
flash=[];i=1
while i<len(y):
    if y[i]-y[i-1]>50:                      # subida brusca
        j=i
        while j+1<len(y) and y[j]-y[i-1]>35: j+=1
        flash.append((i,j-i+1)); i=j
    i+=1
print("bright events (start frame, length):",flash)
print("FAIL: >2 frames ->",[f for f in flash if f[1]>2] or "none")
PY
```
Flashes invertidos/de acento no siempre suben la luminosidad: míralos en el contact sheet a nivel de frame. Con `music.energy` alta el motor emite flashes de 2 f; `flashBurn`/`flashAccent` añaden ≈ 2 f a alpha pleno + cola. **No superpongas** el flash de energía con una transición flash en el mismo corte (se apilan): en cortes con flash de energía usa `cut`, `whip`, `glitch`, `mosaic` o `slicedSlide`.

### 3.4 Energía ≥ 0.6× del preset

La línea `events/s` del CLI ahora usa los registros vivos (mismo generador que el render) — compara con el preset; este script da el desglose y el conteo de cortes internos en `tmp/energy.ts` (bundle con esbuild, como `src/film/selfcheck.ts`). El motor usa el generador de `katana/energy.ts` (lo registra `packs/katanaPack.tsx`); el script reproduce esa lógica (eventos vivos = antes de la end card):
```ts
import {readFileSync} from 'fs';
import {validateSpec} from '../src/film/spec';
import {buildTimeline} from '../src/film/timeline';
import {ENERGY_PRESETS, generateEnergyPlan} from '../src/katana/energy';

const v = validateSpec(JSON.parse(readFileSync(process.argv[2], 'utf8')));
if (!v.ok) { console.log(v.errors); process.exit(1); }
const t = buildTimeline(v.spec, {defaultBeats: () => 4}); // pon `beats` en TODAS las escenas: así defaultBeats no importa
const name = ({calma: 'Calma', media: 'Media', alta: 'Alta', katana: 'Katana'} as const)[v.spec.music.energy];
const plan = generateEnergyPlan({preset: name, bpm: t.bpm, durationInFrames: t.totalFrames, fps: t.fps, seed: v.spec.meta.seed, phase: 0});
const endStart = t.scenes[t.scenes.length - 1].nominalStart;
const live = (a: number[], skip0 = false) => a.filter((f) => f < endStart && (!skip0 || f > 0)).length;
// cortes internos (palabra por beat, cutEveryBeats) cuentan como cortes
let internal = 0;
for (const s of v.spec.scenes) {
  const p: any = s.props, b = s.beats ?? 4;
  if (p.cutEveryBeats) internal += Math.max(0, Math.ceil(b / p.cutEveryBeats) - 1);
  else if (s.type === 'hook-word-slam') internal += Math.max(0, (p.words?.length ?? 2) - 1);
  else if (s.type === 'manifesto') internal += Math.max(0, Math.ceil((p.words?.length ?? 3) / (p.wordsPerCut ?? 1)) - 1);
  else if (s.type === 'lyric-wordbeat') internal += Math.max(0, (p.lines ?? ['feel the', 'beat drop']).join(' ').split(/\s+/).filter(Boolean).length - 1);
  else if (s.type === 'photo-series') internal += Math.round(b * (Math.floor((p.burst ?? 6) / Math.max(1, p.step ?? 2)) + 1)); // cada imagen nueva = corte
}
const d = t.durationSec, P = ENERGY_PRESETS[name];
const rows: [string, number, number][] = [
  ['cuts/s', (t.cuts.length + internal) / d, P.cutsPerSec],
  ['flashes/s', live(plan.flashes, true) / d, P.flashesPerSec],
  ['shakes/s', live(plan.shakes) / d, P.shakesPerSec],
  ['punches/s', live(plan.punches) / d, P.punchesPerSec],
  ['glitches/s', live(plan.glitches) / d, P.glitchesPerSec],
];
for (const [k, ours, ref] of rows) console.log(k.padEnd(11), ours.toFixed(2).padStart(5), 'vs', ref.toFixed(2), ref ? (ours >= 0.6 * ref ? 'PASS' : 'FAIL (<0.6x)') : '-');
```
```bash
npx esbuild tmp/energy.ts --bundle --platform=node --format=cjs --outfile=tmp/energy.cjs && node tmp/energy.cjs spec.json
```
Un FAIL de cortes se arregla con más cortes (menos `beats`, `cutEveryBeats` 0.5–1, `beatsPerWord` 0.5–1) o subiendo BPM a 150; un FAIL de flashes/shakes, subiendo `music.energy`.

### 3.5 Cortes en beat

`timeline.cuts ⊂ timeline.beatFrames`: cada `beats` acumulado es múltiplo de 0.5 y `bpm` limpio ⇒ automático. Verifícalo con `npx esbuild src/film/selfcheck.ts --bundle --platform=node --format=cjs --outfile=tmp/film-selfcheck.cjs && node tmp/film-selfcheck.cjs` (comprueba los ejemplos del repo; para tu spec cópialo a `src/film/examples/` o usa el CLI).

### 3.6 Texto dentro de la safe zone

Safe zone en px (de `SAFE_FRACTIONS`): 9:16 → x 59…961, y 269…1440 (902×1171); 4:5 → x 54…1026, y 108…1188; 1:1 → x 65…1015, y 65…1015; 16:9 → x 134…1786, y 86…994. Mirar en los stills que ningún glifo salga de ahí (excepción deliberada: `bleed`, fondos, formas). Overlay de depuración: `SafeZoneOverlay` de `src/styles/safeZones.tsx`.

### 3.7 Banderas de QA de `--stills`

`render-spec --stills` imprime `QA: N frames checked, M flagged` y líneas como `frame 150: NEAR-EMPTY (content 14%)`. Banderas: `WASHED-OUT` (luma media > 0.85), `NEAR-EMPTY` (< 15 % de contenido), `LOW-CONTRAST` (texto). Los frames dentro de ventanas de flash están exentos. Es una **heurística**: cada bandera es un frame que hay que MIRAR en el PNG, no un fallo automático (un hold casi vacío puede ser intencional).

### 3.8 Puerta anti-parpadeo (destellos blancos) — OBLIGATORIA

Las hojas de contacto y los stills **no** enseñan el parpadeo: es un fenómeno temporal. Se mide sobre el mp4, frame a frame:
```bash
python3 scripts/check-flicker.py out/<slug>_half.mp4 --mode=off|soft|full     # el mismo valor que identity.flash del spec
```
Mide: frames «blancos» (luma media > 0.80), el bloque blanco más largo, saltos de brillo > 0.25 (destellos), el peor segundo (≤ 3 destellos), el brillo del primer frame (≤ 0.5: es la miniatura) y los frames casi negros (≤ 30 %: el parpadeo es negro↔claro, no solo claro).

| `--mode` | frames blancos | racha máx. | destellos totales |
|---|---|---|---|
| `off` | 0 | 0 | 0 |
| `soft` | ≤ 3 | ≤ 1 | ≤ 6 |
| `full` | ≤ 12 | ≤ 2 | ≤ 24 |

Nota: un corte legítimo entre una escena muy clara y otra oscura también cuenta como salto. Si una pieza es de alto contraste a propósito, decláralo con `identity.flash:"full"`; si no, arregla.

**Caso real que originó esta puerta (promo de 18 s, energía `katana`):** el usuario vio «destellos blancos» incluso después de un primer arreglo. Causas encontradas, todas distintas y todas necesarias de cubrir: (1) destellos de energía en una rejilla de media corchea: 70 % fuera del beat, a 23–34 f irregulares, a brillo 100 %; (2) `hook-word-slam` con fondos de color a pantalla completa: **medio segundo de crema/lima** en cada palabra + inversión del frame 0 (miniatura blanca); (3) transiciones `flashlight`/`flashBurn`/`white` que llevan la escena a blanco; (4) una escena `hud-stat` con `value:0` que dejaba ~1 s de pantalla negra entre destellos. Bajar al 70 % el brillo de los destellos **no** bastaba: el arreglo es `identity.flash:"off"`. El promo «corregido» que se entregó entonces **fallaba esta puerta** (16 destellos con `soft`, límite 6) — nunca se mide a ojo, se mide.

### 3.9 Paleta distinguible — puerta de validación

La paleta se audita en **`--props-only`** (y en cada render): contraste ink/bg, accent y extras sobre bg, ΔE entre accent y extras, y simulación de protanopia/deuteranopia/tritanopia (`references/paletas.md §2`). Un error **bloquea** el render y propone la paleta verificada más cercana; un aviso se corrige igualmente. Para comprobar una paleta suelta: `node scripts/palette-tool.mjs check <bg> <ink> <accent> [extras…]` (exit 1 = falla). Si el usuario aporta colores de marca: `palette-tool.mjs derive …` y se le informa de los cambios.

**Caso real:** al introducir esta auditoría, **14 de las 41 paletas de la propia documentación** (lima y amarillo sobre crema con contraste 1.1–1.6, azul marino sobre casi negro con 1.6) y **el color por defecto del motor** (lima `#C6FF00` sobre crema `#F4F1EA`) eran indistinguibles. Se repararon con `derive` y el `selfcheck` audita ahora las 18 paletas de la biblioteca en cada ejecución.

## 4. Revisión visual de los stills (el agente principal MIRA las imágenes)

Abrir cada PNG con Read y comprobar: legibilidad y contraste; jerarquía (¿se ve qué es lo primero?); texto exacto del spec (sin pseudo-letras, sin fuente de respaldo); nada cortado; ningún borde/barra accidental; look coherente con la línea del truco; el sujeto del footage (si hay) reconocible (xerox/threshold no lo aplasta); end card con CTA y URL.

## 5. Rúbrica 10/10 (mínimo 8 para entregar)

1 punto por ítem. Si < 8: lista numerada de correcciones concretas («escena `hook`, f45: headline sale de la safe zone → `size: 0.8`») y se repite desde stills.

| # | Criterio | Pasa si… |
|---|---|---|
| 1 | Línea del truco | existe en `identity.trickLine` y cada decisión visible se justifica con ella |
| 2 | Curvas y frames | `identity.easing` explícito; holds de lectura (≥ 12 f por palabra, CTA ≥ 60 f); sin movimiento «porque sí» |
| 3 | Jerarquía | un héroe por momento; ≤ 3 niveles de texto por escena; contraste de escala ≥ 2:1 |
| 4 | Energía medida | tasas ≥ 0.6× del preset (`§3.4`), sin exceder a lo que pide el tono |
| 5 | Sync a beat | todos los cortes en la rejilla; `bpm` limpio; transiciones centradas en el beat |
| 6 | Identidad | paleta 60-30-10, motivo reconocible, «sin logo se reconoce la pieza» |
| 7 | Tipografía y zona segura | legible a tamaño móvil, dentro de la safe zone, ≤ 60 caracteres por headline |
| 8 | Acabado | textura/grade/look decididos por autor (nada por defecto), un solo efecto global dominante |
| 9 | Assets reales | cero lorem ipsum, cero marcas/UI/cifras/testimonios inventados; footage y logo reales o declarados como placeholder |
| 10 | Técnico | frames exactos, fps/resolución, sin duplicados ilegítimos, flashes ≤ 2 f, sin barras, audio licenciado o silencio declarado |

## 6. Las tres revisiones de movimiento (registro obligatorio)

Archivo `out/qa/motion-reviews.md`. Dos snapshots: `pre_render` (sobre stills + EDL) y `pre_delivery` (sobre el mp4). Cada revisión lleva **evidencia propia** (frames o sheets concretos citados) y **conclusión propia** (mantener / cambiar + qué).

```
## pre_delivery — <título> — rev <n>
1. Ritmo temporal y escalonado — evidencia: sheet_0_4s.png, f45–f60 … — conclusión: …
2. Continuidad espacial y cámara — evidencia: f89/f90/f91 (corte hook→montage) … — conclusión: …
3. Detalle con propósito y energía — evidencia: tabla de tasas §3.4, f120 a 100 % … — conclusión: …
```
Tras un cambio material de ritmo/cámara se repiten las tres.

## 7. Arreglos: orden y límites

1. Spec primero (props, beats, `size`, `holdBeats`, `easing`, transiciones, overlays): cuesta cero código.
2. Si el defecto es de una escena (bug, diseño imposible con las props): sonnet corrige o crea una escena propia (`componentes.md`).
3. Máx. **dos pasadas dirigidas** de arreglo por render fallido; después, se entrega con la limitación declarada en la entrega. Nunca se marca arreglado lo que no se volvió a mirar. No hay segunda ronda de revisión a menos que la primera encontrara BLOCK.
