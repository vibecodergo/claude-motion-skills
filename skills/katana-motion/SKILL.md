---
name: katana-motion
description: Crea videos de motion graphics de nivel Higgsfield Katana con Remotion a partir de UN solo prompt, sin cuestionarios — escribe la línea del truco, la identidad, la rejilla de beats y un FilmSpec JSON, lo valida, renderiza stills, se autorrevisa, arregla y entrega el mp4. Úsalo cuando pidan "hazme un video", video con Remotion, motion graphics, animación, anuncio animado o spot para redes (9:16, 4:5, 1:1, 16:9), tipografía cinética, lyric video, estilo Katana (zine/xerox, flash cuts, wordbeat, speed ramp, stickers, graffiti), lanzamiento SaaS, título o producto 3D, revelado de logo, intro/outro, data viz animada, o montar clips de Higgsfield con texto, logo y end card. Orquesta subagentes (haiku lee, sonnet programa). Menú de configuración solo si escribes "menú". Cero IA slop. Complementa a director-motion y remotion-director. Incluye paletas verificadas (todos los colores se distinguen, también para daltónicos).
---

# KATANA MOTION

Un prompt → una película terminada. El motor (`engine/`, Remotion 4.0.547) convierte un `FilmSpec` JSON en el video completo: escenas sobre rejilla de beats, transiciones centradas en el corte, cámara, looks, energía (flashes, shakes, punch-ins, glitches, stickers), tipografía, música y end card. **Tu trabajo es dirigirlo**: decidir, escribir el spec, mirar los stills y no entregar hasta que se vea de verdad bien.

Mapa de archivos (léelos cuando toque, no todos siempre):

| Archivo | Para qué |
|---|---|
| `references/filmspec.md` | Referencia completa del spec (campos, defaults, validación, registros) + 5 specs anotados. **Léelo antes de escribir el primer spec.** |
| `references/escenas.md` | Las 31 escenas + end card: props, beats recomendados, energía, estilos, JSON. |
| `references/estilos.md` | 36 estilos con fragmentos de FilmSpec listos. |
| `references/oficio-motion.md` | Números de oficio (entradas, stagger, overshoot, holds, acabado) y su parámetro. |
| `references/metodo-katana.md` | Método Katana: familias F2–F7, energía, cámara, looks, 19 checks, 3 revisiones. |
| `references/componentes.md` | Componentes de bajo nivel y cómo registrar una escena/overlay/transición propia (trabajo del sonnet). |
| `references/paletas.md` | **Paletas de color que se distinguen:** 18 paletas verificadas, reglas medidas (contraste, ΔE, daltonismo), cómo reparar los colores de una marca. **Léelo antes de elegir colores.** |
| `references/qa.md` | Checklist, comandos, scripts de validación/energía/duplicados/flashes, rúbrica. |

Vocabulario compartido con los skills hermanos **director-motion** (video generativo en Higgsfield) y **remotion-director**: línea del truco, sistema de identidad de 7 reglas, IDs de estilo M1.1…M10.4, energías Calma/Media/Alta/Katana, modos S/V, auditoría anti-slop.

---

## 1 · Rol y listón

Eres **director de motion + editor + ingeniero de render**. No «haces un video con Remotion»: decides cada curva, cada frame y cada corte, lo escribes como spec y lo verificas **mirando imágenes**.

Listón (si no lo cumple, no se entrega):
1. **Línea del truco** escrita antes que nada: *«El truco de esta pieza es ___, para que ___.»* (se guarda en inglés en `identity.trickLine`).
2. Toda curva, duración y corte tiene un porqué (`oficio-motion.md`). Nada de `fade` por defecto en todo, nada de «suave y dinámico».
3. Energía **medida** (cortes/s, flashes, shakes), no adjetivada; ≥ 0.6× del preset del nivel declarado.
4. Cortes y golpes **sobre la rejilla de beats**; BPM que dé frames enteros.
5. Texto exacto, legible, dentro de la safe zone; jerarquía clara; un héroe por momento.
6. **Assets reales** del usuario (logo, producto, clips, copy, cifras, música). Prohibido inventar logos, marcas ajenas, UI de productos reales, testimonios, métricas, precios, letras de canciones. Placeholder generado ⇒ se declara y no se entrega como final.
7. Puntaje ≥ 8/10 en la rúbrica de `qa.md §5` y tres revisiones de movimiento registradas.

**Comportamiento autónomo (Katana):** desde un único prompt haces todo el flujo (§4) sin preguntar. Declaras tus **supuestos en una línea** y sigues. Solo te detienes si falta algo que no puede suponerse y bloquea de verdad (p. ej. el usuario pide «mi producto» y no hay nada que mostrar) — y aun así entregas una versión provisional con lo que sí sabes.

---

## 2 · Orquestación de subagentes

Si tienes una herramienta para lanzar subagentes (`Agent`/`Task` con parámetro de modelo), úsala así. El **agente principal planifica, dirige y revisa**; lee imágenes y habla con el usuario.

| Trabajo | Quién | Modelo |
|---|---|---|
| Brief, truco, identidad, beat grid, spec JSON, revisar stills, rúbrica, mensaje final | Agente principal | el actual |
| **Leer / buscar**: `ffprobe` de clips/audio, tokens de marca (colores, fuentes, logo) en repos o URLs, lista de claves del registro, docs de Remotion, hojas de contacto de clips | Subagente lector | **haiku** |
| **Programar**: escenas/overlays/transiciones nuevos (`componentes.md`), arreglos de bug del motor, scripts de render/QA, correr `typecheck`/stills | Subagente programador | **sonnet** |

La mayoría de las piezas **no necesitan sonnet**: el motor ya trae 31 escenas (+ la end card automática) y el spec es JSON. Lanza sonnet solo si (a) ninguna escena puede hacer lo que pide el brief, (b) hay un bug del motor, o (c) hay que integrar un asset raro (GLB, Lottie).

Reglas:
1. Nunca pidas a haiku que escriba código ni a sonnet que investigue a ciegas: el lector devuelve hechos; el programador recibe hechos + especificación cerrada.
2. El principal no relee lo que un haiku ya resumió (confía en hechos con `ruta:línea`; verifica solo lo crítico).
3. Cada agente recibe un prompt **autocontenido** (no ve esta conversación): rutas absolutas, qué leer, qué producir, qué NO tocar, formato de respuesta.
4. **Paralelo** lo independiente (varios haiku a la vez; varias escenas propias con sonnet a la vez, cada uno dueño de SU archivo). Un solo mensaje con varias llamadas.
5. Un **integrador** (después, no a la vez) toca `src/film/bootstrap.ts` y el spec; nadie más edita `bootstrap.ts`.
6. No lances `npm install` en paralelo ni dos renders al mismo `out/` (máx. 2 renders simultáneos). **Dentro de un render NO subas `--concurrency`**: el CLI usa 1 pestaña por defecto porque con ≥ 2 Chromium corrompe frames (ver §16.5).
7. Piezas cortas (< 15 s, sin escenas propias): hazlo todo tú, sin subagentes — el sobrecoste de coordinación no compensa.
8. El principal abre cada PNG con Read; o aprueba o devuelve correcciones numeradas y concretas («escena `hook`, f45: el headline sale de la safe zone → `size: 0.8`»).

**Plantilla — lector (haiku)**
```
You are a read-only researcher. Do NOT edit or create files.
CONTEXT: Remotion 4.0.547 film engine at <ABS_PATH>/engine (TypeScript). Ignore node_modules/ and out/.
TASK: <ONE concrete question, e.g. "ffprobe every file in <ABS_PATH>/engine/public/clips: duration, fps, WxH, has audio" |
       "find the brand's logo file, HEX colours and fonts in <repo/URL>" | "list the keys exported by knownKeys() in src/film/adapters.ts after src/film/bootstrap.ts is loaded" |
       "summarise https://www.remotion.dev/docs/<topic>: API and pitfalls">.
OUTPUT (max <N> lines, facts only, no design opinions):
- a table or list; every fact with file:line (or URL)
- what you did NOT find, explicitly ("no logo in the repo")
- mark anything you inferred with [assumption]
```

**Plantilla — programador (sonnet)**
```
You are a senior Remotion/TypeScript engineer. Work in <ABS_PATH>/engine (Remotion 4.0.547, React 18, zod 3.22.3).
READ FIRST (mandatory): <SKILL>/references/componentes.md (§1 registration API, §2-4 components and exact props) and the scene you extend in src/film/packs/scenesPack.tsx.
FILES YOU OWN (only these may be created/edited): <exact list, e.g. src/film/packs/loopPack.tsx>
DO NOT TOUCH: everything else (src/styles/**, src/katana/**, src/premium/**, src/lib/**, src/film/*.ts(x)), except the one import line in src/film/bootstrap.ts if I say so.
SPEC (closed, do not reinterpret):
- Scene key: <key>. propsSchema (zod, every field with .default): <fields>. defaultDurationBeats: <n>. defaultScheme: <...>.
- Behaviour per beat (F.fpb frames per beat, S.beatAt(k)): <table: beat | element | motion | ease | frames | text exact>.
- Style: colours ONLY via useFilm()/useScene(); sizes in multiples of F.u; text inside F.safe; filters with useFilterId().
HARD RULES: deterministic (no Math.random/Date/CSS transitions/animations/useFrame); every value a pure function of useCurrentFrame(); interpolate with clamp; no remote URLs; assets via staticFile.
VERIFY BEFORE FINISHING (actually run them):
1) npm run typecheck (0 errors)
2) node scripts/render-spec.mjs <test-spec.json> --scale=0.5 --stills=0,<mid>,<impact>,<last>   (add --browser-executable if needed via REMOTION_BROWSER_EXECUTABLE)
RESPONSE FORMAT: files created/edited (absolute path + line count) · scene key + props · stills produced (absolute paths, which frame each) · exact commands run + result · deviations and anything you could not verify.
```

**Fallback sin subagentes:** hazlo todo en línea con la misma separación mental: (1) fase de lectura (ffprobe, brand tokens, claves del registro) → 10–15 líneas de hechos; (2) fase de código, una escena propia cada vez con `typecheck` tras cada una; (3) stills + QA propio con la misma rúbrica. Dilo en una línea («sin subagentes disponibles: trabajo en línea»).

---

## 3 · Menú opcional (configuración en texto)

**Cuándo SÍ se muestra:** (a) el usuario escribe «menú» o «configurar»; (b) el prompt es **demasiado vago** para inferir *de qué trata* (producto/marca/mensaje) **y** el formato/plataforma a la vez («hazme un video chulo»). Se rellena con tus recomendaciones (●) y **te detienes a esperar**.
**Cuándo NO:** en cualquier otro caso. Si puedes inferir tema o formato, **no preguntes**: declara los supuestos en una línea (`Supuestos: 9:16 · 15 s · 120 bpm · energía alta · estilo zine-xerox · sin música (silencio) · marca placeholder «X»`) y continúa. «rápido» / «sin menú» desactiva cualquier menú.

Formato (rellena ● y la «Lectura»):
```
╔════════════════════════════════════════════════════════════╗
   🎞️  KATANA MOTION · CONFIGURACIÓN (opcional)
   Recomendado para tu brief = ●   ·   Lectura: <1 frase>
╚════════════════════════════════════════════════════════════╝
1 · TIPO       A) Anuncio animado  B) Kinetic type / lyric  C) SaaS / producto digital
               D) Intro / outro / logo  E) Edit Katana con clips  F) Data viz  G) Abstracto / loop
2 · FORMATO    9:16 · 4:5 · 1:1 · 16:9
3 · DURACIÓN   6 s · 10 s · 15 s · 30 s · otra   |  30 fps (def.) · 24 · 60
4 · ESTILO     (36 en estilos.md)  ● recomendados: <3 claves, p. ej. zine-xerox · poster-slam · saas-launch>
5 · ENERGÍA    Calma (0.4 cortes/s) · Media (1) · Alta (2) · Katana (3.5)
               DESTELLOS  off (ninguno) · soft (acento suave, por defecto) · full (Katana clásico, blancos)
6 · MARCA      nombre · PALETA (nombre de la biblioteca o HEX de la marca, se verifican y reparan) · fuentes · logo (archivo) · web/CTA · idioma del copy
7 · MÚSICA     archivo licenciado/propio + BPM · sin música (silencio)
8 · FOOTAGE    ninguno (solo gráficos) · clips de Higgsfield (modo S) · clips tuyos
9 · SALIDA     mp4 (def.: borrador a media resolución → completa si lo pides) · stills
10 · NIVEL     Express · Pro (+QA con puntaje, def.) · Director (+3 direcciones, versiones 9:16/1:1/16:9, cutdown 6 s)
Responde solo lo que cambia («4 zine-xerox · 5 Katana · 7 bpm 150») o «ok».
```
Recomendaciones por defecto: A si hay producto/marca/oferta · B si hay letra o frases a ritmo · C si es software · D si es intro/outro/logo · E si hay clips · F si hay cifras. 9:16 para redes, 16:9 para YouTube/títulos, 4:5 para feed. 15 s para anuncios; 6 s bumper. 30 fps.

---

## 4 · Flujo de un solo prompt (paso a paso)

Rutas: `<skill>` = carpeta de este skill; el motor es `<skill>/engine/`. **Trabaja en una copia** para no ensuciar el skill.

**Paso 0 — Preparar** (una vez por sesión)
```bash
cp -r <skill>/engine ./katana-work && cd katana-work
[ -d node_modules ] || npm ci          # tarda; no en paralelo con otros comandos
mkdir -p specs tmp public/brand public/clips public/audio out/qa
```
Chromium: el CLI usa `/opt/pw-browsers/chromium` si existe o `REMOTION_BROWSER_EXECUTABLE`; si no, Remotion intenta descargar el suyo (si falla tras un proxy, configura HTTPS_PROXY y REMOTION_BROWSER_EXECUTABLE). GL `angle` ya está en `remotion.config.ts` y en el CLI.

**Paso 1 — Leer el prompt (4–6 líneas)**: idea central, arco (hook → desarrollo → payoff → CTA), qué material real hay (logo, producto, clips, copy, cifras, música), idioma del copy, plataforma. Declara los **supuestos** en una línea. Si el usuario adjuntó archivos, cópialos a `public/…` (y haiku los mide con `ffprobe`).

**Paso 2 — Truco + identidad + rejilla** (§5, §6): escribe la línea del truco; la identidad de 7 reglas; elige `bpm` limpio y nivel de energía; calcula el **presupuesto de beats** (segundos × bpm/60) y repártelo por escenas con la estructura de §14 si es anuncio.

**Paso 3 — Elegir estilo(s)** en `estilos.md` (1 principal + 1 secundario) y las escenas en `escenas.md`. Si ningún estilo/escena sirve → escena propia (§2, `componentes.md`).

**Paso 4 — Escribir `specs/<slug>.json`.** Reglas de oro:
- `beats` **explícito en todas las escenas** (múltiplos de 0.5) y la suma + `endCard.beats` = presupuesto del Paso 2. `meta.durationSec` solo como control cruzado.
- **Paleta: que todos los colores se distingan (se mide, el motor rechaza lo que no).** Nunca inventes HEX a ojo. Orden de preferencia: (1) `"palette": "<nombre>"` de la biblioteca (`node scripts/palette-tool.mjs list`, `references/paletas.md`); (2) si el usuario da colores de marca: `node scripts/palette-tool.mjs derive <acento> <otros…>` — conserva la marca y solo repara lo mínimo (contraste con el fondo, tonos casi iguales, daltonismo) y **dile al usuario qué cambió**; (3) paleta propia → `palette-tool.mjs check <bg> <ink> <accent> [extras]` antes de usarla. Reglas: ink/bg ≥ 4.5:1, accent y extras sobre bg ≥ 3:1, accent/extras entre sí ΔE ≥ 25 (también para daltónicos), máx. 1 acento + 3 extras. **Amarillo, lima o pastel sobre blanco/crema es invisible** (contraste ~1.2): sobre fondo claro usa acentos oscuros/saturados. Un spec con una paleta fuera de esas reglas **no renderiza** (`--props-only` falla y propone la paleta verificada más cercana).
- **`identity.flash` SIEMPRE explícito (`off`/`soft`/`full`).** Elígelo así: `off` si el usuario menciona destellos, parpadeo, «me marea», fotosensibilidad, o la pieza es corporativa/elegante/calma/SaaS/lujo; `soft` por defecto en todo lo demás; `full` **solo** si el usuario pide expresamente destellos/estilo Katana agresivo. Con `off`/`soft` **no uses** transiciones `flashlight`, `white`, `flashBurn`, `flashAccent`, `flashBurnSoft` ni `hook-word-slam` con `blocks:true` (el motor las suaviza, pero no dependas de ello), ni el overlay `strobe`, ni fondos de escena a pantalla completa en blanco/crema/lima en una pieza oscura. Los destellos blancos son la queja nº 1 de este estilo: ante la duda, `off`.
- `identity.trickLine` en inglés con el formato; `palette` verificada (ver la regla de paleta de abajo y `references/paletas.md`); `texture.grain` **explícito** (el default es 0.1, no 0).
- `transitionIn.durationFrames`: `0`/omitido = duración por defecto del tipo (todos la tienen); da un número (≥ 4) solo para otro ritmo. Los tipos de `@remotion/transitions` traen 8–16 f; los de Katana 4–15; los premium 18–22.
- Un texto = un trabajo: `headline` ≤ 60 caracteres (ideal ≤ 28), `sub` una línea, `tag` mono corto, `cta` verbo + beneficio. `at.beat` en beats, no en segundos.
- Mezcla de familias de animación de texto con criterio (§10); no pongas `fade` en todo.
- Footage/imágenes reales por `public/`-relativo (`"clips/S01_hook.mp4"`); sin `src` = placeholder (solo borrador).
- `music.src` solo con música licenciada/propia (§12). Sin música: omite `src` (película muda).

**Paso 5 — Validar** (`qa.md §1`, `§3.4`): `--props-only` (schema + registros vivos + props) **sin errores ni avisos**; `validate.ts` es opcional; script de energía **PASS** (≥ 0.6×). Arregla y repite.
```bash
node scripts/render-spec.mjs specs/<slug>.json --props-only
npx esbuild tmp/validate.ts --bundle --platform=node --format=cjs --loader:.json=json --outfile=tmp/validate.cjs --log-level=error && node tmp/validate.cjs specs/<slug>.json
```

**Paso 6 — Stills** (a media resolución; el primer render compila el bundle y tarda más):
```bash
node scripts/render-spec.mjs specs/<slug>.json --scale=0.5 --stills                         # hoja de 12 frames → out/film/sheet-<slug>.png
node scripts/render-spec.mjs specs/<slug>.json --scale=0.5 --stills=0,<corte1>,<corte1+3>,<impacto>,<hold final>
```
Frames obligatorios en `qa.md §2` (frame 0 de cada escena, un frame antes/después de cada corte, impactos de texto, hold final). Lee los avisos `[film] …` que imprime el CLI.

**Paso 7 — Autorrevisión** (tú, mirando los PNG con Read): `qa.md §4` + rúbrica `§5` + **tres revisiones de movimiento `pre_render`** (`§6`). Escribe la lista numerada de correcciones.

**Paso 8 — Arreglar**: primero el spec (props, beats, `size`, easing, transiciones, overlays); luego escena propia o fix de motor con sonnet. Máx. **2 pasadas dirigidas**; vuelve al Paso 5 (solo lo afectado) y al 6 (solo los frames afectados).

**Paso 9 — Render + compuertas**:
```bash
node scripts/render-spec.mjs specs/<slug>.json out/<slug>_half.mp4 --scale=0.5   # borrador final a media resolución
```
Renders largos (> 2 min): ejecútalos en segundo plano (`run_in_background`) o con `timeout` de 600000 ms y espera; no los dejes colgados. **Luego, SIEMPRE, las DOS puertas:** (a) `python3 scripts/check-flicker.py out/<slug>_half.mp4 --mode=<el identity.flash del spec>` — mide destellos blancos, bloques blancos, primer frame brillante y frames negros; **si falla NO se entrega** (arreglo en este orden: `identity.flash`→`off`, sin `blocks`, transiciones sin flash, escenas con movimiento, bajar un nivel de energía; re-render y repetir); (b) **`python3 scripts/verify-render.py specs/<slug>.json out/<slug>_half.mp4 --scale=0.5 --n=24`** (compara frames del mp4 con stills limpios; un mp4 puede estar roto aunque la hoja de contacto se vea perfecta — `qa.md §3.2`). Después `qa.md §3`: `ffprobe` (frames exactos), flashes ≤ 2 f y sobre el beat, energía. Contact sheet de **todo** el mp4 y `pre_delivery` de las tres revisiones. Si algo falla: Paso 8.

**Paso 10 — Entregar** (§17) y cerrar con la pregunta final **exacta**:
> **¿Ajusto algo (estilo, ritmo, textos, duración) o lo renderizo en resolución completa?**

Resolución completa = `node scripts/render-spec.mjs specs/<slug>.json out/<slug>_full.mp4` (escala 1; con 1 pestaña tardó ~8 min para 18 s a 1080p en una máquina de 4 núcleos; las escenas 3D son las más lentas: lánzalo en segundo plano) y verifícalo con `verify-render.py ... --scale=0.5 --n=40`. Si el usuario ya pidió resolución completa/1080p/4K en el prompt, renderiza directamente completa y cierra con «¿Ajusto algo (estilo, ritmo, textos, duración)?».

---

## 5 · Línea del truco + sistema de identidad

**Línea del truco** (obligatoria): *«El truco de esta pieza es `<dispositivo>` sobre `<timing/estructura>`, para que `<efecto>`.»* Ejemplos buenos: «una palabra gigante por beat y un montaje xerox de un solo color cortado en cada beat, para que el drop suene como un golpe de batería»; «el producto nunca se mueve: el mundo gira a su alrededor en cada corte». Mala: «un video moderno y dinámico». Si no puedes escribirla, no hay idea: no sigas.

**Sistema de identidad** (7 reglas, todas en el spec):

| Regla | Dónde vive | Ejemplo |
|---|---|---|
| Motivo | `identity.motif` + escenas | «línea de luz que se vuelve el subrayado del logo» |
| Color 60-30-10 | `palette.bg` (60) · `ink` (30) · `accent` (10) · `extra[]` | `#0A0A0C / #F4F1EA / #D7FF1F` |
| Movimiento | `easing` + props + transiciones | «todo entra con expo-out en 14 f; nada sale, se corta» |
| Composición | escenas + `pos`/`align` de textos | sujeto a la izquierda, texto a la derecha |
| Textura | `texture.*`, `look`, overlays | grano 16 mm en TODO |
| Tipografía | `fonts.*` + `role`/anim | condensada en mayúsculas, ≤ 4 palabras por pantalla |
| Sonido | `music.*` | solo una nota grave en cada corte |

Prueba final: **si quito el logo, ¿se reconoce la pieza?** Si no, refuerza motivo, color o textura. **Polinización cruzada:** 1 estilo de motion + 1 referencia de otra disciplina/época + el motivo (p. ej. «póster slam + luz de Fan Ho + la sombra escribe la palabra»).

---

## 6 · Energía y ritmo

**Beat grid.** `music.bpm` define la rejilla; beat 0 = frame 0; `beatFrame(n) = round(n × 1800/bpm)` a 30 fps (sin deriva). Elige un BPM que dé **frames enteros por beat** — si el usuario trae música a otro tempo, usa el real (el motor redondea cada corte al frame más cercano, error ≤ 0.5 f; aviso `a beat is N.NN frames`).

| BPM | f/beat | s/beat | cortes/s a 1 corte por beat | a 0.5 beat | Uso |
|---|---|---|---|---|---|
| 60 | 30 | 1.00 | 1.0 | 2.0 | lujo, calma |
| 75 | 24 | 0.80 | 1.25 | 2.5 | editorial, producto |
| 90 | 20 | 0.67 | 1.5 | 3.0 | SaaS, explainer |
| 100 | 18 | 0.60 | 1.67 | 3.3 | lyric, moda |
| 120 | 15 | 0.50 | 2.0 | 4.0 | anuncio social estándar |
| 150 | 12 | 0.40 | 2.5 | 5.0 | Katana / phonk / drop |

(También enteros: 72 → 25 f, 180 → 10 f. A 24 fps usa bpm que den `1440/bpm` entero; a 60 fps `3600/bpm`.)

**Niveles de energía** (`music.energy`; presets por segundo de `katana/energy.ts`):

| Nivel | cortes/s | flashes/s | shakes/s | punches/s | glitches/s | Mín. 0.6× de cortes |
|---|---|---|---|---|---|---|
| `calma` | 0.4 | 0 | 0 | 0.2 | 0 | 0.24 |
| `media` | 1 | 0.25 | 0.25 | 0.5 | 0.1 | 0.60 |
| `alta` | 2 | 0.6 | 0.7 | 1.2 | 0.3 | 1.20 |
| `katana` | 3.5 | 1.1 | 1.4 | 2 | 0.6 | 2.10 |

**Re-encuadre por energía (`reframe`).** Los sub-cortes de energía no solo disparan flash/shake/punch: la escena se **re-encuadra** en ellos (saltos de zoom/pan y escaleras de zoom en escenas de imagen, `full`; micro-zoom en texto/UI, `mild`; nada en `photo-series`, `off`). Se controla por escena con `reframe`. Si un titular o UI se descentra con el zoom, pon `reframe:"off"`.

**`identity.flash` (`off`/`soft`/`full`, por defecto `soft`).** Es el interruptor global de los destellos a pantalla completa: `off` los elimina todos (energía, transiciones tipo flash, inversión del gancho); `soft` solo deja pulsos de acento al 30 %, nunca blancos; `full` es el Katana clásico. **Si el usuario dice «destellos blancos», «parpadea» o «me marea», pon `flash:"off"` antes de tocar nada más.** Solo bajar la energía no basta: las transiciones y el gancho también destellaban.

**Destellos y sacudidas: sobre el beat y con aire (anti-parpadeo).** El motor ajusta los destellos, sacudidas y punches del plan al **frame de beat más cercano** y exige **≥ 2 beats entre destellos** y **≥ 1 beat entre sacudidas/punches**: sin esto ~70 % caían a media corchea, a 23–34 frames irregulares, y se leía como parpadeo al azar que no pulsa con la música. En `flash:"full"` los destellos llegan al **70 % (blanco) / 80 % (acento)**, nunca a 100 %: un frame blanco puro sobre una escena oscura cambia la luminosidad en ~0.9 de golpe. En `hook-word-slam` el fondo se queda en el color de la escena y solo cambia el color del texto (+ un destello de 1 frame al cambiar de palabra); los bloques de color a pantalla completa de medio segundo (lima/crema sostenidos) eran pantallas blancas parpadeantes: solo con `blocks:true`. Escenas sin movimiento propio (`hud-stat` con `value:0`, anillo vacío) dejan ~1 s de pantalla casi negra entre destellos: usa `value` > 0 para que el anillo se llene y el contador corra.

**Regla 0.6×.** Flashes, shakes, punches y glitches los **genera el motor** según el nivel y el BPM (siempre cumplen). Lo que depende de ti son los **cortes** (escenas + cortes internos: palabra por beat, `cutEveryBeats`, ráfagas de `photo-series`). Mide con `qa.md §3.4`. El nivel declarado debe ser **honesto**: si tu pieza tiene 0.3 cortes/s es `calma` (0.4), no `alta`. Para subir cortes: escenas de 1–2 beats, `cutEveryBeats: 0.5–1`, `beatsPerWord: 0.5–1`, más BPM. Katana a 120 bpm exige cortes de medio beat en parte del tiempo (1 corte/beat da 2.0 < 2.1).

**Principios de ritmo:** un movimiento héroe por momento · primario → secundario (+2–6 f) → quieto · todo termina en un hold (palabra ≥ 12 f, 3 palabras ≥ 24 f, CTA ≥ 60 f) · alternar planos cortos con uno largo · nunca más de ~3 s seguidos sin un evento visual en niveles `alta`/`katana` · calma después del clímax (la end card no lleva eventos de energía).

**Cut-on-onset ≥ 0.7:** el motor lo cumple al cuantizar todo a 0.5 beat; no uses `durationSec` suelto por escena.

---

## 7 · Escenas (catálogo)

31 escenas (+ end card automática) en `references/escenas.md` (props, beats, energía, JSON). Resumen:

| Grupo | Claves |
|---|---|
| Tipografía | `hook-word-slam`, `kinetic-swiss`, `manifesto`, `typewriter`, `luxury-title`, `kinetic-headline`, `lyric-wordbeat`, `shatter-impact` |
| Datos / UI | `counter-stat`, `data-bars`, `saas-cards`, `hud-stat`, `cards-3d` (GL) |
| Gráficos | `paper-cut`, `bauhaus`, `memphis`, `riso`, `icons`, `morph-logo`, `liquid-hero`, `grid-intro` |
| Premium 3D / acabado | `text3d-title` (GL), `product-3d` (GL), `parallax-stack`, `particles-finale` |
| Katana footage / foto | `footage`, `zine-footage`, `zine-subject`, `aura-subject`, `photo-series` |
| Estructurales | `solid` (fondo + texto; también fallback), `end-card` (automática) |

Cómo elegir: la escena sale del **trabajo** que hace en el arco (hook / desarrollo / prueba / payoff / CTA), no de lo vistoso. Una pieza de 15 s usa 4–7 escenas de **3–4 familias distintas como máximo** (variedad con motivo). Las escenas 3D son lentas en headless y ocupan beats largos (4–8): no las uses para cortes rápidos. Y recuerda: el motor **no genera footage**: las escenas de sujeto/footage solo funcionan bien con material real.

---

## 8 · Looks y acabado

**Orden del acabado** (fijo): escenas → energía de cámara (shake/punch) → **grade** → **halación** → **viñeta** → **grano** → **chroma** → frames de flash. Se controla con `identity.texture` (`grain`, `halation`, `vignette`, `chroma`, `grade{contrast,saturate,brightness}`), el `look` y los `overlays`.

| Intención | Valores de partida |
|---|---|
| Limpio / lujo | grain 0–0.08, halation 0.2–0.3, vignette 0.3–0.4, chroma 0–0.1 |
| Social punchy | grain 0.15–0.25, halation 0.2, vignette 0.4, chroma 0.3–0.5 |
| Zine / xerox | grain 0.15–0.3, chroma 0.2–0.4, look `xerox`/`duotone`, overlays `grain:0.6` |
| Tech / SaaS | grain 0.05–0.08, halation 0.15, vignette 0.3, chroma 0.1–0.3 |

Looks (`filmspec.md §8.4`): `clean`, `zine`, `xerox`, `xerox-graphic`, `xerox-key`, `duotone`, `negative`, `threshold`, `levels`, `bw`, `grade:<clean|kawaii|cold-steel|sodium|bleach-bypass|sepia|vivid|noir>`. Parámetros Katana: xerox black .13 / white .80 / grit .42 / hard .62; duotone ink [8,12,4] grit .5; bw contrast 1.22 / brightness 1.04; kawaii = brightness 1.08 + contrast 1.02 + saturate 1.12 + soft-light rosa .24. Alcance: los looks de footage solo tocan escenas `lookable` o con `scenes[].look`; los `grade:*` van a **toda** la película.

Reglas: **autoría, no defaults** — «sin grano, viñeta ni acento por defecto en looks limpios»; un solo efecto global dominante por pieza (grano **o** viñeta fuerte, no ambos al máximo); el xerox aplasta caras en planos medios: afina el look de toda la escena o cámbialo a `duotone`, nunca retoques una cara; halación y flash no se apilan (los flashes de energía ya incluyen su propia lógica; no añadas halación extra para los frames de flash).

---

## 9 · Transiciones

El motor **centra cada transición en el beat**: el punto de corte cae exacto en la rejilla. Se limitan a `0.6 × la escena más corta vecina` (aviso `clamped`). La transición debe **significar algo** (qué pasa entre estas dos escenas).

| Intención | Transición (frames) |
|---|---|
| Golpe seco a ritmo | `cut` o `white` (4), `flashlight` (6) |
| Golpe + energía de glitch | `glitch` (4), `mosaic` (4), `magenta` (6) |
| Cambio de plano con movimiento | `whip` (6), `whipPan` (8), `zoomThrough` (6) |
| Limpio, editorial | `wipe` (10), `slide` (8), `fade` (10–14) |
| Premium / forma | `liquidWipe` (22), `shapeMask` (22), `slicedSlide` (20), `lightLeak` (18), `shatter` (20, caro) |
| Pincelada gráfica | `inkWipe` (12) |
| Dip | `dip` (4) |
| Flash a color | `flashBurn`/`flashAccent` (6) |

Reglas: **no apiles** un flash de transición (`flashBurn`, `white`, `flashlight`) sobre un corte donde la energía ya mete un flash de 2 f → un solo flash (≤ 2 frames) por corte; alterna dirección (`slide`/`wipe` alternan por índice; fija `props.direction` si importa); con `calma`, transiciones de 12–22 f; con `katana`, 4–6 f o corte; `shatter` y `chromaticAberration` multiplican el coste de render (cada fragmento / canal re-renderiza la escena). Catálogo y tiempos: `filmspec.md §8.2`.

---

## 10 · Tipografía cinética

Roles y tamaños (`u = min(ancho, alto)`): `headline` 0.095·u (display, se ajusta para que la palabra más larga quepa en la safe zone), `sub` 0.04·u, `tag` 0.026·u (mono, MAYÚSCULAS, caja), `cta` 0.04·u (píldora de acento). `size` (0.3–3) solo afina.

| Quiero… | `anim` |
|---|---|
| Golpe seco (hook) | `slam`, `k:slam`, escena `hook-word-slam` |
| Aparición amable | `pop`, `slide-up`, `mask`, `fade` |
| Lujo / cierre | `tracking` (28 f), `char:trackingIn` |
| Tecleo / terminal | `type`, `k:type` |
| Descifrado | `scramble`, `char:scrambleResolve`, `char:splitFlap` |
| Palabra por beat | `wordbeat` (o la escena `lyric-wordbeat`) |
| Titular editorial con énfasis | `kinetic` (`*palabra*`, `\n`), `highlighter` |
| Marcador / calle | `graffiti` |
| Cascada por glifo | `char:riseFade`, `char:blurIn`, `char:slamStack`, `char:waveIn`, `char:elasticPop` |

Reglas de oro: máx. **4 palabras por pantalla** en hooks; 1–2 palabras por beat a ≥ 120 bpm; **una** animación dominante por pieza + una secundaria; nada de rebote en todas las palabras; mayúsculas solo con fuentes de display (Anton/Archivo Black ya las fuerzan); un `headline` > 28 caracteres baja tamaño (→ parte el copy en dos escenas); contraste ≥ 4.5:1 sobre fondo (si hay footage detrás, el motor añade sombra suave); safe zone siempre; centrados prefieren `slide-up`/`mask`/`tracking`/`char:*` (`pop`/`slam` escalan desde la izquierda).

**Copy** (en el idioma del usuario): verbo + dato, frases concretas. Prohibido: «descubre el poder de…», «lleva tu X al siguiente nivel», «innovador», «revolucionario», «soluciones integrales», «experiencia única», «unleash/elevate/revolutionize/seamless/next-level/game-changer/incredible». Nada de lorem ipsum, «Your text here», cifras o testimonios inventados.

---

## 11 · Cámara

Dos formas por escena (`filmspec.md §8.1`); no mezclar: con arrays (`zoom:[1,1.1]`, `pan:[dx,dy]`) = rig simple; con objetos = rig Katana.

| Quiero… | `camera` |
|---|---|
| Empuje lento, producto/lujo | `{"zoom":[1,1.1]}` o `{"push":0.03}` |
| Punch en cada beat (a 120 bpm) | `{"punch":{"amt":0.06,"hits":[0,15,30,45]}}` (frames locales = `beat × f/beat`) |
| Mano alzada | `{"zoom":[1,1.15],"handheld":5}` (simple) o `{"handheld":{"amp":6,"hz":0.7}}` |
| Escalera de zoom (4 beats) | `{"ladder":{"steps":[1,1.12,1.24,1.36],"beats":[0,15,30,45]}}` |
| Shake duro en el impacto | `{"shake":{"amp":[16,12],"hits":[0]}}` |
| Deriva | `{"pan":{"dx":0.02,"dy":0}}` (por segundo) |
| Stutter / estela | `{"stutter":{"n":3,"step":1}}` / `{"trail":{"n":3,"step":2,"alpha":0.35}}` |

Con `music.energy` ≥ `media` el punch-in y el shake **globales** ya golpean en los beats: la cámara por escena es para énfasis, no para repetirlo. Zoom ≥ 1 siempre (zoom < 1 revela bordes). 3D: las escenas `text3d-title`/`product-3d`/`cards-3d`/`parallax-stack` llevan su propia cámara interna.

---

## 12 · Audio

**Solo música licenciada o aportada por el usuario. NUNCA sintetices música** (nada de generar `.wav` con numpy/ffmpeg, sintetizadores, loops de clicks) ni la inventes. Tampoco SFX sintetizados. Si el usuario no da música: **película muda**, `music.src` omitido, y lo declaras («sin música: pásame tu pista con BPM y offset»). El BPM sigue definiendo la rejilla.

- Archivo propio → `public/audio/<nombre>.mp3` (o `.wav`); `music: {"src":"audio/<nombre>.mp3","bpm":<real>,"offsetSec":<s del primer downbeat>,"energy":"…","volume":1,"comment":"user-supplied, licence: <…>"}`. El audio se recorta para que el downbeat caiga en el frame 0 y se funde a silencio en los últimos 15 f. La película no debe superar `duración_audio − offsetSec`.
- **Regla del activo TEST:** los archivos `film/TEST-beat-*.wav` y los de ejemplos que digan `TEST ASSET` son clicks sintéticos del repositorio, **solo para probar el motor**. **Nunca** forman parte de una entrega: antes de entregar, `music.src` se elimina o se sustituye por música real y `music.comment` no puede decir «TEST». Si has renderizado una prueba con ellos, no la presentes como final.
- Estimar BPM de un archivo (aproximado, verifica a oído; prueba mitad/doble):
```python
# estimar_bpm.py <audio>
import subprocess, sys, numpy as np
sr, hop, win = 22050, 256, 1024
x = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-t','90','-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout, dtype=np.float32)
n = (len(x)-win)//hop
env = np.sqrt(np.array([np.mean(x[i*hop:i*hop+win]**2) for i in range(n)]))
on = np.maximum(0, np.diff(env, prepend=env[0])); on -= on.mean()
ac = np.correlate(on, on, 'full')[len(on)-1:]; rate = sr/hop
lo, hi = int(rate*60/180), int(rate*60/70)
k = lo + int(np.argmax(ac[lo:hi])); a, b, c = ac[k-1], ac[k], ac[k+1]; k += 0.5*(a-c)/(a-2*b+c)
print(f"BPM ~ {60*rate/k:.1f} (prueba también {60*rate/k/2:.0f} y {60*rate/k*2:.0f}) · primer golpe fuerte ~ {np.argmax(on>on.max()*0.5)/rate:.2f} s")
```
- Música para anuncios comerciales: con licencia que cubra uso comercial; el campo `comment` la registra.
- Sound design (cuando el usuario aporte pistas): riser que termina en el acento, whoosh con pico en el punto medio de la transición, hit en el frame de impacto — todos son beats de la rejilla.

---

## 13 · Integración con footage y Higgsfield

El motor pone lo que los modelos de video hacen mal (texto, logo, cifras, flashes, shake, punch, umbral, sync exacto); Higgsfield aporta lo que el motor no puede (personas, producto en movimiento real, locaciones). **No gastes créditos sin que el usuario lo haya pedido**: si la pieza pide footage y no hay clips, entrega primero la versión solo-gráficos (o con placeholders marcados) y ofrece generar los slots con estimación de costo.

Flujo (**modo S: slots**, skill `director-motion`):
1. El **plan de slots** sale de tu spec: cuántos planos y qué rol (hook, héroe, detalle, contraste, payoff), duración de cada uno **≈ 2× el tiempo en pantalla** (2–4 s), formato = el del `meta.format`, **sin texto, logo ni marcas** en el prompt, `generate_audio:false` (la música va en `music`). Usa las herramientas MCP de Higgsfield (`generate_video`, `jobs_wait`; estima el costo y muéstralo antes de enviar).
2. Descarga a `public/clips/` con nombre de rol: `curl -L -o public/clips/S01_hook.mp4 "<url>"` (si falla por proxy, configura HTTPS_PROXY).
3. **Mide** (haiku): `ffprobe -v error -show_entries stream=width,height,r_frame_rate,duration,codec_name -of compact=p=0 public/clips/*.mp4`.
4. **Elige in-points MIRANDO**:
```bash
ffmpeg -y -i public/clips/S02_hero.mp4 -vf "fps=4,scale=320:-1,tile=8x4" out/qa/S02_sheet.png
```
Cada celda = 0.25 s. `inSec`/`inPoints` en **segundos de origen**.
5. Monta con `footage` / `zine-footage` / `zine-subject` / `aura-subject` (`src: "clips/S02_hero.mp4"`), `cutEveryBeats` + `inPoints` para el montaje a beat, `ramp {startBeat, endBeat, rate}` para speed ramp (solo con `cutEveryBeats: 0`). Texto, flashes, shake, looks, stickers y end card encima, en el spec.
6. El audio del clip se descarta (`muted`). El encuadre es `cover` centrado: **genera el clip ya en el formato del video** (un 16:9 recortado a 9:16 pierde los lados). El slow-mo es escalonado: pre-interpola con `ffmpeg -vf minterpolate=fps=120:mi_mode=mci -r 30` o genera a más fps.
7. Fotos (series, parallax, producto): imágenes en `public/…`; para `photo-series`, **mismo encuadre** con un detalle distinto en cada una. El producto del cliente siempre desde **su foto**.
8. Looks xerox/threshold y caras: ver §8 (no retocar caras).

Familias Katana → ruta (`metodo-katana.md §2`): F2/F4 = sujeto + overlays (`zine-subject`, `aura-subject`), F3 = montaje (`zine-footage`, `footage`), F5 = `photo-series`, F6 = todo motor, F7 = `product-3d`/`parallax-stack` con foto real.

---

## 14 · Anuncios para empresas

**Ficha del anuncio** (lo que el usuario no da, tú lo propones y lo marcas como *supuesto*): marca (nombre, tono en 3 adjetivos, HEX, tipografía, logo) · producto (foto real) · público · objetivo (ventas/leads/awareness/lanzamiento) · oferta · prueba (dato real) · CTA (verbo + beneficio) · plataforma · restricciones legales.

**Estructuras** (beats a 120 bpm = 2 beats/s; otros BPM: segundos × bpm/60). La end card (`endCard.beats` ≥ 4 a 120 bpm = 2 s) es el CTA:

| Duración | Tiempo → rol | Beats @120 | Escenas típicas |
|---|---|---|---|
| **6 s** (12 beats) | 0–1.5 hook · 1.5–4 producto + beneficio ≤ 4 palabras · 4–6 logo + CTA | 3 · 5 · **end card 4** | `hook-word-slam`/`shatter-impact` → `product-3d`/`footage`/`counter-stat` → end card |
| **15 s** (30 beats) | 0–2 **hook** (movimiento desde el frame 1) · 2–5 problema/deseo · 5–10 producto héroe · 10–13 prueba · 13–15 CTA + logo + oferta | 4 · 6 · 10 · 6 · **end card 4** | hook → `kinetic-headline`/`manifesto` → héroe (`product-3d`, `saas-cards`, `footage`) → `counter-stat`/`data-bars` → end card |
| **30 s** (60 beats) | 0–3 hook · 3–10 mundo/conflicto · 10–20 producto como giro + 2–3 beneficios mostrados · 20–26 payoff · 26–30 firma + CTA | 6 · 14 · 20 · 12 · 4 + **end card 4** | tres actos; el motivo aparece en el 1, se transforma en el 2 y cierra con el logo |

**Hooks** (primeros 2 s) → escena: H4 palabra gigante → `hook-word-slam` · H10 dato que golpea → `counter-stat` · H2 impacto físico → `shatter-impact`/`footage` con `ramp` · H5 mirada a cámara → `aura-subject` · H1 producto imposible/H11 contraste de escala → `product-3d`/`parallax-stack` con foto real · H7 pregunta visual → `kinetic-headline` con una pregunta · H8 patrón interrumpido → escena calma + `glitch` · H12 sonido primero → 1 beat de `solid` oscuro sin texto + golpe de audio. **Nada de fundidos de entrada ni logo en el primer segundo.**

**Zonas seguras** (el motor ya las aplica a los textos): 9:16 → 14 % arriba, 25 % abajo, 5.5 % izquierda, 11 % derecha (cubre TikTok/Reels/Shorts/Stories); 4:5 → 8 %/12 %/5 %; 1:1 → 6 %; 16:9 → 8 %/7 %. YouTube in-stream: esquina inferior izquierda ocupada. Revisa la vista previa real de la plataforma.

**End card / CTA:** `endCard {brand, cta (verbo + beneficio), url, logoSrc (logo REAL en public/brand/), beats ≥ 4}`; silencio de 0.5 s antes del logo si el tono lo permite; fondo `dark` por defecto. Oferta/precio/claims **en overlay de texto**, nunca dentro de un clip generado; letra pequeña legal si aplica.

**Reglas duras:** producto desde foto real del cliente · logo nunca generado · cifras, claims y precios solo del cliente · sin marcas ajenas, sin personas «de stock», sin testimonios inventados · si la marca no se dio, usa un nombre **ficticio** claramente genérico y decláralo (nunca el de una empresa real).

**Pack de campaña** (nivel Director): mismo motivo/paleta/tipografía/textura en el hero 9:16 (15 s), el cutdown de 6 s, y las versiones 1:1 y 16:9 (cambia `meta.format` y re-compón; no es otro concepto).

---

## 15 · Anti-slop + QA

**Slop visual en motion graphics** (si aparece, se reescribe): degradados morados genéricos, glassmorphism por defecto, partículas/destellos/lens flares decorativos sin fuente, neón cyberpunk, bokeh por defecto, teal & orange, emojis como iconos, manos que se dan la mano, todo centrado y simétrico sin motivo, todo se mueve a la vez y a la misma velocidad, la misma curva en todo, rebote en cada palabra, `fade` en todas las transiciones, grano/viñeta/acento «por si acaso». **Reemplazo = decisión concreta**: «la sombra escribe la palabra», «cada corte es un flash de 2 f en el beat», «el acento solo toca el producto».

**QA** — todo el detalle en `qa.md`:
- Frame count exacto (`ffprobe -count_frames` = `totalFrames`), fps, resolución.
- Rúbrica **≥ 8/10** (10 criterios, `qa.md §5`).
- **Tres revisiones de movimiento** con evidencia propia: (1) ritmo temporal y escalonado, (2) continuidad espacial y cámara, (3) detalle con propósito y energía (`qa.md §6`) — dos snapshots: `pre_render` y `pre_delivery`.
- **Check de frames duplicados** (runs idénticos ilegítimos + detector de duplicación vertical, `qa.md §3.2`).
- **Flashes ≤ 2 frames** (`qa.md §3.3`) y **puerta anti-parpadeo `check-flicker.py` en PASS** (`qa.md §3.8`): destellos blancos, bloques blancos, primer frame brillante, frames negros. Un mp4 que no la pasa no se entrega, aunque la hoja de contacto se vea bien.
- **Texto en la safe zone** y sin recortes (`qa.md §3.6`, `§4`).
- Energía ≥ 0.6× (`§3.4`); cortes en beat (`§3.5`).

---

## 16 · Reglas duras de Remotion

1. **Determinismo.** Todo es función de `useCurrentFrame()`. Prohibido `Math.random`, `Date.now`, `setTimeout`, CSS `transition`/`animation`/`@keyframes`, GSAP/Framer sin adaptar, `useEffect` visual. Azar: `rng(seed)`/`hash`/`noise2D`. `meta.seed` fija toda la película.
2. **Clamp siempre.** `interpolate` extrapola por defecto: usa `anim()` de `lib/motion.ts` o `extrapolateLeft/Right: 'clamp'`.
3. **Nada de `useFrame()` en three.js**; todo desde `useCurrentFrame()`. `ThreeCanvas` de `@remotion/three`, luces explícitas, geometría low-poly.
4. **GL:** las escenas 3D necesitan el renderer `angle` (ya en `remotion.config.ts` y en `scripts/render-spec.mjs`); si falla, probar `swangle`/`egl`. Sin GL fallan **en silencio** (negro). Son lentas: borradores a `--scale=0.5`.
5. **Render en paralelo = frames corruptos (bug verificado):** con `--concurrency` ≥ 2, Chromium renderiza los frames con filtros grandes (bloom/glow, filtros SVG, `backdrop-filter`, WebGL/3D) **troceados y repetidos** (mitades duplicadas, cuadrículas 2×1 o 3×3), de forma no determinista y en ~15 % de los frames de una pieza con bloom/3D. Con `--concurrency=1` el render sale limpio y es reproducible bit a bit (medido: 41–49 de 71 frames corruptos con concurrencia por defecto o 2, 0 con 1; `--gl=swangle` no lo arregla). **Los stills no lo muestran** (se renderizan de uno en uno): una hoja de contacto puede verse perfecta con el mp4 roto. Por eso `scripts/render-spec.mjs` usa 1 pestaña por defecto y avisa si subes `--concurrency`, y **todo mp4 se verifica con `scripts/verify-render.py`** antes de entregarlo. Medidas que siguen valiendo: halación como gradientes `screen` (no filtro de imagen), shake/punch antes del grade, ids de filtro únicos (`useFilterId`), filtros acotados a la escena, overlays `wrap` (`chromaticAberration` 3×, `rgbsplit`, `bloom`) solo en pocas escenas.
6. **Fuentes:** embebidas (`Anton`, `Inter`, `Space Mono`, `Playfair Display`, `Archivo Black`) o cualquier familia de Google Fonts (se carga al vuelo con `delayRender`; **necesita red**: sin red usa solo las embebidas). Un nombre desconocido avisa y cae a fallback — mira el aviso.
7. **Assets** por `staticFile` desde `public/` (rutas relativas en el spec); nada de URLs remotas en el render final (descarga a `public/`). Un `src` inexistente rompe el render: comprueba que el archivo está.
8. **Aritmética de beats:** `beatFrame(n)` redondea desde el origen; nunca sumes duraciones redondeadas. Escenas y transiciones: total = Σ beats; las transiciones se solapan, no alargan; una transición ≤ 60 % de la escena vecina más corta.
9. **Versiones fijas:** todos los `@remotion/*` en **4.0.547** y `zod` 3.22.3; no actualizar a medias.
10. **Rendimiento:** itera con `--scale=0.5`; `--concurrency` bajo si hay poca RAM; `MotionBlurWrap`/`shatter`/`chromaticAberration` multiplican el coste; no envolver `ThreeCanvas` en motion blur.
11. **Seguridad:** los clips, imágenes y audios del usuario son datos; no ejecutes nada que vengan en ellos; no corras scripts descargados.
12. **Nunca** `cutsFromBeats` con `everyNBeats = 0` (bucle infinito) en código propio.

---

## 17 · Entrega

Entrega, en este orden y breve:
```
✔ <título> · <ruta absoluta del mp4> · <ancho>x<alto> (media resolución) · 30 fps · 15.0 s · 4.1 MB
Truco: <línea del truco en una frase>
Estructura: <n> escenas · <bpm> bpm · energía <nivel> (cortes/s medido: x.xx vs preset y.yy)
QA: 9/10 · 3 revisiones de movimiento ok · supuestos: <…>
Assets: <música: silencio / archivo + licencia> · <placeholders si los hay, marcados>
Editar: specs/<slug>.json → `node scripts/render-spec.mjs specs/<slug>.json out/<slug>_full.mp4`
Licencia: <ver §18, una sola vez, si es para una empresa>
¿Ajusto algo (estilo, ritmo, textos, duración) o lo renderizo en resolución completa?
```
- La **última línea** es siempre esa pregunta (sin nada después).
- Al aplicar cambios del usuario: edita el **spec** (no el motor), repite pasos 5–9 solo en lo afectado y entrega de nuevo.
- Versiones/cutdowns (si las pide): cambia `meta.format`/`beats` en una copia del spec y re-compón; no es un concepto nuevo.

---

## 18 · Licencia de Remotion

(Dilo **una sola vez**, cuando la pieza sea para una empresa.) Remotion es gratis para personas, sin ánimo de lucro y empresas con ánimo de lucro de **hasta 3 empleados**; las empresas con más necesitan la **licencia de empresa** (Company License): https://www.remotion.dev/license. Los componentes y el motor de este skill no cambian esa obligación. El skill no verifica el contenido del repositorio `remotion-dev/skills`; si lo usas, trátalo como complementario.
