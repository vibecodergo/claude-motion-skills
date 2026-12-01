# 05 · HIGGSFIELD: RUTAS, MODELOS Y ENVÍO

Los IDs y parámetros de este archivo vienen del catálogo de Higgsfield. **El catálogo cambia: verifica siempre con `models_explore` (`action: "get"`) antes de cotizar o generar.**

---

## 1. RUTAS DE PRODUCCIÓN EN HIGGSFIELD

| Ruta | Cuándo | Cómo |
|---|---|---|
| **R1 · Plato multi-plano Seedance** | Escenas nuevas con personas, producto o locaciones | `generate_video` con `seedance_2_5`, `mode: "omni_reference"`, prompt método Katana con `Shot n (a-bs)` |
| **R2 · Keyframe primero** | Composición crítica, look estilizado, texto en cartel | `generate_image` (frame) → `generate_video` con ese job como `start_image` / referencia |
| **R3 · Marketing Studio V2** | Anuncios de producto/SaaS/app con formatos de motion listos | `generate_video` con `marketing_studio_v2_video` y `type`: `2d_motion`, `hypermotion`, `mixed_media`, `saas_motion` (acepta `brand_url`), `app_video`, `product_link` (acepta `product_url`), `ugc`, `ad_reference` |
| **R4 · Katana** | El usuario tiene un video de referencia (o footage propio) y quiere un edit en ese lenguaje | `get_preset_instructions` con `/katana` (o `/katana/<slug>` de un preset). Katana corre su propio flujo completo |
| **R5 · Ads Studio** | Pack de anuncios estáticos para Meta/Instagram desde marca, producto o prompt | `get_preset_instructions` con `/ads-studio` antes de cualquier `ads_studio_*` |
| **R6 · Product photoshoot** | Packshots, hero de producto, carruseles, estáticos de producto | `get_preset_instructions` con `/product-photoshoot` |
| **R7 · Brand assets** | Logo, mockups, posters, banners, brandbook | `get_preset_instructions` con `/brand-asset-creation` |
| **R8 · Edición / montaje / motion graphics de texto** | Tipografía cinética, montaje de clips, música, subtítulos | `get_preset_instructions` con `/video-editing` (motion graphics nativo), `/video-montage` (cortes y música), `/editing-room` (efectos sobre video), `/video-sound-design` (SFX) |
| **R9 · Genjutsu** | Transferir un movimiento exacto (coreografía) o cambiar un objeto en un video | `generate_video` con `hf_mult_motion_control` o `hf_mult_replace_object` |
| **R10 · Presets de producto** | Tomas de producto conocidas: Crane Reveal, Floating Roll, Half Turn, Liquid Wrap, Light Sweep, Macro Glide, Product Spin, Whip Pan, Push In, Pull Back, Topdown Dive, Texture Track, Label Trace, Detail Scan, Impact, Paint Wave, Shadow Motion, Sunrise Pass | `get_preset_instructions` con el slug (ej. `/crane-reveal`) |

**Regla de ruteo de Katana para gráficos:** escenas de texto, números, UI o gráficas no se generan como video. Se usan R3 (Marketing Studio motion), R8 (video-editing) o imagen + edición.

---

## 2. MODELOS

### Video
| ID | Uso en esta skill | Parámetros clave |
|---|---|---|
| `seedance_2_5` | **Por defecto** para escenas nuevas | `mode` (`t2v` / `omni_reference` / `video_edit` / `video_extension`), `duration` 4–30, `resolution` 480p/720p/1080p/4k, `generate_audio`, `bitrate_mode: "high"`, `draft: true` (borrador 480p para finalizar luego). Medias: `start_image`, `end_image`, `image_references` (hasta 30), `video_references` |
| `seedance_2_5_flash` | Iteración rápida 480p/720p | Igual que 2.5 |
| `kling4_0` | Keyframes ordenados (start, intermedios, end), HDR | `mode` text/image/reference-to-video/video-edit, `duration` 3–30, `dynamic_range` |
| `kling_o3_image_reference` / `kling_o3_flf` | Multi-plano con `multi_shots` + `multi_prompt` | Hasta 7 referencias / start+end frame |
| `cinematic_studio_video_3_5` | Control de dirección por parámetros | `camera_style`, `light_scheme`, `color_grading`, `style_prompt`, `multi_prompt` (hasta 6), **`prompt_language: "en"`** (por defecto es zh) |
| `cinematic_studio_video_4_0` | Look de cine con era, cámara, lente, apertura, luz custom | `era_id`, `camera_model_id`, `camera_lens_id`, `light_custom` |
| `veo3_1` | Live action fotográfico con audio nativo | `duration` 4/6/8, `quality`, `variant` |
| `minimax_hailuo` | Emoción facial, física | `variant`, `duration` 6/10 |
| `wan3_0` | Estilizado, experimental | `duration` 2–30 |
| `flux_3_video` | Animar un storyboard de 3–10 frames ordenados | `image_references` = frames intermedios en orden |
| `marketing_studio_v2_video` | Anuncios con formatos de motion (ver R3) | `type`, `style_id`/`preset_id`, `brand_url`, `product_url`, `duration` |
| `hf_mult_motion_control` | Transferencia de movimiento | 1 video + imágenes del sujeto |

`cinematic_studio_video_3_5` — valores:
- `camera_style`: classic_static · silent_machine · one_take · epic_scale · intimate_observer · impossible_camera · documentary_snap · raw_chaos · dreamy_flow
- `light_scheme`: soft_cross · contre_jour · overhead_fall · window · practicals · silhouette
- `color_grading`: naturalistic_clean · bleached_warm · hyper_neon · teal_orange_epic · sodium_decay · cold_steel · bleach_bypass · classic_bw

### Imagen
| ID | Uso |
|---|---|
| `gpt_image_2_6` | **Por defecto**: frames clave, diseño, texto legible, GIF/SVG nativos, `background: "transparent"` |
| `gpt_image_2_6_flare` | Keyframes de looks estilizados (anime, ilustración) y placas de locación estilizadas (método Katana) |
| `soul_cinematic` | **Placas de locación fotorreales** (sin personas; revisar siempre que no aparezca nadie) y fotogramas de cine |
| `nano_banana_pro` | Texto y diagramas, hasta 14 referencias |
| `recraft_v4_1` | Vectores, iconos, logos (`model_type: "vector"`, `colors` en HEX) |
| `seedream_5_5` | Editar una imagen conservando todo lo demás; fondos transparentes; character sheets |
| `flux_3_image` | Multi-referencia (10) |
| `soul_2` | Persona fotorrealista nueva desde texto (no para mantener un rostro de referencia) |

### Post
`upscale_video` · `topaz_video` · `fps_boost` (interpolar a 48/60 fps) · `video_deflicker` · `videoshop_relight` · `videoshop_camera_move` · `remove_background` / `sam_3_video` (mates).

---

## 3. REGLAS DEL MÉTODO KATANA PARA GENERAR

1. **Identidad (look fotorreal):** la referencia de identidad es la **foto real del usuario tal cual** (o un character sheet). Nunca un "héroe generado" como referencia de identidad.
2. **Identidad (look estilizado):** primero un keyframe aceptado (`gpt_image_2_6_flare`) que fija el estilo; ese keyframe es `@image1` de todo lo demás.
3. **Ropa:** el héroe lleva la ropa de la foto del usuario en TODOS los planos, salvo que pida otra. Se lista prenda por prenda en el HEADER.
4. **Locación:** cada locación nueva = **una placa de locación sin personas**, reutilizada en todos sus planos (`soul_cinematic` para fotorreal; `gpt_image_2_6_flare` para estilizado). Revisar que no haya personas; si las hay, descartar y regenerar.
5. **Propiedad de cada imagen:** en el prompt se declara qué aporta cada `@imageN` (identidad y ropa / locación / producto / estilo). Los índices siguen el orden real de `medias`.
6. **Seedance:** `generate_audio: false` (el sonido va en edición) · `bitrate_mode: "high"` · nunca audio de referencia · `mode`, `resolution`, `duration` y `aspect_ratio` siempre explícitos.
7. **Duración (modo S):** suma de slots de 2–4 s (slot = 2 × lo que necesitas en pantalla). En modo V: la duración final exacta (§3B). Beats críticos al principio. Elegir el punto de corte viendo el resultado.
8. **Canario:** genera primero el plano más difícil de cada familia (misma identidad/mundo); revisa; luego el resto en batch.
9. **Reintentos:** máximo un reintento correctivo por plano fallido y solo por un fallo concreto (identidad, ropa, texto deformado, anatomía, beat faltante). "Podría salir mejor" no es un fallo.
10. **Texto y logo:** en edición. Prompt: "No text, no logos, no watermark."
11. **Energía:** el modelo devuelve menos cámara; los shakes, punch-ins, whips y flashes se añaden en el montaje.

---

## 3B. LOS DOS MODOS EN HIGGSFIELD

**Modo S (slots):** reglas de §3 tal cual (platos multi-plano, canario, montaje con `/video-montage` o `/video-editing`).

**Modo V (video completo):** el modelo entrega la pieza terminada. Opciones nativas:

| Modelo | Cómo se pide la pieza completa |
|---|---|
| `seedance_2_5` | `mode: "omni_reference"`, `duration` = final exacta (4–30), timeline con cortes en el prompt, `end_image` = end frame, `generate_audio` true o false |
| `kling_o3_image_reference` | `multi_shots: true` + `multi_prompt: [{prompt, duration}, …]` (un objeto por plano), hasta 7 referencias, `sound: "on"` |
| `kling_o3_flf` | Igual con `start_image` / `end_image` |
| `cinematic_studio_video_3_5` | `multi_shots: true`, `multi_shot_mode: "custom"`, `multi_prompt` (hasta 6 planos con duración), `camera_style`, `light_scheme`, `color_grading`, `prompt_language: "en"` |
| `marketing_studio_v2_video` | Anuncio completo según `type` (`hypermotion`, `2d_motion`, `mixed_media`, `saas_motion`, `app_video`, `product_link`) |
| Katana (`/katana`) | Edit completo terminado a partir de un video de referencia |

Ejemplo de parámetros (Seedance, modo V):
```json
{"model": "seedance_2_5", "mode": "omni_reference", "duration": 15, "resolution": "1080p",
 "aspect_ratio": "9:16", "generate_audio": true, "bitrate_mode": "high", "count": 2,
 "medias": [{"role": "image_references", "value": "<@producto>"},
            {"role": "image_references", "value": "<LOC1>"},
            {"role": "end_image", "value": "<END1>"}],
 "prompt": "<timeline modo V>"}
```

Ejemplo (Kling 3.0 Omni, modo V):
```json
{"model": "kling_o3_image_reference", "duration": 15, "mode": "pro", "sound": "on", "aspect_ratio": "9:16",
 "multi_shots": true,
 "multi_prompt": [{"prompt": "<plano 1 completo>", "duration": 3},
                  {"prompt": "<plano 2 completo>", "duration": 4},
                  {"prompt": "<plano 3 completo>", "duration": 4},
                  {"prompt": "<end card>", "duration": 4}],
 "medias": [{"role": "image_references", "value": "<@producto>"}]}
```
En `multi_prompt` cada plano repite el bloque de identidad y estilo, porque cada uno se interpreta por separado.

---

## 4. FLUJO DE ENVÍO (cuando el usuario dice "envíalo")

1. **Verificar modelos:** `models_explore` → `get` por cada modelo del paquete. Corregir parámetros que no existan o estén fuera de rango y avisar.
2. **Si la ruta es un workflow** (Katana, Ads Studio, product-photoshoot, video-editing…): `get_preset_instructions` con su slug y seguir sus instrucciones; sus reglas mandan sobre las de esta skill.
3. **Destino:** `get_preferences`. Crear proyecto (`create_project`) solo si `auto_create_project` es true o el usuario lo pidió; reutilizar `default_folder_id` como `folder_id`.
4. **Archivos del usuario:** `media_upload` → PUT de los bytes → `media_confirm`. Si no se puede leer el archivo, `media_upload_widget` como única herramienta de ese turno. Links web: `media_import_url`. En `medias[].value` solo IDs (nunca URLs).
5. **Cotizar:** `estimate_image_cost` / `estimate_video_cost` con los mismos params que se van a enviar. Mostrar tabla: pieza · modelo · duración · resolución · créditos · total. Referencia aproximada de Seedance 2.5: ~12 / 7 / 3 créditos por segundo a 1080p / 720p / 480p (verificar siempre con la cotización real).
6. **Aprobación:** esperar un "sí" explícito al total. Ofrecer siempre la vía barata: frames primero, `draft: true`, 720p, o `seedance_2_5_flash`.
7. **Frames y placas:** `generate_image_batch` → `jobs_wait` (timeout ≤15 s, repetir hasta terminar) → `show_generation_by_ids` → revisar (personas en placas, identidad, producto). Preguntar si se aprueban antes del video.
8. **Canario de video:** el plano más difícil, solo → `jobs_wait` → revisar.
9. **Resto:** `generate_video_batch` (hasta 12) con los job_id como `medias` → `jobs_wait` → **una sola** llamada a `show_generation_by_ids` con todo.
10. **Revisión:** auditoría de resultado (02-anti-slop.md, Capa 4) + lista de arreglos concretos.
11. **Montaje:** proponer `/video-montage` o `/video-editing` para cortes, tipografía, logo, música y SFX, o entregar el plan de edición para hacerlo fuera.
12. **Timeouts:** nunca reenviar automáticamente; consultar el job primero.

**Nunca** gastar créditos sin aprobación explícita del costo mostrado.
