/* Aparatos a fondo, cálculo y tablero. Dibujos y textos propios. */
(() => {
const T = (x, y, t, e) => `<text x="${x}" y="${y}" font-size="11" text-anchor="middle" fill="#0f172a" ${e || ''}>${t}</text>`;
const R = (x, y, w, h, f, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r == null ? 6 : r}" fill="${f || '#f1f5f9'}" stroke="#334155" stroke-width="1.8"/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f || '#fff'}" stroke="#334155" stroke-width="1.8"/>`;
const P = (d, col, w) => `<path d="${d}" fill="none" stroke="${col || '#334155'}" stroke-width="${w || 2}"/>`;
const bornes = (xs, y, nombres, abajo) => xs.map((x, i) => C(x, y, 5) + T(x, abajo ? y + 18 : y - 9, nombres[i])).join('');

const FIG = {
  portafusible: () => R(95, 30, 40, 100) + R(145, 30, 40, 100) + R(195, 30, 40, 100) + [115, 165, 215].map(x => R(x - 9, 55, 18, 50, '#fde68a', 3)).join('') + bornes([115,165,215], 30, ['1','3','5']) + bornes([115,165,215], 130, ['2','4','6'], true) + T(165, 85, ''),
  fusible: () => R(70, 55, 36, 50, '#cbd5e1') + R(106, 48, 100, 64, '#fff', 10) + R(206, 62, 28, 36, '#cbd5e1') + P('M88 80H220', '#b45309', 3) + C(226, 80, 5, '#dc2626') + T(156, 40, 'cuerpo de porcelana con arena') + T(156, 130, 'hilo fusible') + T(250, 100, 'testigo'),
  borna: () => R(100, 50, 130, 70) + R(140, 28, 50, 50, '#fde68a') + T(165, 56, 'fusible') + bornes([115,215], 100, ['1','2'], true) + P('M40 100H110M220 100H290', '#dc2626', 3) + T(165, 145, 'va en el riel, entre dos cables'),
  fases: () => R(100, 30, 130, 100) + C(130, 75, 6, '#16a34a') + T(130, 98, 'bien') + C(195, 75, 16) + P('M195 75l8 -12') + T(195, 108, 'ajuste') + bornes([130,165,200], 30, ['L1','L2','L3']) + bornes([130,165,200], 130, ['15','16','18'], true),
  pulsadores: () => [['#dc2626','Paro (NC)'], ['#16a34a','Marcha (NA)']].map(([c, t], i) => { const x = 50 + i * 75; return C(x, 60, 24, '#cbd5e1') + C(x, 60, 16, c) + T(x, 105, t); }).join('') + C(200, 60, 30, '#fde68a') + C(200, 60, 22, '#dc2626') + T(200, 105, 'Emergencia') + C(280, 60, 24, '#cbd5e1') + R(275, 40, 10, 40, '#334155', 3) + T(280, 105, 'Selector') + T(165, 135, 'Cada botón lleva sus bloques de contacto detrás'),
  interfaz: () => R(95, 85, 140, 45, '#334155') + R(120, 30, 90, 60, '#dbeafe') + T(165, 58, 'relé', 'font-weight="700"') + T(165, 74, 'enchufable') + bornes([115,215], 130, ['A1','A2'], true) + bornes([145,165,185], 30, ['11','12','14']),
  temporizador: () => R(110, 30, 110, 100) + C(165, 78, 28) + P('M165 78l14 -20', '#dc2626', 3) + T(165, 122, 'segundos') + bornes([125,165,205], 30, ['A1','15','16']) + bornes([125,205], 130, ['A2','18'], true),
  digital: () => R(90, 25, 150, 110) + R(108, 40, 114, 42, '#bbf7d0', 3) + T(165, 68, '06:30 AUTO', 'font-weight="700"') + [120,150,180,210].map(x => C(x, 108, 9, '#94a3b8')).join('') + T(165, 152, 'reloj programable con contacto de salida'),
  transformador: () => R(120, 30, 90, 100, '#e2e8f0') + [0,1,2,3].map(i => P(`M135 ${48 + i * 18}q-22 9 0 18`, '#b45309', 3) + P(`M195 ${48 + i * 18}q22 9 0 18`, '#2563eb', 3)).join('') + P('M160 40V122M170 40V122', '#334155', 3) + T(70, 75, '440 V') + T(70, 92, 'entrada') + T(262, 75, '120 V') + T(262, 92, 'mando'),
  fuente: () => R(90, 30, 150, 100) + P('M95 130L235 30') + T(130, 65, '~ 120 V', 'font-weight="700"') + T(200, 110, '= 24 V', 'font-weight="700"') + bornes([120,150], 30, ['L','N']) + bornes([180,210], 130, ['+','−'], true),
  pilotos: () => [['#16a34a','marcha'], ['#dc2626','parado'], ['#d97706','falla'], ['#2563eb','otro']].map(([c, t], i) => { const x = 50 + i * 78; return C(x, 62, 24, '#cbd5e1') + C(x, 62, 15, c) + T(x, 108, t); }).join('') + T(165, 138, 'bornes X1 y X2'),
  final: () => R(120, 60, 90, 80) + C(165, 60, 9, '#94a3b8') + P('M165 60L215 25', '#334155', 7) + C(218, 23, 14, '#cbd5e1') + T(262, 30, 'rodillo') + T(165, 90, 'final de', 'font-weight="700"') + T(165, 106, 'carrera', 'font-weight="700"') + T(165, 130, '11-12 NC · 13-14 NA'),
  inductivo: () => R(60, 55, 120, 40, '#cbd5e1') + R(180, 60, 20, 30, '#2563eb', 3) + P('M75 55V95M90 55V95M105 55V95M120 55V95') + R(235, 40, 30, 70, '#94a3b8') + T(250, 128, 'metal') + P('M60 65H20', '#92400e', 4) + P('M60 75H20', '#111', 4) + P('M60 85H20', '#2563eb', 4) + T(30, 45, '+ café') + T(34, 112, '− azul') + T(100, 125, 'negro: salida') + T(216, 30, 'distancia'),
  flotador: () => P('M60 20V140H270V20', '#334155', 3) + R(62, 85, 206, 53, '#bfdbfe', 0) + P('M165 10C165 45 165 60 190 80', '#111', 3) + `<g transform="rotate(35 205 90)">${R(188, 74, 34, 34, '#f97316', 12)}</g>` + T(105, 75, 'nivel del agua') + T(225, 45, 'cable'),
  presostato: () => R(100, 45, 130, 75) + C(165, 45, 28) + P('M165 45l14 -12', '#dc2626', 3) + R(152, 120, 26, 24, '#cbd5e1', 2) + T(165, 90, 'presostato', 'font-weight="700"') + T(250, 138, 'va a la tubería'),
  termostato: () => R(95, 25, 110, 115) + C(150, 80, 32) + P('M150 80l20 -18', '#dc2626', 3) + T(150, 132, '°C') + P('M205 70C260 70 250 120 285 120', '#334155', 2) + R(280, 112, 26, 16, '#cbd5e1', 4) + T(283, 148, 'bulbo'),
  flujostato: () => R(30, 80, 270, 55, '#bfdbfe', 0) + R(130, 25, 70, 50) + P('M165 75V118', '#334155', 6) + R(150, 112, 30, 12, '#94a3b8', 2) + P('M50 108h45l-10 -6m10 6l-10 6', '#1d4ed8', 3) + T(165, 55, 'contacto') + T(240, 112, 'paleta') + T(70, 98, 'flujo'),
  tablero: () => R(40, 10, 250, 260, '#e2e8f0') + [55, 125, 195].map(y => P(`M55 ${y + 22}H275`, '#94a3b8', 6)).join('') + R(65, 55, 45, 45, '#fff') + T(87, 82, 'Q1') + R(120, 55, 30, 45, '#fff') + T(135, 82, 'Q2') + R(180, 55, 80, 45, '#fff') + T(220, 82, 'fuente / FR') + R(70, 125, 60, 45, '#fff') + T(100, 152, 'K1') + R(145, 125, 60, 45, '#fff') + T(175, 152, 'K2') + R(70, 172, 60, 30, '#fff') + T(100, 192, 'F1') + [0,1,2,3,4,5,6,7,8].map(i => R(70 + i * 21, 215, 18, 32, i === 8 ? '#bbf7d0' : '#fff', 2)).join('') + T(165, 262, 'borneras y tierra') + T(165, 35, 'protecciones arriba')
};
window.FIGURAS = FIG;
const fig = k => `<div data-fig="${k}"></div>`;
const antes = window.DespuesModulo;
window.DespuesModulo = zona => {
  if (antes) antes(zona);
  zona.querySelectorAll('[data-fig]').forEach(d => { const k = d.dataset.fig, alto = (window.ALTOS || {})[k] || (k === 'tablero' ? 280 : 165); d.innerHTML = `<div class="lienzo"><svg viewBox="0 0 330 ${alto}" style="width:100%;max-width:420px;height:auto" font-family="system-ui,sans-serif" role="img" aria-label="Dibujo: ${k}">${FIG[k]()}</svg></div>`; });
};

const N = '7. Aparatos a fondo', N2 = '8. Cálculo y tablero';
const ficha = (k, que, bornesTxt, prueba) => `${fig(k)}<p>${que}</p><p><b>Bornes:</b> ${bornesTxt}</p><p><b>Cómo se prueba (sin energía):</b> ${prueba}</p>`;

mod('ap-proteccion', N, 'Protección: fusibles, portafusibles y falta de fase', 'Lo que corta cuando algo sale mal, además del breaker y el térmico.', [
['Fusible tipo botella y cartucho', ficha('fusible', 'Un hilo se funde y abre el circuito. Se cambia por otro <b>igual</b>: mismo tipo (gG para cables, aM para motores), corriente y tensión. Los hay de botella (tipo D) y de cuchilla grande (NH), que se sacan con su manija aislada.', 'no tiene polaridad.', 'con el fusible fuera, el multímetro en continuidad debe pitar. Si no pita, está fundido.')],
['Seccionador portafusibles', ficha('portafusible', 'Aloja los fusibles y permite abrir el circuito para trabajar. <b>No</b> todos se pueden abrir con carga: mira su categoría. Poner candado solo sirve si el aparato lo permite.', '1-3-5 entrada, 2-4-6 salida.', 'cerrado, continuidad entre 1-2, 3-4 y 5-6; abierto, ninguna.')],
['Borna con fusible', ficha('borna', 'Una bornera con un fusible pequeño. Protege circuitos de mando, pilotos o sensores y se abre para hacer pruebas.', 'entrada y salida, sin polaridad.', 'continuidad de lado a lado con la tapa cerrada.')],
['Relé de falta de fase', ficha('fases', 'Vigila las tres fases: tensión, y según el modelo secuencia y desbalance. Si algo falla, cambia su contacto y suelta el contactor.', 'L1, L2, L3 (vigilancia); 15 común, 16 NC, 18 NA. La numeración cambia según la marca.', 'este se prueba energizado y por personal calificado: con las tres fases, la luz de «bien» encendida y 15-18 cerrado.')],
['Probar un breaker', `<p>Sin energía y con los cables de salida sueltos: palanca abajo, no debe haber continuidad entre entrada y salida; palanca arriba, sí. Entre polos distintos nunca debe haber continuidad. Esto <b>no</b> prueba que dispare bien: eso lo garantiza el fabricante o un ensayo.</p>${rev('la capacidad de ruptura de fusibles y breakers frente al cortocircuito disponible, y la coordinación entre protecciones.')}`]
], [
'Un fusible aM está pensado para…|Motores: aguanta el arranque y solo cubre cortocircuito|Sobrecarga de motores|Iluminación|Tierra|Necesita relé térmico aparte.',
'Un fusible fundido se reemplaza por…|Uno igual en tipo, corriente y tensión|Uno más grande|Un alambre|Cualquiera|Nunca se puentea.',
'Con el seccionador abierto, entre entrada y salida…|No debe haber continuidad|Debe pitar|Hay 24 V|No importa|Está aislando.',
'El relé de falta de fase actúa sobre…|El mando del contactor|La corriente del motor directamente|La tierra|El neutro|Suelta la bobina.',
'La prueba de continuidad en un breaker…|No demuestra que dispare correctamente|Lo certifica|Mide el disparo|Se hace energizado|Solo comprueba que abre y cierra.'
]);

mod('ap-mando', N, 'Mando: botones, relés, temporizadores y fuentes', 'Los aparatos que dan las órdenes.', [
['Pulsadores, hongo y selector', ficha('pulsadores', 'El <b>pulsador</b> vuelve solo al soltar. El <b>hongo de emergencia</b> queda trabado. El <b>selector</b> se queda en la posición que lo dejes. Color habitual: verde marcha, rojo paro, rojo sobre amarillo emergencia.', '11-12 contacto NC; 13-14 contacto NA; en el segundo bloque 21-22 y 23-24.', 'continuidad en el NC sin tocar (pita) y oprimido (no pita). El NA al revés.')],
['Relé de interfaz', ficha('interfaz', 'Un relé pequeño que se enchufa en una base. Separa dos circuitos: por ejemplo, la salida de 24 V de un PLC mueve un contactor de 120 V.', 'A1-A2 bobina; 11 común, 12 NC, 14 NA.', 'continuidad 11-12 en reposo; con su palanca de prueba, 11-14. Revisa la tensión de la bobina impresa.')],
['Temporizador', ficha('temporizador', '<b>Al energizar:</b> cuenta y después cambia sus contactos. <b>Al desenergizar:</b> cambia de una vez y vuelve un rato después de quitar la tensión. La estrella-triángulo tiene temporizadores especiales con una pausa.', 'A1-A2 alimentación; 15 común, 16 NC, 18 NA.', 'sin energía, continuidad 15-16.')],
['Temporizador digital (horario)', ficha('digital', 'Un reloj con programación por hora y día. Se deja en <b>AUTO</b>; los modos manual encendido y apagado son para probar. Verifica que la hora esté bien después de un corte.', 'alimentación L-N y un contacto de salida; los números cambian según la marca.', 'en modo manual encendido, el contacto de salida debe cerrar.')],
['Transformador de mando', ficha('transformador', 'Baja la tensión para el circuito de control y lo separa de la fuerza. Se escoge por la suma de lo que consumen bobinas y pilotos, contando el pico al entrar los contactores. Lleva protección.', 'primario (entrada) y secundario (salida).', 'sin energía, cada devanado da continuidad entre sus puntas y no entre primario y secundario.')],
['Fuente de 24 V', ficha('fuente', 'Convierte la corriente alterna en 24 V continuos para PLC, sensores y pilotos. <b>Tiene polaridad.</b>', 'L y N de entrada; + y − de salida; tierra.', 'energizada: mide en la escala de tensión continua entre + y −.')],
['Pilotos y sirena', ficha('pilotos', 'Avisan el estado. La tensión del piloto debe ser la del mando.', 'X1-X2.', 'conectado a su tensión nominal debe encender.')],
['Para qué el color', `${rev('los colores de pulsadores y pilotos según la norma que aplique a la máquina o instalación (por ejemplo IEC 60204-1).')}`]
], [
'El hongo de emergencia se diferencia porque…|Queda trabado hasta que se libera|Vuelve solo|Es NA|No corta nada|Evita que se rearme sin querer.',
'En el relé de interfaz, 11 es…|El común|La bobina|La tierra|El NA|12 es NC y 14 NA.',
'Un temporizador «al desenergizar» sirve para…|Que algo siga un rato después de apagar|Contar antes de arrancar|Invertir|Proteger|Por ejemplo un ventilador que sigue enfriando.',
'La fuente de 24 V continuos…|Tiene polaridad|Se conecta al revés sin problema|No necesita tierra nunca|Es un contactor|+ y − no se intercambian.',
'Un transformador de mando se usa para…|Bajar y separar la tensión del control|Dar más potencia al motor|Cambiar la frecuencia|Eliminar el térmico|El control no necesita la tensión de fuerza.'
]);

mod('ap-campo', N, 'Campo: sensores e interruptores', 'Lo que está en la máquina y le avisa al mando qué está pasando.', [
['Final de carrera', ficha('final', 'La máquina lo empuja al llegar a un punto y cambia sus contactos. Para detener se usa el NC: si se rompe el cable, la máquina para.', '11-12 NC y 13-14 NA.', 'continuidad en el NC en reposo; al accionar la palanca se abre.')],
['Sensor inductivo', ficha('inductivo', 'Detecta metal sin tocarlo. El de tres hilos se alimenta con continua. Puede ser <b>PNP</b> (la salida entrega +) o <b>NPN</b> (la salida entrega −): no son intercambiables.', 'café +, azul −, negro salida (confirma en la hoja de datos).', 'energizado: su luz enciende al acercar metal dentro de la distancia.')],
['Flotador', ficha('flotador', 'Una boya con un contacto adentro. Según los cables que uses, sirve para llenar o para vaciar.', 'común, NA y NC; los colores dependen del fabricante.', 'con el multímetro, voltea la boya arriba y abajo y mira qué par cambia.')],
['Presostato', ficha('presostato', 'Cambia su contacto según la presión. Se ajustan la presión de corte y el diferencial (cuánto baja antes de volver a arrancar).', 'un contacto NC, o común, NA y NC.', 'sin presión, el contacto de arranque de un compresor debe estar cerrado.')],
['Termostato', ficha('termostato', 'Cambia su contacto según la temperatura. Algunos miden con un bulbo al final de un tubo delgado: no se corta ni se dobla en ángulo.', 'común, NA y NC.', 'mueve el ajuste por encima y por debajo de la temperatura ambiente y mira el cambio.')],
['Flujostato', ficha('flujostato', 'Una paleta dentro del tubo detecta que sí hay flujo. Tiene flecha: va en el sentido del agua.', 'común, NA y NC.', 'mueve la paleta con la tubería desmontada y sin presión.')],
['Cuidado', `${rev('en sitios húmedos o dentro de tanques, la tensión de mando permitida, el grado IP de los aparatos y sus prensaestopas.')}`]
], [
'Para detener una máquina al final del recorrido se usa el contacto…|NC|NA|De fuerza|Ninguno|Si se rompe el cable, se detiene.',
'Un sensor inductivo detecta…|Metal sin tocarlo|Temperatura|Presión|Nivel de cualquier líquido|Usa un campo magnético.',
'En un sensor PNP la salida entrega…|Positivo|Negativo|Alterna|Tierra|NPN entrega negativo.',
'El diferencial del presostato es…|Cuánto baja la presión antes de volver a arrancar|La fuga a tierra|El calibre|La tensión|Evita arranques seguidos.',
'La flecha del flujostato indica…|El sentido del flujo|La tensión|La fase|El par de apriete|Al revés no detecta.'
]);

mod('dimensionar', N2, 'Calcular un arranque paso a paso', 'De la placa del motor salen el cable, el breaker, el térmico y el contactor.', [
['El orden', `<ol><li>Lee la placa: tensión, fases, potencia, corriente y factor de servicio (FS).</li><li>Busca en la tabla de la NTC 2050 la <b>corriente de tabla</b> para esa potencia y tensión.</li><li><b>Cable:</b> aguanta mínimo 125 % de la corriente de tabla.</li><li><b>Breaker de tiempo inverso:</b> hasta 250 % de la de tabla (si no es un valor comercial, el siguiente). Es un máximo, no una meta.</li><li><b>Térmico:</b> se ajusta a la corriente <b>de placa</b>.</li><li><b>Contactor:</b> AC-3 igual o mayor que la corriente del motor.</li><li>Revisa la <b>caída de tensión</b> si el cable es largo.</li></ol>
<p>Cable de cobre con terminales a 60 °C (lo usual en equipos pequeños):</p>${tab(['Calibre AWG','Amperios'], [['14','15'],['12','20'],['10','30'],['8','40'],['6','55']])}`],
['Ejemplo 1: monofásico 1 HP, 120 V', `${tab(['Paso','Cuenta','Resultado'], [['Corriente de tabla','1 HP a 115 V','16 A'],['Cable','16 × 1,25 = 20 A','12 AWG'],['Breaker','16 × 2,5 = 40 A','máximo 40 A'],['Térmico','placa: 13 A','ajuste 13 A'],['Contactor','AC-3 ≥ 13 A','el de 18 A']])}`],
['Ejemplo 2: trifásico 5 HP, 208 V', `${tab(['Paso','Cuenta','Resultado'], [['Corriente de tabla','5 HP a 208 V','16,7 A'],['Cable','16,7 × 1,25 = 20,9 A','10 AWG'],['Breaker','16,7 × 2,5 = 41,8 A','máximo 45 A'],['Térmico','placa: 15,5 A','ajuste 15,5 A'],['Contactor','AC-3 ≥ 15,5 A','el de 18 A']])}<p>Con 12 AWG (20 A) no alcanza, porque se necesitan 20,9 A.</p>`],
['Ejemplo 3: trifásico 10 HP, 230 V, estrella-triángulo', `${tab(['Paso','Cuenta','Resultado'], [['Corriente de tabla','10 HP a 230 V','28 A'],['Cable de alimentación','28 × 1,25 = 35 A','8 AWG'],['Seis cables al motor','28 × 0,58 × 1,25 = 20,3 A','10 AWG'],['K1 y K3','28 × 0,58 = 16,2 A','AC-3 de 18 A o más'],['K2 (estrella)','28 × 0,33 = 9,2 A','AC-3 de 12 A o más'],['Térmico en el devanado','placa (ej. 27 A) × 0,58','ajuste 15,7 A']])}`],
['Caída de tensión', `<p>Trifásico: <b>caída = 1,73 × I × resistencia del cable × longitud</b>. Ejemplo: 5 HP a 208 V, 16,7 A, 10 AWG (cerca de 4,1 Ω por km) y 40 m: 1,73 × 16,7 × 4,1 × 0,04 = 4,7 V, que es el 2,3 %. Se procura no pasar de 3 % en el circuito del motor. En monofásico se usa 2 en vez de 1,73.</p>`],
['Antes de usar estos números', `${rev('las corrientes de las tablas 430-248 y 430-250, las capacidades de conductores, las correcciones por temperatura y agrupamiento, el ajuste de sobrecarga según FS (125 % o 115 %) y los topes de protección de la NTC 2050 vigente. Son ejemplos de estudio, no un diseño.')}<p>Practica con tus propios datos en la <a href="#calculadora">calculadora de motor</a>.</p>`]
], [
'El cable de un solo motor de servicio continuo aguanta mínimo…|125 % de la corriente de tabla|100 %|250 %|58 %|Margen para el trabajo continuo.',
'El térmico se ajusta con…|La corriente de placa|La de la tabla × 2,5|La del breaker|La de arranque|Protege ese motor.',
'Motor de 16,7 A de tabla: el cable debe aguantar al menos…|20,9 A|16,7 A|41,8 A|10 A|16,7 × 1,25.',
'En estrella-triángulo, cada uno de K1 y K3 lleva cerca del…|58 % de la corriente|100 %|200 %|10 %|Línea dividida por 1,73.',
'Un cable muy largo obliga a revisar…|La caída de tensión|El color del piloto|La marca del botón|El FS del breaker|Puede tocar subir el calibre.'
]);

mod('tablero', N2, 'El tablero: distribuir, marcar y entregar', 'Un tablero ordenado se arma más rápido y se repara sin adivinar.', [
['Cómo se distribuye', `${fig('tablero')}<p>Protecciones arriba, contactores en el medio, térmicos debajo de su contactor y borneras abajo. Los botones y pilotos van en la puerta y llegan por borneras. Deja espacio libre para calor y para crecer.</p>`],
['Qué lleva', `<ul><li>Gabinete con el grado IP adecuado al sitio.</li><li>Riel, canaleta y borneras.</li><li>Barra de tierra, y puerta aterrizada con trenza o cable.</li><li>Prensaestopas en las entradas.</li><li>Punteras en los cables flexibles y marcación en ambos extremos.</li><li>Diagrama dentro del tablero y rótulo de advertencia.</li></ul>`],
['Lista antes de entregar', `<ol><li>Aprietes revisados.</li><li>Continuidad de la tierra hasta puerta y motor.</li><li>Sin cortos entre fases, fase-neutro y fase-tierra.</li><li>Aislamiento medido.</li><li>Mando probado sin fuerza: cada botón, sello, enclavamiento y disparo.</li><li>Fuerza probada: giro, corriente en cada fase y ajuste del térmico.</li><li>Diagrama actualizado con lo que se cambió.</li></ol>${rev('requisitos del RETIE para tableros (certificación de producto, rotulado, grado IP, barrajes y accesibilidad).')}`]
], [
'En el riel, lo usual es poner arriba…|Las protecciones|Las borneras|Los térmicos|La tierra únicamente|La alimentación entra por arriba.',
'La puerta metálica del tablero…|Se conecta a tierra|No necesita tierra|Va al neutro|Se pinta solamente|Puede quedar con tensión por una falla.',
'La marcación en ambos extremos del cable sirve para…|Saber de dónde a dónde va al reparar|Que se vea bonito solamente|Subir su capacidad|Evitar el térmico|Ahorra tiempo y errores.',
'La primera prueba con energía es…|Solo el mando, con la fuerza abajo|Todo a la vez|La fuerza sin mando|El motor forzado|Así un error no llega al motor.',
'El diagrama dentro del tablero…|Debe estar actualizado|Es opcional siempre|Se guarda en la casa|Solo sirve el primer día|El próximo técnico depende de él.'
]);
})();
