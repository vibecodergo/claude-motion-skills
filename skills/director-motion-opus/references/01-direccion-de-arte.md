# 01 · DIRECCIÓN DE ARTE Y ARQUITECTURA DEL PROMPT

Este archivo define CÓMO se construye cada prompt. Un prompt sin estas piezas está "flojo" y no se entrega.

---

## 1. LA LÍNEA DEL TRUCO (obligatoria, una por pieza)

Antes de escribir un solo prompt, escribe una frase:

> **"El truco de esta pieza es ___, para que ___."**

Ejemplos reales del método Katana:
- "El truco es convertir a una chica en un zine fotocopiado: umbral duro blanco/negro, un solo color de acento, contorno de bolígrafo que vibra y garabatos, corte en cada beat, y el final vuelve al primer frame."
- "El truco es que cada sílaba del canto se vuelve un gráfico distinto en su beat, y un destello de sobreexposición esconde cada jump cut."
- "El truco es una frase motivacional deletreada a través de héroes: una o dos palabras por corte dentro de una ventana redondeada, a menudo detrás de la cabeza del héroe."

Para anuncios:
- "El truco es que el producto nunca se mueve: el mundo gira alrededor de él en cada corte."
- "El truco es que la taza roja es el único color en todo el anuncio hasta el último plano, donde todo se tiñe."

Si no puedes escribir esta línea, la pieza todavía no tiene idea. No sigas.

---

## 2. LAS 8 VARIABLES (todas, en cada prompt)

1. **Medio / técnica** — cómo está hecha la imagen (papel recortado, clay CGI, 16mm, flash directo, fotocopia, gouache…)
2. **Sujeto + UNA acción legible** — verbo físico con peso y dirección; estado inicial → estado final
3. **Mapa espacial** — primer plano / medio / fondo, posición en pantalla, dirección del movimiento
4. **Cámara** — encuadre + ángulo + (si se mueve) UN movimiento con **magnitud y límite**
5. **Luz motivada** — fuente, dirección, temperatura, dureza
6. **Paleta cerrada** — 3–5 HEX con rol (60-30-10)
7. **Textura** — grano, trama, pincel, desgaste, compresión, halación
8. **Movimiento / energía** — easing, timing, jerarquía, cadencia (on 1s/2s/3s), cortes y efectos por segundo

---

## 3. ARQUITECTURA DEL PROMPT DE VIDEO (método Katana)

Orden fijo. Cada bloque en su propio párrafo.

```
[1] HEADER — propiedad de referencias + candados de identidad
@image1 is <qué es>, @image2 is <qué es>, @image3 is <qué es>.
Keep <lista EXHAUSTIVA de rasgos y prendas / materiales y marcas del producto> exactly the same in every shot.

[2] PROP LINE (si hay producto u objeto clave)
Prop: <material, color, forma, acabado, marcas reales>. It keeps its exact shape, colour and markings in every shot.

[3] STYLE & SCENE LINE
<Medio/género> on/in <locación concreta>, <luz motivada>, <comportamiento de cámara general>, <textura>. <Actitud/tono del sujeto en palabras observables>.

[4] SHOT SLOTS
Shot 1 (0-2s): <rol> — <encuadre>, <UNA acción con estado inicial→final>, <cámara: movimiento + magnitud + límite>.
Shot 2 (2-4s): ...
Shot 3 (4-7s): ...

[5] CLOSING LINE
No text, no logos, no watermark.   ← (el texto y el logo se ponen en edición)
```

### Reglas de los slots
- **Duración por slot:** 2–4 s. Fórmula: `slot = clamp(2 × segundos que necesitas en pantalla, 2, 4)`. Los modelos llegan tarde a los gestos (1.5–2×), por eso pides el doble y cortas.
- **Duración total del clip = suma de los slots** (Seedance acepta 4–30 s). Nunca pongas 15 s "porque sí".
- **Los beats que no puedes perder van primero.** Los timecodes son orden, no horario exacto.
- **Una acción por slot.** No metas una rutina entera en un plano.
- **No pidas "repite la rutina"**: lista cada beat una vez.

### Cámara con dosis y límite
| Flojo | Con dirección |
|---|---|
| camera moves | slow dolly push-in from medium to close-up, about 30 cm, stops before the face fills the frame |
| dynamic camera | fast handheld push-in, hard and slightly shaky, 1 second |
| orbit | 40° clockwise orbit at chest height, constant speed, ends on her profile |
| tracking shot | camera trucks left at walking speed, parallel to her, keeps her on the right third |
| (nada) | locked-off tripod frame, completely static — el plano quieto también es una decisión |

**Los modelos devuelven menos energía de cámara que la pedida (≈ un tercio).** Escribe la cámara con magnitud ("fast", "hard", "whip") y añade el resto en edición: shake, punch-in, whip, zoom.

### Actitud del sujeto en palabras observables
| Flojo | Con dirección |
|---|---|
| confident | calm, unbothered, completely still, a cool understated stare, no smiling |
| happy | laughs with her eyes closed, shoulders drop, leans toward the lens |
| powerful | plants both feet, lifts the chin slowly, looks down into the lens |

**Receta "aura" (probada):** slow motion + viento lateral de ventilador de estudio todo el tiempo + "calm, unbothered, completely confident, a cool understated stare, no smiling".

---

## 3B. LOS DOS MODOS DE GENERACIÓN

| | **MODO S · SLOTS** | **MODO V · VIDEO COMPLETO** |
|---|---|---|
| Qué es | Platos de planos de 2–4 s; el anuncio se arma en edición | El modelo genera la pieza final de principio a fin, con sus cortes |
| Duración pedida | 2× lo que necesitas por plano (sobra material para elegir) | Exactamente la duración final |
| Control | Máximo: eliges el mejor momento de cada plano; la energía se añade en edición | Menor: lo que sale es la pieza; se corrige regenerando |
| Texto y logo | En edición | En el frame final (`end_image` preparado) o una sola capa de logo encima |
| Audio | En edición (`generate_audio: false`) | Puede ser nativo (`generate_audio: true`, nunca con audio de referencia) |
| Ideal para | Alta energía, Katana, marcas exigentes, piezas > 30 s, campañas | Redes, iteración rápida, borradores para el cliente, quien no edita |
| Costo | Más segundos generados | Solo los segundos finales (más variantes si hace falta) |

Cómo elegir (si el usuario no eligió): **S** si la energía es Alta/Katana, si hay logo/claims/precio, si dura más de 30 s o si es una marca exigente. **V** si el usuario dice que no edita, pide algo rápido o un borrador, o la pieza es de energía Calma/Media y ≤15 s.

### Modo S — arquitectura
La de §3 (HEADER → PROP → STYLE & SCENE → `Shot n (a-bs)` → CLOSING) + plan de edición obligatorio.

### Modo V — arquitectura

```
[1] HEADER — igual que en modo S (propiedad de cada @image + candados de identidad)

[2] PROP LINE — igual

[3] STYLE & SCENE + declaración de pieza terminada
<Medio>, <locación>, <luz>, <textura>. One finished <N>-second edited commercial with hard cuts, played in this exact order:

[4] TIMELINE (tiempos reales, suman exactamente N; la transición se escribe como palabra de corte)
0.0-2.0s — HOOK: <encuadre>, <una acción con inicio → fin>, <cámara con magnitud>.
CUT TO 2.0-4.5s — <rol>: <encuadre, acción, cámara>.
WHIP PAN TO 4.5-7.0s — <rol>: ...
MATCH CUT TO 7.0-10.0s — <rol>: ...
CUT TO 10.0-13.0s — <rol>: ...
CUT TO 13.0-15.0s — END CARD: <el producto se posa en la composición exacta del end image> and holds completely still for the final second.

[5] ENERGY LINE (la energía va en el prompt porque no hay edición)
Edit rhythm: <n> cuts landing on the beat, a hard handheld shake for half a second on <momento>, a speed ramp to quarter speed on <momento>, a one-frame white flash on <corte>.

[6] AUDIO LINE (solo con audio nativo)
Sound: <sonidos concretos sincronizados con los cortes>, <ambiente>, a short silence before the end card. Instrumental only, no vocals.

[7] CLOSING
No text, no logos, no watermark.
```

### Reglas del modo V
1. **Duración = duración final exacta.** Seedance 2.5 y Kling 4.0 llegan a 30 s. Para más de 30 s, divide en actos de ≤15 s: el último frame de cada acto es el `start_image` del siguiente (o usa `mode: "video_extension"` en Seedance).
2. **3–7 planos en 15 s**, con cortes escritos y su tiempo. Nunca más de un cambio de locación cada 2 s.
3. **Hook en el frame 1**: movimiento desde el primer frame; nada de fundidos de entrada.
4. **Final controlado:** genera antes un **end frame** (packshot con espacio para el logo, o con el logo REAL compuesto encima) y pásalo como `end_image`. El último segundo es un hold.
5. **Más magnitud en la cámara** que en modo S ("violent whip pan", "hard handheld shake for half a second"): no habrá edición para añadir energía.
6. **Logo y texto:** lo mejor es poner el logo como una sola capa en el último segundo (CapCut o cualquier editor, 1 minuto de trabajo). Si el usuario no edita nada, el `end_image` con el logo compuesto es la vía; si el modelo lo deforma, se reemplaza el último segundo por la imagen fija.
7. **Audio nativo opcional:** describe sonidos concretos; nada de "epic music". Nunca audio de referencia con audio generado.
8. **Variantes:** en modo V conviene `count: 2` (dos versiones del mismo prompt) si el presupuesto lo permite, porque no hay edición para rescatar planos.
9. Auditoría igual que en modo S, más dos puntos: ¿los tiempos suman exactamente N? ¿el último segundo es un hold sobre el end frame?

### Conversión entre modos
- S → V: une los slots en un timeline con los tiempos FINALES (no el doble), escribe los cortes, sube las magnitudes, añade end frame y la línea de energía.
- V → S: separa cada tramo del timeline en un `Shot n` de 2× su duración (máx. 4 s), quita la línea de energía (pasa al plan de edición) y quita el end card (pasa a edición).

---

## 4. ARQUITECTURA DEL PROMPT DE IMAGEN

Una imagen describe **un estado congelado**, nunca una secuencia.

```
[MEDIO/TÉCNICA] of [SUJETO + pose/estado concreto], [MAPA: dónde está cada cosa, qué ocupa qué % del cuadro],
[CÁMARA: focal mm, altura, ángulo], [LUZ: fuente + dirección + temperatura + dureza],
[PALETA: HEX con rol], [TEXTURA], [UN detalle de imperfección humana/física],
[TIPOGRAFÍA si la hay: texto exacto entre comillas, familia descrita, peso, posición].
```

Ejemplo flojo: *"A cinematic photo of a perfume bottle, luxury, elegant, 8k"*.
Ejemplo dirigido:
> "Still life photograph of a squat amber glass perfume bottle with a raw brass cap, standing on a slab of honed travertine, bottle placed on the left third, 65% of the frame is a plain warm-grey plaster wall. 100mm macro lens at bottle height, slight downward angle. One hard late-afternoon sun beam from frame right through a window, casting a long sharp shadow of the bottle and a thin caustic of amber light on the stone. Palette: #C98A3D amber 10%, #D8CFC4 plaster 60%, #6E625A stone shadow 30%. Fine 35mm film grain, a faint fingerprint on the glass shoulder, one grain of dust on the cap."

---

## 5. SISTEMA DE IDENTIDAD (por pieza)

Define siempre estas 7 reglas y respétalas en todos los prompts:

| Regla | Ejemplo |
|---|---|
| **Motivo** | "La línea de luz": aparece en cada plano y al final se vuelve el subrayado del logo |
| **Color** | #FF3B1F solo toca el producto; el resto es crema y negro |
| **Movimiento** | Todo entra con expo-out en 14 frames; nada sale: se corta |
| **Composición** | Sujeto siempre en el tercio izquierdo; derecha reservada para texto |
| **Textura** | Grano de 16mm en TODO, incluso en 3D y gráficos |
| **Tipografía** | Grotesca condensada en mayúsculas, tracking -2%, máximo 4 palabras por pantalla |
| **Sonido** | Solo foley real del producto + una nota grave en cada corte |

### Polinización cruzada (para originalidad)
Cada dirección = **1 estilo de motion (M#.#)** + **1 referencia de imagen de otra disciplina/época** + **el motivo**.
- M1.2 Póster tipográfico + luz de Fan Ho + "la sombra escribe la palabra".
- M4.1 Estudio de materiales + color de Eggleston + "objetos cotidianos como esculturas".
- M7.1 Aura edit + bodegón de Irving Penn + "el producto es el único que no se mueve".

---

## 6. MOVIMIENTO: TIMING, EASING, ENERGÍA

### Timing a 24 fps
| Acción | Frames | s |
|---|---|---|
| Anticipación | 3–8 | 0.15–0.3 |
| Entrada de elemento pequeño (icono, UI) | 8–14 | 0.3–0.6 |
| Entrada de título grande | 14–24 | 0.6–1.0 |
| Overshoot + asentamiento | 4–6 | 0.2 |
| Stagger entre letras | 1–2 | 0.04–0.08 |
| Stagger entre elementos | 2–4 | 0.08–0.17 |
| Hold de lectura (3 palabras) | ~24 | 1.0 |
| Impact frame / flash | 1–3 | 0.04–0.12 |
| Locución | — | ≈2.5 palabras/s |

### Curvas (cubic-bezier reales)
| Curva | Valores | Sensación |
|---|---|---|
| easeOutExpo | (0.16, 1, 0.3, 1) | Llega rápido, se posa suave — premium |
| easeInOutQuart | (0.76, 0, 0.24, 1) | Pesado, deliberado — cambios de escena |
| easeOutBack | (0.34, 1.56, 0.64, 1) | Rebote con overshoot — juguetón |
| easeInExpo | (0.7, 0, 0.84, 0) | Arranca lento, sale disparado — salidas |
| easeInOutSine | (0.37, 0, 0.63, 1) | Respiración — loops |
| linear | (0, 0, 1, 1) | Solo rotaciones continuas o scroll de datos |

### Energía (se mide, no se adjetiva)
| Nivel | Cortes/s | Flashes | Shakes / punch-ins | Cámara |
|---|---|---|---|---|
| Calma | 0.2–0.4 | 0 | 0 | Locked-off o push lento |
| Media | 0.5–1 | 0–1 por pieza | 1–2 por pieza | Push, truck, orbit lento |
| Alta | 1–2 | 1 cada 2–4 s | 1 por cada 2 cortes | Handheld, whip, crash zoom |
| Katana | 2–4 (en el beat) | en cada kick/hit | ráfagas de 4–8 frames | Whip, speed ramp, shake duro |

Principios: un movimiento héroe por momento · primario → secundario (+2–6 frames) → quieto · todo termina en un hold · alternar planos cortos con un plano largo.

### Cadencia
On 1s = fluido/premium · On 2s = dibujado (personaje Spider-Verse) · On 3s/4s = stop-motion/artesanal · Smear frames en golpes rápidos · Line boil = contorno que vibra.

---

## 7. CÓDIGO DE CÁMARA Y TRANSICIONES

**Movimientos:** locked-off · push-in/pull-out · truck · crane · orbit · whip pan · crash zoom · dolly zoom (*Vertigo*) · snorricam · handheld · top-down 90° · parallax 2.5D · rack focus · speed ramp (normal → 25% → normal).

**Transiciones con intención:**
- Match cut de forma (la tapa redonda → el sol), de movimiento (el lanzamiento sigue en el vuelo del pájaro), de color.
- Wipe con objeto (pasa un bus y revela la escena nueva).
- Burn de sobreexposición que esconde el corte (2–3 frames a blanco).
- Whip con smear vertical/horizontal (2–3 frames).
- Máscara tipográfica: la letra es la ventana a la siguiente escena.
- Zoom-through (entra en la pupila, sale en la galaxia).
- Smash cut (contraste de volumen o tono).
- J-cut / L-cut de sonido.

---

## 8. LUZ, ÓPTICA Y PELÍCULA

**Luz:** Rembrandt · split · butterfly · rim/contraluz · práctica motivada (lámparas en cuadro) · sol duro + negative fill · nublado suave · ventana norte · flash directo on-camera · high-key de estudio con flash · sodio (naranja 2000K) / mercurio (verde) · tungsteno 3200K / día 5600K. Siempre una fuente principal nombrada.

**Focales:** 14–24mm espacio/energía · 35mm narrativo · 50mm neutro · 85mm retrato · 100mm macro producto · 135mm+ compresión · anamórfico (bokeh oval) · tilt-shift (miniatura) · Helios 44-2 (bokeh remolino).

**Película:** Portra 400 (piel cálida, pastel) · Ektar 100 (saturado fino) · CineStill 800T (tungsteno, halación roja) · Vision3 500T (noche de cine) · Velvia 50 (hipersaturado) · Ektachrome E100 (diapositiva limpia) · HP5 (B/N grano) · Tri-X (B/N contraste).

---

## 9. PALETAS

Método 60-30-10 en HEX, máximo 5 colores, el acento solo en el héroe. Base teórica: Josef Albers, *Interaction of Color*.

| Paleta | HEX | Uso |
|---|---|---|
| Recorte modernista | #E63B2E · #F2E8D5 · #111111 | Títulos, intriga |
| Zine ácido (Katana) | #0A0A0A · #F4F4F0 · #C6FF00 | Edits de alta energía, moda street |
| Imprenta de cómic | #00A3E0 · #E4007C · #FFE600 · #1A1A1A | Juventud, gaming |
| Riso | #FF48B0 · #3255A4 · #FFE800 · #F5F1E8 | Cultura, eventos |
| FUI ámbar | #FFB000 · #0B0B0D · #3A3A3F | Tech, datos |
| Noche sodio | #F28C28 · #0E1A2B · #4FA36B · #E9D8A6 | Ciudad, romance |
| Suizo señal | #F4F1EA · #111111 · #FF3B1F | Corporativo con carácter |
| Pastel loop | #F6C9C2 · #B8D8D0 · #F3E3B5 · #8E9AAF | Calma, bienestar |
| Memphis | #FF5C8A · #00B2CA · #FFD23F · #1D1D1D | Pop, humor |
| Desierto Moebius | #F2C6A0 · #8FB9A8 · #E07A5F · #3D405B | Narrativa, viaje |
| Prestigio ámbar | #C08A3E · #1C1A17 · #6E6A63 | Premium, documental |
| Clínico cálido | #FAFAF7 · #1F2A2E · #7FB7A4 · #E8C9A9 | Salud, skincare |
| Fintech tinta | #0B1E3F · #F3F1EC · #2EE6A6 · #8A93A6 | Finanzas, SaaS |

Si la marca tiene colores: la marca define 60/30, tú eliges solo el 10 o el tratamiento (duotono, umbral, grano).

> **Las paletas de esta tabla son inspiración, no valores listos.** Antes de usarlas en un prompt o en un spec, comprueba que se distinguen: texto/fondo ≥ 4.5:1, acento y extras sobre el fondo ≥ 3:1, y acento/extras entre sí claramente distintos (también para daltónicos: no dependas solo de rojo vs verde). Amarillo, lima o pastel sobre blanco/crema es invisible. Para una paleta ya verificada o para reparar los colores de una marca usa `palette-tool.mjs` de la skill `katana-motion` (`list`, `check`, `derive`).

---

## 10. TIPOGRAFÍA

- **Los modelos de video deforman el texto.** Texto y logo se ponen **en edición** (o en un frame de imagen generado con un modelo fuerte en texto y usado como plano fijo). En el prompt de video: "No text, no logos, no watermark."
- Si un plano necesita texto dentro de la imagen (cartel, packaging): ≤3 palabras, entre comillas, en un modelo de imagen fuerte en texto.
- Familias por intención: grotesca neo-suiza (tech, editorial) · geométrica (optimismo) · condensada extra-bold (impacto, deporte) · didona (lujo, moda) · monoespaciada (código, datos) · rotulada (humano).
- Animaciones: reveal por máscara · letra a letra (stagger 1–2 f) · tracking que se cierra · peso variable que respira · palabra por corte en el beat · palabras detrás de la cabeza del sujeto (oclusión) · typewriter con cursor · palabra gigante que llena el cuadro en el kick.

---

## 11. SONIDO

- Música y SFX **reales** (librería, stock, la del cliente). No sintetizar música con el modelo de video si el anuncio necesita una pista concreta.
- En generación: `generate_audio: false` cuando el sonido se pone en edición (lo normal en anuncios). Nunca combinar audio de referencia con audio generado.
- Describe sonidos diegéticos específicos solo si usas audio nativo: "a ceramic cup set down on stone, one dry tap", "sneaker sole squeaks on polished concrete".
- Sincronía: cortes, flashes y entradas tipográficas caen en kick, snare o sílaba.
- El silencio de 0.5–1 s antes del logo es una herramienta.
