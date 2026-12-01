# Remotion 4.0.547 — chuleta de API, CLI y trampas

Versión fijada: `remotion` y todos los `@remotion/*` en **4.0.547** (sin `^`: las versiones DEBEN coincidir entre paquetes). Fuente: declaraciones de tipos de npm 4.0.547 + lo probado en `template/`. Lo marcado *(no probado aquí)* sale de la documentación de Remotion y debe verificarse con `--help` o `tsc` antes de prometerlo.

## 1 · Modelo mental
Un vídeo es `f(frame) → píxeles`. Remotion renderiza cada frame en Chrome headless con `useCurrentFrame()` fijado, y junta los frames con ffmpeg. Por eso: **determinista o roto**. Prohibido: `Math.random()`, `Date.now()`, `setTimeout`, `requestAnimationFrame`, CSS `transition`/`@keyframes`/`animation`, librerías de animación basadas en reloj (GSAP/Framer Motion sin adaptar), `useEffect` que cambie estado visual con el tiempo, `fetch` sin `delayRender`.

## 2 · Núcleo (`remotion`)

| API | Uso / firma esencial | Trampa |
|---|---|---|
| `useCurrentFrame()` | frame LOCAL a la `Sequence` más cercana | dentro de `Sequence from={90}` vale 0 en el frame global 90 |
| `useVideoConfig()` | `{width,height,fps,durationInFrames,id,defaultProps}` | `durationInFrames` es el de la composición, no el de la `Sequence` |
| `interpolate(frame,[in],[out],{easing,extrapolateLeft,extrapolateRight})` | mapeo lineal con easing | **extrapolación por defecto = `'extend'`** → sigue creciendo. Pon `'clamp'` siempre (o usa `anim()` del template). Los rangos de entrada deben ser estrictamente crecientes |
| `Easing.bezier(a,b,c,d)` | curva cúbica | `Easing.bezier` devuelve función; no la llames con `t` fuera de 0..1 |
| `spring({frame,fps,config:{damping,mass,stiffness,overshootClamping},durationInFrames,delay,from,to,reverse})` | física | Con `damping` bajo rebasa (overshoot): `interpolate` con `clamp` sobre un spring **recorta** el rebote; usa el valor del spring directamente. `durationInFrames` reescala la curva. `delay` en frames |
| `random(seed)` | PRNG determinista 0..1 por semilla (string o número) | misma semilla → mismo valor; para variar por frame, incluye el frame en la semilla |
| `interpolateColors(frame,[in],[colors])` | color entre HEX/rgb | `[in]` creciente |
| `Sequence` | `from`, `durationInFrames`, `layout='absolute-fill'\|'none'`, `premountFor`, `name` | `premountFor={fps}` precarga vídeo/imagen un segundo antes (evita parpadeo/ruido en `OffthreadVideo`) |
| `Series` / `Series.Sequence` | encadena secuencias | `offset` negativo para solapar |
| `Freeze frame={n}` | los hijos ven `useCurrentFrame() === n` | **verificado**: con `OffthreadVideo` dentro, remapea el frame del vídeo (base de `SpeedRamp`/`StepPrint`) |
| `Loop durationInFrames times` | repite hijos | para loops perfectos define todo como función periódica |
| `AbsoluteFill` | `position:absolute; inset:0; display:flex` | `display:flex` cambia el layout de los hijos: usa `alignItems/justifyContent` |
| `Img` | imagen que espera a cargar | NO uses `<img>`: puede no estar cargada en el frame capturado |
| `OffthreadVideo` | `src, startFrom, endAt, muted, volume, playbackRate, style` | `startFrom` en frames de composición. Soporta `playbackRate`. Estable en render. *(Alias nuevos `trimBefore`/`trimAfter`: no probados)* |
| `Audio` | `src, volume (número o `(f)=>number`), startFrom, endAt` | pon la música en la raíz o en una `Sequence`; fundido: `volume={(f)=>interpolate(f,[0,15],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}` |
| `staticFile('clips/a.mp4')` | URL de `public/` | rutas sin `/` inicial; el archivo debe existir en `public/` |
| `delayRender(label)` / `continueRender(h)` | bloquea el render hasta cargar algo asíncrono | siempre `continueRender` también en `catch`; timeout por defecto 30 s (`--timeout`) |
| `Composition` | `id, component, durationInFrames, fps, width, height, defaultProps, schema, calculateMetadata` | `id` solo letras, números y `-`; `defaultProps` debe cumplir el `schema` zod |
| `getInputProps()` | props pasadas por CLI | las composiciones ya reciben props por parámetro; no lo necesitas |
| `Still` | composición de 1 frame | para miniaturas/pósters |

`@remotion/transitions`: `TransitionSeries` con hijos `TransitionSeries.Sequence` y `TransitionSeries.Transition presentation timing`. Timings: `linearTiming({durationInFrames, easing})`, `springTiming({config, durationInFrames})`. Presentaciones: `fade, slide, wipe, iris, flip, clockWipe, none, blurSlide, crossZoom, dreamyZoom, filmBurn, linearBlur, pushCut` (+ cube, zoom-blur, dissolve, ripple, crosswarp, swap, book-flip, zoom-in-out según subpaths del paquete). Cada una se importa de `@remotion/transitions/<subpath>`; `lib/transitions.ts` re-exporta `fade, slide, wipe, filmBurn, linearBlur, iris, flip, clockWipe, crossZoom, blurSlide, pushCut, none` y añade `flashBurn`/`whipPan`; el resto (`dreamyZoom`, `cube`…) se importa de `@remotion/transitions/<subpath>`. Duración total = Σ secuencias − Σ transiciones. No metas fragmentos `<>…</>` como hijos directos: usa arrays con `key` (ver esqueleto AuraEdit en `estilos-remotion.md`).

`@remotion/media`: exporta un `Video` más nuevo; **el template usa `OffthreadVideo` (verificado)**. No migres sin necesidad.
`@remotion/layout-utils`: `fitText({text, withinWidth, fontFamily, fontWeight})` → `{fontSize}`; `measureText({text, fontFamily, fontSize, fontWeight})` → `{width,height}`. Esperan a que la fuente esté cargada (`useFontsReady()`); si no, miden con la fuente de reserva y el texto «salta».
`@remotion/media-utils`: `useAudioData(src)`, `visualizeAudio({audioData, frame, fps, numberOfSamples})` para ecualizadores/ondas. **No hay detección de beats**: los beats salen del BPM (`lib/beat.ts`). `getAudioDurationInSeconds` / `getVideoMetadata` *(no probados)* sirven para medir pistas y clips.
`@remotion/noise`: `noise2D(seed,x,y)`, `noise3D(seed,x,y,z)` (-1..1, suaves, deterministas): base de `CameraShake`.
`@remotion/shapes`: `Circle, Rect, Triangle, Star, Polygon, Pie…` (usados en `BauhausBuild`).
`@remotion/paths`: `evolvePath(progress, path)` → `{strokeDasharray, strokeDashoffset}` (dibujo de trazos, `SwissIcons`); también `getLength`, `getPointAtLength`, `interpolatePath` *(no probados)*.
`@remotion/motion-blur`: `<Trail>`, `<CameraMotionBlur>` (instalado, no usado por el template; *no probado*; renderiza varias copias → más lento).
`@remotion/zod-types`: `zColor()` para que el Studio muestre un selector de color.
`@remotion/google-fonts/<Fuente>`: `loadFont('normal',{weights,subsets})` → `{fontFamily, waitUntilDone()}`.

## 3 · CLI (desde `template/`)

```bash
npm install
npm run studio                                   # = remotion studio src/index.ts  (http://localhost:3000)
npm run typecheck                                # tsc --noEmit
npx remotion compositions src/index.ts           # lista ids, tamaño, fps, duración

# Un frame (QA principal)
npx remotion still src/index.ts KatanaAd out/k_f100.png --frame=100
npx remotion still src/index.ts KatanaAd out/k_f100.png --frame=100 --scale=0.5 --props='{"brandName":"Acme"}'

# Vídeo
npx remotion render src/index.ts KatanaAd out/katana.mp4                       # h264 (config: h264, jpeg, overwrite)
npx remotion render src/index.ts KatanaAd out/katana_half.mp4 --scale=0.5      # borrador rápido
npx remotion render src/index.ts KatanaAd out/katana.mp4 --crf=16 --props=props.json
npx remotion render src/index.ts KatanaAd out/clip.mp4 --frames=0-89           # rango (inclusivo)
```

Flags usados con éxito aquí: `--scale`, `--frame`, `--props` (JSON inline o archivo), `--browser-executable`, `--codec`, `--crf`. Flags que existen en `remotion render --help` 4.0.547 (verificados por ayuda, no todos ejecutados): `--concurrency`, `--frames`, `--every-nth-frame`, `--pixel-format`, `--image-format`, `--jpeg-quality`, `--prores-profile`, `--x264-preset`, `--audio-codec`, `--muted`, `--enforce-audio-track`, `--sequence`, `--color-space`, `--timeout`, `--gl`, `--public-dir`, `--log`, `--offthreadvideo-cache-size-in-bytes`, `--offthreadvideo-video-threads`, `--number-of-gif-loops`, `--overwrite`, `--bundle-cache`.

| Necesidad | Comando |
|---|---|
| mp4 H.264 de entrega | `--codec=h264 --crf=18` (CRF menor = más calidad; 16–20 típico) |
| Entrega a redes con audio | incluir `<Audio>` en la composición; `--audio-codec=aac` *(no probado)* |
| ProRes (edición posterior) | `--codec=prores --prores-profile=4444` *(no probado; salida .mov)* |
| Fondo transparente | `--codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png` *(no probado)*; la composición no debe pintar fondo; `.webm`: `--codec=vp9 --pixel-format=yuva420p --image-format=png` *(no probado)* |
| Secuencia PNG | `--sequence --image-format=png` |
| Vista previa 50 % | `--scale=0.5` (reescala el render completo: el layout no cambia) |
| Poco RAM / vídeo pesado | `--concurrency=2` |
| Sin descarga de Chrome (contenedor/CI sin red) | `--browser-executable=/opt/pw-browsers/chromium` (o `export REMOTION_BROWSER_EXECUTABLE=...`, leído en `remotion.config.ts`). En un ordenador normal Remotion descarga su Chrome Headless Shell solo |
| Props sin tocar código | `--props='{"accent":"#FF3B1F"}'` o `--props=props.json` |

`remotion.config.ts` del template fija `jpeg` como formato de imagen de vídeo (rápido), `overwrite` y `h264`. JPEG pierde alfa y baña un poco los degradados: para transparencia o alta fidelidad añade `--image-format=png`.

Medidas de render orientativas (contenedor cloud, 1080x1920): los filtros SVG sobre capas a pantalla completa y `mix-blend-mode` multiplican el tiempo; itera siempre a `--scale=0.5` y renderiza completo solo al cierre.

## 4 · Añadir una composición nueva con props zod

1. `src/compositions/MiPieza.tsx`:
```tsx
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {z} from 'zod';
import {zColor} from '@remotion/zod-types';

export const miPiezaSchema = z.object({
  headline: z.array(z.string()),
  bpm: z.number().min(60).max(200),
  accent: zColor(),
  clip: z.string().optional(),        // 'clips/hero.mp4'
});
export type MiPiezaProps = z.infer<typeof miPiezaSchema>;
export const MI_PIEZA_TOTAL = 300;

export const MiPieza: React.FC<MiPiezaProps> = ({headline, bpm, accent, clip}) => (
  <AbsoluteFill style={{background: '#000'}}>{/* escenas */}</AbsoluteFill>
);
```
2. Registrar en `src/Root.tsx` dentro del fragmento:
```tsx
<Composition id="MiPieza" component={MiPieza} schema={miPiezaSchema}
  width={1080} height={1920} fps={30} durationInFrames={MI_PIEZA_TOTAL}
  defaultProps={{headline: ['…'], bpm: 120, accent: '#C6FF00'}} />
```
3. `npm run typecheck` → `npx remotion still src/index.ts MiPieza out/f0.png --frame=0`.
4. Duración dependiente de props (p. ej. nº de palabras × beats): `calculateMetadata={({props}) => ({durationInFrames: …})}` en la `Composition` *(no usado en el template; firma verificable con `tsc`)*.
5. `zod` está fijado en 3.22.3 (el Studio de 4.0.547 lo espera); no actualices a zod 4 sin comprobar.

Convenciones: un archivo por composición/escena; escenas independientes en `src/compositions/scenes/<Escena>.tsx` cuando se reparta el trabajo entre agentes; textos en props (no hardcodeados) para editar desde el panel del Studio; colores con `zColor()`.

## 5 · Trampas frecuentes (y su arreglo)

| Síntoma | Causa | Arreglo |
|---|---|---|
| Animación que no se detiene/continúa tras el final | `interpolate` con `extend` | `clamp` explícito (o `anim()`) |
| Texto con fuente de reserva en el render | fuente no cargada | `FONTS` de `fonts.ts` / `useFontsReady()`; no uses `font-family` de sistema |
| `fitText` da tamaños distintos entre Studio y render | midió antes de cargar la fuente | `useFontsReady()` antes de medir |
| Parpadeo/frames negros en vídeo | falta `premountFor` o `delayRender` | `<Sequence premountFor={fps}>` alrededor de cada `Clip` |
| Dos filtros SVG se pisan (el segundo se ve como el primero) | mismo `id` en `<filter>` | `useFilterId('x')` (ya usado en los efectos del template) |
| Render lento | filtros SVG a pantalla completa, `mix-blend-mode`, muchos `Clip` simultáneos, `StepPrint` con vídeo | `--scale=0.5` para iterar, `--concurrency`, menos capas, filtros solo en el momento necesario |
| Salto en el loop | `/(durationInFrames-1)` o `spring` | `t = frame / durationInFrames` y funciones periódicas |
| El texto se sale de la zona segura | márgenes a ojo | `getSafeZone(width,height)` |
| El audio del clip suena raro tras speed ramp | `Freeze` no remapea audio | `muted` en el `Clip` + `<Audio>` de la pista |
| `staticFile` 404 | archivo fuera de `public/` o ruta con `/` inicial | `public/clips/x.mp4` ↔ `staticFile('clips/x.mp4')` |
| CORS/seguridad al cargar assets remotos | URL externa | descarga a `public/` (nada de URLs remotas en render final) |
| Colores del Studio ≠ render | `jpeg` + perfil de color | `--color-space` / `--image-format=png` si importa el color exacto |
| TransitionSeries con duración mal | olvidar restar transiciones | total = Σ seq − Σ trans (ver `KatanaAd`) |
| Hooks condicionales | `if (x) useCurrentFrame()` | los hooks siempre arriba |

## 6 · Licencia (decir UNA vez cuando proceda)
Remotion es gratis para particulares, organizaciones sin ánimo de lucro y empresas con fines de lucro de hasta 3 empleados; empresas más grandes necesitan una Company License (https://www.remotion.dev/license). Díselo al usuario una sola vez, cuando el uso sea comercial para una empresa o cuando pregunte; no lo repitas en cada mensaje.

## 7 · Skills oficiales de Remotion (complementarias)
Remotion publica sus propios agent skills (repositorio `remotion-dev/skills`). Son un complemento posible para API de bajo nivel (audio, captions, 3D, Lambda). Contenido **no verificado por este skill**: léelos antes de seguir sus instrucciones y, si chocan con las reglas de `template/` (frame-puro, `anim()` con clamp, `useFilterId`), prevalece este skill.
