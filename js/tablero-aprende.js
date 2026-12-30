/* ---------- pestaña «Aprende»: lecciones propias de comandos eléctricos, preguntas y práctica ---------- */
/* cada lección: t título, p secciones [subtítulo, texto], d dibujo, s simulador, q preguntas [pregunta, [correcta, otra, otra], explicación] */
const AP_LEC=[
{id:'base',t:'Electricidad básica y circuitos',p:[
 ['Las tres magnitudes','El <b>voltaje</b> (V) empuja, la <b>corriente</b> (A) es lo que circula y la <b>resistencia</b> (Ω) se opone. Ley de Ohm: V = I × R. La corriente continua (CC) va en un solo sentido; la alterna (CA) cambia de sentido muchas veces por segundo (60 Hz en Colombia).'],
 ['Serie, paralelo y mixto','En <b>serie</b> hay un solo camino: todos los contactos deben estar cerrados (función «Y»). En <b>paralelo</b> hay varios caminos: basta uno cerrado (función «O»). Los comandos eléctricos combinan las dos: esa es la base de todos los diagramas de mando.']],
 q:[['Dos pulsadores NA en serie con una lámpara. ¿Cuándo enciende?',['Solo si oprimes los dos','Si oprimes cualquiera','Siempre'],'En serie todos deben estar cerrados.'],
 ['Para encender algo desde dos sitios, los pulsadores de marcha van…',['En paralelo','En serie','Con la bobina en serie entre ellos'],'En paralelo basta con cerrar uno.'],
 ['Un equipo de 220 V consume 5 A como resistencia pura. ¿Cuál es su resistencia?',['44 Ω','1100 Ω','0,023 Ω'],'R = V / I = 220 / 5.']]},
{id:'mandos',t:'Contactos, pulsadores y pilotos',d:'contactos',p:[
 ['NA y NC','<b>NA</b> (normalmente abierto, bornes 3-4): cierra al accionarlo. <b>NC</b> (normalmente cerrado, bornes 1-2): abre al accionarlo. «Normal» significa en reposo, sin que nadie lo toque.'],
 ['Pulsadores y selectores','El pulsador sin retención vuelve solo al soltarlo. El de retención y el hongo de emergencia se quedan accionados (el hongo se libera girándolo). El selector elige entre posiciones, por ejemplo Manual / 0 / Auto. Paro y emergencia se cablean con contactos NC: si se suelta un cable, la máquina se detiene.'],
 ['Pilotos','Se conectan en X1-X2 a su tensión exacta. El significado de los colores cambia según la norma o la empresa (por ejemplo, rojo puede indicar «en marcha» o «falla»): rotúlalos siempre.'],
 ['Prueba','Con el equipo sin energía, el multímetro en continuidad debe pitar en los NC y no en los NA; al oprimir, al contrario.']],
 q:[['¿Qué contacto se usa para el botón de paro?',['NC','NA','Cualquiera, da igual'],'Si el cable se rompe, se detiene: es la opción segura.'],
 ['Los bornes 13-14 indican un contacto…',['Normalmente abierto','Normalmente cerrado','De bobina'],'La terminación 3-4 es NA y 1-2 es NC.'],
 ['Antes de medir continuidad hay que…',['Desenergizar el circuito','Energizarlo','Subir la tensión'],'El multímetro se daña y hay riesgo si hay tensión.']]},
{id:'contactor',t:'El contactor',p:[
 ['Qué es','Un interruptor que se cierra con un electroimán. La <b>bobina</b> (A1-A2) atrae el núcleo y cambia los contactos; al quitar tensión, un resorte los regresa.'],
 ['Sus contactos','De <b>potencia</b>: 1L1, 3L2, 5L3 (entrada) y 2T1, 4T2, 6T3 (al motor). <b>Auxiliares</b>: 13-14 (NA) o 21-22 (NC), de poca corriente, para sello, enclavamiento y pilotos. Si faltan, se agrega un bloque auxiliar.'],
 ['Cómo se elige','Por la corriente del motor en categoría <b>AC-3</b> (motores de jaula); AC-1 es para cargas resistivas y AC-4 para maniobras pesadas. Y por la <b>tensión de la bobina</b>, que puede ser distinta a la del motor.']],
 q:[['¿Qué bornes son la bobina?',['A1 y A2','13 y 14','95 y 96'],'A1-A2 alimentan el electroimán.'],
 ['Para un motor de jaula que arranca y para normalmente se usa la categoría…',['AC-3','AC-1','DC-1'],'AC-3 contempla la corriente de arranque.'],
 ['¿Qué pasa si conectas una bobina de 24 V a 220 V?',['Se quema','Trabaja más fuerte sin problema','No hace nada'],'Siempre revisa la tensión de bobina.']]},
{id:'protec',t:'Breakers, fusibles y seccionadores',p:[
 ['Sobrecarga y cortocircuito','La <b>sobrecarga</b> es un exceso de corriente que dura; el <b>cortocircuito</b> es enorme e instantáneo. El breaker termomagnético tiene un disparador térmico para la primera y uno magnético para el segundo.'],
 ['Curvas','Disparo instantáneo aproximado: <b>B</b> 3 a 5 veces In (resistivas), <b>C</b> 5 a 10 (uso general y motores pequeños), <b>D</b> 10 a 20 (arranques fuertes).'],
 ['Fusibles','Se funden y hay que cambiarlos. Los <b>gG</b> protegen cables; los <b>aM</b> aguantan el arranque de motores y solo protegen contra cortocircuito (necesitan relé térmico).'],
 ['Seccionador','Sirve para aislar y bloquear con candado antes de trabajar. Por sí solo no protege, salvo que sea portafusibles.']],
 q:[['Un motor dispara el breaker justo al arrancar, sin falla. Probablemente la curva es…',['Muy baja (B) para ese motor','Muy alta (D)','No influye la curva'],'El arranque puede llegar a 6-8 veces In.'],
 ['¿Qué fusible está pensado para motores?',['aM','gG ultrarrápido','Cualquiera de vidrio'],'El aM tolera el pico de arranque.'],
 ['El disparador magnético actúa ante…',['Cortocircuitos','Sobrecargas lentas','Falta de tensión'],'Es el instantáneo.']]},
{id:'termico',t:'Relé térmico y guardamotor',p:[
 ['Relé térmico','Va después del contactor, en serie con el motor. Unas láminas bimetálicas se doblan si hay sobrecarga y cambian sus contactos: <b>95-96</b> (NC) corta la bobina y <b>97-98</b> (NA) avisa. <b>No protege contra cortocircuito</b>: siempre va con breaker o fusibles.'],
 ['Ajuste','Normalmente se ajusta a la <b>corriente de placa</b> del motor, porque el relé ya tiene un margen propio. Algunos cursos multiplican por el factor de servicio: confírmalo con el manual del relé y la norma antes de hacerlo.'],
 ['Rearme','En manual (H) hay que oprimir el botón; en automático (A) vuelve solo al enfriar, lo que puede rearrancar la máquina sin aviso si el mando no tiene pulsadores.'],
 ['Guardamotor','Breaker especial para motores: junta protección térmica ajustable y magnética, con contactos auxiliares. Reemplaza al breaker más relé térmico.']],
 q:[['Al disparar el térmico, ¿qué contacto corta la bobina?',['95-96','97-98','13-14'],'95-96 es NC y va en el mando.'],
 ['¿El relé térmico protege contra cortocircuito?',['No','Sí','Solo en monofásico'],'Para eso está el breaker, el fusible o el guardamotor.'],
 ['Un guardamotor protege contra…',['Sobrecarga y cortocircuito','Solo sobrecarga','Solo falta de neutro'],'Une las dos funciones.']]},
{id:'otros',t:'Temporizadores, relés y fuentes',p:[
 ['Temporizador','<b>Retardo al energizar (on delay)</b>: cuenta desde que le llega tensión y luego cambia. <b>Retardo al desenergizar (off delay)</b>: cambia de inmediato y cuenta cuando se la quitan. Bornes: 15 común, 16 NC, 18 NA.'],
 ['Relé de falla de fase','Vigila las tres fases. Si falta una, abre su contacto en el mando y el contactor cae: evita que el motor trabaje en dos fases y se queme.'],
 ['Relés y control aislado','El relé de interfaz permite que una señal pequeña (un sensor de 24 V) maneje una bobina mayor. El transformador de control baja la tensión para el mando; la fuente entrega CC.'],
 ['Arranque suave y variador','El arrancador suave sube la tensión poco a poco. El variador de frecuencia además controla la velocidad.']],
 q:[['Una sirena debe sonar 10 s y después arrancar el motor. Se usa…',['Temporizador con retardo al energizar','Retardo al desenergizar','Relé térmico'],'Cuenta desde la orden y luego conmuta.'],
 ['El relé de falla de fase protege al motor cuando…',['Falta una fase','Hay mucha carga mecánica','Se abre la tapa'],'Trabajar en dos fases lo quema.'],
 ['En un temporizador, el borne común es…',['15','18','A2'],'15-16 NC y 15-18 NA.']]},
{id:'pruebas',t:'Probar componentes con el multímetro',p:[
 ['Antes de empezar','Corta, bloquea y verifica que no haya tensión. La continuidad y la resistencia se miden solo sin energía. Prueba las puntas entre sí: debe pitar.'],
 ['Contactos y protecciones','Los NC pitan en reposo y los NA no; al accionarlos se invierte. En breakers y fusibles debe haber continuidad en cada polo (en ON) y nunca entre polos.'],
 ['Bobinas y motores','Una bobina buena marca cierta resistencia: ni abierta ni cero. En un trifásico las tres mediciones de devanados deben ser muy parecidas. Entre devanado y carcasa no debe haber continuidad; para asegurar el aislamiento se usa un megóhmetro.'],
 ['Condensadores','Descárgalos antes de tocarlos. Mide la capacidad y compárala con la etiqueta. Uno hinchado o con fuga se cambia.']],
 q:[['Una bobina marca «circuito abierto». Está…',['Dañada','Buena','Sin ajustar'],'No hay camino para la corriente.'],
 ['En un motor, devanado contra carcasa debe dar…',['Sin continuidad','Continuidad','Cero ohmios'],'Si conduce, hay una fuga peligrosa.'],
 ['¿Cuándo se mide continuidad?',['Con el equipo sin energía','Con el equipo encendido','Solo en CC energizada'],'Con tensión se daña el instrumento y hay riesgo.']]},
{id:'mono',t:'Motores monofásicos',p:[
 ['El problema del arranque','Con una sola fase el campo solo «pulsa»: no hay par para arrancar. Por eso tienen un <b>devanado auxiliar</b> desfasado del principal.'],
 ['Tipos','<b>Fase partida</b>: auxiliar de alambre delgado, poco par. <b>Condensador de arranque</b>: más par; un interruptor centrífugo lo desconecta cerca del 75-80 % de la velocidad. <b>Condensador permanente</b>: queda siempre conectado, sin centrífugo. <b>Doble condensador</b>: uno grande para arrancar y otro permanente. <b>Espira de sombra</b>: motores muy pequeños.'],
 ['Doble tensión','Los devanados principales van en paralelo para 110-127 V y en serie para 220 V. Sigue siempre el diagrama de la placa: los colores y números cambian entre fabricantes.'],
 ['Invertir el giro','Se intercambian los terminales <b>del devanado auxiliar</b> respecto al principal. Cambiar los dos cables de la línea no lo invierte.'],
 ['Si no arranca','Zumba y no gira: revisa condensador, interruptor centrífugo, devanado auxiliar y que el eje gire libre. Desconecta enseguida para no quemarlo.']],
 q:[['¿Cómo se invierte el giro de un monofásico?',['Invirtiendo el devanado auxiliar','Cambiando fase por neutro','Cambiando el condensador por uno mayor'],'Hay que cambiar el desfase entre devanados.'],
 ['¿Qué desconecta el devanado de arranque?',['El interruptor centrífugo','El relé térmico','El piloto'],'Actúa al ganar velocidad.'],
 ['Un motor zumba y no gira. Una causa típica es…',['Condensador dañado','Cable demasiado nuevo','Exceso de ventilación'],'Sin desfase no hay par de arranque.']]},
{id:'tri',t:'Motores trifásicos y su conexión',d:'bornes',p:[
 ['Partes','El <b>estator</b> (fijo) tiene los devanados; el <b>rotor</b> de jaula gira arrastrado por el campo giratorio.'],
 ['Estrella y triángulo','En <b>triángulo</b> cada devanado recibe la tensión de línea; en <b>estrella</b>, el 58 %. Una placa 220Δ / 380Y va en triángulo en una red de 220 V. Con 3 puntas ya viene conectado; con 6, 9 o 12 puntas lo conectas tú según la placa.'],
 ['6 puntas','Triángulo: se unen 1-6, 2-4 y 3-5 (U1-W2, V1-U2, W1-V2) y ahí entran las fases. Estrella: se unen 4-5-6 (U2-V2-W2) y las fases van a 1-2-3.'],
 ['Invertir el giro','Se intercambian <b>dos fases cualesquiera</b>.']],
 q:[['Placa 220Δ/380Y en una red trifásica de 220 V:',['Triángulo','Estrella','Cualquiera'],'Cada devanado está hecho para 220 V.'],
 ['Para invertir el giro de un trifásico se…',['Cambian dos fases','Cambian las tres en rotación','Cambia el neutro'],'Rotar las tres deja la misma secuencia.'],
 ['En estrella, cada devanado recibe aproximadamente…',['58 % de la tensión de línea','100 %','173 %'],'V línea / √3.']]},
{id:'placa',t:'Cómo leer la placa del motor',p:[
 ['Potencia y corriente','La potencia (kW o HP; 1 HP = 746 W) es la que entrega el eje, no la que consume. La <b>corriente nominal</b> depende de la tensión y la conexión: usa la que corresponde a tu red.'],
 ['Frecuencia y velocidad','En Colombia la red es de 60 Hz. La velocidad del campo es 120 × f / polos: con 4 polos, 1800 rpm; la placa muestra un poco menos (por ejemplo 1740).'],
 ['Otros datos','<b>Factor de servicio</b>: margen de sobrecarga permitido. <b>Clase de aislamiento</b>: temperatura máxima (A 105, E 120, B 130, F 155, H 180 °C). <b>Ip/In</b>: cuántas veces la corriente nominal toma al arrancar. <b>IP</b>: protección contra polvo y agua.']],
 q:[['Un motor de 4 polos a 60 Hz gira cerca de…',['1750 rpm','3500 rpm','900 rpm'],'120 × 60 / 4 = 1800, menos el deslizamiento.'],
 ['Ip/In = 7 significa que al arrancar toma…',['7 veces la corriente nominal','7 A','7 % más'],'Es la relación de arranque.'],
 ['La potencia de la placa es…',['La que entrega el eje','La que consume de la red','La del breaker'],'El consumo es mayor por las pérdidas.']]},
{id:'directo',t:'Arranque directo y circuito de sello',d:'directo',s:'directo',p:[
 ['Dos circuitos','<b>Fuerza</b>: breaker → contactor → relé térmico → motor. <b>Mando</b>: protección → 95-96 → paro (NC) → marcha (NA) → bobina.'],
 ['El sello','El auxiliar 13-14 de K1 va en paralelo con el botón de marcha. Al entrar K1 se alimenta a sí mismo y puedes soltar el botón.'],
 ['Ventaja y límite','Es simple y da todo el par, pero la corriente de arranque es alta. En motores grandes se usa un arranque reducido; el límite lo fija la empresa de energía.']],
 q:[['¿Para qué sirve el contacto de sello?',['Mantener K1 al soltar marcha','Proteger contra cortocircuito','Invertir el giro'],'Puentea el botón mientras K1 esté dentro.'],
 ['Se va la luz y vuelve. Con pulsadores y sello el motor…',['Queda detenido hasta oprimir marcha','Arranca solo','Gira al revés'],'El sello se perdió al caer la bobina.'],
 ['El botón de paro va…',['En serie, contacto NC','En paralelo, contacto NA','En el circuito de fuerza'],'Corta todo el mando.']]},
{id:'inversion',t:'Inversión de giro',d:'inversion',s:'inversion',p:[
 ['Dos contactores','K1 conecta las fases en orden; K2 cruza dos de ellas.'],
 ['Enclavamiento','Si entran los dos a la vez hay un <b>cortocircuito entre fases</b>. Se evita con un NC de cada contactor en serie con la bobina del otro (eléctrico) y, además, con una traba mecánica.'],
 ['Manejo','Antes de cambiar de sentido oprime paro y deja que el motor baje de velocidad.']],
 q:[['¿Qué evita que K1 y K2 entren juntos?',['El enclavamiento','El sello','El piloto'],'NC cruzados y traba mecánica.'],
 ['Si entraran los dos a la vez habría…',['Cortocircuito entre fases','Doble velocidad','Nada'],'Dos fases distintas quedan unidas.'],
 ['El NC de K2 va en serie con la bobina de…',['K1','K2','El piloto de K2'],'Se cruzan.']]},
{id:'estrella',t:'Arranque estrella–triángulo',d:'estrella',s:'estrella',p:[
 ['La idea','Arrancar en estrella, con cada devanado al 58 % de la tensión, y pasar a triángulo cuando el motor ya tomó velocidad (80-90 %).'],
 ['El efecto','La corriente tomada de la red y el par bajan a cerca de <b>un tercio de los que habría arrancando directo en triángulo</b>. No sirve si la carga exige mucho par al arrancar.'],
 ['Secuencia en esta app','Entran K1 (línea) y K2 (estrella); al cumplirse el tiempo cae K2 y entra K3 (triángulo). Otros materiales llaman K3 a la estrella y K2 al triángulo: guíate por la función.'],
 ['Requisitos','Motor de 6 puntas cuya tensión en triángulo sea la de la red, y enclavamiento entre estrella y triángulo.']],
 q:[['Comparada con el arranque directo, la corriente en estrella es cerca de…',['Un tercio','La mitad','El doble'],'Y el par baja en la misma proporción.'],
 ['¿Qué no puede pasar nunca?',['Estrella y triángulo a la vez','Línea y estrella a la vez','Línea y triángulo a la vez'],'Sería un cortocircuito.'],
 ['¿Qué motor sirve para este arranque en 220 V?',['6 puntas, 220Δ/380Y','3 puntas','Monofásico'],'Debe trabajar en triángulo a la tensión de la red.']]},
{id:'bomba',t:'Motobomba, secuencias y seguridad',d:'bomba',s:'bomba',p:[
 ['Manual / 0 / Auto','En Auto manda el flotador; en Manual, los pulsadores; en 0 nada arranca. El térmico protege en las dos.'],
 ['Varios motores','Para que arranquen juntos, sus bobinas van en paralelo (cada uno con su propia protección). En secuencia, un temporizador deja entrar el segundo después del primero.'],
 ['Antes de trabajar','Corta, bloquea y marca; verifica con un multímetro que no haya tensión (prueba antes el instrumento en un punto conocido). Los condensadores guardan carga. En tableros energizados solo trabaja personal calificado.']],
 q:[['En la posición 0 del selector la bomba…',['No arranca','Arranca con el flotador','Arranca con el pulsador'],'0 es fuera de servicio.'],
 ['Para arrancar dos motores en secuencia se agrega…',['Un temporizador','Otro piloto','Un fusible gG'],'Retarda la segunda bobina.'],
 ['Antes de tocar un tablero hay que…',['Cortar, bloquear y verificar ausencia de tensión','Confiar en el piloto apagado','Solo apagar el pulsador'],'El pulsador de paro no desenergiza la fuerza.']]},
{id:'calculo',t:'Calcular corriente y equipos',p:[
 ['Corriente del motor','Manda la placa. Si no la tienes, estima: trifásico I = P / (√3 × V × cos φ × η); monofásico I = P / (V × cos φ × η), con P en vatios.'],
 ['Ejemplo','Motor de 5 HP (3730 W), trifásico, 220 V, cos φ 0,8 y rendimiento 0,85: I = 3730 / (1,73 × 220 × 0,8 × 0,85) ≈ 14,4 A.'],
 ['Selección','Contactor con corriente AC-3 igual o mayor que la del motor. Relé térmico cuyo rango incluya la corriente nominal. Conductores para al menos el 125 % de ella (NTC 2050, sección 430). El breaker debe aguantar el arranque: confírmalo con la tabla del fabricante y la norma.']],
 q:[['Motor de 14,4 A. ¿Qué contactor AC-3 sirve?',['18 A','12 A','9 A'],'El primero que iguala o supera la corriente.'],
 ['Los conductores de un motor se calculan mínimo para…',['125 % de la corriente nominal','50 %','La corriente de placa sin margen'],'Regla de la sección 430.'],
 ['Para ajustar el térmico usas…',['La corriente de placa','La corriente de arranque','La del breaker'],'Protege el motor en marcha.']]},
{id:'fallas',t:'Buscar fallas',p:[
 ['El contactor no entra','Revisa en orden: hay tensión de mando, breaker de control, térmico disparado (95-96), paro, marcha y por último la bobina.'],
 ['Entra pero no se sostiene','Falta el sello: contacto 13-14 mal cableado o dañado.'],
 ['Entra pero el motor no gira o zumba','Puede faltar una fase (fusible, polo del contactor, borne flojo). En monofásicos, condensador o centrífugo. Desconecta enseguida.'],
 ['Dispara el térmico','Carga mecánica trabada o excesiva, fase faltante, tensión baja, mala ventilación o ajuste errado. Encuentra la causa antes de rearmar.'],
 ['Método','Mira, huele y escucha; luego mide de la alimentación hacia la carga. Medir con tensión es solo para personal calificado, con equipo de protección.']],
 q:[['K1 entra, pero cae al soltar marcha. Revisas…',['El contacto de sello','El motor','El piloto'],'Sin sello no se sostiene.'],
 ['El térmico dispara una y otra vez. Lo correcto es…',['Buscar la causa','Subir el ajuste al máximo','Puentear 95-96'],'Anular la protección quema el motor.'],
 ['Un trifásico zumba y se calienta. Sospecha de…',['Una fase faltante','Demasiada tensión de piloto','El color del botón'],'Trabaja en dos fases.']]}];

let apSel=null,apResp={},apExam=null;
const apNotas=()=>{try{return JSON.parse(localStorage.getItem('aprende'))||{};}catch(e){return {};}};
const apGuarda=(id,n)=>{try{const a=apNotas();a[id]=Math.max(n,a[id]||0);localStorage.setItem('aprende',JSON.stringify(a));}catch(e){}};
/* orden de las opciones: fijo por pregunta, sin dejar la correcta siempre de primera */
const apOrden=(t,n)=>{const r=[...t].reduce((a,c)=>a+c.charCodeAt(0),0)%n;return [...Array(n).keys()].map(i=>(i+r)%n);};
const apSvg=(g,l)=>`<div class="mdsvg"><svg viewBox="0 0 ${g.w} ${g.h}" style="width:100%;max-width:${g.w}px;min-width:${g.w*.7}px;height:auto" font-family="Inter, system-ui, sans-serif" role="img" aria-label="${l}">${g.svg}</svg></div>`;
function apDibujo(d){const s=mdEstadoIni();
  if(d==='contactos'){const c=[{r:'x',t:'NA',n:'13-14'},{r:'x',nc:1,t:'NC',n:'21-22'},{r:'x',t:'S1 marcha',n:'13-14',b:1},{r:'x',nc:1,t:'S0 paro',n:'11-12',b:1}];
    return apSvg({w:440,h:90,svg:c.map((k,i)=>mdContacto(40+i*110,14,k,s,false)).join('')},'Símbolos de contactos en reposo');}
  if(d==='bornes'){const b=(x,titulo,puentes)=>{let o=mdT(x+60,14,titulo,{a:'middle',b:1});const P=[['W2',0,0],['U2',1,0],['V2',2,0],['U1',0,1],['V1',1,1],['W1',2,1]];
      for(const [n,i,j] of P){const cx=x+20+i*40,cy=44+j*50;o+=`<circle cx="${cx}" cy="${cy}" r="7" fill="#fff" stroke="#334155" stroke-width="2"/>`+mdT(cx,j?cy+24:cy-13,n,{a:'middle',s:10});}
      return o+puentes.map(([x1,y1,x2,y2])=>`<path d="M${x+x1} ${y1}L${x+x2} ${y2}" stroke="#dc2626" stroke-width="6" stroke-linecap="round" opacity=".75"/>`).join('');};
    return apSvg({w:320,h:130,svg:b(10,'Triángulo (Δ)',[[20,44,20,94],[60,44,60,94],[100,44,100,94]])+b(180,'Estrella (Y)',[[20,44,100,44]])},'Puentes en la caja de bornes');}
  const m={tipo:d,f:3,v:220,vc:120};
  return `<div class="hint" style="color:#475569">Fuerza</div>${apSvg(mdSvgFuerza(m,s),'Circuito de fuerza')}<div class="hint" style="color:#475569">Mando (en reposo)</div>${apSvg(mdSvgMando(m,s),'Circuito de mando')}`;}
function apPreg(q,k,elegida){const [t,ops,why]=q;
  return `<fieldset style="border:1px solid var(--line);border-radius:12px;margin:8px 0;padding:8px 12px"><legend style="font-weight:600;font-size:14px">${esc(t)}</legend>${apOrden(t,ops.length).map(i=>{const marc=elegida===i,ver=elegida!=null&&(marc||i===0);
    return `<button type="button" class="btn" data-r="${k}:${i}" aria-pressed="${marc}" style="display:block;width:100%;text-align:left;margin:4px 0;white-space:normal${ver?`;border-width:2px;border-color:${i===0?'#16a34a':'#dc2626'}`:''}">${ver?(i===0?'✓ ':'✗ '):''}${esc(ops[i])}</button>`;}).join('')}${elegida!=null?`<p style="margin:4px 0 0;font-size:13px">${elegida===0?'<b style="color:#15803d">Correcto.</b> ':'<b style="color:#b91c1c">No.</b> '}${esc(why)}</p>`:''}</fieldset>`;}
function apRender(){if(S.kind!=='tablero')return;const box=$('#apBody'),N=apNotas(),L=AP_LEC.find(x=>x.id===apSel);
  if(apExam){const hechas=apExam.filter((q,i)=>apResp['x'+i]!=null).length,bien=apExam.filter((q,i)=>apResp['x'+i]===0).length;
    box.innerHTML=`<div class="card" style="padding:12px"><button type="button" class="btn" data-ap="">← Lecciones</button><h2 style="margin:10px 0">Repaso de ${apExam.length} preguntas</h2>${apExam.map((q,i)=>apPreg(q,'x'+i,apResp['x'+i])).join('')}<p role="status" style="font-weight:700">${hechas<apExam.length?`Llevas ${hechas} de ${apExam.length}.`:`Resultado: ${bien} de ${apExam.length}.`}</p><button type="button" class="btn pri" data-ex="1">Otro repaso</button></div>`;return;}
  if(!L){box.innerHTML=`<div class="card" style="padding:12px"><h2 style="margin:0 0 4px">Aprende comandos eléctricos</h2><p class="hint" style="margin:0 0 10px;color:#475569">${Object.keys(N).length} de ${AP_LEC.length} lecciones con preguntas respondidas.</p>${AP_LEC.map((l,i)=>`<button type="button" class="btn" data-ap="${l.id}" style="display:flex;width:100%;justify-content:space-between;gap:10px;margin:6px 0;text-align:left;white-space:normal"><span>${i+1}. ${l.t}${l.s?' · con simulador':''}</span><b>${N[l.id]!=null?N[l.id]+'/'+l.q.length:''}</b></button>`).join('')}<button type="button" class="btn pri" data-ex="1" style="margin-top:8px">Repaso general (10 preguntas al azar)</button></div>`;return;}
  const i=AP_LEC.indexOf(L),sig=AP_LEC[i+1];
  box.innerHTML=`<article class="card" style="padding:12px;line-height:1.55"><button type="button" class="btn" data-ap="">← Lecciones</button><h2 style="margin:10px 0">${i+1}. ${L.t}</h2>${L.p.map(([h,t])=>`<h3 style="margin:12px 0 2px;font-size:15px">${h}</h3><p style="margin:0">${t}</p>`).join('')}${L.d?`<div style="margin:12px 0">${apDibujo(L.d)}</div>`:''}${L.s?`<button type="button" class="btn org" data-sim="${L.s}">⚡ Practicar en el simulador</button>`:''}<h3 style="margin:16px 0 0">Preguntas</h3>${L.q.map((q,j)=>apPreg(q,j,apResp[j])).join('')}<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" data-rep="1">Responder de nuevo</button>${sig?`<button type="button" class="btn pri" data-ap="${sig.id}">Siguiente: ${sig.t} →</button>`:''}</div></article>`;}
$('#apBody').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.ap!==undefined){apSel=d.ap||null;apExam=null;apResp={};apRender();scrollTo(0,0);}
  else if(d.ex){const t=AP_LEC.flatMap(l=>l.q);for(let i=t.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[t[i],t[j]]=[t[j],t[i]];}apExam=t.slice(0,10);apResp={};apRender();scrollTo(0,0);}
  else if(d.rep){apResp={};apRender();}
  else if(d.sim){mdDemo={id:'demo',tipo:d.sim,name:'Práctica',hp:1,f:3,v:220,vc:120,ipl:0,len:15};mdReinicia();location.hash='#p-'+curId+'-m';}
  else if(d.r){const [k,i]=d.r.split(':');if(apResp[k]!=null)return;apResp[k]=+i;
    const L=AP_LEC.find(x=>x.id===apSel);if(!apExam&&L&&L.q.every((q,j)=>apResp[j]!=null))apGuarda(L.id,L.q.filter((q,j)=>apResp[j]===0).length);
    const y=scrollY;apRender();scrollTo(0,y);}});
