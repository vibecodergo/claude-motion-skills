# Método Katana — destilado y enrutado al motor

Fuente: textos de investigación del método Higgsfield Katana (análisis, compositing, enrutado, QA), reducidos a lo que cambia las decisiones en `engine/`. Katana original compone con un kit de canvas en Python; aquí **toda la capa de composición es React/Remotion determinista** y se maneja con un `FilmSpec` JSON.

## 1. La línea del truco (se escribe antes que nada)

Formato obligatorio, una por pieza:

> **«El truco de esta pieza es `<dispositivo>` sobre `<timing / estructura>`, para que `<efecto>`.»**

Se guarda en inglés en `identity.trickLine` (el schema exige ≥ 8 caracteres; el motor sugiere el formato «The trick is … so that …»). Ejemplos que funcionan:

- «The trick is one giant word per beat, then a one-colour xerox montage cut on every beat, so the drop feels like a drum hit.»
- «The trick is Swiss grid words sliding on a 12-column rhythm, one statement per two beats, so the brand reads as order in motion.»
- «The trick is a terminal command that becomes a dashboard on the downbeat so that deploying feels instant.»

Si no puedes escribirla, la pieza no tiene idea: no se escribe el spec. Cada overlay, textura, transición y escena debe poder justificarse con esa línea; lo que no, se quita.

## 2. Las familias y cómo se enrutan en este motor

Katana clasifica toda referencia en familias y decide la fuente de cada plano. Aquí **no hay generación de video dentro del motor**: el motor aporta texto, gráficos, looks, energía y sync. El footage (si lo hay) entra como archivo en `public/`.

| Familia Katana | Qué es | Ruta en katana-motion | Escenas / looks típicos |
|---|---|---|---|
| **F2** performer + overlays estilizados | 1–2 intérpretes con gestos genéricos; la identidad viene de stickers, doodles, contornos, graffiti/kinetic type, flashes, grade xerox/duotone, borde | footage del usuario/Higgsfield (modo S) + todo el estilo en código | `aura-subject`, `zine-subject`, `zine-footage`, `footage`; looks `xerox`/`duotone`/`negative`; overlays `grain`, `rgbsplit`; textos `graffiti`/`wordbeat` |
| **F3** montaje de eventos reales | B-roll deportivo, noticias, archivo; el montaje manda | clips reales con `cutEveryBeats` e `inPoints` elegidos mirando | `footage` (`ramp` para speed ramp), `zine-footage`, `photo-series`; transiciones `flashlight`, `whip`, `glitch` |
| **F4** remake con footage del usuario | el usuario aporta sus clips; se rehace la edición | igual que F3, con in-points sobre sus clips; sin inventar planos | `footage` + `text` + `overlays`; end card con su logo |
| **F5** serie fotográfica | cámara bloqueada, un detalle cambia cada 1–2 f | stills (imágenes en `public/`) + código | `photo-series`; `holdBeats` cortos; cámara quieta |
| **F6** motion graphics (todo código) | tipografía, números, UI, formas, partículas sobre fondos dibujados | **100 % motor** (la ruta natural de este skill) | `hook-word-slam`, `kinetic-headline`, `kinetic-swiss`, `counter-stat`, `data-bars`, `saas-cards`, `hud-stat`, `grid-intro`, `morph-logo`, `liquid-hero`, `particles-finale`… |
| **F7** producto / objeto héroe | un objeto es el protagonista | foto real del producto + 3D de placeholder sustituible por GLB + tipografía | `product-3d`, `cards-3d`, `text3d-title`, `parallax-stack` (foto recortada en capas) |

Regla de enrutado: **texto, logo, cifras, UI, flashes, shake, punch-in, umbral, end card y sync exacto → siempre código** (nunca se piden a un modelo de video). Personas, producto real en movimiento y locaciones → footage externo (Higgsfield modo S o clips del usuario). Un producto real se usa **desde su foto**, nunca inventado.

## 3. Energía medida (no adjetivada)

Tasas por segundo de los presets de `katana/energy.ts` (`ENERGY_PRESETS`). Son la referencia cuando no hay video de referencia:

| Nivel | cortes/s | flashes/s | shakes/s | punches/s | ladders/s | glitches/s | shake amp (px @1080) | punch amt |
|---|---|---|---|---|---|---|---|---|
| Calma | 0.4 | 0 | 0 | 0.2 | 0 | 0 | — | 0.03 |
| Media | 1 | 0.25 | 0.25 | 0.5 | 0.08 | 0.1 | [8, 6] | 0.05 |
| Alta | 2 | 0.6 | 0.7 | 1.2 | 0.2 | 0.3 | [14, 10] | 0.07 |
| Katana | 3.5 | 1.1 | 1.4 | 2 | 0.45 | 0.6 | [16, 12] | 0.09 |

**Regla 0.6×:** toda tasa que el nivel usa (> 0) debe estar en ≥ 0.6 × la del preset (`checkEnergy` en `katana/energy.ts`). Para Katana: cortes ≥ 2.1/s, flashes ≥ 0.66, shakes ≥ 0.84, punches ≥ 1.2, glitches ≥ 0.36. «Cortes» incluye los internos (palabra por beat, `cutEveryBeats`), no solo los límites de escena.

**Cut-on-onset ≥ 0.7:** al menos el 70 % de los cortes caen en un beat (o subdivisión) de la rejilla. En el motor es automático: todo `beats` se cuantiza a 0.5 y las transiciones se centran en el beat.

**Rejilla:** `t(b) = fase + b × periodo`; en el motor `beatFrame(n, bpm, fps) = round(n × fps·60/bpm)` — sin deriva acumulada.

El generador activo en el render es el de `katana/energy.ts` (`generateEnergyPlan`, registrado por `packs/katanaPack.tsx`; `timeline.ts → ENERGY_LEVELS` es solo el fallback local). Sus eventos incluyen **sub-cortes** que re-encuadran la escena (`reframe`) y ráfagas de stickers. Se **mide siempre sobre el spec real** (`qa.md §3`).

## 4. Cámara (rig)

Parámetros Katana (`katana/camera/KCamera.tsx`, `CameraSpec`; tiempos en frames locales del plano, `d` en segundos):

| Clave | Default | Notas |
|---|---|---|
| `zoom {z0, z1}` | 1 → 1.08 | ease out3 durante el plano |
| `push` | 0.1 / s | empuje lineal |
| `punch {amt, d, curve, hits[]}` | 0.07, 0.25 s, 2, [0] | punch-in que decae en cada golpe |
| `ladder {steps, beats[]}` | [1, 1.12, 1.24, 1.36] | zoom en escalera, un escalón por semicorchea/beat |
| `pan {dx,dy}` / `tilt` | fracción de W/H por s | deriva |
| `roll {v, rate}` | rad, rad/s | rotación |
| `handheld {amp, hz, rot, seed}` | 6 px, 0.7 Hz, 0.004 rad, 7 | ruido suave |
| `shake {amp, d, every, at|hits, seed}` | [16, 12] px, 0.25 s, cada 1 f | boil con decaimiento |
| `stutter {n, step, from}` | 3, 1 | bucle de n frames fuente |
| `trail {n, step, alpha}` | 3, 2, 0.35 | estela de frames anteriores |
| `overscan` | 1 | escala constante para ocultar bordes |

Orden de combinación: escala = frame.z × zoom × push × (1+punch) × ladder; rotación aditiva; offsets aditivos. En el `FilmSpec` la cámara por escena es `scenes[].camera` (`filmspec.md §Cámara`); el shake y el punch **globales** salen de `music.energy` (no hace falta repetirlos por escena).

## 5. Looks (grades de plano completo)

| Look (clave del motor) | Parámetros Katana |
|---|---|
| `xerox` | black .13, white .80, grit .42, hard .62, ink [10,10,10], paper [255,255,255]; con `x` clave de acento (hue 300–345°) |
| `duotone` | paper = acento, ink [8,12,4], grit .5, hard .9 |
| `negative` | xerox invertido |
| `threshold` | at .5, grit 0 |
| `levels` | black .06, white .94, hard .85 |
| `bw` | contrast 1.22, brightness 1.04 |
| `grade:<preset>` | `clean`, `kawaii` (brightness 1.08, contrast 1.02, saturate 1.12 + soft-light rosa .24), `cold-steel`, `sodium`, `bleach-bypass`, `sepia`, `vivid`, `noir` |

Los looks se aplican a escenas `lookable` (footage) o cuando `scenes[].look` está puesto. **Cuidado Katana:** un xerox/threshold por defecto aplasta caras en primeros planos medios: afinar `black/white` del look completo, nunca retocar la cara localmente.

## 6. Capas, transiciones, texto, stickers

**Capas (overlays):** outline r14 blur3 offset (16,6) · glow screen .14 blur5 · glint estrella r175 d.28 s · doodles densidad 0–3 → 0/5/10/16 marcas · strobe cada 2 · rgbsplit 6 px · leak .55 · invert · viñeta .35 (r0 .45, r1 .95) · grano .32 soft-light mono cell 2 · dust n14 · border 14 px.

**Transiciones (duraciones Katana):** flashlight in .14 s / out .07 s · glitch .1 s amt .35 · mosaic .08 s 56→4 px · magenta .2 s desde 40 px · blurIn .12 s máx 14 px · blurOut .5 s máx 22 px · white 2 f · flash .1 s · dip .15 s · inkWipe pincel (~.4 s) · whip .2 s · zoomThrough .2 s. En el spec se dan en **frames** (`transitionIn.durationFrames`): .1 s = 3 f, .2 s = 6 f, .5 s = 15 f a 30 fps.

**Texto:** anim `none|pop|slam|fade|grow|type`, pop .18 s, tamaño 96 px @1080, sombra glow|dark; **graffiti** = marcador cincel en mayúsculas, escala de slam [1.3, .9, 1.06, 1] + escritura trazo a trazo; **stickers** pop en 4 f con escala [1.4, .9, 1.05, 1], boil, sombra dura, máx. 25 % del área, nunca sobre caras ni texto; **wordbeat** = una palabra por beat.

## 7. Orden de acabado (finish)

`grade → halación → softness → viñeta → grano → fringe cromático (1–2 px)`. Y la regla de autoría: **sin grano, viñeta ni acento por defecto en looks limpios — solo como decisión de autor**. Guarda de Katana: flash + halación no se apilan (en `KFinish`, la halación se suprime 3 frames tras cada flash). En el motor el acabado vive en `identity.texture` (`engine/src/film/finish.tsx`).

## 8. QA de Katana: los 19 checks adaptados a este motor

| # | Check Katana | En katana-motion | Cómo |
|---|---|---|---|
| 1 | Frame count | exacto = `timeline.totalFrames` | `ffprobe -count_frames` |
| 2 | Timing de presentación | CFR a `meta.fps` | ffprobe `r_frame_rate` |
| 3 | Duración y final | hold final de la end card; sin truncado | duración = frames/fps |
| 4 | Formato y color | resolución del `format`; `yuv420p` | ffprobe |
| 5 | Audio | música licenciada presente y sincronizada, o silencio declarado | ffprobe; pico ≤ −1 dBTP si hay mezcla |
| 6 | Cobertura visual completa | contact sheets de **todo** el mp4 | `qa.md §2` |
| 7 | Historia / truco / motivo | cumple la línea del truco | revisión 1 y 3 |
| 8 | Identidad y reparto | N/A salvo footage con personas: no retocar caras | — |
| 9 | Texto, logos, marcas | sin pseudo-letras; texto exacto del spec; logo real | stills a tamaño nativo |
| 10 | Bordes de máscara | N/A (el motor no recorta personas) | — |
| 11 | Barras y bordes | sin barras accidentales (`bleed`, cámara con zoom < 1) | frames de borde |
| 12 | Cadencia / retiming | sin judder accidental; duplicados solo donde se diseñó (`on twos`) | `qa.md §3` |
| 13 | Colocación del texto | dentro de la safe zone, sin recortes ni fuente de respaldo | stills |
| 14 | Look y material | look coherente, sin efectos por defecto | stills |
| 15 | Reuso declarado de fuente | `inPoints` correctos; sin planos repetidos sin querer | tabla de in-points |
| 16 | Posiciones de corte | cada corte en un beat (`timeline.cuts ⊂ beatFrames`) | selfcheck / `qa.md §3` |
| 17 | Frames fuente usados una vez | un mismo tramo de clip no aparece dos veces | `inPoints` distintos |
| 18 | Lógica de generación | clips de Higgsfield con física/gesto coherente | ver contact sheet del clip |
| 19 | Energía vs referencia | ≥ 0.6× del preset del nivel (o del video de referencia) | `qa.md §3` |

BLOCK = no se entrega con ese fallo abierto (1–6, 9, 11, 15); FIX = se repara en ≤ 2 pasadas dirigidas (el resto). Nunca se marca como «arreglado» algo que no se volvió a mirar.

## 9. Las tres revisiones de movimiento

Se hacen **tres pasadas distintas**, cada una con su propia evidencia y su propia conclusión (repetir «se ve bien» tres veces no es revisión). Se registran en `out/qa/motion-reviews.md`, en dos momentos: **antes del render final** (sobre stills) y **antes de entregar** (sobre el mp4).

1. **Ritmo temporal y escalonado:** anticipación, acción, holds, acentos y orden de revelado contra la rejilla de beats y la música. ¿Cada palabra clave cae en su golpe? ¿Hay hold de lectura?
2. **Continuidad espacial y cámara:** encuadre, dirección en pantalla (las transiciones alternan `from-right`/`from-left` por índice: ¿tiene sentido?), escala entre cortes, qué ocupa el centro en el corte, oclusiones.
3. **Detalle con propósito y compatibilidad de energía:** textura, tipografía y motivo coherentes, sin repetición accidental; energía ≥ 0.6× del preset; cada efecto sirve a la línea del truco.

Una pasada puede concluir «se mantiene la decisión original». Tras cualquier cambio material de ritmo/cámara se rehacen las tres.

## 10. Lo que NO hace este motor (límites honestos)

- No genera video ni imágenes; no sintetiza música.
- No hay tracking de caras ni máscaras de persona (los overlays tipo contorno/sticker evitan zonas con `avoid` rectangles).
- Nada de marcas ajenas, logos inventados, métricas o testimonios inventados (regla dura de anuncios).
