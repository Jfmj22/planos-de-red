# Planos de red

App web (un solo archivo `index.html`) para diseñar y documentar redes de datos de instituciones educativas.

App publicada en Claude: https://claude.ai/artifact/Q9Xh5JsoqmdSqtPkRTcmXo

## Tipos de proyecto

1. **Plano de red**: editor 2D con espacios, equipos, cables, textos y pisos.
   - Vista 3D (three.js r128), ruta automática de cables, quiebres y bajantes entre pisos.
   - Plano de fondo para calcar: imagen o PDF semitransparente que se puede mover, escalar y cambiar de opacidad.
   - Exporta la hoja del plano a PDF (jsPDF) o PNG.
2. **Conexionado de rack**: equipos con puertos y patch cords entre puertos.
   - Filas, acomodo automático, etiquetas, sectores por colores y estado de cada puerto.
   - Instrucciones por voz o texto (con Claude o con un intérprete por reglas).

## Cómo funciona

- Todo está en `index.html`: HTML, CSS y JavaScript sin compilación.
- Dentro de Claude guarda los proyectos en la base de datos del artifact (`proyectos/{id}`; las imágenes de fondo en `fondos/{ref}`).
- Fuera de Claude (abriendo el archivo en el navegador) guarda en `localStorage`.

## Archivos

- `index.html`: la app.
- `docs/contexto.md`: notas del proyecto, decisiones y pendientes.
