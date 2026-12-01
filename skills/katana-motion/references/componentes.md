# Componentes de bajo nivel + cómo registrar una escena propia

**Cuándo se usa este archivo:** solo cuando ninguna escena de `escenas.md` puede hacer lo que el brief pide (un loop perfecto, un GLB 3D, un gráfico a medida, un overlay nuevo…). Es trabajo de un **subagente sonnet** con una especificación cerrada (`SKILL.md §2`). El agente principal NO programa escenas: las especifica, las revisa en stills.

Rutas relativas a `engine/src/`. Todo componente es **función pura del frame** (`useCurrentFrame()`): sin `Math.random`, `Date`, CSS `transition/animation`, `useFrame` (R3F) ni estado que acumule. Azar determinista: `rng(seed)`/`hash(i, seed)` (`premium/core.ts`, `katana/util.ts`) o `noise2D` de `@remotion/noise`.

---

## 1. API de registro (`film/adapters.ts`) — firmas exactas

```ts
registerScene(key: string, def: SceneDef): void
registerOverlay(key: string, component: React.ComponentType<OverlayProps>, opts?: {mode?: 'layer' | 'wrap'}): void
registerTransition(key: string, factory: TransitionFactory, opts?: {linear?: boolean; defaultFrames?: (fps: number) => number; cutAt?: (fps: number) => number}): void
registerLook(key: string, component: React.ComponentType<LookProps>, opts?: {scope?: 'footage' | 'all'}): void
registerTextAnim(key: string, component: React.ComponentType<TextAnimProps>): void
registerCamera(component: React.ComponentType<CameraProps> | null): void
setEnergyGenerator(fn: EnergyGenerator | null): void

type SceneDef = {                       // film/registry.ts
  component: React.ComponentType<any>;  // recibe las props ya parseadas por propsSchema
  propsSchema: z.ZodTypeAny;            // TODOS los campos con .default(): props parciales siempre parsean
  defaultDurationBeats: number | ((props: Record<string, any>) => number);
  description: string; tags: string[];
  defaultScheme?: 'base' | 'light' | 'dark' | 'accent';   // si falta: 'base'
  lookable?: boolean;   // identity.look se aplica al contenido (escenas de footage)
  noLook?: boolean;     // nunca se aplican looks (end card)
  example?: Record<string, unknown>;
};
type OverlayProps = {intensity: number; params?: Record<string, any>; children?: React.ReactNode};   // spec: "key:intensity" o {key, intensity?, params?}
type LookProps = {children: React.ReactNode; palette: {bg: string; ink: string; accent: string; extra: string[]}; colors: SchemeColors; strength?: number};
type CameraProps = {spec: Record<string, any>; durationFrames: number; children: React.ReactNode};   // scenes[].camera tal cual
type TextAnimProps = {content: string; frame: number; fps: number; durationFrames: number; ease: EaseFn; style: React.CSSProperties; color: string; accent: string; role: 'headline'|'sub'|'tag'|'cta'; beats: number[]};
//   frame = frames desde que arranca el texto (negativo antes); beats = frames (relativos al arranque del texto) de los beats de la escena
type TransitionOpts = {palette; durationFrames: number; index: number /* escena entrante */; props: Record<string, any>; ease: EaseFn};
type TransitionFactory = (o: TransitionOpts) => TransitionPresentation<any>;   // de @remotion/transitions
```

Claves desconocidas nunca revientan: avisan una vez y caen a un valor seguro (`solid`, `fade`, `clean`, ignorar overlay). Registrar **tras** `bootstrap`: añade UNA línea a `src/film/bootstrap.ts`:
```ts
import './packs/customPack';
```
(`bootstrap.ts` ya importa `builtins`, `katanaPack`, `premiumPack` y `scenesPack` en ese orden; el registro es idempotente por clave: la última gana).

### Contextos que lee una escena (`film/context.tsx`)
- `useFilm()` → `FilmCtx`: `spec`, `timeline`, `fonts {display, body, mono}`, `fps`, `width`, `height`, `u = min(width, height)` (**unidad de todos los tamaños**: `0.095*u` = headline), `bpm`, `fpb` (frames por beat, puede ser fraccional), `ease` (curva de `identity.easing`), `palette {bg, ink, accent, extra[]}`, `safe {x, y, w, h, top, bottom, left, right}` en px, `schemeColors(scheme)`, `color(token, scheme?)` (token = `fg|bg|ink|paper|accent|muted|extra0..|#hex`).
- `useScene()` → `SceneCtx`: `colors {bg, fg, accent, muted, onAccent, ink, paper}` (del `scheme` de la escena), `frames` (duración nominal), `timing {nominalStart, lead, tail, beats…}`, `beatAt(k)` (frame LOCAL del beat k, fraccional OK), `props`, `events {flashes, punches, shakes, glitches, stickers}` (frames locales de los eventos de energía en esa escena).
- `SafeBox`: `<div>` posicionado sobre la safe zone. Todo texto va dentro.
- Frame local 0 = `nominalStart` (la escena se desplaza por el `lead` de la transición): `beatAt(0)` es siempre 0. Los primeros `lead` frames muestran el frame 0 congelado; en la cola, `frame` supera `frames`: **no asumas `frame < frames`** (usa `Math.min`/módulo).

### Plantilla: escena propia verificada con `tsc` (loop periódico)
```tsx
/**
 * packs/customPack.tsx — escena propia «loop-geo»: movimiento = función periódica de la fase del plano.
 * Registrar: añadir `import './packs/customPack';` en src/film/bootstrap.ts
 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {z} from 'zod';
import {registerScene} from '../adapters';
import {SafeBox, useFilm, useScene} from '../context';

const TAU = Math.PI * 2;

const LoopGeo: React.FC<{rings: number; dots: number; turns: number}> = ({rings, dots, turns}) => {
  const frame = useCurrentFrame();           // frame LOCAL: 0 = primer frame nominal de la escena
  const F = useFilm();                       // paleta, fuentes, u = min(ancho, alto), safe zone, fpb
  const S = useScene();                      // colores del scheme, frames, beatAt(k)
  const phase = (frame / S.frames) % 1;      // 0..1; en frame = S.frames vuelve a 0 → bucle sin costura
  const c = S.colors;
  const cx = F.safe.x + F.safe.w / 2;
  const cy = F.safe.y + F.safe.h / 2;
  const R = Math.min(F.safe.w, F.safe.h) * 0.42;
  return (
    <AbsoluteFill>
      <svg width={F.width} height={F.height} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: rings}, (_, i) => {
          const r = (R * (i + 1)) / rings;
          const breathe = 1 + 0.06 * Math.sin(TAU * (phase + i / rings));   // seno: periodo exacto = 1 fase
          return <circle key={i} cx={cx} cy={cy} r={r * breathe} fill="none" stroke={c.fg} strokeWidth={F.u * 0.004} opacity={0.35} />;
        })}
        {Array.from({length: dots}, (_, i) => {
          const a = TAU * (i / dots + turns * phase);                      // `turns` ENTERO → mismo ángulo en 0 y 1
          const r = R * (0.35 + 0.65 * ((i * 7) % dots) / dots);
          return <circle key={i} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r} r={F.u * 0.012} fill={i % 3 === 0 ? F.palette.accent : c.fg} />;
        })}
      </svg>
      <SafeBox />
    </AbsoluteFill>
  );
};

registerScene('loop-geo', {
  component: LoopGeo,
  propsSchema: z.object({rings: z.number().default(5), dots: z.number().default(24), turns: z.number().int().default(1)}),
  defaultDurationBeats: 4,
  description: 'Periodic concentric rings + orbiting dots; first and last frame identical (loop).',
  tags: ['loop', 'abstract'],
  example: {rings: 5, dots: 24, turns: 1},
});
```

Checklist de una escena propia (el sonnet la devuelve rellena):
1. Archivo(s) que posee: `src/film/packs/<nombre>Pack.tsx` (+ componentes en `src/film/packs/<nombre>/`). **No edita** `src/film/*.ts(x)` salvo la línea de `bootstrap.ts`.
2. `propsSchema` con defaults para cada campo; `defaultDurationBeats`; `defaultScheme` si es oscura.
3. Colores y fuentes **solo** vía `useFilm()/useScene()` (nada de HEX sueltos salvo blanco/negro neutros).
4. Tamaños en múltiplos de `F.u`; texto dentro de `F.safe`; `fitText`/ajuste a `safe.w` en titulares.
5. Cada `<filter>` SVG con `useFilterId(prefix)` (`lib/useFilterId.ts`); sin filtros de pantalla completa envolviendo a otros elementos de la composición.
6. Tiempos en **beats** (`S.beatAt(k)`) y en frames de oficio (`oficio-motion.md`), nunca en segundos sueltos.
7. `npm run typecheck` sin errores; stills a `--scale=0.5` en frame 0, mitad, impacto, hold final; validación del spec que la usa sin avisos.

---

## 2. `styles/` — kit base (props con defaults)

| Componente | Archivo | Props (default) |
|---|---|---|
| `BigWordSlam` | `type/` | `words`, `bpm`, `beatsPerWord (1)`, `colors [[bg,fg],…]`, `invertFrames (2)`, `padding (40 px)`, `maxFontSize (900)` |
| `SwissGridSlide` | `type/` | `words`, `cols` (0–11), `color`, `fontSize`, `margin`, `rowGap`, `stagger (2)`, `showGrid`, `gridColor`, `from ('left'|'right')`, `delay` |
| `MaskReveal` | `type/` | `lines`, `fontSize`, `color`, `accent`, `stagger (4)`, `duration (18)`, `weight`, `family`, `delay`, `align` |
| `WordByWord` | `type/` | `words`, `wordsPerCut (1)`, `framesPerCut (12)`, `bg`, `windowBg`, `fg`, `radius`, `windowInset`, `fontSize` |
| `Typewriter` | `type/` | `text`, `charEvery (2)`, `color`, `fontSize`, `cursorColor`, `blinkEvery (8)`, `delay` |
| `TrackingClose` | `type/` | `text`, `subtitle`, `color`, `fontSize`, `from (.3)`, `to (.08)`, `duration (30)`, `delay` |
| `CounterNumber` | `type/` | `from`, `to`, `start`, `duration (45)`, `decimals`, `prefix`, `suffix`, `fontSize`, `color`, `family`, `weight`, `easing (easeOutExpo)`, `locale ('en-US')`, `style` |
| `PaperCut` | `graphic/` | `shapes [{kind:'circle'|'rect'|'tri'|'blob', x, y, size, color, delay, rotate}]` (0–1), `jitter (5)`, `on (2)`, `shadow (true)` |
| `BauhausBuild` | `graphic/` | `colors {circle, bar, tri, line}`, `delay`, `size` |
| `MemphisPop` | `graphic/` | `palette` (4+), `delay`, `shadowColor`, `offset (14)` |
| `RisoLayers` | `graphic/` | `inkA`, `inkB`, `paper`, `misregistration (6)`, `layerA`, `layerB`, `text` |
| `SwissIcons` | `graphic/` | `icons` (`chart|arrow|check|bolt|circle|grid`), `size`, `stroke`, `strokeWidth`, `stagger (6)`, `delay`, `gap` |
| `DataBars` | `ui/` | `data [{label,value}]`, `max`, `color`, `highlightColor`, `fg`, `height`, `width`, `stagger (4)`, `delay`, `suffix`, `prefix` |
| `SaaSCards` | `ui/` | `cards [{title,value,sub}]`, `accent`, `cardBg`, `fg`, `muted`, `tilt (10)`, `stagger (5)`, `clickAt`, `clickCard`, `width`, `gap`, `delay` |
| `DeviceFrame` | `ui/` | `width (520)`, `bezel (16)`, `color`, `screenBg`, `rotate (0)`, `children` |
| `EndCard` | `ui/` | `brandName`, `cta`, `url`, `bg`, `fg`, `accent`, `accentText`, `logo`, `delay` |
| `Clip` | `footage/` | `src`, `objectFit ('cover')`, `objectPosition ('center')`, `playbackRate (1)`, `startFrom` (frames de fuente), `muted (true)`, `speedRamp {slowStart, slowEnd, slowRate .3, rampFrames 6}`, `zine {threshold, dark, light, contrast}`, `grain`, `placeholderSeed` |
| `CameraShake` | `effects/` | `bursts` (frames), `intensity (px)`, `decayFrames (10)`, `speed (1.2)`, `rotation (1.2°)`, `always (0)` |
| `PunchIn` | `effects/` | `frames`, `scale (1.1)`, `decayFrames (8)`, `origin` |
| `FlashCut` | `effects/` | `frames`, `duration (2)` (1–3), `color (#fff)`, `peak (1)` |
| `RGBSplit` | `effects/` | `frames`, `duration (4)`, `offset (14 px)`, `vertical (0)` |
| `Grain` | `effects/` | `opacity`, `size (0.8)`, `blend`, `everyNFrames (1)` |
| `Vignette` | `effects/` | `strength (.6)`, `color (#000)`, `inner (45 %)` |
| `Halftone` | `effects/` | `size (18)`, `dot (5)`, `color`, `angle (45)`, `opacity`, `fade ('none'|'down'|'up'|'radial')`, `blend` |
| `LineBoil` | `effects/` | `scale (6)`, `frequency (.02)`, `everyNFrames (2)` |
| `ZineThreshold` | `effects/` | `threshold (.5)`, `dark (#000)`, `light (#fff)`, `contrast (40)` |
| `StepPrint` | `effects/` | `hold (4)`, `trails (2)`, `trailOpacity (.4)` |
| `SpeedRamp` | `effects/` | `slowStart`, `slowEnd`, `slowRate (.3)`, `rampFrames (6)` · `rampedTime(frame, opts)` |
| `WhipBlur` | `effects/` | `at`, `duration (3)`, `amount (80 px)`, `direction ('x'|'y')` |
| `SafeZoneOverlay`, `getSafeZone(w,h)` | `safeZones.tsx` | debug de zonas seguras (`format`, `opacity .35`) |

`lib/`: `ease` (`easeOutExpo` .16,1,.3,1 · `easeInOutQuart` .76,0,.24,1 · `easeOutBack` .34,1.56,.64,1 · `easeInExpo` .7,0,.84,0 · `easeInOutSine` .37,0,.63,1 · `linear`), `anim(frame, [from,to], [startF,endF], ease)` (con clamp), `springs {snappy, soft, bouncy}`, `decay(frame, at, lengthFrames)`, `decayMulti`; `beat.ts`: `framesPerBeat`, `beatFrame(n,bpm,fps)`, `isOnBeat`, `beatIndex`, `beatProgress`, `cutsFromBeats({bpm,fps,totalFrames,everyNBeats,offsetBeats})` (**nunca `everyNBeats = 0`**: bucle infinito); `transitions.ts`: `fade, slide, wipe, iris, flip, clockWipe, crossZoom, blurSlide, pushCut, none, filmBurn, linearBlur, flashBurn({color}), whipPan({direction, blur 90})`.

## 3. `katana/` — kit Katana (tamaños autorados a 1080 px de ancho; escalan con `width/1080`)

- **`KCamera`** `{cam: CameraSpec, durationInFrames, overscan, style}`; `solveCamera(cam, frame, fps, W, H, dur)`. `CameraSpec`: `frame{z,ax,ay,sx,sy,rot,mirror}`, `zoom{z0=1,z1=1.08}` (ease out3), `push` (0.1/s), `punch{amt .07, d .25 s, curve 2, hits[] frames}`, `ladder{steps [1,1.12,1.24,1.36], beats[]}`, `pan{dx,dy}`, `tilt`, `roll{v rad, rate}`, `handheld{amp 6, hz .7, rot .004, seed 7}`, `shake{amp [16,12], d .25, every 1, at|hits[], seed}`, `stutter{n 3, step 1, from}`, `trail{n 3, step 2, alpha .35}`, `overscan`.
- **Looks** (envuelven `children`): `Xerox{black .13, white .80, grit .42, hard .62, ink [10,10,10], paper [255,255,255], invert, grainEvery 1, source 'photo'|'graphic', seed, cell, keyed: true|KeySpec{hue [300,345], soft 15, sat .25, val .16, dark, light, amt}}`, `Duotone{paper/accent, ink [8,12,4], grit .5, hard .9}`, `Negative`, `Threshold{at .5, grit 0}`, `Levels{black .06, white .94, hard .85}`, `BW{contrast 1.22, brightness 1.04}`, `Grade{preset | filter | layers[{op,color,alpha}]}`, `KLook{look, accent, source}`; `GRADE_PRESETS`: `clean, kawaii, cold-steel, sodium, bleach-bypass, sepia, vivid, noir`.
- **Capas**: `Glint{from [.18,.4], to [.54,.4], r 175, d .28, at, color}`, `Strobe{every 2, color, amt 1, at, d}`, `Leak{color #ff7a2a, color2 #ffd9a0, amt .55, x .85, y .2, r .6, drift .1, seed, op 'screen'}`, `Vignette{v .35, r0 .45, r1 .95, color '0,0,0'}`, `Grain{amt .32, op 'soft-light', mono, cell 2, seed}`, `Dust{n 14, seed, color, ink, every}`, `Border{color #111, w 14, seed, every 2}`, `Letterbox{v .1, top, bottom, color, inFrames 0}`; envolventes: `Outline{r 14, blur 3, dx 16, dy 6, color, alpha .95}`, `Glow{v .14, blur 5}`, `RGBSplit{v 6, at, hits, d .25, angle 0}`, `Invert{at, d, amt 1}`, `Halation{threshold .62, radius 26, strength .55, color #ff7a30}`; `Doodles{density 2 (0–3 → 0/5/10/16), n, seed 1, avoid Rect[], types, colors ['#111'], halo '#fff', size [70,150], boil 3, stagger 2, hits[], burst 3, burstLife 8}`; `KFinish{grade, halation, vignette, grain, dust, border, rgbsplit, flashFrames[]}` (orden grade → halation → vignette → dust → grain → border; suprime halación 3 f tras cada flash).
- **Transiciones**: `kTransition(kind, opts)` y atajos `flashlight, glitch, mosaic, magenta, blurIn, blurOut, white, flash, dip, inkWipe, whip, zoomThrough`; `TOpts {outSec, inSec, k, amt, seed, color, color2, max, from, to, direction, cx, cy}`; `kTiming(kind, fps, opts)`; `T_DURATIONS` (s, [out, in]); `transitionFrames(kind, fps)` → {out, in, total}. En el motor (a 30 fps): flashlight 2+4 f (corte en el 33 %), glitch 2+2, mosaic 1+1 (defecto 4), magenta 3+3, blurIn 0+4, blurOut 15+0, white 1+1 (defecto 4), dip 2+2, inkWipe 6+6, whip 3+3, zoomThrough 3+3.
- **Texto**: `KText{text, anim 'none|pop|slam|fade|grow|type|scramble|stack|wordbeat', t0, t1, pos [.5,.5], size 96, fill #fff, stroke, lw 5, shadow 'dark'|'glow'|false, shadowColor, fontFamily, weight, align 'center', rot, letterSpacing, animD, pop .18, dt .05, sc [1.9,1.2,.92,1.06,1], beats[], beatFrames 15, stagger 4, fadeOut 0, boil 0, alpha 1, maxWidth .88, seed}`; `Graffiti{text|lines, t0, t1, mode 'write'|'slam'|'hold', region 'center'|'left'|'right'|'top'|'bottom'|'full'|'lower'|'title'|'tl'|'tr'|'bl'|'br'|[x0,y0,x1,y1], cap 300, nib .2, nibAngle .7, halo .02, haloColor, ink '#111', echo '#ff3d8b'|null, echoOffset [.03,.03], sc [1.3,.9,1.06,1], rot -.05, slant .1, bounce .11, leading .25, wdur 3}`; `Stickers{n 6, from 0, step 8, starts[], life 36, kinds [star|heart|bolt|flame|crown|smiley|chrome|sparkle], palette, size [200,330], avoid Rect[], maxArea .25, hardAvoid, seed, items[]}`, `planStickers()`, `Sticker`.
- **Energía** (`katana/energy.ts`): `ENERGY_PRESETS`, `generateEnergyPlan({preset, bpm, durationInFrames, fps, seed, phase})`, `measureEnergy(plan)`, `checkEnergy(plan, target, 0.6)`, `planShots`, `planToCamera`.

## 4. `premium/` — kit premium

- **Núcleo** (`premium/core.ts`): `clamp, lerp, smoothstep, prog(frame, start, duration), rng(seed), hash(i, seed, salt), seededShuffle, E {expoOut, expoInOut, quartOut, quartInOut, expoIn, sine, backOut(c=1.2), elasticOut(period .42, amp 1), linear}, bezier, getEase, TOKENS, rgba, mixHex`.
- **Tipo**: `CharAnimator{text, preset 'riseFade|blurIn|slamStack|waveIn|scrambleResolve|splitFlap|elasticPop|trackingIn', delay 0, stagger 2, duration 18, order 'forward|reverse|center|edges|random', seed 1, from, to, ease, scramble, outAt, fontSize, fontFamily, fontWeight, color, lineHeight, align, letterSpacing, style}` (`charPresets`: riseFade 2 f/20 f · blurIn 2/22 · slamStack 3/10 · waveIn 2/26 · scrambleResolve 2/22 · splitFlap 3/20 · elasticPop 3/30 · trackingIn 1/34), `KineticHeadline{text '*énfasis*' + '\n', start 0, lineStagger 5, wordStagger 2, duration 22, fontSize 130, lineHeight .98, fontWeight 800, color, emphasisColor, emphasisFont, tracking '-0.035em', outAt, overshoot 1}`, `Highlighter{start 0, duration 16, color, textColor, skew -8, padX .14em, double true, blend, from}`.
- **Formas**: `TrimPath{d|paths, viewBox, stroke, strokeWidth 6, delay, duration 30, ease, overshoot .05, tail, glow, progress, fill, outAt}`, `Morph{paths (≥2 cerrados), size 400, start, morphFrames 22, holdFrames 14, loop, ease, fill, rotate, wobble .04}` + `shapePaths {circle, star, hex, squircle, diamond, plus}`, `LiquidBlob{size 600, color|gradient[a,b], amp .18, speed .045, points 9, seed 3, start, popFrames 24, highlight, stroke, blur}` (+ `blobPath()`), `BurstLines{at, x, y, count 56, innerR 140, outerR 1300, width 14, duration 11, color, opacity .9, seed 5}`, `GridSystem{cols 12, rows 6, margin 64, color, accent, lineWidth, start, stagger 2, duration 24, marks, labels, frameBorder, focusCol, focusRow, outAt}`, `HUD{size 720, color, accent, start, rotationSpeed .35, value 87, unit '%', label, readouts[], outAt}`.
- **Luz**: `LightSweep{start, duration 10, angle 20, bandWidth .28, color, intensity .85, blend, variant 'overlay'|'text', repeatEvery}`, `Glow`/`Bloom{threshold .55, radius 28 (Bloom 22), intensity 1.1, tint, pad, enabled, radius2, mix .6}`, `ChromaticAberration{amount 3 px, impacts[], spike 10, decay 6, enabled}` (renderiza 3×), `DepthOfField{focus .5, maxBlur 24, range .6}` + `DOFLayer{depth}`, `LensFlareStreak{source, start, duration 28, length 1500, color, intensity}`.
- **Partículas**: `Particles{count 120, bursts[], x, y, area, angle -90, spread 360, speed [200,900], gravity 900, drag 1.6, life [.7,1.6], size [4,12], colors, shape 'dot'|'spark'|'square'|'confetti', spin, fade .35, seed, opacity, blend}`, `Sparks{at, x, y, count 70, power 1, colors, seed 9, ring, flash, gravity 1100, ringRadius 420}`, `DustMotes{count 90, shaft{angle 24, width 520, x, intensity .5}, showShaft, color, seed 2, drift 26, speed .012, size [1.5,6]}`.
- **Cámara**: `Parallax2_5D{layers [{z, children, blur, opacity, x, y, scale}], camera{dolly[a,b], truck, pedestal, orbit, roll, start, duration 60, ease}, perspective 1400, focusZ 0, focusTo, aperture .9, maxBlur 26, pivotZ -600, compensate, dof}`, `MotionBlurWrap{samples 10, shutterAngle 180, enabled}` (costo ∝ samples; **no envolver ThreeCanvas**).
- **3D (GL)**: `Text3D{text, width, height, color, rim, keyLight, metalness .55, roughness .28, size 1.2, depth .42, bevel .035, stagger 3, start, duration 70, camera Cam3D, env, tilt .08}`, `ProductTurntable3D{children, width, height, bg, accent, body, spin 220, startAngle -30, start, duration 110, camera, objectScale 1}` (**sustituye `children` por tu `<mesh>`/GLB**), `FloatingCards3D{cards, width, height, bg, accent, start, stagger 4, duration 70, camera, spread 1}`, `FrameCamera`/`Cam3D{dolly, orbit, height, target, fov 34, start, duration, ease}`. Reglas: `ThreeCanvas` de `@remotion/three`, luces explícitas, **nunca `useFrame()`**, todo desde `useCurrentFrame()`, geometría low-poly, `<Sequence layout="none">` dentro del canvas.
- **Transiciones** (presentaciones de `@remotion/transitions`; `makePresentation(Body)` para crear nuevas): `liquidWipe{origin, blobs 5, rimColor, rim, rimWidth 110, seed 7, wobble .13}`, `shapeMaskReveal{shape 'circle'|'rect'|'diamond'|'star'|'path', origin, path, pathBox, ring, ringColor, ringWidth 10, rotate, radiusBias}`, `shatterTransition{cols 5, rows 3, impact, seed 11, power 1, gravity 1400, triangles, gap}` (≤ 24 fragmentos: cada uno re-renderiza la escena), `slicedSlide{slices 8, vertical, stagger .06, alternate, from, dim .5, overshoot .04}`, `zoomThrough{point, scaleOut 9, scaleIn .35, blur 26, flash .6, tint}`, `lightLeakPresentation`, `LightLeakOverlay{progress|start+duration, intensity .9, colors, seed 4, peak .45}`.

## 5. Ejemplos de registro (otras superficies)

```ts
// overlay 'layer' (dibuja encima) — spec: "scanlines:0.6"  o  {"key":"scanlines","params":{"every":4}}
registerOverlay('scanlines', ({intensity, params}) => <ScanLines gap={params?.every ?? 4} opacity={0.25 * intensity} />);
// overlay 'wrap' (procesa la escena) — recibe children
registerOverlay('softfocus', ({intensity, children}) => <AbsoluteFill style={{filter: `blur(${2 * intensity}px)`}}>{children}</AbsoluteFill>, {mode: 'wrap'});
// transición con duración y punto de corte propios
registerTransition('myWipe', (o) => wipe({direction: o.index % 2 ? 'from-left' : 'from-right'}), {linear: false, defaultFrames: () => 8, cutAt: () => 0.5});
// look
registerLook('teal-orange', ({children}) => <AbsoluteFill style={{filter: 'contrast(1.1) saturate(1.2) hue-rotate(-8deg)'}}>{children}</AbsoluteFill>, {scope: 'all'});
// animación de texto
registerTextAnim('rise3', ({content, style, frame, ease}) => <div style={{...style, opacity: Math.min(1, Math.max(0, frame / 6)), transform: `translateY(${(1 - ease(Math.min(1, Math.max(0, frame / 12)))) * 0.5}em)`}}>{content}</div>);
```
Cuidado con `scope: 'all'` en un look: se aplica a **todas** las escenas (como los `grade:*`); con `'footage'` solo a las `lookable` o a las que lo piden con `scenes[].look`.
Cuidado con overlays `wrap` que usan filtros SVG de pantalla completa: ver `SKILL.md §16` (bug de duplicación en renders concurrentes).
