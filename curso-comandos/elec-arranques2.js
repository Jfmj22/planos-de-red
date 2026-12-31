/* Los 20 arranques: mando, explicación, fallas y preguntas. */
(() => {
const { na, nc, o, c, arranque } = window.Arr;
const N7 = '9. Arranques monofásicos paso a paso', N8 = '10. Arranques trifásicos paso a paso';
const E = () => nc('S0','11-12'), P = () => nc('S1','11-12'), M = () => na('S2','13-14'), sello = (k='K1', t='13-14') => na(k, t);
const marcha = (k = 'K1') => o(M(), sello(k));
const T = () => nc('F1','95-96'), falla = () => [na('F1','97-98'), c('H3')];
const luces = () => [[na('K1','23-24'), c('H1')], [nc('K1','31-32'), c('H2')]];
const gira = (k, n = 'El motor') => s => s[k] ? `${n} está en marcha` : `${n} está detenido`;

const revision = `<p><b>Antes de energizar:</b> revisa cable por cable contra el diagrama, aprieta los bornes, comprueba con el multímetro que no haya corto entre fase y neutro y prueba primero <b>solo el mando</b>, con la fuerza abajo.</p>`;

function modulo(x) {
  const def = { id:x.id, mando:x.mando, fuerza:x.fuerza, estado:x.estado, sel:x.sel, v:x.v };
  arranque(def);
  const usados = [...new Set([...def.red.contactos.map(q => q.d), ...def.red.cargas.map(q => q.c)])];
  const piezas = ['Breaker de fuerza y breaker de mando', `Motor ${x.n === N7 ? 'monofásico (120 V)' : 'trifásico'} y tierra`]
    .concat(usados.map(d => d === 'SA' ? 'Selector SA de dos posiciones' : window.Arr.APARATOS[d].n));
  if (x.fuerza[1] && x.fuerza[1].f && !usados.includes('F1')) piezas.push('Relé térmico');
  const sim = `<div data-arr="${x.id}" data-ver="sim"></div>`;
  mod(x.id, x.n, x.t, x.simple, [
    ['Para qué sirve y cómo funciona', `<p>${x.uso}</p><ol>${x.pasos.map(p => `<li>${p}</li>`).join('')}</ol>`],
    ['Materiales', `<ul>${piezas.map(p => `<li>${p}</li>`).join('')}</ul>`],
    ['Diagrama de fuerza', `<p>Es el camino de la corriente grande hasta el motor. Los números son los bornes. Desliza a los lados si no cabe.</p><div data-arr="${x.id}" data-ver="fuerza"></div>`],
    ['Diagrama de mando y simulador', `<p>Toca los botones. En rojo se ve por dónde llega la fase. Los pulsadores actúan como un toque: se oprimen y se sueltan solos.</p>${sim}`],
    ['Cableado del mando, cable por cable', `<p>Cada círculo es un borne. Avanza con «Siguiente cable» y conecta en ese orden. Los colores del dibujo (rojo fase y control, azul neutro) solo sirven para distinguir; en el tablero usa los del RETIE.</p><div data-arr="${x.id}" data-ver="cable"></div>${revision}`],
    ['Si no funciona', `${tab(['Qué pasa','Qué revisar'], x.fallas)}${rev(x.rev || 'calibre de conductores, protecciones, ajuste del térmico y puesta a tierra según la placa del motor y la NTC 2050, sección 430.')}`]
  ], x.q);
}

/* ---------- monofásicos ---------- */
modulo({ id:'a01', n:N7, t:'1. Directo con marcha, paro y emergencia', simple:'Un botón arranca, otro detiene y el de hongo corta todo en una urgencia.',
  uso:'Es el arranque más sencillo: para una bomba pequeña, un ventilador o un esmeril. El motor recibe toda la tensión de una vez.',
  pasos:['En reposo el contactor está suelto.','Al oprimir <b>S2</b> la fase llega a la bobina y entra K1.','El contacto 13-14 de K1 queda en paralelo con S2: es el <b>sello</b>, y el motor sigue al soltar.','<b>S1</b> abre el camino y K1 cae.','<b>S0</b> (hongo) hace lo mismo, pero queda trabado: hay que soltarlo antes de volver a arrancar.'],
  mando:[E(), P(), marcha(), c('K1')], fuerza:['m1'], estado:gira('K1'),
  fallas:[['No arranca','Breaker de mando, hongo trabado, continuidad en S1 (11-12) y bobina A1-A2.'],['Arranca y se apaga al soltar','El sello: K1 13-14 en paralelo con S2.'],['No se detiene','S1 puenteado o mal conectado (debe ser NC).'],['El contactor entra y el motor no gira','Fuerza: Q1, polos de K1, cables U1-U2.']],
  rev:'este circuito no tiene relé térmico: solo se acepta si el motor trae protección térmica propia u otro dispositivo que cumpla la NTC 2050.',
  q:['¿Qué contacto hace que el motor siga al soltar S2?|K1 13-14 en paralelo con S2|El paro S1|El hongo S0|La bobina A1-A2|Es el sello.','¿Cómo es el contacto del botón de paro?|Normalmente cerrado|Normalmente abierto|No tiene contacto|De dos fases|NC: si se daña o se suelta un cable, el motor para.','El hongo de emergencia se conecta…|En serie, antes de todo|En paralelo con marcha|Al neutro después de la bobina|En el motor|Así corta todo el mando.','Sin sello, el motor…|Solo gira mientras oprimes marcha|No arranca nunca|Gira al revés|Se quema|Nada mantiene la bobina.'] });

modulo({ id:'a02', n:N7, t:'2. Directo con relé térmico', simple:'El mismo arranque, ahora protegido contra sobrecarga.',
  uso:'Es lo que se debe usar cuando el motor puede forzarse: si toma demasiada corriente durante un rato, el térmico lo saca.',
  pasos:['La fase pasa primero por el contacto <b>95-96</b> del térmico.','Marcha, paro y sello funcionan como en el arranque 1.','Con sobrecarga, F1 abre 95-96 y K1 cae; además cierra <b>97-98</b> y prende el piloto amarillo.','Al rearmar, el motor <b>no</b> arranca solo: hay que oprimir marcha.','En monofásico la corriente se hace pasar por los tres polos del térmico, para que trabaje bien.'],
  mando:o([T(), E(), P(), marcha(), c('K1')], falla()), fuerza:['m1', { f:1 }], estado:(k, s) => s.est.F1 ? 'Térmico disparado' : gira('K1')(k),
  fallas:[['Dispara al arrancar','Ajuste del térmico frente a la corriente de placa; carga trabada.'],['No arranca y el piloto amarillo está encendido','El térmico está disparado: busca la causa y rearma.'],['Dispara sin motivo aparente','Bornes flojos, tensión baja o puente mal puesto entre los polos.'],['El piloto no prende al disparar','Contacto 97-98 y lámpara.']],
  q:['El contacto 95-96 del térmico es…|NC, en serie con el mando|NA, en paralelo con marcha|De fuerza|Del motor|Al disparar abre y cae K1.','El térmico protege contra…|Sobrecarga|Cortocircuito|Rayos|Fuga a tierra|El cortocircuito lo cubre el breaker o fusible.','¿Con qué corriente se ajusta?|La nominal de la placa del motor|La del breaker|La de arranque|El máximo del relé|Se protege ese motor.','En monofásico la corriente pasa por los tres polos para…|Que el relé trabaje equilibrado y no dispare mal|Subir la tensión|Invertir el giro|Ahorrar cable|Muchos térmicos detectan polos sin corriente.'] });

modulo({ id:'a03', n:N7, t:'3. Temporizador digital y señalización', simple:'El motor trabaja en el horario programado y tres pilotos dicen cómo está.',
  uso:'Riego, iluminación de avisos o una bomba que solo debe trabajar a ciertas horas.',
  pasos:['El temporizador digital <b>RH</b> se alimenta siempre con fase y neutro.','En la hora programada cierra su contacto 3-4 y entra K1.','Verde: motor en marcha. Rojo: detenido. Amarillo: disparó el térmico.','El hongo de emergencia manda sobre el horario.'],
  mando:o([c('RH')], [T(), E(), o([na('RH','3-4'), c('K1')], ...luces())], falla()), fuerza:['m1', { f:1 }], estado:(k, s) => s.est.F1 ? 'Térmico disparado' : gira('K1')(k),
  fallas:[['No arranca a la hora','Reloj del temporizador, modo AUTO y contacto 3-4.'],['Queda siempre encendido','Modo manual del temporizador.'],['No prende el rojo','Contacto 31-32 de K1 y lámpara.'],['El temporizador se borra','Batería interna.']],
  rev:'los números de borne del temporizador cambian según la marca: sigue su hoja de datos.',
  q:['El piloto rojo (detenido) se conecta con un contacto de K1…|NC|NA|De fuerza|Ninguno|Se enciende cuando K1 está suelto.','El temporizador digital necesita…|Alimentación permanente y su contacto de salida|Solo un contacto|Tres fases siempre|Un condensador|Sin alimentación no cuenta la hora.','El piloto amarillo se alimenta por…|97-98 del térmico|95-96|13-14 de K1|A1-A2|Cierra al disparar.','Si el hongo está oprimido y llega la hora…|El motor no arranca|Arranca igual|Arranca despacio|Gira al revés|El hongo está en serie antes del temporizador.'] });

modulo({ id:'a04', n:N7, t:'4. Dos motores en secuencia', simple:'Arranca el primero y unos segundos después el segundo.',
  uso:'Cuando dos motores no deben arrancar juntos para no sumar sus picos de corriente, o cuando uno prepara el trabajo del otro.',
  pasos:['S2 mete K1 (motor 1) y energiza el temporizador KT.','K1 se sella con 13-14.','Al cumplirse el tiempo, KT 15-18 mete K2 (motor 2).','S1 o el hongo sueltan todo. Si dispara cualquiera de los dos térmicos, paran los dos.'],
  mando:[nc('F1','95-96'), nc('F2','95-96'), E(), P(), marcha(), o([c('K1')], [c('KT')], [na('KT','15-18'), c('K2')])], fuerza:['m2', { f:1 }], estado:k => `Motor 1 ${k.K1 ? 'en marcha' : 'detenido'} · Motor 2 ${k.K2 ? 'en marcha' : 'detenido'}`,
  fallas:[['Arranca el 1 y nunca el 2','KT: alimentación, tiempo ajustado y contacto 15-18.'],['Arrancan juntos','Tiempo en cero o función equivocada del temporizador.'],['No arranca ninguno','Los dos térmicos están en serie: revisa ambos.']],
  q:['¿Quién mete el segundo motor?|El contacto 15-18 del temporizador|El botón de marcha|El térmico|El breaker|Es un contacto retardado.','Temporizador «al energizar» significa que…|Cuenta desde que recibe tensión|Cuenta al apagarse|No cuenta|Parpadea|Es el on-delay.','Si dispara F2…|Paran los dos motores|Para solo el 2|No pasa nada|Arranca el 1 otra vez|Está en serie con todo el mando.','Arrancar en secuencia ayuda a…|No sumar los picos de arranque|Subir la tensión|Gastar más|Invertir el giro|Cada pico pasa antes del siguiente.'] });

const manualAuto = (sensores) => [T(), E(), o([na('SA','13-14','M'), P(), marcha(), c('K1')], [na('SA','23-24','A'), ...sensores, c('K1')])];
const SEL = { v:['M','A'], n:{ M:'Selector: Manual', A:'Selector: Automático' } };
const autom = ({ id, n, num, que, simple, uso, sensores, v, fallas, rv, q }) => modulo({ id, n, t:`${num}. Manual y automático con ${que}`, simple, uso,
  pasos:['El selector <b>SA</b> escoge el modo.','En <b>manual</b> mandan S2 y S1, con sello.',`En <b>automático</b> manda ${que}: cuando su contacto cierra, entra K1; cuando abre, cae.`,'El térmico y el hongo protegen en los dos modos.'],
  mando:manualAuto(sensores), sel:SEL, v, fuerza:[n === N7 ? 'm1' : 't1', { f:1 }], estado:(k, s) => s.est.F1 ? 'Térmico disparado' : gira('K1')(k),
  fallas:[['En manual funciona y en automático no', `El contacto de ${que} y el borne 23-24 del selector.`],['Entra y sale muy seguido','Rango o diferencial del sensor mal ajustado.'],...fallas], rev:rv, q });

/* los sensores se muestran como estados que se cambian a mano en el simulador */
const APA = window.Arr.APARATOS;
Object.assign(APA, {
  B1:{ n:'Sensor B1', k:'estado', v:['Sin señal','Con señal'] }, B2:{ n:'Sensor B2', k:'estado', v:['Sin señal','Con señal'] }
});

autom({ id:'a05', n:N7, num:5, que:'flotador', simple:'La bomba llena el tanque sola o la mandas a mano.', uso:'El caso típico de la motobomba: un flotador en el tanque alto y otro en la cisterna, para que la bomba no trabaje en seco.',
  sensores:[na('B1','1-2'), na('B2','1-2')], v:{ B1:['Tanque alto lleno','Tanque alto vacío'], B2:['Cisterna vacía','Cisterna con agua'] },
  fallas:[['La bomba trabaja en seco','Flotador de la cisterna: en manual no protege.']], rv:'el flotador en un tanque debe ser apto para agua y no conducir más corriente de la que soporta; revisa si se necesita mando a muy baja tensión.',
  q:['Los dos flotadores van en serie para que…|La bomba arranque solo si falta arriba y hay agua abajo|Arranque dos veces|Gire al revés|Se ahorre un cable|Serie significa «los dos».','En manual, el flotador…|No interviene|Manda igual|Detiene siempre|Invierte la bomba|Son caminos separados.','¿Qué dispositivo escoge el modo?|El selector|El térmico|El contactor|El breaker|Manual o automático.','El flotador manda…|La bobina del contactor, no el motor directo|El motor directo siempre|El neutro del motor|La tierra|El contactor lleva la corriente grande.'] });

autom({ id:'a06', n:N7, num:6, que:'presostato', simple:'Mantiene la presión de un compresor o un equipo de agua.', uso:'Compresores de aire y equipos de presión: arrancan cuando la presión baja y paran cuando sube.',
  sensores:[na('B1','1-2')], v:{ B1:['Presión suficiente','Presión baja'] }, fallas:[['No para nunca','Fuga en la tubería o presostato mal ajustado. Verifica la válvula de alivio.']], rv:'la presión de corte debe estar por debajo de la válvula de seguridad del equipo; el presostato no la reemplaza.',
  q:['El presostato reacciona a…|La presión|La temperatura|El nivel|La luz|Su contacto cambia con la presión.','Si arranca y para a cada rato se revisa…|El diferencial de presión y las fugas|El color del cable|El piloto|El neutro|El diferencial separa arranque y parada.','La válvula de seguridad…|Sigue siendo obligatoria|Sobra si hay presostato|Es el térmico|Es el contactor|Protege aunque el control falle.','En automático, ¿quién mete K1?|El presostato|El botón de marcha|El térmico|El hongo|El pulsador queda en la rama manual.'] });

modulo({ id:'a07', n:N7, t:'7. Arranque retardado con sirena', simple:'Primero avisa, después arranca.',
  uso:'Bandas, mezcladoras o cualquier máquina que puede lastimar a quien esté cerca: la sirena avisa antes de moverse.',
  pasos:['S2 mete el relé auxiliar <b>KA</b>, que se sella.','KA alimenta el temporizador KT y la sirena.','Al cumplirse el tiempo, KT 15-16 calla la sirena y KT 15-18 mete K1.','S1 o el hongo anulan el arranque en cualquier momento.'],
  mando:[T(), E(), P(), marcha('KA'), o([c('KA')], [c('KT')], [nc('KT','15-16'), c('BZ')], [na('KT','15-18'), c('K1')])], fuerza:['m1', { f:1 }], estado:k => k.K1 ? 'El motor está en marcha' : k.BZ ? 'Sirena sonando: va a arrancar' : 'El motor está detenido',
  fallas:[['Suena y no arranca','KT 15-18 y bobina de K1.'],['Arranca sin avisar','Sirena o contacto 15-16.'],['Hay que dejar oprimido el botón','Sello de KA (13-14).']],
  q:['¿Por qué se usa el relé auxiliar KA?|Para sellar el mando antes de que entre K1|Para alimentar el motor|Para invertir|Para proteger|K1 todavía no puede sellar porque no ha entrado.','La sirena se calla con…|KT 15-16 al cumplirse el tiempo|S1 solamente|El térmico|K1 de fuerza|Contacto NC retardado.','El aviso sirve para…|Que la gente se retire|Ahorrar energía|Calentar el motor|Proteger el cable|Es una medida de seguridad.','Si oprimes paro durante el aviso…|El motor no arranca|Arranca igual|Suena para siempre|Gira al revés|Cae KA y se reinicia todo.'] });

autom({ id:'a08', n:N7, num:8, que:'termostato', simple:'Un ventilador que prende solo cuando hace calor.', uso:'Extractores y ventiladores de cuartos de equipos, tableros o bodegas.',
  sensores:[na('B1','1-2')], v:{ B1:['Temperatura normal','Temperatura alta'] }, fallas:[['No prende con calor','Punto de ajuste y ubicación del sensor.']],
  q:['El termostato de ventilación cierra cuando…|La temperatura sube|La presión baja|Se vacía el tanque|Se va la luz|Así pide ventilación.','El sensor debe ubicarse…|Donde represente la temperatura que se quiere controlar|Junto a la ventana siempre|Dentro del motor de otra máquina|En el piso de afuera|Mal ubicado manda mal.','En manual el ventilador se apaga con…|S1|El termostato|El piloto|El neutro|Rama manual con paro.','¿Qué protege al motor en automático?|El térmico F1|El termostato|El selector|La sirena|F1 está antes de los dos modos.'] });

modulo({ id:'a09', n:N7, t:'9. Con guardamotor', simple:'Un solo aparato protege contra sobrecarga y cortocircuito.',
  uso:'Reemplaza el conjunto breaker de motor más térmico: ocupa menos espacio y se ajusta a la corriente del motor.',
  pasos:['El guardamotor <b>Q1</b> va en la fuerza.','Su contacto auxiliar 13-14 está cerrado mientras Q1 está armado y abre al disparar.','Marcha, paro y sello mandan K1.','Si Q1 dispara, K1 cae y no vuelve a entrar solo al rearmar.'],
  mando:[na('Q1','13-14'), P(), marcha(), o([c('K1')], [c('H1')])], fuerza:['m1', { guarda:1 }], estado:(k, s) => !s.est.Q1 ? 'Guardamotor disparado' : gira('K1')(k),
  fallas:[['No arranca','Q1 armado y bloque auxiliar bien montado.'],['Dispara al arrancar','Ajuste por debajo de la placa o carga trabada.'],['Dispara de inmediato','Cortocircuito en cables o motor: mide antes de rearmar.']],
  rev:'usar un guardamotor trifásico en monofásico (haciendo pasar la corriente por los tres polos) depende del fabricante; verifícalo, igual que su capacidad de corte.',
  q:['El guardamotor protege contra…|Sobrecarga y cortocircuito|Solo sobrecarga|Solo cortocircuito|Solo sobretensión|Tiene disparo térmico y magnético.','Su contacto auxiliar en el mando sirve para…|Soltar el contactor si dispara|Invertir el giro|Sellar|Prender la sirena|El mando se entera del disparo.','Se ajusta a…|La corriente de placa|La potencia en HP|La tensión|La corriente de arranque|Igual que un térmico.','Si dispara apenas se arma, primero…|Se busca el cortocircuito|Se sube el ajuste al máximo|Se puentea|Se ignora|Nunca se fuerza una protección.'] });

modulo({ id:'a10', n:N7, t:'10. Protegido con flujostato', simple:'Si la bomba no mueve agua, se detiene sola.',
  uso:'Protege bombas contra trabajo en seco o tubería tapada usando un interruptor de flujo.',
  pasos:['Al arrancar todavía no hay flujo: por eso KT 15-16 (cerrado) puentea el flujostato unos segundos.','K1 entra, se sella y energiza el temporizador con 23-24.','Cumplido el tiempo, KT 15-16 abre y queda mandando el flujostato <b>B1</b>.','Sin flujo, K1 cae. Hay que volver a oprimir marcha.'],
  mando:o([T(), E(), P(), o(nc('KT','15-16'), na('B1','1-2')), marcha(), c('K1')], [sello('K1','23-24'), c('KT')]), fuerza:['m1', { f:1 }], v:{ B1:['No hay flujo','Hay flujo'] }, estado:gira('K1'),
  fallas:[['Arranca y se apaga a los segundos','No hay flujo: bomba cebada, válvulas abiertas, flujostato en el sentido correcto.'],['Nunca se apaga en seco','Temporizador puenteado o flujostato pegado.'],['No alcanza a detectar','Aumenta el tiempo de arranque o ajusta la paleta.']],
  rev:'el tiempo de puenteo depende de la bomba: debe ser corto para no trabajar en seco.',
  q:['¿Por qué se puentea el flujostato al arrancar?|Porque todavía no hay flujo|Para gastar menos|Para invertir|Porque está dañado|Sin el puente nunca arrancaría.','El puente lo quita…|KT 15-16 al cumplirse el tiempo|El paro|El térmico|El operario|Contacto NC retardado.','El flujostato protege la bomba contra…|Trabajar en seco|Rayos|Sobretensión|Fuga a tierra|Sin agua se daña el sello.','Después de caer por falta de flujo…|Hay que oprimir marcha otra vez|Arranca sola siempre|Se invierte|Se rearma el térmico|El sello se perdió.'] });

/* ---------- trifásicos ---------- */
modulo({ id:'a11', n:N8, t:'11. Directo con marcha, paro y emergencia', simple:'El arranque trifásico base, con térmico y pilotos.',
  uso:'El arranque más común en industria para motores pequeños y medianos.',
  pasos:['Las tres fases pasan por Q1, K1 y F1 hasta U1, V1, W1.','El mando toma una fase y el neutro, con su propio breaker.','Sello, paro y emergencia funcionan como en monofásico.','Si gira al revés, se intercambian dos fases (con todo sin tensión).'],
  mando:o([T(), E(), P(), marcha(), c('K1')], ...luces(), falla()), fuerza:['t1'], estado:(k, s) => s.est.F1 ? 'Térmico disparado' : gira('K1')(k),
  fallas:[['Zumba y no arranca','Falta una fase: mide en la entrada y salida de cada aparato.'],['Gira al revés','Intercambiar dos fases.'],['Dispara el térmico','Ajuste, carga, tensión desbalanceada.'],['No sella','K1 13-14.']],
  rev:'la bobina y los pilotos deben ser de la tensión del mando (aquí 120 V). Con red sin neutro se usa bobina de 220 V o transformador de mando.',
  q:['Para invertir el giro se…|Intercambian dos fases|Cambia el neutro|Cambia la tierra|Invierte la bobina|Cambia la secuencia.','El mando lleva su propio breaker para…|Protegerlo y poder probarlo aparte|Alimentar el motor|Invertir|Subir tensión|Es una buena práctica.','U1, V1, W1 son…|Los bornes del motor|Los pilotos|Los bornes de la bobina|Las fases de entrada del breaker|Ahí llegan las tres fases.','Un motor que zumba sin girar suele indicar…|Falta de una fase o eje trabado|Demasiado neutro|Piloto quemado|Exceso de tierra|Se apaga de inmediato y se revisa.'] });

const inversion = (id, num, limites) => modulo({ id, n:N8, t:`${num}. Inversión de giro${limites ? ' con finales de carrera' : ''}`, simple:limites ? 'Va y viene, y se detiene solo al llegar a cada extremo.' : 'Un botón para cada sentido, sin que puedan entrar los dos.',
  uso:limites ? 'Puertas corredizas, puentes grúa y carros que deben parar en los extremos.' : 'Elevadores, bandas reversibles y puertas.',
  pasos:['S2 mete K1 (adelante) y S3 mete K2 (atrás), cada uno con su sello.','El <b>enclavamiento</b>: cada bobina pasa por el contacto NC 21-22 del otro contactor.','K2 conecta el motor con L1 y L3 cruzadas.','Para cambiar de sentido primero se oprime paro.'].concat(limites ? ['<b>B1</b> y <b>B2</b> son finales de carrera NC: al llegar al extremo abren y detienen ese sentido; el contrario sigue disponible.'] : []),
  mando:[T(), E(), P(), o([o(M(), sello('K1')), ...(limites ? [nc('B1','11-12')] : []), nc('K2','21-22'), c('K1')], [o(na('S3','13-14'), na('K2','13-14')), ...(limites ? [nc('B2','11-12')] : []), nc('K1','21-22'), c('K2')])],
  fuerza:['inv'], v:limites ? { B1:['Final adelante libre','Llegó al final adelante'], B2:['Final atrás libre','Llegó al final atrás'] } : null,
  estado:k => k.K1 ? 'Girando ADELANTE' : k.K2 ? 'Girando ATRÁS' : 'El motor está detenido',
  fallas:[['Dispara el breaker al invertir','Falla el enclavamiento: revisa los 21-22. Usa además enclavamiento mecánico.'],['Gira igual en los dos sentidos','K2 no cruza dos fases.'],limites ? ['No se detiene en el extremo','Final de carrera cambiado de lado o usado el contacto NA.'] : ['Un sentido no sella','El 13-14 de ese contactor.']],
  rev:'el enclavamiento eléctrico debe acompañarse de enclavamiento mecánico; en puertas y elevación se requieren además protecciones de seguridad propias.',
  q:['El enclavamiento evita…|Que K1 y K2 entren a la vez|Que dispare el térmico|Que se prenda el piloto|Que gire|Los dos juntos hacen un cortocircuito entre fases.','Se hace con…|El contacto NC del otro contactor|El contacto NA propio|El botón de marcha|El neutro|21-22.','K2 invierte porque…|Cruza dos fases|Cambia el neutro|Baja la tensión|Usa condensador|L1 y L3 cambian de lugar.',limites ? 'Un final de carrera se usa aquí como contacto…|NC en la rama de su sentido|NA en paralelo con marcha|De fuerza|En el neutro|Al llegar abre y detiene.' : 'Para pasar de adelante a atrás…|Se oprime paro y luego el otro sentido|Se oprimen ambos|Se sube el térmico|Se quita el neutro|El enclavamiento impide el cambio directo.'] });
inversion('a12', 12, false);

modulo({ id:'a13', n:N8, t:'13. Estrella–triángulo', simple:'Arranca suave en estrella y pasa a triángulo para trabajar.',
  uso:'Reduce la corriente de arranque a cerca de un tercio en motores grandes que pueden arrancar con poca carga.',
  pasos:['S2 mete K1 (línea), que se sella, y energiza KT.','Por KT 15-16 entra K2 (<b>estrella</b>) y el motor arranca con menos corriente.','Cumplido el tiempo, KT 15-16 suelta K2 y KT 15-18 mete K3 (<b>triángulo</b>).','K2 y K3 están enclavados: nunca juntos.','El motor debe tener seis puntas y su conexión en triángulo debe ser para la tensión de la red.','En este diagrama F1 queda en serie con los devanados, así que se ajusta a la corriente de placa en triángulo × 0,58.'],
  mando:[T(), E(), P(), marcha(), o([c('K1')], [c('KT')], [nc('KT','15-16'), nc('K3','21-22'), c('K2')], [na('KT','15-18'), nc('K2','21-22'), c('K3')])], fuerza:['yd'],
  estado:k => k.K1 && k.K3 ? 'En marcha en TRIÁNGULO' : k.K1 && k.K2 ? 'Arrancando en ESTRELLA' : 'El motor está detenido',
  fallas:[['Dispara al pasar a triángulo','Orden de las puntas W2-U2-V2 o sentido de giro distinto entre estrella y triángulo.'],['Nunca pasa a triángulo','KT 15-18 y bobina de K3.'],['No arranca con carga','El par en estrella es cerca de un tercio: este método no sirve para esa carga.']],
  rev:'el ajuste del térmico cambia según dónde se instale (línea o fase del triángulo); la pausa entre estrella y triángulo y el calibre de los contactores también se deben verificar.',
  q:['En estrella la corriente de línea es cerca de…|Un tercio de la de arranque en triángulo|El doble|Igual|Cero|Por eso se usa.','K2 y K3 juntos causarían…|Un cortocircuito|Giro inverso suave|Ahorro|Nada|Por eso se enclavan.','El motor necesita…|Seis puntas disponibles|Dos puntas|Condensador|Escobillas|Los dos extremos de cada devanado.','Una placa 220Δ/380Y en red de 220 V…|Sí sirve para estrella-triángulo|No sirve|Solo en monofásico|Solo sin térmico|Trabaja en triángulo a 220.'] });

modulo({ id:'a14', n:N8, t:'14. Falta de fase y temporizador digital', simple:'Trabaja por horario y se protege si se pierde una fase.',
  uso:'Bombas y equipos que trabajan sin nadie al lado, donde perder una fase quemaría el motor.',
  pasos:['El relé <b>FR</b> vigila las tres fases y cierra 15-18 cuando están bien.','El temporizador <b>RH</b> cierra su contacto en el horario programado.','Los dos, más el térmico y el hongo, deben dar permiso para que entre K1.','Si falta una fase, FR abre y K1 cae. Al volver las fases dentro del horario, arranca solo.'],
  mando:o([c('RH')], [na('FR','15-18'), T(), E(), o([na('RH','3-4'), c('K1')], ...luces())], falla()), fuerza:['t1', { fr:1 }], estado:(k, s) => !s.est.FR ? 'Falta una fase: motor detenido' : s.est.F1 ? 'Térmico disparado' : gira('K1')(k),
  fallas:[['No arranca','Luz del relé FR: tensión, secuencia o ajuste.'],['FR dispara sin falta real','Ajuste de tensión o desbalance muy sensible.'],['No arranca a la hora','Programación del temporizador.']],
  rev:'este circuito arranca solo al volver la tensión: solo es aceptable si eso no pone en riesgo a nadie; en ese caso se advierte con un letrero.',
  q:['El relé de falta de fase protege contra…|Trabajar con dos fases|Cortocircuito|Fuga a tierra|Exceso de neutro|Con dos fases el motor se recalienta.','Su contacto se conecta…|En serie con el mando|En el motor|En paralelo con la bobina|A la tierra|Da o quita el permiso.','El contacto 15-18 está cerrado cuando…|Las fases están completas|Falta una fase|No hay tensión|El motor para|Permiso activo.','Un equipo que arranca solo debe…|Tener aviso y no poner en riesgo a nadie|No tener protección|Quedar sin tapa|Usar cable más delgado|Es un punto de seguridad.'] });

modulo({ id:'a15', n:N8, t:'15. Dos motores en secuencia', simple:'El segundo motor trifásico arranca unos segundos después.',
  uso:'Líneas de bandas, ventilador y extractor, o bombas que deben entrar escalonadas.',
  pasos:['S2 mete K1 y energiza KT; K1 se sella.','Cumplido el tiempo, KT 15-18 mete K2.','Cada motor tiene su térmico y ambos térmicos cortan todo el mando.','Los pilotos verde y azul indican cada motor.'],
  mando:[nc('F1','95-96'), nc('F2','95-96'), E(), P(), marcha(), o([c('K1')], [c('KT')], [na('KT','15-18'), c('K2')], [na('K1','23-24'), c('H1')], [na('K2','23-24'), c('H4')])], fuerza:['t2'], estado:k => `Motor 1 ${k.K1 ? 'en marcha' : 'detenido'} · Motor 2 ${k.K2 ? 'en marcha' : 'detenido'}`,
  fallas:[['El 2 no arranca','KT y bobina K2.'],['Un motor gira al revés','Intercambia dos fases solo en ese motor.'],['No arranca ninguno','Térmicos F1 y F2 en serie.']],
  q:['Cada motor lleva su térmico porque…|Cada uno tiene su corriente|Es adorno|El breaker no existe|Así gira más rápido|Un solo térmico no protege dos motores.','El retardo lo da…|El temporizador KT|El térmico|El piloto|El hongo|Al energizar.','Si el motor 2 gira al revés…|Se cambian dos fases en ese motor|Se cambia el mando|Se cambia el térmico|Se quita el neutro|Solo afecta a M2.','S1 detiene…|Los dos motores|Solo el primero|Solo el segundo|Ninguno|Está antes de todas las ramas.'] });

autom({ id:'a16', n:N8, num:16, que:'flotador', simple:'Motobomba trifásica manual o automática.', uso:'Bombas de edificios y fincas con tanque alto y cisterna.',
  sensores:[na('B1','1-2'), na('B2','1-2')], v:{ B1:['Tanque alto lleno','Tanque alto vacío'], B2:['Cisterna vacía','Cisterna con agua'] }, fallas:[['Bombea poco después de una reparación','Sentido de giro invertido.']],
  q:['Después de cambiar la conexión de una bomba trifásica se verifica…|El sentido de giro|El color del tanque|El piloto del vecino|La hora|Al revés bombea mal.','En automático la bomba arranca si…|Falta agua arriba y hay en la cisterna|El tanque está lleno|No hay cisterna|Se oprime paro|Dos flotadores en serie.','El térmico actúa…|En los dos modos|Solo en manual|Solo en automático|Nunca|Está antes del selector.','El selector tiene un contacto para…|Cada modo|El motor|La tierra|El neutro|13-14 manual y 23-24 automático.'] });

inversion('a17', 17, true);

autom({ id:'a18', n:N8, num:18, que:'presostato', simple:'Compresor o equipo de presión trifásico.', uso:'Compresores de taller y equipos hidroneumáticos.',
  sensores:[na('B1','1-2')], v:{ B1:['Presión suficiente','Presión baja'] }, fallas:[['Cuesta arrancar con presión','Válvula de descarga del compresor.']], rv:'la válvula de seguridad del recipiente es obligatoria y no la reemplaza el presostato.',
  q:['El compresor para automáticamente cuando…|La presión llega al valor de corte|Se oprime marcha|Falta el neutro|El piloto se prende|El presostato abre.','El hongo en automático…|También detiene|No hace nada|Invierte|Sella|Está antes del selector.','Arrancar y parar a cada momento…|Calienta motor y contactor|Es normal siempre|Ahorra mucho|Sube la presión sola|Se revisan fugas y diferencial.','La rama manual tiene…|Paro, marcha y sello|Solo presostato|Solo neutro|Solo térmico|Como un directo.'] });

modulo({ id:'a19', n:N8, t:'19. Principal y reserva', simple:'Dos motores: escoges cuál trabaja y el otro queda listo.',
  uso:'Donde no se puede parar mucho: bombeo, ventilación. Si uno falla, se pasa al otro y así además se reparte el desgaste.',
  pasos:['S2 mete el relé auxiliar <b>KA</b>, que se sella.','El selector manda la fase al motor 1 o al motor 2.','Cada contactor tiene su térmico y están enclavados entre sí.','Si el que trabaja dispara, se pasa el selector al otro.'],
  mando:[E(), P(), marcha('KA'), o([c('KA')], [na('SA','13-14','1'), nc('F1','95-96'), nc('K2','21-22'), c('K1')], [na('SA','23-24','2'), nc('F2','95-96'), nc('K1','21-22'), c('K2')])],
  sel:{ v:['1','2'], n:{ 1:'Selector: motor 1', 2:'Selector: motor 2' } }, fuerza:['t2'], estado:k => k.K1 ? 'Trabaja el motor 1' : k.K2 ? 'Trabaja el motor 2' : 'Los dos motores detenidos',
  fallas:[['Uno de los dos no entra','Su térmico, su enclavamiento y el contacto del selector.'],['Entran los dos','Selector mal conectado o enclavamiento puenteado.'],['No sella','Contacto de KA.']],
  rev:'el cambio automático al motor de reserva exige un circuito adicional; en bombas contra incendio aplican normas específicas y este esquema no sirve.',
  q:['El motor de reserva sirve para…|Seguir operando si el principal falla|Gastar el doble|Girar al revés|Proteger el cable|Continuidad del servicio.','Cada motor tiene térmico aparte para que…|La falla de uno no deje sin el otro|Sea más caro|No haya pilotos|Giren juntos|F1 solo corta su rama.','El selector escoge…|Qué contactor recibe la fase|La tensión|El calibre|La rotación|Una posición por motor.','Alternar principal y reserva ayuda a…|Repartir el desgaste y comprobar que ambos sirven|Subir la potencia|Quitar el térmico|No hacer mantenimiento|Un equipo parado mucho tiempo puede fallar.'] });

autom({ id:'a20', n:N8, num:20, que:'termostato', simple:'Ventilación o extracción trifásica por temperatura.', uso:'Extractores industriales y torres de enfriamiento pequeñas.',
  sensores:[na('B1','1-2')], v:{ B1:['Temperatura normal','Temperatura alta'] }, fallas:[['Gira pero no extrae','Sentido de giro invertido.']],
  q:['En automático el extractor arranca cuando…|La temperatura supera el ajuste|Se va la luz|Dispara el térmico|Se oprime paro|El termostato cierra.','Si gira al revés…|Se intercambian dos fases|Se cambia el termostato|Se quita el térmico|Se cambia el neutro|Sentido de giro.','El termostato conmuta…|El mando del contactor|La corriente del motor|La tierra|Las tres fases|Su contacto es pequeño.','Antes de intervenir un ventilador automático…|Se corta y se bloquea la energía|Basta poner el selector en manual|Basta oprimir paro|Se espera que enfríe|Puede arrancar solo en cualquier momento.'] });
})();
