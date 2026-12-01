# Recetas de estilo para Remotion

Cada receta traduce un estilo del catálogo de `director-motion` (IDs M1.1 … M10.4) a componentes REALES de `template/`. Todo está a **30 fps** salvo que se diga otra cosa (el catálogo hermano da tiempos a 24 fps: multiplica por 1.25 para pasar a 30).

Leyenda de estado: **[IMPLEMENTADA]** = ya existe como composición demo en `template/src/compositions/`; **[RECETA]** = no existe como composición, el esqueleto de abajo es el punto de partida (el agente sonnet la crea en `src/compositions/<Nombre>.tsx` y la registra en `Root.tsx`, ver `remotion-api.md §Nueva composición`).

Los esqueletos JSX están verificados con `tsc --noEmit` contra el template (4.0.547). Los `src="clips/..."` requieren que el archivo exista en `public/clips/`; sin `src`, `Clip` pinta un placeholder.

## Cabecera de imports común (rutas desde `src/compositions/`)

```tsx
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {TransitionSeries, linearTiming, springTiming, fade, slide, wipe, flashBurn, whipPan, filmBurn} from '../lib/transitions';
import {beatFrame, cutsFromBeats, framesPerBeat} from '../lib/beat';
import {ENERGY} from '../lib/energy';
import {anim, ease, springIn} from '../lib/motion';
import {FONTS} from '../fonts';
import {getSafeZone} from '../styles/safeZones';
import {CameraShake, PunchIn, FlashCut, RGBSplit, LineBoil, ZineThreshold, Halftone, Vignette, StepPrint, SpeedRamp, WhipBlur, Grain} from '../styles/effects';
import {SwissGridSlide, BigWordSlam, WordByWord, Typewriter, MaskReveal, TrackingClose, CounterNumber} from '../styles/type';
import {PaperCut, BauhausBuild, MemphisPop, RisoLayers, SwissIcons} from '../styles/graphic';
import {SaaSCards, DeviceFrame, DataBars, EndCard} from '../styles/ui';
import {Clip, PlaceholderFootage} from '../styles/footage';
```

## Tabla de selección rápida

| # | Receta | ID | Estado | Energía | Cortes/s | Formato típico |
|---|---|---|---|---|---|---|
| 1 | Anuncio Katana zine | M5.2 + M7.3 | IMPLEMENTADA `KatanaAd` (con placeholder) + RECETA con clips | Katana | 3–3.5 | 9:16 |
| 2 | Aura edit con clips | M7.1 | RECETA | Alta con respiros | 0.5–1.5 | 9:16 |
| 3 | Sigma / phonk | M7.2 | RECETA | Katana en el drop | 0.3 → 3 | 9:16 |
| 4 | Flash-cut al beat | M7.3 | RECETA | Katana | 2–4 | 9:16 |
| 5 | Swiss kinetic | M1.1 | IMPLEMENTADA `SwissKinetic` | Media | 0.3 (cortes de escena) | 1:1 / 16:9 |
| 6 | Póster tipográfico (slam) | M1.2 | Parcial: escena 1 de `KatanaAd`, demo en `StyleGallery` | Alta/Katana | 2–4 palabras/s | 9:16 / 1:1 |
| 7 | Terminal / typewriter | M1.3 | RECETA | Media | 0.2–0.5 | 16:9 / 9:16 |
| 8 | Editorial de lujo | M1.6 | RECETA (`TrackingClose` demo en `StyleGallery`) | Calma | 0.2–0.4 | 16:9 / 4:5 |
| 9 | Títulos de papel recortado | M2.1 / M8.1 | IMPLEMENTADA `PaperCutTitles` | Media | 0.3–0.5 | 16:9 |
| 10 | Bauhaus build | M2.2 | Parcial (escena 2 de `PaperCutTitles`) + RECETA | Media | 0.3 | 1:1 / 16:9 |
| 11 | Memphis pop | M2.3 | RECETA (`MemphisPop` en `StyleGallery`) | Alta | 1 | 1:1 / 9:16 |
| 12 | Riso print | M2.5 | RECETA (`RisoLayers` en `StyleGallery`) | Media | 0.5 | 4:5 / 1:1 |
| 13 | SaaS launch | M9.2 | IMPLEMENTADA `SaaSLaunch` | Media | 0.3–0.4 | 9:16 |
| 14 | Data story | M9.3 | RECETA (piezas en `SaaSLaunch`) | Media/Calma | 0.3 | 16:9 / 9:16 |
| 15 | Step-print ciudad nocturna | M8.4 / M7.6 | RECETA | Calma/Media | 0.4 | 16:9 / 9:16 |
| 16 | Loop satisfactorio | M10.1 / M10.3 | RECETA | Media | n/a (loop) | 1:1 / 9:16 |
| 17 | Manifiesto palabra a palabra | M1.5 | RECETA (`WordByWord` en `StyleGallery`) | Alta | 2.5 | 9:16 / 1:1 |
| 18 | Glitch controlado | M7.4 | RECETA | Alta | 1–2 (glitch en acentos) | 9:16 |
| 19 | Deporte con speed ramp | M7.5 | RECETA | Alta/Katana | 1 + rampas | 9:16 |

`StyleGallery` (1920x1080) es la composición de catálogo: 32 ítems de 60 frames (2 s) con el nombre de cada componente/efecto. Úsala para enseñar al usuario cómo se ve cada pieza antes de elegir (`npx remotion still src/index.ts StyleGallery out/g.png --frame=N`; ítem i empieza en el frame `i*60`).

Estilos del catálogo hermano que el template NO cubre: M1.4 tipografía variable/líquida (requiere una fuente variable nueva en `fonts.ts`), M3.x personaje 2D, M4.x 3D de producto (usar clips de Higgsfield), M6.x analógico, M7.7 Y2K chrome, M8.2 película rayada, M8.3 doble exposición, M9.1 FUI, M9.4 isométrico, M10.2 campo de flujo (se puede con `noise2D`), M10.4 caleidoscopio. Para esos: genéralos en Higgsfield (modo S) y aplica texto/efectos en Remotion, o crea el componente nuevo con el mismo contrato (frame-puro, props con defaults, JSDoc).

---

## 1 · Anuncio Katana zine — M5.2 + M7.3 · [IMPLEMENTADA `KatanaAd` con placeholder · RECETA con clips]

- **Look:** negro, blanco y UN acento ácido (`#C6FF00` por defecto). Sujeto en umbral duro de fotocopia, contorno de bolígrafo que hierve, tarjeta de marca mono sobre fondo negro, slam de palabras al inicio, end card con CTA.
- **Firma de movimiento:** corte en cada beat; `CameraShake` + `PunchIn` disparados en cada corte (decay 7–8 f); `FlashCut` 2 f cada `flashEveryNBeats` (2 en Katana); `RGBSplit` 4 f sobre los flashes; transiciones `flashBurn` de 8 f entre bloques; el umbral cambia por corte (0.5 / 0.42 / 0.58) para que no se vea idéntico.
- **Stack real (`KatanaAd`):** `TransitionSeries` → `BigWordSlam` (colors `[[#000,#fff],[accent,#000],[#fff,#000]]`) → `flashBurn` → `FootageScene` (`CameraShake > PunchIn > RGBSplit > ZineThreshold(PlaceholderFootage) + LineBoil(svg)` + `FlashCut`) → `flashBurn(accent)` → `EndCard`. Global: `Vignette strength=0.45` + `Grain opacity=ENERGY.Katana.grainOpacity`. Duración `KATANA_TOTAL = 450` (15 s @30). Props: `brandName, words, bpm, accent, cta, url, tagline, tag, clipSrc, textBlend`.
- **Energía:** Katana (`ENERGY.Katana`: 3.5 cortes/s, flash cada 2 beats, shake 18 px, punch 1.14, grano 0.22). En 15 s con 120 BPM: 1 corte cada beat = 2 cortes/s reales (15 f). Para llegar a 3.5 cortes/s corta cada 0.5 beat o sube a 140 BPM; mide, no adjetives.
- **Trampa:** `textBlend='difference'` sobre el acento lima produce tonos azules/violeta (artefacto en la versión antigua, `renders/KatanaAd_f160.png`). El defecto ahora es `'normal'` (blanco limpio); `'difference'` solo como decisión de estilo.

**Opción rápida (sin tocar código):** un solo clip en toda la capa de footage con la prop `clipSrc`:

```bash
npx remotion render src/index.ts KatanaAd out/katana.mp4 --props='{"clipSrc":"clips/S02_hero.mp4","brandName":"Acme","accent":"#C6FF00"}'
```

`clipSrc` vacío = placeholder; con ruta pinta `<Clip src>` dentro de `ZineThreshold`. No hay `startFrom` ni cambio de clip por beat.

**Receta con varios clips (1 por beat, rotando; composición nueva):**

```tsx
// skeleton: KatanaZineClips
export const KatanaZineClips: React.FC<{clips: string[]; inPoints: number[]; bpm: number; accent: string}> = ({clips, inPoints, bpm, accent}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const e = ENERGY.Katana;
  const cuts = cutsFromBeats({bpm, fps, totalFrames: durationInFrames, everyNBeats: 1});
  const flashes = cutsFromBeats({bpm, fps, totalFrames: durationInFrames, everyNBeats: e.flashEveryNBeats});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <CameraShake bursts={cuts} intensity={e.shakeIntensityPx} decayFrames={8}>
        <PunchIn frames={cuts} scale={e.punchInScale} decayFrames={7}>
          {cuts.map((c, i) => (
            <Sequence key={c} from={c} durationInFrames={(cuts[i + 1] ?? durationInFrames) - c} premountFor={fps}>
              <ZineThreshold threshold={[0.5, 0.42, 0.58][i % 3]} dark="#000000" light={accent}>
                <Clip src={clips[i % clips.length]} startFrom={inPoints[i % inPoints.length]} />
              </ZineThreshold>
            </Sequence>
          ))}
        </PunchIn>
      </CameraShake>
      <FlashCut frames={flashes} duration={2} />
      <Vignette strength={0.45} />
      <Grain opacity={e.grainOpacity} />
    </AbsoluteFill>
  );
};
```

`inPoints` están en frames de la composición (= segundos × fps), elegidos viendo el clip (ver `SKILL.md §Integración Higgsfield`). Primeros planos: baja el umbral (0.38–0.45) para no aplastar el rostro a negro.

---

## 2 · Aura edit con clips — M7.1 · [RECETA]

- **Look:** estudio blanco high-key o locación limpia (clips de Higgsfield), sujeto inmóvil y seguro, viento lateral. Sin umbral: el footage se ve natural, con grano fino. Una sola línea de texto, mono o serif, pequeña.
- **Firma de movimiento:** slow motion dentro del plano (`speedRamp` con `slowRate` 0.35–0.45); cortes largos (4–8 beats) con 1–2 cortes cortos en el drop; `flashBurn` de 6 f a blanco entre planos (esconde el corte); `PunchIn` 1.08 solo en el drop (un único punch por pieza); el texto entra con `MaskReveal` (expo-out, 18 f).
- **Stack:** `TransitionSeries` + `Clip(speedRamp)` + `flashBurn({color:'#ffffff'})` + `MaskReveal` + `Grain(0.1)`.
- **Energía:** Alta (preset `ENERGY.Alta`: flash cada 4 beats, punch 1.09, grano 0.16), pero con duraciones desiguales: el contraste largo/corto es el truco.
- **Trampa:** `SpeedRamp` redondea el tiempo de fuente a frames enteros (`Math.floor`) → a `slowRate` 0.35 cada frame de fuente se repite ~3 veces y la cámara lenta se ve escalonada. Es válido como look «step»; si quieres cámara lenta fluida, pre-interpola el clip con `ffmpeg -vf minterpolate=fps=60`, usa un clip generado ya en slow-mo, o `Clip playbackRate={0.4}` para velocidad constante (no probado sobre clip real).

```tsx
// skeleton: AuraEdit
export const AuraEdit: React.FC<{clips: string[]; inPoints: number[]; bpm: number; line: string}> = ({clips, inPoints, bpm, line}) => {
  const {fps} = useVideoConfig();
  const T = 6;
  const beats = [8, 4, 4, 8]; // duración de cada plano en beats
  const shots = beats.map((b) => beatFrame(b, bpm, fps));
  return (
    <AbsoluteFill style={{background: '#fff'}}>
      <TransitionSeries>
        {shots.flatMap((d, i) => [
          <TransitionSeries.Sequence key={`s${i}`} durationInFrames={d + T}>
            <Clip src={clips[i % clips.length]} startFrom={inPoints[i % inPoints.length]} speedRamp={{slowStart: 0, slowEnd: d - 12, slowRate: 0.4, rampFrames: 6}} />
          </TransitionSeries.Sequence>,
          ...(i < shots.length - 1
            ? [<TransitionSeries.Transition key={`t${i}`} presentation={flashBurn({color: '#ffffff'})} timing={linearTiming({durationInFrames: T})} />]
            : []),
        ])}
      </TransitionSeries>
      <div style={{position: 'absolute', left: 70, bottom: 520}}>
        <MaskReveal lines={[line]} fontSize={64} color="#ffffff" weight={700} family={FONTS.mono} delay={30} />
      </div>
      <Grain opacity={0.1} />
    </AbsoluteFill>
  );
};
```

---

## 3 · Sigma / phonk — M7.2 · [RECETA]

- **Look:** blanco y negro de alto contraste pero con medios tonos (no umbral duro): `ZineThreshold contrast={12}` con `dark #050505` / `light #f2f2f2`. Grano grueso (`size 0.6`), viñeta fuerte, sujeto serio. Sin color.
- **Firma de movimiento:** antes del drop: un solo plano en cámara lenta (`speedRamp` 0.3), quieto. En el drop (beat N): corte duro, `CameraShake` 6 f por beat (`decayFrames 6`), `FlashCut` 1 f al 90 %, cortes en cada beat. Texto: una palabra, mayúsculas condensadas, en el hit.
- **Stack:** `CameraShake > ZineThreshold > Clip` + `FlashCut` + `Vignette 0.7` + `Grain 0.3 blend 'overlay'`.
- **Energía:** Calma (0.3 cortes/s) → Katana tras el drop. El contraste entre ambas ES el estilo.

```tsx
// skeleton: SigmaPhonk
export const SigmaPhonk: React.FC<{clips: string[]; bpm: number; dropBeat: number; word: string}> = ({clips, bpm, dropBeat, word}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const frame = useCurrentFrame();
  const drop = beatFrame(dropBeat, bpm, fps);
  const hits = cutsFromBeats({bpm, fps, totalFrames: durationInFrames, everyNBeats: 1, offsetBeats: dropBeat});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <CameraShake bursts={hits} intensity={ENERGY.Katana.shakeIntensityPx} decayFrames={6} rotation={0.8}>
        <ZineThreshold threshold={0.46} dark="#050505" light="#f2f2f2" contrast={12}>
          <Sequence durationInFrames={drop}>
            <Clip src={clips[0]} speedRamp={{slowStart: 0, slowEnd: drop, slowRate: 0.3}} />
          </Sequence>
          {hits.map((h, i) => (
            <Sequence key={h} from={h} durationInFrames={(hits[i + 1] ?? durationInFrames) - h} premountFor={fps}>
              <Clip src={clips[(i + 1) % clips.length]} />
            </Sequence>
          ))}
        </ZineThreshold>
      </CameraShake>
      {frame >= drop && frame < drop + beatFrame(1, bpm, fps) && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.condensed, fontSize: 420, color: '#fff', textTransform: 'uppercase'}}>{word}</AbsoluteFill>
      )}
      <FlashCut frames={[drop]} duration={1} peak={0.9} />
      <Vignette strength={0.7} />
      <Grain opacity={0.3} size={0.6} />
    </AbsoluteFill>
  );
};
```

---

## 4 · Flash-cut al beat (burn) — M7.3 · [RECETA]

- **Look:** colores pastel sobreexpuestos, selfie/plato de gestos o producto; cada corte pasa por un destello. Gráficos pequeños (texto de 1–2 palabras) en las sílabas.
- **Firma de movimiento:** corte en cada beat (o cada medio beat en el estribillo); `FlashCut` blanco 2 f en CADA corte; `PunchIn` 1.07 alterno (cortes impares); texto en `BigWordSlam` pequeño o `MaskReveal`; 0 transiciones suaves: solo cortes duros + flash.
- **Stack:** secuencia de `Clip` + `FlashCut(frames=cuts)` + `PunchIn(frames=impares)` + `Grain`.
- **Energía:** Katana (`cutsPerSecond 3.5`) — a 140 BPM, un corte por beat son 2.3 cortes/s; usa medio beat para pasar de 3.

```tsx
// skeleton: FlashCutBeatEdit
export const FlashCutBeatEdit: React.FC<{clips: string[]; inPoints: number[]; bpm: number}> = ({clips, inPoints, bpm}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const cuts = cutsFromBeats({bpm, fps, totalFrames: durationInFrames, everyNBeats: 0.5});
  const odd = cuts.filter((_, i) => i % 2 === 1);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <PunchIn frames={odd} scale={1.07} decayFrames={6}>
        {cuts.map((c, i) => (
          <Sequence key={c} from={c} durationInFrames={(cuts[i + 1] ?? durationInFrames) - c} premountFor={fps}>
            <Clip src={clips[i % clips.length]} startFrom={inPoints[i % inPoints.length]} />
          </Sequence>
        ))}
      </PunchIn>
      <FlashCut frames={cuts} duration={2} color="#ffffff" peak={0.85} />
      <Grain opacity={ENERGY.Katana.grainOpacity} />
    </AbsoluteFill>
  );
};
```

Cuidado: `cutsFromBeats` con `everyNBeats: 0.5` devuelve frames redondeados con `Math.round`; a 120 BPM/30 fps = 7.5 f → alterna 7 y 8 (correcto, sin deriva acumulada).

---

## 5 · Swiss kinetic — M1.1 · [IMPLEMENTADA `SwissKinetic`]

- **Look:** papel `#F4F1EA`, tinta `#111`, un rojo señal `#FF3B1F`; Inter 900, tracking −0.04em, retícula de 12 columnas visible al inicio; disco de acento arriba a la derecha; asimetría.
- **Firma:** palabras que entran deslizando por la retícula (`SwissGridSlide`, expo-out 20 f, stagger 2 f, columnas `[0,2,1,4,0,3]`), reglas que se dibujan en 20 f (`easeInOutQuart`), `MaskReveal` con barra de acento, `CounterNumber` 0→98 en 50 f expo-out. Nada sale: se corta entre secuencias (110 / 95 / 95 f).
- **Stack real:** `Sequence(110) SwissGridSlide(fontSize 215)` → `Sequence(95) Rule + MaskReveal + Rule` → `Sequence(95) CounterNumber(420px) + MaskReveal` + `Grain 0.14`. 1080x1080, 300 f. Props: `words, statement, metric, metricSuffix, metricLabel, brandName, paper, ink, accent`.
- **Energía:** Media. Cambios de escena cada ~3 s, movimiento denso dentro de cada escena y luego hold.
- **Trampa:** `SwissGridSlide` apila una palabra por fila (`top = margin + i*fontSize*rowGap`): con `fontSize*words.length*rowGap > height - margin` se sale del cuadro. 4 palabras a 215 px caben en 1080; 6 no.

---

## 6 · Póster tipográfico de impacto (slam) — M1.2 · [Parcial: `BigWordSlam` en `KatanaAd` y `StyleGallery`]

- **Look:** una palabra gigante por beat, Anton en mayúsculas, llena el ancho; fondo alterna negro / acento / blanco; en el impacto invierte fondo y texto 2 f.
- **Firma:** escala 1.3 → 1 en 4 f (`easeOutExpo`), inversión 2 f, una palabra por beat (o cada medio beat). Sin otra animación en pantalla.
- **Stack:** `BigWordSlam words bpm beatsPerWord colors invertFrames padding maxFontSize` (+ `Grain`).
- **Energía:** Alta (1 palabra/beat a 100–120 BPM) o Katana (0.5 beat/palabra).

```tsx
// skeleton: PosterSlam
export const PosterSlam: React.FC<{words: string[]; bpm: number; accent: string}> = ({words, bpm, accent}) => {
  const {fps} = useVideoConfig();
  const hits = cutsFromBeats({bpm, fps, totalFrames: beatFrame(words.length, bpm, fps), everyNBeats: 1});
  return (
    <AbsoluteFill>
      <PunchIn frames={hits} scale={1.04} decayFrames={5}>
        <BigWordSlam words={words} bpm={bpm} beatsPerWord={1} colors={[['#000000', '#ffffff'], [accent, '#000000'], ['#ffffff', '#000000']]} />
      </PunchIn>
      <Grain opacity={0.16} />
    </AbsoluteFill>
  );
};
```

Trampa: `BigWordSlam` mide con `fitText` y `useFontsReady()`; mientras las fuentes cargan usa 200 px. No lo uses en StillS de frame 0 sin esperar (el render las espera por `delayRender`).

---

## 7 · Terminal / typewriter — M1.3 · [RECETA]

- **Look:** fondo `#0b0f0c`, Space Mono, verde ácido `#C6FF00` o ámbar `#FFB000`, cursor bloque, 1 línea de prompt `>`; opcional barra de título de ventana.
- **Firma:** 1 carácter cada 2 f (`charEvery` 2; 1 para ráfagas), pausa de 12–20 f entre líneas, cursor parpadea cada 8 f, línea final con resultado en color acento. Sin easing: el tecleo es mecánico (lineal es correcto).
- **Stack:** `Typewriter` (una instancia por línea con `delay`) + `Grain 0.1` + `Vignette 0.5`.
- **Energía:** Media/Calma.

```tsx
// skeleton: TerminalAd
export const TerminalAd: React.FC<{lines: string[]; accent: string}> = ({lines, accent}) => {
  const per = 2;
  let t = 6;
  const starts = lines.map((l) => {
    const s = t;
    t += l.length * per + 14;
    return s;
  });
  return (
    <AbsoluteFill style={{background: '#0b0f0c', padding: 120, justifyContent: 'center', gap: 24}}>
      {lines.map((l, i) => (
        <Typewriter key={i} text={l} delay={starts[i]} charEvery={per} color={i === lines.length - 1 ? accent : '#d7dccf'} fontSize={64} />
      ))}
      <Vignette strength={0.5} />
      <Grain opacity={0.1} />
    </AbsoluteFill>
  );
};
```

Trampa: cada `Typewriter` muestra su cursor al final (parpadeando) aunque haya terminado; para que solo parpadee el último, pasa `cursorColor="transparent"` a las anteriores.

---

## 8 · Editorial de lujo — M1.6 · [RECETA]

- **Look:** plano oscuro y lento (clip de Higgsfield) con viñeta, serif Playfair en mayúsculas con tracking amplio, subtítulo Inter pequeño con tracking 0.4em, mucho vacío (70 % del cuadro limpio). Paleta: negro cálido, marfil `#F2E8D5`, un solo metálico apagado.
- **Firma:** empuje de cámara 100 → 106 % en toda la duración (`easeInOutSine`), título con `TrackingClose` (tracking 0.3 → 0.08em en 30 f, fade 15 f), subtítulo 18 f después; ningún flash, ningún shake. Cortes cada 4–6 s con `fade` de 20 f.
- **Stack:** `Clip` + empuje (`anim`) + `Vignette(0.6)` + `TrackingClose` + `Grain(0.06 = ENERGY.Calma)`.
- **Energía:** Calma.

```tsx
// skeleton: EditorialLuxury
export const EditorialLuxury: React.FC<{clip?: string; brand: string; sub: string}> = ({clip, brand, sub}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const push = anim(frame, [1, 1.06], [0, durationInFrames], ease.easeInOutSine);
  return (
    <AbsoluteFill style={{background: '#0d0b09'}}>
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        <Clip src={clip} grain={ENERGY.Calma.grainOpacity} />
      </AbsoluteFill>
      <Vignette strength={0.6} />
      <Sequence from={40}>
        <TrackingClose text={brand} subtitle={sub} color="#F2E8D5" fontSize={150} />
      </Sequence>
    </AbsoluteFill>
  );
};
```

---

## 9 · Títulos de papel recortado — M2.1 / M8.1 · [IMPLEMENTADA `PaperCutTitles`]

Técnica (no recrea ningún título de película concreto): formas planas con bordes irregulares, paleta de 3 tintas, sombra dura desplazada, stop-motion «a doses» (el jitter solo cambia cada 2 f), formas que entran con rotación 40° → 0 y `easeOutBack`.

- **Look:** crema `#F2E8D5`, rojo `#E63B2E`, negro `#111`; círculo grande rojo, rectángulos y triángulos negros, blob rojo pequeño.
- **Firma:** formas con `delay` escalonado de 8 f, 14 f de entrada; kicker en mono con `MaskReveal` a los 30 f; `wipe` de 20 f; escena Bauhaus; cierre en rojo con `TrackingClose`.
- **Stack real:** `PaperCut shapes jitter on shadow background` → `wipe(from-right)` → `BauhausBuild` → `slide(from-bottom)` → `TrackingClose` sobre rojo, + `Grain 0.18`. 1920x1080, 240 f. Props: `title, subtitle, kicker, red, cream, black`.
- **Energía:** Media (0.3–0.5 cortes/s, movimiento denso en 14 f y luego hold).
- **Variación de cadencia:** `on={3}` para stop-motion más torpe; `jitter` 8–10 para papel más rasgado; `on={1}` + `jitter` 2 se ve digital (evítalo).

---

## 10 · Bauhaus build — M2.2 · [RECETA; `BauhausBuild` ya se usa en `PaperCutTitles`]

- **Look:** círculo rojo, barra negra, triángulo amarillo, líneas finas, sobre crema; composición diagonal, tipografía grotesca pequeña.
- **Firma:** el círculo escala 0→1 con `easeOutBack` (16 f), la barra entra en x con expo-out (10–28 f), el triángulo cae y rota (22–44 f), las líneas crecen (34–56 f). Después, hold ≥ 24 f y el título entra con `MaskReveal`.

```tsx
// skeleton: BauhausPoster
export const BauhausPoster: React.FC<{title: string[]; red: string; black: string; yellow: string; cream: string}> = ({title, red, black, yellow, cream}) => (
  <AbsoluteFill style={{background: cream}}>
    <BauhausBuild colors={{circle: red, bar: black, tri: yellow, line: black}} />
    <div style={{position: 'absolute', left: 90, bottom: 110}}>
      <MaskReveal lines={title} fontSize={96} color={black} delay={56} stagger={5} />
    </div>
    <Grain opacity={0.12} />
  </AbsoluteFill>
);
```

- **Energía:** Media. `BauhausBuild` tiene la geometría fija (no acepta posiciones); para otra composición crea un componente nuevo copiando su estructura.

---

## 11 · Memphis pop — M2.3 · [RECETA]

- **Look:** crema `#FFF3D6`, rosa `#FF4FA3`, cian `#00C2FF`, amarillo `#FFD400`, violeta `#7A3CFF`, sombra dura negra desplazada 14 px, garabatos y trama de puntos.
- **Firma:** cada forma «pop» con `easeOutBack` en 16 f, delays 0/4/8/10/12 f; cuadrado entra rotando 90° → 15°; texto en Archivo Black, un solo bloque.
- **Stack:** `MemphisPop palette offset shadowColor` + `MaskReveal(family=FONTS.heavy)`.
- **Energía:** Alta si lo cortas al beat con `PunchIn`.

```tsx
// skeleton: MemphisPoster
export const MemphisPoster: React.FC<{lines: string[]; bpm: number}> = ({lines, bpm}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const hits = cutsFromBeats({bpm, fps, totalFrames: durationInFrames, everyNBeats: 2, offsetBeats: 2});
  return (
    <AbsoluteFill style={{background: '#FFF3D6'}}>
      <PunchIn frames={hits} scale={1.05} decayFrames={8}>
        <MemphisPop palette={['#FF4FA3', '#00C2FF', '#FFD400', '#7A3CFF']} offset={14} shadowColor="#111" />
      </PunchIn>
      <div style={{position: 'absolute', left: 80, top: 90}}>
        <MaskReveal lines={lines} fontSize={140} color="#111" family={FONTS.heavy} weight={400} delay={20} />
      </div>
    </AbsoluteFill>
  );
};
```

---

## 12 · Riso print — M2.5 · [RECETA]

- **Look:** papel `#F4F1EA`, dos tintas (`#FF48B0` rosa fluorescente, `#0078BF` azul), `mix-blend-mode: multiply` (donde se solapan sale un morado), desregistro aleatorio-determinista que cambia cada frame (`misregistration` 6 px).
- **Firma:** capa A (forma) y capa B (texto) con desregistro vibrando; entrada con escala 0.9 → 1 `easeOutExpo` 14 f; grano alto. Movimiento mínimo: la vibración de la impresión es el movimiento.
- **Stack:** `RisoLayers inkA inkB paper misregistration layerA layerB`. Las capas usan `currentColor`/`fill="currentColor"` para heredar la tinta.

```tsx
// skeleton: RisoPoster
export const RisoPoster: React.FC<{word: string}> = ({word}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const s = anim(frame, [0.9, 1], [0, 14], ease.easeOutExpo);
  return (
    <AbsoluteFill>
      <RisoLayers
        misregistration={7}
        layerA={
          <svg width={width} height={height} style={{position: 'absolute', inset: 0, transform: `scale(${s})`}}>
            <circle cx={width * 0.45} cy={height * 0.5} r={Math.min(width, height) * 0.32} fill="currentColor" />
          </svg>
        }
        layerB={
          <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONTS.heavy, fontSize: width * 0.22, color: 'currentColor'}}>{word}</div>
        }
      />
      <Grain opacity={0.2} />
    </AbsoluteFill>
  );
};
```

- **Energía:** Media. Trampa: `multiply` + `Grain overlay` encima oscurece; sube el grano solo hasta 0.2.

---

## 13 · SaaS launch — M9.2 · [IMPLEMENTADA `SaaSLaunch`]

- **Look:** marino `#0B1E3F`, crema `#F3F1EC`, menta `#2EE6A6`; Inter 900; tarjetas con sombra profunda inclinadas 10° en perspectiva; un cursor que hace click.
- **Firma:** headline con `MaskReveal` + barra de acento → `DeviceFrame` (rotate −6°) con UI de ejemplo → `slide(from-bottom, 10 f)` → `SaaSCards` (stagger 5 f, expo-out 22 f, cursor `easeInOutQuart` hasta `clickAt` 62, ripple 18 f, tarjeta clicada se tiñe de acento) → `wipe(from-left)` → `DataBars` (easeOutBack, valores exactos) → `fade` → `EndCard`.
- **Stack real:** `TransitionSeries` de 4 secuencias (100/100/100/90) con transiciones de 10 f. 1080x1920, 360 f. Props: `brandName, headline, cards, bars, chartTitle, cta, url, navy, cream, mint`.
- **Energía:** Media. Una transición por 3 s de contenido.
- **Reglas:** UI inventada es aceptable SOLO como maqueta genérica y sin logos ajenos; si el cliente tiene capturas reales, ponlas dentro de `DeviceFrame` con `<Img src={staticFile(...)}/>` en lugar de `MiniUI`. Las cifras de ejemplo deben marcarse como ilustrativas o sustituirse por las del cliente.

---

## 14 · Data story — M9.3 · [RECETA]

- **Look:** una cifra por escena, enorme, con una frase humana que la explica; barras con el máximo resaltado en el acento; mucho espacio. Fondo plano.
- **Firma:** `CounterNumber` expo-out 45–50 f → hold ≥ 30 f → `MaskReveal` de la frase 20 f después; `DataBars` con stagger 4 f y valor exacto (`DataBars` ya clampa); transición `slide` 12 f entre escenas.
- **Stack:** `TransitionSeries` + `CounterNumber` + `MaskReveal` + `DataBars` + `EndCard`.
- **Energía:** Media/Calma. Regla de honestidad: los números salen del usuario; si no los hay, no los inventes: pide datos o marca «ejemplo».

```tsx
// skeleton: DataStory
export const DataStory: React.FC<{metric: number; suffix: string; sentence: string[]; bars: {label: string; value: number}[]; accent: string; bg: string; fg: string}> = ({metric, suffix, sentence, bars, accent, bg, fg}) => (
  <AbsoluteFill style={{background: bg}}>
    <TransitionSeries>
      <TransitionSeries.Sequence durationInFrames={110}>
        <AbsoluteFill style={{padding: 80, justifyContent: 'center'}}>
          <CounterNumber to={metric} suffix={suffix} fontSize={420} color={accent} duration={50} />
          <MaskReveal lines={sentence} fontSize={72} color={fg} weight={700} delay={50} />
        </AbsoluteFill>
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition presentation={slide({direction: 'from-right'})} timing={linearTiming({durationInFrames: 12})} />
      <TransitionSeries.Sequence durationInFrames={110}>
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
          <DataBars data={bars} color={fg} highlightColor={accent} fg={fg} width={900} height={560} suffix="%" delay={8} />
        </AbsoluteFill>
      </TransitionSeries.Sequence>
    </TransitionSeries>
    <Grain opacity={0.08} />
  </AbsoluteFill>
);
```

---

## 15 · Step-print ciudad nocturna con clips — M8.4 / M7.6 · [RECETA]

Técnica (referencia: step-printing de cine de autor de los 90, sin copiar ninguna película): obturador lento, el movimiento se congela cada N frames y deja estela del frame anterior.

- **Look:** neones sodio/mercurio sobre asfalto húmedo (clip de Higgsfield, modo S), grading rojo/verde fuerte vía capa de color `mix-blend-mode: screen` baja, grano grueso, viñeta.
- **Firma:** `StepPrint hold=4 trails=2 trailOpacity=0.4` (a 24 fps el hold 4 = 6 imágenes/s); sin cortes de efecto; cortes largos de 3–4 s con `filmBurn` o `fade`; texto mínimo en mono.
- **Stack:** `StepPrint > Clip` + capa de color + `Vignette(0.6)` + `Grain(0.18)`.
- **Energía:** Calma/Media.
- **Coste:** `StepPrint` monta `trails+1` copias del hijo; con `Clip` son 3 decodificaciones de vídeo por frame. Renderiza con `--concurrency` bajo si hay poca RAM y valida primero a `--scale=0.5`.

```tsx
// skeleton: StepPrintNight
export const StepPrintNight: React.FC<{clip?: string; inPoint?: number; caption: string}> = ({clip, inPoint = 0, caption}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <StepPrint hold={4} trails={2} trailOpacity={0.4}>
      <Clip src={clip} startFrom={inPoint} />
    </StepPrint>
    <AbsoluteFill style={{background: '#ff2a1f', mixBlendMode: 'screen', opacity: 0.1}} />
    <Vignette strength={0.6} />
    <div style={{position: 'absolute', left: 80, bottom: 120, fontFamily: FONTS.mono, fontSize: 34, color: '#f2e8d5', letterSpacing: '0.12em'}}>{caption}</div>
    <Grain opacity={0.18} size={0.6} />
  </AbsoluteFill>
);
```

---

## 16 · Loop satisfactorio — M10.1 / M10.3 · [RECETA]

- **Look:** una forma geométrica repetida (cuadrados anidados), 2–3 colores, fondo plano; la tensión viene del ritmo y de que el final = el inicio.
- **Firma:** 4 ciclos por loop, cada ciclo `easeInOutQuart` (rotación 90° con pausa), fases desfasadas por capa (2–3 f) para efecto de onda; el último frame es el anterior al primero (`t = frame / durationInFrames`, nunca `/(duration-1)`).
- **Reglas:** todo debe ser función periódica de `t`; sin `spring` ni `random` con semilla que no sea periódica; nada que acumule. Comprueba el loop concatenando: `ffmpeg -stream_loop 1 -i loop.mp4 -c copy loop2.mp4`.
- **Energía:** Media. Formato 1:1 o 9:16; duración 4–8 s.

```tsx
// skeleton: SatisfyingLoop
export const SatisfyingLoop: React.FC<{colors: string[]; bg: string}> = ({colors, bg}) => {
  const frame = useCurrentFrame();
  const {durationInFrames, width, height} = useVideoConfig();
  const cycles = 4;
  const layers = 8;
  const cyc = (off: number) => {
    const t = ((frame / durationInFrames + off) * cycles) % 1;
    const n = Math.floor(((frame / durationInFrames + off) * cycles) % cycles);
    return (n + ease.easeInOutQuart(t)) * 90; // al volver a t=1 suma 360° = pose inicial
  };
  const u = Math.min(width, height);
  return (
    <AbsoluteFill style={{background: bg, alignItems: 'center', justifyContent: 'center'}}>
      {Array.from({length: layers}).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: u * (0.9 - i * 0.1),
            height: u * (0.9 - i * 0.1),
            border: `${u * 0.012}px solid ${colors[i % colors.length]}`,
            transform: `rotate(${cyc(i * 0.012)}deg)`,
          }}
        />
      ))}
    </AbsoluteFill>
  );
};
```

Nota: el offset `i * 0.012` es fracción del loop (≈ 0.012 × duración en frames de desfase), y como `cyc` es periódica en `frame/durationInFrames`, el loop cierra.

---

## 17 · Manifiesto palabra a palabra — M1.5 · [RECETA]

- **Look:** ventana redondeada crema sobre negro, una o dos palabras por corte en Inter 900, mucho aire; las palabras importantes en el acento (sustituye el componente por uno propio si necesitas color por palabra).
- **Firma:** corte duro cada 12 f (`framesPerCut`), la palabra entra con `easeOutBack` 0.92 → 1 en 5 f; sin fade. Ritmo = locución a ~2.5 palabras/s (12 f ≈ 2.5 palabras/s).
- **Stack:** `WordByWord words wordsPerCut framesPerCut bg windowBg fg radius windowInset fontSize` + `FlashCut` en los cortes fuertes + `Grain`.

```tsx
// skeleton: Manifesto
export const Manifesto: React.FC<{words: string[]; bpm: number}> = ({words, bpm}) => {
  const {fps} = useVideoConfig();
  const per = Math.round(framesPerBeat(bpm, fps));
  const strong = cutsFromBeats({bpm, fps, totalFrames: words.length * per, everyNBeats: 4});
  return (
    <AbsoluteFill>
      <WordByWord words={words} wordsPerCut={1} framesPerCut={per} bg="#111" windowBg="#F4F1EA" fg="#111" radius={64} windowInset={60} fontSize={190} />
      <FlashCut frames={strong} duration={2} peak={0.6} />
      <Grain opacity={0.12} />
    </AbsoluteFill>
  );
};
```

`framesPerCut` debe ser entero ≥ 1: redondea (`Math.round(framesPerBeat)`); a 128 BPM @30 (14.06) deriva 0.06 f por palabra, imperceptible en < 40 palabras.

---

## 18 · Glitch controlado — M7.4 · [RECETA]

- **Look:** plano limpio salvo 4–8 f de rotura en un acento musical: `RGBSplit` de 4–8 f (offset 14–30 px, vertical 6), `WhipBlur` de 3 f, `FlashCut` color acento. El resto del tiempo, limpio.
- **Firma:** glitch SIEMPRE en un beat fuerte (cada 4–8 beats); nunca más de 2 efectos a la vez; el siguiente corte llega con el glitch.
- **Energía:** Alta (`ENERGY.Alta`).

```tsx
// skeleton: GlitchEdit
export const GlitchEdit: React.FC<{clip?: string; bpm: number; accent: string}> = ({clip, bpm, accent}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const accents = cutsFromBeats({bpm, fps, totalFrames: durationInFrames, everyNBeats: 8, offsetBeats: 4});
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <WhipBlur at={accents} duration={3} amount={50}>
        <RGBSplit frames={accents} duration={8} offset={26} vertical={6}>
          <Clip src={clip} />
        </RGBSplit>
      </WhipBlur>
      <FlashCut frames={accents} duration={2} color={accent} peak={0.7} />
      <Grain opacity={ENERGY.Alta.grainOpacity} />
    </AbsoluteFill>
  );
};
```

---

## 19 · Deporte con speed ramp — M7.5 · [RECETA]

- **Look:** plano deportivo (clip de Higgsfield) contrastado, saturación alta controlada, viñeta, un número o palabra al impacto.
- **Firma:** normal → 25–30 % → normal con rampa de 6 f (`SpeedRamp`/`Clip.speedRamp`), `PunchIn 1.12` + `CameraShake` + `FlashCut` 1 f exactamente en el frame del impacto (que es `slowEnd`), cortes cada 2 beats fuera de la rampa.
- **Cálculo:** frames de fuente consumidos = `rampedTime(durationFrames, opts)` (exportada por `SpeedRamp.tsx`); úsala para elegir `startFrom` y comprobar que el clip no se acaba. Con `slowRate` 0.3 el clip se ve escalonado (ver trampa del punto 2).

```tsx
// skeleton: SportsRamp
export const SportsRamp: React.FC<{clip?: string; impact: number}> = ({clip, impact}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <CameraShake bursts={[impact]} intensity={22} decayFrames={9}>
      <PunchIn frames={[impact]} scale={1.12} decayFrames={8}>
        <Clip src={clip} speedRamp={{slowStart: impact - 40, slowEnd: impact, slowRate: 0.28, rampFrames: 6}} />
      </PunchIn>
    </CameraShake>
    <FlashCut frames={[impact]} duration={1} peak={0.9} />
    <Vignette strength={0.5} />
    <Grain opacity={ENERGY.Alta.grainOpacity} />
  </AbsoluteFill>
);
```

---

## Cómo combinar recetas

- El sistema de identidad manda: 1 motivo, 1 regla de color (60-30-10), 1 curva dominante, 1 textura. Mezclar «Swiss» (papel, Inter) con «Katana» (umbral, shake) en una pieza solo funciona si hay una escena-puente (`flashBurn`) y una sola paleta.
- Un efecto de «capa global» por pieza (`Grain` o `Vignette`), no seis. Los efectos de filtro SVG (`ZineThreshold`, `LineBoil`, `RGBSplit`, `WhipBlur`) no se anidan más de 2 niveles: el coste de render se multiplica.
- Para cualquier receta con clips: pon el texto, el logo y el end card en Remotion, nunca dentro del clip generado.
