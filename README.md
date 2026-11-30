# Planos de red

App web (HTML, CSS y JavaScript sin compilación) para diseñar y documentar redes de datos de instituciones educativas.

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

- Sin compilación: `index.html` carga `estilos.css` y los archivos de `js/` en orden.
- Dentro de Claude guarda los proyectos en la base de datos del artifact (`proyectos/{id}`; las imágenes de fondo en `fondos/{ref}`).
- Fuera de Claude (abriendo el archivo en el navegador) guarda en `localStorage`.

## Archivos

- `index.html`: la estructura de la página (HTML).
- `estilos.css`: los estilos.
- `js/`: el código, en el orden en que se carga:
  - `utilidades.js`: funciones comunes, plano de ejemplo, estado, historial y guardado.
  - `plano-2d.js`: geometría, dibujo e interacción del plano 2D, cableado automático.
  - `plano-panel.js`: panel de propiedades del plano, hoja (rótulo, inventario) y exportar PDF/PNG.
  - `vista-3d.js`: maqueta 3D.
  - `rack.js`: conexionado de rack (puertos, cables, filas, acomodo, editor).
  - `rack-panel.js`: panel del rack, vista frontal en U y hoja para PDF/PNG.
  - `proyectos.js`: lista de proyectos, pantalla de inicio y rutas.
  - `fondo.js`: plano de fondo para calcar.
  - `interfaz.js`: barra de herramientas vertical y hoja inferior en celular.
  - `voz.js`: instrucciones por voz o texto.
  - `arranque.js`: arranque y conexión con Claude (base de datos, usuario, dictado, descargas).
- Todos los archivos comparten las mismas variables globales, así que el orden de los `<script>` importa.
- `docs/contexto.md`: notas del proyecto, decisiones y pendientes.
