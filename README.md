# Amperia (antes «Planos de red»)

El botón **Mini curso de electricidad** del inicio abre `curso/`: curso de comandos eléctricos con 55 módulos, preguntas, exámenes, simulador de arranques y modo «Armar mi circuito». Se instala aparte y funciona sin internet.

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

3. **Tablero eléctrico**: frente del tablero con rieles DIN, interruptor general, diferenciales, termomagnéticos y protector de sobretensión.
   - Editor: se agregan aparatos y circuitos tipo (iluminación, tomas, ducha…), se arrastran para cambiarlos de lugar, y cada circuito lleva cargas, cable (sección, largo, instalación) y diferencial.
   - Revisión automática: Ib ≤ In ≤ Iz (IEC 60364), caída de tensión ≤ 3 %, diferencial y general vs. la demanda.
   - Simulador (sobre el mismo dibujo del tablero): toca los breakers para prender/apagar, conecta más cargas, simula fuga a tierra o cortocircuito y muestra qué dispara o si el cable se sobrecalienta.
   - Catálogo visual de aparatos (tocar para agregar; con mouse, arrastrar al riel), "Ajustar orden" y diferencial "Automático" por circuito.
   - Cada advertencia trae un botón 🔧 con la solución: muestra qué va a cambiar y pide confirmación antes de aplicar.
   - Sistemas de 1, 2 (120/240) y 3 fases con colores RETIE, circuitos de 1, 2 y 3 polos, protector de sobretensión por fase y balanceo de fases.
   - Dibujo del tablero con el cableado por canaletas, barras de neutro y de tierra, borneras y lista de circuitos.
   - Opción de **tablero enchufable residencial** (Datos y cálculo → Tipo de tablero): breakers de 1 pulgada, totalizador, barras de neutro y tierra, y toma GFCI o breaker GFCI en zonas húmedas en lugar de diferenciales de grupo. Tamaños de 2 a 42 circuitos, breakers verticales en una hilera o de lado en dos columnas, y totalizador dentro o fuera. El tipo se elige al crear el proyecto.
   - **Plano de la casa:** dibuja los cuartos (o sube una foto del plano), pon tomas y bombillos, y la app estima la distancia de cable de cada circuito, la tubería (PVC o EMT), las cajas y los accesorios. Los diámetros son estimados: verificarlos con la NTC 2050. Admite hasta 4 pisos, interruptores conmutables, puertas y ventanas, tubería compartida y tubería a la vista. Se puede ver en colores, símbolos, equipos dibujados o 3D.
   - **Revisión de vivienda (RETIE):** los breakers enchufables van en 15, 20, 30, 40, 50 A…; lavadora en 20 A; avisa si el general pasa de 15 kVA (necesita diseño profesional), si el tablero está junto a la escalera y si faltan tomas en una pared (puntos rojos en el plano). No revisa las reglas de acometida y medidor de la empresa de energía.
   - Revisión con reglas de vivienda del RETIE (Res. 40284 de 2026): protección de 30 mA en zonas húmedas, ducha y circuitos mínimos. No reemplaza la revisión de un electricista matriculado.
   - Importa un tablero existente desde PDF, foto o texto (con vista previa) y exporta DXF y CSV.
   - Resumen: cuadro de cargas, memoria de cálculo, demanda NTC 2050, lista de materiales con precios, vista previa del PDF por hojas y PDF de 7 hojas (más una opcional con las pruebas del simulador).

   - **Comandos (arranque de motores)**: arranque directo, inversión de giro, estrella–triángulo y motobomba con flotador (Manual / 0 / Auto). Diagramas de fuerza y mando, simulador (pulsadores, breakers, sobrecarga, temporizador), cálculo de contactor, térmico, breaker y cable, y botón para poner el breaker en el tablero.
   - **Aprende**: 16 lecciones de comandos eléctricos con diagramas, preguntas, repaso al azar y práctica en el simulador.
   - Presupuesto: materiales con precios, mano de obra, otros gastos e IVA (pantalla, PDF y CSV).

4. **Alimentación / solar**: diseño de sistemas con paneles, baterías, inversor y red (cámaras en un punto remoto, iluminación, casa, respaldo de rack o lo que se agregue).
   - Modos: solo solar, solar + red (híbrido), respaldo sin paneles y solar conectado a la red sin baterías.
   - Calcula consumo diario, banco de baterías, paneles (serie/paralelo), controlador MPPT o inversor, cables DC/AC, fusibles y protecciones, salidas DC/PoE según distancia y tipo de gabinete.
   - Baterías: litio, gel o AGM; compara tamaños comunes del mercado con su serie × paralelo, kWh y horas, y se escoge con un botón.
   - Cables y protecciones: recomendados según la carga y con opciones para escoger (cada una dice si sirve); avisos con solución y «Arreglar todo».
   - Bypass y transferencia (interna del inversor, conmutador manual 1-0-2 o ATS), cargas esenciales y no esenciales, y explicación de cómo opera.
   - Latitud y longitud opcionales (inclinación, orientación y enlace al mapa solar); horas de sol por zona de Colombia o dato propio.
   - Tres pestañas: vista del tablero (sencilla), diagrama de principio y plano de cableado (todos los conductores, numerados y con calibre, tabla de conexiones; tocar un cable o aparato lo resalta; acercar), diagrama de principio, lista de materiales y PDF/PNG.
   - Para quien no sabe: asistente con preguntas sencillas al crear, guía paso a paso, glosario, calculadora de vatios (V × A) y problemas con su solución; el botón 🔧 muestra qué cambia antes de aplicar.

## Medidor y nivel

App aparte en `medir/` (botón «Medidor y nivel» en el inicio), instalable en el celular, sin anuncios y sin enviar datos.

- Nivel de burbuja (acostado y de canto) con grados y pendiente.
- Medir sobre una foto con una referencia (tarjeta, hoja carta/A4 o medida propia): distancias, áreas y ángulos.
- Medir con realidad aumentada (Android con Chrome compatible con ARCore; no en iPhone).
- Distancias y alturas grandes por inclinación.
- Regla en pantalla calibrable.

Las medidas son aproximadas: para cortes o compras críticas, confirmar con metro.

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
  - `tablero-calculo.js`: catálogo y cálculo eléctrico (sin pantalla).
  - `tablero-norma.js`: fases, cortocircuito, carga de diseño NTC 220, acometida, balanceo e importación de tablero existente.
  - `tablero-importar.js`: leer PDF/foto/texto de otro programa con vista previa y exportar DXF.
  - `tablero.js`: datos, dibujo del frente y editor del tablero.
  - `tablero-sim.js`: simulador y resumen.
  - `tablero-hoja.js`: hojas del PDF/PNG.
  - `energia-calculo.js`: catálogo de cargas y cálculo solar, baterías y cables (sin pantalla).
  - `energia.js`: datos, editor, diagrama y hojas de alimentación / solar.
  - `voz.js`: instrucciones por voz o texto.
  - `arranque.js`: arranque y conexión con Claude (base de datos, usuario, dictado, descargas).
- Todos los archivos comparten las mismas variables globales, así que el orden de los `<script>` importa.
- `docs/contexto.md`: notas del proyecto, decisiones y pendientes.
