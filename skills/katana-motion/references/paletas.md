# Paletas de color — que todos los colores se distingan

Una paleta donde dos colores no se distinguen (el acento y un extra casi iguales, el texto casi del color del fondo, un rojo y un verde que un daltónico ve igual) hace que la pieza parezca rota. Aquí la distinción **se mide**, no se «ve a ojo». El motor **rechaza** las paletas que no la cumplen.

## 1. Cómo se usa (3 opciones, en este orden de preferencia)

1. **Un nombre de la biblioteca** (todas verificadas, 0 errores y 0 avisos): `"palette": "katana-acid"`.
2. **Los colores de la marca, reparados:** `node scripts/palette-tool.mjs derive <acento> [otros colores de marca…]` → imprime la paleta lista para pegar y lo que cambió.
3. **Una paleta propia** `{bg, ink, accent, extra[]}` → compruébala antes: `node scripts/palette-tool.mjs check <bg> <ink> <accent> [extras…]`.

Herramientas: `palette-tool.mjs list` (todas), `show <nombre>` (el JSON), `check` (auditar), `derive` (reparar colores de marca). `--props-only` y el render **fallan** si la paleta tiene errores.

## 2. Las reglas (números)

| Regla | Aviso | Error (el motor no renderiza) |
|---|---|---|
| `ink` sobre `bg` — contraste WCAG | < 4.5 | < 3 |
| `accent` sobre `bg` | < 3 | < 1.8 |
| cada `extra` sobre `bg` | < 3 | < 1.8 |
| `accent` y `extra` entre sí — diferencia de color ΔE (CIE76) | < 25 | < 10 |
| esas mismas parejas simuladas para **protanopia, deuteranopia y tritanopia** | ΔE < 12 | — |

ΔE de referencia: ~2 apenas se nota · ~10 claramente distintos · **25+ colores inequívocamente distintos**. El 8 % de los hombres tiene alguna deficiencia de color: dos colores que solo se diferencian por el **tono** (rojo vs verde/ocre, rosa vs turquesa) se confunden; hay que diferenciarlos también por **luminosidad**.

## 3. Biblioteca verificada (18 paletas)

| Nombre | Mood | Úsala para | bg | ink | accent | extras | ink/bg | accent/bg | ΔE mín. | ΔE mín. daltonismo |
|---|---|---|---|---|---|---|---|---|---|---|
| `katana-acid` | agresivo, calle, drop | moda, sneakers, edits Katana, música urbana | `#0A0A0C` | `#F4F1EA` | `#D7FF1F` | `#FF2E63` `#27E1FF` `#FFB020` | 17.5 | 17.2 | 60 | 16 |
| `neon-night` | nocturno, electrónico | gaming, eventos, música electrónica | `#0B0B1A` | `#F2F2FF` | `#00E5FF` | `#FF3D81` `#FFD60A` `#A78BFA` | 17.6 | 12.7 | 73 | 27 |
| `signal-red` | urgente, deportivo | deporte, ofertas, lanzamientos | `#0E0E10` | `#F6F3EE` | `#FF3B1F` | `#FFC400` `#35D0BA` `#7AA2FF` | 17.4 | 5.4 | 72 | 21 |
| `fintech-ink` | confiable, tech | SaaS, fintech, apps | `#0A1730` | `#F3F1EC` | `#2EE6A6` | `#A78BFA` `#FFB020` `#FF5C8A` | 15.8 | 11.0 | 68 | 13 |
| `amber-prestige` | premium, cálido, serio | lujo, documental, inmobiliaria, hotelería | `#14110D` | `#F2E8D5` | `#E3A857` | `#8FB9A8` `#E0705A` `#377ABE` | 15.5 | 9.0 | 36 | 18 |
| `sodium-night` | ciudad de noche, romántico | automotriz, moda nocturna, romance | `#0E1A2B` | `#F2EDE0` | `#F28C28` | `#5AA9E6` `#7BC47F` `#E9D8A6` | 15.0 | 7.1 | 38 | 13 |
| `ocean-day` | fresco, optimista | viajes, bebidas, bienestar | `#07263B` | `#EAF6FF` | `#FFC857` | `#4CC9F0` `#FF6B6B` `#C7E6A8` | 14.2 | 10.1 | 46 | 21 |
| `forest-calm` | natural, tranquilo | salud, sostenibilidad, alimentos | `#0F1F18` | `#EFF5EC` | `#B6F36B` | `#F2A65A` `#6EC1E4` `#E56B8A` | 15.4 | 13.0 | 54 | 13 |
| `violet-pop` | juvenil, creativo | apps sociales, cultura, belleza | `#120B24` | `#F7F3FF` | `#FF5CAA` | `#97F7E7` `#FFD166` `#7DB2FF` | 17.5 | 6.7 | 58 | 21 |
| `mono-lime` | minimal agresivo | tech, streetwear, trailers | `#0B0B0B` | `#FFFFFF` | `#C6FF00` | `#FF4D4D` `#4DB8FF` `#B9B9B9` | 19.7 | 16.6 | 45 | 25 |
| `swiss-signal` | editorial, corporativo con carácter | B2B, tipografía cinética, manifiestos | `#F4F1EA` | `#111111` | `#E8341C` | `#0B1E3F` `#1B7F5C` `#8B7818` | 16.7 | 3.8 | 52 | 12 |
| `paper-cut-red` | artesanal, cine clásico | títulos, recorte de papel, historia | `#F2E8D5` | `#111111` | `#D8301F` | `#1F5FA8` `#2E7D4F` `#7E4325` | 15.5 | 4.0 | 47 | 13 |
| `clinic-warm` | limpio, humano | salud, skincare, educación | `#FAFAF7` | `#1F2A2E` | `#1F7A68` | `#B5613A` `#5967C7` `#8B183F` | 14.1 | 5.0 | 40 | 16 |
| `memphis-bold` | pop, juguetón | humor, marcas jóvenes, retail | `#FFFFFF` | `#1D1D1D` | `#E8225F` | `#00829B` `#5B3FE0` `#C25A00` | 16.9 | 4.4 | 55 | 21 |
| `riso-zine` | zine, cultura, evento | eventos, música indie, cultura | `#F5F1E8` | `#14213D` | `#D6197E` | `#2F4FB4` `#188B8B` `#C26A00` | 14.2 | 4.3 | 71 | 14 |
| `editorial-serif` | revista, lujo sobrio | moda, editorial, vinos, joyería | `#F6F1E9` | `#1B1B1B` | `#9E2B25` | `#1E3A5F` `#4B6B3C` `#AD7E1F` | 15.3 | 6.6 | 47 | 14 |
| `mono-print` | técnico, neutro | documentación, datos, producto | `#F2F2F2` | `#0A0A0A` | `#0050E6` | `#D92D20` `#00794F` `#6B6B6B` | 17.7 | 5.7 | 42 | 12 |
| `desert-moebius` | viaje, ciencia ficción suave | turismo, narrativa, ilustración | `#2B2D42` | `#F4EBDD` | `#FF9F7A` | `#68F3C5` `#F2C14E` `#8FB8FF` | 11.4 | 6.7 | 39 | 17 |

(`ΔE mín.` = la pareja de colores más parecida entre accent y extras; `ΔE mín. daltonismo` = la misma pareja simulada para daltónicos. Todas están por encima de 25 y 12.)

### Cómo elegir
- **Por industria** (`04-anuncios.md §6` en director-motion; aquí la columna «Úsala para»): moda/streetwear → `katana-acid`, `violet-pop`; SaaS/fintech → `fintech-ink`, `mono-print`; lujo/hotelería → `amber-prestige`, `editorial-serif`; salud/skincare → `clinic-warm`, `forest-calm`; deporte/ofertas → `signal-red`; viajes/bebidas → `ocean-day`; eventos/cultura → `riso-zine`, `neon-night`; B2B/manifiestos → `swiss-signal`.
- **Fondo oscuro o claro:** oscuro = más energía y mejor para destellos/neón; claro = editorial, corporativo, salud. No mezcles: la paleta define un fondo base; los `scheme` de escena (`light`/`dark`/`accent`) cambian el fondo de una escena sin cambiar la paleta.
- **Proporción 60-30-10:** 60 % `bg`, 30 % `ink`/extras, 10 % `accent`. El acento solo en el elemento héroe.
- Máximo **1 acento + 3 extras**: más colores = menos distinguibles.

## 4. Los colores de la marca mandan (pero se reparan)

Si el cliente da colores, **no los reemplaces por una paleta de la biblioteca**: usa `derive`. Conserva el color de marca como `accent` y solo cambia lo mínimo para que cumpla las reglas (sube contraste contra el fondo, separa tonos casi iguales, rellena extras que se distingan incluso para daltónicos). Dile al usuario **qué cambió y por qué** (`derive` lo imprime).

Ejemplo real: marca `#E30613` + `#E5121F` + `#2A2A2A` (dos rojos casi iguales). `derive` devuelve fondo crema `#F4F1EA`, acento `#E30613`, el segundo rojo desplazado a `#E51254` (ΔE ≥ 25 y distinguible para daltónicos) y un extra azul `#3030E8`; auditoría PASS.

## 5. Combinaciones que NO funcionan (se detectan solas, pero no las propongas)

- **Amarillo, lima o pastel sobre blanco/crema** (contraste ~1.2–2): invisible. Sobre claro, los acentos tienen que ser oscuros/saturados (rojo `#E8341C`, azul `#0050E6`, verde `#1F7A68`).
- **Gris sobre gris**, o texto `#2B2B2B` sobre fondo `#222222` (contraste 1.1).
- **Dos rojos/naranjas** o dos azules como acento y extra (ΔE < 10).
- **Rojo + verde (o ocre/oliva) como única diferencia**: invisible para deuteranopes. Cambia también la luminosidad (uno claro, otro oscuro) o usa azul en vez de verde.
- **Degradados morados genéricos** y neón sobre neón: no distinguen jerarquía.
- Colores **muy oscuros sobre fondo casi negro** (burdeos `#6B1E2B` sobre `#0C0A08`, contraste 1.7): desaparecen. *Este fue un caso real: un ejemplo de esta propia skill lo tenía y la auditoría lo detectó.*

## 6. Texto sobre color

El motor elige `onAccent` (texto sobre fondo de acento) en blanco o negro según cuál tenga más contraste. Aun así, comprueba que cualquier texto pintado con `color:"accent"` o `"extraN"` sobre el fondo tenga ≥ 4.5:1 si es texto de lectura (≥ 3:1 si es un titular enorme).
