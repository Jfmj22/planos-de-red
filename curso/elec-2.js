/* Comandos eléctricos, parte 2: motores, arranques, cálculo y fallas. */
(() => {
const N3 = '3. Motores', N4 = '4. Arranques', N5 = '5. Diseño y fallas';

mod('trifasico', N3, 'El motor trifásico y su conexión', 'Se conecta en estrella o en triángulo según la placa y la red.', [
['Cómo gira', `<p>El <b>estator</b> (la parte fija) tiene tres grupos de cable enrollado llamados devanados. Al alimentarlos con tres fases desfasadas se crea un campo magnético que <b>gira</b>, y arrastra al <b>rotor</b> (la parte móvil, tipo «jaula de ardilla»). Por eso arranca solo, sin condensadores.</p>`],
['Estrella y triángulo', `<p>Los seis extremos de los devanados llegan a la caja de bornes: U1-U2, V1-V2, W1-W2.</p><ul><li><b>Triángulo (Δ):</b> cada devanado queda entre dos fases y recibe toda la tensión de línea.</li><li><b>Estrella (Y):</b> se unen tres extremos en un punto y cada devanado recibe cerca del 58 % (línea / 1,73).</li></ul>${dib('bornes')}<p><b>Ejemplo:</b> placa 220Δ / 380Y. Cada devanado está hecho para 220 V. En una red de 220 V va en <b>triángulo</b>; en una de 380 V, en <b>estrella</b>. Con una placa 220/440 de 9 o 12 puntas se sigue el diagrama de la placa.</p>`],
['Invertir el giro', `<p>Basta <b>intercambiar dos fases cualesquiera</b>. Si cambias las tres «corriéndolas» (L1→L2→L3→L1), la secuencia es la misma y no se invierte. Antes de acoplar una bomba o ventilador se verifica el sentido correcto.</p>`]
], [
'Placa 220Δ/380Y en una red trifásica de 220 V: se conecta en…|Triángulo|Estrella|Cualquiera|Monofásico|Cada devanado es para 220 V.',
'En estrella, cada devanado recibe cerca del…|58 % de la tensión de línea|100 %|173 %|10 %|Línea dividida por 1,73.',
'Para invertir el giro se…|Intercambian dos fases|Cambian las tres en rotación|Cambia la tierra|Quita una fase|Cambia la secuencia.',
'El motor trifásico arranca sin condensador porque…|Las tres fases crean un campo giratorio|Tiene centrífugo|Usa corriente continua|El térmico lo empuja|El campo ya gira.',
'La parte fija del motor es el…|Estator|Rotor|Eje|Ventilador|El rotor es el que gira.',
'U1, V1 y W1 son…|Extremos de los tres devanados|Contactos del contactor|Bornes del térmico|Pilotos|Sus parejas son U2, V2 y W2.'
]);

mod('placa', N3, 'Leer la placa del motor', 'La placa dice cómo conectarlo y cómo protegerlo.', [
['Un ejemplo completo', `${tab(['Dato','Ejemplo','Qué significa'], [['Potencia','3 HP (2,2 kW)','Lo que entrega el eje. 1 HP = 746 W'],['Tensión','220Δ / 380Y V','Tensiones y conexión'],['Corriente','8,6 / 5,0 A','Una para cada tensión: usa la tuya'],['Frecuencia','60 Hz','La de la red colombiana'],['Velocidad','1750 rpm','Giro real a plena carga'],['cos φ / η','0,82 / 0,82','Factor de potencia y rendimiento'],['FS','1,15','Factor de servicio: margen de sobrecarga'],['Aislamiento','F','Temperatura máxima (F = 155 °C)'],['IP','55','Protección contra polvo y agua'],['Ip/In','7','Arranca tomando 7 veces la nominal']])}<p>Son valores de ejemplo: manda la placa del motor real.</p>`],
['Velocidad y polos', `<p>El campo gira a <b>120 × frecuencia / polos</b>. A 60 Hz: 2 polos → 3600 rpm; 4 polos → 1800 rpm; 6 polos → 1200 rpm. El rotor va un poco más lento (deslizamiento): por eso la placa dice 1750 y no 1800.</p>`],
['Errores comunes', `<ul><li>Creer que la potencia de la placa es lo que consume. Consume más, por las pérdidas.</li><li>Ajustar el térmico con la corriente de la otra tensión.</li><li>Instalar un motor de 50 Hz sin revisar: a 60 Hz cambia la velocidad y la carga.</li></ul>`]
], [
'Un motor de 4 polos a 60 Hz gira cerca de…|1750 rpm|3500 rpm|900 rpm|60 rpm|120 × 60 / 4 = 1800, menos el deslizamiento.',
'Ip/In = 7 significa que al arrancar toma…|7 veces la corriente nominal|7 A|7 % más|7 HP|Relación de arranque.',
'La potencia de la placa es…|La que entrega el eje|La que consume de la red|La del breaker|La de la bobina|El consumo es mayor.',
'Placa: 220Δ/380Y, 8,6/5,0 A. En red de 220 V la corriente es…|8,6 A|5,0 A|13,6 A|3,6 A|Cada corriente va con su tensión.',
'El factor de servicio indica…|El margen de sobrecarga permitido|La velocidad|Los polos|La protección al agua|1,15 significa 15 % de margen bajo condiciones dadas.',
'IP55 se refiere a…|Protección contra polvo y agua|Potencia|Corriente de arranque|Número de polos|Grado de protección de la carcasa.'
]);

mod('monofasico', N3, 'El motor monofásico', 'Necesita una ayuda (devanado auxiliar) para arrancar.', [
['El problema', `<p>Con una sola fase el campo no gira, solo «pulsa»: el motor no sabe para dónde arrancar. Se le pone un <b>devanado auxiliar</b> (de arranque), desfasado del principal, a veces con un condensador en serie.</p>`],
['Tipos', `${tab(['Tipo','Cómo es','Dónde se ve'], [['Fase partida','Auxiliar delgado, sin condensador; lo desconecta un interruptor centrífugo','Ventiladores'],['Condensador de arranque','Más fuerza al arrancar; el centrífugo lo saca cerca del 75-80 % de la velocidad','Compresores, bombas'],['Condensador permanente','Queda siempre conectado, sin centrífugo','Ventiladores, portones'],['Doble condensador','Uno de arranque y otro permanente','Cargas pesadas'],['Espira de sombra','Sin auxiliar; muy poco par','Motores diminutos']])}`],
['Doble tensión, giro y fallas', `<p>En muchos motores los devanados principales se unen en paralelo para 110-127 V y en serie para 220 V. <b>Sigue el diagrama de la placa</b>: colores y números cambian entre fabricantes.</p>
<p><b>Invertir el giro:</b> se intercambian las dos puntas del devanado <b>auxiliar</b> respecto al principal. Cambiar fase por neutro no lo invierte.</p>
<p><b>Zumba y no gira:</b> revisa condensador, centrífugo, devanado auxiliar y que el eje gire libre. Desconéctalo enseguida para que no se queme.</p>`]
], [
'¿Cómo se invierte el giro de un monofásico?|Invirtiendo el devanado auxiliar|Cambiando fase por neutro|Poniendo un condensador más grande|Cambiando el breaker|Cambia el desfase entre devanados.',
'¿Qué desconecta el devanado de arranque?|El interruptor centrífugo|El relé térmico|El piloto|El sello|Actúa al ganar velocidad.',
'Un motor zumba y no gira. Una causa típica es…|Condensador dañado|Exceso de ventilación|Cable nuevo|Piloto fundido|Sin desfase no hay par de arranque.',
'En el condensador permanente…|Queda siempre conectado|Se desconecta al arrancar|No hay devanado auxiliar|Solo sirve en trifásico|No usa centrífugo.',
'En los motores de doble tensión, para 220 V los devanados principales suelen ir…|En serie|En paralelo|Abiertos|A tierra|Confirmando siempre con la placa.',
'Para saber qué puntas son cada devanado se usa…|La placa y el diagrama del fabricante|El color que sea costumbre|La suerte|El breaker|No hay un estándar único de colores.'
]);

mod('directo', N4, 'Arranque directo y circuito de sello', 'Oprimes marcha y el contactor se queda metido solo.', [
['Qué se necesita', `<p>Fuerza: breaker Q1 → contactor K1 → térmico F1 → motor. Mando: breaker de control, contacto 95-96 del térmico, paro S0 (NC), marcha S1 (NA) y bobina K1.</p>${dib('fuerza:directo')}${dib('mando:directo')}`],
['El sello, paso a paso', `<ol><li>En reposo no llega tensión a la bobina porque S1 está abierto.</li><li>Oprimes S1: la corriente pasa por F1, S0 y S1 hasta la bobina. <b>K1 entra</b>.</li><li>Al entrar K1 se cierra su auxiliar <b>13-14</b>, que está en paralelo con S1.</li><li>Sueltas S1 y la bobina sigue alimentada por su propio contacto: está <b>sellada</b> (o enclavada por sí misma).</li><li>Oprimes S0: se corta el camino, K1 cae y el 13-14 vuelve a abrir.</li></ol>
<p>Ventaja extra: si se va la luz, el sello se pierde y al volver el motor <b>no arranca solo</b>.</p>${sim('directo')}`],
['Ventaja y límite', `<p>Es el arranque más simple y da todo el par, pero la corriente de arranque es alta: puede bajar la tensión de la red. Para motores grandes se usa arranque reducido; el límite lo fija la empresa de energía y el diseño.</p>`]
], [
'¿Para qué sirve el contacto de sello?|Mantener K1 al soltar marcha|Proteger contra cortocircuito|Invertir el giro|Medir corriente|Puentea el botón mientras K1 esté dentro.',
'El contacto de sello se conecta…|En paralelo con el botón de marcha|En serie con el paro|En el motor|Entre fase y tierra|Ofrece un segundo camino.',
'Se va la luz y vuelve. El motor…|Queda detenido hasta oprimir marcha|Arranca solo|Gira al revés|Dispara el térmico|El sello se perdió.',
'El paro va…|En serie y es NC|En paralelo y es NA|En la fuerza|Después de la bobina|Corta todo el mando.',
'Si K1 entra pero cae al soltar S1, sospechas de…|El sello 13-14|El motor|El piloto de falla|El condensador|Sin sello no se sostiene.',
'En la fuerza, el orden correcto es…|Breaker, contactor, térmico, motor|Motor, breaker, térmico, contactor|Térmico, motor, contactor, breaker|Contactor, motor, breaker, térmico|Primero la protección de cortocircuito.'
]);

mod('dossitios', N4, 'Marcha y paro desde dos sitios', 'Los paros en serie, las marchas en paralelo.', [
['La regla', `<p>Quieres manejar una banda desde la entrada y desde el fondo. Se agrega una segunda caja con marcha y paro:</p><ul><li><b>Paros en serie:</b> cualquiera corta el único camino.</li><li><b>Marchas en paralelo</b> (junto con el sello): cualquiera abre un camino.</li></ul>${dib('mando:dos')}<p>La fuerza es la misma del arranque directo. La regla sirve para tres, cuatro o más estaciones.</p>${sim('dos')}`]
], [
'Al agregar un segundo paro se conecta…|En serie con el primero|En paralelo con el primero|En paralelo con la bobina|En la fuerza|Cualquiera debe poder detener.',
'La segunda marcha se conecta…|En paralelo con la primera|En serie con la primera|En serie con el paro|Después de la bobina|Cualquiera debe poder arrancar.',
'¿Cuántos contactos de sello hacen falta con dos estaciones?|Uno|Dos|Ninguno|Cuatro|Uno solo, en paralelo con las marchas.',
'¿Qué cambia en el circuito de fuerza?|Nada|Se duplica el contactor|Se duplica el motor|Se quita el térmico|Solo crece el mando.',
'Si pusieras los dos paros en paralelo…|Habría que oprimir los dos para detener|Pararía más rápido|No cambiaría nada|Arrancaría solo|Peligroso: un camino seguiría cerrado.',
'Si el cable de la segunda estación de paro se rompe…|El motor se detiene|El motor no se puede detener|Arranca solo|Se invierte|Los paros NC en serie fallan hacia lo seguro.'
]);

mod('inversion', N4, 'Inversión de giro', 'Dos contactores que nunca pueden entrar juntos.', [
['Fuerza', `<p>K1 conecta las fases en orden. K2 cruza L1 con L3: el motor gira al revés.</p>${dib('fuerza:inversion')}`],
['El enclavamiento', `<p>Si K1 y K2 entran a la vez, dos fases quedan unidas: <b>cortocircuito</b>. Se evita así:</p><ul><li><b>Eléctrico:</b> un contacto NC de K2 (21-22) en serie con la bobina K1, y un NC de K1 en serie con la bobina K2. Mientras uno está dentro, el otro no puede.</li><li><b>Mecánico:</b> una traba entre los dos contactores. Se usan <b>los dos</b>.</li></ul>${dib('mando:inversion')}`],
['Operación', `<p>Para cambiar de sentido: paro, esperar a que el motor baje de velocidad y oprimir el otro sentido. Invertir en plena marcha castiga el motor y la máquina.</p>${sim('inversion')}
${rev('el enclavamiento mecánico y eléctrico y el tiempo de espera según la carga, antes de montar uno real.')}`]
], [
'¿Qué evita que K1 y K2 entren juntos?|El enclavamiento|El sello|El piloto|El fusible del mando|NC cruzados y traba mecánica.',
'Si entraran los dos habría…|Cortocircuito entre fases|Doble velocidad|Nada|Menor consumo|Dos fases distintas quedan unidas.',
'El NC de K2 va en serie con la bobina de…|K1|K2|El piloto de K2|Ninguna|Se cruzan.',
'En la fuerza, K2…|Intercambia dos fases|Quita una fase|Cambia el neutro|Une las tres fases|Así invierte la secuencia.',
'Con K1 dentro oprimes S2. ¿Qué pasa?|Nada: el NC de K1 bloquea a K2|Entra K2 y hay corto|Cae K1|Dispara el térmico|Primero hay que oprimir paro.',
'Antes de cambiar de sentido se debe…|Parar y dejar que el motor baje de velocidad|Oprimir los dos botones|Quitar el térmico|Subir el ajuste|Evita golpes eléctricos y mecánicos.'
]);

mod('estrella', N4, 'Arranque estrella–triángulo', 'Arranca suave en estrella y luego pasa a triángulo.', [
['La idea', `<p>En estrella cada devanado recibe el 58 % de la tensión, así que la corriente tomada de la red y el par bajan a cerca de <b>un tercio</b> de lo que habría arrancando directo en triángulo. Cuando el motor ya tomó velocidad (80-90 %) se pasa a triángulo.</p><p>No sirve si la carga exige mucho par desde el arranque.</p>`],
['Requisitos', `<ul><li>Motor de <b>6 puntas</b> disponibles.</li><li>Su conexión de trabajo en <b>triángulo</b> debe ser para la tensión de la red (en 220 V: placa 220Δ/380Y).</li><li>Tres contactores: K1 (línea), K2 (estrella), K3 (triángulo), y un temporizador KT.</li></ul>${dib('fuerza:estrella')}<p>En otros materiales K2 y K3 pueden venir al revés: guíate por la función.</p>`],
['La secuencia', `<ol><li>S1: entra K1 y arranca el temporizador. Entra K2 (estrella).</li><li>Se cumple el tiempo: KT abre 15-16 y K2 cae.</li><li>KT cierra 15-18 y, como K2 ya cayó, entra K3 (triángulo).</li></ol><p>K2 y K3 juntos serían un cortocircuito: tienen enclavamiento (NC cruzados). En equipos reales se usa un temporizador especial con una <b>pausa corta</b> entre estrella y triángulo y, además, traba mecánica.</p>${dib('mando:estrella')}${sim('estrella')}
${rev('las conexiones U2-V2-W2 de K3, el ajuste del térmico (si va en la rama del devanado, cerca del 58 % de la corriente de placa) y el dimensionamiento de los tres contactores.')}`]
], [
'La corriente de línea arrancando en estrella es cerca de…|Un tercio|La mitad|El doble|La misma|Y el par baja en igual proporción.',
'¿Qué no puede pasar nunca?|Estrella y triángulo a la vez|Línea y estrella a la vez|Línea y triángulo a la vez|Línea y temporizador a la vez|Sería un cortocircuito.',
'¿Qué motor sirve para este arranque en 220 V?|6 puntas, 220Δ/380Y|3 puntas|Monofásico|6 puntas, 127Δ/220Y|Debe trabajar en triángulo a la tensión de la red.',
'¿Quién decide cuándo pasar a triángulo?|El temporizador|El térmico|El piloto|El operario soltando marcha|KT cambia sus contactos al cumplir el tiempo.',
'Durante el arranque están dentro…|K1 y K2|K1 y K3|K2 y K3|Solo K3|Línea y estrella.',
'Este arranque no conviene cuando…|La carga exige mucho par al arrancar|El motor es de 6 puntas|La red es trifásica|Hay temporizador|El par en estrella es apenas un tercio.'
]);

mod('bomba', N4, 'Motobomba con flotador', 'Manual, apagado o automático según el nivel del agua.', [
['El selector', `<p>Un selector <b>Manual / 0 / Auto</b> escoge quién manda:</p><ul><li><b>Auto:</b> el flotador. Pide agua → cierra → entra K1. Tanque lleno → abre → cae.</li><li><b>Manual:</b> los pulsadores, con sello.</li><li><b>0:</b> nada arranca.</li></ul>${dib('mando:bomba')}<p>El térmico está antes de todo, así que protege en las dos formas.</p>${sim('bomba')}`],
['En la vida real', `<p>En Auto el motor <b>puede arrancar en cualquier momento</b>: antes de tocar la bomba se corta y bloquea, no basta con que esté quieta. Se suele proteger además contra trabajo en seco (un flotador en la cisterna).</p>
${rev('la tensión a la que trabaja el flotador, su puesta a tierra y la protección contra trabajo en seco.')}`]
], [
'En la posición 0 la bomba…|No arranca|Arranca con el flotador|Arranca con el pulsador|Arranca sola|Fuera de servicio.',
'En Auto, ¿quién arranca la bomba?|El flotador|El pulsador de marcha|El térmico|El piloto|Según el nivel.',
'¿El térmico protege en Manual y en Auto?|Sí, en las dos|Solo en Manual|Solo en Auto|En ninguna|Está en la parte común.',
'La bomba está quieta en Auto. ¿Es seguro tocarla?|No: puede arrancar sola|Sí|Sí si el piloto está apagado|Sí si llueve|Cortar, bloquear y verificar.',
'El flotador en la cisterna evita…|Trabajo en seco|El cortocircuito|La inversión de giro|El consumo del piloto|Sin agua la bomba se daña.',
'En Manual, para que siga andando al soltar marcha hace falta…|El contacto de sello|El flotador|Un temporizador|Otro motor|Igual que en el arranque directo.'
]);

mod('secuencia', N4, 'Dos motores en secuencia', 'El segundo entra solo, un rato después del primero.', [
['Para qué', `<p>Si dos motores grandes arrancan a la vez, los picos se suman. O el proceso lo exige: primero la banda de salida y después la que le entrega material. Un temporizador KT, que arranca cuando entra K1, cierra su 15-18 y mete K2.</p>${dib('mando:secuencia')}<p>Cada motor tiene su <b>propio térmico</b> (y su protección de cortocircuito). Los 95-96 de F1 y F2 van en serie: si uno falla, se detienen los dos. En otros procesos se prefiere que sean independientes; se decide según la máquina.</p>${sim('secuencia')}`],
['Arranque simultáneo', `<p>Si deben arrancar juntos, las bobinas K1 y K2 van en paralelo, cada motor con su contactor y su térmico.</p>`]
], [
'¿Qué aparato retarda la entrada del segundo motor?|Temporizador|Relé térmico|Fusible|Piloto|Retardo al energizar.',
'¿Cuántos térmicos se usan para dos motores?|Uno por motor|Uno para los dos|Ninguno|Tres|Cada corriente se vigila aparte.',
'F1 y F2 en serie en el mando hacen que…|La falla de cualquiera detenga los dos|Solo pare el motor fallado|No pare ninguno|Se invierta el giro|Un solo camino.',
'Para que dos motores arranquen a la vez, las bobinas van…|En paralelo|En serie|Cruzadas con NC|Sin protección|Cada una recibe la tensión completa.',
'¿Por qué escalonar arranques?|Para que no se sumen los picos de corriente|Para gastar más|Para quitar el térmico|Para invertir fases|O porque el proceso lo pide.',
'Con S0 oprimido…|Caen los dos contactores|Cae solo K2|No pasa nada|Se dispara el breaker|S0 está en la parte común.'
]);

mod('monoinversion', N4, 'Monofásico con inversión de giro', 'Dos contactores cambian las puntas del devanado auxiliar.', [
['La idea', `<p>K1 conecta el auxiliar Z1-Z2 en un sentido respecto al principal U1-U2 y K2 lo conecta al contrario. El mando es igual al de inversión trifásica: sello y <b>enclavamiento</b> obligatorio.</p>${dib('fuerza:mono')}
<p>Solo sirve si el motor trae las puntas del auxiliar <b>separadas y disponibles</b>.</p>`],
['Cuidado con el centrífugo', `<p>Si el motor tiene interruptor centrífugo, mientras gira el auxiliar está desconectado: oprimir el sentido contrario no lo invierte. Hay que <b>parar del todo</b> para que el centrífugo vuelva a cerrar.</p>${sim('mono')}
${rev('las puntas y el diagrama de la placa del motor específico. El esquema de este módulo es conceptual, no un plano de montaje.')}`]
], [
'Para invertir un monofásico se cambian…|Las puntas del devanado auxiliar|Fase y neutro|Las dos puntas de la línea|El piloto|Cambia el desfase.',
'¿Es necesario el enclavamiento?|Sí, si no habría cortocircuito|No, es monofásico|Solo con condensador|Solo en 110 V|K1 y K2 juntos unen fase y neutro.',
'Con centrífugo, para invertir hay que…|Parar del todo primero|Invertir a toda velocidad|Quitar el condensador|Subir el térmico|El auxiliar debe estar reconectado.',
'¿Sirve cualquier motor monofásico?|No: debe tener las puntas del auxiliar disponibles|Sí, todos|Solo los de espira de sombra|Solo los de 3 puntas|Algunos vienen unidos por dentro.',
'El devanado principal se marca en este curso como…|U1-U2|Z1-Z2|A1-A2|95-96|Z1-Z2 es el auxiliar.',
'El mando se parece al de…|La inversión trifásica|La motobomba|La secuencia|El estrella-triángulo|Dos sentidos, sello y enclavamiento.'
]);

mod('calculo', N5, 'Calcular corriente y equipos', 'Primero la corriente del motor; de ahí sale todo lo demás.', [
['La corriente', `<p>Manda la <b>placa</b>. Para estimar antes de tener el motor:</p><ul><li>Trifásico: I = P / (1,73 × V × cos φ × η)</li><li>Monofásico: I = P / (V × cos φ × η)</li></ul><p>P en vatios; η es el rendimiento. <b>Ejemplo:</b> 5 HP = 3730 W, 220 V, cos φ 0,8 y η 0,85: I = 3730 / (1,73 × 220 × 0,8 × 0,85) ≈ <b>14,4 A</b>.</p>`],
['Qué se escoge con esa corriente', `${tab(['Elemento','Regla de partida','Con 14,4 A'], [['Contactor','AC-3 igual o mayor que la del motor','18 A'],['Térmico','Rango que incluya la nominal; ajuste a la placa','rango 12-18 A, ajuste 14,4 A'],['Conductores','Capacidad mínima 125 % (un motor, servicio continuo)','≥ 18 A, y además las correcciones'],['Cortocircuito','Que aguante el arranque sin pasar el máximo de la norma','según tabla de la norma y el fabricante']])}<p>Un detalle importante de la norma: para dimensionar <b>conductores y protección de cortocircuito</b> se usan las corrientes de sus <b>tablas</b>, y para la <b>sobrecarga</b>, la de la <b>placa</b>. Los conductores además se corrigen por temperatura, número de cables en el tubo y caída de tensión.</p>
${rev('NTC 2050 sección 430 (430.6, 430.22, 430.32 y 430.52) y sus tablas. La guía de arriba es de estudio, no un diseño.')}<p><a class="btn" href="#calculadora">🧮 Abrir la calculadora</a></p>`]
], [
'Motor de 14,4 A. ¿Qué contactor AC-3 sirve?|18 A|12 A|9 A|6 A|El primero que iguala o supera.',
'Los conductores de un solo motor continuo se calculan mínimo para el…|125 % de la corriente|50 %|75 %|100 % sin margen|Regla de la sección 430.',
'El térmico se ajusta según…|La corriente de placa|La corriente de arranque|La del breaker|La del cable|La sobrecarga se protege con la placa.',
'En la fórmula trifásica aparece 1,73 porque es…|La raíz de 3|El factor de servicio|El rendimiento|La frecuencia|Propio de sistemas trifásicos.',
'Además del 125 %, el cable se corrige por…|Temperatura y agrupamiento, y se revisa la caída de tensión|El color del piloto|La marca del contactor|El número de pulsadores|Reducen la capacidad real.',
'5 HP equivalen a unos…|3730 W|500 W|5000 A|746 W|5 × 746.'
]);

mod('montaje', N5, 'Montar y probar el tablero', 'Ordenado, marcado y probado por etapas.', [
['Orden de trabajo', `<ol><li>Plano primero; lista de materiales.</li><li>Ubicar en el riel: protecciones arriba, contactores en el medio, térmicos debajo, borneras abajo.</li><li>Separar el cableado de fuerza del de mando.</li><li>Usar terminales (punteras), apretar con el torque del fabricante y <b>marcar cada cable</b> en los dos extremos.</li><li>Tierra a la puerta metálica, a la placa de montaje y al motor.</li></ol>`],
['Probar antes de energizar', `<ol><li>Revisión visual y contra el plano.</li><li>Sin energía: continuidad de cada tramo; que no haya cortos entre fases ni contra tierra. Aislamiento con megóhmetro.</li><li>Primero energizar <b>solo el mando</b>, con el motor o la fuerza desconectados: probar botones, sello y enclavamientos.</li><li>Luego la fuerza: verificar giro y medir la corriente de cada fase.</li><li>Probar el paro y el disparo del térmico con su botón de prueba.</li></ol>
${rev('la lista de chequeo frente a los requisitos de tableros del RETIE vigente (certificación, rotulado, diagrama en la puerta).')}`]
], [
'Antes de dar fuerza por primera vez conviene…|Probar solo el mando|Conectar el motor y ver|Puentear el térmico|Subir todos los breakers|Así los errores no dañan el motor.',
'¿Por qué marcar los cables en los dos extremos?|Para encontrar fallas y no equivocarse|Por adorno|Para subir la corriente|Para evitar la tierra|Mantenimiento mucho más fácil.',
'La puerta metálica del tablero debe…|Estar puesta a tierra|Conectarse a una fase|Quedar aislada sin nada|Ir al neutro del mando|Si algo la toca, que dispare la protección.',
'El megóhmetro sirve para medir…|El aislamiento|La velocidad|La corriente de arranque|La frecuencia|Usa tensión alta de prueba, sin energía en el circuito.',
'Al energizar la fuerza, además del giro se mide…|La corriente de cada fase|El color del cable|La temperatura de la puerta|La hora|Se compara con la placa.',
'Los terminales se aprietan…|Con el torque del fabricante|Lo más duro posible|Suaves a propósito|Sin apretar|Flojos calientan; demasiado dañan.'
]);

mod('fallas', N5, 'Buscar fallas', 'Mirar, pensar y medir en orden: de la alimentación hacia la carga.', [
['Método', `<ol><li>Pregunta qué pasó y desde cuándo.</li><li>Mira, huele y escucha: térmico disparado, piloto, olor a quemado, cables flojos.</li><li>Divide: ¿la falla es de <b>mando</b> (el contactor no entra) o de <b>fuerza</b> (entra pero el motor no responde)?</li><li>Mide desde la alimentación hacia la carga, sin saltarte puntos.</li><li>Corrige la <b>causa</b>, no solo el síntoma.</li></ol>`],
['Tabla de síntomas', `${tab(['Síntoma','Revisa'], [['No entra el contactor','Tensión de mando, breaker de control, térmico (95-96), paro, marcha, bobina'],['Entra pero no se sostiene','Contacto de sello 13-14'],['Entra y el motor zumba','Falta de una fase: fusible, polo del contactor, borne flojo'],['Dispara el térmico','Carga trabada, fase faltante, tensión baja, ventilación, ajuste'],['Dispara el breaker al instante','Cortocircuito o motor a tierra; no reintentar a ciegas'],['Contactor «chicharrea»','Tensión de bobina baja o núcleo sucio']])}<p>Ahora ve a los <a href="#retos">retos de fallas</a> y usa el multímetro del simulador.</p>`]
], [
'El contactor entra pero cae al soltar marcha. Revisas…|El sello|El motor|El breaker de fuerza|El piloto|Sin sello no se sostiene.',
'Un trifásico zumba y se calienta. Sospecha de…|Una fase faltante|El color del botón|Un piloto fundido|El sello|Trabaja en dos fases.',
'El contactor no entra. ¿Por dónde empiezas?|Verificar que haya tensión de mando|Cambiar el motor|Cambiar el contactor|Subir el térmico|De la alimentación hacia la carga.',
'El breaker dispara al instante apenas lo subes. Debes…|No reintentar y buscar el corto|Subirlo varias veces|Poner uno más grande|Puentearlo|Puede haber un cortocircuito.',
'Un contactor que chicharrea suele tener…|Tensión de bobina baja o núcleo sucio|Demasiada tierra|El motor muy pequeño|Un piloto verde|El electroimán no cierra firme.',
'Medir con el circuito energizado lo debe hacer…|Personal calificado con protección|Cualquiera|Nadie, nunca|El operario de la máquina|Hay riesgo de choque y arco.'
]);
})();
