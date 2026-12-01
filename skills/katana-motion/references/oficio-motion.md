# Oficio de motion — números de un profesional y dónde viven en el motor

Todo lo de aquí está destilado del brief de investigación (sección A) y verificado contra el código de `engine/`. Los números son punto de partida: se afinan mirando stills. Cada fila dice **qué parámetro del motor lo controla**; si no hay parámetro, es una decisión de escena (props) o una escena propia (ver `componentes.md`).

## 1. Pipeline profesional → pipeline del motor

| Etapa profesional | Qué es | Equivalente en katana-motion |
|---|---|---|
| Brief / concepto | idea, público, mensaje | Lectura del prompt + **línea del truco** (`identity.trickLine`) |
| Style frames | contrato visual (color, tipo, textura) | `identity.palette`, `identity.fonts`, `identity.texture`, `identity.look`, `identity.motif` |
| Animatic | timing grueso | Beat grid (`music.bpm`) + `beats` de cada escena; stills a `--scale=0.5` |
| Sistema de motion (tokens) | curvas, duraciones, stagger | `identity.easing` + props de escena + `text[].anim` |
| Blocking | qué entra, cuándo | `scenes[]` en orden, `text[].at` en beats |
| Splining | afinar curvas | cambiar `easing`, `holdBeats`, `camera`, `transitionIn.durationFrames` |
| Composición / acabado | grade, halación, grano | `identity.texture` (orden fijo del motor) + `overlays` |
| Sonido | música, hits | `music` (licenciada) — flashes, shakes y punches salen del beat grid |

Regla: **el sistema de motion se decide una vez** (easing dominante, stagger, holds) y se aplica a toda la pieza. Una pieza con tres curvas distintas sin motivo es una pieza de aficionado.

## 2. Entradas, stagger y overshoot

| Concepto | Número | Parámetro del motor |
|---|---|---|
| Entrada héroe (título) | 12–24 f @30 fps (0.4–0.8 s) | `slide-up` = 14 f, `mask` = 16 f, `tracking` = 28 f (cierre de lujo), `pop` = 9 f |
| Entrada secundaria (sub, tag, icono) | 6–10 f | `fade` = 8 f; sub con `slide-up` 14 f arrancando 4–6 f después del headline |
| Stagger letras / palabras | 2–3 f (texto corto) | `word-stagger` = 3 f entre palabras, 10 f por palabra; `char:<preset>` y `kinetic` (si están registrados) permiten `stagger` propio |
| Stagger de lista / UI | 4–6 f (≈ 30–50 % de la duración del ítem) | `saas-cards` (5 f), `data-bars` (4 f), `icons` (`stagger = max(3, fpb/2)`) |
| Overshoot | 5–10 % | `identity.easing: "backOut"` ≈ **9.8 %** de rebase (bezier .34,1.56,.64,1); `slam` = escala 1.3→0.9→1.06→1 en los frames 0/2/4/6 |
| Asentamiento | 2–3 oscilaciones decrecientes | `slam` (3 pasos), sticker pop `[1.4,.9,1.05,1]` en 4 f |
| Cola larga (default pro) | expo-out | `identity.easing: "expoOut"` (bezier .16,1,.3,1: 75 % del recorrido en el primer 20 % del tiempo, 97 % al 50 %) |
| Movimiento de cambio de escena | quart in-out | `identity.easing: "quartInOut"` (bezier .76,0,.24,1) |
| Respiración / lujo | sine in-out | `identity.easing: "sineInOut"` |

`identity.easing` solo admite `expoOut | quartInOut | backOut | sineInOut`. Es la curva de **transiciones, cámara y animaciones de texto que reciben `ease`** (`slide-up`, `mask`, `tracking`, `word-stagger`). Escenas con curvas propias (BigWordSlam, CounterNumber…) usan las suyas (expo-out casi siempre).

## 3. Holds (lo que separa pro de amateur)

- Hold de lectura: **≥ 12 f por palabra**, ≥ 24 f para 3 palabras, CTA ≥ 60 f (2 s). En el motor: `text[].holdBeats` y `beats` de la escena.
- A 120 bpm, 1 beat = 15 f: una palabra por beat es el mínimo legible; a 150 bpm (12 f/beat) solo palabras de ≤ 8 letras.
- Todo termina quieto: la end card (`endCard.beats ≥ 4` a 120 bpm = 2 s) es el hold final obligatorio.
- Alternar: planos cortos con un plano largo (una escena de 6–8 beats entre escenas de 2–4) — el contraste crea ritmo.

## 4. Jerarquía

- **Un movimiento héroe por momento.** Primario → secundario (+2–6 f) → quieto.
- Tres niveles de texto como máximo por escena: `headline` (0.095·u), `sub` (0.04·u), `tag`/`cta` (0.026·u / 0.04·u), donde `u = min(ancho, alto)`.
- Contraste de escala ≥ 2:1 entre headline y sub; si no, no hay jerarquía.
- Un solo acento de color (`palette.accent`) por escena; `extra[]` solo para escenas gráficas (paper-cut, memphis, bauhaus).

## 5. Luz, óptica y acabado (números → `identity.texture`)

| Efecto | Número de oficio | Parámetro del motor |
|---|---|---|
| Aberración cromática | 2–6 px @1080p en reposo, pico 8–12 px en impactos, decae 4–8 f | `texture.chroma` (0–1): base = `chroma × 2.6 px × ancho/1080`; picos en eventos glitch: `+0.011·u·amount` decayendo en 4 f |
| Halación / glow | umbral alto, radio 20–40 px | `texture.halation` (0–1): gradientes `screen` cálidos (NO filtro de pantalla completa: ver bug de concurrencia en `SKILL.md §16`) |
| Grano | 3–8 % animado por frame | `texture.grain` (0–1): opacidad = `min(0.5, grain × 0.9)`; típico 0.08–0.22 |
| Viñeta | sutil, 25–45 % | `texture.vignette` (0–1): fuerza directa |
| Grade | contraste 1.04–1.14, saturación 0.9–1.15 | `texture.grade {contrast, saturate, brightness}` |
| Shake | ruido 3–6 Hz, amp 0.5–1.5 % del ancho, decae 10–20 f, **último** | `music.energy` ≥ `alta` (shakes en `timeline.energy`), o `camera` por escena |
| Motion blur | obturador 180°, 8–16 muestras | Transiciones `whipPan`/`linearBlur`; escenas propias con `MotionBlurWrap` (`componentes.md`) |
| Whip | 3–5 f, blur direccional 10–30 px | `transitionIn {type:"whipPan", durationFrames: 6–8}` |
| Flash frame | 1 f (máx. 2) blanco/invertido en el golpe | `energy` genera flashes de 2 f; `flashBurn` = ≤ 2 f a alpha pleno + cola de 2 f |
| Light sweep | banda diagonal aditiva 8–12 f | overlay/escena propia con `LightSweep` (`premium/`) |
| Loops | primer y último frame idénticos en posición **y velocidad** | funciones periódicas de `frame / durationInFrames` (escenas de loop propias) |

Orden de acabado del motor (fijo, no editable): **escenas → cámara de energía (shake/punch) → grade → halación → viñeta → grano → chroma → frames de flash**. «Shake antes de grade» es un tell de aficionado: aquí el shake sí va antes del filtro porque un filtro bajo una transformación en movimiento se tesela mal en Chrome (comentario en `finish.tsx`); el resultado visual es el correcto igualmente.

## 6. Tells de aficionado (y cómo evitarlos en el motor)

| Tell | Arreglo |
|---|---|
| Ease por defecto / lineal | `identity.easing` explícito; lineal solo en tecleo, scroll de datos y rotación continua |
| Todo se mueve a la vez | `text[].at` en beats distintos; stagger; un héroe por momento |
| Efectos sin propósito | cada `overlays`/`texture` responde a la línea del truco; si no, fuera |
| Sin jerarquía | roles `headline/sub/tag/cta` con tamaños distintos; `size` solo para ajustar ±30 % |
| Texto en zona de UI de plataforma | el motor ya coloca texto en la safe zone; escenas propias deben usar `SafeBox` |
| Shake antes de grade | el motor ya respeta el orden; no meter shake propio dentro de escenas con filtro |
| Cortes fuera de beat | `beats` múltiplos de 0.5, `bpm` limpio (`SKILL.md §6`), nunca `durationSec` suelto por escena |
| Grano/viñeta/acento por defecto en looks limpios | Katana: «No grain/vignette/accent by default on clean looks — only as an authored decision». `texture.grain` por defecto del schema es 0.1: **ponlo explícitamente** (0 si el look debe ser limpio) |
| Partículas/destellos decorativos | solo si la línea del truco lo pide; `particles-finale` como payoff, no relleno |

## 7. Sonido y sync

- Los beats son una lista de frames (`timeline.beatFrames`); flashes, shakes y stagger salen de ahí.
- Riser termina en el acento; whoosh con pico en el punto medio de la transición (el motor centra cada transición en el beat: el punto medio cae exacto en el beat); hit en el frame de impacto.
- `music.offsetSec` = posición (s) del primer downbeat dentro del archivo; el audio se recorta (`startFrom`) para que caiga en el frame 0. Fundido de salida automático de los últimos 15 frames.
- Solo música licenciada o aportada por el usuario. Nunca sintetizar música (`SKILL.md §12`).

## 8. Social

- Hook en los primeros 2–3 s; mensaje clave en los primeros 3 s; legible sin sonido (todo mensaje esencial es texto en pantalla).
- 9:16 (1080×1920): texto en ≈ 902×1171 centrado (safe zone del motor: arriba 14 %, abajo 25 %, izquierda 5.5 %, derecha 11 %). Lo que ve el usuario: libre ~220 px arriba, ~420–670 px abajo, ~120 px a la derecha.
