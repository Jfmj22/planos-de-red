/* Ampliación: puntas del motor, presupuesto y temas que faltaban en varios módulos. Textos y dibujos propios. */
(() => {
const T = (x, y, t, e) => `<text x="${x}" y="${y}" font-size="11" text-anchor="middle" fill="#0f172a" ${e || ''}>${t}</text>`;
const R = (x, y, w, h, f, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r == null ? 6 : r}" fill="${f || '#f1f5f9'}" stroke="#334155" stroke-width="1.8"/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f || '#fff'}" stroke="#334155" stroke-width="1.8"/>`;
const P = (d, col, w) => `<path d="${d}" fill="none" stroke="${col || '#334155'}" stroke-width="${w || 2}"/>`;
const FIG = window.FIGURAS, ALTOS = window.ALTOS = window.ALTOS || {};
const fig = k => `<div data-fig="${k}"></div>`;

/* Caja de bornes: cada columna es lo que va a una línea; abajo, las puntas que se unen entre sí (sin red). */
const COL = ['#92400e', '#111827', '#dc2626'];
const caja = (k, lineas, uniones) => {
  const n = Math.max(...lineas.map(l => l.length)), base = 40 + n * 30, filas = [];
  let x = 0, fila = [];
  uniones.forEach(u => { const w = u.length * 30 + 8; if (x + w > 320 && fila.length) { filas.push(fila); fila = []; x = 0; } fila.push(u); x += w + 14; });
  if (fila.length) filas.push(fila);
  ALTOS[k] = base + (filas.length ? 22 + filas.length * 38 : 6);
  const punta = (x, y, t) => C(x, y, 12) + T(x, y + 4, t, 'font-weight="700"');
  FIG[k] = () => {
    let s = lineas.map((l, i) => { const x = 75 + i * 90; return T(x, 14, 'L' + (i + 1), 'font-weight="700"') + P(`M${x} 20V${44 + (l.length - 1) * 30}`, COL[i], 4) + l.map((t, j) => punta(x, 44 + j * 30, t)).join(''); }).join('');
    if (filas.length) s += T(165, base + 14, 'Unidas entre sí, sin cable de red (y aisladas):');
    filas.forEach((f, i) => {
      const ancho = f.reduce((a, u) => a + u.length * 30 + 8, 0) + (f.length - 1) * 14;
      let x = (330 - ancho) / 2; const y = base + 40 + i * 38;
      f.forEach(u => { s += R(x, y - 16, u.length * 30 + 8, 32, '#fde68a', 16) + u.map((t, j) => punta(x + 19 + j * 30, y, t)).join(''); x += u.length * 30 + 22; });
    });
    return s;
  };
  return fig(k);
};
const pares = [[4, 7], [5, 8], [6, 9]];

Object.assign(FIG, {
  devanados: () => P('M20 30H300', '#92400e', 3) + P('M20 135H300', '#2563eb', 3) + T(12, 34, 'L') + T(12, 139, 'N')
    + P('M90 30V55', '#334155') + P('M90 55' + 'q-18 10 0 20'.repeat(3), '#b45309', 3) + P('M90 115V135') + T(48, 90, 'principal')
    + P('M220 30V40l14 14M220 58V66') + T(272, 48, 'centrífugo') + P('M206 66H234M206 74H234', '#334155', 3) + P('M220 74V82') + T(272, 74, 'condensador')
    + P('M220 82' + 'q18 8 0 16'.repeat(2), '#2563eb', 3) + P('M220 114V135') + T(272, 106, 'auxiliar') + T(165, 157, 'los dos devanados van en paralelo a la red'),
  hilos: () => {
    const sensor = (y, rotulo, hilos) => R(14, y, 62, 46, '#dbeafe') + T(45, y + 27, rotulo, 'font-weight="700"') + hilos;
    return sensor(12, '2 hilos', P('M76 24H300', '#92400e', 3) + P('M76 46H190M230 46H300', '#2563eb', 3) + R(190, 36, 40, 20, '#fde68a', 3) + T(210, 50, 'carga') + T(315, 28, '+') + T(315, 50, '−'))
      + sensor(76, '3 hilos', P('M76 84H300', '#92400e', 3) + P('M76 99H190', '#111827', 3) + P('M76 114H300', '#2563eb', 3) + P('M230 99H265V114', '#111827', 3) + R(190, 89, 40, 20, '#fde68a', 3) + T(210, 103, 'carga') + T(130, 96, 'PNP'))
      + sensor(140, '4 hilos', P('M76 148H300', '#92400e', 3) + P('M76 158H250', '#111827', 3) + P('M76 169H250', '#64748b', 3) + P('M76 180H300', '#2563eb', 3) + T(272, 162, 'NA') + T(272, 174, 'NC'));
  },
  puerta: () => R(70, 10, 190, 200, '#e2e8f0') + R(80, 20, 170, 180, '#f8fafc', 4) + [[115, '#16a34a', 'marcha'], [215, '#dc2626', 'falla']].map(([x, c, t]) => C(x, 55, 17, '#cbd5e1') + C(x, 55, 11, c) + T(x, 87, t)).join('')
    + C(115, 122, 17, '#cbd5e1') + C(115, 122, 11, '#16a34a') + T(115, 154, 'arrancar') + C(215, 122, 17, '#cbd5e1') + C(215, 122, 11, '#dc2626') + T(215, 154, 'parar') + C(165, 172, 22, '#fde68a') + C(165, 172, 15, '#dc2626') + T(215, 195, 'emergencia')
});
ALTOS.hilos = 195; ALTOS.puerta = 220;

const de = id => window.MODULOS.find(m => m.id === id);
const mas = (id, ...l) => de(id).lecciones.push(...l);
/* crea un módulo y lo deja justo después de otro */
const despues = (id, ...args) => { window.mod(...args); const m = window.MODULOS.pop(); window.MODULOS.splice(window.MODULOS.indexOf(de(id)) + 1, 0, m); };

despues('monofasico', 'puntas', '3. Motores', 'Puntas del motor: 4, 6, 9 y 12', 'Los números de las puntas dicen cómo unirlas para cada tensión.', [
['Antes de unir nada', `<p>Un motor puede traer 3, 4, 6, 9 o 12 puntas. Cada número es un extremo de una bobina. Unirlas distinto cambia la <b>tensión</b> para la que queda preparado.</p><ul><li>Manda el <b>diagrama de la placa</b> o de la tapa de la caja de bornes.</li><li>Trabaja sin energía y marca cada punta antes de soltarla.</li><li>Cada unión se aprieta y se aísla; no puede tocar la carcasa.</li><li>En los dibujos, cada columna es lo que va a una línea; lo que está en amarillo se une entre sí y no va a la red.</li></ul><p>La numeración de abajo es la tipo NEMA (T1, T2…). Los motores tipo IEC usan U, V, W.</p>${rev('los diagramas de conexión de este módulo contra la placa del motor real; hay fabricantes con numeración o devanados distintos.')}`],
['Monofásico de 4 puntas (dos tensiones)', `<p>Dos bobinas principales: T1-T2 y T3-T4.</p><p><b>Tensión baja (110-120 V):</b> las dos en paralelo.</p>${caja('m4baja', [[1, 3], [2, 4]], [])}<p><b>Tensión alta (220-240 V):</b> las dos en serie.</p>${caja('m4alta', [[1], [4]], [[2, 3]])}<p>Aquí L1 y L2 son los dos conductores de alimentación (en 120 V, fase y neutro).</p>`],
['Monofásico de 6 puntas (se puede invertir)', `<p>Además de T1 a T4, trae el devanado auxiliar <b>T5 y T8</b> (con su condensador y centrífugo ya conectados por dentro).</p><p><b>110-120 V:</b></p>${caja('m6baja', [[1, 3, 5], [2, 4, 8]], [])}<p><b>220-240 V:</b></p>${caja('m6alta', [[1], [4, 8]], [[2, 3, 5]])}<p><b>Para girar al revés:</b> se cambian de puesto T5 y T8. Nada más.</p>`],
['Trifásico de 6 puntas', `<p><b>Tensión baja, en triángulo:</b></p>${caja('t6d', [[1, 6], [2, 4], [3, 5]], [])}<p><b>Tensión alta, en estrella:</b></p>${caja('t6y', [[1], [2], [3]], [[4, 5, 6]])}<p>Es el que sirve para estrella-triángulo, si su tensión de triángulo es la de la red.</p>`],
['Trifásico de 9 puntas', `<p>Viene armado por dentro en estrella (YY) o en triángulo (ΔΔ): <b>lo dice la placa</b>, y los dibujos de tensión baja son distintos.</p><p><b>Estrella, tensión baja (YY, ej. 220 V):</b></p>${caja('t9yb', [[1, 7], [2, 8], [3, 9]], [[4, 5, 6]])}<p><b>Triángulo, tensión baja (ΔΔ, ej. 220 V):</b></p>${caja('t9db', [[1, 6, 7], [2, 4, 8], [3, 5, 9]], [])}<p><b>Tensión alta (ej. 440 V), para los dos tipos:</b></p>${caja('t9a', [[1], [2], [3]], pares)}`],
['Trifásico de 12 puntas', `<p>Permite cuatro conexiones. La relación de tensiones del ejemplo es 220 / 380 / 440 / 760 V.</p><p><b>ΔΔ · 220 V:</b></p>${caja('t12dd', [[1, 6, 7, 12], [2, 4, 8, 10], [3, 5, 9, 11]], [])}<p><b>YY · 380 V:</b></p>${caja('t12yy', [[1, 7], [2, 8], [3, 9]], [[4, 5, 6], [10, 11, 12]])}<p><b>Δ · 440 V:</b></p>${caja('t12d', [[1, 12], [2, 10], [3, 11]], pares)}<p><b>Y · 760 V:</b></p>${caja('t12y', [[1], [2], [3]], [...pares, [10, 11, 12]])}`],
['Comprobar antes de energizar', `<ol><li>Con las puntas sueltas, cada bobina da continuidad solo entre sus dos extremos.</li><li>Ninguna punta da continuidad con la carcasa; el aislamiento se mide con megóhmetro.</li><li>Conectado, las tres resistencias entre líneas deben ser muy parecidas (trifásico).</li><li>Al probar, mide la corriente en cada línea y compárala con la placa. Si es alta o muy desigual, apaga.</li></ol>`]
], [
'Un motor de doble tensión, para la tensión alta, queda con las bobinas…|En serie|En paralelo|Abiertas|A tierra|En serie cada bobina recibe la mitad.',
'En un monofásico de 6 puntas, para invertir el giro se cambian…|T5 y T8|T1 y T2|La fase y el neutro|T2 y T3|Son las puntas del auxiliar.',
'Trifásico de 9 puntas en tensión alta: ¿qué se une?|4-7, 5-8 y 6-9|1-7, 2-8 y 3-9|Todo junto|4-5-6 únicamente|Las bobinas quedan en serie.',
'6 puntas en tensión baja (triángulo): con L1 van…|T1 y T6|T1 y T4|T4 y T5|T1 y T2|L1: 1-6, L2: 2-4, L3: 3-5.',
'¿Qué manda si el diagrama de la placa difiere del libro?|La placa|El libro|La costumbre|El color del cable|Es del motor que tienes al frente.'
]);

mas('base',
['Dónde se usa todo esto', `<p>Banda transportadora, bombeo de agua, ventiladores y extractores, unidad hidráulica, compresor. En todos el camino es el mismo: <b>red → protecciones → mando que decide → contactor que actúa → motor y carga</b>.</p>`],
['Resistencia de un cable', `<p>La resistencia sube con la <b>longitud</b>, baja con la <b>sección</b> (cable más grueso) y depende del material: el cobre conduce mejor que el aluminio. En los metales, además, <b>sube con el calor</b>. Por eso un cable largo y delgado pierde tensión y se calienta.</p>`],
['Circuitos mixtos: practica', `<p>Un circuito mixto junta serie y paralelo. Léelo por partes: primero resuelve el paralelo y luego mira qué queda en serie.</p>${tab(['Circuito','El piloto prende cuando…'], [['(A o B) y C','C está accionado y además A o B'],['A y B, con C en paralelo','A y B juntos, o C solo'],['A (NC) en serie con B (NA)','oprimes B sin tocar A'],['(B o sello) y A (NC)','oprimes B; se apaga con A']])}<p><b>Tensión:</b> la fuente y el aparato deben coincidir. Un piloto de 24 V en 120 V se quema; uno de 120 V en 24 V no prende. Dos cargas iguales en serie se reparten la tensión; en paralelo cada una recibe toda.</p>`]);

mas('trifasico', ['Partes del motor', `${tab(['Parte','Para qué'], [['Estator y bobinas','Crean el campo que gira'],['Rotor de jaula','Gira arrastrado por el campo'],['Eje y rodamientos','Entregan el movimiento y lo dejan rodar'],['Tapas y carcasa','Sostienen y disipan calor'],['Ventilador y capota','Enfrían; no los tapes'],['Caja de bornes','Ahí llegan las puntas'],['Placa','Los datos para conectar y proteger']])}`]);

mas('monofasico', ['Dibujo de los devanados', `${fig('devanados')}<p>Con centrífugo y condensador de arranque: ambos salen del circuito cuando el motor toma velocidad. En el de condensador permanente no hay centrífugo. En fase partida no hay condensador.</p>`]);

mas('protecciones', ['Leer un breaker', `<p><b>Polos:</b> 1P corta un conductor, 2P dos y 3P tres a la vez (lo de un circuito trifásico).</p>${tab(['Marcado','Qué dice'], [['C16','Curva C, 16 A'],['230/400 V~','Tensión máxima de uso'],['6000 o 10 kA','Cortocircuito máximo que sabe cortar'],['Símbolos','Que tiene disparo térmico y magnético']])}<p>Corrientes comerciales usuales: en la serie IEC 6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100 y 125 A; en la serie americana 15, 20, 30, 40, 50, 60, 70, 80, 90, 100 A.</p><p>Por dentro tiene: lámina que se dobla con calor (sobrecarga), bobina magnética (cortocircuito), contactos y una cámara que apaga el arco.</p>`]);

mas('ap-proteccion',
['Fusibles NH y Diazed por dentro', `${tab(['Fusible','Partes y detalle'], [['Diazed (tipo D, de botella)','Base, anillo de ajuste (impide poner uno de más amperios), cartucho y tapa roscada. Tiene un testigo de color.'],['NH (de cuchilla)','Base y cartucho en tamaños 00, 0, 1, 2, 3 y 4. Alta capacidad de ruptura. Se saca con la manija aislada y con la cara protegida.'],['Borna fusible','Cartucho de vidrio o cerámica; muchas traen un LED que avisa que se fundió.']])}<p><b>gG</b> protege cables y uso general; <b>aM</b> acompaña motores y necesita térmico.</p>`],
['Probar guardamotor, térmico y seccionador', `<ul><li><b>Guardamotor:</b> sin energía, en OFF no hay continuidad entre entrada y salida; en ON sí; entre polos, nunca.</li><li><b>Térmico:</b> 95-96 cerrado y 97-98 abierto; con el botón de prueba se invierten. Luego se rearma.</li><li><b>Seccionador:</b> manija en 0 abre todos los polos; en 1 los cierra. Verifica también que la manija de la puerta sí lo mueva.</li></ul>`]);

mas('ap-mando',
['Contactor auxiliar y bloques', `<p>El <b>contactor auxiliar</b> (KA) no mueve motores: solo trae contactos pequeños para hacer la lógica. Sus bornes van de a dos cifras: la primera es la posición y la segunda el tipo (1-2 NC, 3-4 NA): 13-14, 21-22, 31-32, 43-44.</p><p>Al contactor se le montan <b>bloques</b> cuando faltan contactos: frontales o laterales (NA, NC) y <b>temporizados neumáticos</b>, que cambian un rato después de cerrar o de abrir el contactor.</p><p><b>Bobinas comunes:</b> 24 V (continua o alterna), 110-120, 220-240 y 440 V. Se prueba sin energía: A1-A2 marca resistencia; los contactos cambian al oprimir el indicador del frente.</p>`],
['Transformador con puentes', `<p>Muchos traen varias tensiones de entrada y salida y se escogen con puentes o con el borne correcto (por ejemplo entrada 220 o 440 V, salida 120 V). Se conecta <b>solo</b> como diga su placa: un puente equivocado lo quema o entrega el doble. Se protege en la entrada y en la salida.</p>`]);

mas('ap-campo',
['Sensores de 2, 3 y 4 hilos', `${fig('hilos')}<ul><li><b>2 hilos:</b> va en serie con la carga. Hay de continua y de alterna. Deja pasar una corriente pequeña aun apagado: a veces no suelta un relé muy sensible.</li><li><b>3 hilos:</b> dos alimentan y uno es la salida. PNP: la carga va entre la salida y el −. NPN: entre el + y la salida.</li><li><b>4 hilos:</b> dos alimentan y dos salidas, una NA y otra NC.</li></ul><p>Casi ningún sensor aguanta el consumo de un contactor: la salida mueve un <b>relé de interfaz</b>. Sin carga, puede dañarse al energizarlo.</p>`],
['Más sobre finales de carrera y flotadores', `<p>Los finales de carrera se diferencian por la cabeza: émbolo, rodillo, palanca regulable o varilla. Escoge la que la pieza pueda empujar sin golpearla de frente.</p><p>Flotador de <b>cable</b> (pera): sencillo, para tanques de casa. De <b>varilla</b>: más firme, para industria. Los interruptores de flujo se ensucian: hay que limpiarlos.</p>`]);

mas('tablero',
['Herramientas', `${tab(['Para','Herramienta'], [['Medir','Multímetro, pinza amperimétrica, megóhmetro, metro'],['Cortar y pelar','Cortafrío, pelacables'],['Terminales','Ponchadora de punteras y de terminales'],['Apretar','Destornilladores aislados, llave de torque'],['Perforar','Taladro, brocas, sierra de copa, avellanador'],['Cortar riel y canaleta','Segueta o pulidora, con gafas y guantes']])}`],
['Materiales de montaje', `${tab(['Pieza','Para qué'], [['Gabinete con placa de montaje','Aloja y protege; plástico o metálico'],['Riel DIN','Se engancha cada aparato'],['Canaleta','Lleva y esconde los cables'],['Borneras y topes','Entran y salen los cables; el tope evita que se corran'],['Barra de tierra','Punto común de protección'],['Prensaestopas','Sellan y sujetan el cable que entra'],['Marquillas y punteras','Identifican y terminan cada cable']])}`],
['Montar botones y pilotos en la puerta', `${fig('puerta')}<ol><li>Marca los centros dejando espacio para rótulo y dedos.</li><li>Guía con broca pequeña y abre con sierra de copa o sacabocado del diámetro del aparato (el más usado es 22 mm).</li><li>Quita rebabas, pinta el borde y aspira la viruta: <b>una sola viruta puede hacer un corto</b>.</li><li>Monta, pon el rótulo y cablea por borneras, con el mazo protegido en la bisagra.</li></ol>`]);

mas('dimensionar',
['Corregir el cable por calor y agrupamiento', `<p>La tabla de amperios vale a 30 °C y con hasta 3 conductores con corriente en el tubo. Si cambia, se multiplica por factores:</p>${tab(['Condición','Factor (cable de 90 °C)'], [['31-35 °C','0,96'],['36-40 °C','0,91'],['4 a 6 conductores','0,80'],['7 a 9 conductores','0,70']])}<p><b>Ejemplo:</b> 5 HP a 208 V necesita 20,9 A. Cable THHN 10 AWG: 40 A × 0,96 × 0,80 = 30,7 A; con terminales de 60 °C el límite es 30 A. Alcanza. El 12 AWG daría 23 A, pero en terminales de 60 °C solo se pueden usar 20 A: no alcanza.</p>${rev('los factores de corrección y la columna de temperatura según la NTC 2050 vigente.')}`],
['Escoger un guardamotor', `<ol><li>Toma la corriente de <b>placa</b> (ejemplo: 14 A).</li><li>Escoge uno cuyo rango la incluya (ejemplo: 13-18 A).</li><li>Ajusta la perilla a la corriente de placa.</li><li>Revisa su capacidad de ruptura y que el fabricante lo coordine con el contactor.</li></ol><p>Vas a ver materiales que multiplican por 1,25 o por el factor de servicio: eso habla del <b>tope de disparo</b> permitido. Los relés y guardamotores IEC ya disparan un poco por encima de lo marcado, así que se ajustan a la placa.</p><p>En el contactor, algunos dejan además un margen del 15 %; es una buena práctica de durabilidad, no reemplaza leer la tabla AC-3 del fabricante.</p>`]);

despues('tablero', 'presupuesto', '8. Cálculo y tablero', 'Cuánto cobrar por un tablero', 'Se suman materiales, tiempo, gastos y ganancia, y se entrega por escrito.', [
['Las cinco partidas', `<ol><li><b>Materiales:</b> lista completa con precios cotizados, incluidos cables, punteras y marquillas.</li><li><b>Mano de obra:</b> horas de diseño, armado, instalación y pruebas, por el valor de tu hora.</li><li><b>Gastos:</b> transporte, herramienta, consumibles, seguridad social.</li><li><b>Imprevistos:</b> un porcentaje para lo que no se ve.</li><li><b>Ganancia:</b> sobre la suma de lo anterior.</li></ol>`],
['Un ejemplo (cifras inventadas)', `${tab(['Partida','Cuenta','Valor'], [['Materiales','arranque directo','$ 850.000'],['Mano de obra','14 horas × $ 25.000','$ 350.000'],['Gastos','transporte y consumibles','$ 100.000'],['Imprevistos','5 % de 1.300.000','$ 65.000'],['Subtotal','','$ 1.365.000'],['Ganancia','25 %','$ 341.250'],['<b>Total</b>','antes de impuestos','<b>$ 1.706.250</b>']])}<p>Los precios son solo para mostrar la cuenta. Usa los de tu ciudad y revisa si te corresponde cobrar IVA u otros descuentos.</p>`],
['Qué escribir en la cotización', `<ul><li>Qué incluye y qué <b>no</b> (obra civil, cable hasta el motor, permisos, certificación).</li><li>Marcas o referencias principales.</li><li>Plazo, forma de pago y anticipo.</li><li>Garantía y cuánto dura la oferta.</li></ul><p>Si el trabajo exige certificación RETIE o firma de un profesional, ese costo va aparte y por escrito.</p>`],
['Cambiar un solo componente', `<p>En una reparación cobra: la visita, el diagnóstico, el repuesto, el tiempo de cambio y la prueba. Antes de cambiar, encuentra la <b>causa</b>: un contactor quemado puede volver a quemarse.</p>`]
], [
'La ganancia se calcula sobre…|La suma de materiales, obra, gastos e imprevistos|Solo los materiales que sobran|El precio de la competencia únicamente|Nada|Así cubre todo el trabajo.',
'14 horas a $ 25.000 son…|$ 350.000|$ 250.000|$ 39.000|$ 3.500.000|Horas por valor de la hora.',
'En la cotización conviene escribir…|Lo que incluye y lo que no|Solo el total|Nada de plazos|La clave del cliente|Evita reclamos.',
'Antes de cambiar un contactor quemado…|Se busca la causa|Se pone uno más grande sin mirar|Se puentea|Se cobra doble|Si no, se vuelve a quemar.',
'Los imprevistos sirven para…|Cubrir lo que no se alcanza a ver al cotizar|Subir el precio a escondidas|Pagar el RETIE|No sirven|Toda obra trae sorpresas.'
]);
})();
