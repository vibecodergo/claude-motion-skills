# 03 · CATÁLOGO DE ESTILOS DE MOTION (48 estilos · 10 familias)

Cada estilo trae:
- **Ref:** referentes reales (estudios, diseñadores, obras) de los que se extrae la técnica.
- **Firma visual:** lo que lo hace reconocible.
- **Movimiento:** timing, easing, cadencia.
- **Energía:** nivel (Calma / Media / Alta / Katana) y métricas.
- **Ruta:** cómo se produce.
  - `GEN`: video generado (Seedance 2.5, Kling…)
  - `KEY→GEN`: frame clave en imagen → video desde ese frame
  - `PLATE+EDIT`: se generan placas/fondos/elementos y la tipografía/gráfica se anima en edición
  - `MS:<tipo>`: Higgsfield Marketing Studio V2 (`2d_motion`, `hypermotion`, `mixed_media`, `saas_motion`, `app_video`, `product_link`)
  - `KATANA`: remix de un video de referencia en Higgsfield
- **Receta:** prompt completo (inglés) listo para adaptar. Sustituye lo que está entre `<>`.

> Regla de oro de la familia gráfica: **nunca generes como video una escena cuya protagonista es tipografía, números, UI o gráficos exactos.** El modelo los deforma y pierde el timing. Genera placas y elementos; anima el texto en edición (After Effects, Higgsfield video-editing/Editing Room, CapCut, DaVinci, Rive, Jitter).

---

## FAMILIA M1 — TIPOGRAFÍA CINÉTICA

### M1.1 Retícula suiza cinética
- **Ref:** Josef Müller-Brockmann (*Grid Systems*, 1981), Armin Hofmann, DIA Studio (NY).
- **Firma visual:** retícula de 12 columnas visible o implícita, grotesca, blanco roto + negro + un rojo señal, asimetría calculada.
- **Movimiento:** palabras que se deslizan por las líneas de la retícula; máscaras que revelan; stagger 1–2 f; easeOutExpo 12–16 f; nada sale, se corta.
- **Energía:** Media (0.8 cortes/s), un punch-in de escala 104% en la palabra clave.
- **Ruta:** `PLATE+EDIT`.
- **Receta — placa de textura:**
  ```
  Flat graphic background plate, off-white uncoated paper #F4F1EA with subtle fibre texture and faint offset-print grain, a thin 1px light-grey 12-column grid barely visible, even overcast studio light with no shadows, perfectly flat, no objects. No text, no logos, no watermark.
  ```
- **Spec de animación (edición):** grotesca bold, mayúsculas, tracking -1%. Palabra 1 entra desde la columna 1 deslizándose hacia la derecha (expo-out 14 f); palabra 2 cae desde arriba sobre la columna 7 (expo-out 12 f, +3 f); la palabra clave en #FF3B1F hace punch-in 100→104% en el kick. Cortes en cada barra.

### M1.2 Póster tipográfico de impacto
- **Ref:** tradición del póster deportivo y de conciertos; Paula Scher (Public Theater); tipografía condensada extra-bold.
- **Firma visual:** una palabra gigante que llena el 90% del cuadro, condensada, alto contraste, a veces cortada por los bordes; fotos del sujeto recortadas detrás o delante de las letras.
- **Movimiento:** una palabra por beat; smash cut; la palabra entra escalando 130→100% en 4 f (expo-out); flash blanco de 1 f entre palabras.
- **Energía:** Alta–Katana (2 cortes/s en el estribillo).
- **Ruta:** `PLATE+EDIT` (sujeto recortado con fondo transparente + tipografía en edición).
- **Receta — sujeto recortado:**
  ```
  Full-body studio photograph of <sujeto> mid-stride toward camera, arms swinging, on a seamless mid-grey backdrop, 50mm lens at waist height, hard on-camera flash with a crisp shadow behind, high contrast, Tri-X-style black and white grain. Transparent background. No text, no logos, no watermark.
  ```
- **Spec:** palabra en condensada extra-bold #F4F4F0 sobre #0A0A0A; el sujeto se coloca delante de la palabra (oclusión: su cabeza tapa parte de una letra). Una palabra por beat; en el último beat el fondo invierte a blanco 2 f.

### M1.3 Terminal / typewriter
- **Ref:** interfaces de terminal, *WarGames* (1983), títulos de *Mr. Robot*.
- **Firma visual:** monoespaciada, verde fósforo o ámbar sobre negro, scanlines, cursor de bloque.
- **Movimiento:** escritura carácter a carácter (1 carácter cada 2 f), cursor que parpadea cada 12 f, errores borrados y reescritos.
- **Energía:** Media.
- **Ruta:** `PLATE+EDIT`.
- **Receta — placa CRT:**
  ```
  Macro photograph of a dark CRT monitor glass, deep green-black phosphor #0B140D, visible horizontal scanlines, slight barrel curvature at the edges, faint reflection of a desk lamp in the top-left corner, soft vignette, fine dust on the glass. No text, no logos, no watermark.
  ```
- **Spec:** monoespaciada #7CFF8A con glow de 2 px; cursor de bloque; 1 carácter cada 2 f; la palabra final se queda y parpadea dos veces.

### M1.4 Tipografía variable / líquida
- **Ref:** fuentes variables (ejes de peso y ancho), trabajos de tipografía cinética de DIA Studio.
- **Firma visual:** letras que cambian de peso/ancho como si respiraran; una sola palabra por pantalla.
- **Movimiento:** eje de peso 100→900 en easeInOutSine de 24 f; letras que empujan a sus vecinas.
- **Energía:** Calma–Media.
- **Ruta:** `PLATE+EDIT` (requiere fuente variable en el editor).
- **Spec:** palabra centrada en grotesca variable; peso respira 300↔800 al ritmo del bajo; al final se condensa al ancho mínimo y aparece el logo.

### M1.5 Palabra por corte (lyric / manifesto)
- **Ref:** edits de manifiesto en redes; técnica "frase deletreada a través de héroes" (método Katana).
- **Firma visual:** una o dos palabras por corte dentro de una ventana redondeada o pegadas al sujeto, a menudo detrás de su cabeza.
- **Movimiento:** cada palabra aparece con fade de 4 f en el beat; el corte de imagen coincide con la palabra.
- **Energía:** Alta.
- **Ruta:** `GEN` (planos sin texto) + texto en edición.
- **Receta — plano base:**
  ```
  @image1 is <la persona>, keep her exact face, hair and <prendas> in every shot.
  Documentary-style portrait film, real locations, natural overcast light, 35mm handheld camera with gentle breathing sway, Portra 400 colour, fine grain. She is calm and focused.
  Shot 1 (0-2s): medium close-up, she turns her head from profile to face the lens, camera locked.
  Shot 2 (2-4s): wide shot, she walks away from camera across an empty basketball court, camera static.
  Shot 3 (4-6s): close-up of her hands taping her knuckles, camera slowly pushes in 10 cm.
  Shot 4 (6-8s): low angle medium shot, she looks down into the lens, wind moves her hair.
  No text, no logos, no watermark.
  ```
- **Spec:** frase dividida en 1–2 palabras por plano; ventana redondeada blanca 18% de ancho detrás de la cabeza; texto negro grotesca medium.

### M1.6 Editorial de lujo (serif)
- **Ref:** revistas de moda, tipografía didona, títulos de casas de moda.
- **Firma visual:** didona alto contraste, mucho aire, tracking amplio en mayúsculas pequeñas, fotografía de bodegón detrás.
- **Movimiento:** fade + tracking que se cierra de +30% a +8% en 30 f (easeOutExpo); cortes lentos.
- **Energía:** Calma.
- **Ruta:** `KEY→GEN` (bodegón con movimiento mínimo) + texto en edición.
- **Receta:**
  ```
  Prop: <producto: material, color, forma, marcas>. It keeps its exact shape, colour and markings in every shot.
  Slow still-life film on honed travertine against a warm plaster wall #D8CFC4, one hard late-afternoon sun beam from frame right through a window, long sharp shadows, 100mm macro lens, fine 35mm grain.
  Shot 1 (0-4s): the product stands on the left third, the sun beam slowly slides across the stone toward it, camera locked.
  Shot 2 (4-8s): extreme close-up of the cap edge, the light reaches it and a thin highlight travels along the metal, camera drifts 2 cm left.
  No text, no logos, no watermark.
  ```

---

## FAMILIA M2 — GRÁFICO 2D Y FORMAS

### M2.1 Recorte de papel modernista
- **Ref:** Saul Bass (*Vertigo* 1958, *Anatomy of a Murder* 1959), Kuntzel + Deygas (*Catch Me If You Can*, 2002).
- **Firma visual:** formas planas recortadas a mano con bordes irregulares, 2–3 colores, mucho negro, la tipografía como forma.
- **Movimiento:** stop-motion on 2s, desplazamientos laterales, una forma se convierte en otra (la mano → la flecha); easing duro.
- **Energía:** Media.
- **Ruta:** `GEN` o `MS:2d_motion`.
- **Receta:**
  ```
  Hand-cut paper animation in the tradition of 1950s modernist film titles: flat construction paper shapes in signal red #E63B2E, cream #F2E8D5 and black #111111, slightly rough scissor-cut edges with visible paper fibre, shot from directly above on a light table, stop-motion on twos with tiny frame-to-frame jitter.
  Shot 1 (0-3s): a black jagged paper hand slides in from frame left and stops at the centre.
  Shot 2 (3-6s): the hand's fingers fold away one by one and the shape becomes a red arrow pointing right.
  Shot 3 (6-9s): the arrow slides off frame right and reveals a cream rectangle that splits into three bars.
  No text, no logos, no watermark.
  ```

### M2.2 Bauhaus / constructivista
- **Ref:** Oskar Schlemmer (*Triadic Ballet*), El Lissitzky, Rodchenko, László Moholy-Nagy.
- **Firma visual:** círculo, cuadrado, triángulo y diagonales; rojo, negro, crema, a veces amarillo; composición en diagonal.
- **Movimiento:** formas que construyen la composición pieza a pieza; rotaciones de 45°; easeInOutQuart.
- **Energía:** Media.
- **Ruta:** `MS:2d_motion` o `GEN`.
- **Receta:**
  ```
  Constructivist graphic animation, flat geometric shapes printed on aged cream paper #EFE6D2 with letterpress texture and slight ink spread: a red #D72C16 circle, a black #141414 diagonal bar and a yellow #F2B701 triangle. Camera locked top-down.
  Shot 1 (0-3s): the black bar slides in diagonally from bottom-left and locks at 45 degrees.
  Shot 2 (3-6s): the red circle rolls along the bar and stops at its upper end with a small settle.
  Shot 3 (6-9s): the triangle drops in from above, rotates 45 degrees and wedges under the bar, completing a balanced composition.
  No text, no logos, no watermark.
  ```

### M2.3 Memphis pop
- **Ref:** Ettore Sottsass y Memphis Group (Milán, 1981).
- **Firma visual:** patrones de garabatos, zigzag, puntos, formas primarias, sombras duras desplazadas, color contrastado.
- **Movimiento:** rebotes con easeOutBack, patrones que giran lentamente, objetos que entran a golpes.
- **Energía:** Media–Alta.
- **Ruta:** `MS:2d_motion` / `GEN`.
- **Receta:**
  ```
  1980s Memphis-design motion graphics: flat shapes with hard offset drop shadows, squiggle and confetti-dot patterns, colours #FF5C8A pink, #00B2CA teal, #FFD23F yellow, #1D1D1D black on #FFFFFF. Flat vector rendering with slight screen-print grain. Camera locked.
  Shot 1 (0-2s): a teal squiggle draws itself across the frame from left to right.
  Shot 2 (2-4s): a yellow cylinder drops from the top, squashes on landing and bounces once with overshoot.
  Shot 3 (4-6s): a pink zigzag pattern slides in behind it and slowly rotates 10 degrees.
  No text, no logos, no watermark.
  ```

### M2.4 Iconografía plana suiza (explicativo)
- **Ref:** Otl Aicher (pictogramas de Múnich 1972), sistemas de señalética.
- **Firma visual:** iconos de trazo uniforme, retícula, 2 colores + neutro, sin degradados.
- **Movimiento:** trazos que se dibujan (stroke reveal 12 f), iconos que se transforman entre sí por puntos compartidos.
- **Energía:** Media.
- **Ruta:** `PLATE+EDIT` (iconos vectoriales con Recraft vector / editor) o `MS:2d_motion`.
- **Receta — set de iconos (imagen):**
  ```
  Set of 6 pictograms on a strict grid: <lista de conceptos>. Uniform 4px stroke weight, rounded caps, built on a 24-unit grid, colour #0B1E3F on #F3F1EC, one accent element per icon in #2EE6A6, no gradients, no shadows, generous spacing between icons.
  ```
  (Modelo: `recraft_v4_1` con `model_type: vector` y `colors`.)

### M2.5 Risografía en movimiento
- **Ref:** cultura zine, imprentas riso (Hato Press, Londres).
- **Firma visual:** 2–3 tintas planas superpuestas que se mezclan, desregistro, grano de tóner.
- **Movimiento:** on 3s; el desregistro cambia cada frame; capas que se deslizan con pequeño retraso.
- **Energía:** Media.
- **Ruta:** `GEN` / `KEY→GEN`.
- **Receta:**
  ```
  Risograph-printed animation, two inks only: fluorescent pink #FF48B0 and federal blue #3255A4 overprinting into purple, on off-white paper #F5F1E8, visible toner grain, misregistration between inks that shifts slightly every frame, animated on threes.
  Shot 1 (0-3s): a bicycle rider crosses the frame from left to right in profile, the pink and blue layers slightly out of sync.
  Shot 2 (3-6s): close-up of the spinning front wheel, spokes drawn as rough halftone lines.
  No text, no logos, no watermark.
  ```

---

## FAMILIA M3 — PERSONAJE 2D

### M3.1 Personaje geométrico con carácter
- **Ref:** Buck (LA/NY), Oddfellows, Ordinary Folk (Jorge R. Canedo Estrada), Giant Ant.
- **Firma visual:** personajes construidos con primitivas, silueta distintiva (no el "flat corporativo" de brazos largos), sombras planas, grano fino.
- **Movimiento:** overlapping action exagerado, arcos claros, transiciones por forma (un círculo se vuelve cabeza).
- **Energía:** Media.
- **Ruta:** `GEN` o `MS:2d_motion`.
- **Receta:**
  ```
  2D character animation built from simple geometric primitives: a short courier character with a square torso, a round head with a single dot eye, triangle cap, tube limbs that bend in clean arcs. Flat two-tone shading with fine grain texture, palette #F25C3B orange, #2E3A59 navy, #F7EFE2 cream. Clean vector look with hand-drawn line wobble.
  Shot 1 (0-3s): the courier runs in from frame left carrying a parcel, cap and scarf lagging behind with overlapping action.
  Shot 2 (3-6s): he skids to a stop, body squashes forward then settles, he lifts the parcel above his head.
  No text, no logos, no watermark.
  ```

### M3.2 Rubber hose años 30
- **Ref:** Fleischer Studios (Betty Boop, Popeye), Ub Iwerks.
- **Firma visual:** extremidades sin codos, guantes blancos, ojos "pie-cut", B/N o technicolor temprano, flicker de película.
- **Movimiento:** todo rebota en el beat, squash & stretch extremo, ciclos de bounce.
- **Energía:** Alta.
- **Ruta:** `GEN`.
- **Receta:**
  ```
  1930s rubber-hose cartoon on black-and-white film: a coffee cup character with bendy boneless arms, white four-finger gloves and pie-cut eyes, bouncing on a kitchen counter. Everything in the background also bounces on the beat. Extreme squash and stretch, animated on twos, gentle film flicker, gate weave and dust specks.
  Shot 1 (0-4s): the cup bounces three times on the beat, then tips its lid like a hat.
  No text, no logos, no watermark.
  ```

### M3.3 Acción sakuga
- **Ref:** Yutaka Nakamura (Studio Bones), Golden Wolf (Londres), archivo Sakugabooru.
- **Firma visual:** impact frames invertidos, smears, perspectiva extrema, debris geométrico, líneas de velocidad.
- **Movimiento:** anticipación con hold → aceleración brutal → impact frame 2–3 f → hold.
- **Energía:** Katana.
- **Ruta:** `GEN` (look estilizado: keyframe generado como referencia de estilo).
- **Receta:**
  ```
  Hand-drawn anime action animation, cel shading with hard two-tone shadows, thick ink lines, painted sky background.
  Shot 1 (0-2s): a sprinter crouches in the starting blocks, absolutely still, only her hair moves in the wind.
  Shot 2 (2-3s): she explodes forward, extreme foreshortening toward the lens, smear frames on the legs, speed lines fill the background.
  Shot 3 (3-4s): a 2-frame impact frame inverted to black and white as her foot hits the ground, angular debris kicks up.
  No text, no logos, no watermark.
  ```

### M3.4 Ligne claire
- **Ref:** Hergé, Moebius (Jean Giraud).
- **Firma visual:** línea uniforme fina, color plano sin sombras de degradado, paisajes vastos y limpios.
- **Movimiento:** paneos lentos sobre paisajes, personajes pequeños en grandes espacios, on 2s.
- **Energía:** Calma.
- **Ruta:** `KEY→GEN`.
- **Receta:**
  ```
  Ligne claire comic animation: uniform thin black outlines, flat pastel colours with no gradients, #F2C6A0 sand, #8FB9A8 sage, #E07A5F terracotta, #3D405B ink. A vast desert plateau with organic white architecture.
  Shot 1 (0-5s): a tiny traveller in a long coat walks along a ridge, camera slowly trucks right across the landscape, animated on twos.
  No text, no logos, no watermark.
  ```

---

## FAMILIA M4 — 3D DE PRODUCTO / CGI

### M4.1 Estudio de materiales
- **Ref:** ManvsMachine (Londres; campañas Nike Air Max, Apple), Tendril (Toronto).
- **Firma visual:** cyclorama de color sólido, materiales con física real (silicona, goma, tela, metal), luz suave grande, cero ruido visual.
- **Movimiento:** simulación con peso: compresión → rebote; telas que caen; cortes al beat.
- **Energía:** Media–Alta.
- **Ruta:** `KEY→GEN` (foto real del producto como referencia) o `MS:hypermotion`.
- **Receta:**
  ```
  @image1 is the product. Keep its exact shape, colours, materials and markings in every shot.
  Abstract 3D product film on a seamless solid tangerine #FF7A1A cyclorama, one very large soft key light from above-left, soft contact shadows, physically weighted simulation, crisp macro detail.
  Shot 1 (0-3s): the product rests on a soft silicone cushion; a polished steel cylinder slowly presses down on the cushion beside it, the cushion compresses and the product tilts 5 degrees, camera locked.
  Shot 2 (3-5s): the cylinder lifts, the cushion rebounds and launches the product 20 cm up, it rotates a quarter turn and lands upright with a small settle.
  Shot 3 (5-7s): close-up of the product's surface texture as it settles, camera pushes in 5 cm and stops.
  No text, no logos, no watermark.
  ```

### M4.2 Gravedad cero
- **Ref:** campañas de tecnología de consumo; preset Higgsfield "Floating Roll".
- **Firma visual:** producto flotando con piezas o ingredientes alrededor, rotación lenta, fondo degradado mínimo.
- **Movimiento:** rotación lenta 30°/s en easeInOutSine; partes que orbitan a distintas velocidades (paralaje).
- **Energía:** Calma.
- **Ruta:** `KEY→GEN`.
- **Receta:**
  ```
  @image1 is the product. Keep its exact shape, colours, materials and markings.
  Zero-gravity product film in a dark studio #101214, a single strip softbox above and a thin rim light from behind-right tracing the product's edge.
  Shot 1 (0-5s): the product floats at the centre and slowly rotates 90 degrees clockwise; <3 ingredientes/piezas reales> drift around it at different distances and speeds, the nearest one passes in front of the lens out of focus; camera locked.
  No text, no logos, no watermark.
  ```

### M4.3 Líquido que envuelve / splash
- **Ref:** fotografía de bebidas en alta velocidad; presets Higgsfield "Liquid Wrap" y "Water Splash".
- **Firma visual:** líquido con viscosidad correcta (agua ≠ miel ≠ leche), gotas nítidas, luz de contraluz que lo hace translúcido.
- **Movimiento:** speed ramp: tiempo real → 25% en el impacto → tiempo real.
- **Energía:** Alta en el impacto.
- **Ruta:** `KEY→GEN`.
- **Receta:**
  ```
  @image1 is the can. Keep its exact shape, colours and label in every shot.
  High-speed beverage film on a black backdrop, one hard backlight behind the liquid making it glow translucent amber, a small white fill card from the left, droplets frozen sharp.
  Shot 1 (0-2s): the can stands still, a ribbon of cold amber liquid rises from below and spirals once around it, real speed.
  Shot 2 (2-4s): the liquid crashes against itself above the can into a crown splash, slowed to quarter speed at the peak, then returns to real speed as droplets fall.
  No text, no logos, no watermark.
  ```

### M4.4 Macro glide / textura
- **Ref:** fotografía de producto macro; presets Higgsfield "Macro Glide", "Texture Track", "Label Trace".
- **Firma visual:** superficie del producto ocupando todo el cuadro, profundidad de campo mínima, luz rasante que revela textura.
- **Movimiento:** cámara que se desliza paralela a la superficie a velocidad constante, foco que viaja.
- **Energía:** Calma.
- **Ruta:** `KEY→GEN`.
- **Receta:**
  ```
  @image1 is the product. Keep its exact materials and markings.
  Macro product film, 100mm macro lens, raking light from a single low softbox at frame left that reveals every surface texture, shallow depth of field.
  Shot 1 (0-4s): camera glides slowly from left to right along the <superficie: costura/grano/tejido>, 5 cm of travel, constant speed, focus follows the stitching.
  No text, no logos, no watermark.
  ```

### M4.5 Clay / toy CGI
- **Ref:** estética de juguete de vinilo y plastilina digital; campañas de apps con personajes redondeados.
- **Firma visual:** formas redondeadas, material mate tipo arcilla con huellas sutiles, colores pastel saturados, luz de estudio suave.
- **Movimiento:** squash & stretch suave, rebotes con easeOutBack.
- **Energía:** Media.
- **Ruta:** `GEN` / `MS:hypermotion`.
- **Receta:**
  ```
  Matte clay-like CGI with subtle fingerprint texture on every surface, rounded soft forms, pastel palette #F6C9C2, #B8D8D0, #F3E3B5, one large soft key light and warm bounce from below, soft contact shadows on a pale seamless floor.
  Shot 1 (0-3s): a small clay house sits on the floor; its roof pops up with a squash-and-stretch bounce and a clay sun rises out of it.
  Shot 2 (3-6s): the sun floats up and settles in the top-right corner with a gentle overshoot, camera slowly pulls back 20%.
  No text, no logos, no watermark.
  ```

### M4.6 Vista explotada / cómo funciona
- **Ref:** ilustración técnica, despieces de ingeniería, campañas de hardware.
- **Firma visual:** piezas separándose en el eje, alineadas, con espacios iguales; fondo limpio; luz de estudio técnica.
- **Movimiento:** las piezas se separan en secuencia (stagger 3 f), hold, se vuelven a ensamblar con easeInOutQuart.
- **Energía:** Media.
- **Ruta:** `KEY→GEN` (requiere fotos del producto; si hay piezas internas reales, fotografiarlas).
- **Receta:**
  ```
  @image1 is the product. Keep its exact shape, colours and markings.
  Technical product film on a seamless light-grey #E6E7E9 background, even soft studio light from above, precise engineering look.
  Shot 1 (0-4s): the product separates vertically into its <número> real layers, one after another from top to bottom, each layer stops with equal spacing, camera at a 30-degree three-quarter angle, locked.
  Shot 2 (4-6s): the layers reassemble in reverse order with a weighted ease and the product rotates 20 degrees to face the camera.
  No text, no logos, no watermark.
  ```

---

## FAMILIA M5 — MIXED MEDIA / COLLAGE

### M5.1 Collage de archivo (cut-out)
- **Ref:** Terry Gilliam (animaciones de *Monty Python's Flying Circus*), Hannah Höch, Ariel Costa (Blinkmyth).
- **Firma visual:** recortes fotográficos con bordes de tijera, sombras proyectadas, escalas absurdas, tramas de periódico.
- **Movimiento:** piezas con pivotes visibles, bocas que se abren como bisagra, entradas a golpes on 2s.
- **Energía:** Media–Alta.
- **Ruta:** `MS:mixed_media` o `KEY→GEN`.
- **Receta:**
  ```
  Cut-out collage animation made of vintage halftone newspaper photographs with visible white scissor edges and soft drop shadows on an aged cream paper background, animated on twos with visible pivot points.
  Shot 1 (0-3s): a giant cut-out hand descends from the top of frame and places a small house onto a hill made of a torn map.
  Shot 2 (3-6s): the house's roof hinges open like a mouth and three paper birds fly out to the right.
  No text, no logos, no watermark.
  ```

### M5.2 Zine fotocopiado (firma Katana)
- **Ref:** preset Katana de Higgsfield (zine fotocopiado); cultura punk zine; fotocopia xerox.
- **Firma visual:** umbral duro blanco/negro tipo fotocopia, UN color de acento (lima ácido, rojo o azul), contorno de bolígrafo que vibra alrededor del sujeto, garabatos (estrellas, flechas, corazones) dibujados a mano, stickers die-cut.
- **Movimiento:** corte en cada beat; contorno con line boil cada frame; garabatos que aparecen en 2 f; el final vuelve al primer frame (loop).
- **Energía:** Katana (2–3 cortes/s).
- **Ruta:** `GEN` (planos limpios de estudio blanco) + umbral, contorno, garabatos y stickers en edición; o `KATANA` con referencia.
- **Receta — plano limpio para tratar:**
  ```
  @image1 is the woman and her complete outfit. Keep her exact face, hair and <prendas exactas> in every shot.
  Fashion film on a seamless pure white studio cyclorama, bright high-key on-camera flash look, crisp detail, handheld camera with a light natural drift. She is calm and cool, an understated stare.
  Shot 1 (0-2s): full-length, she flicks her hair over one shoulder.
  Shot 2 (2-4s): medium shot, both hands slide into her hair, eyes half closed.
  Shot 3 (4-6s): close-up, she looks straight into the lens and tilts her head.
  No text, no logos, no watermark.
  ```
- **Tratamiento en edición:** umbral B/N al 55% (cuidado: en primeros planos conservar detalle del rostro bajando el umbral, no aplastar la cara a negro) · un acento #C6FF00 · contorno blanco de 6 px con boil · garabatos de bolígrafo · stickers die-cut (generados aparte con fondo transparente).
- **Receta — stickers (imagen):**
  ```
  A single die-cut vinyl sticker of <objeto>. Bold flat graphic illustration, thick clean white die-cut border around the whole shape, colours only black, white and <color de acento>, slight screen-print grain. Centered on a plain light grey background. No text, no letters, no logo, no watermark.
  ```

### M5.3 Scrapbook stop-motion
- **Ref:** álbumes de recortes, papelería, animación de objetos planos.
- **Firma visual:** fotos instantáneas, cinta adhesiva, papel cuadriculado, notas manuscritas, luz de escritorio.
- **Movimiento:** elementos que se colocan uno a uno a mano (aparecen en 1 f con leve rotación), on 3s.
- **Energía:** Media.
- **Ruta:** `GEN`.
- **Receta:**
  ```
  Overhead stop-motion of a scrapbook page on a wooden desk, warm desk-lamp light from top-left, animated on threes with slight frame-to-frame light flicker.
  Shot 1 (0-4s): instant photos of <tema> appear one by one on the page, each slightly rotated, a strip of masking tape snaps over each corner.
  Shot 2 (4-6s): a hand-drawn arrow in blue ballpoint draws itself from the last photo toward the empty corner.
  No text, no logos, no watermark.
  ```

### M5.4 Foto + ilustración (doodle over)
- **Ref:** campañas de moda con ilustración encima, edits de redes con dibujo animado sobre video.
- **Firma visual:** video real con trazos blancos animados encima (contornos, alas, coronas, flechas), boil de línea.
- **Movimiento:** los trazos se dibujan en 6–8 f y siguen al sujeto; on 2s.
- **Energía:** Alta.
- **Ruta:** `GEN` (plano limpio) + dibujo en edición.

---

## FAMILIA M6 — ANALÓGICO / HECHO A MANO

### M6.1 Stop-motion de objetos
- **Ref:** PES (Adam Pesapane, *Western Spaghetti*, 2008), Jan Švankmajer.
- **Firma visual:** objetos reales cotidianos que se convierten en otros, mesa vista desde arriba, micro-flicker de luz.
- **Movimiento:** on 2s, cada objeto con anticipación de 3 f.
- **Energía:** Media.
- **Ruta:** `GEN`.
- **Receta:**
  ```
  Tabletop stop-motion animation on twos, overhead camera, a scratched wooden cutting board, hard morning window light from the top-left with cool blue shadows, tiny lighting flicker between frames.
  Shot 1 (0-3s): a pile of red bell pepper strips slides together and arranges itself into the shape of a flame.
  Shot 2 (3-6s): the flame shape flickers, then the strips fall into a cast-iron pan that enters from frame right.
  No text, no logos, no watermark.
  ```

### M6.2 Claymation
- **Ref:** Aardman (*Wallace & Gromit*), Laika.
- **Firma visual:** plastilina con huellas dactilares, ojos de cuenta, sets en miniatura.
- **Movimiento:** on 2s, boil sutil de la arcilla.
- **Energía:** Calma–Media.
- **Ruta:** `GEN`.
- **Receta:**
  ```
  Claymation in a miniature set: plasticine characters with visible fingerprints and tool marks, bead eyes, a tiny bakery interior with felt and cardboard props, warm practical light from a miniature lamp, animated on twos with subtle clay boil.
  Shot 1 (0-4s): a round baker character pulls a tray of bread out of a cardboard oven, steam made of cotton wool rises, he leans back proudly.
  No text, no logos, no watermark.
  ```

### M6.3 Animación directa sobre película
- **Ref:** Len Lye (*A Colour Box* 1935, *Free Radicals* 1958), Norman McLaren (*Begone Dull Care* 1949), Stan Brakhage.
- **Firma visual:** pintura y rayado sobre la tira de película, cambia cada frame, tintas saturadas.
- **Movimiento:** caos controlado sincronizado con percusión.
- **Energía:** Alta.
- **Ruta:** `GEN` (como textura/transición) o placa para overlay.
- **Receta:**
  ```
  Abstract animation painted and scratched directly onto 35mm film: inky magenta and yellow dyes, hand-scratched white lines, sprocket holes visible at the frame edges, every frame different, lines jump on each drum hit.
  Shot 1 (0-4s): vertical scratched lines vibrate and multiply, then collapse into a single pulsing circle.
  No text, no logos, no watermark.
  ```

### M6.4 Rotoscopia
- **Ref:** Richard Linklater (*Waking Life*, *A Scanner Darkly*; Rotoshop de Bob Sabiston), a-ha "Take On Me" (1985), Ralph Bakshi.
- **Firma visual:** movimiento humano real convertido en dibujo, contornos que flotan, color plano por zonas.
- **Movimiento:** movimiento real + line boil.
- **Energía:** Media.
- **Ruta:** video real o generado → estilización (Genjutsu Styles en Higgsfield redibuja tu video conservando el movimiento).
- **Receta (estilo para aplicar a un video):**
  ```
  Rotoscoped animation over live action: confident drawn contour lines following real human motion, flat colour zones that shift slightly frame to frame, gentle line boil, muted palette #E9D8A6, #4F6D7A, #C0504D.
  ```

---

## FAMILIA M7 — EDITS DE ALTA ENERGÍA (MÉTODO KATANA / SOCIAL)

> Estas piezas viven del montaje. El modelo genera planos limpios; la energía (flashes, shakes, punch-ins, speed ramps, tipografía) se construye en edición sobre el beat. En Higgsfield, con un video de referencia, la ruta es `KATANA`.

### M7.1 Aura edit
- **Ref:** receta "aura" del método Katana; edits de moda en redes.
- **Firma visual:** estudio blanco high-key o locación limpia, flash directo, sujeto inmóvil y seguro, viento lateral constante, slow motion.
- **Movimiento:** slow motion en el sujeto; cortes en el beat; flash blanco de 2 f para esconder cortes; punch-in 100→108% en el drop.
- **Energía:** Alta (1.5 cortes/s) con momentos de calma.
- **Ruta:** `GEN` + edición, o `KATANA`.
- **Receta:**
  ```
  @image1 is the man and his complete outfit. Keep his exact face, hair, <prendas exactas una por una> in every shot.
  Slow-motion fashion film on a seamless pure white studio cyclorama, bright high-key flash look, crisp detail. A strong studio wind fan blows from the side the whole time. He is calm, unbothered and completely confident, a cool understated stare, no smiling.
  Shot 1 (0-4s): full-length, he stands perfectly still with his hands in his jacket pockets while the wind pushes his jacket and hair sideways; he slowly lifts his chin and looks straight into the lens.
  Shot 2 (4-7s): low angle from floor level looking up at him, he looks down into the lens, fabric fluttering.
  Shot 3 (7-10s): medium shot, he slowly turns his head from profile to face the camera.
  Shot 4 (10-14s): full-length slow-motion walk straight toward the camera, hands in pockets, wind streaming behind him.
  No text, no logos, no watermark.
  ```

### M7.2 Sigma / phonk edit
- **Ref:** edits de redes con phonk; contraste B/N, speed ramps.
- **Firma visual:** blanco y negro de alto contraste o desaturado frío, grano grueso, viñeta, sujeto serio.
- **Movimiento:** speed ramp en cada drop (normal → 30% → normal), shake duro de 6 f en el kick, zoom punch, flash a blanco 1 f.
- **Energía:** Katana (3 cortes/s en el drop).
- **Ruta:** `GEN` + edición / `KATANA`.
- **Receta:**
  ```
  @image1 is the man. Keep his exact face, hair and <prendas> in every shot.
  Moody black-and-white street film at night, hard single streetlight from above, deep shadows, wet asphalt reflections, heavy Tri-X-style grain. He is silent and focused, a cold stare.
  Shot 1 (0-2s): close-up, he slowly raises his eyes to the lens, camera locked.
  Shot 2 (2-4s): fast handheld push-in toward his face, hard and slightly shaky, 1 second, stops on the eyes.
  Shot 3 (4-6s): wide shot from behind, he walks into the streetlight cone and stops.
  Shot 4 (6-8s): whip pan left to a close-up of his hand tightening into a fist.
  No text, no logos, no watermark.
  ```

### M7.3 Flash-cut al beat (burn)
- **Ref:** técnica de cortes escondidos con sobreexposición (método Katana: "un destello de sobreexposición esconde cada jump cut").
- **Firma visual:** cada corte pasa por un "burn" a blanco de 2–3 f; colores pastel sobreexpuestos; pixel mosaic de 2 f.
- **Movimiento:** jump cuts en cada beat; gráficos (estrellas, contornos, letras) en las sílabas.
- **Energía:** Katana.
- **Ruta:** `GEN` (plato de gestos) + edición.
- **Receta — plato de gestos (selfie):**
  ```
  Realistic phone front-camera selfie video at arm's length of the woman from @image1: same face, <pelo>, <prendas>, <accesorios>. <Locación concreta con 2–3 objetos reales>. Soft overexposed daylight, lifted creamy whites. Handheld micro-wobble, chest-up framing, her hands always visible near her face.
  0.0-0.8s: <gesto 1>.
  0.8-1.6s: <gesto 2>.
  1.6-2.6s: <gesto 3>.
  2.6-3.6s: <gesto 4>.
  3.6-4.6s: <gesto final>.
  Natural, friendly, understated expressions. One continuous take, no cuts, no on-screen text.
  ```
  (Duración del clip: 1.6–2× la rutina; los gestos que no puedes perder, primero.)

### M7.4 Glitch / datamosh controlado
- **Ref:** estética de compresión rota (datamoshing), videoclips electrónicos.
- **Firma visual:** bloques de macroblock, arrastre de píxeles entre planos, RGB split de 2–4 px.
- **Movimiento:** el glitch dura 4–8 f y siempre cae en un acento musical; el resto limpio.
- **Energía:** Alta.
- **Ruta:** `GEN` (planos) + efecto en edición. No pedir el glitch al modelo de video.

### M7.5 Deporte con speed ramp
- **Ref:** spots de marcas deportivas, cine de acción con rampas de velocidad.
- **Firma visual:** cuerpo en acción real, polvo/agua/sudor nítido, cámara a ras de suelo, luz dura lateral.
- **Movimiento:** normal → 20% en el pico del gesto → normal; shake en el impacto.
- **Energía:** Alta.
- **Ruta:** `GEN`.
- **Receta:**
  ```
  @image1 is the athlete. Keep her exact face, hair and <prendas y calzado exactos> in every shot.
  Sports film on a red clay running track at sunrise, hard low side sun from frame left with long shadows, dust in the air lit by the sun, 35mm look, fine grain.
  Shot 1 (0-2s): ground-level close-up, her spike shoe slams into the clay and kicks up a spray of dust, slowed to 20% at impact, then real speed.
  Shot 2 (2-4s): side tracking shot at running speed, camera keeps her in the centre, real speed.
  Shot 3 (4-6s): front low angle, she crosses the frame, sweat drops lit by the sun, slowed at the peak of her stride.
  No text, no logos, no watermark.
  ```

### M7.6 Serie fotográfica a cámara fija
- **Ref:** técnica "photo series" del método Katana: cámara bloqueada, un detalle cambia cada 1–2 frames en el beat.
- **Firma visual:** mismo encuadre, la ciudad/objeto/vestuario cambia en cada beat.
- **Movimiento:** cortes secos 1–2 f; nada se mueve dentro del plano.
- **Energía:** Katana.
- **Ruta:** **imágenes fijas + edición** (no video). Genera 8–16 imágenes con el mismo encuadre y cambia un elemento.
- **Receta (imagen base):**
  ```
  Locked tripod photograph of <lugar>, 35mm lens at eye level, <luz>, <paleta>. <Elemento que cambia>: <variación n>. Everything else identical: same framing, same objects, same light.
  ```

### M7.7 Y2K chrome
- **Ref:** gráfica techno de finales de los 90, The Designers Republic (*Wipeout*, 1995).
- **Firma visual:** cromo líquido, estrellas de 4 puntas, cuadrículas de perspectiva, pictogramas industriales, ácido sobre gris.
- **Movimiento:** elementos que se "instalan" con cortes secos, rotaciones rápidas de cromo, parpadeos.
- **Energía:** Alta.
- **Ruta:** `PLATE+EDIT` (elementos de cromo generados con fondo transparente) o `MS:hypermotion`.
- **Receta — elemento:**
  ```
  A single liquid-chrome four-pointed star with soft bevelled edges, reflecting a cool grey studio environment and one acid-yellow #E6FF00 light strip, isolated on a transparent background. No text, no logos, no watermark.
  ```

---

## FAMILIA M8 — TÍTULOS CINEMATOGRÁFICOS

### M8.1 Títulos Saul Bass
- Ver M2.1, aplicado a títulos: tipografía integrada en la forma, el nombre de la marca aparece al final dentro de la figura.

### M8.2 Película rayada (Se7en)
- **Ref:** Kyle Cooper (títulos de *Se7en*, 1995).
- **Firma visual:** 16mm rayado a mano, texto grabado sobre la emulsión, saltos de registro, frames quemados.
- **Movimiento:** cortes nerviosos de 2–6 f, jitter, flashes de exposición.
- **Energía:** Alta.
- **Ruta:** `GEN` (macros de objetos) + textura de película y texto en edición.
- **Receta:**
  ```
  Unsettling macro film on scratched 16mm: extreme close-ups of <objetos del tema> on a dark workbench, one hard desk lamp, frames jump out of registration, gate weave, occasional burnt-out white frames, dust and hair on the gate.
  Shot 1 (0-2s): a fingertip slowly turns the page of a handwritten notebook.
  Shot 2 (2-3s): a razor blade cuts a strip from a photograph.
  Shot 3 (3-5s): ink drips onto a typed sheet and spreads.
  No text, no logos, no watermark.
  ```

### M8.3 Doble exposición de prestigio
- **Ref:** Patrick Clair (títulos de *True Detective* T1, *Westworld*), Elastic (*Game of Thrones*), Imaginary Forces (*Mad Men*, *Stranger Things*).
- **Firma visual:** silueta humana rellena de paisaje, macro de objetos simbólicos, paleta desaturada ámbar/negro.
- **Movimiento:** push-in muy lento (8–12 s), revelado por foco.
- **Energía:** Calma.
- **Ruta:** `GEN` (dos capas) + composición en edición, o `KEY→GEN` con el frame compuesto.
- **Receta — capa de paisaje:**
  ```
  Desaturated documentary landscape at dusk: <paisaje del tema>, amber sky #C08A3E fading into near-black #1C1A17, low haze, extremely slow dolly push-in over 8 seconds, shallow depth of field.
  No text, no logos, no watermark.
  ```

### M8.4 Step-printing (Wong Kar-wai)
- **Ref:** Wong Kar-wai y Christopher Doyle (*Chungking Express* 1994, *Fallen Angels* 1995, *In the Mood for Love* 2000).
- **Firma visual:** obturación lenta con frames repetidos (el sujeto deja estelas), neón práctico reflejado en vidrio mojado, encuadres a través de marcos.
- **Movimiento:** cámara en mano íntima; el sujeto tartamudea en estelas mientras el fondo corre.
- **Energía:** Media.
- **Ruta:** `GEN` + step-print en edición (duplicar frames con mezcla).
- **Receta:**
  ```
  Night city film, handheld 35mm camera close to the subject, saturated practical neon reflected in wet glass, sodium-orange and green light mixing on her face, heavy grain.
  Shot 1 (0-4s): she stands still at a noodle-bar counter while a crowd streaks past behind her; camera drifts slowly around her shoulder.
  Shot 2 (4-7s): seen through a rain-streaked window, she lifts a paper cup and looks out at the street.
  No text, no logos, no watermark.
  ```

---

## FAMILIA M9 — UI, DATOS Y SAAS

### M9.1 FUI funcional
- **Ref:** Territory Studio (*Blade Runner 2049*, *The Martian*), GMUNK (*Tron: Legacy*, *Oblivion*), Perception (Marvel).
- **Firma visual:** líneas de 1 px, monoespaciada, 1–2 colores, cada dato tiene sentido narrativo.
- **Movimiento:** barridos de escaneo, contadores, ticks a 12 fps, elementos que se trazan.
- **Energía:** Media.
- **Ruta:** `PLATE+EDIT` (la interfaz se anima en edición sobre una placa de fondo generada).

### M9.2 SaaS / producto digital
- **Ref:** lanzamientos de producto de software; Higgsfield Marketing Studio `saas_motion` y `app_video`.
- **Firma visual:** tarjetas de UI reales (capturas del cliente) flotando en 3D suave, cursor que hace clic, dispositivo inclinado, fondo de color de marca con grano.
- **Movimiento:** tarjetas que entran con easeOutExpo (stagger 3 f), cursor con easing natural, zoom a la función clave, tilt 3D de 8–12°.
- **Energía:** Media–Alta.
- **Ruta:** `MS:saas_motion` (con URL de la web del cliente y hasta 9 imágenes) o `MS:app_video`; en otros modelos: capturas reales + animación en edición. **Nunca dejar que el modelo invente la UI.**

### M9.3 Datos humanistas
- **Ref:** Giorgia Lupi y Stefanie Posavec (*Dear Data*, 2016), Hans Rosling (Gapminder), Nicholas Felton.
- **Firma visual:** datos dibujados a mano en papel crema, glifos propios por dato, leyenda visible.
- **Movimiento:** los glifos se dibujan en orden cronológico; burbujas con easeOutBack.
- **Energía:** Calma.
- **Ruta:** `PLATE+EDIT` (los números exactos en edición).

### M9.4 Isométrico explicativo
- **Ref:** ilustración isométrica editorial, mapas de procesos.
- **Firma visual:** mundo en isometría 30°, piezas modulares, paleta de 4 colores, sombras planas.
- **Movimiento:** bloques que se levantan desde el suelo (stagger), caminos que se trazan, cámara que se desliza en el eje isométrico.
- **Energía:** Media.
- **Ruta:** `GEN` / `MS:2d_motion`.
- **Receta:**
  ```
  Isometric 3D illustration animation at a true 30-degree isometric angle, modular low-detail blocks, flat colours #0B1E3F navy, #2EE6A6 mint, #F3F1EC paper, #8A93A6 grey, soft flat shadows, fine grain.
  Shot 1 (0-3s): a small warehouse block rises out of the ground, then a road draws itself from it toward the right.
  Shot 2 (3-6s): a tiny delivery van drives along the road, camera slides along the isometric axis following it, then the van stops at a house block that pops up with a small bounce.
  No text, no logos, no watermark.
  ```

---

## FAMILIA M10 — LOOPS Y ABSTRACTOS

### M10.1 Oddly satisfying
- **Ref:** Andreas Wannerstedt (Suecia), Universal Everything (Matt Pyke).
- **Firma visual:** mecanismos imposibles pero plausibles, pasteles, materiales mate, loop perfecto.
- **Movimiento:** encaje exacto, ritmo constante, la última pose = la primera.
- **Energía:** Calma.
- **Ruta:** `GEN` (pedir que el último frame coincida con el primero; en Higgsfield usar el mismo frame como `start_image` y `end_image`).
- **Receta:**
  ```
  Seamless perfect loop, matte pastel CGI #F6C9C2, #B8D8D0, #F3E3B5, soft studio light, satisfying precise mechanics: a marble rolls down a sequence of sliding blocks that click precisely into place one after another; the final frame matches the first exactly. Camera locked.
  No text, no logos, no watermark.
  ```

### M10.2 Campo de flujo generativo
- **Ref:** Zach Lieberman (openFrameworks), Casey Reas (Processing), Field.io.
- **Firma visual:** miles de líneas finas siguiendo ruido Perlin, dos colores sobre papel.
- **Movimiento:** crecimiento algorítmico, líneas que se curvan formando una silueta.
- **Energía:** Calma–Media.
- **Ruta:** `GEN` o generado por código (p5.js/TouchDesigner) si se necesita exactitud.
- **Receta:**
  ```
  Generative flow-field animation: thousands of fine ink lines following smooth Perlin-noise currents on paper-white #F5F2EC, two colours only, ink #1B1B1B and one accent #FF4F2E. The lines slowly grow and curl until together they form the silhouette of <forma>. Camera locked.
  No text, no logos, no watermark.
  ```

### M10.3 Música visual
- **Ref:** Oskar Fischinger (*An Optical Poem*, 1938), Norman McLaren (*Synchromy*, 1971), Mary Ellen Bute, John Whitney (*Catalog*, 1961).
- **Firma visual:** formas geométricas puras sincronizadas con sonido sobre negro o crema.
- **Movimiento:** cada forma = un instrumento; pulsos en el golpe exacto.
- **Energía:** según la música.
- **Ruta:** `GEN` o código.
- **Receta:**
  ```
  1930s visual-music abstract animation: pure geometric forms on black, hand-painted edges with optical-printer softness; circles pulse outward exactly on each drum hit, thin rectangles slide horizontally with the bass line, a single triangle rotates slowly in the centre. Camera locked.
  No text, no logos, no watermark.
  ```

### M10.4 Caleidoscopio geométrico
- **Ref:** patrones de azulejo islámico, op-art (Bridget Riley, Victor Vasarely).
- **Firma visual:** simetría radial, patrones de alto contraste, vibración óptica.
- **Movimiento:** rotación lenta lineal + pulsos de escala en el beat.
- **Energía:** Media.
- **Ruta:** `GEN` o código.
- **Receta:**
  ```
  Op-art kaleidoscopic animation: black and white geometric pattern with radial eightfold symmetry, sharp edges, optical vibration from tightly spaced lines, one accent colour #FF3B1F at the centre. The pattern rotates slowly and steadily clockwise and pulses 3% larger on every beat. Camera locked.
  No text, no logos, no watermark.
  ```

---

## REFERENCIAS DE IMAGEN DE OTRAS DISCIPLINAS (para polinizar)

**Fotografía:** William Eggleston (color cotidiano intenso) · Saul Leiter (capas, vidrio empañado) · Fan Ho (haces de luz, geometría) · Gregory Crewdson (escenificación crepuscular) · Daido Moriyama (B/N granulado) · Martin Parr (flash directo saturado) · Rinko Kawauchi (sobreexpuesto poético) · Alex Webb / Harry Gruyaert (color en capas) · Irving Penn (bodegón de luz dura) · Man Ray / Moholy-Nagy (fotograma).

**Ilustración y diseño:** Malika Favre / Noma Bar (espacio negativo) · Charley Harper (geometría naturalista) · Mary Blair / Eyvind Earle (color estilizado mid-century) · Moebius (ligne claire sci-fi) · Müller-Brockmann (póster suizo) · Tadanori Yokoo (psicodelia pop) · Ettore Sottsass (Memphis).

**Cine:** Roger Deakins (luz motivada única), Emmanuel Lubezki (luz natural, planos largos), Christopher Doyle (step-printing, neón), Bradford Young (subexposición, *Arrival*), Hoyte van Hoytema (formato grande, naturalismo).

## DÓNDE BUSCAR REFERENCIAS REALES
Art of the Title · Motionographer · Stash Media · Sakugabooru · ShotDeck · Film-Grab · Are.na · Savee · Fonts In Use · Vimeo Staff Picks · TikTok Creative Center (tendencias y música para anuncios) · Meta Ad Library (anuncios activos reales de cualquier marca).
Libros: *The Animator's Survival Kit* (Richard Williams) · *The Illusion of Life* (Thomas & Johnston) · *Timing for Animation* (Whitaker & Halas) · *Design for Motion* (Austin Shaw) · *Grid Systems in Graphic Design* (Müller-Brockmann) · *Interaction of Color* (Albers).
