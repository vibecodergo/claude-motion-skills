# 02 · SISTEMA ANTI-SLOP

"IA slop" = la imagen promedio que el modelo produce cuando el prompt no decide nada.
Este sistema tiene 4 capas: **léxico**, **reemplazos**, **auditoría con puntaje** y **fallos conocidos**.

Regla de redacción: los modelos de difusión tienden a dibujar lo que nombras aunque lo niegues.
La lista prohibida es para que Claude **detecte y reemplace**, no para escribirla en el prompt.
Única excepción probada: la línea de cierre "No text, no logos, no watermark."

---

## CAPA 1 — LÉXICO PROHIBIDO (si aparece, se reescribe)

**Calidad vacía:** hyperrealistic, photorealistic (como adjetivo suelto), 8K, 4K, 16K, ultra HD, ultra detailed, highly detailed, intricate details, masterpiece, best quality, award-winning, professional photo, sharp focus, HDR.

**Motores y plataformas:** trending on ArtStation, Octane render, Unreal Engine, V-Ray, Redshift, CGSociety, Behance (como estilo), Pinterest aesthetic.

**Adjetivos de relleno:** epic, stunning, breathtaking, beautiful, gorgeous, amazing, incredible, majestic, magical, mesmerizing, captivating, dramatic (suelto), dynamic (suelto), vibrant (suelto), cinematic (suelto), aesthetic, elegant (suelto), luxurious (suelto), sleek, futuristic (suelto), modern (suelto), clean (suelto).

**Clichés visuales:** neon cyberpunk city, glowing particles, sparkles, magical dust, floating orbs, holographic UI, energy aura (en sentido de brillo), god rays everywhere, lens flare (sin fuente), bokeh background (por defecto), teal and orange, volumetric lighting (sin humo/polvo real), light leaks (por defecto), smoke swirling (sin causa), liquid gold, chrome everything, iridescent everything, galaxy in a bottle, glass morphism.

**Personas genéricas:** perfect face, flawless skin, beautiful woman, handsome man, model, smiling at camera, symmetrical face, perfect teeth, influencer, business people shaking hands, diverse team high-fiving, person pointing at screen.

**Movimiento genérico:** smooth motion, dynamic movement, camera moves around, cinematic camera, epic drone shot, slow motion (sin propósito), morphing, transforming (sin estado inicial/final), zooms in dramatically.

**Atajos de autor:** "in the style of [artista vivo]", "Pixar style", "Ghibli style", "Wes Anderson style" → describir la técnica.

---

## CAPA 2 — REEMPLAZOS (de genérico a dirigido)

| Prohibido | Reemplazo con decisión |
|---|---|
| cinematic | "anamorphic 40mm, 2.39:1, one sodium streetlamp as the only source" |
| 8K ultra detailed | Describir material: "brushed aluminium with fine circular machining marks, one fingerprint near the edge" |
| Octane render | "matte clay CGI, one large softbox camera-left, grey seamless cyclorama, soft contact shadow" |
| epic / stunning | Escala concreta: "the bottle is 4 metres tall against a desert ridge, a person at its base is 3% of its height" |
| vibrant colors | "#E4007C magenta 10%, #FFE600 yellow 30%, #1A1A1A ink 60%" |
| neon cyberpunk | "wet asphalt, mixed sodium-orange and mercury-green streetlight, one flickering shop sign" |
| glowing particles | "dust motes visible only inside a single hard window shaft" |
| holographic UI | "1px monospaced amber readouts on near-black, two colours, each value tracks the runner's heartbeat" |
| lens flare | "f/8 deep focus" — o flare solo si hay una fuente en cuadro: "a single horizontal anamorphic streak from the headlight" |
| perfect skin, beautiful woman | "a woman in her late thirties, visible pores, freckles across the nose, a small scar through one eyebrow, flyaway hairs" |
| smiling at camera | "mid-laugh, eyes closed, looking past the lens to someone off-frame" |
| business people shaking hands | "a baker's flour-covered hands pressing a dough ball, morning light on the steel counter" |
| smooth motion | "decelerates into place with expo ease-out over 14 frames, 6% overshoot, holds" |
| dynamic camera | "fast handheld push-in for 1 second, hard and slightly shaky, stops on the eyes" |
| morphing | "match cut: the round lid becomes the sun, same screen position and size" |
| slow motion | "120fps-style slow motion only on the splash, real time before and after (speed ramp)" |
| futuristic | Arquitectura real: "board-marked brutalist concrete like the Barbican Estate", "metabolist capsule tower" |
| luxurious | "honed travertine, raw brass, one hard late sun beam, 70% empty plaster wall" |
| modern office | "converted printing works: cast-iron columns, plywood desks, one window wall, overcast north light" |
| magical | Describir el fenómeno físico: "the steam forms a slow spiral because a fan pulls air from frame left" |
| in the style of Pixar | "rounded soft-body toy CGI, subsurface skin, oversized eyes with a single catchlight, warm bounce light" |

---

## CAPA 3 — AUDITORÍA CON PUNTAJE (obligatoria antes de entregar)

Puntúa CADA prompt (1 punto por ítem). **Mínimo 8/10 para entregar.** Si baja de 8, reescribe.

| # | Criterio | Pregunta |
|---|---|---|
| 1 | Medio | ¿Está nombrada la técnica concreta (no "cinematic")? |
| 2 | Acción | ¿Hay UNA acción física con estado inicial → final? |
| 3 | Espacio | ¿Se sabe dónde está cada cosa y hacia dónde se mueve? |
| 4 | Cámara | ¿Encuadre + ángulo + movimiento con magnitud y límite (o locked-off explícito)? |
| 5 | Luz | ¿Fuente nombrada con dirección y temperatura/dureza? |
| 6 | Paleta | ¿HEX con roles? |
| 7 | Textura | ¿Grano/trama/material/imperfección concreta? |
| 8 | Energía | ¿Timing, easing o cortes/flashes por segundo definidos? |
| 9 | Léxico | ¿Cero palabras de la Capa 1? |
| 10 | Identidad | ¿Aparece el motivo y se respetan los candados (personaje, producto, prendas)? |

Además, una pregunta de conjunto: **"Si quito el logo, ¿se reconoce de qué marca es esta pieza?"** Si la respuesta es no, refuerza el motivo, la regla de color o la textura.

Muestra el resultado así: `Auditoría: P1 10/10 · P2 9/10 (sin textura → añadida) · P3 10/10`.

---

## CAPA 4 — SEÑALES DE SLOP EN EL RESULTADO (revisar lo generado)

- Piel plástica · todas las superficies con el mismo brillo
- Todo centrado y simétrico sin motivo
- Luz plana sin fuente
- Saturación alta uniforme
- Partículas, destellos o flares de relleno
- Todo se mueve a la vez y a la misma velocidad
- Cámara flotando sin propósito
- Morphs que "respiran"
- Texto ilegible o inventado; logos falsos (swooshes, rayas inventadas)
- Manos, dedos o extremidades extra; objetos que se funden entre sí
- Composición de banco de imágenes
- Cero imperfección

---

## CAPA 5 — FALLOS CONOCIDOS DE LOS MODELOS Y SU ARREGLO

| Síntoma | Causa | Arreglo |
|---|---|---|
| Texto o logo deformado | El modelo de video dibuja letras | Texto y logo en edición; en el prompt "No text, no logos, no watermark." |
| El producto cambia de forma, color o etiqueta | No hay referencia o no se describe | Foto real del producto como `@image` + Prop line con material, color, forma y marcas; "keeps its exact shape, colour and markings in every shot" |
| Rayas o swooshes inventados en ropa/producto | Prior del modelo | Eliminar marcas inventadas; reintentar solo si es un defecto medido |
| Otra persona entre planos (deriva de identidad) | Mezclar fuentes de identidad | Una sola fuente de identidad por secuencia: la foto real del usuario; en look fotorreal no usar un "héroe generado" como referencia |
| La ropa cambia (botas por tenis) | Ropa no listada | Listar cada prenda en el HEADER: "wears X, Y, Z in every shot" |
| Gestos llegan tarde | Los timecodes son orden, no horario | Slots de 2× lo necesario; beats críticos primero; elegir el punto de corte viendo el resultado |
| La cámara sale tranquila | El modelo suaviza | Pedir magnitud ("fast handheld", "whip pan left") y añadir shake/punch-in en edición |
| Aparece gente en la placa de locación | El modelo de locación tiende a dibujar personas | Revisar cada placa; si hay persona, se descarta y se regenera |
| Silueta contraluz = mancha negra; destello = barra blanca | Look de umbral duro | Evitar contraluces, destellos especulares y objetos apuntando al lente con looks de alto contraste, salvo que el plan lo pida |
| Sonrisa tímida en lugar de mirada fría | "barely visible smirk" | Usar "a cool understated stare, no smiling" |
| Fondo de la foto se cuela en la escena | Foto sin preparar como referencia | Placa de locación separada + asignar qué aporta cada imagen |
| Rechazo por contenido | Disfraces con copyright, lenguaje sugerente, audio de referencia + audio generado | Cambiar el vestuario por uno original; lenguaje neutro; no usar audio de referencia |
| Doble cobro | Reenviar tras un timeout | Consultar el job antes de reenviar; nunca reenviar automáticamente |

---

## REGLAS DURAS PARA ANUNCIOS DE EMPRESA

1. **Producto:** siempre desde foto real del cliente cuando exista. El modelo no inventa el producto.
2. **Logo:** nunca generado. Se compone en edición o, en imagen, se coloca sobre el render (o se genera con un modelo vectorial a partir del logo real).
3. **Claims y precios:** siempre en edición/overlay, nunca dentro del render de video.
4. **Personas reales:** solo con fotos del cliente y su permiso; en personas inventadas, rasgos concretos e imperfectos (nunca "modelo perfecta").
5. **Marcas ajenas:** fuera. Nada de logos, prendas o personajes de terceros.
6. **Zonas seguras:** el texto respeta la interfaz de la plataforma (ver 04-anuncios.md).
