# Skills de Claude para motion graphics y video con IA

Cinco skills para Claude (Claude Code y Claude.ai) que convierten un guion o una idea en piezas de motion graphics y anuncios con identidad visual propia, sin el aspecto genérico de la IA.

| Skill | Para qué sirve | Necesita |
|---|---|---|
| [`katana-motion`](skills/katana-motion) | **Un solo prompt → video completo con Remotion**, estilo Higgsfield Katana: 31 escenas, 33 transiciones, 18 looks, 27 animaciones de texto, cámara y energía sincronizadas al beat, 3D, partículas, morph. Incluye el motor (`engine/`). | Claude Code + Node.js |
| [`remotion-director`](skills/remotion-director) | Versión anterior, más simple: plantilla de Remotion con componentes de motion graphics y recetas de estilo. | Claude Code + Node.js |
| [`director-motion-opus`](skills/director-motion-opus) · [`-sonnet`](skills/director-motion-sonnet) · [`-haiku`](skills/director-motion-haiku) | **Video generativo**: guion → dirección de arte + prompts completos (método Katana, 48 estilos, módulo de anuncios, anti-slop) para Higgsfield, Seedance, Kling, Veo, Runway, Sora, Hailuo, Wan, Luma y Midjourney. Una versión por modelo de Claude. | Claude (con el conector de Higgsfield si quieres generar allí) |

Las skills se complementan: genera las tomas con `director-motion-*` (modo S, slots) y móntalas con `katana-motion` o `remotion-director`, que ponen texto, logo, flashes, sacudidas y cortes al ritmo.

## Instalación

**Claude Code**
```bash
git clone <URL-de-este-repositorio> claude-motion-skills
cp -r claude-motion-skills/skills/katana-motion ~/.claude/skills/
cd ~/.claude/skills/katana-motion/engine && npm install
```
Copia de la misma forma las demás carpetas de `skills/` que quieras usar (`remotion-director` también necesita `npm install` dentro de su carpeta `template/`).

**Claude.ai**: comprime la carpeta de la skill en un `.zip` (por ejemplo `katana-motion/`) y súbela en Configuración → Capacidades → Skills.

## Uso rápido

> *Usa katana-motion: video de 15 s 9:16 estilo Katana para mi marca de café NORTE, colores #C8102E y negro, energía alta*

Claude escribe la descripción de la película, la valida, renderiza fotogramas de prueba, se autorrevisa y entrega el mp4. El menú de configuración solo aparece si escribes «menú».

## Notas importantes

- **Música de ejemplo**: los archivos `TEST-beat-*.wav` del motor son bucles sintéticos solo para pruebas. Usa música con licencia en tus entregas.
- **Imágenes de ejemplo**: son gráficos generados por código; sustitúyelos por tu footage, fotos de producto o clips generados.
- **Licencia de Remotion**: Remotion es gratis para particulares y empresas con ánimo de lucro de hasta 3 empleados; empresas mayores necesitan una Company License ([remotion.dev/license](https://www.remotion.dev/license)).
- Este repositorio todavía no incluye un archivo de licencia propio; añade el que prefieras antes de reutilizar o redistribuir el contenido.
