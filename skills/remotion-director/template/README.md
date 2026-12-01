# Remotion Director — plantilla

Plantilla Remotion 4.0.547 (TypeScript, React 18) para vídeos de motion graphics: anuncios, tipografía cinética y ediciones de alta energía estilo Higgsfield Katana. Todo es determinista (sin `Math.random`, sin CSS transitions, sin `Date`): cada pixel sale de `useCurrentFrame()`.

> Licencia: Remotion es gratis para particulares y empresas con hasta 3 empleados; el resto de empresas necesita licencia de empresa (https://www.remotion.dev/license).

## Instalar
```bash
npm install
```
Las fuentes se cargan con `@remotion/google-fonts` (requiere red al renderizar la primera vez; luego caché).

## Studio
```bash
npm run studio
```

## Render
```bash
npx remotion render src/index.ts KatanaAd out/katana.mp4
npx remotion render src/index.ts KatanaAd out/katana_half.mp4 --scale=0.5
npx remotion still  src/index.ts StyleGallery out/gallery.png --frame=90
```
Si la descarga del navegador está bloqueada: `--browser-executable=/ruta/a/chromium` o `export REMOTION_BROWSER_EXECUTABLE=/ruta/a/chromium` (leído en `remotion.config.ts`).

Cambiar props sin tocar código: `--props='{"brandName":"Acme","accent":"#FF3B1F"}'` (o `--props=props.json`), o en el panel de props del Studio (esquemas zod).

## Usar clips de Higgsfield
1. Copia el mp4 a `public/clips/` (p. ej. `public/clips/hero.mp4`).
2. Úsalo: `<Clip src="clips/hero.mp4" speedRamp={{slowStart:30, slowEnd:60}} zine={{light:'#C6FF00'}} grain={0.2} />` (`src` pasa por `staticFile`). Sin `src`, `Clip` pinta un placeholder generado.
3. Para meterlo en `KatanaAd`, sustituye `<PlaceholderFootage/>` en `FootageScene` por `<Clip src=.../>`.
`Clip` usa `<OffthreadVideo>`. `SpeedRamp` y `StepPrint` funcionan sobre vídeo real: `<Freeze>` remapea `OffthreadVideo` frame a frame (probado con un clip de ffmpeg y timecode visible, en stills y render completo). El audio no se remapea (usa `muted`).

## Composiciones
`KatanaAd` (1080x1920, 15 s), `SwissKinetic` (1080x1080, 10 s), `SaaSLaunch` (1080x1920, 12 s), `PaperCutTitles` (1920x1080, 8 s), `StyleGallery` (1920x1080, catálogo).

## Librería
**lib**: `motion.ts` (easings `ease.*`, `anim`, `springs`, `decay`), `beat.ts` (`beatFrame`, `isOnBeat`, `beatProgress`, `cutsFromBeats`), `energy.ts` (Calma/Media/Alta/Katana), `transitions.ts` (fade/slide/wipe/filmBurn/linearBlur + `flashBurn`, `whipPan`).

**Efectos** (`src/styles/effects`): Grain, CameraShake, PunchIn, FlashCut, RGBSplit, LineBoil, ZineThreshold, Halftone, Vignette, StepPrint, SpeedRamp, WhipBlur.

**Tipografía** (`type`): SwissGridSlide, BigWordSlam, WordByWord, Typewriter, MaskReveal, TrackingClose, CounterNumber.

**Gráficos** (`graphic`): PaperCut, BauhausBuild, MemphisPop, RisoLayers, SwissIcons.

**UI** (`ui`): SaaSCards, DeviceFrame, DataBars, EndCard.

**Footage** (`footage`): Clip, PlaceholderFootage. **Safe zones**: `styles/safeZones.tsx` (`SafeZoneOverlay`, `getSafeZone`).

Cada componente tiene un JSDoc con qué es, referencia y props.

## Notas de API
- `useFilterId(prefix)` (`src/lib/useFilterId.ts`): id único por instancia para filtros SVG (`useId()` sin dos puntos). Lo usan Grain, RGBSplit, LineBoil, ZineThreshold, WhipBlur y `whipPan`; úsalo en efectos propios.
- `KatanaAd`: `tag` (texto de la etiqueta superior, def `'NEW DROP // OUT NOW'`), `clipSrc` (def `''` = placeholder; p. ej. `clips/hero.mp4` en `public/`), `textBlend` (`'normal' | 'difference'`, def `'normal'`).
- `Clip`: `objectPosition` (def `'center'`), `playbackRate` (def `1`, velocidad constante cuando no hay `speedRamp`).
- `CounterNumber`: `locale` (def `'en-US'`) y `easing`.
- `lib/transitions.ts` re-exporta: fade, slide, wipe, iris, flip, clockWipe, crossZoom, blurSlide, pushCut, none, filmBurn, linearBlur + customs `flashBurn`, `whipPan`.
- `SpeedRamp` aplica `Math.floor` al frame de origen: el slow-mo es escalonado (frames repetidos). Para cámara lenta suave, interpola la fuente antes (p. ej. `ffmpeg -i in.mp4 -vf "minterpolate=fps=120:mi_mode=mci" -r 30 ...` o genera el clip a más fps con Higgsfield).
