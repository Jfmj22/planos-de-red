# Amperia (antes «Planos de red») — guía para sesiones de Claude

App web estática (HTML/CSS/JS sin compilar) con 3 tipos de proyecto: plano de red, conexionado de rack y **tablero eléctrico**. Lee `docs/contexto.md` (estado y decisiones) y `README.md` antes de cambiar nada.

## Reglas del proyecto
- Responder en **español (es-CO)**, corto y claro. Cambios concretos; no rehacer lo que ya funciona.
- **Mantener la documentación al día en cada cambio:** al terminar una función o corrección, actualizar `docs/contexto.md` (qué se hizo, funciones/archivos clave, lo que NO se probó) y `README.md` si cambia lo que ve el usuario. No dejar textos viejos tipo "no hecho" si ya se hizo.
- **Subir la versión del service worker** (`sw.js`, nombre `planos-vN`) en cada entrega para que el celular recargue.
- Ramas: trabajar en la rama de la sesión; subir a `main` **solo cuando el usuario lo pida** ("sube todo"): `git fetch origin main && git merge --no-edit origin/main && git push origin HEAD:main`. No crear PR sin que lo pidan.
- Commits con los trailers que indique la sesión.

## Cómo está armado el tablero
- Scripts globales cargados por orden en `index.html`: `tablero-calculo.js` → `tablero-norma.js` → `tablero.js` → `tablero-sim.js` → `tablero-hoja.js` → `tablero-importar.js`.
- Cada aviso de revisión puede traer `fx:{op,id,v,lab}`; `tbFix` los aplica y `tbAsk`/`tbFxDiff` piden confirmación mostrando qué cambiará.
- Sistema de fases: `sup.legs` 1/2/3; aparatos con `fa` (fase), `ll` (entre fases), `tri` (4P), `p` (polos).

## Cómo probar
- Servir con `python3 -m http.server 8765` desde la raíz y usar Playwright (chromium ya instalado) con scripts temporales; los CDN (pdf.js, tesseract) están bloqueados en el entorno de pruebas.
- Verificar siempre: sin errores de consola, vista de escritorio y celular (Pixel 5, ≤700 px), y que "Deshacer" funcione.
