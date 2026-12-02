# FilmSpec — referencia completa

Un `FilmSpec` es el único contrato entre «un prompt» y el render. Claude escribe un JSON; `<Film spec={…}/>` produce la película entera (escenas, transiciones, cámara, looks, energía, texto, música, end card). Fuente de verdad: `engine/src/film/spec.ts` (schema zod), `timeline.ts` (rejilla de beats), `adapters.ts` (registros), `text.tsx`, `finish.tsx`. Si algo de aquí contradice el código, manda el código.

## 0. Flujo del spec

```
spec.json ──validateSpec (zod, defaults)──▶ FilmSpec
           ──buildTimeline──▶ beat grid + frames de cada escena + transiciones centradas en el beat + eventos de energía + safe zone
           ──<Film>──▶ TransitionSeries → cámara de energía → grade → halación → viñeta → grano → chroma → flashes
```
Todo es determinista (`meta.seed`). El CLI (`scripts/render-spec.mjs`) valida contra el schema **y los registros vivos**: claves o props desconocidas de escena/overlay/transición/look/textAnim son **fatales**; fuentes desconocidas solo avisan. En el render, un fallo residual se ve como línea `[film] …` de la consola del navegador (el CLI las imprime): léelas.

## 1. Raíz

| Campo | Tipo | Default | Notas |
|---|---|---|---|
| `version` | `1` | `1` | literal |
| `meta` | objeto | — (obligatorio) | §2 |
| `identity` | objeto | `{}` → defaults | §3 |
| `music` | objeto | `{}` → defaults | §4 |
| `scenes` | `Scene[]` | — | ≥ 1: `a film needs at least one scene` |
| `endCard` | objeto | — (obligatorio) | §6; `endCard.brand` obligatorio |

## 2. `meta`

| Campo | Tipo | Default | Notas |
|---|---|---|---|
| `title` | string ≥ 1 | — | obligatorio |
| `format` | `'9:16' \| '4:5' \| '1:1' \| '16:9'` | `'9:16'` | 1080×1920 · 1080×1350 · 1080×1080 · 1920×1080 |
| `fps` | `24 \| 30 \| 60` | `30` | todo el skill razona a 30; a 60 los frames/beat se duplican |
| `durationSec` | number > 0 | — | **objetivo**: si la suma de escenas + end card difiere ≥ 0.5 beat, la **última escena de contenido** absorbe la diferencia (aviso `durationSec fit`). Mejor: calcula los `beats` para que sumen exacto |
| `seed` | int | `1` | semilla de la energía y de todo azar determinista |

## 3. `identity`

| Campo | Tipo | Default | Notas |
|---|---|---|---|
| `trickLine` | string ≥ 8 | «The trick is one idea on every beat so that it sticks.» | **Escríbela siempre**; el default es un relleno. Error si < 8 caracteres: `trickLine is required: "The trick is <device> on <timing> so that <effect>"` |
| `motif` | string | `''` | el motivo visual recurrente (una frase) |
| `identity.palette` | **nombre** de la biblioteca (`"katana-acid"`) **o** objeto `{bg, ink, accent, extra[]}` (HEX `#rgb`/`#rrggbb`) | omitida = `swiss-signal` (`#F4F1EA`/`#111111`/`#E8341C` + 3 extras); una paleta parcial conserva solo sus colores | **se audita**: errores (ink/bg < 3, accent o extras < 1.8 sobre bg, colores casi iguales ΔE < 10) bloquean el render y sugieren la paleta más cercana; avisos por contraste < 4.5/3 y por parejas confundibles para daltónicos. Ver `paletas.md`. Nombre desconocido: `unknown palette "x" — use one of: …` |
| `palette.extra` | HEX[] | `[]` | tintas extra (`extra0…`), usadas por paper-cut, memphis, riso, liquid-hero, stickers |
| `fonts.display` / `.body` / `.mono` | string | `Anton` / `Inter` / `Space Mono` | embebidas: `Anton`, `Inter`, `Space Mono`, `Playfair Display`, `Archivo Black` (+ alias `condensed`, `sans`, `mono`, `serif`, `heavy`). Cualquier otra familia de Google Fonts se carga al vuelo (necesita red; bloquea el render con `delayRender` hasta cargar). Desconocida → aviso y fallback |
| `easing` | `'expoOut' \| 'quartInOut' \| 'backOut' \| 'sineInOut'` | `expoOut` | curva de transiciones, cámara y animaciones de texto que reciben `ease` |
| `texture.grain` | 0–1 | **0.1** | opacidad = `min(0.5, grain × 0.9)`; **ponlo explícito** (0 = limpio) |
| `texture.halation` | 0–1 | 0 | bloom cálido (gradientes `screen`, sin filtro de pantalla completa) |
| `texture.vignette` | 0–1 | 0 | |
| `texture.chroma` | 0–1 | 0 | franja cromática: `chroma × 2.6 px` (@1080) + picos en glitches |
| `identity.flash` | `off` \| `soft` \| `full` | **`soft`** | política de destellos a pantalla completa. `off`: sin destellos de energía, las transiciones tipo flash (`flashlight`, `white`, `flashBurn`, `flashAccent`, `flashBurnSoft`) pasan a dip negro / fundido y el gancho no invierte. `soft`: destellos de energía **solo en color de acento al 30 %** (nunca blancos), mismas transiciones suavizadas, sin inversión. `full`: Katana clásico (blanco 70 % / acento 80 %, `flashlight`/`flashBurn`, inversión de 1 frame en el gancho). Si el usuario se queja de «destellos blancos» o parpadeo → `off` |
| `texture.grade` | `{contrast 0.5–2 =1, saturate 0–2 =1, brightness 0.5–1.5 =1}` | omitido | CSS `contrast() saturate() brightness()` global |
| `look` | clave de look | `'clean'` | §8.4; se aplica a escenas `lookable` (footage…) o a todas si el look es `scope: 'all'` (`grade:*`) |

Contraste: aviso si `contrastRatio(bg, ink) < 4.5` o si el acento es casi invisible frente a bg **e** ink (`< 2`).

## 4. `music`

| Campo | Tipo | Default | Notas |
|---|---|---|---|
| `comment` | string | — | libre (licencia, origen). Ignorado por el renderer |
| `src` | string | — | archivo bajo `public/` (`staticFile`). Sin `src` = película muda |
| `bpm` | 40–220 | `120` | **define la rejilla**. Beat entero a 30 fps: `60/75/90/100/120/150` (30/24/20/18/15/12 f; también 72→25 f, 180→10 f). Otros dan aviso `a beat is N.NN frames` |
| `offsetSec` | ≥ 0 | `0` | posición (s) del primer downbeat dentro del archivo; el audio se recorta para que caiga en el frame 0 |
| `energy` | `'calma' \| 'media' \| 'alta' \| 'katana'` | `media` | nivel de energía global (flashes/shakes/punches/glitches/stickers) |
| `volume` | 0–1 | `1` | fundido de salida automático de los últimos 15 frames |

## 5. `scenes[]`

| Campo | Tipo | Default | Notas |
|---|---|---|---|
| `id` | string ≥ 1 | — | único (aviso `duplicate scene id`) |
| `type` | string ≥ 1 | — | clave de escena (`escenas.md`); desconocida → `solid` + aviso |
| `beats` | number > 0 | — | duración en beats, **cuantizada a 0.5** (mín. 0.5). Gana sobre `durationSec`; si faltan ambos, se usa `defaultDurationBeats` del tipo. **Escríbelo siempre** |
| `durationSec` | number > 0 | — | alternativa (se convierte a beats y se cuantiza) |
| `props` | objeto | `{}` | props de la escena (cada tipo tiene su schema con defaults; props inválidas → aviso y defaults) |
| `scheme` | `'base' \| 'light' \| 'dark' \| 'accent'` | el `defaultScheme` del tipo, o `base` | `base` = bg/ink; `light`/`dark` = el más claro/oscuro de bg|ink como fondo; `accent` = fondo de acento |
| `transitionIn` | `{type, durationFrames, props?}` | `{type:'cut', durationFrames:0}` | §8.2. Ignorada en la primera escena (aviso) |
| `camera` | objeto | — | §8.1 |
| `text` | `TextItem[]` | — | §5.1 |
| `overlays` | `(string \| {key, intensity?, params?})[]` | — | §8.3 |
| `look` | clave de look | — | sobrescribe `identity.look` en esta escena (y fuerza su aplicación) |
| `reframe` | `'full' \| 'mild' \| 'off'` | el del tipo de escena (`mild` si no define) | cómo se **re-encuadra** la escena en los sub-cortes de energía: `full` = saltos de zoom/pan (1.10–1.38, orígenes distintos) en cada sub-corte + escaleras de zoom 16avos (imágenes: footage, zine, aura, paper-cut, bauhaus, memphis, riso); `mild` = micro-zoom 1.00–1.05 (texto/UI; defecto); `off` = sin re-encuadre (`photo-series`: cámara bloqueada). Pon `off` en una escena de texto/UI si el zoom estorba |

### 5.1 `text[]` (capas de texto, siempre dentro de la safe zone)

| Campo | Tipo | Default | Notas |
|---|---|---|---|
| `content` | string ≥ 1 | — | error `text content must not be empty`. Aviso si un `headline` > 60 caracteres |
| `anim` | clave de textAnim | `'fade'` | §8.5 |
| `role` | `'headline' \| 'sub' \| 'tag' \| 'cta'` | `'headline'` | tamaños: headline `0.095·u` (fuente display, ajustada para que la palabra más larga quepa en `safe.w`), sub `0.04·u` (body, peso +100), tag `0.026·u` (mono, MAYÚSCULAS, caja `fg` con texto `bg`), cta `0.04·u` (display, MAYÚSCULAS, píldora de acento). `u = min(ancho, alto)` |
| `at` | `{beat: n}` o `{sec: s}` | `{beat: 0}` | inicio relativo a la escena (beats fraccionales OK) |
| `holdBeats` | number > 0 | hasta el final de la escena | visibilidad en beats |
| `pos` | `'top' \| 'center' \| 'bottom'` | tag→`top`, resto→`bottom` | varios ítems en la misma región se apilan con hueco `0.02·u` |
| `align` | `'left' \| 'center' \| 'right'` | `left` | |
| `size` | 0.3–3 | 1 | multiplicador sobre el tamaño del rol |
| `color` | `fg \| bg \| ink \| paper \| accent \| muted \| extra0… \| #hex` | `fg` (tag: `bg`; cta: `onAccent`) | |

## 6. `endCard` (se añade automáticamente al final)

| Campo | Tipo | Default | Notas |
|---|---|---|---|
| `brand` | string ≥ 1 | — | obligatorio |
| `cta` | string | `''` | |
| `url` | string | `''` | |
| `logoSrc` | string | — | archivo bajo `public/` (logo REAL). Sin él, la marca se compone en tipografía con un punto de acento |
| `beats` | number > 0 | `4` | hold final (≥ 2 s) |
| `transitionIn` | transición | `{type:'fade', durationFrames:8}` | |

## 7. Reglas de la línea de tiempo (`timeline.ts`)

- **Beat 0 = frame 0.** `beatFrame(n) = round(n × fps·60/bpm)`: sin deriva (nunca se suman duraciones redondeadas).
- Cada escena empieza en un beat; `scenes[i].nominalStart/End` están en la rejilla. El frame local 0 de la escena = `nominalStart`.
- **Transición centrada en el corte:** su *punto de corte* (por defecto el 50 % de la transición; flashlight 33 %; blurIn 10 %; blurOut 90 %) cae EXACTO en el beat: la secuencia de la escena entrante empieza `lead = floor(T·cut)` frames antes y la saliente se extiende `tail = T − lead`. Los `lead` primeros frames muestran el frame 0 congelado.
- `durationFrames` se **limita a `floor(0.6 × min(duración vecina anterior, siguiente))`** (aviso `clamped`). Máx. 60. `durationFrames: 0` u omitido = la duración por defecto del tipo (**todos los tipos la tienen**; `cut`/`none` siguen siendo corte). Da el número cuando quieras otro ritmo (≥ 4). Las transiciones asimétricas de Katana (flashlight, blurIn, blurOut…) ponen su corte visual en el beat.
- Total de frames = suma de beats de todas las escenas + end card (las transiciones se solapan con los extremos, no alargan).
- Eventos de energía (flash/shake/punch/glitch/stickers) los genera `katana/energy.ts` según `music.energy`, `bpm`, `seed`; **se detienen en la end card**.
- **Safe zone** (px): 9:16 → x 59, y 269, 902×1171; 4:5 → x 54, y 108, 972×1080; 1:1 → x 65, y 65, 950×950; 16:9 → x 134, y 86, 1652×908.

## 8. Registros (claves válidas)

### 8.1 Cámara — `scenes[].camera`
`HybridCamera`: si `zoom` o `pan` es **array** → rig simple; si no → rig Katana (`KCamera`). No mezclar formas.

| Forma | Claves |
|---|---|
| **Simple** (arrays) | `zoom: [z0, z1]` (o número = z1), `pan: [dx, dy]` (fracción del cuadro durante la escena), `roll: grados` (durante la escena), `handheld: px` (número), `seed` |
| **Katana** (objetos) | `zoom {z0, z1}` (1→1.08, ease out3), `push` (0.1/s), `punch {amt .07, d .25 s, curve 2, hits [frames locales]}`, `ladder {steps [1,1.12,1.24,1.36], beats [frames]}`, `pan {dx, dy}`/`tilt {dx, dy}` (fracción por segundo), `roll {v rad, rate rad/s}`, `handheld {amp 6, hz .7, rot .004, seed 7}`, `shake {amp [16,12], d .25, every 1, hits [frames]|at}`, `stutter {n 3, step 1, from}`, `trail {n 3, step 2, alpha .35}`, `frame {z, ax, ay, sx, sy, rot, mirror}`, `overscan` |

En JSON los tiempos de la cámara Katana son **frames locales** (a 120 bpm 1 beat = 15 f: `hits: [0, 15, 30, 45]` = un punch por beat). El punch/shake **global** ya lo da `music.energy`; la cámara por escena es para énfasis. Con zoom > 1 no hay bordes visibles; con zoom < 1 sí (barras accidentales).

### 8.2 Transiciones — `transitionIn.type`

| Clave | Familia | Frames por defecto (`durationFrames: 0`) | Corte | Notas |
|---|---|---|---|---|
| `cut` / `none` | — | 0 | — | corte seco |
| `fade` | remotion | 8 | 50 % | |
| `slide`, `wipe`, `flip` | remotion | 10 / 10 / 14 | 50 % | `props.direction`: `from-right/left/top/bottom` (por defecto alterna por índice de escena) |
| `iris`, `clockWipe` | remotion | 14 / 16 | 50 % | |
| `crossZoom`, `blurSlide`, `pushCut`, `filmBurn`, `linearBlur` | remotion | 12 / 10 / 10 / 14 / 12 | 50 % | |
| `flashBurn`, `flashAccent`, `flashBurnSoft` | motor | 6 / 6 / 10 | 50 % | flash a color pleno ≤ 2 f + cola; `props.color` |
| `whipPan` | motor | 8 | 50 % | `props.direction left|right|up|down`, `blur` (90) |
| `flashlight` | katana | 6 | 33 % | in .14 s / out .07 s |
| `glitch` | katana | 4 | 50 % | amt .35 |
| `mosaic` | katana | 4 | 50 % | 56→4 px |
| `magenta` | katana | 6 | 50 % | |
| `blurIn` / `blurOut` | katana | 4 / 15 | 10 % / 90 % | |
| `white` | katana | 4 | 50 % | 2 f de blanco |
| `dip` | katana | 4 | 50 % | a negro |
| `inkWipe` | katana | 12 | 50 % | pincelada |
| `whip` | katana | 6 | 50 % | blur direccional (`props.direction`) |
| `zoomThrough` | katana | 6 | 50 % | |
| `liquidWipe` | premium | 22 | 50 % | `props`: origin, blobs, rimColor, rim, rimWidth, seed, wobble |
| `shapeMask` | premium | 22 | 50 % | `props`: shape circle|rect|diamond|star|path, origin, ring… |
| `shatter` | premium | 20 | 50 % | ≤ 24 fragmentos; **caro** |
| `slicedSlide` | premium | 20 | 50 % | `props`: slices, vertical, from, dim |
| `lightLeak` | premium | 18 | 50 % | fuga de luz en acento |

`transitionIn.props` se pasa a la factoría (junto con `width`/`height` del formato). Tabla viva: `knownKeys().transitions`.

### 8.3 Overlays — `scenes[].overlays`
Forma: `"key"`, `"key:intensity"` o `{"key": "…", "intensity": 1, "params": {…}}`. `layer` = dibuja encima; `wrap` = procesa la escena (cuesta: el filtro envuelve el contenido).

| Clave | Modo | `intensity` | `params` |
|---|---|---|---|
| `grain` | layer | amt `0.32 × i` (soft-light, mono) | — |
| `vignette` | layer | `v = 0.35 × i` | — |
| `halftone` | layer | opacidad `0.35 × i` (puntos `0.017·u`, multiply, se apaga hacia abajo) | — |
| `rgbsplit` | **wrap** | desplazamiento `0.013·u × i`, 4 f en **cada beat** de la escena | — |
| `dust` | layer | n = `round(14 × i)` motas | — |
| `leak` | layer | amt `0.55 × i` | `color`, `x`(.85), `y`(.2) |
| `glint` | layer | radio `175 × i` | `beats[]` o `beat` (def. 1), `from [x,y]`, `to [x,y]` |
| `strobe` | layer | amt `min(0.85, i)` | `every` (2), `beat` (0), `sec` (.3) |
| `border` | layer | — | `color` (fg), `w` (14) |
| `letterbox` | layer | barras `0.1 × i` de alto, entran en 8 f | — |
| `doodles` | layer | densidad `min(3, 2i)` | `density`, `colors`, `avoid [[x0,y0,x1,y1]]` (0–1); los golpes de `punch` añaden garabatos |
| `stickers` | layer | — | `beat` (1), `n` (3), `palette`, `life` (40), `avoid`, `kinds` |
| `lightSweep` | layer | intensidad `0.85 × i` | `beats[]`/`beat` (1), `duration` (12), `angle` (20), `color` |
| `particles` | layer | count `70 × i` | `beats[]`/`beat`, `continuous`, `x`,`y` (0–1), `colors`, `shape` (`confetti|dot|spark|square`) |
| `dustMotes` | layer | count `70 × i` | `shaft` (true), `color` |
| `sparks` | layer | power `i` | `beats[]`/`beat`, `x`, `y` |
| `burstLines` | layer | opacidad `0.9 × i` | `beats[]`/`beat`, `x`, `y`, `color` |
| `chromaticAberration` | **wrap** | `2.5 × i` px (+ picos en flashes/punches/glitches de la escena) | — (**renderiza la escena 3×**) |
| `bloom` | **wrap** | intensidad `1.1 × i` | `radius` (22), `threshold` (.55) |
| `grid` | layer | — | `cols` (12), `rows` (6), `beat` (0) |
| `hud` | layer | — | `beat`, `size` (0.5·u), `x`,`y` (0–1), `value`, `unit`, `label` |

Si `beat`/`beats` faltan en overlays con disparo (`glint`, `lightSweep`, `sparks`, `burstLines`, `particles`) usan el beat 1 (o los golpes de punch de la escena). Los `params` de cada overlay están en `engine/src/film/packs/katanaPack.tsx` y `premiumPack.tsx`.

### 8.4 Looks — `identity.look` / `scenes[].look`
`clean` (sin cambio) · `zine` (umbral duro tinta→acento) · `xerox` · `xerox-graphic` (fuentes planas: grano grueso) · `xerox-key` (xerox + clave de acento) · `duotone` (papel = acento) · `negative` · `threshold` · `levels` · `bw` · `grade:clean|kawaii|cold-steel|sodium|bleach-bypass|sepia|vivid|noir`.
Alcance: `clean, zine, xerox*, duotone, negative, threshold, levels, bw` = `scope 'footage'` (solo escenas `lookable`: `footage`, `aura-subject`, `photo-series`, o cuando la escena fija `look`; `zine-footage`/`zine-subject` llevan su propio umbral); `grade:*` = `scope 'all'` (toda la película si va en `identity.look`). Tintas de xerox/duotone salen de la paleta (la más oscura de bg|ink como tinta, la más clara como papel; acento para duotone/key).

### 8.5 Animaciones de texto — `text[].anim`

| Clave | Familia | Comportamiento |
|---|---|---|
| `none` | motor | aparece de golpe |
| `fade` | motor | opacidad 0→1 en 8 f |
| `pop` | motor | escala .6→1 con overshoot (≈ 10 %) en 9 f (origen izquierda) |
| `slam` | motor | escala 1.3→.9→1.06→1 en los frames 0/2/4/6 |
| `slide-up` | motor | sube 0.6 em + fade, 14 f, con la curva de `identity.easing` |
| `mask` | motor | sube desde una máscara, 16 f |
| `type` | motor | tecleo 2 f por carácter (1 f si > 24) con cursor de acento |
| `tracking` | motor | tracking 0.3→0.04 em + fade, 28 f (cierres de lujo) |
| `word-stagger` | motor | palabra a palabra, stagger 3 f, 10 f cada una |
| `k:pop`, `k:slam`, `k:type` | katana | versiones KText (pop .18 s, slam [1.9,1.2,.92,1.06,1], type .05 s/car) |
| `grow` | katana | crece desde 0 |
| `scramble` | katana | caracteres aleatorios que se resuelven (2 f por carácter, 7 f de resolución) |
| `stack` | katana | líneas que caen una tras otra (stagger 4 f) |
| `wordbeat` | katana | **una palabra por beat** de la escena |
| `graffiti` | katana | marcador cincel en mayúsculas, modo `slam`, eco de acento |
| `char:riseFade`, `char:blurIn`, `char:slamStack`, `char:waveIn`, `char:scrambleResolve`, `char:splitFlap`, `char:elasticPop`, `char:trackingIn` | premium | animador por glifo (CharAnimator): stagger 2/2/3/2/2/3/3/1 f |
| `kinetic` | premium | titular enmascarado; `*palabra*` = énfasis de acento; `\n` = línea nueva |
| `highlighter` | premium | marcador de acento que barre detrás del texto |

Con `align: 'center'`, `pop`/`slam` escalan desde la izquierda de su caja; para titulares centrados prefiere `slide-up`, `mask`, `tracking` o `char:*`.

## 9. Validación — comandos y mensajes

```bash
node scripts/render-spec.mjs spec.json --props-only      # valida el schema + imprime la tabla de escenas/beats
```
Errores (exit 1): rutas legibles tipo `scenes[2].type: …`, `meta.format: Invalid enum value…`, `identity.palette.accent: must be a HEX colour…`, y —al validar contra los registros vivos— claves o props desconocidas. Las fuentes desconocidas solo avisan. Las claves desconocidas, si algún camino las dejara pasar, caen a un valor seguro con un aviso `[film] unknown …`.

---

## 10. Cinco specs completos, anotados

Copiados de `engine/src/film/examples/` (se renderizan tal cual: `node scripts/render-spec.mjs src/film/examples/<archivo>.json`). Las líneas «Qué enseña» explican cada decisión.

### Ejemplo — `a-sneaker-drop.json` · Gancho de palabras + zine con stickers (9:16, 15 s, 120 bpm, `katana`)

```json
{
  "version": 1,
  "meta": {
    "title": "VOLT-9 — Katana sneaker drop",
    "format": "9:16",
    "fps": 30,
    "durationSec": 15,
    "seed": 7
  },
  "identity": {
    "trickLine": "The trick is one giant word per beat, then a xerox-zine subject with stickers and graffiti cut on every beat, so the drop feels like a drum hit.",
    "motif": "acid-yellow hit on black, xerox grit, stickers, marker graffiti",
    "palette": {
      "bg": "#0A0A0C",
      "ink": "#F4F1EA",
      "accent": "#D7FF1F",
      "extra": [
        "#FF2E63",
        "#27E1FF",
        "#FFB020"
      ]
    },
    "fonts": {
      "display": "Anton",
      "body": "Inter",
      "mono": "Space Mono"
    },
    "easing": "expoOut",
    "texture": {
      "grain": 0.25,
      "halation": 0.25,
      "vignette": 0.4,
      "chroma": 0.5,
      "grade": {
        "contrast": 1.06,
        "saturate": 1.1,
        "brightness": 1
      }
    },
    "look": "clean",
    "flash": "full"
  },
  "music": {
    "comment": "TEST ASSET (synthesized click loop) — replace with licensed music before delivery",
    "src": "film/TEST-beat-120.wav",
    "bpm": 120,
    "offsetSec": 0,
    "energy": "katana"
  },
  "scenes": [
    {
      "id": "hook",
      "type": "hook-word-slam",
      "beats": 4,
      "props": {
        "words": [
          "KICKS",
          "THAT",
          "HIT",
          "DIFFERENT"
        ],
        "beatsPerWord": 1
      }
    },
    {
      "id": "subject",
      "type": "zine-subject",
      "beats": 6,
      "props": {
        "tag": "VOLT 9",
        "doodles": 2,
        "stickers": true,
        "look": "xerox"
      },
      "transitionIn": {
        "type": "flashlight",
        "durationFrames": 0
      },
      "camera": {
        "punch": {
          "amt": 0.06,
          "hits": [
            0,
            15,
            30,
            45,
            60,
            75
          ]
        },
        "handheld": {
          "amp": 5
        }
      },
      "text": [
        {
          "content": "NEW DROP // FRI 9AM",
          "role": "tag",
          "anim": "type",
          "at": {
            "beat": 0
          }
        },
        {
          "content": "RUN FLY REPEAT",
          "role": "headline",
          "anim": "wordbeat",
          "at": {
            "beat": 3
          },
          "align": "center",
          "pos": "bottom"
        }
      ]
    },
    {
      "id": "impact",
      "type": "shatter-impact",
      "beats": 2,
      "props": {
        "word": "DROP",
        "impactBeat": 0
      },
      "transitionIn": {
        "type": "glitch",
        "durationFrames": 0
      }
    },
    {
      "id": "duo",
      "type": "zine-subject",
      "beats": 4,
      "props": {
        "tag": "RAW",
        "doodles": 3,
        "stickers": true,
        "look": "duotone"
      },
      "transitionIn": {
        "type": "mosaic",
        "durationFrames": 0
      },
      "overlays": [
        {
          "key": "strobe",
          "params": {
            "beat": 1.5,
            "sec": 0.25
          }
        },
        "dust"
      ],
      "text": [
        {
          "content": "ONLY 900 PAIRS",
          "role": "headline",
          "anim": "scramble",
          "at": {
            "beat": 1
          },
          "pos": "bottom"
        }
      ]
    },
    {
      "id": "price",
      "type": "counter-stat",
      "beats": 4,
      "props": {
        "value": 249,
        "prefix": "$",
        "label": "limited run. no restocks.",
        "caption": "VOLT-9 / price",
        "align": "left"
      },
      "scheme": "dark",
      "transitionIn": {
        "type": "flashlight",
        "durationFrames": 0
      }
    },
    {
      "id": "aura",
      "type": "aura-subject",
      "beats": 4,
      "props": {
        "push": 0.1,
        "glintBeat": 1,
        "halation": 0.4
      },
      "transitionIn": {
        "type": "whip",
        "durationFrames": 0
      },
      "overlays": [
        {
          "key": "glint",
          "params": {
            "beats": [
              2.5
            ]
          }
        }
      ],
      "text": [
        {
          "content": "Built to be seen.",
          "role": "headline",
          "anim": "char:riseFade",
          "at": {
            "beat": 0.5
          },
          "pos": "bottom"
        }
      ]
    },
    {
      "id": "date",
      "type": "hook-word-slam",
      "beats": 2,
      "props": {
        "words": [
          "FRI",
          "9AM"
        ],
        "beatsPerWord": 1
      },
      "transitionIn": {
        "type": "white",
        "durationFrames": 0
      }
    }
  ],
  "endCard": {
    "brand": "VOLT-9",
    "cta": "Get on the list",
    "url": "volt9.example",
    "beats": 4,
    "transitionIn": {
      "type": "flashlight",
      "durationFrames": 0
    }
  }
}
```

**Qué enseña**
- **Truco:** una palabra gigante por beat → sujeto xerox con stickers y graffiti que golpea en cada beat.
- `hook-word-slam` (1 palabra/beat), `zine-subject` (look interno `xerox`, `duotone` en la segunda), `shatter-impact` como pico, `counter-stat scheme:"accent"` (el fondo se vuelve acento: cambio de color como corte), `aura-subject` como respiro y `hook-word-slam` de 2 palabras como cierre.
- **Cámara en formato Katana** (objetos): `punch.hits` en frames locales `0,15,30…` = un punch por beat a 120 bpm; `handheld {amp}`. Con arrays (`zoom:[1,1.1]`) usaría el rig simple.
- **`transitionIn.durationFrames: 0`** con tipos katana (`flashlight`, `glitch`, `mosaic`, `whip`, `white`): usan su duración propia (6/4/4/6/4 f) y su punto de corte (flashlight al 33 %). Con `fade`/`wipe`… `0` también da su duración por defecto (8–16 f).
- Overlays en forma objeto con `params` (`strobe {beat, sec}`, `glint {beats}`), textAnims de tres familias (`type`, `wordbeat`, `scramble`, `char:riseFade`).
- **Medido** por el integrador: 2.93 cortes/s (≥ 0.6 × 3.5 = 2.1 → PASS; incluye los sub-cortes de energía que re-encuadran la escena, ver `reframe`). Los flashes/shakes/punches los da `music.energy`; los **cortes** los pone el guion + la energía.
- `music.src` es un **TEST ASSET** sintético: no se entrega.

### Ejemplo — `b-saas-launch.json` · Lanzamiento SaaS premium (16:9, 20 s, 90 bpm, `alta`)

```json
{
  "version": 1,
  "meta": {
    "title": "Stackwise 3.0 — SaaS launch",
    "format": "16:9",
    "fps": 30,
    "durationSec": 20,
    "seed": 11
  },
  "identity": {
    "trickLine": "The trick is a self-drawing grid that becomes a 3D dashboard on the downbeat so that the product feels engineered.",
    "motif": "navy product UI, mint accent, liquid and shape wipes, HUD dials",
    "palette": {
      "bg": "#0A1730",
      "ink": "#F3F1EC",
      "accent": "#2EE6A6",
      "extra": [
        "#7C5CFF",
        "#FFB020",
        "#FF5C8A"
      ]
    },
    "fonts": {
      "display": "Inter",
      "body": "Inter",
      "mono": "Space Mono"
    },
    "easing": "expoOut",
    "texture": {
      "grain": 0.08,
      "halation": 0.15,
      "vignette": 0.3,
      "chroma": 0.3
    },
    "look": "clean",
    "flash": "soft"
  },
  "music": {
    "comment": "TEST ASSET (synthesized click loop) — replace with licensed music before delivery",
    "src": "film/TEST-beat-90.wav",
    "bpm": 90,
    "offsetSec": 0,
    "energy": "alta"
  },
  "scenes": [
    {
      "id": "grid",
      "type": "grid-intro",
      "beats": 4,
      "props": {
        "text": "SHIP WITH\nCONFIDENCE",
        "sub": "stackwise 3.0 / release notes"
      }
    },
    {
      "id": "promise",
      "type": "kinetic-headline",
      "beats": 6,
      "props": {
        "text": "Your whole stack,\n*one* heartbeat.",
        "label": "now in public beta",
        "grid": true
      },
      "transitionIn": {
        "type": "liquidWipe",
        "durationFrames": 22
      }
    },
    {
      "id": "cards",
      "type": "cards-3d",
      "beats": 8,
      "props": {
        "cards": [
          {
            "title": "DEPLOYS",
            "value": "1,284",
            "sub": "+22% this week"
          },
          {
            "title": "UPTIME",
            "value": "99.99%",
            "sub": "30 days"
          },
          {
            "title": "COST",
            "value": "-31%",
            "sub": "vs last quarter"
          },
          {
            "title": "LATENCY",
            "value": "41 ms",
            "sub": "p95 global"
          }
        ]
      },
      "transitionIn": {
        "type": "shapeMask",
        "durationFrames": 22
      },
      "text": [
        {
          "content": "LIVE DASHBOARD",
          "role": "tag",
          "anim": "fade",
          "at": {
            "beat": 0.5
          }
        }
      ]
    },
    {
      "id": "hud",
      "type": "hud-stat",
      "beats": 4,
      "props": {
        "value": 99,
        "unit": "%",
        "label": "UPTIME",
        "readouts": [
          "REGION EU-W",
          "NODES 214",
          "P95 41 MS",
          "ERR 0.01%"
        ]
      },
      "transitionIn": {
        "type": "slicedSlide",
        "durationFrames": 20
      }
    },
    {
      "id": "services",
      "type": "counter-stat",
      "beats": 4,
      "props": {
        "value": 214,
        "label": "services synced in 3.2 seconds",
        "caption": "one command",
        "align": "left"
      },
      "scheme": "light",
      "transitionIn": {
        "type": "lightLeak",
        "durationFrames": 18
      },
      "overlays": [
        {
          "key": "lightSweep",
          "params": {
            "beat": 1.5
          }
        }
      ]
    }
  ],
  "endCard": {
    "brand": "Stackwise",
    "cta": "Start free",
    "url": "stackwise.example",
    "beats": 4,
    "transitionIn": {
      "type": "fade",
      "durationFrames": 10
    }
  }
}
```

**Qué enseña**
- **Truco:** una retícula que se dibuja y se vuelve un dashboard 3D en el downbeat.
- Familias de escena premium: `grid-intro` → `kinetic-headline` (`*one*` = énfasis) → `cards-3d` (**GL**) → `hud-stat` → `counter-stat scheme:"light"`.
- Transiciones premium con duración explícita y cada una distinta por significado: `liquidWipe` 22 f (idea → idea), `shapeMask` 22 f (revelar el producto), `slicedSlide` 20 f (maquinaria), `lightLeak` 18 f (resultado). `fade` 10 f al end card.
- `overlays` con `lightSweep {beat: 1.5}` sobre el número final.
- **Medido** por el integrador: 1.75 cortes/s vs 2.0 de `alta` (≥ 1.2 → PASS). Recuerda que el nivel declarado debe ser honesto: se mide siempre.

### Ejemplo — `c-luxury-product.json` · Producto de lujo (1:1, 12 s, 60 bpm, `calma`)

```json
{
  "version": 1,
  "meta": {
    "title": "AURELIA — luxury product",
    "format": "1:1",
    "fps": 30,
    "durationSec": 12,
    "seed": 5
  },
  "identity": {
    "trickLine": "The trick is a gold bevelled title that hands off to a slow turntable and a light sweep so that the product feels like a jewel.",
    "motif": "black lacquer, gold bevel, sodium-vapour grade, slow light sweeps",
    "palette": "amber-prestige",
    "fonts": {
      "display": "Playfair Display",
      "body": "Inter",
      "mono": "Space Mono"
    },
    "easing": "sineInOut",
    "texture": {
      "grain": 0.1,
      "halation": 0.3,
      "vignette": 0.4,
      "chroma": 0.15,
      "grade": {
        "contrast": 1.05,
        "saturate": 0.95,
        "brightness": 1
      }
    },
    "look": "grade:sodium",
    "flash": "off"
  },
  "music": {
    "comment": "TEST ASSET (synthesized click loop) — replace with licensed music before delivery",
    "src": "film/TEST-beat-60.wav",
    "bpm": 60,
    "offsetSec": 0,
    "energy": "calma"
  },
  "scenes": [
    {
      "id": "title",
      "type": "text3d-title",
      "beats": 3,
      "props": {
        "text": "AURELIA"
      },
      "overlays": [
        "vignette"
      ]
    },
    {
      "id": "turntable",
      "type": "product-3d",
      "beats": 4,
      "props": {
        "spin": 200
      },
      "transitionIn": {
        "type": "lightLeak",
        "durationFrames": 18
      },
      "overlays": [
        {
          "key": "lightSweep",
          "params": {
            "beats": [
              1.5
            ],
            "duration": 16
          }
        }
      ],
      "text": [
        {
          "content": "Eau de parfum — N°5",
          "role": "tag",
          "anim": "fade",
          "at": {
            "beat": 1.5
          },
          "align": "center"
        }
      ]
    },
    {
      "id": "depth",
      "type": "parallax-stack",
      "beats": 3,
      "props": {
        "text": "FORM"
      },
      "transitionIn": {
        "type": "fade",
        "durationFrames": 12
      },
      "camera": {
        "push": 0.03
      }
    }
  ],
  "endCard": {
    "brand": "AURELIA",
    "cta": "Discover",
    "url": "aurelia.example",
    "beats": 2,
    "transitionIn": {
      "type": "fade",
      "durationFrames": 12
    }
  }
}
```

**Qué enseña**
- **Truco:** título 3D dorado que cede a un turntable lento con un barrido de luz.
- `identity.look: "grade:sodium"` es `scope 'all'`: gradúa **todas** las escenas (un look de footage como `xerox` no lo haría).
- `text3d-title` y `product-3d` son **GL** (`--gl=angle` ya va dentro del CLI). `product-3d` sin `src` pinta el dispositivo de placeholder: para un producto real se pasa `src` con su foto.
- `easing: "sineInOut"` + 60 bpm (30 f/beat) + `fade`/`lightLeak` de 12–18 f = respiración de lujo. Cámara Katana `push: 0.03` (empuje lineal casi imperceptible).
- `lightSweep` con `beats` y `duration: 16`: el barrido es más lento que el defecto (12 f).
- **Medido:** 0.58 cortes/s vs 0.4 de `calma` → PASS.

### Ejemplo — `d-lyric.json` · Lyric video con serie fotográfica (9:16, 15 s, 100 bpm, `katana`)

```json
{
  "version": 1,
  "meta": {
    "title": "FALL — lyric video",
    "format": "9:16",
    "fps": 30,
    "durationSec": 15,
    "seed": 9
  },
  "identity": {
    "trickLine": "The trick is one lyric word per beat over a photo series that flips every two frames on the beat so that the song is felt in the eyes.",
    "motif": "magenta duotone, hard-cut photo burst, outlined lyric caps",
    "palette": {
      "bg": "#12091E",
      "ink": "#FFF3E0",
      "accent": "#FF4FA3",
      "extra": [
        "#3DF0FF",
        "#FFD23F"
      ]
    },
    "fonts": {
      "display": "Archivo Black",
      "body": "Inter",
      "mono": "Space Mono"
    },
    "easing": "expoOut",
    "texture": {
      "grain": 0.2,
      "halation": 0.2,
      "vignette": 0.35,
      "chroma": 0.4
    },
    "look": "duotone",
    "flash": "full"
  },
  "music": {
    "comment": "TEST ASSET (synthesized click loop) — replace with licensed music before delivery",
    "src": "film/TEST-beat-100.wav",
    "bpm": 100,
    "offsetSec": 0,
    "energy": "katana"
  },
  "scenes": [
    {
      "id": "verse1",
      "type": "lyric-wordbeat",
      "beats": 6,
      "props": {
        "lines": [
          "we were",
          "falling",
          "in slow motion"
        ],
        "beatsPerLine": 2,
        "srcs": [
          "film/photo-1.jpg",
          "film/photo-2.jpg",
          "film/photo-3.jpg"
        ]
      }
    },
    {
      "id": "photos1",
      "type": "photo-series",
      "beats": 4,
      "props": {
        "srcs": [
          "film/photo-1.jpg",
          "film/photo-2.jpg",
          "film/photo-3.jpg",
          "film/photo-4.jpg",
          "film/photo-5.jpg",
          "film/photo-6.jpg"
        ],
        "step": 2,
        "burst": 6
      },
      "transitionIn": {
        "type": "mosaic",
        "durationFrames": 0
      },
      "text": [
        {
          "content": "FALL",
          "role": "headline",
          "anim": "slam",
          "at": {
            "beat": 0
          },
          "align": "center",
          "pos": "center"
        }
      ]
    },
    {
      "id": "verse2",
      "type": "lyric-wordbeat",
      "beats": 4,
      "props": {
        "lines": [
          "never",
          "landing"
        ],
        "beatsPerLine": 2,
        "srcs": [
          "film/photo-4.jpg",
          "film/photo-5.jpg",
          "film/photo-6.jpg"
        ]
      },
      "transitionIn": {
        "type": "glitch",
        "durationFrames": 0
      }
    },
    {
      "id": "photos2",
      "type": "photo-series",
      "beats": 4,
      "props": {
        "count": 6,
        "step": 1,
        "burst": 8
      },
      "look": "xerox-key",
      "transitionIn": {
        "type": "mosaic",
        "durationFrames": 0
      },
      "overlays": [
        "dust"
      ]
    },
    {
      "id": "verse3",
      "type": "lyric-wordbeat",
      "beats": 3,
      "props": {
        "lines": [
          "catch me"
        ],
        "beatsPerLine": 3,
        "srcs": [
          "film/photo-2.jpg"
        ]
      },
      "transitionIn": {
        "type": "flashlight",
        "durationFrames": 0
      },
      "scheme": "accent"
    }
  ],
  "endCard": {
    "brand": "FALL",
    "cta": "Out now",
    "url": "fall.example",
    "beats": 4,
    "transitionIn": {
      "type": "white",
      "durationFrames": 0
    }
  }
}
```

**Qué enseña**
- **Truco:** una palabra de letra por beat sobre una serie de fotos que cambia cada 2 f dentro del beat.
- `lyric-wordbeat` (`lines`, `beatsPerLine: 2` → una palabra por beat) alterna con `photo-series` (`srcs` = `film/photo-1…6.jpg`; `step`/`burst` = ráfaga de cambios en cada beat).
- `identity.look: "duotone"` solo toca escenas `lookable` (`photo-series`); la segunda serie usa `look: "xerox-key"` por escena. `verse3` con `scheme: "accent"` es el remate de color.
- `photos2` no tiene `srcs`: pinta variantes de placeholder (`count: 6`); para entregar hay que dar imágenes reales con el **mismo encuadre**.
- **Medido:** 2.80 cortes/s vs 3.5 (≥ 2.1) → PASS.
- El texto de las líneas es de ejemplo: la letra real debe aportarla el usuario (nunca se inventa la letra de una canción existente).

### Ejemplo — `e-brand-reveal.json` · Revelado de marca (16:9, 10 s, 120 bpm, `media`)

```json
{
  "version": 1,
  "meta": {
    "title": "HALCYON — brand mark reveal",
    "format": "16:9",
    "fps": 30,
    "durationSec": 10,
    "seed": 4
  },
  "identity": {
    "trickLine": "The trick is a shape that morphs into the logo, then liquid colour and a confetti burst on the downbeat so the mark feels earned.",
    "motif": "vermilion on near-black, liquid blobs, bloom",
    "palette": {
      "bg": "#0A0A14",
      "ink": "#F6F3EE",
      "accent": "#FF4D2E",
      "extra": [
        "#3A5BFF",
        "#FFC83D"
      ]
    },
    "fonts": {
      "display": "Archivo Black",
      "body": "Inter",
      "mono": "Space Mono"
    },
    "easing": "expoOut",
    "texture": {
      "grain": 0.1,
      "halation": 0.2,
      "vignette": 0.3,
      "chroma": 0.2
    },
    "look": "clean",
    "flash": "soft"
  },
  "music": {
    "comment": "TEST ASSET (synthesized click loop) — replace with licensed music before delivery",
    "src": "film/TEST-beat-120.wav",
    "bpm": 120,
    "offsetSec": 0,
    "energy": "media"
  },
  "scenes": [
    {
      "id": "mark",
      "type": "morph-logo",
      "beats": 6,
      "props": {
        "shapes": [
          "circle",
          "star",
          "hex",
          "squircle"
        ],
        "brand": "HALCYON",
        "tagline": "calm, in motion"
      },
      "overlays": [
        "bloom:0.8"
      ]
    },
    {
      "id": "liquid",
      "type": "liquid-hero",
      "beats": 6,
      "props": {
        "text": "FEEL THE FLOW",
        "preset": "blurIn"
      },
      "transitionIn": {
        "type": "liquidWipe",
        "durationFrames": 22
      }
    },
    {
      "id": "finale",
      "type": "particles-finale",
      "beats": 4,
      "props": {
        "text": "HELLO WORLD",
        "bursts": [
          0.5,
          2,
          3
        ]
      },
      "transitionIn": {
        "type": "shapeMask",
        "durationFrames": 20
      },
      "overlays": [
        {
          "key": "lightSweep",
          "params": {
            "beat": 1
          }
        }
      ]
    }
  ],
  "endCard": {
    "brand": "HALCYON",
    "cta": "Meet the new mark",
    "url": "halcyon.example",
    "beats": 4,
    "transitionIn": {
      "type": "fade",
      "durationFrames": 10
    }
  }
}
```

**Qué enseña**
- **Truco:** una forma que se convierte en el logo, color líquido y una ráfaga de confeti en el downbeat.
- `morph-logo` con `overlays:["bloom:0.8"]` (`wrap`: procesa solo esa escena), `liquid-hero` (`preset: "blurIn"`), `particles-finale` (`bursts` en beats fraccionales).
- `liquidWipe` 22 f entra al hero líquido y `shapeMask` 20 f al remate: el color/forma de la transición es el de la escena que llega.
- El `morph-logo` es una forma genérica; el logo **real** va en `endCard.logoSrc`.
- **Medido:** 0.90 cortes/s vs 1.0 de `media` (≥ 0.6) → PASS.
