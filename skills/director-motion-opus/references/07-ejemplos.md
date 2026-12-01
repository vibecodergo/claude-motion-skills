# 07 · EJEMPLOS COMPLETOS (nivel mínimo de entrega)

Copia la ESTRUCTURA, nunca el contenido: marcas, productos, prendas, paletas y planos son de cada ejemplo.

---

## EJEMPLO 1 — Anuncio de calzado · 15 s · 9:16 · Higgsfield

**Guion del cliente:** "VOLTA Run. La suela que te devuelve cada paso. Ligera como nada. Disponible ya."
**Configuración:** 1A · 2-Higgsfield · 9:16 · 15 s · estilo M4.1 + M7.5 · energía Alta · objetivo Ventas · música en edición.

**El truco:** "La suela es el único objeto que se mueve con física real; todo lo demás está congelado, para que el rebote de la suela sea la única 'acción' del anuncio."

**Dirección:** M4.1 Estudio de materiales (ManvsMachine) + bodegón de luz dura (Irving Penn) + motivo "el rebote".
- Paleta: #FF5A1F naranja VOLTA 10% (solo la suela) · #E9E6E1 cyclorama 60% · #1C1C1E 30% sombras.
- Movimiento: compresión → rebote con easeOutBack; speed ramp 25% en el pico del rebote; cortes en el beat.
- Textura: micro-grano de 35mm también sobre el CGI; polvo de talco real en el aire.
- Tipografía (en edición): grotesca condensada bold, mayúsculas, 3 palabras máximo, alineada al tercio derecho.
- Sonido (edición): golpe sordo de goma en cada rebote + un kick; silencio 0.5 s antes del logo.

**Assets:** @image1 = foto real de la zapatilla del cliente (vista lateral) · @image2 = placa de locación (cyclorama), generada sin personas.

**Placa de locación (`soul_cinematic`, 2k, 9:16):**
```
Empty photography studio: seamless warm light-grey #E9E6E1 paper cyclorama curving from floor to wall, one very large soft overhead key light, a faint haze of talc dust in the air, soft gradient falloff toward the top of frame, no props, no people.
```

**Plato de video (`seedance_2_5`, omni_reference, 1080p, 9:16, duration 12, generate_audio false, bitrate high):**
```
@image1 is the VOLTA running shoe. @image2 is the studio location. Keep the shoe's exact shape, orange #FF5A1F sole, white mesh upper, grey heel tab and all stitching and markings exactly the same in every shot.

Prop: the shoe from @image1, lightweight knit mesh upper, thick orange foam sole with visible pore texture. It keeps its exact shape, colour and markings in every shot.

Abstract product film in the studio from @image2, one large soft overhead key light, hard crisp contact shadow, faint talc dust hanging in the air, physically weighted simulation, macro detail, fine 35mm grain.

Shot 1 (0-3s): hook — extreme close-up of the orange sole from the side, a polished steel cylinder slowly presses down on the heel, the foam compresses 30% and its pores stretch, camera locked.
Shot 2 (3-6s): the cylinder lifts, the sole rebounds and launches the shoe 40 cm upward, it rotates a quarter turn in the air, slowed to quarter speed at the top, camera locked at floor level.
Shot 3 (6-9s): the shoe lands on the cyclorama floor, the sole squashes and a small ring of talc dust bursts outward, real speed, low angle, camera locked.
Shot 4 (9-12s): three-quarter view, the shoe rests still while the dust settles, camera pushes in 15 cm and stops before the shoe fills the frame.

No text, no logos, no watermark.
```

**Plan de edición:**
| Tiempo | Plano | Corte | Efecto | Texto |
|---|---|---|---|---|
| 0.0–2.0 | S1 (in-point al inicio de la compresión) | — | shake 4 f al tocar | — |
| 2.0–5.0 | S2 | en el kick | speed ramp ya en plato; punch-in 104% en el pico | "DEVUELVE" (2.4 s) |
| 5.0–9.0 | S3 | en el kick | flash blanco 1 f al aterrizar | "CADA PASO" |
| 9.0–13.0 | S4 | lento | — | "LIGERA COMO NADA" |
| 13.0–15.0 | Fondo cyclorama | silencio 0.5 s | — | Logo VOLTA + "Disponible ya" |

**Auditoría:** Placa 9/10 · Plato 10/10. ¿Se reconoce la marca sin logo? Sí: naranja solo en la suela + motivo del rebote.

### Ejemplo 1 en MODO V (video completo, mismo anuncio)

**End frame (`gpt_image_2_6`, 9:16, high, 2k, con la foto real de la zapatilla como referencia):**
```
Product packshot in an empty studio with a seamless warm light-grey #E9E6E1 cyclorama: the VOLTA running shoe from the reference image stands in a three-quarter view on the lower third of the frame, orange #FF5A1F sole facing the camera, one large soft overhead key light, a hard crisp contact shadow, a faint ring of talc dust settled on the floor around the sole, the upper 45% of the frame is empty cyclorama for the logo, fine 35mm grain.
```
(Luego se coloca el logo real encima del espacio vacío y esa imagen es `END1`.)

**Video (`seedance_2_5`, omni_reference, 1080p, 9:16, duration 15, generate_audio true, count 2):**
```
@image1 is the VOLTA running shoe. @image2 is the studio location. @image3 is the final frame. Keep the shoe's exact shape, orange #FF5A1F sole, white mesh upper, grey heel tab and all stitching and markings exactly the same in every shot.

Prop: the shoe from @image1, lightweight knit mesh upper, thick orange foam sole with visible pore texture. It keeps its exact shape, colour and markings in every shot.

Abstract product film in the studio from @image2, one large soft overhead key light, hard crisp contact shadows, faint talc dust in the air, physically weighted simulation, fine 35mm grain. One finished 15-second edited commercial with hard cuts, played in this exact order:

0.0-2.0s — HOOK: extreme close-up of the orange sole from the side, a polished steel cylinder slams down on the heel and the foam compresses 30%, camera locked, a hard shake on impact.
CUT TO 2.0-5.0s — the cylinder lifts, the sole rebounds and launches the shoe 40 cm up, it rotates a quarter turn, a speed ramp to quarter speed at the top of the jump, camera locked at floor level.
WHIP PAN TO 5.0-8.0s — low angle, the shoe lands on the floor, the sole squashes and a ring of talc dust bursts outward in real time.
MATCH CUT TO 8.0-12.0s — macro of the sole's foam pores slowly expanding back to shape, camera glides 5 cm left along the edge.
CUT TO 12.0-15.0s — END CARD: the shoe settles into the exact composition of @image3 and holds completely still for the final second.

Edit rhythm: 5 cuts landing on the beat, a hard handheld shake for half a second at 0.6s, a one-frame white flash on the cut at 5.0s.
Sound: a deep rubber thud on every compression and landing, a soft whoosh on the whip pan, a dry kick drum on each cut, half a second of silence before the end card. Instrumental only, no vocals.
No text, no logos, no watermark.
```
**Auditoría modo V:** 10/10 · tiempos suman 15.0 s ✔ · último segundo en hold sobre el end frame ✔.

---

## EJEMPLO 2 — App SaaS de facturación · 15 s · 9:16 · Higgsfield

**Guion:** "¿Todavía persigues facturas? Ledgerly cobra por ti. Recordatorios automáticos. Pagos en un clic. Prueba 14 días gratis."
**Configuración:** 1A · 2-Higgsfield · 9:16 · 15 s · M9.2 + M1.1 · Media-Alta · Leads.

**El truco:** "Una factura de papel real se arruga y cae en el primer plano; a partir de ahí todo es interfaz limpia y ordenada en retícula: el caos físico contra el orden digital."

**Rutas:**
- S1 (papel arrugándose) → R1 Seedance (live action).
- S2–S4 (UI) → R3 `marketing_studio_v2_video` `type: "saas_motion"` con `brand_url` del cliente y capturas reales; o capturas + animación en edición (M1.1).
- Textos y logo → edición.

**S1 — plato (`seedance_2_5`, 720p, 9:16, duration 4, generate_audio false):**
```
Close-up documentary film on a cluttered wooden desk at dusk, a single warm desk lamp from frame left, cool blue window light from the right, 50mm lens, Portra 400 colour, fine grain.
Shot 1 (0-4s): a hand slowly crushes a printed paper invoice into a ball, the paper creases sharply, then the hand opens and the ball drops out of frame bottom; camera locked.
No text, no logos, no watermark.
```

**S2–S4 — Marketing Studio (`marketing_studio_v2_video`):** `type: "saas_motion"`, `brand_url: <web del cliente>`, `medias: input_images` = 3 capturas reales (lista de facturas, recordatorio, botón de pago), `duration: 10`, `aspect_ratio: "9:16"`. Brief de estilo: "Swiss grid motion, off-white #F3F1EC background, navy #0B1E3F UI, mint #2EE6A6 accents only on paid states, cards enter with expo ease-out and a 3-frame stagger, cursor clicks with natural easing, 8-degree 3D tilt on the device."

**Texto en edición (M1.1):** "¿Todavía persigues facturas?" sobre S1 (palabras por beat) · "Cobra por ti." · "Pagos en un clic." · CTA "Prueba 14 días gratis" + logo.

---

## EJEMPLO 3 — Café local · pack de 4 estáticos + 6 s · Higgsfield

**Configuración:** 1F (pack) · 2-Higgsfield · 4:5 + 9:16 · M6.1 + Eggleston · Media · Tráfico a tienda.
**El truco:** "Todo se hace con objetos de la propia barra del café: el menú, las ofertas y el logo están armados con granos, tazas y servilletas."
**Paleta:** #C8102E rojo de la taza 10% · #F3EBDD crema 60% · #2B4C7E azul azulejo 30%. Luz dura de ventana de la mañana, sombras frías.

**E1 Hero (`gpt_image_2_6`, 4:5, quality high, 2k, con foto real de la taza como referencia):**
```
Overhead still life on a cream-glazed ceramic counter #F3EBDD with blue #2B4C7E hand-painted tile edge at the top of frame. The red #C8102E ceramic cup from the reference image sits on the lower-left third, filled with a flat white with a slightly imperfect tulip latte art. Hard morning window light from the top-left, crisp cool-blue shadows stretching to the right, a few spilled coffee grounds and one crumpled paper napkin near the cup. 50mm lens straight down. Colour like a 1970s dye-transfer print: saturated, everyday, unglamorous. Empty space on the right half for text.
```
**E3 Beneficios:** mismo set; tres objetos de la barra (molino manual, croissant, bolsa de granos) en fila diagonal; espacio para 3 líneas de texto en edición.
**E7 Oferta:** granos de café formando "2×1" sobre el mostrador, generado con un modelo de texto fuerte o armado en edición con granos recortados.
**E10 Tipográfico:** "Despierta distinto" escrito con granos (en edición), la taza pequeña en una esquina.

**Video 6 s (`seedance_2_5`, 720p, 9:16, duration 6):**
```
Tabletop stop-motion animation on twos, overhead camera over a cream ceramic counter with a blue tile edge, hard morning window light from the top-left, cool blue shadows, tiny frame-to-frame light flicker.
Shot 1 (0-3s): coffee beans slide across the counter in small hops and gather around the red ceramic cup.
Shot 2 (3-6s): the cup hops once, the beans scatter outward in a ring, and the cup settles with a small wobble.
No text, no logos, no watermark.
```

---

## EJEMPLO 4 — Banca digital · film de marca 30 s · 16:9 · para Kling / Veo (directo)

**Guion:** "Tu dinero tiene historias. Cada pago, una decisión. Cada ahorro, una promesa. Nube. El banco que te escucha."
**Configuración:** 1D · 2-Kling (con notas para Veo) · 16:9 · 30 s · M2.1 Papel de Saul Bass + M8.3 doble exposición · Calma-Media · Awareness.
**El truco:** "Cada transacción es una figura de papel recortado que se dobla y se convierte en lo que el dinero compró."
**Paleta:** #0B1E3F tinta 60% · #F3F1EC papel 30% · #2EE6A6 menta 10% (solo en el momento de cada "promesa").

**Plano 2 (Kling, start frame generado primero):**
- Frame (imagen):
```
Hand-cut paper collage on a light table, overhead view: a navy #0B1E3F paper silhouette of a small house with slightly rough scissor-cut edges, on off-white #F3F1EC paper with visible fibre, one mint #2EE6A6 paper window, soft even light from below the table making thin paper edges glow faintly.
```
- Video (Kling, image-to-video, 5 s):
```
Stop-motion paper animation on twos: the house silhouette folds along its centre crease, the roof flips down and becomes the cover of a small paper notebook, the mint window slides onto the cover as a label. Camera locked overhead. Slight paper jitter between frames.
```
- Campo negativo de Kling (si existe): `text, logo, watermark, 3D render, glossy`.
- **Versión Veo 3.1 (8 s):** mismo texto + `Audio: soft paper folds and slides, one quiet felt-piano note when the window lands.`
