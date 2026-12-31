/* Comandos eléctricos, parte 1: antes de tocar y componentes. Textos y dibujos propios.
   Ayudas: dib(nombre) dibujo, rev(texto) marca para electricista, sim(tipo) botón al simulador. */
window.MODULOS = []; window.SIMPLE = {};
window.dib = d => `<div class="dib" data-dib="${d}"></div>`;
window.rev = t => `<div class="revisar"><b>⚡ Por revisar por un electricista:</b> ${t}</div>`;
window.sim = t => `<p><a class="btn" href="#sim-${t}">⚡ Practicar en el simulador</a></p>`;
window.tab = (cab, filas) => `<div class="ancho"><table><thead><tr>${cab.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/* cada pregunta: 'pregunta|correcta|mala|mala|mala|por qué' */
window.mod = (id, nivel, t, simple, lecciones, preguntas) => {
  window.SIMPLE[id] = simple;
  window.MODULOS.push({ id, nivel, t, lecciones, quiz:preguntas.map(p => p.split('|')) });
};
const N1 = '1. Antes de tocar', N2 = '2. Componentes';

mod('seguridad', N1, 'Seguridad: primero tú', 'La electricidad no avisa: antes de tocar se corta, se bloquea y se comprueba.', [
['Por qué es peligrosa', `<p>No se ve ni huele, y el cuerpo conduce. Lo que hace daño es la <b>corriente que te atraviesa</b>: desde pocos miliamperios ya duele o impide soltar, y con decenas de miliamperios puede parar el corazón. Para que circule esa corriente bastan las tensiones de una casa.</p>
<p>Los tres riesgos en un tablero:</p><ul><li><b>Choque eléctrico:</b> tocas una parte con tensión.</li><li><b>Arco eléctrico:</b> un cortocircuito (por ejemplo, un destornillador entre dos fases) produce una llamarada que quema aunque no te pase corriente.</li><li><b>Movimiento inesperado:</b> la máquina arranca sola mientras tienes la mano dentro.</li></ul>`],
['Las cinco reglas de oro', `<p>Se aplican en este orden, siempre:</p><ol><li><b>Cortar</b> la energía de forma visible (breaker o seccionador).</li><li><b>Bloquear y marcar:</b> candado y tarjeta para que nadie la vuelva a subir.</li><li><b>Verificar que no hay tensión.</b> Prueba el instrumento en un punto que sabes que tiene tensión, mide donde vas a trabajar (entre fases y contra tierra) y vuelve a probar el instrumento.</li><li><b>Poner a tierra y en cortocircuito</b> cuando aplique, para que no aparezca tensión por error o por cargas guardadas.</li><li><b>Señalizar y delimitar</b> la zona.</li></ol>
<p>Ejemplo: vas a cambiar un contactor. No basta oprimir el paro: el paro solo corta el mando y los cables de fuerza siguen vivos.</p>`],
['Las normas en Colombia', `<p><b>RETIE</b> es el Reglamento Técnico de Instalaciones Eléctricas del Ministerio de Minas y Energía: es obligatorio. La versión vigente sale de la Resolución 40117 de 2024, con cambios posteriores. <b>NTC 2050</b> es el Código Eléctrico Colombiano: dice cómo dimensionar e instalar; los motores están en la sección 430.</p>
<p>Este curso es para <b>aprender</b>. Trabajar en instalaciones reales exige persona competente y habilitada (por ejemplo, técnico o tecnólogo con matrícula).</p>
${rev('confirma la versión vigente del RETIE (se ha modificado en 2025 y 2026) y quién puede intervenir cada tipo de instalación.')}`]
], [
'¿Cuál es el primer paso antes de trabajar en un tablero?|Cortar la energía|Medir con el multímetro|Poner a tierra|Señalizar|Primero se corta; después se bloquea, se verifica, se aterriza y se señaliza.',
'¿Oprimir el botón de paro deja el tablero sin tensión?|No, solo detiene el mando|Sí, siempre|Sí, si es de hongo|Solo en monofásico|La fuerza sigue energizada: hay que cortar y verificar.',
'¿Para qué sirve el candado de bloqueo?|Para que nadie vuelva a energizar|Para proteger contra cortocircuito|Para que el tablero no vibre|Para medir|Bloquear y marcar evita que otra persona suba el breaker.',
'Antes y después de verificar ausencia de tensión se debe…|Probar el instrumento en un punto con tensión|Tocar con el dedo|Apagar el instrumento|Cambiar la escala a ohmios|Así sabes que un «cero» no es un instrumento dañado.',
'¿Qué norma dimensiona conductores y protecciones de motores en Colombia?|NTC 2050, sección 430|NTC 5613|ISO 9001|RETILAP|RETILAP es de iluminación.',
'Un arco eléctrico puede…|Quemarte aunque no pase corriente por ti|Solo disparar el breaker sin riesgo|Ocurrir solo en alta tensión|Evitarse con guantes de tela|El arco libera mucho calor también en baja tensión.'
]);

mod('base', N1, 'Lo básico de electricidad', 'Voltaje empuja, corriente circula, resistencia se opone; y los contactos se unen en serie o en paralelo.', [
['Las tres magnitudes', `<p>Piensa en agua por una manguera:</p>${tab(['Magnitud','Qué es','Como el agua','Unidad'], [['Voltaje (V)','La fuerza que empuja','La presión','voltio'],['Corriente (I)','Lo que circula','El caudal','amperio (A)'],['Resistencia (R)','Lo que estorba','Manguera angosta','ohmio (Ω)']])}
<p><b>Ley de Ohm:</b> I = V / R. Ejemplo: 220 V sobre 44 Ω dan 220 / 44 = <b>5 A</b>.</p>
<p><b>Potencia</b> (vatios, W) es la rapidez con que se gasta energía. En una resistencia: P = V × I. Con 220 V y 5 A son 1100 W.</p>`],
['Alterna, monofásica y trifásica', `<p>La <b>corriente continua</b> (CC) va siempre en el mismo sentido: baterías. La <b>alterna</b> (CA) cambia de sentido muchas veces por segundo; en Colombia, 60 veces por segundo en ciclo completo: <b>60 Hz</b>.</p>
<ul><li><b>Fase (L):</b> el cable con tensión. <b>Neutro (N):</b> el retorno. <b>Tierra:</b> protección; en condiciones normales no lleva corriente.</li><li><b>Monofásico:</b> fase y neutro (unos 120 V). <b>Bifásico:</b> dos fases (unos 208 o 240 V, según la red).</li><li><b>Trifásico:</b> tres fases desfasadas entre sí (L1, L2, L3). Es lo normal para motores de industria porque arrancan solos y giran suave.</li></ul>
<p>Las tensiones exactas dependen de la red del lugar: se miden, no se suponen.</p>
${rev('los colores de fases, neutro y tierra dependen del nivel de tensión; se toman de la tabla de colores del RETIE vigente. No asumas el color: mide.')}`],
['Serie y paralelo: la base de todo el curso', `${dib('serie')}<p><b>Serie</b> (uno detrás de otro): hay un solo camino. El bombillo prende solo si A <b>y</b> B están cerrados. <b>Paralelo</b> (lado a lado): hay dos caminos. Prende si A <b>o</b> B está cerrado.</p>
<p>Todo circuito de mando es una combinación de estas dos ideas: los <b>paros van en serie</b> (cualquiera detiene) y las <b>marchas en paralelo</b> (cualquiera arranca).</p>`]
], [
'Con 120 V y una resistencia de 60 Ω circulan…|2 A|0,5 A|180 A|60 A|I = V / R = 120 / 60.',
'En Colombia la frecuencia de la red es…|60 Hz|50 Hz|120 Hz|0 Hz|Por eso las placas de motor deben servir a 60 Hz.',
'Dos contactos NA en serie con una bobina: ¿cuándo se energiza?|Solo si se cierran los dos|Si se cierra cualquiera|Siempre|Nunca|En serie hay un solo camino.',
'Para poder arrancar desde dos sitios, los botones de marcha van…|En paralelo|En serie|En el circuito de fuerza|Después de la bobina|Basta con cerrar uno.',
'El cable de tierra, en funcionamiento normal…|No lleva corriente|Lleva la misma corriente que la fase|Reemplaza al neutro|Sirve de tercera fase|Solo actúa cuando hay una falla.',
'Un motor trifásico se alimenta con…|Tres fases|Fase y neutro|Dos neutros|Corriente continua|L1, L2 y L3.'
]);

mod('multimetro', N1, 'Medir con el multímetro', 'Voltaje se mide con energía; continuidad y resistencia, sin energía.', [
['Las medidas que vas a usar', `${tab(['Medida','Cómo se conecta','¿Con energía?','Para qué'], [['Voltaje CA (V~)','En paralelo, puntas en dos puntos','Sí (personal calificado)','Saber si llega tensión'],['Continuidad (pito)','En los dos extremos','<b>No, nunca</b>','Saber si un contacto o cable está cerrado'],['Resistencia (Ω)','En los dos extremos','<b>No, nunca</b>','Bobinas y devanados'],['Capacidad (µF)','En el condensador suelto y descargado','<b>No</b>','Condensadores de motores'],['Corriente (pinza)','La pinza abraza <b>un solo</b> cable','Sí','Consumo del motor']])}
<p>Usa instrumento y puntas con categoría adecuada para tableros (CAT III o superior) y en buen estado.</p>`],
['Probar componentes', `<p>Con todo sin energía y el componente desconectado:</p><ul><li><b>Contacto NC:</b> pita en reposo y deja de pitar al accionarlo. <b>NA:</b> al revés.</li><li><b>Bobina:</b> marca cierta resistencia. «Abierto» = dañada; cero = en corto.</li><li><b>Breaker y fusible:</b> continuidad de entrada a salida en cada polo, y nunca entre polos.</li><li><b>Motor trifásico:</b> las tres mediciones de devanados deben parecerse mucho. Entre devanado y carcasa no debe haber continuidad; el aislamiento se confirma con un <b>megóhmetro</b>.</li></ul>`],
['Buscar dónde se corta la tensión', `<p>Para hallar una falla con energía se mide desde un punto de referencia (el neutro) y se avanza contacto por contacto: <b>donde hay tensión a la entrada y no a la salida, ahí está abierto el camino.</b> Si el contacto debía estar cerrado, ese es el dañado. Lo practicarás en los <a href="#retos">retos de fallas</a>, sin riesgo.</p>`]
], [
'La continuidad se mide…|Con el circuito sin energía|Con el circuito energizado|Solo en alta tensión|Con el motor girando|Con tensión se daña el instrumento y hay riesgo.',
'Un contacto NC en reposo…|Pita|No pita|Marca 220 V siempre|Marca capacidad|Está cerrado en reposo.',
'La pinza amperimétrica debe abrazar…|Un solo conductor|Las tres fases juntas|Fase y neutro|El cable de tierra|Si abraza varios, las corrientes se cancelan.',
'Una bobina marca «abierto». Está…|Dañada|Buena|En corto|Energizada|No hay camino para la corriente.',
'Hay tensión a la entrada de un contacto y no a la salida. Eso indica que…|El contacto está abierto|El contacto está cerrado|La bobina está en corto|No llega la fase|Ahí se corta el camino.',
'Antes de medir un condensador hay que…|Descargarlo|Cargarlo|Mojarlo|Conectarlo a 220 V|Guarda carga aunque el equipo esté apagado.'
]);

mod('contactos', N2, 'Contactos, pulsadores y pilotos', 'NA cierra al accionarlo; NC abre al accionarlo.', [
['NA y NC', `<p>Un <b>contacto</b> es un interruptor pequeño dentro de un aparato. «Normal» significa <b>en reposo</b>, sin que nadie lo toque.</p><ul><li><b>NA</b> (normalmente abierto): en reposo no pasa corriente; al accionarlo cierra. Bornes terminados en <b>3-4</b> (13-14, 23-24).</li><li><b>NC</b> (normalmente cerrado): en reposo pasa; al accionarlo abre. Bornes terminados en <b>1-2</b> (11-12, 21-22).</li></ul>${dib('contactos')}<p>En el dibujo, la línea inclinada es un contacto abierto y la rayita arriba marca que es NC.</p>`],
['Pulsadores, selectores y paro de emergencia', `<ul><li><b>Pulsador sin retención:</b> vuelve solo al soltarlo. Es el de marcha y paro.</li><li><b>Hongo de emergencia:</b> se queda oprimido; se libera girándolo o halándolo.</li><li><b>Selector:</b> se queda en la posición elegida (Manual / 0 / Auto).</li><li><b>Final de carrera, flotador, presostato:</b> los acciona la máquina, el agua o la presión.</li></ul>
<p><b>Regla de seguridad:</b> paro y emergencia se cablean con contacto <b>NC</b>. Si se suelta o se rompe un cable, la máquina se detiene en vez de quedarse sin forma de pararla.</p>`],
['Pilotos y colores', `<p>El <b>piloto</b> es una lucecita que avisa. Sus bornes son X1 y X2 y se conecta a su tensión exacta. Por costumbre verde o rojo pueden significar cosas distintas según la empresa (en muchas, rojo es «en marcha, peligro»; en otras, «falla»). Por eso <b>se rotulan siempre</b>. En este curso: verde = marcha, rojo = falla.</p>
${rev('el código de colores de pulsadores y pilotos que exija la empresa o la norma del proyecto.')}`]
], [
'¿Qué contacto se usa para el paro?|NC|NA|Cualquiera|Ninguno, va un piloto|Si el cable se rompe, la máquina se detiene.',
'Los bornes 13-14 son de un contacto…|Normalmente abierto|Normalmente cerrado|De bobina|De potencia|Terminación 3-4 es NA.',
'Los bornes 21-22 son de un contacto…|Normalmente cerrado|Normalmente abierto|De piloto|De bobina|Terminación 1-2 es NC.',
'«Normalmente abierto» describe el contacto…|En reposo|Cuando está accionado|Cuando está dañado|Sin neutro|Normal = sin que nadie lo toque.',
'Un pulsador de marcha, al soltarlo…|Vuelve a abrir|Se queda cerrado|Se vuelve NC|Apaga el piloto de falla|No tiene retención: por eso existe el sello.',
'El paro de emergencia tipo hongo…|Se queda accionado hasta liberarlo|Vuelve solo|Es un contacto NA sin retención|Va en el circuito del piloto|Obliga a revisar antes de rearrancar.'
]);

mod('contactor', N2, 'El contactor', 'Un interruptor fuerte que se cierra con un electroimán.', [
['Qué es y por qué existe', `<p>Un pulsador aguanta poca corriente y un motor pide mucha. El <b>contactor</b> resuelve eso: con una corriente pequeña en su <b>bobina</b> se mueven unos contactos grandes. Además permite mandar desde lejos y hacer automatismos.</p>
<p>Cómo funciona: la bobina se energiza, el electroimán atrae el núcleo y <b>todos los contactos cambian a la vez</b>; al quitar la tensión, un resorte los regresa.</p>`],
['Sus bornes', `${dib('contactor')}<ul><li><b>A1-A2:</b> bobina.</li><li><b>1L1, 3L2, 5L3:</b> entran las fases. <b>2T1, 4T2, 6T3:</b> salen al motor.</li><li><b>13-14 (NA), 21-22 (NC):</b> auxiliares, de poca corriente, para sello, enclavamiento y pilotos. Si no alcanzan, se le monta un bloque auxiliar.</li></ul><p>En un diagrama, «K1 13-14» es un contacto de ese contactor aunque esté dibujado lejos de su bobina.</p>`],
['Cómo se escoge', `<ol><li><b>Categoría de uso:</b> <b>AC-3</b> para motores de jaula que arrancan y paran normal; AC-1 para resistencias; AC-4 para maniobras pesadas (impulsos, frenado a contracorriente).</li><li><b>Corriente:</b> la AC-3 del contactor, igual o mayor que la del motor a tu tensión.</li><li><b>Tensión de la bobina:</b> 24, 110-120, 220-240 V… Puede ser distinta a la del motor. Se lee en la bobina antes de conectar.</li></ol>`]
], [
'Los bornes de la bobina son…|A1 y A2|13 y 14|95 y 96|1L1 y 2T1|Alimentan el electroimán.',
'Para un motor de jaula con arranque normal se usa la categoría…|AC-3|AC-1|DC-1|AC-4|AC-3 contempla la corriente de arranque.',
'Una bobina de 24 V conectada a 220 V…|Se quema|Trabaja mejor|No hace nada|Gira el motor al revés|Siempre se revisa la tensión de bobina.',
'Al quitar la tensión de la bobina…|Los contactos vuelven a reposo|Los contactos se quedan como estaban|Se dispara el térmico|Se invierte el giro|Un resorte los regresa.',
'Los contactos auxiliares sirven para…|Sello, enclavamiento y pilotos|Alimentar el motor|Proteger contra cortocircuito|Medir corriente|Son de poca corriente.',
'Las fases hacia el motor salen por…|2T1, 4T2, 6T3|1L1, 3L2, 5L3|A1 y A2|21 y 22|L es entrada y T es salida.'
]);

mod('protecciones', N2, 'Breakers, fusibles y seccionadores', 'Unos protegen contra cortocircuito, otros contra sobrecarga; el seccionador aísla.', [
['Dos problemas distintos', `<ul><li><b>Sobrecarga:</b> el motor trabaja forzado y toma algo más de lo debido durante un rato. Calienta poco a poco.</li><li><b>Cortocircuito:</b> dos puntos que no debían tocarse se unen. La corriente es enorme e instantánea.</li></ul><p>El <b>breaker termomagnético</b> tiene un disparador lento (térmico) para lo primero y uno instantáneo (magnético) para lo segundo.</p>`],
['Curvas y el arranque del motor', `<p>Un motor toma al arrancar varias veces su corriente normal (a menudo 6 a 8). La <b>curva</b> dice desde cuántas veces la corriente nominal (In) el breaker dispara al instante:</p>${tab(['Curva','Disparo instantáneo aproximado','Uso típico'], [['B','3 a 5 × In','Resistencias, tomas largas'],['C','5 a 10 × In','Uso general, motores pequeños'],['D','10 a 20 × In','Arranques fuertes']])}<p>Si un motor sano dispara el breaker justo al arrancar, probablemente la curva o el tipo de protección no es la correcta. No se arregla poniendo cualquier breaker más grande: se revisa el cálculo.</p>`],
['Fusibles y seccionadores', `<p>El <b>fusible</b> se funde y se cambia. <b>gG</b> protege cables; <b>aM</b> está pensado para motores: aguanta el pico de arranque y solo cubre cortocircuito, así que necesita relé térmico.</p>
<p>Las letras vienen impresas en el fusible: <b>g</b> quiere decir que protege en todo el rango y <b>G</b>, que es de uso general; <b>a</b>, que protege solo una parte del rango y <b>M</b>, que es para motor.</p>${tab(['Marca','Para qué es','De qué protege'], [['gG','Cables, luces y tomas','Sobrecarga y cortocircuito'],['aM','Motores: aguanta el pico de arranque','Solo cortocircuito']])}
<p>El <b>seccionador</b> sirve para aislar y poner candado antes de trabajar. Por sí solo <b>no protege</b>, salvo que sea portafusibles.</p>
${rev('que la protección escogida tenga capacidad de ruptura suficiente para el cortocircuito disponible en el punto de instalación.')}`]
], [
'El disparo magnético actúa ante…|Cortocircuitos|Sobrecargas lentas|Falta de tensión|Inversión de fases|Es el instantáneo.',
'La curva D dispara al instante aproximadamente a…|10 a 20 veces In|1 a 2 veces In|3 a 5 veces In|50 veces In|Tolera arranques fuertes.',
'El fusible aM está pensado para…|Motores, solo contra cortocircuito|Proteger tomas de casa|Sobrecargas lentas|Pilotos únicamente|Se acompaña de relé térmico.',
'Un seccionador sirve para…|Aislar y bloquear antes de trabajar|Disparar por sobrecarga|Arrancar el motor muchas veces|Medir corriente|No es una protección.',
'Una sobrecarga es…|Un exceso de corriente que dura|La unión de dos fases|La falta de neutro|Un cable suelto|Calienta poco a poco.',
'Un motor sano dispara el breaker al arrancar. Lo correcto es…|Revisar curva, tipo y cálculo de la protección|Poner el breaker más grande que haya|Puentear el breaker|Quitar el térmico|Sobredimensionar a ciegas deja el cable sin protección.'
]);

mod('termico', N2, 'Relé térmico y guardamotor', 'Cuidan el motor cuando trabaja forzado.', [
['Cómo funciona el relé térmico', `<p>Va <b>después del contactor</b>, en serie con el motor, así que por él pasa la misma corriente. Dentro tiene láminas que se doblan con el calor. Si la corriente pasa del ajuste durante un tiempo, cambian sus contactos:</p><ul><li><b>95-96 (NC):</b> va en el mando. Al disparar, abre y suelta la bobina.</li><li><b>97-98 (NA):</b> cierra y prende el piloto de falla.</li></ul><p>El térmico <b>no corta el motor por sí mismo</b>: da la orden y el que corta es el contactor. Y <b>no protege contra cortocircuito</b>.</p>`],
['Ajuste y rearme', `<p>Se gira la perilla a la corriente correspondiente a la <b>corriente de placa</b> del motor para tu tensión y conexión. Ejemplo: placa 7,2 A → ajuste 7,2 A, con un térmico cuyo rango la incluya (por ejemplo 5,5-8 A).</p><p><b>Rearme manual (H):</b> hay que oprimirlo. <b>Automático (A):</b> vuelve solo al enfriar, y la máquina podría rearrancar sin aviso si el mando no usa pulsadores. Antes de rearmar se busca la causa.</p>
${rev('el criterio de ajuste según el manual del relé y la NTC 2050 (sección 430), que fija topes de 115 % o 125 % de la corriente de placa según el motor.')}`],
['Guardamotor', `<p>Es un breaker especial para motores: en un solo aparato tiene protección <b>térmica ajustable</b> (sobrecarga y falta de fase) y <b>magnética</b> (cortocircuito), con auxiliares opcionales. Se escoge por rango de ajuste y capacidad de ruptura.</p><p>Comparación: <b>breaker o fusibles + contactor + térmico</b> frente a <b>guardamotor + contactor</b>. Las dos formas son válidas si están bien coordinadas; con guardamotor se usa su auxiliar en el mando.</p>`]
], [
'Al disparar el térmico, ¿qué contacto suelta la bobina?|95-96|97-98|13-14|A1-A2|Es NC y va en serie en el mando.',
'¿El relé térmico protege contra cortocircuito?|No|Sí|Solo en trifásico|Solo si es nuevo|Para eso está el breaker, fusible o guardamotor.',
'El térmico se ajusta con base en…|La corriente de placa del motor|La corriente de arranque|La del breaker|La potencia en HP sin convertir|Protege al motor trabajando.',
'El contacto 97-98 se usa normalmente para…|El piloto de falla|El sello|La bobina del contactor|La fuerza|Cierra cuando dispara.',
'Un guardamotor protege contra…|Sobrecarga y cortocircuito|Solo sobrecarga|Solo cortocircuito|Solo bajo voltaje|Une las dos funciones.',
'El térmico dispara varias veces seguidas. Hay que…|Buscar la causa|Subir el ajuste al máximo|Puentear 95-96|Ponerlo en automático y olvidarlo|Anular la protección quema el motor.'
]);

mod('temporizadores', N2, 'Temporizadores, relés y vigilante de fases', 'Aparatos que deciden cuándo y si es seguro.', [
['Temporizadores', `<p>Es un contacto que cambia <b>después de un tiempo</b>.</p><ul><li><b>Retardo al energizar (on delay):</b> le llega tensión, cuenta y entonces cambia. Ejemplo: el segundo motor arranca 3 s después del primero.</li><li><b>Retardo al desenergizar (off delay):</b> cambia de inmediato y cuenta cuando le quitan la señal. Ejemplo: un ventilador que sigue un rato al apagar.</li></ul><p>Bornes habituales: <b>15</b> común, <b>16</b> NC, <b>18</b> NA. «15-18» es el contacto que cierra al cumplirse el tiempo y «15-16» el que abre.</p>`],
['Vigilante de fases (relé de falla de fase)', `<p>Mira las tres fases. Si falta una (o, según el modelo, si la secuencia o la tensión están mal), su contacto en el mando se abre y el contactor cae. Sin él, un motor puede seguir trabajando con dos fases, tomar mucha corriente y quemarse.</p><p>Cuando está todo bien, su contacto <b>15-18 permanece cerrado</b>; por eso en el simulador aparece cerrado desde el comienzo.</p>${sim('falla')}`],
['Otros que verás', `<ul><li><b>Relé de interfaz:</b> deja que una señal pequeña (un sensor de 24 V) maneje una bobina mayor.</li><li><b>Transformador de control y fuente:</b> entregan la tensión del mando (CA o CC).</li><li><b>Arrancador suave:</b> sube la tensión poco a poco. <b>Variador de frecuencia:</b> además controla la velocidad.</li></ul>`]
], [
'Para que un motor arranque 3 s después de otro se usa…|Retardo al energizar|Retardo al desenergizar|Un fusible aM|Un piloto|Cuenta desde que recibe tensión y luego cambia.',
'En un temporizador, el borne común suele ser…|15|18|A2|95|15-16 NC y 15-18 NA.',
'El relé de falla de fase protege cuando…|Falta una fase|Hay mucha grasa|El piloto se funde|Se oprime paro|Evita que el motor trabaje en dos fases.',
'Con las tres fases bien, el 15-18 del vigilante está…|Cerrado|Abierto|Quemado|Desconectado siempre|Permite el mando.',
'Un ventilador que sigue funcionando un rato al apagar usa…|Retardo al desenergizar|Retardo al energizar|Guardamotor|Enclavamiento|Cuenta cuando le quitan la señal.',
'El variador de frecuencia permite…|Controlar la velocidad|Reemplazar la tierra|Medir aislamiento|Trabajar sin protección|Cambia la frecuencia que recibe el motor.'
]);

mod('diagramas', N2, 'Cómo leer un diagrama', 'Hay dos dibujos: fuerza (lo que mueve el motor) y mando (lo que decide).', [
['Fuerza y mando', `<p><b>Circuito de fuerza:</b> el camino de la corriente grande: fases → breaker → contactor → térmico → motor.</p>${dib('fuerza:directo')}<p><b>Circuito de mando:</b> el camino de la corriente pequeña que decide si la bobina se energiza.</p>${dib('mando:directo')}`],
['Cómo se lee el mando', `<ul><li>Se lee de <b>arriba hacia abajo</b>: arriba la fase de control, abajo el neutro o retorno.</li><li>Todo se dibuja <b>en reposo</b>.</li><li>Lo que está en la misma línea vertical está en serie; las ramas lado a lado, en paralelo.</li><li>El rectángulo es una <b>bobina</b>; el círculo con X es un <b>piloto</b>.</li><li>El mismo nombre (K1) une la bobina con sus contactos, aunque estén separados en el dibujo.</li></ul>`],
['Referencias y normas de dibujo', `${tab(['Letra','Aparato'], [['Q','Breaker, seccionador, guardamotor'],['F','Fusible o relé térmico'],['K / KM','Contactor'],['KT','Temporizador'],['S','Pulsador o selector'],['H','Piloto'],['M','Motor'],['X','Borneras']])}<p>Cambian un poco entre fabricantes y entre el estilo europeo (IEC) y el americano (NEMA). Usa siempre la convención del plano que tengas delante.</p>`]
], [
'El circuito de fuerza es…|El que alimenta el motor|El de los pilotos|El que decide cuándo arrancar|El de la tierra|Lleva la corriente grande.',
'En un diagrama, los contactos se dibujan…|En reposo|Siempre cerrados|Con el motor girando|Como queden al final|Sin accionar y sin energía.',
'Un rectángulo con «K1» en el mando es…|La bobina del contactor K1|El motor|Un fusible|El breaker general|Sus contactos llevan el mismo nombre.',
'Dos contactos en la misma línea vertical están…|En serie|En paralelo|En cortocircuito|Desconectados|Un solo camino.',
'La letra S suele nombrar…|Pulsadores y selectores|Motores|Pilotos|Contactores|H es piloto y M motor.',
'«K1 13-14» dibujado lejos de la bobina K1 es…|Un contacto de ese mismo contactor|Otro contactor|Un error del plano|El térmico|El nombre los une.'
]);
