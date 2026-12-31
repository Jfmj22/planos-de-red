(() => {
const CURSOS = window.CURSOS;
let elegido = null; try { elegido = localStorage.getItem('academia-curso'); } catch (e) {}
const C = CURSOS.find(c => c.id === elegido) || CURSOS[0];
const M = C.modulos, GLOSARIO = C.glosario || {}, COMPARADOR = C.comparador || [], SIMPLE = C.simple || {}, EXAMENES = C.examenes, $ = s => document.querySelector(s), main = $('#contenido');
const KEY = C.clave || 'academia-' + C.id;
let st = { quiz:{}, leidas:{}, examenes:{}, lab:{}, nombre:'' };
try { st = Object.assign(st, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} if (window.Nube) window.Nube.cambio(); };
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const mezcla = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const azar = (a, b) => a + (Math.random() * (b - a + 1) | 0);
const APRUEBA = 80;
let reloj = null;

const BANCO = M.flatMap(m => m.quiz.map(q => ({ q, mod:m.t })));
const extra = (l, n) => l.map(q => ({ q, mod:n }));
function preguntasDe(id) {
  const e = EXAMENES[id];
  if (!e.base) return mezcla(BANCO).slice(0, e.n);
  const propias = e.propias || [], otro = e.excluye && new RegExp(e.excluye);
  const fuera = otro && otro.test('Cisco') ? window.SOLO_CISCO || [] : [];
  const comunes = M.filter(m => e.base.includes(m.id)).flatMap(m => m.quiz.filter(q => (!otro || !otro.test(q[0])) && !fuera.includes(q[0])).map(q => ({ q, mod:m.t })));
  return mezcla(propias.concat(mezcla(comunes).slice(0, e.n - propias.length)));
}

/* ---------- navegación ---------- */
const aprobado = id => (st.quiz[id] || 0) >= APRUEBA;
/* módulo que falta aprobar para desbloquear una práctica; null si ya se puede */
window.Falta = id => { const i = M.findIndex(m => m.id === id); return i < 0 || aprobado(id) ? null : { id, n:i + 1, t:M[i].t }; };
function puertos() {
  return `<div class="puertos" role="list" aria-label="Progreso por módulo">${M.map((m,i) => `<a role="listitem" href="#m-${m.id}" class="puerto ${aprobado(m.id)?'on':st.leidas[m.id]?'medio':''}" title="${esc(m.t)}"><i></i>${i+1}</a>`).join('')}</div>`;
}
const ICONOS = { retos:'🔧', calculadora:'🧮', revisar:'⚡', inicio:'🏠', simulador:'🖥️', guias:'🧪', examenes:'📝', 'lab-subred':'🧮', 'lab-cli':'⌨️', 'lab-camaras':'📷', 'lab-optica':'💡', tarjetas:'🃏', comparador:'⚖️', alcance:'🎯', certificado:'🎓', seguimiento:'📊' };
const plano = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
let abiertos = null, ultimo = '';
function menu(actual) {
  const sig = M.find(m => !aprobado(m.id)), hechos = M.filter(m => aprobado(m.id)).length;
  const niveles = [...new Set(M.map(m => m.nivel))];
  const activo = actual.startsWith('m-') ? M.find(m => 'm-' + m.id === actual) : null;
  /* se abre el nivel del módulo que estás viendo; si no, el del que sigue */
  if (!abiertos) abiertos = new Set([(activo || sig || M[0]).nivel]);
  if (actual !== ultimo && activo) abiertos.add(activo.nivel);
  ultimo = actual;
  const acceso = (k, t) => `<a class="acceso" href="#${k}"><span aria-hidden="true">${ICONOS[k]}</span>${t}</a>`;
  const item = (k, t) => `<a class="herr" href="#${k}"><span aria-hidden="true">${ICONOS[k] || '•'}</span>${t}</a>`;
  let h = `<div class="accesos">${acceso('inicio','Inicio')}${(C.labs || []).some(l => l[0] === 'simulador') ? acceso('simulador','Simulador') + acceso('guias','Laboratorios') : ''}${acceso('examenes','Exámenes')}</div>`;
  if (sig) h += `<a class="seguir" href="#m-${sig.id}"><small>Sigue aquí · módulo ${M.indexOf(sig)+1}</small>${sig.t} →</a>`;
  h += `<div class="avance"><span>Avance: <b>${hechos} de ${M.length}</b></span><progress max="${M.length}" value="${hechos}"></progress></div>
  <input id="buscar-mod" type="search" placeholder="${C.buscar || '🔍 Buscar tema: VLAN, cámaras, VPN…'}" aria-label="Buscar módulo"><p id="sin" class="nota" hidden>No hay módulos con esa palabra.</p>`;
  h += niveles.map((nv, n) => {
    const lista = M.filter(m => m.nivel === nv), ok = lista.filter(m => aprobado(m.id)).length;
    return `<details class="grupo g${n % 6}" data-nivel="${esc(nv)}"${abiertos.has(nv)?' open':''}><summary><span class="g-t">${nv}</span><span class="g-n">${ok===lista.length?'✓ ':''}${ok}/${lista.length}</span><progress max="${lista.length}" value="${ok}"></progress></summary>${lista.map(m => `<a class="mod ${aprobado(m.id)?'hecho':''} ${m===sig?'toca':''}" href="#m-${m.id}" data-b="${esc(plano(m.t + ' ' + (SIMPLE[m.id] || '')))}"><i>${aprobado(m.id)?'✓':M.indexOf(m)+1}</i><span>${m.t}</span></a>`).join('')}</details>`;
  }).join('');
  h += `<h4>Herramientas para practicar</h4><div class="herramientas">${(C.labs || []).filter(l => l[0] !== 'simulador' && l[0] !== 'guias').map(([k,t]) => item(k,t)).join('')}${item('tarjetas','Tarjetas de repaso')}</div>
  <h4>Consultar</h4><div class="herramientas">${COMPARADOR.length ? item('comparador','Comparador de comandos') : ''}${item('alcance','Temarios y alcance')}${item('certificado','Constancia')}${window.Nube && window.Nube.admin ? item('seguimiento','Seguimiento') : ''}</div>`;
  if (CURSOS.length > 1) h = `<select id="curso" aria-label="Academia">${CURSOS.map(c => `<option value="${c.id}"${c===C?' selected':''}>${c.nombre}</option>`).join('')}</select>` + h;
  const nav = $('#menu'); nav.innerHTML = h;
  if ($('#curso')) $('#curso').onchange = e => { try { localStorage.setItem('academia-curso', e.target.value); } catch (x) {} location.hash = 'inicio'; location.reload(); };
  const grupos = [...nav.querySelectorAll('.grupo')];
  let buscando = false;
  grupos.forEach(g => g.querySelector('summary').onclick = () => { if (!buscando) setTimeout(() => g.open ? abiertos.add(g.dataset.nivel) : abiertos.delete(g.dataset.nivel)); });
  $('#buscar-mod').oninput = e => {
    const q = plano(e.target.value.trim()); buscando = !!q; let total = 0;
    grupos.forEach(g => {
      let n = 0;
      g.querySelectorAll('.mod').forEach(a => { const ok = !q || a.dataset.b.includes(q); a.hidden = !ok; if (ok) n++; });
      g.hidden = !n; g.open = q ? n > 0 : abiertos.has(g.dataset.nivel); total += n;
    });
    $('#sin').hidden = total > 0;
  };
  nav.querySelectorAll('a').forEach(a => {
    a.classList.toggle('activo', a.getAttribute('href') === '#' + actual && !a.classList.contains('seguir'));
    a.addEventListener('click', () => abrirMenu(false));
  });
}
function abrirMenu(si) {
  $('#lateral').classList.toggle('abierto', si);
  $('#abrir').textContent = si ? '✕ Cerrar' : '☰ Menú';
  $('#abrir').setAttribute('aria-expanded', si);
}

/* ---------- vistas ---------- */
const V = {};
V.inicio = () => {
  const n = M.filter(m => aprobado(m.id)).length;
  const sig = M.find(m => !aprobado(m.id));
  main.innerHTML = `<h1>${C.portada.titulo}</h1>
  <p class="lead">${C.portada.lead}</p>
  ${puertos()}
  <p><b>${n} de ${M.length}</b> módulos aprobados. Se aprueba cada uno con ${APRUEBA}% en su prueba.</p>
  <p>${sig ? `<a class="btn" href="#m-${sig.id}">${n||Object.keys(st.leidas).length?'Continuar':'Empezar'}: ${sig.t}</a>` : '<a class="btn" href="#examenes">Presentar el examen final</a>'}</p>
  ${C.portada.guia}
  <p class="nota">${C.portada.nota} ${window.Nube && window.Nube.correo ? 'Entraste como ' + esc(window.Nube.correo) + '. Tu avance se guarda con tu correo y el administrador del curso puede verlo.' : 'Tu avance se guarda solo en este navegador.'}</p>`;
};

V.modulo = id => {
  const i = M.findIndex(m => m.id === id), m = M[i];
  if (!m) return V.inicio();
  st.leidas[id] = 1; guardar();
  main.innerHTML = `<p class="ruta">Módulo ${i+1} · ${m.nivel}</p><h1>${m.t}</h1><p class="simple"><b>En palabras sencillas:</b> ${SIMPLE[m.id] || m.t}</p>
  ${window.NetAcad ? NetAcad(m.id) : ''}
  ${m.lecciones.map(([t,h]) => `<section><h2>${t}</h2>${h}</section>`).join('')}
  <div id="actividades"></div>
  <p><button class="btn" id="ir">Presentar la prueba (${m.quiz.length} preguntas)</button>${st.quiz[id]!=null?` <span>Mejor nota: ${st.quiz[id]}%</span>`:''}</p>
  <div id="zona"></div>
  <p class="pasos">${i?`<a href="#m-${M[i-1].id}">← ${M[i-1].t}</a>`:'<span></span>'}${M[i+1]?`<a href="#m-${M[i+1].id}">${M[i+1].t} →</a>`:'<a href="#examenes">Exámenes →</a>'}</p>`;
  main.querySelectorAll('section table').forEach(t => { if (!t.closest('.marca-paso, .ancho')) { const d = document.createElement('div'); d.className = 'ancho'; t.replaceWith(d); d.append(t); } });
  if (window.Entrenador) main.querySelectorAll('.entrena').forEach(d => window.Entrenador(d, d.dataset.tipo));
  if (window.Actividades) window.Actividades(m, $('#actividades'), st, guardar);
  if (window.BotonesLab) window.BotonesLab(m.id, $('#actividades'));
  if (window.DespuesModulo) window.DespuesModulo(main);
  $('#ir').onclick = () => evaluar($('#zona'), mezcla(m.quiz).map(q => ({q, mod:m.t})), nota => {
    st.quiz[id] = Math.max(nota, st.quiz[id] || 0); guardar(); menu('m-' + id);
    if (window.BotonesLab) window.BotonesLab(id, $('#actividades'));
  });
};

/* Motor de pruebas y exámenes */
function evaluar(zona, lista, alTerminar, minutos) {
  clearInterval(reloj);
  const items = lista.map(x => ({ ...x, op: mezcla(x.q.slice(1,5)) }));
  zona.innerHTML = `${minutos?'<div class="reloj" id="reloj"></div>':''}<form id="f">${items.map((x,i) => `<fieldset><legend>${i+1}. ${esc(x.q[0])}</legend>${x.op.map((o,j) => `<label><input type="radio" id="p${i}o${j}" name="p${i}" value="${j}"> ${esc(o)}</label>`).join('')}<div class="exp"></div></fieldset>`).join('')}
  <p><button class="btn">Calificar</button> <span id="aviso" role="status"></span></p></form><div id="res" role="status"></div>`;
  const f = zona.querySelector('#f');
  let confirmado = false, hecho = false;
  const calificar = () => {
    if (hecho) return; hecho = true; clearInterval(reloj);
    let bien = 0; const fallos = {};
    f.querySelectorAll('fieldset').forEach((fs,i) => {
      const x = items[i], sel = fs.querySelector('input:checked');
      const ok = sel && x.op[+sel.value] === x.q[1];
      if (ok) bien++; else fallos[x.mod] = (fallos[x.mod] || 0) + 1;
      fs.className = ok ? 'bien' : 'mal';
      fs.querySelector('.exp').innerHTML = `${ok?'Correcto.':'Respuesta correcta: <b>'+esc(x.q[1])+'</b>.'} ${esc(x.q[5])}`;
      fs.querySelectorAll('input').forEach(n => n.disabled = true);
    });
    const nota = Math.round(bien * 100 / items.length);
    f.querySelector('button').hidden = true; $('#aviso').textContent = '';
    const rep = Object.entries(fallos).sort((a,b) => b[1]-a[1]).slice(0,4);
    const res = zona.querySelector('#res');
    res.innerHTML = `<div class="resultado ${nota>=APRUEBA?'bien':'mal'}"><strong>${nota}%</strong> ${bien} de ${items.length}. ${nota>=APRUEBA?'Aprobado.':'Aún no alcanzas el '+APRUEBA+'%.'}${rep.length && minutos?'<br>Repasa: '+rep.map(r=>esc(r[0])+' ('+r[1]+')').join(', '):''}<br><button class="btn sec" id="otra">Intentar de nuevo</button></div>`;
    res.querySelector('#otra').onclick = () => { evaluar(zona, mezcla(lista), alTerminar, minutos); zona.scrollIntoView(); };
    alTerminar(nota); res.scrollIntoView({block:'center'});
  };
  f.onsubmit = e => {
    e.preventDefault();
    const faltan = items.length - f.querySelectorAll('input:checked').length;
    if (faltan && !confirmado) { confirmado = true; $('#aviso').textContent = `Faltan ${faltan} sin responder. Pulsa Calificar otra vez para terminar así.`; return; }
    calificar();
  };
  if (minutos) {
    const fin = Date.now() + minutos * 60000;
    const tic = () => {
      const s = Math.max(0, Math.round((fin - Date.now()) / 1000));
      const el = $('#reloj'); if (!el) return clearInterval(reloj);
      el.textContent = `Tiempo restante ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
      if (!s) calificar();
    };
    reloj = setInterval(tic, 1000); tic();
  }
}

/* qué módulos cubre cada examen y cuáles faltan por aprobar */
const cobertura = e => {
  const cubre = e.base ? M.filter(m => e.base.includes(m.id)) : M, faltan = cubre.filter(m => !aprobado(m.id));
  if (!faltan.length) return `<p class="nota">Ya aprobaste los ${cubre.length} módulos que cubre.</p>`;
  return `<details class="faltan"><summary>Cubre ${cubre.length} módulos; te faltan ${faltan.length} por aprobar</summary><p class="nota">Puedes presentarlo, pero habrá preguntas de temas que aún no has visto:</p><ul>${faltan.map(m => `<li><a href="#m-${m.id}">${M.indexOf(m) + 1}. ${esc(m.t)}</a></li>`).join('')}</ul></details>`;
};

V.examenes = () => {
  main.innerHTML = `<h1>Exámenes</h1><p class="lead">Cronometrados, con preguntas al azar y explicación de cada respuesta. Se aprueban con ${APRUEBA}%. Si sales de esta página, el intento se pierde.</p>
  <div class="tarjetas">${Object.entries(EXAMENES).map(([k,e]) => `<div class="caja ${k}"><h3>${e.t}</h3><p>${e.n} preguntas · ${e.min} minutos</p><p>${st.examenes[k]!=null?'Mejor nota: '+st.examenes[k]+'%':'Sin intentos'}</p>${cobertura(e)}<button class="btn" data-ex="${k}">Comenzar</button></div>`).join('')}</div><div id="zona"></div>`;
  main.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => {
    const k = b.dataset.ex, e = EXAMENES[k];
    $('.tarjetas').hidden = true;
    evaluar($('#zona'), preguntasDe(k), n => { st.examenes[k] = Math.max(n, st.examenes[k] || 0); guardar(); }, e.min);
  });
};

/* ---------- laboratorio de subredes ---------- */
const aIp = n => [24,16,8,0].map(b => (n >>> b) & 255).join('.');
const deIp = s => { const p = s.trim().split('.'); return p.length === 4 && p.every(x => /^\d{1,3}$/.test(x) && +x < 256) ? p.reduce((a,x) => a*256 + +x, 0) : null; };
function calc(ip, pre) {
  const mask = pre ? (0xffffffff << (32 - pre)) >>> 0 : 0;
  const red = (ip & mask) >>> 0, bc = (red | (~mask >>> 0)) >>> 0;
  return { mask:aIp(mask), red:aIp(red), bc:aIp(bc), ini:aIp(red+1), fin:aIp(bc-1), hosts:String(2 ** (32-pre) - 2) };
}
V['lab-subred'] = () => {
  main.innerHTML = `<h1>Laboratorio de subredes</h1><h2>Entrenador</h2><p><label>Qué quieres practicar <select id="tipo"><option value="mascara">1. Pasar de / a máscara</option><option value="red">2. Red, broadcast y equipos</option><option value="hablan">3. ¿Se hablan o no?</option><option value="cual">4. Qué máscara me sirve</option><option value="grande">5. Corte en el tercer número</option><option value="hablan3">6. ¿Se hablan? (tercer número)</option></select></label></p><div id="ej"></div>
  <h2>Calculadora</h2><p><label>IP <input id="cip" value="192.168.10.77"></label> <label>Prefijo /<input id="cpre" type="number" min="1" max="30" value="26"></label></p><div id="cres"></div>`;
  const campos = [['mask','Máscara'],['red','Dirección de red'],['bc','Broadcast'],['ini','Primer host'],['fin','Último host'],['hosts','Hosts útiles']];
  const elegir = () => window.Entrenador($('#ej'), $('#tipo').value);
  $('#tipo').onchange = elegir;
  const calcular = () => {
    const ip = deIp($('#cip').value), pre = +$('#cpre').value;
    if (ip === null || !(pre >= 1 && pre <= 30)) return $('#cres').textContent = 'Escribe una IPv4 válida y un prefijo entre 1 y 30.';
    const r = calc(ip, pre);
    $('#cres').innerHTML = `<table>${campos.map(([k,t]) => `<tr><th>${t}</th><td><code>${r[k]}</code></td></tr>`).join('')}</table><h3>Cómo se saca</h3><ol>${window.Subneteo.pasosRed($('#cip').value.trim().split('.').map(Number), pre).map(x => `<li>${x}</li>`).join('')}</ol>`;
  };
  $('#cip').oninput = $('#cpre').oninput = calcular; elegir(); calcular();
};

/* ---------- consola simulada ---------- */
const PRACTICAS = {
 cisco: [
  ['Nombre e interfaz', [['Entra al modo privilegiado','enable','Router>','Router#'],['Entra a configuración global','configure terminal','Router#','Router(config)#'],['Nombra el equipo R1','hostname R1','Router(config)#','R1(config)#'],['Entra a la interfaz GigabitEthernet0/0','interface g0/0','R1(config)#','R1(config-if)#'],['Asigna 192.168.1.1/24','ip address 192.168.1.1 255.255.255.0','R1(config-if)#'],['Enciende la interfaz','no shutdown','R1(config-if)#']]],
  ['VLAN y troncal', [['Entra a configuración global','configure terminal','Switch#','Switch(config)#'],['Crea la VLAN 10','vlan 10','Switch(config)#','Switch(config-vlan)#'],['Llámala VENTAS','name VENTAS','Switch(config-vlan)#'],['Entra a g0/1','interface g0/1','Switch(config-vlan)#','Switch(config-if)#'],['Ponlo en modo acceso','switchport mode access','Switch(config-if)#'],['Asigna la VLAN 10','switchport access vlan 10','Switch(config-if)#'],['Entra a g0/24','interface g0/24','Switch(config-if)#'],['Hazlo troncal','switchport mode trunk','Switch(config-if)#']]],
  ['Rutas y OSPF', [['Ruta por defecto hacia 10.0.0.2','ip route 0.0.0.0 0.0.0.0 10.0.0.2','R1(config)#'],['Crea el proceso OSPF 1','router ospf 1','R1(config)#','R1(config-router)#'],['Anuncia 192.168.1.0/24 en el área 0','network 192.168.1.0 0.0.0.255 area 0','R1(config-router)#'],['Sal al modo privilegiado','end','R1(config-router)#','R1#'],['Guarda la configuración','copy running-config startup-config','R1#']]]
 ],
 huawei: [
  ['Nombre e interfaz', [['Entra a la vista de sistema','system-view','<Huawei>','[Huawei]'],['Nombra el equipo R1','sysname R1','[Huawei]','[R1]'],['Entra a GigabitEthernet0/0/0','interface g0/0/0','[R1]','[R1-GigabitEthernet0/0/0]'],['Asigna 192.168.1.1/24','ip address 192.168.1.1 24','[R1-GigabitEthernet0/0/0]'],['Enciende la interfaz','undo shutdown','[R1-GigabitEthernet0/0/0]']]],
  ['VLAN y troncal', [['Entra a la vista de sistema','system-view','<Huawei>','[Huawei]'],['Crea las VLAN 10 y 20 de una vez','vlan batch 10 20','[Huawei]'],['Entra a g0/0/1','interface g0/0/1','[Huawei]','[Huawei-GigabitEthernet0/0/1]'],['Tipo de enlace acceso','port link-type access','[Huawei-GigabitEthernet0/0/1]'],['Asigna la VLAN 10','port default vlan 10','[Huawei-GigabitEthernet0/0/1]'],['Entra a g0/0/24','interface g0/0/24','[Huawei-GigabitEthernet0/0/1]','[Huawei-GigabitEthernet0/0/24]'],['Tipo de enlace troncal','port link-type trunk','[Huawei-GigabitEthernet0/0/24]'],['Permite las VLAN 10 y 20','port trunk allow-pass vlan 10 20','[Huawei-GigabitEthernet0/0/24]']]],
  ['Rutas y OSPF', [['Ruta por defecto hacia 10.0.0.2','ip route-static 0.0.0.0 0 10.0.0.2','[R1]'],['Crea el proceso OSPF 1','ospf 1','[R1]','[R1-ospf-1]'],['Entra al área 0','area 0','[R1-ospf-1]','[R1-ospf-1-area-0.0.0.0]'],['Anuncia 192.168.1.0/24','network 192.168.1.0 0.0.0.255','[R1-ospf-1-area-0.0.0.0]'],['Vuelve a la vista de usuario','return','[R1-ospf-1-area-0.0.0.0]','<R1>'],['Guarda la configuración','save','<R1>']]]
 ]
};
/* Acepta abreviaturas: "conf t", "int gi0/1", "dis" */
const fichas = s => s.trim().toLowerCase().replace(/\b(gigabitethernet|gig|gi|ge|g)\s*(?=\d)/g,'g').split(/\s+/);
function coincide(escrito, esperado) {
  const a = fichas(escrito), b = fichas(esperado);
  return a.length === b.length && a.every((t,i) => {
    if (t === b[i]) return true;
    const x = t.match(/^([a-z-]+)([\d\/.]*)$/), y = b[i].match(/^([a-z-]+)([\d\/.]*)$/);
    return !!(x && y && y[1].startsWith(x[1]) && x[2] === y[2]);
  });
}
V['lab-cli'] = () => {
  main.innerHTML = `<h1>Consola Cisco y Huawei</h1><p>Simulador guiado: escribe el comando que pide cada paso. Acepta abreviaturas como <code>conf t</code> o <code>sys</code>. Escribe <code>?</code> para ver la respuesta.</p>
  <p><select id="marca" aria-label="Fabricante"><option value="cisco">Cisco IOS</option><option value="huawei">Huawei VRP</option></select> <select id="prac" aria-label="Práctica">${PRACTICAS.cisco.map((p,i)=>`<option value="${i}">${p[0]}</option>`).join('')}</select></p>
  <p id="tarea" role="status"></p><div class="consola"><div id="salida"></div><form id="fc"><span id="prompt"></span><input id="cmd" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Comando"></form></div>`;
  let pasos, n, prompt;
  const pintar = () => {
    $('#prompt').textContent = prompt;
    $('#tarea').innerHTML = n < pasos.length ? `<b>Paso ${n+1} de ${pasos.length}:</b> ${pasos[n][0]}` : '<b class="ok">Práctica completada.</b>';
  };
  const linea = (t, c) => { const d = document.createElement('div'); d.textContent = t; if (c) d.className = c; $('#salida').append(d); d.scrollIntoView({block:'nearest'}); };
  const iniciar = () => { pasos = PRACTICAS[$('#marca').value][+$('#prac').value][1]; n = 0; prompt = pasos[0][2]; $('#salida').innerHTML = ''; pintar(); };
  $('#marca').onchange = $('#prac').onchange = iniciar;
  $('#fc').onsubmit = e => {
    e.preventDefault(); const v = $('#cmd').value.trim(); if (!v || n >= pasos.length) return;
    linea(prompt + ' ' + v); $('#cmd').value = '';
    if (v === '?') return linea('Comando: ' + pasos[n][1], 'pista');
    if (coincide(v, pasos[n][1])) {
      prompt = pasos[n][3] || pasos[n][2]; n++;
      if (n < pasos.length) prompt = pasos[n][2];
      else prompt = pasos[n-1][3] || pasos[n-1][2];
    } else linea('% Comando no reconocido para este paso. Escribe ? para ver la respuesta.', 'pista');
    pintar();
  };
  iniciar();
};

V['lab-optica'] = () => {
  main.innerHTML = `<h1>Calculadora de presupuesto óptico</h1><p>Valores orientativos para estimar un enlace GPON. Ajusta según las hojas de datos.</p>
  <form class="rejilla" onsubmit="return false">${[['tx','Potencia Tx de la OLT (dBm)',1],['km','Distancia (km)',8],['at','Atenuación (dB/km)',0.35],['em','Empalmes (0,1 dB c/u)',6],['co','Conectores (0,3 dB c/u)',4],['sens','Sensibilidad de la ONT (dBm)',-27]].map(([i,t,v])=>`<label>${t}<input id="o-${i}" type="number" step="any" value="${v}"></label>`).join('')}<label>Splitter total<select id="o-sp"><option value="3.5">1:2</option><option value="7">1:4</option><option value="10.5">1:8</option><option value="14">1:16</option><option value="17" selected>1:32</option><option value="21">1:64</option></select></label></form><div id="ores" role="status"></div>`;
  const f = () => {
    const g = i => +$('#o-'+i).value;
    const per = g('km')*g('at') + g('em')*.1 + g('co')*.3 + g('sp'), rx = g('tx') - per, mg = rx - g('sens');
    $('#ores').innerHTML = `<div class="resultado ${mg>=3?'bien':'mal'}">Pérdida total <b>${per.toFixed(2)} dB</b> · Potencia recibida <b>${rx.toFixed(2)} dBm</b> · Margen <b>${mg.toFixed(2)} dB</b><br>${mg>=3?'El enlace es viable.':mg>=0?'Funciona, pero con menos de 3 dB de margen.':'El enlace no es viable.'}</div>`;
  };
  main.querySelectorAll('input,select').forEach(e => e.oninput = f); f();
};

V['lab-camaras'] = () => {
  main.innerHTML = `<h1>Calculadora de cámaras</h1><p>Disco para grabación continua y potencia PoE. Verifica el bitrate y los vatios en la hoja de datos de tu cámara.</p>
  <form class="rejilla" onsubmit="return false">${[['n','Número de cámaras',16],['mb','Mbps por cámara',4],['d','Días a guardar',30],['w','Vatios por cámara',8],['poe','Presupuesto PoE del switch (W)',370]].map(([i,t,v])=>`<label>${t}<input id="c-${i}" type="number" min="0" step="any" value="${v}"></label>`).join('')}</form><div id="cam" role="status"></div>`;
  const f = () => {
    const g = i => Math.max(0, +$('#c-'+i).value);
    const tb = g('n') * g('mb') * 10.8 * g('d') / 1000, w = g('n') * g('w'), nec = w * 1.2;
    $('#cam').innerHTML = `<div class="resultado">Disco útil: <b>${tb.toFixed(1)} TB</b> (compra con 20 % extra: ${(tb*1.2).toFixed(1)} TB)<br>Red hacia el grabador: <b>${(g('n')*g('mb')).toFixed(0)} Mbps</b></div><div class="resultado ${nec<=g('poe')?'bien':'mal'}">PoE: <b>${w.toFixed(0)} W</b>, con 20 % de margen ${nec.toFixed(0)} W. ${nec<=g('poe')?'El switch alcanza.':'El switch no alcanza: usa otro o reparte las cámaras.'}</div>`;
  };
  main.querySelectorAll('input').forEach(e => e.oninput = f); f();
};

V.simulador = () => window.SimUI(main);
V.guias = () => window.Guias(main, st, guardar);

V.alcance = () => {
  if (C.alcance) return void (main.innerHTML = C.alcance);
  const nivel = { S:'Teoría y práctica parcial en el simulador', T:'Teoría y ejemplos', E:'Teoría; practica en equipo real' };
  const enlaces = ids => ids.split(',').map(id => { const i = M.findIndex(m => m.id === id); return i < 0 ? '' : `<a href="#m-${id}" title="${esc(M[i].t)}">${i+1}</a>`; }).join(', ');
  main.innerHTML = `<h1>Temarios y alcance</h1><p class="lead">Lo que piden los temarios y en qué módulo de la academia está.</p>
  <div class="caja"><h3>Lo que esta academia no es</h3><p>No es un título universitario ni una certificación, no está avalada por Cisco, Huawei ni MikroTik y no reemplaza la práctica con equipos reales. Una especialización universitaria es un posgrado con profesores, laboratorios y trabajo evaluado. Que un tema aparezca aquí no significa que tenga la misma profundidad que un curso oficial.</p></div>
  ${(window.COBERTURA || []).map(c => `<h2>${c.t}</h2><p><a href="${c.url}" target="_blank" rel="noopener">Ver la fuente</a></p><div class="ancho"><table><tr><th>Peso</th><th>Tema</th><th>Módulos</th><th>Cómo se cubre</th></tr>${c.filas.map(f => `<tr><td>${f[0]}</td><td>${f[1]}</td><td>${enlaces(f[2])}</td><td>${nivel[f[3]]}</td></tr>`).join('')}</table></div>`).join('')}`;
};

V.tarjetas = () => {
  const mazo = mezcla(Object.entries(GLOSARIO).concat(COMPARADOR.map(c => [c[0] + ' (Cisco / Huawei / MikroTik)', c[1] + '  /  ' + c[2] + '  /  ' + c[3]])));
  let i = 0, vuelta = false;
  main.innerHTML = `<h1>Tarjetas de repaso</h1><button class="ficha" id="ficha"></button><p><button class="btn sec" id="ant">Anterior</button> <button class="btn" id="sigu">Siguiente</button> <span id="cuenta"></span></p><h2>Glosario</h2><dl>${Object.entries(GLOSARIO).map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
  const p = () => { $('#ficha').textContent = mazo[i][vuelta?1:0]; $('#cuenta').textContent = `${i+1} de ${mazo.length}. Toca la tarjeta para voltearla.`; };
  $('#ficha').onclick = () => { vuelta = !vuelta; p(); };
  $('#sigu').onclick = () => { i = (i+1) % mazo.length; vuelta = false; p(); };
  $('#ant').onclick = () => { i = (i-1+mazo.length) % mazo.length; vuelta = false; p(); };
  p();
};

V.comparador = () => {
  main.innerHTML = `<h1>Comparador de comandos</h1><p><input id="busca" placeholder="Buscar: vlan, ruta, guardar…" aria-label="Buscar comando"></p><div class="ancho"><table><thead><tr><th>Tarea</th><th class="th-c">Cisco IOS</th><th class="th-h">Huawei VRP</th><th>MikroTik RouterOS</th></tr></thead><tbody id="tb"></tbody></table></div>`;
  const p = () => { const q = $('#busca').value.toLowerCase(); $('#tb').innerHTML = COMPARADOR.filter(c => c.join(' ').toLowerCase().includes(q)).map(c => `<tr><td>${c[0]}</td><td><code>${esc(c[1])}</code></td><td><code>${esc(c[2])}</code></td><td><code>${esc(c[3])}</code></td></tr>`).join('') || '<tr><td colspan="4">Sin resultados. Prueba con otra palabra.</td></tr>'; };
  $('#busca').oninput = p; p();
};

V.seguimiento = () => window.Seguimiento(main, M, EXAMENES, APRUEBA);

V.certificado = () => {
  const n = M.filter(m => aprobado(m.id)).length, fin = st.examenes.final || 0;
  if (n < M.length || fin < APRUEBA) {
    main.innerHTML = `<h1>Constancia</h1><p>Se desbloquea al aprobar los ${M.length} módulos y el examen final.</p>${puertos()}<p>Módulos: <b>${n}/${M.length}</b> · Examen final: <b>${fin}%</b> (mínimo ${APRUEBA}%)</p>`; return;
  }
  main.innerHTML = `<h1>Constancia</h1><p><label>Tu nombre <input id="nom" value="${esc(st.nombre)}" maxlength="60"></label></p>
  <div class="diploma"><p>Constancia de práctica</p><h2 id="dn"></h2><p>${C.constancia ? C.constancia(M.length) : `completó los ${M.length} módulos de la academia de ${C.nombre.toLowerCase()}`} y aprobó el examen final con <b>${fin}%</b>.</p><p>${new Date().toLocaleDateString('es',{dateStyle:'long'})}</p><small>${C.aviso || 'Autoestudio. No es una certificación oficial de Cisco, Huawei ni de una institución educativa.'}</small></div>
  ${window.self === window.top ? '<p><button class="btn" id="imp">Imprimir o guardar en PDF</button></p>' : ''}`;
  const p = () => $('#dn').textContent = $('#nom').value || 'Tu nombre';
  $('#nom').oninput = () => { st.nombre = $('#nom').value; guardar(); p(); }; p();
  if ($('#imp')) $('#imp').onclick = () => window.print();
};

function ir() {
  clearInterval(reloj);
  const h = location.hash.slice(1) || 'inicio';
  menu(h);
  main.classList.remove('ancha');
  if (h.startsWith('m-')) V.modulo(h.slice(2)); else if (window.VISTAS && window.VISTAS[h]) window.VISTAS[h](main, st, guardar); else (V[h] || V.inicio)();
  abrirMenu(false);
  window.scrollTo(0,0);
}
$('#abrir').onclick = () => abrirMenu(!$('#lateral').classList.contains('abierto'));
window.addEventListener('hashchange', ir);
ir();
if (window.Nube) window.Nube.iniciar(KEY, () => st, datos => {
  if (datos) { Object.keys(st).forEach(k => delete st[k]); Object.assign(st, { quiz:{}, leidas:{}, examenes:{}, lab:{}, nombre:'' }, datos); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  const h = location.hash.slice(1) || 'inicio';
  /* no se redibuja si hay algo a medio responder */
  if ([...main.querySelectorAll('input,textarea')].some(i => i.type === 'radio' || i.type === 'checkbox' ? i.checked !== i.defaultChecked : i.value !== i.defaultValue)) menu(h); else { const y = window.scrollY; ir(); window.scrollTo(0, y); }
});
})();
