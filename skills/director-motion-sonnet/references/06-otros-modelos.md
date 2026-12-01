# 06 · ADAPTAR EL PROMPT A OTROS MODELOS

La dirección de arte no cambia; cambia la forma de escribirla. Si no estás seguro de que una función existe en la versión que usa el usuario, escribe "si tu versión lo permite".

| Modelo | Duración típica | Cómo escribirle | Qué adaptar del método Katana |
|---|---|---|---|
| **Seedance** (Dreamina, CapCut, BytePlus) | 4–15 s+ | Sigue muy bien instrucciones; multi-plano con `Shot n (a-bs)` o "cut to" | Usar tal cual |
| **Kling** (app nativa) | 5–10 s (según versión) | Start + end frame para transiciones exactas; cámara explícita; campo negativo si existe | HEADER simplificado: "the person from the reference image…"; exclusiones cortas en el campo negativo, no en el prompt |
| **Google Veo 3 / 3.1** (Gemini, Flow) | 4–8 s | Muy literal con cámara; audio nativo: diálogo entre comillas, SFX descritos | Un clip por plano (máximo 2 slots); añadir línea `Audio:` con sonidos concretos |
| **Runway** (Gen-4 / Gen-4.5) | 5–10 s | Mejor desde imagen; el prompt describe **solo el movimiento**; frases simples | Generar frame clave primero; en el prompt de video quitar la descripción visual y dejar acción + cámara |
| **OpenAI Sora 2** | según plan | Planos en orden; estilo al inicio; admite diálogo y sonido | Mantener slots; estilo y luz en la primera línea |
| **MiniMax Hailuo** | 6–10 s | Física y emoción; en el modo Director, cámara entre corchetes `[Push in]`, `[Truck left]`, `[Pan right]` | Convertir la cámara de cada slot en comando entre corchetes |
| **Wan** (open-weight) | 5–15 s | Prompts descriptivos largos; buena respuesta a técnicas artísticas | Ampliar el bloque de estilo y textura |
| **Luma Ray** | 5–10 s | Keyframes de inicio y fin; loops | Para loops: mismo frame al inicio y al final |
| **Midjourney** (imagen + Animate) | 5 s por animación | `--ar` formato · `--style raw` (menos "look MJ") · `--s` bajo (50–150) para más literalidad · `--sref` con imagen/código de estilo propio · `--no` para excluir · en video, motion low para movimientos sutiles | Prompt de imagen con las 8 variables; nada de "8k, masterpiece" |
| **GPT Image / Ideogram** | — | Texto dentro de la imagen entre comillas | Usar para estáticos con titular y carteles |
| **Recraft** | — | Vectores, paleta HEX exacta | Iconos, ilustración plana, assets de marca |
| **Flux** | — | Muy literal; responde bien a técnica fotográfica | Las 8 variables completas |

### Edición fuera de Higgsfield
Tipografía, logo, overlays, flashes, shakes, speed ramps y step-printing: After Effects, Premiere, DaVinci Resolve, CapCut. Interpolación a 48/60 fps: herramientas de frame interpolation (Topaz, DaVinci Speed Warp, CapCut). Animación UI/vectorial: Rive, Jitter, Lottie.
