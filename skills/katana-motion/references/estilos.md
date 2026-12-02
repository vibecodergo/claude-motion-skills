# Catálogo de estilos (36 estilos · 6 familias)

Cada estilo trae: **look** (qué se ve), **firma de movimiento** (curvas, stagger en frames, cadencia, cortes/s), las **claves exactas** del motor (escena / look / overlay / transición / textAnim) y un **fragmento de FilmSpec** listo para pegar. Un fragmento es un trozo de spec (`identity`, `music`, `scenes`); se completa con `meta`, `endCard` y la línea del truco propia (`identity.trickLine`, que **cada pieza escribe de nuevo**: aquí va una de ejemplo).

Notas de lectura:
- `f` = frames @30 fps. Con 120 bpm 1 beat = 15 f, con 150 bpm = 12 f, con 90 bpm = 20 f, con 60 bpm = 30 f.
- «cortes/s» cuenta cortes de escena + internos (palabra por beat, `cutEveryBeats`).
- IDs **M#.#** = catálogo de `director-motion` (`skills/director-motion-*` del repositorio, 48 estilos); «—» = estilo sin equivalente generativo.
- Los textos de los fragmentos son **ejemplos**: sustituir por el copy del usuario. Los `src` apuntan a `public/`; los de ejemplo (`clips/…`) no existen: sin archivo la escena pinta un placeholder.
- Combinar: **1 estilo principal + 1 secundario** por pieza, nunca más (polinización cruzada: un estilo de movimiento + una referencia de otra disciplina + el motivo).

Índice → A Katana (1–9) · B Tipografía cinética (10–17) · C Premium 3D / producto (18–22) · D Gráficos (23–28) · E UI y datos (29–33) · F Loops / abstractos (34–36)

---

# A · EDITS KATANA

## 1. Aura edit — `aura-edit` · M7.1
- **Look:** estudio high-key casi blanco, sujeto inmóvil y seguro, destello puntual, halación cálida, sin grano.
- **Movimiento:** `push` 0.08 sobre 6 beats (sine in-out), deriva sinusoidal ±0.8 % del lado menor; glint en el beat 2; cortes lentos (planos de 6 beats ≈ 0.3 cortes/s a 100 bpm), un flash de 2 f en el drop. Energía **media** (Alta si hay drop).
- **Claves:** escena `aura-subject`; look `grade:bleach-bypass` (o `clean`); overlays `vignette:0.5`, `leak:0.6`; transición `flashlight` 6 f; texto `fade`/`tracking`.
```json
{"identity":{"trickLine":"The trick is one motionless subject and a single flash on the drop so that confidence reads as stillness.","palette": {"bg":"#F3F2EE","ink":"#0D0D0F","accent":"#BC7900","extra":["#3030E8"]},"fonts":{"display":"Inter","body":"Inter","mono":"Space Mono"},"easing":"sineInOut","texture":{"grain":0,"halation":0.35,"vignette":0.3,"chroma":0},"look":"clean"},
 "music":{"bpm":100,"energy":"media"},
 "scenes":[
  {"id":"aura1","type":"aura-subject","beats":6,"props":{"src":"clips/S01_hero.mp4","push":0.08,"glintBeat":2,"halation":0.45},"overlays":["vignette:0.5","leak:0.6"],"text":[{"content":"UNBOTHERED","role":"headline","anim":"tracking","at":{"beat":2},"pos":"bottom","align":"left"}]},
  {"id":"aura2","type":"aura-subject","beats":4,"props":{"src":"clips/S02_low.mp4","push":0.06,"glintBeat":1},"transitionIn":{"type":"flashlight","durationFrames":6}}]}
```

## 2. Zine fotocopiado — `zine-xerox` · M5.2 (firma Katana)
- **Look:** blanco/negro duro con un solo acento ácido; contorno que hierve; garabatos; sin gradientes.
- **Movimiento:** **un corte por beat**, umbral que varía por corte (0.5/0.42/0.58), doodles con boil cada 2–3 f, stickers en ráfagas de 3 f. A 120 bpm = 2 cortes/s (Alta); a 150 bpm 2.5/s; para Katana real, `cutEveryBeats: 0.5`.
- **Claves:** `zine-footage` (umbral propio) o `zine-subject`; looks `zine` / `xerox` / `xerox-key` / `duotone`; overlays `grain:0.6`, `doodles`, `stickers`, `rgbsplit`; transición `flashBurn` 6 f o `glitch`; texto `graffiti`.
```json
{"identity":{"trickLine":"The trick is turning the clip into a photocopied zine with one acid colour, cutting on every beat so each hit is a new sheet.","palette": {"bg":"#F4F1EA","ink":"#0A0A0A","accent":"#739400","extra":["#FF2E63"]},"fonts":{"display":"Archivo Black","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.18,"halation":0,"vignette":0,"chroma":0.3},"look":"clean"},
 "music":{"bpm":120,"energy":"alta"},
 "scenes":[
  {"id":"zine-a","type":"zine-footage","beats":6,"props":{"src":"clips/S01_hook.mp4","cutEveryBeats":1,"inPoints":[0.5,2,3.5,5,1.2,4.2],"lightKey":"accent","doodles":true},"overlays":["grain:0.6","rgbsplit"]},
  {"id":"zine-b","type":"zine-subject","beats":4,"props":{"src":"clips/S02_hero.mp4","tag":"NEW SHEET","doodles":2,"stickers":true,"look":"xerox"},"transitionIn":{"type":"flashBurn","durationFrames":6}}]}
```

## 3. Sigma / phonk — `sigma-phonk` · M7.2
- **Look:** blanco y negro de alto contraste, grano grueso, viñeta, sujeto serio, texto mínimo en mono.
- **Movimiento:** speed ramp en el drop (normal → 30 % → normal: `ramp.rate 0.3`), shake duro de 8 f en el kick (energía `katana`), `whip`/`flashlight` en los cortes; ritmo a 130–150 bpm. 3 cortes/s en el drop, planos largos antes.
- **Claves:** `footage` con `ramp`; look `grade:noir` o `bw`; overlays `grain:1`, `vignette:1`; transiciones `flashlight` 6 f, `whip` 6 f; texto `type`/`k:slam`.
```json
{"identity":{"trickLine":"The trick is a cold black-and-white stare that slows to 30% on the kick and snaps back so the drop feels heavy.","palette":{"bg":"#0A0A0B","ink":"#F2F2F0","accent":"#FF2E2E","extra":[]},"fonts":{"display":"Anton","body":"Inter","mono":"Space Mono"},"easing":"quartInOut","texture":{"grain":0.3,"halation":0.1,"vignette":0.55,"chroma":0.25,"grade":{"contrast":1.12,"saturate":0.0,"brightness":1}},"look":"grade:noir"},
 "music":{"bpm":150,"energy":"katana"},
 "scenes":[
  {"id":"stare","type":"footage","beats":6,"props":{"src":"clips/S01_stare.mp4","inSec":0.5,"ramp":{"startBeat":3,"endBeat":4,"rate":0.3}},"overlays":["grain:1","vignette:1"],"camera":{"zoom":[1,1.12]}},
  {"id":"walk","type":"footage","beats":4,"props":{"src":"clips/S02_walk.mp4","cutEveryBeats":1,"inPoints":[0.2,1.4,2.6,3.8]},"transitionIn":{"type":"flashlight","durationFrames":6},"text":[{"content":"NO WORDS.","role":"tag","anim":"type","at":{"beat":0}}]}]}
```

## 4. Flash-cut al beat — `flash-cut-beat` · M7.3
- **Look:** pastel sobreexpuesto o color de marca; cada corte pasa por un burn de 2–3 f; gráficos (destellos, estrellas) en las sílabas.
- **Movimiento:** cortes en **cada beat** (a 150 bpm, `cutEveryBeats: 0.5` = 5 cortes/s), `white` 4 f / `flashlight`, punch-in y shake de la energía `katana`. El flash cubre ≤ 2 f.
- **Claves:** `footage` o `zine-footage` con `cutEveryBeats`; looks `grade:kawaii` / `grade:vivid`; overlays `strobe`, `glint`, `leak`; transiciones `white`, `flashlight`, `mosaic`; texto `k:pop`.
```json
{"identity":{"trickLine":"The trick is a one-frame overexposure burn on every beat that hides each jump cut so the clip feels like one breath.","palette": {"bg":"#FFF4F8","ink":"#1A1020","accent":"#FF3D8B","extra":["#AD8400","#0098BA"]},"fonts":{"display":"Archivo Black","body":"Inter","mono":"Space Mono"},"easing":"backOut","texture":{"grain":0.1,"halation":0.4,"vignette":0,"chroma":0.2},"look":"grade:kawaii"},
 "music":{"bpm":150,"energy":"katana"},
 "scenes":[
  {"id":"cuts","type":"footage","beats":8,"props":{"src":"clips/S03_selfie.mp4","cutEveryBeats":0.5,"inPoints":[0.1,0.9,1.7,2.5,3.3,4.1,4.9,5.7]},"overlays":["strobe:0.6","glint"],"text":[{"content":"ON BEAT","role":"headline","anim":"k:pop","at":{"beat":2},"align":"center","pos":"center"}]},
  {"id":"cuts2","type":"zine-footage","beats":4,"props":{"src":"clips/S03_selfie.mp4","cutEveryBeats":0.5,"lightKey":"accent","doodles":false},"transitionIn":{"type":"white","durationFrames":4}}]}
```

## 5. Lyric wordbeat — `wordbeat-lyric` · M1.5 / M7.3
- **Look:** una palabra enorme por beat, contorno grueso + sombra dura, fondo plano de color alternando.
- **Movimiento:** palabra por beat (`perBeat 1`; 2 = una cada medio beat), pop/slam en 4–6 f, líneas alternan `fg`/`accent`, flash de 2 f cada 2 beats (Alta). 2–5 cortes/s según bpm.
- **Claves:** `lyric-wordbeat`; textAnim `wordbeat` / `k:slam`; looks `clean`; overlays `strobe`, `rgbsplit`; transición `cut`/`white`.
```json
{"identity":{"trickLine":"The trick is each sung syllable becoming its own poster on its beat so the lyric is something you see land.","palette":{"bg":"#101014","ink":"#F6F3EA","accent":"#FF4B1F","extra":["#FFD23F"]},"fonts":{"display":"Anton","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.12,"halation":0,"vignette":0.3,"chroma":0.3},"look":"clean"},
 "music":{"bpm":120,"energy":"alta"},
 "scenes":[
  {"id":"verse","type":"lyric-wordbeat","beats":8,"props":{"lines":["feel the","beat drop","right now","all night"],"beatsPerLine":2,"perBeat":1},"scheme":"dark"},
  {"id":"hook","type":"lyric-wordbeat","beats":4,"props":{"lines":["say it loud","say it twice"],"beatsPerLine":2,"perBeat":2},"scheme":"accent","transitionIn":{"type":"white","durationFrames":4}}]}
```

## 6. Serie fotográfica — `photo-series` · M7.6
- **Look:** cámara bloqueada; el mismo encuadre cambia un detalle cada 1–2 frames dentro de cada beat y se queda.
- **Movimiento:** ráfaga de `burst` 6 f a `step` 2 f en cada beat, hold el resto; sin transiciones (`cut`); un push de 1.05 como única cámara. Energía **katana** (el ritmo es la imagen).
- **Claves:** `photo-series` con `srcs` (8–16 imágenes de **mismo encuadre**); look `clean` o `grade:cold-steel`; overlays `grain`; texto mínimo `none`.
```json
{"identity":{"trickLine":"The trick is a locked camera where one detail flips every two frames inside each beat so the city seems to breathe on the kick.","palette":{"bg":"#0E1116","ink":"#EDEFF2","accent":"#6FD3FF","extra":[]},"fonts":{"display":"Anton","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.15,"halation":0,"vignette":0.25,"chroma":0.15},"look":"grade:cold-steel"},
 "music":{"bpm":120,"energy":"katana"},
 "scenes":[
  {"id":"city","type":"photo-series","beats":8,"props":{"srcs":["series/p01.png","series/p02.png","series/p03.png","series/p04.png","series/p05.png","series/p06.png","series/p07.png","series/p08.png"],"step":2,"burst":6},"camera":{"zoom":[1,1.05]},"overlays":["grain:0.5"]}]}
```

## 7. Graffiti + stickers — `graffiti-sticker` · M5.4
- **Look:** foto/clip en xerox, marcador cincel en mayúsculas con eco de color, stickers die-cut con sombra dura (máx. 25 % del área, nunca sobre caras ni texto).
- **Movimiento:** graffiti en modo `write` (3 f por letra) o `slam` (escala [1.3, .9, 1.06, 1]); stickers pop en 4 f (escala [1.4, .9, 1.05, 1]) en ráfagas de 3–4 a 3 f; boil de línea cada 2–3 f.
- **Claves:** `zine-subject` (incluye Graffiti + Stickers + Doodles); o escena `solid` + textAnim `graffiti` + overlay `stickers`.
```json
{"identity":{"trickLine":"The trick is a marker tag that writes itself over a photocopied portrait while stickers pop in bursts of three on the drum fills.","palette": {"bg":"#F6F1E7","ink":"#111111","accent":"#FF3586","extra":["#AD8400","#0098BA"]},"fonts":{"display":"Archivo Black","body":"Inter","mono":"Space Mono"},"easing":"backOut","texture":{"grain":0.15,"halation":0,"vignette":0,"chroma":0.2},"look":"clean"},
 "music":{"bpm":120,"energy":"alta"},
 "scenes":[
  {"id":"tag","type":"zine-subject","beats":4,"props":{"src":"clips/S02_hero.mp4","tag":"MY STREET","doodles":2,"stickers":true,"look":"xerox"}},
  {"id":"slam","type":"solid","beats":4,"scheme":"accent","transitionIn":{"type":"flashBurn","durationFrames":6},"overlays":["stickers"],"text":[{"content":"NO RULES","role":"headline","anim":"graffiti","at":{"beat":0},"align":"center","pos":"center"}]}]}
```

## 8. Glitch controlado — `glitch-datamosh` · M7.4
- **Look:** planos limpios; el glitch (RGB split 2–4 px, bloques, mosaico) dura 4–8 f y **siempre cae en un acento musical**.
- **Movimiento:** `glitch` 4 f, `mosaic` 4 f, `magenta` 6 f en los cortes; `rgbsplit` en cada beat (wrap, 4 f); `chromaticAberration` como wrap con picos en impactos. El resto, limpio (Alta, 2 cortes/s).
- **Claves:** transiciones `glitch`/`mosaic`/`magenta`; overlays `rgbsplit`, `chromaticAberration:1` (renderiza la escena 3 veces: no la uses sobre escenas 3D); texto `scramble`.
```json
{"identity":{"trickLine":"The trick is a clean image that only breaks for four frames on each snare so the glitch reads as a decision, not noise.","palette":{"bg":"#0B0C10","ink":"#E8ECEF","accent":"#00E5FF","extra":["#FF2E63"]},"fonts":{"display":"Anton","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.12,"halation":0.1,"vignette":0.3,"chroma":0.4},"look":"clean"},
 "music":{"bpm":120,"energy":"alta"},
 "scenes":[
  {"id":"g1","type":"footage","beats":4,"props":{"src":"clips/S01_city.mp4"},"overlays":["rgbsplit"],"text":[{"content":"SIGNAL LOST","role":"headline","anim":"scramble","at":{"beat":1}}]},
  {"id":"g2","type":"footage","beats":4,"props":{"src":"clips/S02_city.mp4","cutEveryBeats":2},"transitionIn":{"type":"glitch","durationFrames":4},"overlays":["chromaticAberration:1"]},
  {"id":"g3","type":"kinetic-headline","beats":4,"props":{"text":"Back in\n*signal.*","grid":false},"scheme":"dark","transitionIn":{"type":"mosaic","durationFrames":4}}]}
```

## 9. Deporte con speed ramp — `sport-ramp` · M7.5
- **Look:** cuerpo real en acción, luz lateral dura, polvo/agua nítidos; grade cálido o `grade:sodium`.
- **Movimiento:** normal → 20–30 % en el pico del gesto → normal (`ramp {startBeat, endBeat, rate}`), shake en el impacto (energía `alta`), `zoomThrough` o `whip` entre planos; 1.5–2 cortes/s. Cámara lenta suave: pre-interpolar el clip (ffmpeg `minterpolate`) porque la rampa es escalonada.
- **Claves:** `footage` con `ramp`; look `grade:sodium`; overlays `dust`, `vignette`; transiciones `whip`, `zoomThrough`; texto `slam`.
```json
{"identity":{"trickLine":"The trick is real time until the foot hits the clay, then 25% speed for one beat so the dust becomes the headline.","palette":{"bg":"#14110F","ink":"#F5EFE6","accent":"#FF6A1F","extra":[]},"fonts":{"display":"Anton","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.2,"halation":0.25,"vignette":0.4,"chroma":0.15},"look":"grade:sodium"},
 "music":{"bpm":120,"energy":"alta"},
 "scenes":[
  {"id":"strike","type":"footage","beats":4,"props":{"src":"clips/S01_strike.mp4","ramp":{"startBeat":1,"endBeat":2.5,"rate":0.25}},"overlays":["dust","vignette:0.8"]},
  {"id":"stride","type":"footage","beats":4,"props":{"src":"clips/S02_stride.mp4"},"transitionIn":{"type":"whip","durationFrames":6},"text":[{"content":"RUN LOUD","role":"headline","anim":"slam","at":{"beat":1}}]}]}
```

---

# B · TIPOGRAFÍA CINÉTICA

## 10. Swiss kinetic — `swiss-kinetic` · M1.1
- **Look:** crema + negro + un rojo señal, retícula de 12 columnas, asimetría calculada, sin textura.
- **Movimiento:** `quartInOut` global; palabras que deslizan por la rejilla (expo-out, stagger 2 f), máscara de líneas, nada sale, se corta; 1 punch en la palabra clave. Media (0.8–1 cortes/s, 90–120 bpm).
- **Claves:** `kinetic-swiss` (`grid` / `statement`), `grid-intro`; transición `wipe` 6 f / `slide` 8 f; textAnim `mask`, `slide-up`.
```json
{"identity":{"trickLine":"The trick is Swiss grid words sliding on a 12-column rhythm, one statement per two beats, so the brand reads as order in motion.","palette": {"bg":"#F2EFE8","ink":"#121212","accent":"#FF3F10","extra":["#1D3FFF","#6C9400"]},"fonts":{"display":"Archivo Black","body":"Inter","mono":"Space Mono"},"easing":"quartInOut","texture":{"grain":0.1,"halation":0,"vignette":0,"chroma":0},"look":"clean"},
 "music":{"bpm":120,"energy":"media"},
 "scenes":[
  {"id":"grid","type":"kinetic-swiss","beats":4,"props":{"mode":"grid","words":["FORM","FOLLOWS","RHYTHM"],"accentDot":true},"text":[{"content":"STUDIO / 2026","role":"tag","anim":"type","at":{"beat":0}}]},
  {"id":"say","type":"kinetic-swiss","beats":4,"props":{"mode":"statement","lines":["Order is","a kind of speed."],"accentDot":false},"scheme":"light","transitionIn":{"type":"wipe","durationFrames":6}}]}
```

## 11. Póster slam — `poster-slam` · M1.2
- **Look:** una palabra gigante que llena el 90 % del cuadro, condensada, alto contraste; inversión de colores en el último beat.
- **Movimiento:** una palabra por beat, escala 130→100 % en 4 f (expo-out) + inversión 2 f; flash blanco 1–2 f entre palabras; 2–2.5 cortes/s (120–150 bpm). Alta–katana.
- **Claves:** `hook-word-slam`, `shatter-impact`; transición `flashBurn` 6 f; textAnim `slam`.
```json
{"identity":{"trickLine":"The trick is one giant word per beat, inverting on the last hit, so the sentence lands like a drum fill.","palette":{"bg":"#0A0A0A","ink":"#F4F4F0","accent":"#E4FF1A","extra":[]},"fonts":{"display":"Anton","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.1,"halation":0,"vignette":0.25,"chroma":0.3},"look":"clean"},
 "music":{"bpm":150,"energy":"alta"},
 "scenes":[
  {"id":"slam","type":"hook-word-slam","beats":4,"props":{"words":["STOP","SCROLLING","LISTEN","UP"],"beatsPerWord":1}},
  {"id":"boom","type":"shatter-impact","beats":2,"props":{"word":"NOW","impactBeat":0.5},"transitionIn":{"type":"flashBurn","durationFrames":6}}]}
```

## 12. Titular cinético — `kinetic-headline` · M1.1 / M1.2 (editorial)
- **Look:** titular enmascarado con *énfasis* en el color de acento y marcador (Highlighter) en la etiqueta; retícula que se dibuja detrás.
- **Movimiento:** líneas suben desde máscara con ~6 % de overshoot (stagger de línea 5 f, de palabra 2 f); el énfasis hace pop 3 f después de aterrizar; marcador barre en 16 f con doble pasada. Media (0.5–1 cortes/s).
- **Claves:** `kinetic-headline`; textAnim `kinetic` / `highlighter`; transición `slide`/`wipe`.
```json
{"identity":{"trickLine":"The trick is each line rising out of a mask with one word in colour so the eye is told what matters before it reads.","palette":{"bg":"#F4F1EA","ink":"#111111","accent":"#FF3B1F","extra":["#2447FF"]},"fonts":{"display":"Inter","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.06,"halation":0,"vignette":0,"chroma":0},"look":"clean"},
 "music":{"bpm":100,"energy":"media"},
 "scenes":[
  {"id":"h1","type":"kinetic-headline","beats":4,"props":{"text":"Every frame\nis a *decision.*","label":"motion, directed","grid":true}},
  {"id":"h2","type":"solid","beats":3,"scheme":"dark","transitionIn":{"type":"slide","durationFrames":8},"text":[{"content":"Hand-tuned eases, *long tails*.","role":"headline","anim":"kinetic","at":{"beat":0},"pos":"center"}]}]}
```

## 13. Terminal / typewriter — `typewriter-terminal` · M1.3
- **Look:** panel de terminal sobre fondo oscuro, mono, cursor de acento parpadeante.
- **Movimiento:** 1 carácter cada 1–2 f (el tecleo termina al 70 % de la escena), el panel entra con translateY 24→0 (expo-out) y fade 6 f; lineal permitido solo en el tecleo. Media (0.5 cortes/s).
- **Claves:** `typewriter`; textAnim `type`; transición `wipe`.
```json
{"identity":{"trickLine":"The trick is a terminal command that types itself on the downbeat and answers with one hard number so deploying feels instant.","palette":{"bg":"#0B1E3F","ink":"#F3F1EC","accent":"#2EE6A6","extra":[]},"fonts":{"display":"Inter","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.06,"halation":0.1,"vignette":0.25,"chroma":0.1},"look":"clean"},
 "music":{"bpm":90,"energy":"media"},
 "scenes":[
  {"id":"cmd","type":"typewriter","beats":6,"props":{"lines":["stackwise deploy --all","> 214 services synced in 3.2s"],"prompt":"$ ","title":"stackwise — zsh"},"text":[{"content":"INTRODUCING","role":"tag","anim":"type","at":{"beat":0}}]},
  {"id":"num","type":"counter-stat","beats":4,"props":{"value":3.2,"decimals":1,"suffix":"s","label":"to deploy everything","align":"left"},"transitionIn":{"type":"wipe","durationFrames":8}}]}
```

## 14. Scramble / decode — `scramble-decode` · M1.3 / M1.4
- **Look:** texto que muestra ruido de caracteres y se resuelve en la palabra; mono o grotesca; acento frío.
- **Movimiento:** `scramble` (2 f por carácter, 7 f de resolución) o `char:scrambleResolve` (stagger 2 f, 22 f, ease lineal sólo aquí); resolución completa antes del beat siguiente; hold ≥ 12 f.
- **Claves:** textAnim `scramble`, `char:scrambleResolve`, `char:splitFlap`; escena `solid`.
```json
{"identity":{"trickLine":"The trick is characters that churn like a cipher and resolve exactly on the beat so each word feels decrypted.","palette":{"bg":"#07090D","ink":"#E6F1F5","accent":"#39FFB6","extra":[]},"fonts":{"display":"Space Mono","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.1,"halation":0.15,"vignette":0.3,"chroma":0.25},"look":"clean"},
 "music":{"bpm":120,"energy":"media"},
 "scenes":[
  {"id":"d1","type":"solid","beats":4,"scheme":"base","text":[{"content":"DECRYPTING","role":"headline","anim":"scramble","at":{"beat":0},"pos":"center","align":"center"},{"content":"access granted","role":"sub","anim":"char:scrambleResolve","at":{"beat":2},"pos":"center","align":"center"}]}]}
```

## 15. Split-flap — `split-flap` · M1.4
- **Look:** panel de aeropuerto: cada glifo cicla antes de caer en su letra; mono pesado, acento ámbar.
- **Movimiento:** `char:splitFlap` stagger 3 f, 20 f por glifo, ciclo (`cycle`); un titular por escena de 4 beats; cortes secos (`cut`); 0.5–1 cortes/s.
- **Claves:** textAnim `char:splitFlap`; escena `solid`.
```json
{"identity":{"trickLine":"The trick is a departures-board headline that flips letter by letter so every destination is announced like an event.","palette":{"bg":"#111111","ink":"#F5F0E6","accent":"#FFB020","extra":[]},"fonts":{"display":"Space Mono","body":"Inter","mono":"Space Mono"},"easing":"quartInOut","texture":{"grain":0.08,"halation":0,"vignette":0.3,"chroma":0},"look":"clean"},
 "music":{"bpm":100,"energy":"media"},
 "scenes":[
  {"id":"b1","type":"solid","beats":4,"text":[{"content":"LISBON → BERLIN","role":"headline","anim":"char:splitFlap","at":{"beat":0},"pos":"center","align":"center"}]},
  {"id":"b2","type":"solid","beats":4,"scheme":"accent","text":[{"content":"BOARDING 18:40","role":"headline","anim":"char:splitFlap","at":{"beat":0},"pos":"center","align":"center"}]}]}
```

## 16. Lujo con tracking — `luxury-tracking` · M1.6
- **Look:** serif sobre marfil, filetes de oro, mucho vacío, vignette sutil; sin grano visible.
- **Movimiento:** `sineInOut`; tracking 0.18→0.08 em en ≥ 24 f, fade lento 12 f entre planos; 60 bpm (1 beat = 30 f); 0.3–0.4 cortes/s. **Calma**.
- **Claves:** `luxury-title`, `footage` con zoom 1→1.1, `paper-cut`; textAnim `tracking`; transición `fade` 12 f.
```json
{"identity":{"trickLine":"The trick is slow tracking serif type held for a full breath per beat so the brand feels unhurried and expensive.","palette": {"bg":"#EFE9DD","ink":"#1A1714","accent":"#9E7D4A","extra":["#6B1E2B","#1B1548"]},"fonts":{"display":"Playfair Display","body":"Inter","mono":"Space Mono"},"easing":"sineInOut","texture":{"grain":0.08,"halation":0.3,"vignette":0.35,"chroma":0.05,"grade":{"contrast":1.04,"saturate":0.92,"brightness":1}},"look":"clean"},
 "music":{"bpm":60,"energy":"calma"},
 "scenes":[
  {"id":"plate","type":"footage","beats":3,"props":{"src":"clips/S01_plate.mp4"},"scheme":"dark","camera":{"zoom":[1,1.1]},"text":[{"content":"AUTUMN / WINTER 26","role":"tag","anim":"fade","at":{"beat":0.5}},{"content":"Objects of quiet desire","role":"headline","anim":"tracking","at":{"beat":1},"align":"center","pos":"center"}]},
  {"id":"title","type":"luxury-title","beats":3,"props":{"text":"MAISON VEL","subtitle":"Paris — Est. 1962"},"transitionIn":{"type":"fade","durationFrames":12}}]}
```

## 17. Manifiesto en ventana — `manifesto-window` · M1.5
- **Look:** una o dos palabras por corte dentro de una ventana redondeada sobre fondo contrastado; el último corte cambia al acento.
- **Movimiento:** corte por beat (`beatsPerCut 1`), sin transición (cut seco), `accentLast`; 1–2 cortes/s según bpm. Media–alta.
- **Claves:** `manifesto`; transición `wipe` 6 f al entrar; textAnim `none`.
```json
{"identity":{"trickLine":"The trick is a manifesto spelled one word per cut inside a rounded window so the sentence is assembled by the rhythm itself.","palette":{"bg":"#F4F1EA","ink":"#0F0F10","accent":"#FF3B1F","extra":[]},"fonts":{"display":"Anton","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.1,"halation":0,"vignette":0,"chroma":0},"look":"clean"},
 "music":{"bpm":120,"energy":"media"},
 "scenes":[
  {"id":"m1","type":"manifesto","beats":6,"props":{"words":["WE","DESIGN","FOR","MOTION","NOT","DECORATION"],"wordsPerCut":1,"beatsPerCut":1,"accentLast":true}}]}
```

---

# C · PREMIUM 3D / PRODUCTO

(Las escenas 3D necesitan `--gl=angle`; borradores a `--scale=0.5`.)

## 18. Título 3D — `title-3d` · M4.1
- **Look:** letras extruidas con bisel, luz clave cálida + borde de acento, entorno de softboxes, fondo oscuro.
- **Movimiento:** push expo-out con yaw −28°→0° y subida con overshoot ~6 %, glifos en cascada (stagger 3 f); 60–90 bpm, 4 beats; Media.
- **Claves:** `text3d-title`; overlays `bloom:0.8`, `vignette`; transición `lightLeak` 18 f; texto 2D de apoyo `fade`.
```json
{"identity":{"trickLine":"The trick is a bevelled 3D title pushed in on an expo curve with a hard coloured rim so the name feels like an object, not a caption.","palette":{"bg":"#0A0A0F","ink":"#F2EEE6","accent":"#FF3B1F","extra":[]},"fonts":{"display":"Inter","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.08,"halation":0.2,"vignette":0.4,"chroma":0.1},"look":"clean"},
 "music":{"bpm":90,"energy":"media"},
 "scenes":[
  {"id":"t3d","type":"text3d-title","beats":4,"props":{"text":"LUMEN","tilt":0.08},"overlays":["bloom:0.8"],"text":[{"content":"A NEW KIND OF LIGHT","role":"tag","anim":"fade","at":{"beat":2}}]},
  {"id":"t3d2","type":"text3d-title","beats":4,"props":{"text":"NO. 02"},"transitionIn":{"type":"lightLeak","durationFrames":18}}]}
```

## 19. Producto héroe — `product-hero` · M4.1 / M4.2
- **Look:** infinity cyclorama sin horizonte, producto sobre turntable, luz clave + borde, sombra de contacto suave.
- **Movimiento:** giro `quartInOut` de 220° en ~90 % de la escena (arranca y asienta suave), cámara baja con push lento, bob ≈ 1 %; planos de 6 beats; 0.3 cortes/s. **Calma–Media**.
- **Claves:** `product-3d` (con `src` = foto real del producto), `parallax-stack`; overlays `lightSweep`, `bloom`; textAnim `tracking`.
```json
{"identity":{"trickLine":"The trick is a product that never moves while the world turns around it on one slow ease so desire builds before the claim.","palette":{"bg":"#16161D","ink":"#F2EEE6","accent":"#FFB020","extra":[]},"fonts":{"display":"Inter","body":"Inter","mono":"Space Mono"},"easing":"quartInOut","texture":{"grain":0.06,"halation":0.25,"vignette":0.35,"chroma":0.05},"look":"clean"},
 "music":{"bpm":75,"energy":"calma"},
 "scenes":[
  {"id":"hero","type":"product-3d","beats":6,"props":{"src":"brand/product.png","spin":220},"overlays":[{"key":"lightSweep","intensity":0.8,"params":{"beat":3}}],"text":[{"content":"MODEL ONE","role":"headline","anim":"tracking","at":{"beat":2},"pos":"bottom","align":"center"}]}]}
```

## 20. Tarjetas de UI flotantes — `floating-ui-cards` · M9.2 / M9.4
- **Look:** tarjetas finas con métrica y barras en el espacio, profundidad atmosférica (las traseras más tenues), fondo oscuro.
- **Movimiento:** entradas stagger 4 f, expo-out desde abajo/atrás con ~6 % de overshoot, dolly + órbita suave; planos de 6–8 beats; Media.
- **Claves:** `cards-3d`; overlays `bloom`; textAnim `slide-up`; transición `slicedSlide` 20 f.
```json
{"identity":{"trickLine":"The trick is a product dashboard hung in real depth, dollying slowly so the data feels like a place you can walk through.","palette":{"bg":"#0B1020","ink":"#EEF1F6","accent":"#7C5CFF","extra":["#2EE6A6"]},"fonts":{"display":"Inter","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.05,"halation":0.15,"vignette":0.3,"chroma":0.1},"look":"clean"},
 "music":{"bpm":90,"energy":"media"},
 "scenes":[
  {"id":"cards","type":"cards-3d","beats":6,"props":{"cards":[{"title":"MRR","value":"$48k","sub":"+22%"},{"title":"CHURN","value":"1.2%","sub":"-0.4"},{"title":"SEATS","value":"3,410","sub":"live"}]},"text":[{"content":"Everything, at a glance.","role":"headline","anim":"slide-up","at":{"beat":2},"pos":"bottom"}]},
  {"id":"cta","type":"solid","beats":3,"scheme":"accent","transitionIn":{"type":"slicedSlide","durationFrames":20},"text":[{"content":"See it live.","role":"headline","anim":"mask","at":{"beat":0},"pos":"center","align":"center"}]}]}
```

## 21. Profundidad 2.5D — `parallax-depth` · M5.1 / M8.3
- **Look:** capas planas a distintas profundidades (fondo, foto, titular, primer plano) con desenfoque por distancia al plano de foco; haz de luz con polvo.
- **Movimiento:** dolly 0→260 px + truck, `quartInOut`; barrido de luz de 14 f en el beat 1; planos de 4–6 beats; Media.
- **Claves:** `parallax-stack` (foto en `src`); overlays `dustMotes`, `lightSweep`; textAnim `mask`.
```json
{"identity":{"trickLine":"The trick is a flat photograph cut into four depth layers that slide past each other so a still becomes a place.","palette": {"bg":"#14161C","ink":"#F2F0EA","accent":"#FF7A2A","extra":["#4862AD","#FFE9A1"]},"fonts":{"display":"Archivo Black","body":"Inter","mono":"Space Mono"},"easing":"quartInOut","texture":{"grain":0.1,"halation":0.2,"vignette":0.4,"chroma":0.05},"look":"clean"},
 "music":{"bpm":90,"energy":"media"},
 "scenes":[
  {"id":"depth","type":"parallax-stack","beats":6,"props":{"text":"LAND","src":"brand/photo.jpg"},"overlays":["dustMotes:0.8"]},
  {"id":"depth2","type":"parallax-stack","beats":4,"props":{"text":"SEA"},"transitionIn":{"type":"fade","durationFrames":10}}]}
```

## 22. Hero líquido — `liquid-hero` · M4.3 / M1.4
- **Look:** blobs orgánicos con degradado acento→extra y brillo especular, titular grande encima.
- **Movimiento:** blobs ruido simplex con pop de 1 beat (overshoot), titular `blurIn` (stagger 2 f, 22 f); transición `liquidWipe` 22 f; 0.5 cortes/s. Media.
- **Claves:** `liquid-hero`; transición `liquidWipe`, `shapeMask`; textAnim `char:blurIn`.
```json
{"identity":{"trickLine":"The trick is a liquid shape that swells under the headline and then swallows the frame as the wipe into the next scene.","palette": {"bg":"#FFF3E6","ink":"#1B1038","accent":"#FF3E83","extra":["#7C5CFF","#AD8400"]},"fonts":{"display":"Archivo Black","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.05,"halation":0,"vignette":0,"chroma":0},"look":"clean"},
 "music":{"bpm":100,"energy":"media"},
 "scenes":[
  {"id":"l1","type":"liquid-hero","beats":4,"props":{"text":"MAKE IT FLOW","preset":"blurIn"}},
  {"id":"l2","type":"kinetic-headline","beats":4,"props":{"text":"Soft shapes,\n*hard* ideas.","grid":false},"transitionIn":{"type":"liquidWipe","durationFrames":22}}]}
```

---

# D · GRÁFICOS

## 23. Papel recortado — `paper-cut` · M2.1 / M8.1
- **Look:** formas planas irregulares (polígonos con ruido seeded), sombra suave, paleta de 3–4 tintas, papel crema.
- **Movimiento:** stop-motion «a doses» (el jitter cambia cada 2 f), aparición a pops por formas con `delayBeat` escalonado de 0.5 beat; transición `wipe`/`fade`; 60–90 bpm; 0.5 cortes/s. Calma–Media.
- **Claves:** `paper-cut`; transición `fade` 12 f; textAnim `fade`/`tracking`.
```json
{"identity":{"trickLine":"The trick is shapes cut from a single sheet that pop in on twos so the film looks hand-animated, one beat per piece.","palette": {"bg":"#F1E8D6","ink":"#1D1A16","accent":"#E4572E","extra":["#2E86AB","#893A06"]},"fonts":{"display":"Playfair Display","body":"Inter","mono":"Space Mono"},"easing":"sineInOut","texture":{"grain":0.12,"halation":0,"vignette":0.2,"chroma":0},"look":"clean"},
 "music":{"bpm":90,"energy":"media"},
 "scenes":[
  {"id":"cut","type":"paper-cut","beats":4,"props":{"shapes":[{"kind":"circle","x":0.5,"y":0.38,"size":0.6,"color":"accent","delayBeat":0},{"kind":"rect","x":0.4,"y":0.72,"size":0.34,"aspect":2,"rotate":-8,"color":"fg","delayBeat":0.5},{"kind":"tri","x":0.74,"y":0.6,"size":0.32,"rotate":12,"color":"extra0","delayBeat":1},{"kind":"blob","x":0.22,"y":0.22,"size":0.2,"color":"extra1","delayBeat":1.5}]},"text":[{"content":"Cut from a single sheet.","role":"sub","anim":"fade","at":{"beat":2},"align":"center"}]}]}
```

## 24. Bauhaus — `bauhaus-build` · M2.2
- **Look:** círculo, barra y triángulo que se ensamblan en una composición; primarios o paleta de marca; líneas gruesas.
- **Movimiento:** construcción por piezas en secuencia con `expoOut`, 12–16 f cada una; `slide` 8 f entre escenas; 90–100 bpm; Media.
- **Claves:** `bauhaus`; transición `slide`.
```json
{"identity":{"trickLine":"The trick is three primitives assembling into a composition on successive beats so the logic of the brand is built in front of you.","palette": {"bg":"#F2EEE3","ink":"#151515","accent":"#E63B2E","extra":["#1F4FD8","#786000"]},"fonts":{"display":"Archivo Black","body":"Inter","mono":"Space Mono"},"easing":"quartInOut","texture":{"grain":0.06,"halation":0,"vignette":0,"chroma":0},"look":"clean"},
 "music":{"bpm":100,"energy":"media"},
 "scenes":[
  {"id":"bh","type":"bauhaus","beats":4,"props":{},"text":[{"content":"Built from three shapes.","role":"sub","anim":"slide-up","at":{"beat":1.5},"align":"center"}]},
  {"id":"bh2","type":"icons","beats":3,"props":{"icons":["circle","grid","arrow"],"labels":["Form","Order","Motion"]},"scheme":"light","transitionIn":{"type":"slide","durationFrames":8}}]}
```

## 25. Memphis pop — `memphis-pop` · M2.3
- **Look:** squiggles, puntos, formas con sombra dura desplazada, colores saturados (rosa, amarillo, turquesa).
- **Movimiento:** rebotes `backOut` (≈ 10 % de overshoot), stagger 3–4 f, rotaciones; `slide` entre escenas; 100–120 bpm; Media–Alta.
- **Claves:** `memphis`; `easing: backOut`; textAnim `pop`.
```json
{"identity":{"trickLine":"The trick is everything bouncing with hard offset shadows on the beat so the screen feels like a toy that just woke up.","palette": {"bg":"#FFF7E8","ink":"#1C1230","accent":"#FF4588","extra":["#AD8400","#259F93","#7C5CFF"]},"fonts":{"display":"Archivo Black","body":"Inter","mono":"Space Mono"},"easing":"backOut","texture":{"grain":0.05,"halation":0,"vignette":0,"chroma":0},"look":"clean"},
 "music":{"bpm":120,"energy":"media"},
 "scenes":[
  {"id":"mem","type":"memphis","beats":4,"props":{},"text":[{"content":"Built for teams that ship.","role":"headline","anim":"pop","at":{"beat":0.5},"align":"center","pos":"top"}]}]}
```

## 26. Risografía — `riso-print` · M2.5
- **Look:** dos tintas con desregistro que cambia cada frame, `multiply` sobre papel crema, grano de papel.
- **Movimiento:** desregistro de ~0.6 % del lado menor en vibración permanente; palabra grande + círculo de acento; cortes secos; 90–100 bpm; Media.
- **Claves:** `riso`; looks `clean`; overlays `halftone:0.8`, `grain:0.5`.
```json
{"identity":{"trickLine":"The trick is two inks that never line up twice, so every frame looks freshly pulled from the press.","palette": {"bg":"#F3EBDD","ink":"#1B2A6B","accent":"#FF3628","extra":["#1B526B"]},"fonts":{"display":"Archivo Black","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.15,"halation":0,"vignette":0.1,"chroma":0},"look":"clean"},
 "music":{"bpm":90,"energy":"media"},
 "scenes":[
  {"id":"riso","type":"riso","beats":4,"props":{"text":"PRINT"},"overlays":["halftone:0.8","grain:0.5"],"text":[{"content":"Two inks. No excuses.","role":"tag","anim":"fade","at":{"beat":1}}]}]}
```

## 27. Morph de marca — `morph-logo` · M10.x / M2.2
- **Look:** una forma que se convierte en otra (círculo → estrella → squircle) en el color de acento y después el nombre aparece glifo a glifo.
- **Movimiento:** morph `expoInOut` de ~0.9 beat + hold de 0.6 beat (flubber, sin autointersecciones), nombre `elasticPop` (stagger 3 f, 30 f), tagline `trackingIn`; Media.
- **Claves:** `morph-logo` (+ `endCard.logoSrc` con el logo real); transición `shapeMask`.
```json
{"identity":{"trickLine":"The trick is one shape that keeps becoming the next until it settles into the brand name on the final beat.","palette":{"bg":"#0F1115","ink":"#F4F1EA","accent":"#C6FF00","extra":[]},"fonts":{"display":"Archivo Black","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.06,"halation":0.1,"vignette":0.25,"chroma":0},"look":"clean"},
 "music":{"bpm":100,"energy":"media"},
 "scenes":[
  {"id":"mk","type":"morph-logo","beats":4,"props":{"shapes":["circle","star","hex","squircle"],"brand":"PULSAR","tagline":"make things move"},"scheme":"dark"},
  {"id":"mk2","type":"grid-intro","beats":4,"props":{"text":"ONE SYSTEM","sub":"design tokens, motion, code"},"transitionIn":{"type":"shapeMask","durationFrames":22}}]}
```

## 28. Iconos suizos — `swiss-icons` · M2.4
- **Look:** iconos de trazo 1.5 px que se dibujan (`evolvePath`), etiquetas mono en mayúsculas, rejilla clara.
- **Movimiento:** dibujo con stagger = medio beat (≥ 3 f), etiquetas con fade escalonado 6 f; Media (0.5–0.8 cortes/s).
- **Claves:** `icons`; transición `wipe`.
```json
{"identity":{"trickLine":"The trick is four stroke icons that draw themselves one per half-beat so a feature list reads like a diagram being sketched.","palette":{"bg":"#F4F2EC","ink":"#14181F","accent":"#2D5BFF","extra":[]},"fonts":{"display":"Inter","body":"Inter","mono":"Space Mono"},"easing":"quartInOut","texture":{"grain":0.05,"halation":0,"vignette":0,"chroma":0},"look":"clean"},
 "music":{"bpm":100,"energy":"media"},
 "scenes":[
  {"id":"ic","type":"icons","beats":4,"props":{"icons":["bolt","grid","check","chart"],"labels":["Instant","Unified","Safe","Visible"]},"text":[{"content":"Four reasons.","role":"tag","anim":"fade","at":{"beat":0}}]}]}
```

---

# E · UI Y DATOS

## 29. SaaS launch — `saas-launch` · M9.2
- **Look:** UI limpia sobre azul marino, acento menta, tarjetas con inclinación 3D, cursor que hace click en el beat.
- **Movimiento:** tarjetas stagger 5 f, expo-out; el click cae en un beat (ripple + highlight); 90 bpm, 0.5–0.8 cortes/s; Media. Usa la UI **real** del cliente.
- **Claves:** `saas-cards`, `typewriter`, `data-bars`; transiciones `wipe`, `slide`; overlays `vignette:0.5`.
```json
{"identity":{"trickLine":"The trick is a cursor click that lands on the downbeat and turns a promise into a dashboard so shipping feels instant.","palette":{"bg":"#0B1E3F","ink":"#F3F1EC","accent":"#2EE6A6","extra":["#FFB020","#7C5CFF"]},"fonts":{"display":"Inter","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.06,"halation":0.15,"vignette":0.3,"chroma":0.2},"look":"clean"},
 "music":{"bpm":90,"energy":"media"},
 "scenes":[
  {"id":"cards","type":"saas-cards","beats":8,"props":{"layout":"split","cards":[{"title":"Deploys","value":"1,284","sub":"+22% this week"},{"title":"Uptime","value":"99.99%","sub":"30 days"},{"title":"Cost","value":"-31%","sub":"vs last quarter"}],"clickCard":1,"clickBeat":4,"deviceTitle":"Today"},"camera":{"zoom":[1,1.05]}},
  {"id":"growth","type":"data-bars","beats":4,"props":{"title":["Deploys per week"],"data":[{"label":"W1","value":12},{"label":"W2","value":28},{"label":"W3","value":47},{"label":"W4","value":71}]},"transitionIn":{"type":"fade","durationFrames":10}}]}
```

## 30. HUD funcional — `hud-fui` · M9.1
- **Look:** anillos finos con arcos giratorios, dial de 72 ticks, retícula, cifra contando, líneas mono de datos; 1 elemento de acento.
- **Movimiento:** anillos a velocidades y sentidos distintos (nunca sincronizados), arcos que se dibujan con stagger, contador expo-out; `zoomThrough` entre pantallas; 120 bpm; Media–Alta.
- **Claves:** `hud-stat`; overlays `hud`, `grid`; transición `zoomThrough`.
```json
{"identity":{"trickLine":"The trick is an interface that boots ring by ring and counts one number to its target so the data feels instrumented, not decorated.","palette":{"bg":"#07090D","ink":"#D8E6F0","accent":"#FFB020","extra":[]},"fonts":{"display":"Space Mono","body":"Space Mono","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.08,"halation":0.2,"vignette":0.35,"chroma":0.15},"look":"clean"},
 "music":{"bpm":120,"energy":"media"},
 "scenes":[
  {"id":"hud","type":"hud-stat","beats":4,"props":{"value":99,"unit":"%","label":"UPTIME","readouts":["REGION EU-W","P95 41 ms","NODES 214"]},"overlays":["grid"]},
  {"id":"hud2","type":"hud-stat","beats":4,"props":{"value":3,"unit":"s","label":"DEPLOY TIME"},"transitionIn":{"type":"zoomThrough","durationFrames":6}}]}
```

## 31. Datos humanistas — `data-story` · M9.3
- **Look:** una idea por pantalla: titular, barras, una cifra; el máximo en acento, el resto en tinta.
- **Movimiento:** barras con overshoot y valor contando (stagger 4 f); `fade` 10 f o `wipe`; 90 bpm; Media. Cifras **reales** del usuario.
- **Claves:** `data-bars`, `counter-stat`; transición `fade`.
```json
{"identity":{"trickLine":"The trick is one number per screen with the tallest bar in colour so the argument is made by contrast, not by chart junk.","palette":{"bg":"#F5F2EA","ink":"#17181C","accent":"#E4572E","extra":[]},"fonts":{"display":"Inter","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.06,"halation":0,"vignette":0,"chroma":0},"look":"clean"},
 "music":{"bpm":90,"energy":"media"},
 "scenes":[
  {"id":"bars","type":"data-bars","beats":4,"props":{"title":["Weekly active teams"],"data":[{"label":"Jan","value":24},{"label":"Feb","value":51},{"label":"Mar","value":96}],"suffix":""}},
  {"id":"num","type":"counter-stat","beats":4,"props":{"value":96,"suffix":"%","label":"renewed after year one","caption":"Customer survey","align":"left"},"transitionIn":{"type":"fade","durationFrames":10}}]}
```

## 32. Cifra héroe — `counter-hit` · M9.3 / M1.2 (hook H10)
- **Look:** un número gigante en acento sobre fondo plano, barra de acento y una línea de contexto.
- **Movimiento:** cuenta expo-out durante el 60 % de la escena, barra se dibuja, etiqueta con máscara a partir del beat 1; hold final ≥ 1 s; 120 bpm; Alta si va de gancho.
- **Claves:** `counter-stat` (primer plano de la pieza); transición `flashBurn` hacia la siguiente; textAnim `slam` para el tag.
```json
{"identity":{"trickLine":"The trick is opening on one number that counts up to the claim so the hook is proof, not promise.","palette":{"bg":"#0C0C0E","ink":"#F6F4EE","accent":"#C6FF00","extra":[]},"fonts":{"display":"Anton","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.1,"halation":0.1,"vignette":0.3,"chroma":0.2},"look":"clean"},
 "music":{"bpm":120,"energy":"alta"},
 "scenes":[
  {"id":"hit","type":"counter-stat","beats":4,"props":{"value":40,"suffix":"h","label":"of battery. One charge.","caption":"LAB TESTED","align":"left"},"text":[{"content":"RIVEN R1","role":"tag","anim":"slam","at":{"beat":0}}]},
  {"id":"next","type":"hook-word-slam","beats":3,"props":{"words":["PRESS","PLAY","GO"]},"transitionIn":{"type":"flashBurn","durationFrames":6}}]}
```

## 33. Intro de retícula — `grid-intro` · M1.1 / M9.1
- **Look:** retícula de ingeniería que se dibuja (columnas, filas, marcas «+», coordenadas mono) y un titular que cae glifo a glifo.
- **Movimiento:** guías con stagger 2 f (expo-out 24 f), titular `slamStack` (stagger 3 f, 10 f por glifo, overshoot), subrayado TrimPath con overshoot 5 %; 100–120 bpm; Media.
- **Claves:** `grid-intro`; overlay `grid`; transición `wipe`.
```json
{"identity":{"trickLine":"The trick is a blueprint grid that draws itself and then takes the headline's weight so the brand arrives as structure.","palette":{"bg":"#0A0A0F","ink":"#F2EEE6","accent":"#FF3B1F","extra":[]},"fonts":{"display":"Anton","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.08,"halation":0.1,"vignette":0.3,"chroma":0.1},"look":"clean"},
 "music":{"bpm":120,"energy":"media"},
 "scenes":[
  {"id":"gi","type":"grid-intro","beats":4,"props":{"text":"BUILD ON\nTHE GRID","sub":"design system 3.0"}},
  {"id":"gi2","type":"kinetic-swiss","beats":4,"props":{"mode":"statement","lines":["Structure is","the style."]},"scheme":"light","transitionIn":{"type":"wipe","durationFrames":6}}]}
```

---

# F · LOOPS / ABSTRACTOS

## 34. Remate de partículas — `particles-finale` · M10.1 / M7.3
- **Look:** confeti + chispas sobre fondo oscuro con bloom, titular que entra con tracking.
- **Movimiento:** ráfagas en beats (`bursts`), balística con arrastre (cierre analítico, determinista), titular `trackingIn` (stagger 1 f, 34 f); una sola vez por pieza. Alta.
- **Claves:** `particles-finale`; overlays `sparks`, `bloom`; transición `flashBurn`.
```json
{"identity":{"trickLine":"The trick is holding all the energy back until the last four beats and releasing it as one burst so the payoff feels earned.","palette":{"bg":"#0B0B12","ink":"#F6F3EA","accent":"#FFD23F","extra":["#FF3D8B","#3DDCFF"]},"fonts":{"display":"Anton","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.1,"halation":0.25,"vignette":0.3,"chroma":0.15},"look":"clean"},
 "music":{"bpm":120,"energy":"alta"},
 "scenes":[
  {"id":"build","type":"hook-word-slam","beats":4,"props":{"words":["WAIT","FOR","IT","..."],"beatsPerWord":1}},
  {"id":"fin","type":"particles-finale","beats":4,"props":{"text":"WE DID IT","bursts":[0,1.5,3]},"scheme":"dark","transitionIn":{"type":"flashBurn","durationFrames":6}}]}
```

## 35. Música visual — `visual-music` · M10.3
- **Look:** formas y líneas que reaccionan al beat: HUD, ráfaga radial, chispas y retícula sobre fondo plano, sin copy.
- **Movimiento:** cada elemento entra en un beat distinto (`beat` en `params`), ráfagas en los golpes, cámara quieta; 120–150 bpm; Alta. **La música es la protagonista** (necesita pista real con ese BPM).
- **Claves:** escena `solid` + overlays `hud`, `burstLines`, `sparks`, `grid` con `params.beat(s)`.
```json
{"identity":{"trickLine":"The trick is geometry that is only ever drawn on a beat, so the silence between hits is as visible as the hits.","palette":{"bg":"#0A0A0F","ink":"#EDEDF2","accent":"#FF3B1F","extra":["#2447FF"]},"fonts":{"display":"Space Mono","body":"Inter","mono":"Space Mono"},"easing":"expoOut","texture":{"grain":0.08,"halation":0.2,"vignette":0.3,"chroma":0.2},"look":"clean"},
 "music":{"bpm":120,"energy":"alta"},
 "scenes":[
  {"id":"vm","type":"solid","beats":8,"scheme":"base","overlays":[{"key":"grid","params":{"beat":0}},{"key":"hud","params":{"beat":1,"size":0.6,"value":88,"label":"SYNC"}},{"key":"burstLines","params":{"beats":[2,4,6]}},{"key":"sparks","params":{"beats":[2,4,6]}}]}]}
```

## 36. Loop geométrico — `loop-geometric` · M10.1 / M10.4 (**requiere escena propia**)
- **Look:** forma periódica oddly-satisfying: el primer y el último frame son idénticos en posición **y velocidad** (todo es función periódica de `frame / durationInFrames`).
- **Movimiento:** `easeInOutSine`, sin `spring` ni acumuladores, 1 ciclo por escena; 60 bpm; Calma. El motor no trae una escena de loop: se escribe una (sonnet, `componentes.md §Escenas propias`) y se registra con `registerScene`; el fragmento usa `bauhaus` solo como **borrador** de ritmo (no es un loop perfecto; no entregarlo como tal).
- **Claves:** escena propia `loop-geo` (cuando exista); mientras: `bauhaus`/`memphis`.
```json
{"identity":{"trickLine":"The trick is a shape whose motion is a pure function of the loop phase so the last frame hands off to the first with no seam.","palette": {"bg":"#F3EFE6","ink":"#16161A","accent":"#FF3F10","extra":["#1D3FFF"]},"fonts":{"display":"Inter","body":"Inter","mono":"Space Mono"},"easing":"sineInOut","texture":{"grain":0.04,"halation":0,"vignette":0,"chroma":0},"look":"clean"},
 "music":{"bpm":60,"energy":"calma"},
 "scenes":[
  {"id":"loop","type":"bauhaus","beats":4,"props":{}}]}
```
