/* Comandos eléctricos, parte 3 (2026-12-30): lo que hoy se usa en el trabajo. Textos propios. */
(() => {
const N6 = '6. Lo actual en el trabajo';

mod('variador', N6, 'El variador de frecuencia', 'Cambia la frecuencia para que el motor gire más rápido o más lento.', [
['Para qué sirve', `<p>Un contactor solo prende o apaga. Un <b>variador</b> (VFD) también controla la <b>velocidad</b>, arranca suave e invierte el giro sin cambiar cables de potencia. Se usa en bombas, ventiladores y bandas; en bombas y ventiladores puede ahorrar mucha energía.</p><p>Por dentro hace tres cosas: convierte la corriente alterna en continua, la guarda en unos condensadores y fabrica de nuevo tres fases con la frecuencia que se le pida.</p><p>La velocidad del campo magnético es <b>120 × frecuencia ÷ número de polos</b>. Con 4 polos a 60 Hz son 1800 rpm; a 30 Hz, 900 rpm. El motor gira un poco por debajo.</p>`],
['Cómo se conecta', `${tab(['Bornes','Qué va ahí'], [['R, S, T (o L1, L2, L3)','La red que entra'], ['U, V, W','El motor. Nunca la red'], ['PE ⏚','La tierra, siempre'], ['Entradas digitales','Marcha, paro, inversión, velocidades fijas'], ['Entrada analógica','Potenciómetro, 0-10 V o 4-20 mA']])}<p>Hay variadores que reciben 220 V monofásicos y entregan tres fases de 220 V: el motor debe quedar conectado para esa tensión.</p>${rev('la protección de entrada, el calibre y el cable apantallado que pide el manual del variador escogido.')}`],
['Los parámetros que casi siempre se ajustan', `${tab(['Parámetro','De dónde sale'], [['Corriente, tensión, frecuencia y rpm del motor','De la placa del motor'], ['Tiempo de aceleración','Cuánto tarda en subir'], ['Tiempo de frenado','Cuánto tarda en bajar'], ['Frecuencia mínima y máxima','Lo que aguanta la máquina'], ['Origen del mando','Teclado o borneras']])}<p>Los nombres cambian entre marcas: ten el manual a mano y anota lo que cambies.</p>`],
['Cuidados y fallas', `<p><b>Después de apagarlo sigue cargado varios minutos.</b> Espera lo que diga el manual y comprueba que no haya tensión antes de tocar. No pongas condensadores a la salida, no abras un contactor entre el variador y el motor mientras está en marcha y no pruebes aislamiento con el variador conectado.</p>${tab(['Aviso típico','Causa común'], [['Sobrecorriente','Arranque muy rápido, carga trabada, cable dañado'], ['Sobretensión','Frenado muy rápido: alarga el tiempo o usa resistencia de frenado'], ['Sobrecarga del motor','Carga excesiva o corriente mal ajustada'], ['Temperatura','Ventilador sucio o tablero sin ventilación']])}<p>Un motor girando muy lento mucho tiempo se ventila mal y puede recalentarse.</p>`]
], [
'Un motor de 4 polos a 30 Hz tiene un campo de…|900 rpm|1800 rpm|3600 rpm|450 rpm|120 × 30 ÷ 4.',
'El motor se conecta a los bornes…|U, V, W|R, S, T|PE|Entradas digitales|La red va en R, S, T.',
'Al apagar un variador, antes de tocar…|Esperas y compruebas que no haya tensión|Tocas enseguida|Desconectas la tierra|Frenas el motor con la mano|Los condensadores quedan cargados.',
'Si avisa sobretensión al frenar, lo primero es…|Alargar el tiempo de frenado|Acortar el tiempo de frenado|Quitar la tierra|Subir la frecuencia máxima|Al frenar el motor devuelve energía.',
'Un variador, frente a un contactor, además permite…|Cambiar la velocidad|Trabajar sin protección|Prescindir de la tierra|Medir aislamiento|Es su función principal.'
]);

mod('suave', N6, 'El arrancador suave', 'Sube la tensión poco a poco para que el arranque no golpee.', [
['Qué hace y qué no', `<p>Al arrancar directo, un motor toma varias veces su corriente normal y la máquina recibe un golpe. El <b>arrancador suave</b> usa unos interruptores electrónicos (tiristores) para subir la tensión en unos segundos. <b>No cambia la velocidad de trabajo</b>: cuando termina, el motor queda a tensión plena.</p><p>Muchos traen o usan un contactor de <b>bypass</b> que toma el paso una vez arrancado, para que la electrónica no se caliente.</p>`],
['Ajustes', `${tab(['Ajuste','Si queda mal'], [['Tensión inicial','Muy baja: el motor zumba y no arranca'], ['Tiempo de rampa','Muy largo: el motor se calienta'], ['Límite de corriente','Muy bajo: no alcanza a arrancar'], ['Parada suave','Útil en bombas para reducir el golpe de agua']])}<p>Al bajar la tensión, baja mucho la fuerza del motor (a la mitad de tensión, cerca de la cuarta parte). Por eso no sirve para todas las cargas pesadas.</p>${rev('el tipo de protección contra cortocircuito que exige el fabricante del arrancador.')}`],
['Cuál escoger', `${tab(['Necesito','Uso'], [['Solo prender y apagar un motor pequeño','Arranque directo'], ['Reducir el golpe de arranque, velocidad fija','Arrancador suave'], ['Cambiar la velocidad','Variador'], ['Motor preparado para trabajar en triángulo, carga liviana','También puede ser estrella-triángulo']])}`]
], [
'El arrancador suave…|Reduce el golpe de arranque pero no regula la velocidad|Regula la velocidad siempre|Reemplaza la tierra|Aumenta la corriente de arranque|La velocidad la regula un variador.',
'El contactor de bypass…|Toma el paso cuando termina el arranque|Invierte el giro|Mide aislamiento|Es el paro de emergencia|Evita calentar la electrónica.',
'Con la mitad de la tensión, la fuerza del motor queda cerca de…|La cuarta parte|La mitad|El doble|Igual|Varía con el cuadrado de la tensión.',
'Para cambiar la velocidad de una banda se usa…|Variador|Arrancador suave|Guardamotor|Piloto|El variador cambia la frecuencia.',
'Una rampa demasiado larga…|Calienta el motor|No tiene efecto|Cambia el giro|Quita una fase|El motor pasa mucho tiempo arrancando.'
]);

mod('plc', N6, 'Relé programable y PLC', 'Un pequeño computador que hace con programa lo que antes se hacía con cables.', [
['Qué es', `<p>Tiene <b>entradas</b> (botones, sensores), un <b>programa</b> y <b>salidas</b> que mandan contactores. Los relés programables (como LOGO! o Zelio) sirven para tareas pequeñas; un <b>PLC</b> para máquinas y procesos más grandes. Lee las entradas, resuelve el programa y actualiza las salidas, una y otra vez, muy rápido.</p><p>La <b>potencia no cambia</b>: breaker, contactor, térmico y motor siguen igual. Cambia el circuito de mando.</p>`],
['Marcha y paro en escalera', `<p>Cableado: marcha (NA) a la entrada I1; paro (NC) a I2; bobina del contactor en la salida Q1.</p><pre>  I1        I2
--] [--+---] [-----( Q1 )
       |
  Q1   |
--] [--+</pre><p>En el programa, I2 se dibuja como contacto <b>abierto</b> aunque el botón físico sea cerrado. ¿Por qué? Porque el botón NC sin oprimir ya está entregando señal: I2 vale 1. Al oprimirlo vale 0 y se corta. Y si se rompe el cable también vale 0: <b>el motor se detiene, que es lo seguro</b>.</p>`],
['Lo que no se le deja al programa', `<p>El <b>paro de emergencia</b> y el térmico deben cortar <b>con cables</b> (o con un relé de seguridad), no solo por programa. Además, las salidas aguantan poca corriente: para bobinas grandes se usa un relé intermedio.</p>${rev('el circuito de parada de emergencia y el nivel de seguridad que exige cada máquina.')}`]
], [
'Con un paro NC cableado a I2, en el programa se usa…|Contacto abierto de I2|Contacto cerrado de I2|No se usa|Una salida|Sin oprimir, I2 ya vale 1.',
'Al pasar de relés a PLC, la parte de potencia…|Sigue igual|Desaparece|Va dentro del PLC|No necesita térmico|El PLC maneja el mando.',
'El paro de emergencia debe…|Cortar con cables o relé de seguridad|Depender solo del programa|No existir|Ir a una salida|Debe funcionar aunque el PLC falle.',
'Si se rompe el cable de un paro NC, el motor…|Se detiene|Queda sin poder parar|Invierte el giro|Acelera|Por eso el paro es NC.',
'Las salidas de un relé programable…|Soportan poca corriente|Mueven cualquier motor|Son entradas|Reemplazan el breaker|Mandan bobinas, no motores.'
]);

mod('sensores', N6, 'Sensores y relés de vigilancia', 'Los ojos del tablero: detectan piezas, niveles y fallas de la red.', [
['Tres sensores comunes', `${tab(['Sensor','Detecta','Ejemplo'], [['Inductivo','Metal cercano','Posición de una pieza'], ['Capacitivo','Metal y no metal, líquidos','Nivel en un tanque plástico'], ['Fotoeléctrico','Que algo corta o refleja la luz','Cajas en una banda']])}`],
['Conectar un sensor de tres hilos', `${tab(['Color','Va a'], [['Café','+ de la fuente (por ejemplo 24 V)'], ['Azul','0 V'], ['Negro','Señal']])}<p>Un sensor <b>PNP</b> entrega positivo por el hilo negro cuando detecta; un <b>NPN</b> entrega 0 V. Debe coincidir con el tipo de entrada del PLC o relé. Comprueba el dibujo que viene en el sensor.</p>`],
['Relé de vigilancia de tensión', `<p>Mira la red y abre un contacto si <b>falta una fase</b>, si el orden de fases está cambiado, o si la tensión está muy alta o muy baja. Ese contacto se pone <b>en serie con el mando</b>, junto al 95-96 del térmico. Así el contactor cae antes de que el motor sufra. Es muy útil en bombas: protege contra girar al revés.</p>${rev('los límites de tensión y los tiempos que se ajustan en el relé.')}`]
], [
'Para detectar una pieza metálica cercana se usa un sensor…|Inductivo|De humo|Capacitivo de nivel únicamente|Térmico|El inductivo responde al metal.',
'En un sensor de tres hilos, la señal va en el hilo…|Negro|Café|Azul|Verde-amarillo|Café es + y azul es 0 V.',
'Un sensor PNP, al detectar, entrega…|Positivo|0 V|Alterna trifásica|Nada|El NPN entrega 0 V.',
'El contacto del relé de vigilancia va…|En serie con el circuito de mando|En serie con la tierra|En paralelo con el motor|Suelto|Así suelta el contactor.',
'Un relé de secuencia de fases evita que la bomba…|Gire al revés|Consuma agua|Se moje|Arranque con marcha|Vigila el orden de las fases.'
]);

mod('mantenimiento', N6, 'Mantenimiento de motores y tableros', 'Revisar antes de que falle, y sin exponerse.', [
['Qué se revisa', `${tab(['Revisión','Qué descubre'], [['Mirar y oler','Cables quemados, polvo, humedad'], ['Apretar bornes (sin tensión, al par del fabricante)','Conexiones flojas'], ['Pinza en cada fase','Sobrecarga o una fase distinta'], ['Termografía','Puntos que se calientan'], ['Megóhmetro','Aislamiento dañado']])}<p>Anota las medidas: un valor que empeora de una visita a otra avisa aunque todavía «pase».</p>`],
['Medir aislamiento', `<p>El <b>megóhmetro</b> aplica una tensión alta y mide cuánta resistencia hay entre los devanados y la carcasa. Se hace con el motor <b>sin tensión, desconectado del variador o arrancador</b>, y al terminar se descarga. Nunca se aplica a equipos electrónicos. Debe salir en megaohmios; un valor bajo indica humedad o daño.</p>${rev('la tensión de prueba y el valor mínimo aceptable, según el fabricante y la norma que aplique (por ejemplo IEEE 43).')}`],
['Arco eléctrico y bloqueo', `<p>Un <b>arco eléctrico</b> es una explosión de luz y calor dentro de un tablero, por una herramienta que cae o una falla. Puede quemar sin tocar nada. Por eso se trabaja <b>sin tensión</b>, con bloqueo y tarjeta personal (cada quien con su candado). Cuando hay que medir o hacer termografía con la puerta abierta, solo personal autorizado, con la ropa y protección que indique la evaluación del riesgo.</p>${rev('los elementos de protección personal para cada tablero.')}`],
['Motores más eficientes', `<p>Los motores se clasifican en <b>IE1, IE2, IE3, IE4</b>: a mayor número, menos energía perdida. Al reemplazar uno, revisa también la protección: un motor eficiente puede tener un pico de arranque mayor.</p>`]
], [
'El megóhmetro se usa con el motor…|Sin tensión y desconectado del variador|En marcha|Conectado al PLC|Con la red puesta|Aplica tensión alta que daña la electrónica.',
'Entre IE1 e IE3, pierde menos energía…|IE3|IE1|Son iguales|Ninguno|A mayor número, más eficiente.',
'Ante un tablero que debes intervenir, lo primero es…|Quitar tensión, bloquear y comprobar|Abrirlo energizado|Tocar con el dorso de la mano|Trabajar rápido|El arco puede quemar sin contacto.',
'La termografía ayuda a encontrar…|Conexiones que se calientan|El orden de fases|La versión del PLC|La potencia de la placa|Una conexión floja genera calor.',
'El candado de bloqueo…|Es personal de quien trabaja|Lo comparte todo el turno|Se quita cuando haga falta por otro|No es necesario|Nadie más debe poder energizar.'
]);

mod('colombia', N6, 'Trabajar como electricista en Colombia', 'Qué papeles y normas te van a pedir.', [
['Matrícula', `<p>Muchas ofertas piden la <b>matrícula del CONTE</b> (Consejo Nacional de Técnicos Electricistas), que permite ejercer como técnico electricista. Tiene clases según lo que puedes hacer. Algunas ofertas aceptan la de CONALTEL o la de Copnia según el cargo. Un curso como este <b>no la reemplaza</b>.</p>${rev('qué clase de matrícula corresponde a cada trabajo y los requisitos vigentes, directamente en el CONTE.')}`],
['Normas que se nombran', `${tab(['Norma','De qué trata'], [['RETIE (Resolución 40117 de 2024, modificada en 2025 y 2026)','Reglamento obligatorio de instalaciones eléctricas'], ['NTC 2050','Código eléctrico colombiano; la sección 430 trata motores'], ['Resolución 4272 de 2021','Trabajo en alturas'], ['Resolución 5018 de 2019','Seguridad y salud en trabajos del sector eléctrico']])}<p>Las normas cambian. Antes de firmar o decidir algo, abre el texto vigente en la entidad que la expide.</p>${rev('las modificaciones vigentes del RETIE y a qué trabajos aplica cada resolución.')}`],
['Lo que piden las ofertas', `<p>En las ofertas revisadas en diciembre de 2026 se repiten: armar y cablear <b>tableros</b>, leer planos, <b>variadores</b>, <b>PLC</b> y pantallas de operador, algo de neumática y manejo de instrumentos. Es una guía, no una estadística.</p>`]
], [
'La matrícula de técnico electricista la expide…|El CONTE|La CRC|Cisco|La ANE|Es el consejo de técnicos electricistas.',
'Este curso…|No reemplaza la matrícula|Da la matrícula|Permite firmar diseños|Es un título oficial|Es material de estudio.',
'La sección de la NTC 2050 sobre motores es la…|430|110|700|250|Se usa para cálculo de protecciones.',
'El reglamento obligatorio de instalaciones eléctricas es…|RETIE|RITEL|RFC|TIA-568|RITEL es de telecomunicaciones.',
'Antes de aplicar una norma conviene…|Revisar la versión vigente|Usar la más vieja|Guiarse por un video|No leerla|Las resoluciones se modifican.'
]);
})();
