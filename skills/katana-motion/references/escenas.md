# Catálogo de escenas (`scenes[].type`)

31 escenas + `end-card` automática (32 claves registradas) (lista viva: `knownKeys().scenes`; el validador avisa de cualquier clave desconocida y cae a `solid`). Cada escena lee paleta, fuentes, safe zone y rejilla de beats del contexto: **no se pasan colores por escena**, se elige `scheme` (`base | light | dark | accent`) o se tokeniza (`accent`, `fg`, `bg`, `extra0…`).

Convenciones de esta página:
- **Props**: tipo = default. Todas las props son opcionales (el schema aporta defaults); props inválidas → aviso y se usan los defaults.
- **Beats rec.**: duración recomendada en beats (cuantizada a 0.5). Siempre escribe `beats` explícito en el spec: así el cálculo de energía y la rejilla no dependen de defaults.
- **Energía**: nivel (`calma/media/alta/katana`) en que la escena rinde bien.
- **Estilos**: IDs del catálogo de `director-motion` (M#.#) que sirve, y la clave de `estilos.md`.
- Los textos de `scenes[].text` se dibujan **encima** de cualquier escena (roles `headline/sub/tag/cta`).
- `beat` dentro de props = beats locales de la escena (0 = primer frame de la escena).

- `reframe` (campo de `scenes[]`, no prop): `full` (imagen: footage, zine, aura, paper-cut, bauhaus, memphis, riso), `mild` (texto/UI, defecto), `off` (`photo-series`). Define cómo se re-encuadra la escena en los sub-cortes de energía; sobrescríbelo con `"reframe":"off"` si estorba.

**Mejoras de legibilidad del motor:** se añade un *scrim* (velo) automático tras el texto en escenas de footage/sujeto/foto; `strobe` está limitado (2 frames sueltos, alpha ≤ 0.6); los flashes de energía a ≤ 5 frames de una transición de tipo flash se descartan (sin apilar); las transiciones Katana duran ≥ 3 frames.

Escenas con **GL** (`text3d-title`, `product-3d`, `cards-3d`): renderizan con three.js; necesitan `--gl=angle` (probar `swangle` o `egl` si falla) y son lentas en headless: borradores a `--scale=0.5`.

---

## A. Tipografía cinética

### `hook-word-slam` — una palabra gigante por beat
- Props: `words: string[] = ['STOP','SCROLLING']`, `beatsPerWord: number = 1` (0.5 válido), `bleed: boolean = false`, `blocks: boolean = false`.
- Beats rec.: `words.length × beatsPerWord` (mín. 1). Energía: alta–katana. Estilos: M1.2, M7.3; `poster-slam`, `flash-cut-beat`.
- Detalle: BigWordSlam escala 130→100 % en 4 f. **Por defecto (`blocks:false`)** el fondo se queda en el color de la escena, el texto alterna ink/acento y solo hay un destello de inversión de **1 frame** al cambiar de palabra (ninguno en la primera, para que el frame 0 no sea blanco). Con `blocks:true` vuelven los bloques de color a pantalla completa (`[bg/fg] → [accent/onAccent] → [fg/bg]`, inversión de 2 f): cada uno sostiene medio segundo de lima/crema y en una pieza oscura se lee como pantalla blanca parpadeante. Con `bleed:false` la palabra se encaja para que ni el slam (130 %) ni el punch global (≈ 110 %) salgan del cuadro; `bleed:true` rompe márgenes a propósito.
- Una palabra por beat a 150 bpm = 12 f: usa palabras de ≤ 8 letras.
```json
{"id":"hook","type":"hook-word-slam","beats":4,"props":{"words":["STOP","SCROLLING","HEAR","THIS"],"beatsPerWord":1},"scheme":"base"}
```

### `kinetic-swiss` — retícula suiza
- Props: `mode: 'grid'|'statement' = 'grid'`, `words: string[] = ['MAKE','IT','MOVE']`, `lines: string[] = ['One idea.','Every beat.']`, `accentDot: boolean = true`, `cols?: number[]` (columna inicial 0–11 por palabra), `fontScale: number = 1`.
- Beats rec.: 4. Energía: media. Estilos: M1.1; `swiss-kinetic`.
- `grid`: palabras que deslizan por una rejilla de 12 columnas (stagger 2 f, expo-out); `statement`: regla + líneas con máscara + regla (lectura de una frase). El punto de acento entra con overshoot en la esquina superior derecha de la safe zone.
```json
{"id":"grid","type":"kinetic-swiss","beats":4,"props":{"mode":"grid","words":["FORM","FOLLOWS","RHYTHM"],"accentDot":true}}
```

### `manifesto` — 1–2 palabras por corte en una ventana redondeada
- Props: `words: string[] = ['WE','BUILD','THINGS']`, `wordsPerCut: number = 1`, `beatsPerCut: number = 1`, `accentLast: boolean = true`.
- Beats rec.: `ceil(words/wordsPerCut) × beatsPerCut`. Energía: media–alta. Estilos: M1.5; `manifesto-window`.
- Último corte cambia al color de acento si `accentLast`.
```json
{"id":"manifesto","type":"manifesto","beats":4,"props":{"words":["WE","DESIGN","FOR","MOTION"],"beatsPerCut":1,"accentLast":true},"transitionIn":{"type":"wipe","durationFrames":6}}
```

### `typewriter` — terminal con cursor
- Props: `lines: string[] = ['npx make-film "your idea"']`, `prompt: string = '$ '`, `title: string = 'terminal'`.
- Beats rec.: 4–6 (el tecleo ocupa el 70 % de la escena). Energía: media. Estilos: M1.3; `typewriter-terminal`. `defaultScheme: dark`.
- El prompt solo se antepone a la primera línea. Líneas largas reducen el tamaño de fuente (ajuste automático al ancho).
```json
{"id":"cmd","type":"typewriter","beats":4,"props":{"lines":["stackwise deploy --all","> 214 services synced in 3.2s"],"prompt":"$ ","title":"stackwise — zsh"}}
```

### `luxury-title` — cierre serif con tracking
- Props: `text: string = 'MAISON'`, `subtitle: string = ''`.
- Beats rec.: 2–4. Energía: calma. Estilos: M1.6, M8.3; `luxury-tracking`. Pide `fonts.display` serif (Playfair Display) y `easing: sineInOut`.
- Tracking +18 % → +8 % con fade en ≥ 24 f, dos filetes de acento. Texto largo se reduce (`safe.w / (len × 0.97)`).
```json
{"id":"title","type":"luxury-title","beats":2,"props":{"text":"MAISON VEL","subtitle":"Paris — Est. 1962"},"transitionIn":{"type":"fade","durationFrames":12}}
```

### `kinetic-headline` — titular enmascarado con énfasis
- Props: `text: string = 'Ship the\n*future*, faster.'`, `label: string = ''`, `grid: boolean = true`.
- Beats rec.: 4. Energía: media–alta. Estilos: M1.1, M1.2 (editorial); `kinetic-headline`.
- `*palabra*` = énfasis (color de acento + pop). `\n` = línea nueva (cada línea sube desde una máscara, stagger de línea 5 f, de palabra 2 f). `label` = etiqueta con marcador (Highlighter) que barre a partir del beat 1.5. `grid:true` dibuja la retícula detrás.
```json
{"id":"head","type":"kinetic-headline","beats":4,"props":{"text":"Less noise,\n*more* signal.","label":"v2.0 live","grid":true}}
```

### `lyric-wordbeat` — letra, una palabra por beat
- Props: `lines: string[] = ['feel the','beat drop']`, `beatsPerLine: number = 2`, `perBeat: number = 1` (palabras por beat; 2 = una cada medio beat), `srcs: string[] = []` (fotos de `public/` como fondos duotono que cambian con las líneas; diseño en capas: fondo + palabra).
- Beats rec.: `lines.length × beatsPerLine`. Energía: alta–katana. Estilos: M1.5, M7.3; `lyric-wordbeat`.
- Contorno + sombra dura; líneas alternan `fg` / `accent`. El texto **debe** ser la letra aportada por el usuario (nunca inventar letras de canciones reales).
```json
{"id":"lyric","type":"lyric-wordbeat","beats":6,"props":{"lines":["feel the","beat drop","right now"],"beatsPerLine":2,"perBeat":1}}
```

### `shatter-impact` — palabra + golpe
- Props: `word: string = 'BOOM'`, `impactBeat: number = 0.5`.
- Beats rec.: 2. Energía: alta–katana. Estilos: M7.4, M1.2; `impact-shatter`.
- Líneas de ráfaga (BurstLines), chispas y un pico de aberración cromática en el beat del impacto; la palabra llega con escala 1.35→1 (expo-out, 5 f). Úsala una vez, como pico de la pieza.
```json
{"id":"hit","type":"shatter-impact","beats":2,"props":{"word":"DROP","impactBeat":0.5},"transitionIn":{"type":"glitch","durationFrames":4}}
```

---

## B. Datos y UI

### `counter-stat` — métrica héroe
- Props: `value: number = 100`, `from: number = 0`, `prefix: string = ''`, `suffix: string = ''`, `decimals: number = 0`, `label: string = 'users'`, `caption: string = ''`, `align: 'left'|'center' = 'left'`, `numberColor: 'accent'|'fg' = 'accent'`.
- Beats rec.: 4. Energía: media–alta. Estilos: M9.3, M1.2 (hook H10 «dato que golpea»); `data-counter`.
- El número cuenta con expo-out durante el 60 % de la escena; barra de acento y etiqueta con máscara. **La cifra debe venir del usuario**; sin dato real, no se usa esta escena.
```json
{"id":"stat","type":"counter-stat","beats":4,"props":{"value":40,"suffix":"h","label":"of battery. One charge.","caption":"RIVEN R1 / lab tested","align":"left"}}
```

### `data-bars` — barras
- Props: `data: {label:string, value:number}[]` (3 barras de ejemplo), `title: string[] = []`, `prefix: string = ''`, `suffix: string = ''`.
- Beats rec.: 4. Energía: media. Estilos: M9.3; `data-bars`.
- Barras con overshoot y valor exacto contando; la barra máxima va en acento; hasta ~6 barras caben bien.
```json
{"id":"growth","type":"data-bars","beats":4,"props":{"title":["Deploys per week"],"data":[{"label":"W1","value":12},{"label":"W2","value":28},{"label":"W3","value":47},{"label":"W4","value":71},{"label":"W5","value":96}]}}
```

### `saas-cards` — tarjetas de UI + cursor
- Props: `cards: {title,value,sub?}[]` (2 de ejemplo), `layout: 'stack'|'split' = 'stack'`, `clickCard: number = 1`, `clickBeat: number = 3`, `deviceTitle: string = 'Today'`.
- Beats rec.: 6–8. Energía: media. Estilos: M9.2; `saas-ui`. `defaultScheme: dark`.
- Tarjetas con inclinación 3D (8–12°), stagger 5 f, cursor que hace click en `clickBeat`. `split` añade un marco de teléfono (para 16:9). Datos de UI **del cliente**, nunca inventar capturas de productos reales.
```json
{"id":"cards","type":"saas-cards","beats":8,"props":{"layout":"split","cards":[{"title":"Deploys","value":"1,284","sub":"+22% this week"},{"title":"Uptime","value":"99.99%","sub":"30 days"}],"clickCard":1,"clickBeat":4}}
```

### `hud-stat` — dial HUD
- Props: `value: number = 87`, `unit: string = '%'`, `label: string = 'SYSTEM ONLINE'`, `readouts: string[] = []` (líneas mono pequeñas).
- Beats rec.: 4. Energía: media–alta. Estilos: M9.1; `hud-data`. `defaultScheme: dark`.
- Anillos rotando a velocidades distintas, 72 ticks, cifra contando. Para ambientes tech; con `readouts` pon datos reales, no relleno.
```json
{"id":"hud","type":"hud-stat","beats":4,"props":{"value":99,"unit":"%","label":"UPTIME","readouts":["REGION EU-W","P95 41 ms"]}}
```

### `cards-3d` — tarjetas flotando en 3D (GL)
- Props: `cards: {title,value,sub?}[]` (3 de ejemplo).
- Beats rec.: 6. Energía: media. Estilos: M9.2, M9.4; `floating-ui-cards`. `defaultScheme: dark`. **GL.**
- Dolly + órbita suave; las tarjetas traseras más tenues (profundidad atmosférica). Las caras son canvas 2D con fuente de sistema.
```json
{"id":"cards3d","type":"cards-3d","beats":6,"props":{"cards":[{"title":"REVENUE","value":"$2.4M","sub":"+18% vs last month"},{"title":"USERS","value":"84,310","sub":"live now"},{"title":"LATENCY","value":"41 ms","sub":"p95"}]}}
```

---

## C. Gráficos

### `paper-cut` — recortes de papel (Saul Bass)
- Props: `shapes?: {kind:'circle'|'rect'|'tri'|'blob', x, y, size, color?='accent', delay?, delayBeat?, rotate?, aspect?}[]` (coordenadas 0–1 **dentro de la safe zone**; `size` fracción; `color`: `accent|fg|bg|extra0…|#hex`). Sin `shapes` usa un preset de 4 formas.
- Beats rec.: 3–4. Energía: calma–media (cadencia «a doses», cada 2 f). Estilos: M2.1, M8.1; `paper-cut`. Pide `palette.extra` con 2 colores.
```json
{"id":"cutouts","type":"paper-cut","beats":3,"props":{"shapes":[{"kind":"circle","x":0.5,"y":0.4,"size":0.62,"color":"accent","delayBeat":0},{"kind":"rect","x":0.42,"y":0.74,"size":0.34,"aspect":2.0,"rotate":-8,"color":"fg","delayBeat":0.5},{"kind":"tri","x":0.74,"y":0.62,"size":0.34,"rotate":12,"color":"extra0","delayBeat":1}]}}
```

### `bauhaus` · `memphis` — composiciones geométricas
- Props: ninguna (`{}`). Beats rec.: 3–4. Estilos: M2.2 / M2.3; `bauhaus-build`, `memphis-pop`.
- `bauhaus` (círculo + barra + triángulo en paleta; `extra0` colorea el triángulo); `memphis` (formas rebotando con sombra dura; usa `palette.extra[0..2]`).
```json
{"id":"build","type":"bauhaus","beats":4,"props":{},"transitionIn":{"type":"slide","durationFrames":8}}
```

### `riso` — dos tintas con desregistro
- Props: `text: string = 'RISO'`. Beats rec.: 4. Estilos: M2.5; `riso-print`. Tinta A = acento, tinta B = `palette.extra[0]` (o `fg`), papel = `bg`.
```json
{"id":"riso","type":"riso","beats":4,"props":{"text":"PRINT"}}
```

### `icons` — iconos de trazo que se dibujan
- Props: `icons: string[] = ['chart','arrow','check','bolt']` (`chart|arrow|check|bolt|circle|grid`), `labels: string[] = []`.
- Beats rec.: 3–4. Estilos: M2.4; `swiss-icons`. 3–4 iconos; etiquetas mono bajo cada uno.
```json
{"id":"features","type":"icons","beats":3,"props":{"icons":["bolt","grid","check","chart"],"labels":["Instant","Unified","Safe","Visible"]},"scheme":"light"}
```

### `morph-logo` — morph de formas + marca
- Props: `shapes: string[] = ['circle','star','hex','squircle']` (claves de `shapePaths`: `circle|star|hex|squircle|diamond|plus`), `brand: string = ''` (vacío = `endCard.brand`), `tagline: string = ''`.
- Beats rec.: 4. Energía: media. Estilos: M10.x / M2.2; `morph-logo`. Es un morph de formas genéricas; **no sustituye el logo real** (para el logo real usa `endCard.logoSrc`).
```json
{"id":"mark","type":"morph-logo","beats":4,"props":{"shapes":["circle","star","squircle"],"tagline":"make things move"}}
```

### `liquid-hero` — blobs líquidos + titular
- Props: `text: string = 'FLOW'`, `preset: string = 'blurIn'` (preset de CharAnimator: `riseFade|blurIn|slamStack|waveIn|scrambleResolve|splitFlap|elasticPop|trackingIn`).
- Beats rec.: 4. Energía: media. Estilos: M4.3, M1.4; `liquid-hero`. Blobs con degradado `accent → extra0`.
```json
{"id":"flow","type":"liquid-hero","beats":4,"props":{"text":"MAKE IT FLOW","preset":"blurIn"}}
```

### `grid-intro` — retícula que se dibuja + titular
- Props: `text: string = 'THE GRID'` (acepta `\n`), `sub: string = ''`.
- Beats rec.: 4. Energía: media. Estilos: M1.1, M9.1; `grid-intro`. Titular `slamStack` por glifo, subrayado y esquinas con TrimPath.
```json
{"id":"grid","type":"grid-intro","beats":4,"props":{"text":"BUILD ON\nTHE GRID","sub":"design system 3.0"}}
```

---

## D. Premium 3D / profundidad / acabado

### `text3d-title` — título extruido (GL)
- Props: `text: string = 'MOTION'`, `tilt: number = 0.08`.
- Beats rec.: 4. Energía: media. Estilos: M4.1; `title-3d`. `defaultScheme: dark`. **GL.**
- Texto con bisel, luz clave cálida + borde de acento, cámara que empuja y yaw −28°→0°. Tipografía = helvetiker bold embebida (no usa `identity.fonts`). Texto corto (≤ 12 caracteres).
```json
{"id":"title3d","type":"text3d-title","beats":4,"props":{"text":"LUMEN","tilt":0.08}}
```

### `product-3d` — turntable de producto (GL)
- Props: `src?: string` (imagen en `public/`, se mapea como cartel en una tarjeta 3D), `spin: number = 220` (grados).
- Beats rec.: 6. Energía: calma–media. Estilos: M4.1, M4.2; `product-hero`. `defaultScheme: dark`. **GL.**
- Sin `src` muestra un dispositivo de placeholder: **no es el producto del cliente**; úsalo solo para ritmo y decláralo. Con `src` (foto real del producto, idealmente con fondo transparente o de color liso) se ve el cartel con borde de acento. No hay carga de modelos GLB desde el spec: eso es una escena propia (`componentes.md`).
```json
{"id":"hero","type":"product-3d","beats":6,"props":{"src":"brand/product.png","spin":220}}
```

### `parallax-stack` — profundidad 2.5D
- Props: `text: string = 'DEPTH'`, `src?: string` (imagen o video en una capa intermedia).
- Beats rec.: 4. Energía: media. Estilos: M5.1, M8.3; `parallax-depth`. Cámara que hace dolly + truck sobre 4 capas con desenfoque por profundidad, polvo en un haz de luz y un barrido de luz en el beat 1.
```json
{"id":"depth","type":"parallax-stack","beats":4,"props":{"text":"DEPTH","src":"brand/photo.jpg"}}
```

### `particles-finale` — remate con partículas
- Props: `text: string = 'THANK YOU'`, `bursts: number[] = [0,1,2]` (beats locales de cada ráfaga).
- Beats rec.: 4. Energía: alta. Estilos: M10.1, M7.3; `particles-finale`. `defaultScheme: dark`. Confeti + chispas con Bloom. Úsalo como payoff **una vez**, no como relleno.
```json
{"id":"finale","type":"particles-finale","beats":4,"props":{"text":"WE DID IT","bursts":[0,1.5,3]}}
```

---

## E. Edits Katana (footage / fotos)

Los clips y fotos se refieren por ruta relativa a `public/` (`staticFile`). Sin `src` todas pintan un **placeholder generado**: sirve para validar ritmo, **no se entrega**.

### `footage` — clip con in-point, rate, rampa y montaje
- Props: `src?: string`, `inSec: number = 0`, `rate: number = 1`, `cutEveryBeats: number = 0` (0 = plano continuo), `inPoints: number[] = []` (segundos de origen por segmento; cicla), `fit: 'cover'|'contain' = 'cover'`, `ramp?: {startBeat, endBeat, rate=0.3}` (speed ramp; **solo con `cutEveryBeats: 0`**).
- Beats rec.: 3–6. Energía: media–katana. Estilos: M7.5 (rampa), M7.3, M5.2 con `look`; `footage-ramp`, `flash-cut-beat`. `defaultScheme: dark`, `lookable: true` (recibe `identity.look`).
- Sin `inPoints`, cada segmento arranca en `inSec + i × cutEveryBeats × (60/bpm) × rate`. El audio del clip se descarta (`muted`); la música va en `music`. El slow-mo es escalonado (frames repetidos): para cámara lenta suave, interpolar el clip antes con ffmpeg (`minterpolate`) o generarlo a más fps.
```json
{"id":"feature","type":"footage","beats":4,"props":{"src":"clips/S02_hero.mp4","cutEveryBeats":2,"inPoints":[3,5.5]},"transitionIn":{"type":"whipPan","durationFrames":8},"camera":{"zoom":[1,1.15],"handheld":5}}
```

### `zine-footage` — footage fotocopiado
- Props: igual que `footage` salvo `fit`/`ramp`, más `lightKey: 'accent'|'paper' = 'accent'`, `doodles: boolean = true`.
- Beats rec.: 4–6, un corte por beat. Energía: alta–katana. Estilos: M5.2; `zine-xerox`. Umbral que varía por corte (0.5/0.42/0.58), duotono tinta→acento, círculo y marco dibujados a mano con boil.
```json
{"id":"montage","type":"zine-footage","beats":6,"props":{"src":"clips/S01_hook.mp4","cutEveryBeats":1,"inPoints":[0.5,2,3.5,5,1.2,4.2],"doodles":true},"transitionIn":{"type":"flashBurn","durationFrames":6}}
```

### `zine-subject` — sujeto xerox con doodles, stickers y graffiti
- Props: `src?: string` (foto o clip), `inSec: number = 0`, `tag: string = 'NEW'` (texto graffiti), `doodles: number = 2` (densidad 0–3 → 0/5/10/16 marcas), `stickers: boolean = true`, `look: 'xerox'|'duotone' = 'xerox'`, `paper: string = 'extra0'` (token de color del papel/fondo del xerox).
- Beats rec.: 4. Energía: alta–katana. Estilos: M5.2, M5.4; `zine-subject`. `defaultScheme: dark`, `noLook` (el look va dentro).
- Los stickers salen de las ráfagas del plan de energía (si hay) o de tres golpes en el beat 1; garabatos y stickers evitan el rectángulo central (sujeto). Xerox aplasta caras si el primer plano es medio: si pasa, usa `look:'duotone'`.
```json
{"id":"zine","type":"zine-subject","beats":4,"props":{"src":"clips/S02_hero.mp4","tag":"DROP","doodles":2,"stickers":true,"look":"xerox"}}
```

### `aura-subject` — sujeto aspiracional (edit «aura»)
- Props: `src?: string`, `inSec: number = 0`, `push: number = 0.08` (zoom lento añadido), `glintBeat: number = 1`, `halation: number = 0.45` (0 = sin bloom).
- Beats rec.: 4–6, planos largos. Energía: media–alta. Estilos: M7.1; `aura-edit`. `defaultScheme: dark`, `lookable`.
- Empuje lento con deriva, fuga de luz del color de acento, destello en `glintBeat` y viñeta ligera.
```json
{"id":"aura","type":"aura-subject","beats":6,"props":{"src":"clips/S01_hook.mp4","push":0.08,"glintBeat":2,"halation":0.45}}
```

### `photo-series` — serie fotográfica a cámara fija
- Props: `srcs: string[] = []` (imágenes en `public/`), `count: number = 6` (variantes de placeholder si no hay `srcs`), `step: number = 2` (frames por imagen en la ráfaga), `burst: number = 6` (frames que dura la ráfaga en cada beat).
- Beats rec.: 4. Energía: katana. Estilos: M7.6; `photo-series`. `defaultScheme: dark`, `lookable`.
- En cada beat las imágenes cambian cada `step` frames durante `burst` frames y luego se mantienen. Genera 8–16 imágenes con el **mismo encuadre** cambiando un detalle (Higgsfield imagen) y pásalas en `srcs`.
```json
{"id":"series","type":"photo-series","beats":4,"props":{"srcs":["series/p01.png","series/p02.png","series/p03.png","series/p04.png","series/p05.png","series/p06.png"],"step":2,"burst":6}}
```

---

## F. Estructurales

### `end-card` (automática)
No se declara en `scenes[]`: se añade sola con `endCard {brand, cta, url, logoSrc?, beats=4, transitionIn=fade 8 f}`. Logo real en `public/` → `logoSrc`; sin logo, la marca se compone en tipografía con un punto de acento. Respeta la safe zone; no recibe looks.

### `solid` — fondo + texto
Fondo del `scheme`; el contenido lo llevan `text[]`. Es también el fallback de cualquier tipo desconocido. Útil para frases de transición («y entonces…») con `kinetic`/`char:*`.
```json
{"id":"beat","type":"solid","beats":2,"scheme":"accent","text":[{"content":"Y ENTONCES,","role":"headline","anim":"char:slamStack","at":{"beat":0},"align":"center","pos":"center"}]}
```

---

## Matriz rápida: qué escena para qué trabajo

| Quiero… | Escena |
|---|---|
| Gancho de palabra gigante | `hook-word-slam`, `shatter-impact` |
| Frase de marca | `manifesto`, `kinetic-headline`, `luxury-title`, `kinetic-swiss(statement)` |
| Cifra / dato | `counter-stat`, `data-bars`, `hud-stat` |
| Producto digital | `saas-cards`, `cards-3d`, `typewriter`, `hud-stat` |
| Producto físico | `product-3d` (con foto real), `parallax-stack`, `footage` |
| Marca / logo | `morph-logo`, `grid-intro`, end card con `logoSrc` |
| Montaje de clips a ritmo | `zine-footage`, `footage`, `photo-series`, `zine-subject`, `aura-subject` |
| Letra / lyric | `lyric-wordbeat`, `hook-word-slam` |
| Remate | `particles-finale`, end card |
| Gráfico de estudio | `paper-cut`, `bauhaus`, `memphis`, `riso`, `icons`, `liquid-hero` |
