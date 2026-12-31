/* Laboratorios, retos de fallas, simulador, calculadora y lista para el electricista. */
(() => {
const M = window.MODULOS, $$ = (z, s) => z.querySelectorAll(s);
const mezcla = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nombre = id => (M.find(m => m.id === id) || {}).t;
const antes = id => `<p class="nota">Si algo no te suena, primero lee <a href="#m-${id}">${nombre(id)}</a>.</p>`;

/* ---------- candados: cada práctica se abre al aprobar la prueba de su módulo ---------- */
const PIDE = { directo:'directo', dos:'dossitios', inversion:'inversion', estrella:'estrella', bomba:'bomba', secuencia:'secuencia', falla:'temporizadores', mono:'monoinversion' };
const falta = id => window.Falta ? window.Falta(id) : null;
const aviso = f => `<p class="bloqueado">🔒 Se desbloquea al aprobar la prueba del módulo ${f.n}: <a href="#m-${f.id}">${f.t}</a>.</p>`;
const cuantos = (lista, mod) => `<p class="nota">Desbloqueados: ${lista.filter(x => !falta(mod(x))).length} de ${lista.length}. Cada uno se abre al aprobar la prueba de su módulo (80 % o más).</p>`;

/* todo va en el mismo orden que los módulos */
const pos = id => M.findIndex(m => m.id === id), num = id => `<p class="nota">Módulo ${pos(id) + 1}</p>`;
const tiposEnOrden = () => Object.entries(Motor.TIPOS).sort((a, b) => pos(PIDE[a[0]]) - pos(PIDE[b[0]]));

/* ---------- simulador libre ---------- */
const libre = (main, tipo) => {
  if (!tipo && !falta('contactor')) return window.VISTAS.libre(main);
  const tipos = tiposEnOrden(), abiertos = tipos.filter(([k]) => !falta(PIDE[k]));
  if (!tipo) tipo = (abiertos[0] || [])[0];
  if (!tipo || falta(PIDE[tipo])) { const libreF = falta('contactor'), otro = falta(PIDE[tipo || 'directo']);
    main.innerHTML = `<h1>Simulador de arranques</h1>${libreF ? `<div class="caja"><h3>🔒 Modo libre: armar mi circuito</h3><p>Se abre aquí al aprobar la prueba del <b>módulo ${libreF.n}</b>: ${libreF.t}. Leer la lección no basta: hay que sacar 80 % o más en la prueba, que está al final.</p><p><a class="btn" href="#m-contactor">Ir a la prueba del módulo ${libreF.n}</a></p></div>` : ''}<h3>Arranques ya armados</h3>${aviso(otro)}${cuantos(tipos, x => PIDE[x[0]])}`; return; }
  main.classList.add('ancha');
  main.innerHTML = `<h1>Simulador de arranques</h1><p>Mantén oprimidos los botones como en un tablero real. Cambia el arranque en la lista.</p>
  <p><label>Arranque <select id="tipo">${falta('contactor') ? '' : '<option value="">🔧 Modo libre: armar mi circuito</option>'}${tipos.map(([k,t]) => { const f = falta(PIDE[k]); return `<option value="${k}"${k === tipo ? ' selected' : ''}${f ? ' disabled' : ''}>${f ? '🔒 ' : ''}${t}${' (módulo ' + (pos(PIDE[k]) + 1) + ')'}</option>`; }).join('')}</select></label></p>${cuantos(tipos, x => PIDE[x[0]])}<div id="zsim"></div>`;
  const s = main.querySelector('#tipo'), ver = () => Motor.montar(main.querySelector('#zsim'), s.value);
  s.onchange = () => s.value ? ver() : window.VISTAS.libre(main); ver();
};
window.SimUI = main => libre(main);
window.VISTAS = window.VISTAS || {};
Object.keys(Motor.TIPOS).forEach(t => window.VISTAS['sim-' + t] = main => libre(main, t));

/* ---------- laboratorios guiados ----------
   parte 1: armar el mando en orden; parte 2: operar y observar */
const gira = (s, m) => m.gira !== 0;
const LABS = [
  { id:'directo', mod:'directo', t:'Arranque directo',
    armar:[['Breaker de mando','Alimenta y protege solo el circuito de control.'],['95-96 del térmico (NC)','Primero la protección: si dispara, se cae todo.'],['Paro S0 (NC)','En serie: corta el camino sin importar qué más pase.'],['Marcha S1 (NA) con K1 13-14 en paralelo','Aquí van los dos caminos: el botón y el sello.'],['Bobina K1 (A1-A2)','Es la carga del mando; su otro borne va al neutro.']],
    probar:[['Arranca el motor y suelta el botón: debe seguir girando.', (s,m) => gira(s,m) && !s.pb.S1, 'K1 quedó sellado por su contacto 13-14.'],['Detenlo con S0.', (s,m) => !gira(s,m) && s.pb.S0, 'S0 abrió el camino: cayó K1 y se soltó el sello.'],['Arranca otra vez y pulsa «Simular sobrecarga».', s => s.trip, 'El térmico abrió 95-96 y prendió el piloto de falla con 97-98.'],['Rearma el térmico. ¿Arranca solo?', (s,m) => !s.trip && !gira(s,m), 'No arranca: el sello se perdió. Hay que oprimir marcha otra vez.']] },
  { id:'dos', mod:'dossitios', t:'Dos estaciones',
    armar:[['Breaker de mando','El control se alimenta aparte.'],['95-96 del térmico','Protección primero.'],['Paro 1 (NC)','En serie con los demás paros.'],['Paro 2 (NC)','También en serie: cualquiera detiene.'],['Marcha 1, marcha 2 y sello en paralelo','Cualquiera de los tres deja pasar.'],['Bobina K1','Al final, hacia el neutro.']],
    probar:[['Arranca con «S1 marcha 2».', (s,m) => gira(s,m) && !s.pb.S1B, 'La segunda estación arranca igual que la primera.'],['Detén con «S0 paro» (el de la primera).', (s,m) => !gira(s,m) && s.pb.S0, 'Se puede arrancar en un sitio y parar en otro.'],['Arranca con S1 y detén con «S0 paro 2».', (s,m) => !gira(s,m) && s.pb.S0B, 'Los dos paros están en serie.']] },
  { id:'inversion', mod:'inversion', t:'Inversión de giro',
    armar:[['Breaker de mando','Control.'],['95-96 del térmico','Protege en los dos sentidos.'],['Paro S0','Sirve para ambos sentidos.'],['S1 con K1 13-14 en paralelo','Marcha adelante con su sello.'],['K2 21-22 (NC)','Enclavamiento: si K2 está dentro, K1 no entra.'],['Bobina K1','La rama de atrás es igual, cambiando K1 por K2.']],
    probar:[['Arranca adelante.', (s,m) => m.gira === 1, 'K1 entró y quedó sellado.'],['Sin parar, oprime «S2 atrás». Observa.', s => s.pb.S2 && s.k.K1 && !s.k.K2, 'No pasó nada: el NC de K1 bloquea a K2. Eso evita el cortocircuito.'],['Para con S0 y arranca atrás.', (s,m) => m.gira === -1, 'Ahora K2 cruza dos fases y gira al revés.']] },
  { id:'estrella', mod:'estrella', t:'Estrella–triángulo',
    armar:[['Breaker de mando','Control.'],['95-96 del térmico','Protección.'],['Paro S0','Detiene toda la secuencia.'],['S1 y sello de K1','Entra la línea.'],['Temporizador KT (arranca al entrar K1)','Cuenta mientras el motor acelera.'],['15-16 de KT y NC de K3 → bobina K2','Estrella: solo antes de cumplirse el tiempo.'],['15-18 de KT y NC de K2 → bobina K3','Triángulo: después, y solo si estrella ya cayó.']],
    probar:[['Arranca y mira qué contactores entran primero.', s => s.k.K1 && s.k.K2, 'K1 (línea) y K2 (estrella).'],['Espera unos segundos.', s => s.k.K1 && s.k.K3 && !s.k.K2, 'KT cambió: cayó K2 y entró K3 (triángulo).'],['Detén con S0.', s => !s.k.K1 && !s.k.K2 && !s.k.K3, 'Todo cae; el próximo arranque vuelve a empezar en estrella.']] },
  { id:'bomba', mod:'bomba', t:'Motobomba',
    armar:[['Breaker de mando','Control.'],['95-96 del térmico','Antes del selector: protege en Manual y Auto.'],['Selector Manual / 0 / Auto','Escoge el camino.'],['En Auto: flotador; en Manual: paro, marcha y sello','Dos caminos en paralelo hacia la bobina.'],['Bobina K1','Mueve la bomba.']],
    probar:[['En Auto, baja el nivel con el botón «Flotador».', (s,m) => s.sel === 'A' && s.flot && gira(s,m), 'El flotador cerró y arrancó sin que nadie oprimiera marcha.'],['Llena el tanque.', (s,m) => s.sel === 'A' && !s.flot && !gira(s,m), 'El flotador abrió y la bomba paró sola.'],['Pon el selector en Manual y arranca con S1.', (s,m) => s.sel === 'M' && gira(s,m), 'En Manual mandan los botones.'],['Pon el selector en 0.', (s,m) => s.sel === '0' && !gira(s,m), 'En 0 no hay camino.']] },
  { id:'secuencia', mod:'secuencia', t:'Dos motores en secuencia',
    armar:[['Breaker de mando','Control.'],['95-96 de F1 y de F2 en serie','Falla en cualquiera detiene los dos.'],['Paro S0','Detiene todo.'],['S1 y sello de K1 → motor 1','Primero el motor 1.'],['KT, arranca con K1','Cuenta el retardo.'],['15-18 de KT → bobina K2','Entra el motor 2.']],
    probar:[['Arranca y observa que entra solo el motor 1.', s => s.k.K1 && !s.k.K2, 'K2 todavía espera al temporizador.'],['Espera.', s => s.k.K1 && s.k.K2, 'Cumplido el tiempo, entró el motor 2.'],['Detén con S0.', s => !s.k.K1 && !s.k.K2, 'Los dos caen y el temporizador se reinicia.']] },
  { id:'falla', mod:'temporizadores', t:'Falla de fase',
    armar:[['Breaker de mando','Control.'],['95-96 del térmico','Protección por sobrecarga.'],['15-18 del vigilante de fases','Cerrado solo si las tres fases están bien.'],['Paro S0','Detiene.'],['S1 y sello de K1','Marcha.'],['Bobina K1','Contactor.']],
    probar:[['Arranca el motor.', (s,m) => gira(s,m) && s.fase, 'Con las tres fases, RF mantiene su contacto cerrado.'],['Pulsa «Quitar fase L2».', s => !s.fase && !s.k.K1, 'RF abrió y el contactor cayó antes de que el motor se calentara.'],['Devuelve la fase. ¿Arranca solo?', (s,m) => s.fase && !gira(s,m), 'No: el sello se perdió. Alguien debe dar marcha.']] }
];

LABS.sort((a, b) => pos(a.mod) - pos(b.mod));
window.Guias = (main, st, guardar) => {
  st.guias = st.guias || {};
  main.innerHTML = `<h1>Laboratorios paso a paso</h1><p class="lead">Primero armas el circuito de mando en orden y después lo operas. Cada paso explica por qué.</p>
  ${cuantos(LABS, l => l.mod)}
  <div class="tarjetas">${LABS.map(l => `<div class="caja"><h3>${st.guias[l.id] ? '✅ ' : ''}${l.t}</h3>${num(l.mod)}${falta(l.mod) ? aviso(falta(l.mod)) : `<p>${antes(l.mod)}</p><button class="btn" data-lab="${l.id}">${st.guias[l.id] ? 'Repetir' : 'Empezar'}</button>`}</div>`).join('')}</div><div id="zlab"></div>`;
  $$(main, '[data-lab]').forEach(b => b.onclick = () => correr(LABS.find(l => l.id === b.dataset.lab)));
  function correr(l) {
    main.classList.add('ancha');
    main.innerHTML = `<p><button class="btn sec" id="volver">← Laboratorios</button></p><h1>Laboratorio: ${l.t}</h1>${antes(l.mod)}
    <h2>Parte 1. Arma el mando</h2><p>Toca las piezas en el orden en que las recorre la corriente, desde la fase hasta la bobina.</p>
    <ol id="armado"></ol><div id="piezas" class="piezas">${mezcla(l.armar.map((p,i) => i)).map(i => `<button class="btn sec" data-p="${i}">${l.armar[i][0]}</button>`).join('')}</div><p id="dice" role="status"></p><div id="parte2"></div>`;
    main.querySelector('#volver').onclick = () => { main.classList.remove('ancha'); window.Guias(main, st, guardar); };
    let n = 0;
    $$(main, '[data-p]').forEach(b => b.onclick = () => {
      const i = +b.dataset.p, dice = main.querySelector('#dice');
      if (i !== n) { dice.innerHTML = `<span class="mal">Todavía no.</span> Pregúntate: ¿qué debe poder cortar a todo lo que viene después? ${n === 0 ? 'Empieza por lo que alimenta el mando.' : 'Sigue desde «' + l.armar[n-1][0] + '».'}`; return; }
      main.querySelector('#armado').insertAdjacentHTML('beforeend', `<li><b>${l.armar[i][0]}.</b> ${l.armar[i][1]}</li>`);
      b.remove(); n++; dice.innerHTML = n < l.armar.length ? '<span class="ok">Bien.</span> Sigue la siguiente pieza.' : '<span class="ok">¡Armado completo!</span> Ahora opéralo.';
      if (n === l.armar.length) probar();
    });
    function probar() {
      let k = 0;
      main.querySelector('#parte2').innerHTML = `<h2>Parte 2. Opéralo y observa</h2><div id="tarea" class="simple" role="status"></div><div id="zsim"></div>`;
      const tarea = main.querySelector('#tarea'), hechos = [];
      const pinta = () => tarea.innerHTML = hechos.join('') + (k < l.probar.length ? `<p><b>Paso ${k+1} de ${l.probar.length}:</b> ${l.probar[k][0]}</p>` : '<p class="ok"><b>Laboratorio completado.</b></p>');
      pinta();
      Motor.montar(main.querySelector('#zsim'), l.id, { alCambiar:(s,m) => {
        if (k >= l.probar.length || !l.probar[k][1](s,m)) return;
        hechos.push(`<p>✅ ${l.probar[k][0]} <i>${l.probar[k][2]}</i></p>`); k++; pinta();
        if (k === l.probar.length) { st.guias[l.id] = 1; guardar(); }
      } });
    }
  }
};

/* ---------- retos de fallas ---------- */
const RETOS = [
  { id:'r1', t:'El motor no se queda andando', tipo:'directo', roto:'K1|13-14', caso:'El operario dice: «arranca, pero apenas suelto el botón se apaga».', op:['El contacto de sello K1 13-14 está dañado o suelto','La bobina K1 está quemada','El paro S0 está abierto','El térmico está disparado'], why:'La bobina sí entra con S1, así que bobina, paro y térmico están bien. Lo que falta es el camino paralelo: el sello.' },
  { id:'r2', t:'No hace nada', tipo:'directo', roto:'S0|11-12', caso:'Oprimen marcha y el contactor ni se mueve. El breaker de mando está arriba.', op:['El contacto del paro S0 quedó abierto','El sello está dañado','El motor está quemado','El piloto está fundido'], why:'Con el multímetro hay tensión a la entrada de S0 y no a la salida, sin que nadie lo oprima.' },
  { id:'r3', t:'Marcha muda', tipo:'directo', roto:'bob|K1', caso:'Oprimen marcha y no suena nada.', op:['La bobina K1 está abierta','El paro S0 está abierto','El sello está dañado','Falta el neutro del piloto'], why:'Manteniendo S1, a la bobina le llega tensión y aun así no se activa: está abierta.' },
  { id:'r4', t:'Adelante sí, atrás no', tipo:'inversion', sostener:'S2', roto:'K1|21-22', caso:'El portón abre, pero no cierra.', op:['El NC de K1 (21-22), del enclavamiento, quedó abierto','El térmico está disparado','El paro S0 está dañado','La bobina K1 está quemada'], why:'Adelante funciona, así que la parte común está bien. En la rama de atrás la tensión muere en el 21-22 de K1, que en reposo debería estar cerrado.' },
  { id:'r5', t:'Arranca y se queda en estrella', tipo:'estrella', roto:'KT|15-18', caso:'El motor arranca, a los pocos segundos pierde fuerza y queda sin girar.', op:['El contacto 15-18 del temporizador no cierra','El térmico disparó','El paro S0 quedó abierto','K1 no tiene sello'], why:'KT abrió la estrella (15-16) pero el 15-18 no dejó pasar hacia K3.' },
  { id:'r6', t:'La bomba no arranca en automático', tipo:'bomba', roto:'FLOT|nivel', inicio:s => { s.flot = true; }, caso:'El tanque está vacío, el selector en Auto y la bomba quieta. En Manual sí funciona.', op:['El contacto del flotador no cierra','La bobina K1 está quemada','El térmico está disparado','El breaker de mando está abajo'], why:'En Manual funciona: bobina, térmico y mando están bien. En Auto la tensión llega al flotador y no sale, aunque pide agua.' }
];
RETOS.sort((a, b) => pos(PIDE[a.tipo]) - pos(PIDE[b.tipo]));
window.VISTAS.retos = (main, st, guardar) => {
  st.lab = st.lab || {};
  main.innerHTML = `<h1>Retos de fallas</h1><p class="lead">Cada tablero tiene <b>una</b> falla escondida. Encuéntrala con el multímetro y di cuál es. El dibujo no la delata: se ve cerrado aunque no conduzca.</p>
  <div class="simple"><p><b>Cómo medir:</b> 1) Activa «Usar multímetro». 2) Si la falla aparece al dar marcha, activa «Mantener marcha». 3) Toca los contactos de arriba hacia abajo. <b>Donde hay tensión a la entrada y no a la salida (y debía estar cerrado), ahí se corta.</b></p></div>${antes('fallas')}
  ${cuantos(RETOS, r => PIDE[r.tipo])}
  <div class="tarjetas">${RETOS.map((r,i) => `<div class="caja"><h3>${st.lab[r.id] ? '✅ ' : ''}Reto ${i+1}: ${r.t}</h3>${num(PIDE[r.tipo])}${falta(PIDE[r.tipo]) ? aviso(falta(PIDE[r.tipo])) : `<button class="btn" data-r="${i}">Abrir</button>`}</div>`).join('')}</div><div id="zreto"></div>`;
  $$(main, '[data-r]').forEach(b => b.onclick = () => {
    const r = RETOS[+b.dataset.r], z = main.querySelector('#zreto');
    main.classList.add('ancha');
    z.innerHTML = `<h2>${r.t}</h2><p>${r.caso}</p><div id="zsim"></div><h3>¿Cuál es la falla?</h3><div class="piezas">${mezcla(r.op).map(o => `<button class="btn sec" data-o="${r.op.indexOf(o)}">${o}</button>`).join('')}</div><p id="fin" role="status"></p>`;
    Motor.montar(z.querySelector('#zsim'), r.tipo, { medir:true, sostener:r.sostener, falla:s => { s.roto[r.roto] = true; if (r.inicio) r.inicio(s); } });
    $$(z, '[data-o]').forEach(o => o.onclick = () => {
      const bien = o.dataset.o === '0';
      z.querySelector('#fin').innerHTML = bien ? `<span class="ok">¡Correcto!</span> ${r.why}` : '<span class="mal">Esa no es.</span> Vuelve a medir: busca el punto donde la tensión entra y no sale.';
      if (bien) { st.lab[r.id] = 1; guardar(); }
    });
    z.scrollIntoView();
  });
};

/* ---------- calculadora ---------- */
window.VISTAS.calculadora = main => {
  if (falta('calculo')) { main.innerHTML = `<h1>Calculadora de motor</h1>${aviso(falta('calculo'))}`; return; }
  main.innerHTML = `<h1>Calculadora de motor</h1><p>Estima la corriente y los equipos de partida. Con la corriente de placa el resultado es mejor.</p>${antes('calculo')}
  <form class="rejilla" onsubmit="return false"><label>Potencia (HP)<input id="hp" type="number" min="0.1" step="any" value="5"></label><label>Tensión (V)<input id="v" type="number" min="100" value="220"></label><label>Motor<select id="f"><option value="3">Trifásico</option><option value="1">Monofásico</option></select></label><label>cos φ<input id="fp" type="number" step="0.01" min="0.1" max="1" value="0.8"></label><label>Rendimiento<input id="n" type="number" step="0.01" min="0.1" max="1" value="0.85"></label><label>Corriente de placa (A, opcional)<input id="ip" type="number" step="any" min="0"></label></form>
  <div id="res" role="status"></div>${rev('el resultado es de estudio. Cables y protecciones reales salen de las tablas de la NTC 2050 sección 430, del catálogo y de las condiciones de la instalación.')}`;
  const g = i => +main.querySelector('#' + i).value;
  const calc = () => {
    const tri = g('f') === 3, est = g('hp') * 746 / ((tri ? Math.sqrt(3) : 1) * g('v') * g('fp') * g('n')), I = g('ip') > 0 ? g('ip') : est;
    const res = main.querySelector('#res');
    if (!(I > 0 && isFinite(I))) return res.textContent = 'Completa los datos con números mayores que cero.';
    const ac3 = [9,12,18,25,32,40,50,65,80,95].find(a => a >= I);
    const f = x => x.toFixed(1).replace('.', ',');
    res.innerHTML = `<div class="resultado">Corriente del motor: <b>${f(I)} A</b> ${g('ip') > 0 ? '(de placa)' : '(estimada)'}<br>Contactor AC-3: <b>${ac3 ? ac3 + ' A' : 'mayor de 95 A, según catálogo'}</b><br>Térmico o guardamotor: rango que incluya <b>${f(I)} A</b><br>Conductores: capacidad de al menos <b>${f(I*1.25)} A</b> (125 %), antes de correcciones</div>`;
  };
  $$(main, 'input,select').forEach(e => e.oninput = calc); calc();
};

/* ---------- lista para el electricista ---------- */
window.VISTAS.revisar = main => {
  const filas = M.flatMap(m => m.lecciones.flatMap(([t,h]) => (h.match(/<div class="revisar">[\s\S]*?<\/div>/g) || []).map(x => [m, t, x.replace(/<[^>]+>/g, '').replace('⚡ Por revisar por un electricista: ', '')])));
  main.innerHTML = `<h1>Por revisar por un electricista</h1><p class="lead">Todo lo que este curso marca para confirmar antes de usarlo en una instalación real. Aplican RETIE y NTC 2050.</p>
  <p class="nota">Además: el curso completo, los diagramas y la calculadora aún no tienen revisión de un electricista.</p>
  <ol>${filas.map(([m,t,x]) => `<li><a href="#m-${m.id}">${m.t}</a> · ${t}: ${x}</li>`).join('')}</ol>`;
};

/* en la página del módulo: las prácticas que abre su prueba */
window.BotonesLab = (id, zona) => {
  if (!zona) return;
  const lista = [
    ...Object.entries(Motor.TIPOS).filter(([k]) => PIDE[k] === id).map(([k,t]) => ['sim-' + k, 'Simulador: ' + t]),
    ...LABS.filter(l => l.mod === id).map(l => ['guias', 'Laboratorio: ' + l.t]),
    ...RETOS.filter(r => PIDE[r.tipo] === id).map(r => ['retos', 'Reto de falla: ' + r.t]),
    ...(id === 'contactor' ? [['libre', 'Armar mi propio circuito']] : []),
    ...(id === 'calculo' ? [['calculadora', 'Calculadora de motor']] : [])
  ];
  let caja = zona.querySelector('.practicas');
  if (!lista.length) return;
  if (!caja) { caja = document.createElement('div'); caja.className = 'caja practicas'; zona.prepend(caja); }
  const f = falta(id);
  caja.innerHTML = `<h3>${f ? '🔒 Prácticas de este módulo' : '🔓 Prácticas desbloqueadas'}</h3>${f ? `<p class="nota">Aprueba la prueba de abajo para abrirlas:</p><ul>${lista.map(x => `<li class="bloqueado">${x[1]}</li>`).join('')}</ul>` : `<p>${lista.map(x => `<a class="btn sec" href="#${x[0]}">${x[1]}</a>`).join(' ')}</p>`}`;
};

/* dibuja los esquemas que piden las lecciones */
window.DespuesModulo = zona => $$(zona, '.dib').forEach(d => d.innerHTML = Motor.dibujo(d.dataset.dib));
})();

/* siglas y palabras técnicas de este curso: [cómo aparece (expresión), explicación]; las marca siglas.js */
window.GLOSAS = [
  ['gG','Fusible de uso general: protege cables de sobrecarga y de cortocircuito.'],
  ['aM','Fusible para acompañar motores: aguanta el pico de arranque y solo protege de cortocircuito. Necesita relé térmico.'],
  ['NA','Normalmente abierto: en reposo no deja pasar la corriente; al accionarlo, sí.'],
  ['NC','Normalmente cerrado: en reposo deja pasar la corriente; al accionarlo, la corta.'],
  ['AC-\\d|DC-\\d','Categoría de uso: dice para qué trabajo sirve el contactor. AC-1 es carga como resistencias; AC-3, arrancar motores comunes; AC-4, frenar, invertir o dar toques.'],
  ['CA','Corriente alterna: cambia de sentido muchas veces por segundo. Es la de la red.'],
  ['CC','Corriente continua: va siempre en el mismo sentido, como la de una batería.'],
  ['Hz','Hercio: veces por segundo que se repite la corriente alterna. En Colombia son 60.'],
  ['HP','Caballo de fuerza: potencia del motor. 1 HP son unos 746 W.'],
  ['kW','Kilovatio: 1000 vatios de potencia.'],
  ['mA','Miliamperio: milésima parte de un amperio.'],
  ['kA','Kiloamperio: 1000 amperios.'],
  ['In','Corriente nominal: la corriente normal para la que está hecho un aparato.'],
  ['Ip','Corriente de arranque: la que toma el motor en el instante en que arranca.'],
  ['cos ?φ','Factor de potencia: qué parte de la corriente que toma el motor se convierte en potencia útil. Va de 0 a 1.'],
  ['η','Rendimiento: qué parte de la energía que entra sale como fuerza en el eje. El resto se vuelve calor.'],
  ['[Ff]actor de potencia','Qué parte de la corriente que toma el motor se convierte en potencia útil. Va de 0 a 1.'],
  ['FS|[Ff]actor de servicio','Margen de carga extra que el motor soporta: 1,15 significa hasta 15 % más, en las condiciones de la placa.'],
  ['IP','Grado de protección contra polvo y agua. Entre más altos los dos números, más protegido.'],
  ['RETIE','Reglamento Técnico de Instalaciones Eléctricas: la norma obligatoria en Colombia.'],
  ['NTC','Norma Técnica Colombiana. La NTC 2050 es el Código Eléctrico Colombiano.'],
  ['RETILAP','Reglamento Técnico de Iluminación y Alumbrado Público.'],
  ['RITEL','Reglamento para las redes de telecomunicaciones dentro de las edificaciones.'],
  ['CONTE','Consejo Nacional de Técnicos Electricistas: expide la matrícula profesional del técnico.'],
  ['IEC','Comisión Electrotécnica Internacional: normas y símbolos de estilo europeo.'],
  ['NEMA','Asociación de fabricantes de Estados Unidos: normas de estilo americano.'],
  ['IEEE','Instituto internacional de ingenieros eléctricos y electrónicos; publica normas.'],
  ['ISO','Organización Internacional de Normalización.'],
  ['AWG','Calibre americano de cables: entre más pequeño el número, más grueso el cable.'],
  ['THHN','Tipo de cable con aislamiento que resiste calor y forro de nailon, muy usado en instalaciones.'],
  ['CAT III','Categoría de seguridad de un multímetro: apto para medir en tableros de distribución.'],
  ['DIN','Riel DIN: la riel metálica del tablero donde se enganchan los aparatos.'],
  ['NH','Fusible grande de cuchillas. Se saca con una manija aislada.'],
  ['[Dd]iazed','Fusible de botella que se enrosca.'],
  ['LED','Lucecita de bajo consumo que se usa como indicador.'],
  ['[123]P','Número de polos: cuántos conductores corta a la vez.'],
  ['PLC','Controlador lógico programable: un pequeño computador que hace el mando con un programa en vez de cables.'],
  ['LOGO!?|Zelio','Marcas de relés programables: un PLC pequeño para tareas sencillas.'],
  ['VFD','Variador de frecuencia: prende, apaga y además cambia la velocidad del motor.'],
  ['PNP','Sensor que entrega positivo por su cable de señal cuando detecta.'],
  ['NPN','Sensor que entrega 0 V por su cable de señal cuando detecta.'],
  ['PE','Tierra de protección: el cable que lleva una falla a tierra para que no te dé corriente.'],
  ['YY','Doble estrella: forma de unir por dentro los devanados del motor.'],
  ['ΔΔ','Doble triángulo: forma de unir por dentro los devanados del motor.'],
  ['IVA','Impuesto al valor agregado.'],
  ['K(?:M\\d?|\\d)','En el plano, K o KM con un número es un contactor.'],
  ['KT\\d?','En el plano, KT es un temporizador: actúa después de un tiempo.'],
  ['KA\\d?','En el plano, KA es un relé auxiliar: solo trae contactos para el mando.'],
  ['S\\d','En el plano, S con un número es un pulsador, selector o sensor.'],
  ['Q\\d|QM','En el plano, Q es el breaker o seccionador que alimenta y protege.'],
  ['F\\d|FR','En el plano, F es una protección: fusible o relé térmico (FR).'],
  ['H\\d','En el plano, H es un piloto: la luz que avisa.'],
  ['AUTO','Modo automático: el aparato actúa solo, según lo programado.'],
  ['ON','Encendido.'],
  ['OFF','Apagado.'],
  ['BZ','En el plano, BZ es una sirena o zumbador de aviso.'],
  ['RH','En el plano, RH es un temporizador digital por horario (reloj).'],
  ['SA','En el plano, SA es un selector: se deja en la posición que se escoja.'],
  ['L[123]','L1, L2 y L3 son las tres fases de la red.'],
  ['A1|A2','A1 y A2 son los dos bornes de la bobina.'],
  ['13-14|23-24','Números de bornes de un contacto NA (abierto en reposo).'],
  ['11-12|21-22','Números de bornes de un contacto NC (cerrado en reposo).'],
  ['95-96','Contacto NC del relé térmico: se abre cuando dispara.'],
  ['97-98','Contacto NA del relé térmico: se cierra cuando dispara; sirve para el piloto de falla.'],
  ['[Cc]apacidad de ruptura','El cortocircuito más grande que un breaker o fusible puede cortar sin dañarse.'],
  ['[Ss]obrecarga','El motor hace más fuerza de la debida y toma corriente de más; se calienta poco a poco.'],
  ['[Cc]ortocircuito','Dos puntos que no debían tocarse se unen y pasa una corriente enorme de golpe.'],
  ['[Rr]el[eé] térmico','Aparato que protege el motor de la sobrecarga: si pasa corriente de más un rato, abre el mando.'],
  ['[Gg]uardamotor(?:es)?','Breaker especial para motores, con ajuste de corriente: protege de sobrecarga y cortocircuito.'],
  ['[Cc]ontactor(?:es)?','Interruptor grande que se cierra con un electroimán; con él se prende el motor desde un botón.'],
  ['[Bb]obina','El electroimán del contactor o relé: al darle tensión, mueve los contactos.'],
  ['[Ee]nclavamiento','Bloqueo que impide que dos contactores entren a la vez.'],
  ['[Cc]ircuito de sello|[Cc]ontacto de sello','Un contacto NA del propio contactor, en paralelo con Marcha, que lo deja prendido al soltar el botón.'],
  ['[Cc]ircuito de mando','La parte de poca corriente que decide cuándo entra el contactor.'],
  ['[Cc]ircuito de fuerza','La parte de mucha corriente que alimenta el motor.'],
  ['[Ss]eccionador(?:es)?','Interruptor para aislar y poner candado antes de trabajar.'],
  ['[Bb]ornes?','El tornillo o punto donde se conecta un cable.'],
  ['[Cc]ontinuidad','Que hay camino unido entre dos puntos; el multímetro pita. Se mide sin energía.'],
  ['[Aa]rrancador(?:es)? suaves?','Aparato que sube la tensión poco a poco para que el motor arranque sin tirón.'],
  ['[Vv]ariador(?:es)?','Aparato que además de prender el motor le cambia la velocidad.'],
  ['[Dd]eslizamiento','Lo que el motor gira de menos frente a la velocidad del campo magnético.'],
  ['[Jj]aula de ardilla','El motor trifásico más común: su rotor parece una jaula de barras.'],
  ['[Pp]resostato','Interruptor que actúa según la presión.'],
  ['[Tt]ermostato','Interruptor que actúa según la temperatura.'],
  ['[Ff]inal(?:es)? de carrera','Interruptor que se acciona cuando una pieza llega a su tope.'],
  ['[Ff]otocelda','Sensor que actúa con la luz.'],
  ['[Ff]lotador','Interruptor que actúa según el nivel del agua.']
];
