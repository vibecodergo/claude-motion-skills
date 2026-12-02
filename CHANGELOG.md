# Changelog

## v1.0.0 — katana-motion cerrada

### Añadido
- **Paletas verificadas**: 18 paletas con nombre, auditoría de contraste (WCAG), diferencia de color (ΔE) y simulación de daltonismo; `palette-tool.mjs` (`list`, `show`, `check`, `derive`); el motor rechaza paletas indistinguibles y sugiere la más cercana.
- **`identity.flash`** (`off`/`soft`/`full`): control global de destellos a pantalla completa (energía, transiciones tipo flash, inversión del gancho). Por defecto `soft`.
- **`check-flicker.py`**: puerta de calidad anti-parpadeo sobre el mp4.
- **`verify-render.py`**: detecta frames corruptos comparando el mp4 con stills limpios.
- `hook-word-slam`: opción `blocks` (bloques de color a pantalla completa, desactivada por defecto).
- Opciones de diagnóstico en el CLI: `--frames=A-B`, `--gl=…`.

### Corregido
- **Frames troceados/duplicados** al renderizar con varias pestañas (hasta ~16 % de los frames en piezas con bloom/3D): el CLI usa ahora `--concurrency=1` por defecto y avisa si se sube.
- **Destellos fuera de beat**: destellos, sacudidas y punches se ajustan al beat y guardan separación mínima; brillo máximo limitado.
- **Color por defecto del motor** (lima sobre crema, contraste 1.1) sustituido por la paleta verificada `swiss-signal`.
- 14 de 41 paletas de la documentación eran indistinguibles; reparadas con `derive`.
- El ejemplo `c-luxury-product` tenía colores que desaparecían sobre el fondo e invalidaba el CLI entero.
- Referencias a rutas de un entorno concreto eliminadas de la documentación.

### Notas
- Las pistas `TEST-beat-*.wav` del motor son bucles sintéticos solo para pruebas; usa música con licencia.
- Los videos de ejemplo no se incluyen en el repositorio.
