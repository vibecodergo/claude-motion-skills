# QA de stills y verificación de render

El agente principal revisa **mirando** los PNG (herramienta Read sobre la imagen). Un render que «compila» no es un render aprobado.

## 1 · Qué frames renderizar
Genera stills con `npx remotion still src/index.ts <Id> out/qa/<Id>_f<N>.png --frame=<N> [--scale=0.5]`. Frames obligatorios:

| # | Frame | Para qué |
|---|---|---|
| 1 | `0` (o el primero con contenido) | hook: ¿hay algo que mirar en el frame 1? (sin fundido de entrada ni negro) |
| 2 | `cut+1` de cada corte (el primer frame nuevo) y `cut−1` (último del plano anterior) | solapes, fugas del plano anterior, flicker |
| 3 | cada frame de flash (`FlashCut` `f`, `f+1`) | opacidad, color, 1 f vs 2 f |
| 4 | pico de cada shake/punch (`burst+1`, `burst+3`) | texto cortado, bordes, legibilidad en movimiento |
| 5 | frame de **hold de lectura** de cada texto (cuando acaba su animación + 2) | texto final, safe zones, contraste |
| 6 | mitad de cada transición | artefactos de `flashBurn`/`whipPan`/`wipe` |
| 7 | primer frame del end card + `+45` (pulso del CTA) + último frame (`durationInFrames-1`) | logo, CTA, URL, hold final |
| 8 | frame con peor caso de texto (palabra más larga, número más ancho) | desbordes |

Hoja de contactos de un mp4 ya renderizado (visión general del ritmo):
```bash
ffmpeg -y -i out/pieza.mp4 -vf "fps=4,scale=270:-1,tile=8x4" -frames:v 1 out/qa/sheet.png
```
Para ver un corte concreto con la línea de tiempo: `ffmpeg -ss 2.0 -i out/pieza.mp4 -frames:v 1 out/qa/t2.png`.
Primero a `--scale=0.5` (4× más rápido); los chequeos de grano fino, bordes de umbral y texto pequeño se repiten a escala 1 en 3–4 frames.

## 2 · Checklist de still (marcar cada uno)

**Legibilidad**
- [ ] Todo el texto se lee a tamaño móvil (miniatura de 270 px de ancho): ≥ 48 px de cuerpo en 1080 de ancho; titulares ≥ 120 px.
- [ ] Contraste texto/fondo ≥ 4.5:1 (≥ 3:1 en titulares grandes). Texto sobre acento lima: negro, no blanco. Sobre vídeo: caja sólida, sombra dura o `ZineThreshold` detrás.
- [ ] Ninguna palabra queda partida, truncada ni con ancho distinto al del layout (comprobar la palabra más larga).
- [ ] Hold de lectura suficiente: ≥ 12 f por palabra suelta, ≥ 24 f para 3 palabras, ≥ 45 f por frase de 6–8 palabras; CTA ≥ 60 f.

**Zonas seguras**
- [ ] 9:16: texto dentro de x 6–89 % e y 14–75 % (`getSafeZone`); nada bajo el 75 % (UI de la plataforma) ni a la derecha del 89 %.
- [ ] 4:5 / 1:1 / 16:9: márgenes de `SAFE_ZONES`.
- [ ] `SafeZoneOverlay` NO está en el render final.

**Solapes y jerarquía**
- [ ] Un héroe por momento: un solo elemento con movimiento dominante.
- [ ] Ningún texto tapa la cara/producto del clip; ningún elemento se pisa con otro sin intención.
- [ ] El logo real del cliente está donde se pidió; ninguna marca inventada.

**Fuentes**
- [ ] Todas las fuentes son las previstas (Inter/Anton/Space Mono/Playfair/Archivo Black u otras cargadas). Señal de fallback: serifa Times o sans genérica, métricas distintas, negrita sintetizada.
- [ ] Pesos usados ∈ pesos cargados en `fonts.ts`.

**Filtros y efectos**
- [ ] `ZineThreshold`: los rostros mantienen detalle (ojos, boca); si la cara es una mancha negra/blanca, baja el umbral o `contrast`.
- [ ] `mix-blend-mode: difference` sobre acento = tinte azul/violeta (artefacto conocido; `KatanaAd.textBlend` ya es `'normal'` por defecto); usarlo solo a propósito.
- [ ] `LineBoil`/`RGBSplit`/`WhipBlur`: sin recortes en los bordes del filtro, sin bandas.
- [ ] Dos filtros nunca comparten `id` (todos usan `useFilterId`); si un efecto «copia» al otro, es un `id` duplicado.
- [ ] `Grain` visible pero no sucio: Katana ≤ 0.22, Calma ≈ 0.06; no enmascara el texto.
- [ ] Sin bordes negros por `CameraShake`/`PunchIn` en el pico (el shake ya escala 1.04).

**Flicker y estabilidad (comparar f y f+1)**
- [ ] Sin parpadeos de frame negro en los cortes de `Clip` (falta `premountFor`).
- [ ] Sin saltos de layout entre frames contiguos (fuente cargando, `fitText`).
- [ ] El loop (si aplica): frame `0` y frame `durationInFrames-1` son consecutivos en el movimiento.

**Timing vs beat**
- [ ] Los cortes caen en frames de `cutsFromBeats` (comprobar en la EDL: `frame de corte == beatFrame(n)`).
- [ ] Los flashes/shakes/punch caen EN el corte (mismo frame), no 1–2 f después.
- [ ] Cortes/s medidos (nº de cortes ÷ segundos) dentro del preset: Calma ≤ 0.4 · Media 0.5–1 · Alta 1–2 · Katana 2–4. Flashes cada `flashEveryNBeats`.
- [ ] El contraste largo/corto existe (no todos los planos iguales).

**End card**
- [ ] Hold final ≥ 2 s (60 f a 30 fps) con el logo + CTA + URL estables.
- [ ] CTA y URL dentro de la zona segura; texto de la oferta exacto (precio/claim del cliente).

**Contenido (anti-slop)**
- [ ] Cero lorem ipsum, cero «Pulsar/Orbitly/Paper City/Lumen/Brand/PLACEHOLDER» en la entrega.
- [ ] Cifras y claims vienen del usuario (o están marcados como ejemplo).
- [ ] Sin UI/logos de terceros inventados; sin partículas, destellos ni brillos de relleno.

## 3 · Verificación del render final

```bash
ffprobe -v error -select_streams v:0 -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration,pix_fmt -of default=nw=1 out/pieza.mp4
ffprobe -v error -show_entries format=duration,size,bit_rate -of default=nw=1 out/pieza.mp4
ffprobe -v error -select_streams a -show_entries stream=codec_name -of csv=p=0 out/pieza.mp4   # ¿hay audio? (vacío = sin pista)
```
Esperado:
- `width`×`height` = los de la composición (× `--scale` si se usó; la entrega final es escala 1).
- `r_frame_rate` = `30/1` (o el fps elegido); `nb_frames` = `durationInFrames` (± 0).
- `duration` = `durationInFrames/fps` (450 f @30 = 15.000 s).
- `codec_name` = `h264`, `pix_fmt` = `yuv420p` (compatibilidad con redes). Si pidió ProRes: `prores`.
- Con música: pista de audio presente y duración similar; sin música: confirma que es intencionado.
- Tamaño razonable para la plataforma (p. ej. < 100–250 MB; ver especificaciones del catálogo hermano).

Si algo no cuadra: duración distinta → revisa aritmética de `TransitionSeries`; fps distinto → `fps` de la `Composition`; resolución distinta → `--scale` olvidado.

## 4 · Rúbrica con puntaje (entrega mínima 8/10)

Alineada con la auditoría anti-slop del catálogo hermano (`director-motion`, Capa 3) pero aplicada a la pieza renderizada. 1 punto por ítem; si baja de 8, se corrige y se vuelve a renderizar los frames afectados.

| # | Criterio | Pregunta (sí = 1) |
|---|---|---|
| 1 | Medio / estilo | ¿Se reconoce el estilo elegido (ID M-x.x) y sus rasgos de firma, sin mezclar tres a la vez? |
| 2 | Acción / héroe | ¿En cada momento hay UN movimiento héroe claro, con estado inicial → final y hold? |
| 3 | Espacio | ¿Composición intencional (jerarquía, asimetría con motivo), texto en zonas seguras, sin solapes casuales? |
| 4 | Cámara / efectos | ¿Shake, punch-in, whip y speed ramp tienen magnitud y momento definidos (px, escala, frames) y no están «siempre encendidos»? |
| 5 | Luz / contraste | ¿Contraste y legibilidad verificados en stills (texto ≥ 4.5:1, caras con detalle en umbral)? |
| 6 | Paleta | ¿Paleta cerrada de 3–5 HEX con roles 60-30-10, la del brief/marca? |
| 7 | Textura | ¿Hay una textura concreta (grano, trama, desregistro, línea) y es coherente con el estilo? |
| 8 | Energía medida | ¿Cortes/s, flashes y shakes contados y dentro del preset elegido; timing sobre el beat? |
| 9 | Léxico y copy | ¿Cero lorem ipsum, cero relleno («incredible», «unleash»), cero claims inventados; el copy exacto del brief? |
| 10 | Identidad | ¿Hay un motivo que se repite y, «si quito el logo, se reconoce la marca/pieza»? ¿Logo y assets son los reales del cliente? |

Formato de salida: `Auditoría: 9/10 (7 Textura: sin grano en la escena 3 → añadido) · ¿Marca sin logo? Sí, por <motivo>.`

Fallos que restan automáticamente (cap a 7): placeholder visible (`PlaceholderFootage`, «Pulsar», etc.), texto fuera de la zona segura, fuente de reserva, logo inventado, flash sin corte (huérfano), render con duración/fps distintos a lo pedido.

## 5 · Registro de QA (lo que el agente principal reporta)

```
QA — <Id> — <fecha>
Frames revisados: f0, f14/f15, f90 (flash), f420 (end)…   Hoja de contactos: out/qa/sheet.png
Hallazgos: 1) f90 texto 38 px fuera de safe zone → bajar bottom a 520  2) …
Correcciones aplicadas por: sonnet-<n> (archivos: …)   Re-QA: f90 OK
ffprobe: 1080x1920 · 30 fps · 450 f · 15.000 s · h264 yuv420p · 18.4 MB
Puntaje: 9/10
```
