# Componentes del template (`template/`)

Documentado leyendo el código fuente (Remotion 4.0.547, React 18.3.1). Rutas relativas a `template/src/`. Todos los componentes son **puros de frame** (`useCurrentFrame()`), sin `Math.random`, sin CSS transitions. `frame` dentro de un `<Sequence>` es LOCAL a la secuencia; los props de tipo `frames: number[]` / `bursts` / `at` se expresan en el frame local del lugar donde está montado el componente.

Imports: cada carpeta tiene `index.ts` (`'../styles/effects'`, `'../styles/type'`, `'../styles/graphic'`, `'../styles/ui'`, `'../styles/footage'`). `safeZones.tsx` y `fonts.ts` se importan por archivo.

Filtros SVG: `Grain`, `RGBSplit`, `LineBoil`, `ZineThreshold`, `WhipBlur` y `whipPan` generan su `id` con `lib/useFilterId.ts` (`useId`, url-safe), por lo que se pueden montar varias instancias a la vez sin que un filtro pise a otro. Si creas un componente nuevo con `<filter>`, usa `useFilterId('prefijo')`.

Índice: [Lib](#lib) · [Efectos](#efectos) · [Tipografía](#tipografía) · [Gráficos](#gráficos) · [UI](#ui) · [Footage](#footage) · [Safe zones](#safe-zones) · [Fuentes](#fuentes) · [Composiciones](#composiciones-demo) · [Incoherencias](#incoherencias-conocidas-readme-vs-código)

---

## Lib

### `lib/motion.ts`
- `ease`: `easeOutExpo` (0.16,1,0.3,1), `easeInOutQuart` (0.76,0,0.24,1), `easeOutBack` (0.34,1.56,0.64,1), `easeInExpo` (0.7,0,0.84,0), `easeInOutSine` (0.37,0,0.63,1), `linear`. Tipos `EaseName`, `EaseFn`.
- `anim(frame, [from,to], [startFrame,endFrame], easing = ease.easeOutExpo)` → `interpolate` con **clamp en ambos extremos**. Úsalo siempre en lugar de `interpolate` crudo.
- `springs`: `snappy {damping 22, stiffness 220, mass 0.6}`, `soft {200, 90, 1}`, `bouncy {9, 160, 0.7}`. `springIn(frame, fps, preset='snappy', delay=0)` → `spring()` 0→1.
- `decay(frame, at, lengthFrames)` = 1 en `at` y `exp(-4·t/length)` después; 0 antes de `at`. `decayMulti(frame, ats[], lengthFrames)` = máximo entre disparos (ráfagas superpuestas). Es la base de `CameraShake` y `PunchIn`.
- `hexToRgb01('#C6FF00')` → `[r,g,b]` 0..1.

Cuándo cada curva: `easeOutExpo` entradas y slides (premium); `easeInOutQuart` cambios de escena/reglas que se dibujan; `easeOutBack` pops con rebote (juguetón; no en B2B serio); `easeInExpo` salidas; `easeInOutSine` respiración, empujes lentos, loops; `linear` solo rotación continua, scroll de datos y tecleo.

### `lib/beat.ts`
- `framesPerBeat(bpm, fps)` = `fps*60/bpm`.
- `beatFrame(n, bpm, fps)` = `Math.round(n*fpb)` (acepta `n` fraccionario: 0.5 = medio beat). Calcula SIEMPRE cada frame desde `n` (no sumando duraciones redondeadas) para que no haya deriva.
- `isOnBeat(frame, bpm, fps, tolerance=0)`, `beatIndex(frame,bpm,fps)`, `beatProgress(frame,bpm,fps)` (0..1 dentro del beat).
- `cutsFromBeats({bpm, fps, totalFrames, everyNBeats=1, offsetBeats=0})` → `number[]` de frames de corte, todos `< totalFrames`.

Frames por beat a 30 fps: 90→20 · 100→18 · 110→16.4 · 120→15 · 128→14.06 · 140→12.86 · 150→12 · 174→10.34. No hay detección de beats en Remotion: el BPM lo da el usuario (o se estima fuera con `librosa`/`aubio` si están instalados; declara la estimación como supuesto). El primer beat se asume en el frame 0; si la pista tiene intro, desplaza con `offsetBeats` o con `<Sequence from>` / `<Audio startFrom>`.

### `lib/energy.ts`
`ENERGY: Record<'Calma'|'Media'|'Alta'|'Katana', Energy>`; `Energy = {cutsPerSecond, flashEveryNBeats, shakeIntensityPx, punchInScale, grainOpacity}`.

| Preset | cutsPerSecond | flashEveryNBeats | shakeIntensityPx | punchInScale | grainOpacity |
|---|---|---|---|---|---|
| Calma | 0.4 | 0 (nunca) | 0 | 1.02 | 0.06 |
| Media | 1 | 8 | 4 | 1.05 | 0.10 |
| Alta | 2 | 4 | 10 | 1.09 | 0.16 |
| Katana | 3.5 | 2 | 18 | 1.14 | 0.22 |

Cómo usarlo: `const e = ENERGY[energy]`; cortes: `cutsFromBeats({..., everyNBeats})`; flashes: `flashEveryNBeats` (si es 0, **no llames** a `cutsFromBeats` con 0: entraría en bucle infinito → condiciona). Mapeo a los niveles del catálogo hermano: Calma 0.2–0.4 cortes/s · Media 0.5–1 · Alta 1–2 · Katana 2–4. `cutsPerSecond` es el objetivo: el agente debe CONTAR los cortes reales de la EDL y compararlos.

### `lib/transitions.ts`
Re-exporta de `@remotion/transitions`: `TransitionSeries`, `linearTiming`, `springTiming`, `fade`, `slide`, `wipe`, `filmBurn`, `linearBlur`, `iris`, `flip`, `clockWipe`, `crossZoom`, `blurSlide`, `pushCut`, `none`. Y define dos presentaciones propias:
- `flashBurn({color='#ffffff'})` — sobreexposición: el saliente sube `brightness` hasta ×4 y el entrante aparece a mitad (p ≥ 0.5) con flash de `color` que pica en p=0.5. Duración recomendada 6–8 f. Esconde un jump cut.
- `whipPan({direction='left'|'right'|'up'|'down', blur=90})` — slide con blur direccional (pico a p=0.5) y curva `8p⁴` (latigazo). Duración 8–12 f.

Otras presentaciones (`dreamyZoom`, `cube`, `zoom-blur`, `dissolve`, …) NO están re-exportadas: impórtalas de `@remotion/transitions/<nombre>` (subpaths verificados en el `exports` del paquete: `fade slide wipe cube flip clock-wipe book-flip zoom-blur dreamy-zoom film-burn linear-blur zoom-in-out none iris dissolve ripple crosswarp cross-zoom swap push-cut blur-slide`; p. ej. `import {iris} from '@remotion/transitions/iris'`).

Aritmética: duración total de un `TransitionSeries` = Σ duraciones de secuencias − Σ duraciones de transiciones; una transición no puede durar más que la más corta de sus dos secuencias adyacentes. `KatanaAd` compensa con `footage = KATANA_TOTAL + 2*T − slam − end`.

### `lib/useFilterId.ts`
`useFilterId(prefix) → string` (`prefix-<useId limpio>`), válido en `url(#...)`.

---

## Efectos

Todos en `styles/effects/`. Los que envuelven `children` ocupan `AbsoluteFill`.

### `Grain`  — grano de película
Ref: 16mm / overlays de grano de TikTok. SVG `feTurbulence` con `seed = floor(frame/everyNFrames) % 1000` (cambia cada frame → no es estático).
Props: `opacity=0.15`, `size=0.8` (baseFrequency; menor = grano más grueso), `blend='overlay'`, `everyNFrames=1`.
```tsx
<Grain opacity={ENERGY.Katana.grainOpacity} />   // al final del árbol, encima de todo
```
Uso: capa global de casi todo. Calma 0.06 · Media 0.10 · Alta 0.16 · Katana 0.22. `everyNFrames=2` para grano «a doses» (look dibujado/16mm). Va como hermano, no envuelve.

### `CameraShake` — sacudida con decaimiento
Ref: impactos de trailers/ads. `noise2D` (suave, no aleatorio) × amplitud decayente; siempre aplica `scale(1.04)` para esconder bordes.
Props: `bursts: number[]` (obligatorio), `intensity=12` (px), `decayFrames=10`, `speed=1.2` (frecuencia del ruido), `rotation=1.2` (° máx), `always=0` (temblor continuo mínimo en px), `children`.
```tsx
<CameraShake bursts={cuts} intensity={e.shakeIntensityPx} decayFrames={8}><Scene/></CameraShake>
```
Energía: Alta/Katana. En Media solo en 1–2 momentos. Con `intensity=0`, la rotación se anula. Colócalo POR FUERA de `Sequence`s si los `bursts` son frames globales.

### `PunchIn` — pop de escala
Ref: punch-in de editores de shorts. Escala `1 + (scale−1)·decayMulti`.
Props: `frames` (obligatorio), `scale=1.1`, `decayFrames=8`, `origin='50% 50%'`, `children`.
```tsx
<PunchIn frames={beats} scale={e.punchInScale} decayFrames={7} origin="50% 40%"><Clip .../></PunchIn>
```
Origen en el rostro/punto de interés, no en el centro por defecto, cuando importa.

### `FlashCut` — destello de 1–3 f
Ref: flash frames de montaje. Devuelve `null` fuera del flash (coste cero).
Props: `frames` (obligatorio), `duration=2`, `color='#ffffff'`, `peak=1` (opacidad máx; decae lineal).
```tsx
<FlashCut frames={flashes} duration={2} color="#ffffff" peak={0.85} />
```
Va como hermano encima del contenido.

### `RGBSplit` — aberración cromática
Ref: glitch cyberpunk / transiciones TikTok. Canales R y B desplazados ±offset (con jitter por frame determinista `random('rgb-'+frame)`).
Props: `frames` (obligatorio), `duration=4`, `offset=14` (px), `vertical=0` (px extra en Y), `children`.
```tsx
<RGBSplit frames={flashes} duration={6} offset={20} vertical={4}><Clip/></RGBSplit>
```
Fuera de los disparos renderiza los hijos sin filtro. Combínalo con `FlashCut` en el mismo frame.

### `LineBoil` — contorno que vibra
Ref: line boil de animación tradicional / A-ha «Take On Me» / Spider-Verse. `feTurbulence` + `feDisplacementMap`, semilla cambia cada `everyNFrames` (módulo 50).
Props: `scale=6` (px de desplazamiento), `frequency=0.02`, `everyNFrames=2`, `style`, `children`.
```tsx
<LineBoil scale={9} frequency={0.015}><svg width={w} height={h}>…strokes…</svg></LineBoil>
```
Úsalo sobre trazos/líneas dibujadas (SVG con `stroke`), no sobre vídeo completo (deforma la imagen). Frecuencia baja = ondas largas; alta = temblor fino.

### `ZineThreshold` — fotocopia
Ref: zine punk/xerox, estética Katana B/N + acento. Gris → umbral duro (`feComponentTransfer` lineal con `slope=contrast`) → duotono `dark`→`light`.
Props: `threshold=0.5`, `dark='#000000'`, `light='#ffffff'`, `contrast=40`, `children`.
```tsx
<ZineThreshold threshold={0.45} dark="#000000" light="#C6FF00"><Clip src="clips/a.mp4"/></ZineThreshold>
```
`threshold` bajo = más blanco (más luz); sube `contrast` para bordes más duros (40 = casi binario; 10–14 = B/N con medios tonos, estilo sigma). Variar `threshold` por corte (0.42 / 0.5 / 0.58) evita que todos los planos se vean iguales. Los filtros SVG sobre vídeo 1080x1920 son caros: valida con `--scale=0.5`.

### `Halftone` — trama de puntos
Ref: offset / pop art. Dos modos: overlay de puntos (sin children) o **máscara** (con children: solo se ven los puntos del contenido).
Props: `size=18` (celda px), `dot=5` (radio px), `color='#000'`, `angle=45`, `opacity=1`, `fade='none'|'down'|'up'|'radial'` (degradado que apaga la trama), `blend='normal'`, `children?`.
```tsx
<Halftone size={22} dot={8} fade="radial" opacity={0.8} />          // overlay
<Halftone size={16} dot={6}><Clip/></Halftone>                       // el clip solo existe donde hay puntos
```
Es estática (no se mueve); anímala con `angle` o un `transform` externo si hace falta.

### `Vignette`
Props: `strength=0.6`, `color='#000'`, `inner=45` (% de radio claro). Hermano encima del contenido. Tonos cálidos: `color="#1a0d00"`.

### `StepPrint` — step-printing
Ref: Wong Kar-wai (Chungking Express). Congela el hijo cada `hold` frames con `Freeze` y apila `trails` estelas semitransparentes de los frames retenidos anteriores.
Props: `hold=4`, `trails=2`, `trailOpacity=0.4` (la estela k tiene `trailOpacity/k`), `children`.
```tsx
<StepPrint hold={4} trails={2}><Clip src="clips/night.mp4"/></StepPrint>
```
Verificado con vídeo real: `Freeze` remapea `OffthreadVideo` por frame. Coste: `trails+1` copias del hijo (3 decodificaciones de vídeo por frame).

### `SpeedRamp` — remapeo de tiempo
Ref: speed ramp / velocity edit. Normal → `slowRate` → normal con `Freeze frame={floor(rampedTime)}`.
Props: `slowStart`, `slowEnd` (frames locales), `slowRate=0.3`, `rampFrames=6`, `children`. Exporta `rampedTime(frame, opts)` (frames de FUENTE consumidos) y el tipo `RampOpts`.
```tsx
<SpeedRamp slowStart={30} slowEnd={60} slowRate={0.3}><Clip src="clips/a.mp4"/></SpeedRamp>
```
Verificado sobre vídeo real. **El audio NO se remapea → usa `muted`** (por defecto `Clip` ya es `muted`) y pon la música aparte con `<Audio>`. Con `slowRate` bajo cada frame de fuente se repite varias veces (look escalonado); para cámara lenta fluida pre-interpola el clip (`ffmpeg -vf minterpolate=fps=60`). Para saber cuántos frames de fuente gasta el tramo: `rampedTime(durationFrames, opts)`.

### `WhipBlur` — emborronado direccional
Ref: whip pan dentro de un plano. Blur gaussiano en un eje + desplazamiento de 40 px, curva sinusoidal sobre `duration`.
Props: `at: number[]`, `duration=3`, `amount=80` (px de desenfoque máx), `direction='x'|'y'`, `children`.
```tsx
<WhipBlur at={[30, 60]} amount={60}><Scene/></WhipBlur>
```
Para pasar de una escena a otra usa `whipPan` (transición); `WhipBlur` es para un golpe dentro del mismo plano.

---

## Tipografía

Todas en `styles/type/`. Fuentes de `fonts.ts` (ver [Fuentes](#fuentes)).

### `SwissGridSlide`
Ref: Müller-Brockmann / Estilo Tipográfico Internacional. Rejilla de 12 columnas visible (líneas que aparecen) y palabras que deslizan con expo-out 20 f desde fuera del cuadro, una palabra por fila.
Props: `words` (obligatorio), `cols` (columna inicial por palabra 0..11; por defecto `[0,2,1,4,0,3]` cíclico), `color='#111'`, `fontSize=150`, `margin=70`, `rowGap=1.0` (multiplicador de interlínea), `stagger=2`, `showGrid=true`, `gridColor='rgba(17,17,17,0.12)'`, `from='left'|'right'`, `delay=0`.
```tsx
<SwissGridSlide words={['Less','noise,','more','signal.']} fontSize={215} margin={70} rowGap={0.98} gridColor={`${ink}1f`} />
```
Altura necesaria ≈ `margin + words.length*fontSize*rowGap`; comprueba que cabe. Fuente fija: Inter 900.

### `BigWordSlam`
Ref: lyric kinetic / ads Katana. Una palabra gigante en Anton por beat (`fitText` + `useFontsReady`), escala 1.3→1 en 4 f (`easeOutExpo`), inversión fondo/texto durante `invertFrames`.
Props: `words` (obligatorio), `bpm=120`, `beatsPerWord=1`, `colors=[[bg,fg],…]` (alterna; defecto negro/blanco · lima/negro · blanco/negro), `invertFrames=2`, `padding=40`, `maxFontSize=900`.
```tsx
<BigWordSlam words={['STOP','SCROLLING']} bpm={120} beatsPerWord={0.5} colors={[['#000','#fff'],['#C6FF00','#000']]} />
```
Es una ESCENA completa (pinta fondo). Tras la última palabra se queda en ella; dimensiona la `Sequence` a `beatFrame(words.length*beatsPerWord, bpm, fps)`. Palabras largas se reducen para caber (palabras de 12+ letras en 9:16 salen pequeñas).

### `WordByWord`
Ref: video-manifiestos (Apple «Think different», Nike). Ventana redondeada con 1–2 palabras por corte, pop `easeOutBack` 0.92→1 en 5 f.
Props: `words`, `wordsPerCut=1`, `framesPerCut=12`, `bg='#111'`, `windowBg='#F4F1EA'`, `fg='#111'`, `radius=64`, `windowInset=60`, `fontSize=170`. Pinta fondo.
Todas las palabras con el mismo color (no hay énfasis por palabra).

### `Typewriter`
Ref: terminal / pantallas de código. Space Mono, 1 carácter cada `charEvery` frames, cursor bloque parpadeante.
Props: `text` (obligatorio; admite `\n`), `charEvery=2`, `color='#fff'`, `fontSize=56`, `cursorColor` (def = color), `blinkEvery=8`, `delay=0`, `style`.
```tsx
<Typewriter text={'> npx remotion render'} color="#C6FF00" fontSize={72} delay={10} />
```
No pinta fondo. Duración del tecleo = `text.length*charEvery` frames.

### `MaskReveal`
Ref: títulos editoriales / lower thirds. Cada línea sube 105 %→0 dentro de una ventana con `overflow:hidden` (expo-out, `duration` 18 f); barra de acento opcional que barre antes.
Props: `lines` (obligatorio), `fontSize=120`, `color='#111'`, `accent` (barra), `stagger=4`, `duration=18`, `delay=0`, `weight=900`, `family=FONTS.sans`, `align='left'|'center'`, `style`.
```tsx
<MaskReveal lines={['Form follows','the grid.']} fontSize={130} color={ink} accent="#FF3B1F" />
```
Es un bloque inline (no `AbsoluteFill`): colócalo en un contenedor con posición. `whiteSpace: nowrap`: las líneas largas no hacen salto; parte el texto tú en `lines`.

### `TrackingClose`
Ref: cierre de moda/perfumería, créditos. Playfair 400 en mayúsculas; tracking `from`→`to` (em) con expo-out en `duration` y fade; subtítulo Inter con tracking 0.4em aparece después.
Props: `text` (obligatorio), `subtitle`, `color='#111'`, `fontSize=140`, `from=0.3`, `to=0.08`, `duration=30`, `delay=0`. Centrado en `AbsoluteFill` (no pinta fondo).

### `CounterNumber`
Ref: contadores de métricas. Cifras tabulares, `toLocaleString(locale)`.
Props: `from=0`, `to` (obligatorio), `start=0` (frame), `duration=45`, `decimals=0`, `prefix=''`, `suffix=''`, `fontSize=200`, `color='#111'`, `family=FONTS.sans`, `weight=900`, `easing=ease.easeOutExpo`, `locale='en-US'`, `style`.
```tsx
<CounterNumber to={98} suffix="%" fontSize={420} color={accent} duration={50} />
```
Formato por `locale` (def. `'en-US'`); para español usa `locale="es-ES"` (`1.234,5`).

---

## Gráficos

Todos en `styles/graphic/`.

### `PaperCut`
Ref: recortes de papel estilo Saul Bass (técnica; no recrea ningún título). Polígonos con bordes irregulares (jitter determinista por `random`), stop-motion a doses, sombra dura desplazada, entrada con rotación y `easeOutBack` (14 f).
Props: `shapes: PaperShape[]` (obligatorio), `jitter=5` (px), `on=2` (el jitter cambia cada n frames), `shadow=true`, `background`.
`PaperShape = {kind:'circle'|'rect'|'tri'|'blob', x, y (0..1 del lienzo), size (fracción del lado MENOR), color, delay=0, rotate=0, aspect=1.6 (solo rect)}`.
```tsx
<PaperCut shapes={[{kind:'circle',x:.34,y:.52,size:.78,color:'#E63B2E'},{kind:'rect',x:.62,y:.36,size:.5,color:'#111',delay:8,rotate:-12,aspect:.35}]} />
```
No pinta fondo salvo con `background`.

### `BauhausBuild`
Ref: póster Bauhaus / Kandinsky. Círculo + barra + triángulo (`@remotion/shapes`) + 2 líneas que se construyen en 10–56 f.
Props: `colors={circle, bar, tri, line}` (defecto `#E63B2E`, `#111`, `#F2B632`, `#111`), `delay=0`, `size` (px del lado; def. 80 % del lado menor). Composición fija centrada; sin fondo.

### `MemphisPop`
Ref: Memphis Group / Sottsass. Círculo, cuadrado rotando, triángulo, dos garabatos y una cuadrícula de 25 puntos, todos con `easeOutBack` y sombra dura.
Props: `palette=['#FF4FA3','#00C2FF','#FFD400','#7A3CFF']`, `delay=0`, `shadowColor='#111'`, `offset=14`. Geometría fija relativa a `min(w,h)/10`; sin fondo.

### `RisoLayers`
Ref: impresión riso. Dos capas con `mix-blend-mode: multiply` y desregistro aleatorio-determinista por frame (`random('rx-'+frame)`) sobre papel.
Props: `inkA='#FF48B0'`, `inkB='#0078BF'`, `paper='#F4F1EA'`, `misregistration=6`, `layerA`, `layerB` (ReactNode; heredan color con `currentColor`/`fill="currentColor"`), `text='RISO'` (solo si no pasas `layerB`). Pinta el fondo de papel.

### `SwissIcons`
Ref: iconografía suiza de trazo. Iconos dibujados con `evolvePath` (`@remotion/paths`), 24 f `easeInOutQuart`.
Props: `icons=['chart','arrow','check','bolt']` (disponibles: `chart|arrow|check|bolt|circle|grid`; exporta `ICON_PATHS`), `size=200`, `stroke='#111'`, `strokeWidth=1.6` (en unidades del viewBox 24), `stagger=6`, `delay=0`, `gap=60`. Centrado, wrap flex; sin fondo. Nombres desconocidos se dibujan vacíos (no error).

---

## UI

Todos en `styles/ui/`.

### `SaaSCards`
Ref: ads SaaS (Linear, Notion, Stripe). Pila vertical de tarjetas que entran con expo-out 22 f + stagger, inclinadas 3D (`perspective:1600`, `rotateY −tilt`, `rotateX tilt·0.6`), cursor SVG que cruza con `easeInOutQuart` hasta la tarjeta `clickCard`, `press` 0.85 durante 6 f, ripple de 18 f; la tarjeta clicada pasa a color `accent`.
Props: `cards: {title,value,sub?}[]` (obligatorio), `accent='#2EE6A6'`, `cardBg='#F3F1EC'`, `fg='#0B1E3F'`, `muted='#5b6b86'`, `tilt=10`, `stagger=5`, `clickAt=70`, `clickCard=1`, `width` (def. `min(78 % ancho, 760)`), `gap=36`, `delay=0`.
Altura de tarjeta fija 230 px: con 4+ tarjetas en 16:9 no caben (`totalH` > alto). Sin fondo.

### `DeviceFrame`
Ref: mockups de iPhone en ads de apps. Props: `width=520`, `bezel=16`, `color='#0a0a0c'`, `screenBg='#fff'`, `rotate=0`, `style`, `children`. Pantalla `(width−2·bezel) × (…·19.5/9)`, notch fijo (isla). Los children se recortan con `overflow:hidden`.
```tsx
<DeviceFrame width={500} rotate={-6}><Img src={staticFile('shots/app.png')} style={{width:'100%'}}/></DeviceFrame>
```
Capturas reales del cliente > UI inventada. Es un `div` posicionable (no `AbsoluteFill`).

### `DataBars`
Ref: gráficos de crecimiento en ads/pitch decks. Barras que suben con `easeOutBack` (28 f, stagger) y valor mostrado exacto (cuenta con expo-out, termina en el valor real), barra máxima resaltada.
Props: `data: {label,value}[]` (obligatorio), `max` (def. máx de valores), `color='#F3F1EC'`, `highlightColor='#2EE6A6'`, `fg='#F3F1EC'`, `width=860`, `height=640`, `stagger=4`, `delay=0`, `suffix=''`, `prefix=''`. Ocupa `width × (height+120)`; posiciónalo en un contenedor absoluto. Las etiquetas son redondeadas a entero (`Math.round`): sin decimales.

### `EndCard`
Ref: end cards de ads Meta/TikTok. Logo (slot `logo` o `brandName` en Anton + punto de acento) con `easeOutBack` 18 f, botón CTA (Archivo Black, pill) con expo-out y pulso ±3 % tras el frame 40, URL en mono. Respeta safe zones (`getSafeZone`).
Props: `brandName` y `cta` (obligatorios), `url`, `bg='#000'`, `fg='#fff'`, `accent='#C6FF00'`, `accentText='#000'`, `logo` (ReactNode), `delay=0`.
```tsx
<EndCard brandName="Pulsar" cta="Get it now" url="pulsar.example" accent={accent} logo={<Img src={staticFile('brand/logo.svg')} style={{height:160}}/>}/>
```
Con logo real del cliente úsalo SIEMPRE por `logo=`; el texto `brandName` es solo placeholder. Hold ≥ 60–90 f.

---

## Footage

### `Clip`  (`styles/footage/Clip.tsx`)
`<OffthreadVideo src={staticFile(src)}>` con `objectFit` y capas opcionales en este orden: `SpeedRamp` → `ZineThreshold` → `Grain`. Sin `src` pinta `PlaceholderFootage`.
Props: `src` (ruta relativa a `public/`, p. ej. `'clips/hero.mp4'`), `objectFit='cover'|'contain'`, `objectPosition='center'` (p. ej. `'50% 20%'` para reencuadrar un 16:9 en 9:16 sin cortar al sujeto), `playbackRate=1` (velocidad constante cuando no hay `speedRamp`; *no probado sobre un clip real*), `startFrom=0` (frames de la COMPOSICIÓN a saltar al inicio de la fuente, = segundos × fps), `muted=true`, `speedRamp?: RampOpts`, `zine?: {threshold?, dark?, light?, contrast?}`, `grain?` (opacidad), `placeholderSeed=0`.
```tsx
<Clip src="clips/S03_hero.mp4" startFrom={36} speedRamp={{slowStart:30, slowEnd:60, slowRate:0.3}} zine={{light:'#C6FF00'}} grain={0.2} />
```
Verificado con vídeo real (speed ramp, step print). No expone `endAt`. Si el sujeto queda recortado en un reencuadre 16:9→9:16, usa `objectPosition`. Para slow-mo constante usa `playbackRate` (sin `speedRamp`; el audio no cambia → `muted`). Dentro de `Sequence`, el vídeo arranca en el frame 0 local; usa `premountFor` para precargar. Audio: `muted` por defecto; la música va aparte.

### `PlaceholderFootage`  (`styles/footage/Placeholder.tsx`)
Plano falso generado (degradado + silueta + edificios en parallax). Props: `seed=0`, `a='#3a3a48'`, `b='#d8d2c4'`, `label='PLACEHOLDER CLIP'`. Para enseñar el efecto antes de tener clips. Nunca debe aparecer en una entrega final.

---

## Safe zones

`styles/safeZones.tsx`: `SAFE_ZONES` (fracciones del lienzo), `getFormat(w,h)`, `getSafeZone(w,h)` (px: `{top,bottom,left,right,label}`), `<SafeZoneOverlay format? opacity=0.35 />` (debug, z-index 9999: **quítalo antes del render final**).

| Formato | top | bottom | left | right | Nota |
|---|---|---|---|---|---|
| 9:16 | 0.14 | 0.25 | 0.055 | 0.11 | TikTok/Reels/Shorts (UI inferior y botones laterales) |
| 4:5 | 0.08 | 0.12 | 0.05 | 0.05 | feed |
| 1:1 | 0.06 | 0.06 | 0.06 | 0.06 | cuadrado |
| 16:9 | 0.08 | 0.08 | 0.07 | 0.07 | title-safe TV/YouTube |

`getFormat`: ratio < 0.6 → 9:16; < 0.9 → 4:5; < 1.2 → 1:1; si no 16:9. En 1080x1920 la zona segura de texto es x 59–961, y 269–1440.

---

## Fuentes

`fonts.ts` carga con `@remotion/google-fonts` al importar y exporta `FONTS` y `useFontsReady()`:

| Clave | Familia | Pesos cargados |
|---|---|---|
| `FONTS.sans` | Inter | 400, 700, 900 |
| `FONTS.condensed` | Anton | 400 |
| `FONTS.mono` | Space Mono | 400, 700 |
| `FONTS.serif` | Playfair Display | 400, 700 |
| `FONTS.heavy` | Archivo Black | 400 |

Cualquier peso que no esté en la tabla se sintetiza (negrita falsa): carga el peso o la familia nueva en `fonts.ts`. Para otra fuente de Google: `import {loadFont} from '@remotion/google-fonts/<Nombre>'`, `loadFont('normal',{weights:[...],subsets:['latin']})` (el nombre del módulo es el nombre de la fuente sin espacios) y añade la entrada a `FONTS` y a `all`. Para una fuente de marca: `staticFile('fonts/X.woff2')` + `new FontFace()` dentro de `delayRender`/`continueRender`. `useFontsReady()` bloquea el render hasta que cargan; imprescindible antes de medir con `fitText`.

---

## Composiciones demo

Registradas en `Root.tsx` (todas 30 fps). Renderizadas de extremo a extremo a `--scale=0.5`.

| Id | Tamaño | Frames | Props (defaults del Root) |
|---|---|---|---|
| `KatanaAd` | 1080x1920 | 450 (`KATANA_TOTAL`) | `brandName 'Pulsar'`, `words ['STOP','SCROLLING','THIS','IS','THE','ONE','YOU','WANTED']`, `bpm 120`, `accent '#C6FF00'`, `cta 'Get it now'`, `url 'pulsar.example'`, `tagline 'Built different.'`, `tag 'NEW DROP // OUT NOW'`, `clipSrc ''` (vacío = placeholder; con ruta, p. ej. `'clips/hero.mp4'`, pinta `<Clip src>` dentro de la capa `ZineThreshold`), `textBlend 'normal'` (`'normal'\|'difference'`) |
| `SwissKinetic` | 1080x1080 | 300 | `words ['Less','noise,','more','signal.']`, `statement ['Form follows','the grid.']`, `metric 98`, `metricSuffix '%'`, `metricLabel 'clarity, measured.'`, `brandName 'Studio Raster'`, `paper '#F4F1EA'`, `ink '#111111'`, `accent '#FF3B1F'` |
| `SaaSLaunch` | 1080x1920 | 360 | `brandName 'Orbitly'`, `headline ['Work','finally','flows.']`, `cards[3]`, `bars[4]` (Jan–Apr), `chartTitle`, `cta 'Start free'`, `url 'orbitly.example'`, `navy '#0B1E3F'`, `cream '#F3F1EC'`, `mint '#2EE6A6'` |
| `PaperCutTitles` | 1920x1080 | 240 | `title 'Paper City'`, `subtitle 'A city in paper'`, `kicker ['TITLE SEQUENCE','NO. 07']`, `red '#E63B2E'`, `cream '#F2E8D5'`, `black '#111111'` |
| `StyleGallery` | 1920x1080 | `GALLERY_TOTAL` = ítems × 60 | sin schema; 32 ítems con etiqueta `NN/32 nombre categoría` |

Todo el texto por defecto es placeholder: en una entrega real se sustituye por el copy del brief (nunca «Pulsar», «Orbitly», «Paper City», «Lumen»).

---

## Incoherencias conocidas (README vs código)

El código manda. Tras las correcciones del propietario del template ya coinciden JSDoc y props (`BigWordSlam`, `CounterNumber`, `DataBars`, `DeviceFrame`, `EndCard`, `SaaSCards`, `Clip`), el README (licencia → remotion.dev/license, `useFilterId`, `tag`) y las re-exportaciones de transiciones. Quedan:
1. `SaaSLaunch`, `SwissKinetic` y `PaperCutTitles` no tienen prop de footage; solo `KatanaAd` acepta `clipSrc` (un único clip en toda la `FootageScene`; sin `startFrom`/`inPoints` por corte: para clips distintos por beat usa la receta 1 de `estilos-remotion.md`).
2. `SpeedRamp` redondea el tiempo de fuente (`Math.floor`): a `slowRate` ≈ 0.3 la cámara lenta se ve escalonada (documentado en el JSDoc; pre-interpola con `ffmpeg minterpolate` si quieres fluidez).
3. `playbackRate` de `Clip` no está probado sobre un clip real.
4. `package.json` fija `typescript ^7.0.2`; instalado `tsc 7.0.2` y `npm run typecheck` funciona.
