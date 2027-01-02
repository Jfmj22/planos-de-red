# Contexto: app "Planos de red" (para continuar en un chat nuevo)

## La app
- App publicada en Claude: https://claude.ai/artifact/Q9Xh5JsoqmdSqtPkRTcmXo
- Copia de respaldo (versión del 29 nov 2026): https://claude.ai/artifact/GxnSyD3oWCXyb8khwTUWEz
- **Desde el 30 nov 2026 el código está separado:** `index.html` (HTML), `estilos.css` y 11 archivos en `js/` (lista y orden en el README). Comparten variables globales: el orden de los `<script>` importa. Al publicar en Claude hay que subir también `estilos.css` y `js/*.js` con `files`. Publicada así el 30 nov 2026 (versión 30 del artifact).
- Para probar en local: servidor `python -m http.server` (config "planos-de-red" en `GitHub/.claude/launch.json`, puerto 8765). Repositorio: https://github.com/Jfmj22/planos-de-red (público). Se guarda en la base de datos del artifact: colección `proyectos/{id}`, con `json` (texto) o `state` (objeto).
- Escrita en español. Lienzos SVG; vista 3D con three.js r128; PDF con jsPDF.

## Tipos de proyecto (plano y rack; tablero y alimentación más abajo)
1. **Plano de red**: editor 2D con espacios, equipos, cables, textos y pisos. Tiene vista 3D, ruta automática de cables, quiebres en los cables y bajantes entre pisos.
2. **Conexionado de rack**: equipos con puertos y patch cords entre puertos.
   - Organización: filas (agregar en una fila, crear fila entre filas, mover de fila), "Ordenar ahora" respetando las filas, acomodo automático por niveles.
   - Cables: quiebres; los cables que cruzan un equipo se dibujan punteados y pasan entre sus puertos.
   - Puertos: cada uno tiene etiqueta, sector (1 o 2 colores) y estado (funciona, mal ponchado, dañado, no encontrado, vacío). Etiquetas por lote, conexión en espejo, tabla de puertos por equipo, reparaciones pendientes, opción de 48 puertos en una sola fila.
   - Instrucciones por voz o texto: dictado más interpretación con Claude (`sample`); si no hay IA, usa un intérprete por reglas. Siempre muestra una lista para revisar antes de aplicar.

## Interfaz
- Herramientas en una barra vertical sobre el lienzo, tipo SketchUp: a la izquierda en PC, delgada a la derecha en celular.
- La vista 3D tiene la misma barra dentro del lienzo (30 nov 2026): botones 3D / Planta / Lateral y menús "Pisos" y "Mostrar" (etiquetas, muros, cobertura WiFi y su radio). Debajo del lienzo solo quedan las convenciones.
- En celular, el panel de propiedades es una hoja inferior que se puede minimizar, y hay zoom con dos dedos.

## Proyectos guardados
- Al abrir la app por primera vez se crea "Colegio de prueba" (plano de ejemplo genérico). Ya no se incluye el proyecto interno JJFH.
- Además hay varios proyectos de prueba.

## Fuera de Claude (GitHub Pages o abriendo index.html)
- Guarda los proyectos en el navegador (localStorage); no ve los de Claude. Para pasarlos: respaldo .json.
- Dictado con el reconocimiento de voz del navegador (Chrome/Edge, es-CO); instrucciones solo con el intérprete por reglas (sin IA, a propósito).
- PDF, PNG y respaldo se descargan con la descarga normal del navegador.

## Pendientes / ideas
- ~~Plano de fondo para calcar~~ **Hecho (30 nov 2026):** botón "Plano de fondo" en la barra del plano: subir imagen o PDF (página 1), mover, escalar por las esquinas, opacidad, mostrar/ocultar, quitar. La imagen se guarda aparte en la colección `fondos/{ref}` (o `localStorage` sin nube); el proyecto solo guarda `bg` (posición, tamaño, opacidad). No sale en el PDF/PNG.
  - Falta probar la lectura de PDF en la app real (usa pdf.js 3.11 desde cdnjs).
- Más adelante, solo si se necesita: que la IA lea el plano y proponga el proyecto, con una lista para revisar.
- ~~Tabla de puertos y reparaciones en el PDF/PNG del rack~~ **Hecho (30 nov 2026):** después de la hoja del diagrama salen hojas extra con "Reparaciones pendientes" y la tabla de puertos de cada equipo (# · etiqueta · sector · conectado a · estado), en dos columnas que continúan en la hoja siguiente. En PNG las hojas van una debajo de otra. El PDF ahora usa imágenes JPEG (antes PNG sin comprimir: ~57 MB; ahora < 1 MB). Probado en la app publicada el 30 nov 2026: descarga bien.
- ~~En los sectores no se puede quitar el 2.º color~~ **Hecho (30 nov 2026):** en "Datos del proyecto" aparece una ✕ pequeña en la esquina del 2.º color para quitarlo.

## Preferencias
- Respuestas en español, claras y sencillas.
- Cuidar el gasto de tokens: cambios concretos, sin rehacer lo que ya funciona.

## Tablero eléctrico (tercer tipo de proyecto, 11 dic 2026)
- Archivos: `js/tablero-calculo.js` (cálculo puro), `js/tablero.js` (datos + editor), `js/tablero-sim.js` (simulador + resumen), `js/tablero-hoja.js` (PDF/PNG). Se cargan antes de `proyectos.js`.
- Rutas: `#p-id` (Tablero), `#p-id-s` (Simulador), `#p-id-r` (Resumen y PDF). `S.kind==='tablero'`; el plano no tiene `kind` (las funciones del plano salen con `if(S.kind)return;`).
- Criterios: IEC 60364 (cobre PVC, 2 conductores cargados, mm²), caída ≤ 3 %, demanda con factor configurable. Monofásico. En Colombia la norma es RETIE / NTC 2050 (AWG): es un prediseño, no reemplaza el cálculo de un ingeniero.
- Simulador: los cambios (cargas extra, fugas, disparos) no se guardan en el proyecto, salvo "Dejar en el proyecto".
- Pendiente: probar el PDF real con jsPDF en la app publicada (en las pruebas locales el CDN estaba bloqueado; las 5 hojas SVG se revisaron como imagen). Trifásico y balance de fases.

### Tablero: selector de norma y simulador visual
- `S.sup.norma`: `co` (Colombia: NTC 2050 / RETIE, cable AWG THHN 60 °C, colores negro/blanco/verde, carga continua 125 %, protección máx. #14→15 A, #12→20 A, #10→30 A) o `iec` (IEC 60364, mm²). Nuevos proyectos y el ejemplo usan `co`; los guardados sin campo quedan en `iec`. El cable se guarda siempre como área (`d.mm`); `tbLab` la muestra como AWG o mm².
- Dispositivos: `ty` (tipo de diferencial AC/A/B), `ka` (poder de corte), `cont` (carga continua).
- Simulador: corriente animada en los bornes (azul normal, ámbar cerca del límite, rojo sobrecarga) y chispazo en aparatos disparados o con falla. No calcula cortocircuito ni selectividad.
- Sistema eléctrico (`sup.sis`, `sup.vll`): 120/240, 120/208, 127/220 u otro; cambia la tensión de los circuitos de 2 polos.
- Asistente al crear un tablero (`tbAsistente`): pregunta norma, sistema y cuántas salidas de cada tipo; arma diferenciales, breakers y cables solos, y la persona revisa y ajusta.

### Tablero: paquete "profesional" (dic 2026)
- `js/tablero-norma.js` (se carga después de calculo): `tbCirExtra`/`tbGenExtra` (poder de corte vs `sup.isc`/transformador, Icc mínima vs disparo magnético B5/C10/D20, arranque de motores `ar`, desbalance de fases, selectividad 1,6, peine 63 A, reserva de espacio, caída total alimentador+circuito), `tbDemanda` (NTC 2050 Art. 220), `tbAcom` (acometida y tierra), `tbAutoBalance`, `tbDesdeCsv` (tablero existente).
- Fases: `sup.legs` (1/2/3, sale de `TB_SIS[sis][3]`), cada aparato `fa` (0..2) y diferencial `ll` (entre fases, para 2P). Colores de fase RETIE por `tbFaseCol`. Terminales 75 °C (`sup.t75`), ubicación/IP (`sup.ubic`), marca (`sup.marca`).
- Resumen: tarjetas de fases, cortocircuito, carga de diseño, acometida y botón CSV (Excel, `;` + BOM). PDF de 7 hojas (cortocircuito/carga de diseño, directorio de circuitos, lista RETIE, acta con valores medidos).
- Nuevo proyecto → "Tablero existente": pega/sube líneas `nombre;polos;amperios;curva;calibre;largo;potencia;fase`.
- (Actualizado) Ya hechos después: circuitos 3P, importación de PDF/foto/texto y DXF. Sigue sin hacerse: tablas de selectividad por fabricante.

### Tablero: 3 polos, importación inteligente y DXF (dic 2026)
- Circuitos de 3 polos (`d.p===3`, solo sistema trifásico): I = P/(√3·Vll·fp), caída ×1,5 sobre el cálculo monofásico, cargan las 3 fases; deben ir detrás de un diferencial trifásico `rcd.tri` (4P, 4 módulos). Tipo «Motor trifásico».
- Selectividad: check por corriente (Icc disponible vs disparo magnético del general) + relación 1,6. No hay tablas de fabricante (son datos propios de cada marca).
- `js/tablero-importar.js`: PDF (pdf.js de `fondo.js`), imagen (OCR tesseract.js desde CDN) o texto → `tbLeerTexto` (norma.js) → vista previa editable → `tbArmar`. Reconoce líneas de diferencial (A, mA, 4P, 240 V) y asigna los circuitos siguientes a ese diferencial. `tbDxf(S)`: DXF R12 de gabinete, rieles, aparatos y cuadro de cargas.
- El OCR/PDF solo se probó con texto (CDN bloqueado en el entorno de pruebas).

## Arreglos de un clic y aparatos más realistas
- Cada mensaje de revisión puede traer `fx:{op,id,v,lab}` (cable, breaker, poder de corte, diferencial compatible, sensibilidad, general, balancear). `tbFix`/`tbFixAll` en `tablero.js` los aplican; botón 🔧 en el panel del aparato y en la lista de alertas ("Arreglar todo lo rojo").
- `tbCirRcd` busca un diferencial compatible (4P, entre fases, misma fase) o crea uno nuevo.
- Dibujo: numeración de bornes (1/2/N), bandera del breaker, símbolo de onda del diferencial, canaletas "40×40", peine rotulado con patitas naranja, riel activo con contorno punteado.
- Simulador: barra oscura de estado (#tsBar) con circuitos encendidos, W y A.
- Cables curvos de cada breaker a su bornera de fase (detrás de canaletas y aparatos); en celular (≤700px) las pestañas Tablero/Simulador/Resumen van como barra inferior fija.
- Protector de sobretensión con varias fases: 3 terminales (L1+L2+N) en 120/240 y 4 (3F+N) en trifásico; BOM actualizado.
- Revisión de coherencia eléctrica/visual: general 4P (3F+N) en trifásico (dibujo, acometida con 4 cables y unifilar); los breakers 2P/3P no pasan por el peine (llevan sus propios cables de fase arriba); el peine se corta al cambiar de diferencial; borneras con la 3.ª fase de los circuitos 3P; al bajar de sistema trifásico los diferenciales 4P se vuelven 2P; aviso de circuito entre fases detrás de un diferencial de otro par de fases.
- Orden del tablero: aviso si un circuito queda a la izquierda de su diferencial o el general no es el primero; botón 'Ajustar orden' (tbOrdenar: general, protector, cada diferencial con sus circuitos a la derecha, por fase) y los circuitos nuevos se colocan junto a su diferencial (tbPlace).
- Aviso de peine: por diferencial y por fase, si la corriente con demanda pasa de 63 A (peine estándar).
- Celular: con la barra inferior, el panel de propiedades queda por encima de la barra (bottom = altura de la barra), el contenido tiene relleno inferior y los avisos salen arriba.
- Panel: 'Protegido por: Automático' (tbCirRcd), ancho del aparato en módulos y mm; botones '⚡ Simulador' (editor) y 'Salir del simulador' (simulador); Resumen: vista previa del PDF con pestañas por hoja (tbPvDraw).
- Advertencias con solución: cada aviso trae botón 🔧; al tocarlo abre un diálogo 'Solución sugerida' que calcula en un clon del proyecto (tbFxDiff) y lista qué cambiará; Aceptar aplica, Cancelar no toca nada. Ops nuevas: curva, riel, gab, spd, main, nev, ack (avisos aceptados en sup.ack).

## Resumen de estado del módulo Tablero (dic 2026)
- Catálogo visual `#tbPal` (`tbPalBuild`, `TB_CAT`): tarjetas con dibujo; tocar agrega (junto a su diferencial si hay espacio), con mouse se arrastra al riel (`tbDrag.isNew`). En celular no se arrastra desde el catálogo.
- Peine por fase (`run.lg`): el tope del peine lleva el color de su fase; se corta al cambiar de fase o de diferencial; 2P/3P no pasan por el peine. Etiqueta fija "63A" y aviso si la corriente por fase pasa de 63 A.
- Pruebas del simulador (`tbS.ev`, `tbSimFilas`, casilla `#tbSimPdf`): se listan en el Resumen y, si se marca, se agregan como hoja 8 del PDF (el PDF normal es de 7 hojas: portada, unifilar, memoria, cortocircuito/demanda/acometida, materiales, directorio+RETIE, inspección/acta).
- Service worker `sw.js`: subir el nombre de caché (`planos-vN`) en cada entrega; va en v17.
- Pruebas: no hay suite en el repo; se usó Playwright (chromium preinstalado) con scripts temporales. No se probó la descarga real del PDF (jsPDF), ni OCR/pdf.js (CDN bloqueado), ni un celular físico.
- CLAUDE.md en la raíz: reglas del proyecto para nuevas sesiones (mantener docs al día, subir sw.js, política de push a main).
- Simulador sobre el mismo tablero: ya no hay vista aparte. `tbSim` (ruta #p-ID-s) agrega la clase `simon` a #vTab; el mismo SVG #tbSvg se dibuja con tbFront+estado (tsRender) y los clics en breakers prenden/apagan. Elementos del editor llevan .tbed y los del simulador .tbsm (se alternan por CSS). sw v18.

## Alimentación / solar (cuarto tipo de proyecto, 22 dic 2026)
- Archivos: `js/energia-calculo.js` (`enCalc`, `enBom`, `enGuia`) y `js/energia.js` (`blankEnergia`, `normEnergia`, `enDiagrama`, `enForm`, `enSheetPages`). `S.kind==='energia'`; datos en `S.cfg` y `S.loads`. Rutas `#p-id` (Diseño) y `#p-id-r` (Resumen y PDF). sw v19.
- Criterios: inversor 90 %, DC 95 %, DoD litio 80 % / plomo 50 %, paneles con rendimiento 0,75 (0,8 sin baterías), inversor ≥ 1,25 × carga simultánea, Isc × 1,56 para protecciones solares, caída máx. PV 2 %, batería 1 %, DC 3 %, AC 2 %.
- En híbrido y respaldo solo las cargas «esenciales» pasan por la batería y los paneles se dimensionan para ellas.
- Las horas de sol por zona son aproximadas (promedio anual, no el peor mes). La latitud solo define inclinación y orientación; no calcula las horas de sol.
- Es un prediseño: no reemplaza al profesional ni las fichas técnicas (RETIE, NTC 2050 art. 690/706/702, CREG 174 de 2021 para conectarse a la red).
- No probado: descarga real del PDF (jsPDF bloqueado en pruebas), geolocalización, enlace al mapa solar, celular físico.
- Ideas no hechas: precios y presupuesto, dibujo del frente del gabinete, crear el tablero eléctrico de salidas desde estas cargas, sistemas AC trifásicos, avisos con botón 🔧.

### Alimentación: ayuda para inexpertos (sw v20)
- `enAsistente` (preguntas en `#nfEn`), `enPasos` (guía), `EN_GLOS`, calculadora V × A.
- Cada aviso de `enCalc` es `{lv,t,s,fx:{op,v,lab,id}}`; `enAsk`/`enFixDiff` confirman y `enFix` aplica (`op` = campo de `cfg`, `tipo` o `critall`).
- No hay preguntas libres a una IA dentro de la app; la guía es por reglas.

### Alimentación: plano de cableado (sw v22)
- `js/energia-frente.js` (`enFrente(st,R)` → `{w,h,s,items,cables}`): aparatos por filas, un carril por cable en cada canaleta y en los ductos laterales (DC izquierda, AC y tierra derecha); bornes con nombre y número de cable en las dos puntas. `enPlano` (energia.js) resalta y muestra la tabla. En el PDF: hoja 1 plano + tabla de conexiones.
- Simplificaciones: máx. 4 ramas × 8 baterías dibujadas, varios controladores o ramas de paneles se dibujan como uno, PoE y salidas 12 V agrupadas, sin contactos auxiliares ni unión neutro–tierra. Calibres de neutro = fase; tierra 10 AWG (paneles 8 AWG).
- Sin simulador ni edición a mano del cableado (solo en el tablero eléctrico). No revisado por un electricista.
- sw v23: tres pestañas en `#enVistas` (`tab` = `enTablero` en `js/energia-vista.js`, la vista sencilla; `cab` = `enFrente`, cableado; `dia`). El PDF lleva las tres. No quitar ninguna.

### Alimentación: escoger cables y protecciones (sw v24)
- `enTramo`/`enRevisa` (energia-calculo.js): tramos `pv`, `ctl`, `bat`, `ac`, `dc_<idCarga>`; lo escogido va en `cfg.man[key]={f,cal}` (vacío = automático). `R.tramos` lo usan las tres vistas. UI `enOpciones` (`#enTramos`), ops de arreglo `manF`/`manC`, y `enFixTodo`.
- No se escogen: fusibles por rama de paneles o batería, DPS, ni los breakers de cada circuito del tablero de cargas (eso se hace en el proyecto «Tablero eléctrico»).

### Alimentación: comparador de baterías (sw v25)
- `EN_BATS`, `enOpcBat` (calculo), `enBaterias` (`#enBat`). Escoger fija `cfg.batV`/`batAh`. Tamaños genéricos sin marcas ni precios.

## Medidor y nivel (app aparte en `medir/`, 23 dic 2026)
- PWA independiente, sin anuncios, librerías ni envío de datos: manifest, iconos y service worker propios (`medidor-vN`, subirlo en cada cambio de `medir/`). Se entra por `medir/` o por el botón «Medidor y nivel» del inicio; «← Planos» regresa. El usuario decidió dejarlo en este repo (no crear otro).
- Pestañas: Nivel (`nivel.js`: burbuja acostado/de canto, pendiente %, poner en cero, congelar, sonido/vibración), Foto (`foto.js`: homografía con tarjeta/carta/A4/rectángulo propio o línea; distancia, área, ángulo, lupa, deshacer, guardar imagen), AR (`ar.js`: WebXR hit-test, puntos, área), Lejos (`lejos.js`: distancia y altura por inclinación con altura de cámara conocida, linterna), Regla (`regla.js`, calibrable). Comunes en `nucleo.js` (`Sensor`, `fmtL`, cámara).
- El `sw.js` de la raíz ahora solo borra cachés `planos-` (antes borraba todas, incluida la del medidor). planos-v26.
- Probado con Playwright (Pixel 5 y escritorio) con sensores simulados e imagen dibujada.
- NO probado: celular físico (sensores, cámara, linterna), sesión AR real (solo las fórmulas de proyección y área), iPhone, instalación como PWA, compartir/descargar la imagen, precisión con fotos reales.

## Tablero: comandos de motores y presupuesto (25 dic 2026, sw v28)
- `js/tablero-mando.js`, ruta `#p-id-m` (pestaña «Comandos», `#vMando`). Datos en `S.mando` (`mdNorm`); cálculo `mdCalc`, materiales de control `mdBom` (entran en `tbBom`), circuito `mdCircuito` (com + ramas), lógica `mdResolver`/`mdMotor`, dibujos `mdSvgFuerza`/`mdSvgMando`, `mdEnTablero` crea el breaker curva D.
- Presupuesto: `tbPresu`, datos en `S.quote={mo,otros,iva}`; en Resumen, hoja de materiales del PDF (si no caben los ítems avisa que están en el CSV) y CSV. El IVA se aplica sobre todo (materiales + mano de obra + otros).
- Se corrigió: al pasar de un precio a otro campo, el redibujo podía quitar el foco (`commit` diferido).
- Los diagramas son propios; no se copió material del curso de la carpeta de Drive (solo se leyó como referencia).
- Probado con Playwright (escritorio y Pixel 5): lógica de los 4 arranques, sobrecarga, deshacer, recarga.
- NO probado: celular físico, revisión por un electricista de diagramas y dimensionamiento, descarga del PDF. Corriente del motor y protecciones son estimadas; los diagramas de comandos no salen en el PDF. No hay arranque suave ni variador.

### Tablero: pestaña «Aprende» (25 dic 2026, sw v29)
- `js/tablero-aprende.js`, ruta `#p-id-a`: `AP_LEC` (12 lecciones; en cada pregunta la primera opción es la correcta y `apOrden` las rota), `apDibujo`, repaso de 10, notas en `localStorage['aprende']`. «Practicar» usa `mdDemo` (no se guarda ni entra al presupuesto).
- Texto y dibujos propios sobre los temas del curso que compró el usuario (carpeta de Drive); no copiar texto ni imágenes: el repo es público.
- No leído: «producto principal.pdf» (64 MB, sin texto extraíble, supera el límite de descarga) ni los `.xlsm`.
- No hay en el simulador: guardamotor, fusibles, falla de fase, arranque secuencial ni motor monofásico con inversión. Contenido sin revisión de un electricista.

### Mini curso como app aparte (30 dic 2026, sw v30, curso-v1)
- `curso/` (index.html, curso.js, manifest, sw.js, icons): PWA instalable que reutiliza `js/tablero-aprende.js`, `js/tablero-mando.js` y `js/tablero-calculo.js`; `curso.js` pone lo mínimo que esperan (`S`, `curId='curso'`, ayudas). No duplicar lecciones: se editan en `tablero-aprende.js` y al cambiarlas subir `planos-vN` y `curso-vN`.
- 4 lecciones nuevas: placa del motor, pruebas con multímetro, cálculos y fallas (16 en total). Sigue en la pestaña «Aprende» del tablero; las notas se comparten (mismo sitio).
- Sin probar en celular real (instalación, uso sin internet) ni revisado por un electricista.

### Nombre y logo: «Amperia» (30 dic 2026, sw v31)
- La app principal se llama Amperia (logo: «A» blanca con onda amarilla sobre degradado índigo-cian). No cambian la URL, el repo, las claves de `localStorage` ni el prefijo de caché `planos-`. El mini curso usa el logo «cuaderno y lápiz con rayo» sobre naranja (opción 6, elegida por el usuario).
- No se revisó si el nombre está registrado. Sin probar cómo actualiza el nombre/ícono una app ya instalada en el celular.

### Publicación trabada en GitHub Pages (30 dic 2026)
- Desde las 17:38 UTC las ejecuciones «pages build and deployment» quedaron en cola sin trabajos asignados, aunque githubstatus.com marcaba todo operativo. Relanzar la misma ejecución no sirvió; se canceló y se subió esta nota para crear una publicación nueva. Para comprobar: `sw.js` publicado debe decir `planos-v31` y `curso/index.html` responder 200.

## Mini curso reemplazado por la versión completa (31 dic 2026, sw v32, curso-v3)
- `curso/` es ahora el curso completo traído de la plataforma privada del usuario (sin servidor, cuentas ni datos). El usuario aprobó publicarlo abierto. Ya no usa `js/tablero-*.js` ni `curso.js`: la pestaña «Aprende» del tablero (16 lecciones) se mantiene aparte y ya no comparte contenido.
- `curso/sw.js` guarda todos los archivos; al cambiar el curso, agregar allí los archivos nuevos y subir `curso-vN`.
- El avance del mini curso anterior no se traslada.
- **Qué cambió frente a `curso/`:** 55 módulos con 277 preguntas de módulo (80 % para aprobar) y exámenes; siglas y términos tocables; simulador de arranques en vista plano y tablero; «Armar mi circuito» (modo libre y retos calificados); 20 arranques con simulador y cableado; laboratorios y retos de fallas que se desbloquean al aprobar su módulo; libreta, modo oscuro y constancia.
- Archivos: `elec-1.js` a `elec-3.js`, `elec-aparatos.js` y `elec-extra.js` (lecciones y preguntas); `elec-motor.js`, `elec-labs.js`, `elec-arranques*.js` y `elec-libre.js` (simuladores); `app.js` (motor del curso); `elec-curso.js` (portada y exámenes). No usa `../js/`.
- El avance queda solo en el navegador (`localStorage`, clave `nexo-electrico-v1`). Se instala como app y funciona sin internet (las fuentes de Google caen a las del sistema).
- Lecciones y diagramas propios. No se subió material del curso comprado (PDF, imágenes, hojas de Excel).
- Probado en navegador a 360 px: recorre las 66 páginas sin errores, abren las 55 pruebas y el candado y el modo libre del simulador funcionan. **NO probado:** celular físico, ni revisión de un electricista (RETIE / NTC 2050). Antes de vender algo basado en el curso comprado hay que revisar derechos.

## Cableado organizado del tablero (sw v33, en la rama; sin publicar)
- `tbFront`/`tbDirH` en `js/tablero.js`: cables rectos por canaletas (nueva canaleta lateral `TBSD` e inferior), barras de neutro solo para diferenciales con circuitos 1P, barra de tierra y lista de circuitos abajo (reemplaza los nombres girados).
- Probado: PC y Pixel 5 (editor, arrastrar, Deshacer, simulador, sin errores); bifásico, trifásico, IEC 2P, 24 circuitos, sin diferencial y vacío; miniatura sin NaN; hojas del PDF.
- NO probado: celular real, impresión del PDF. Con muchos circuitos las borneras y los cables quedan apretados.
- Visto en el PDF (no se tocó `tablero-hoja.js`): el índice de la portada se ve montado/cortado y la tabla de la memoria se sale un poco a la derecha.

## Tablero enchufable (sw v34, en la rama; sin publicar)
- `sup.tipo` 'riel'|'ench' y `gf` por breaker. `js/tablero-ench.js`: cambio de tipo con confirmación (quita diferenciales de grupo y pone GFCI a zonas húmedas), acomodo por fase en espacios y dibujo `tbFrontEnch`. Cálculo usa un diferencial virtual (`tbVrc`); materiales, simulador (fuga dispara solo ese breaker) y unifilar adaptados.
- En este modo: sin rieles ni arrastrar (se ordena con ◀▶▲▼), sin DXF y sin diferenciales.
- Probado PC y Pixel 5 (cambiar, Deshacer/Rehacer, simulador, sin errores), trifásico, monofásico, vacío y hojas del PDF. NO probado: celular real, impresión, tableros importados, más de 42 circuitos.
- Por verificar: texto vigente del RETIE 2024 y disponibilidad/calibres reales de breakers GFCI enchufables (no se consultó).
- sw v35: `sup.esp` (tamaño), `sup.disp` ('fila'|'col'|auto: fila hasta 8) y `sup.totf`. Son disposiciones genéricas: no se verificaron fichas por marca ni medidas.
- En enchufable la fase de cada breaker la fija su espacio (`tbEnchSlots` ajusta `d.fa`); no hay selector de fase ni «Balancear»: se cambia el orden.
- sw v36: breakers enchufables con el mismo relieve que los de riel (placa, maneta, tornillos, barras de cobre). Revisado solo en el navegador del entorno.

## Norma verificada: RETIE, Resolución 40284 del 23-jun-2026, Libro 3
Fuente: https://www.minenergia.gov.co/documents/15921/Libro-3-Resolucion-40284-23-06-2026.pdf (rige desde su publicación; reemplaza el texto 2024 en lo modificado).
- 3.28.1 g/h: tomacorrientes en lugares de NTC 2050 210.8 (A), (B) y (D) con GFCI; se puede remplazar por interruptor con protección diferencial en el tablero.
- 3.17.19 a y 3.27.3 e: la protección de fuga puede ir en el breaker o al lado, dentro del tablero. 3.27.2 e: GFCI o RCD en lugares húmedos y mojados.
- 3.17.15: ducha en circuito exclusivo (30 A si no se instala la ducha); falla a tierra para duchas sin resistencia blindada.
- 3.28.1 l/m: vivienda <50 m² y ≤7 kVA, mínimo 3 circuitos de 20 A; sobre 1500 msnm, circuito exclusivo de ducha. Par. 2: AFCI no obligatorio en instalaciones básicas.
- No leído: texto de NTC 2050 (es de ICONTEC).
- Hecho (sw v37, en la rama, sin publicar): casilla «toma GFCI» (`d.gfo`, vale en riel y enchufable; en el simulador corta la toma y el breaker sigue arriba; materiales la suman); sin diferencial en zona no exigida es solo recomendación (norma Colombia); ducha: circuito exclusivo, 30 A si no hay carga, `d.blind` para resistencia blindada; `sup.alto` (>1500 msnm) y mínimo 3 circuitos de 20 A (<50 m², ≤7 kVA, usa el área escrita en Datos).
- Las zonas húmedas se detectan por el nombre del circuito o la casilla «Zona húmeda»; la lista de 210.8 no se verificó.
- Probado PC y Pixel 5, sin errores. NO probado: celular real, impresión.

## Tipo al crear, PDF y plano de la casa (sw v39, en la rama, sin publicar)
- Nuevo proyecto → «Tipo de tablero» (riel o enchufable). Corregidos el índice de la portada y la tabla de la memoria del PDF.
- Pestaña «Plano de la casa» (`js/tablero-plano.js`, ruta `-p`, datos en `S.casa`): cuartos, tomas, bombillos, interruptores, equipos, tablero; foto de fondo opcional. Recorrido en cadena por circuito (ángulo recto, bajadas, +10 %); botón para pasar la distancia a `d.len`; suma tomas/bombillos/interruptores a materiales y una hoja al PDF.
- Límites: un solo piso; usa la distancia total de la cadena (conservador para la caída de tensión); no dibuja puertas ni muros sueltos.
- NO probado: celular real, impresión.

## Tubería, cajas y cable (sw v40, en la rama, sin publicar)
- `js/tablero-tubos.js`: un tubo por circuito (PVC o EMT, `sup.tubo`); diámetro por llenado 53/31/40 %; tubos de 3 m, curvas, uniones, terminales, cajas (rectangular, octagonal, cuadrada, de paso >15 m) y cable por color con retorno de interruptores. Reemplaza el cálculo `len*3` de la lista de materiales. Sin puntos en el plano usa `d.len`; circuitos sin cargas no suman.
- `plRutas` ahora devuelve `tramos`; el interruptor es un ramal desde el bombillo más cercano.
- POR VERIFICAR: áreas de conductores y tubos (NEC 2017 cap. 9, de memoria/fuentes secundarias, no NTC 2050); no cuenta abrazaderas ni tubería compartida, ni interruptores conmutables.
- RETIE 40284/2026 Libro 3 verificado: 3.17.5 (cajas), 3.17.6.1 (canalizaciones).

## Plano de la casa: conmutables, pisos y tubería compartida (sw v41, en la rama, sin publicar)
- Punto `conm` (de a dos; avisa si falta pareja): fase al primero, retorno desde el segundo, 2 viajeros.
- Hasta 4 pisos (`casa.pisos`, `f` en cada elemento, foto por piso en `casa.bgs`); hoja de PDF por piso. Puertas y ventanas (`casa.vanos`, solo dibujo, se giran).
- `casa.comp`: junta en un tubo hasta 3 circuitos donde coinciden (`tuCompartir`); «Usar estas distancias» pone `d.g` para que se revise la corriente; al desmarcar vuelve `d.g=1`.
- `casa.vista`: abrazaderas y marcación naranja; además conectores de resorte y cinta (estimados).
- POR VERIFICAR: separación de abrazaderas (NEC 352.30/358.30), diámetros. Aproximaciones: el tramo entre pisos se dibuja en planta; las bajadas no se comparten.

## Recorrido de tomas y vistas del plano (sw v45, en la rama, sin publicar)
- `casa.tomas`: 'piso' (por defecto: baja del tablero y corre por el piso en circuitos solo de tomas) o 'techo'. Alturas fijas: tablero 1,5 m, toma 0,4, interruptor 1,2, equipo 2, luz en el techo. La tabla muestra ↔ y ↕.
- `js/tablero-vistas.js`: vistas Colores, Símbolos, Equipos y 3D isométrica (solo lectura); «Resaltar» un circuito. El PDF usa la vista Colores.
- Símbolos propios, no verificados contra la simbología normalizada (NTC/IEC 60617). Alturas no editables.

## 3D multipiso y general > 63 A en enchufable (sw v47, en la rama, sin publicar)
- La vista 3D muestra todos los pisos apilados, con las subidas entre pisos.
- En enchufable ya no sale el aviso de «peine de conexión»; queda una nota sobre la capacidad del barraje.

## Revisión de norma en casas (sw v49, en la rama, sin publicar)
- Enchufable usa `TB_INEN` (15/20/30/40/50/60…); al convertir o agregar, `tbAjustaEnch` sube breaker y cable; se rotula en amperios, sin curva.
- Lavadora/plancha: 20 A (catálogo, asistente y aviso).
- Avisos: general > 15 kVA (RETIE 3.3.1 q, se puede marcar «entendido»); tablero junto a escalera (3.17.8 v, usa cuartos llamados «Escalera»); paredes a más de 1,8 m de una toma en alcobas, sala, comedor, estudio (`plHuecos`, puntos rojos en el plano; NTC 2050 210.52 sin verificar en el texto).
- Pendiente: reglas de acometida y medidor de la empresa de energía (no consultadas; falta saber la ciudad); espaciado de tomas del mesón de cocina.
- La caída de tensión supone toda la carga al final de la cadena: en circuitos de tomas largos pide cable grueso; conviene dividir el circuito.

## Revisión completa antes de publicar (sw v50)
- Corregido: resumen de tablero enchufable vacío (rectángulo de ancho negativo en el unifilar) y desborde en celular de la tabla «Pruebas del simulador».
- Probado en escritorio y Pixel 5 emulado: 18 combinaciones de proyecto/plantilla, todas sus pestañas y recarga, 331 botones pulsados, rutas del mini curso; sin errores de consola. three.js se sirvió desde npm porque el CDN está bloqueado en pruebas.
- No probado: celular real, impresión, cámara/micrófono (medidor y voz), lectura de PDF/OCR, importación CSV, app sin internet.
