/* Modo libre: armar el circuito propio, cablearlo borne por borne y probarlo. */
(() => {
const CLAVE = 'nexo-libre-v1', PIDE = 'contactor', BASE_ANGOSTA = 570;
const FUENTES = ['L1', 'L2', 'L3', 'N'];
const COLOR = { L1:'#ca8a04', L2:'#2563eb', L3:'#dc2626', N:'#94a3b8' };
const CABLES = ['#0f766e', '#7c3aed', '#b45309', '#be123c', '#1d4ed8', '#4d7c0f', '#a21caf', '#334155'];
/* cada aparato: nombre, letra, ancho, alto, bornes de arriba y de abajo */
const TIPOS = {
  breaker:{ n:'Breaker tripolar', l:'Q', w:112, h:112, a:['1', '3', '5'], b:['2', '4', '6'] },
  paro:{ n:'Paro (NC)', l:'S', w:112, h:112, a:['11'], b:['12'] },
  marcha:{ n:'Marcha (NA)', l:'S', w:112, h:112, a:['13'], b:['14'] },
  emergencia:{ n:'Emergencia (NC)', l:'SE', w:112, h:112, a:['11'], b:['12'] },
  doble:{ n:'Botón doble NC+NA', l:'S', w:112, h:112, a:['11', '13'], b:['12', '14'] },
  selector:{ n:'Selector 0-1', l:'SA', w:112, h:112, a:['13'], b:['14'] },
  final:{ n:'Final de carrera', l:'SQ', w:112, h:112, a:['11', '13'], b:['12', '14'] },
  contactor:{ n:'Contactor', l:'K', w:232, h:116, a:['A1', '1', '3', '5', '13', '21'], b:['A2', '2', '4', '6', '14', '22'] },
  temporizador:{ n:'Temporizador 3 s', l:'KT', w:112, h:104, a:['A1', '15'], b:['A2', '16', '18'] },
  termico:{ n:'Relé térmico', l:'F', w:232, h:104, a:['1', '3', '5', '95', '97'], b:['2', '4', '6', '96', '98'] },
  piloto:{ n:'Piloto', l:'H', w:112, h:112, a:['X1'], b:['X2'] },
  motor:{ n:'Motor trifásico', l:'M', w:112, h:104, a:['U', 'V', 'W'], b:[] },
  motor1:{ n:'Motor monofásico', l:'M', w:112, h:104, a:['U1', 'U2'], b:[] },
  motor6:{ n:'Motor de 6 puntas', l:'M', w:112, h:112, a:['U1', 'V1', 'W1'], b:['W2', 'U2', 'V2'] },
  guardamotor:{ n:'Guardamotor', l:'Q', w:232, h:116, a:['1', '3', '5', '13'], b:['2', '4', '6', '14'] },
  fusible:{ n:'Fusibles', l:'FU', w:112, h:112, a:['1', '3', '5'], b:['2', '4', '6'] },
  breaker1:{ n:'Breaker de mando', l:'QM', w:112, h:112, a:['1'], b:['2'] },
  faltafase:{ n:'Relé de falta de fase', l:'FR', w:112, h:112, a:['L1', 'L2', 'L3'], b:['15', '16', '18'] },
  contactorx:{ n:'Contactor con auxiliares', l:'K', w:352, h:116, a:['A1', '1', '3', '5', '13', '21', '23', '31'], b:['A2', '2', '4', '6', '14', '22', '24', '32'] },
  pverde:{ n:'Piloto verde', l:'H', w:112, h:112, a:['X1'], b:['X2'] },
  projo:{ n:'Piloto rojo', l:'H', w:112, h:112, a:['X1'], b:['X2'] },
  pazul:{ n:'Piloto azul', l:'H', w:112, h:112, a:['X1'], b:['X2'] },
  sirena:{ n:'Sirena', l:'BZ', w:112, h:112, a:['X1'], b:['X2'] },
  flotador:{ n:'Flotador', l:'B', w:112, h:112, a:['1', '3'], b:['2', '4'] },
  presostato:{ n:'Presostato', l:'B', w:112, h:112, a:['1', '3'], b:['2', '4'] },
  termostato:{ n:'Termostato', l:'B', w:112, h:112, a:['1', '3'], b:['2', '4'] },
  flujostato:{ n:'Flujostato', l:'B', w:112, h:112, a:['1', '3'], b:['2', '4'] },
  fotocelda:{ n:'Fotocelda', l:'BF', w:112, h:112, a:['L', 'N'], b:['S'] },
  proximidad:{ n:'Sensor de proximidad', l:'BP', w:112, h:112, a:['L', 'N'], b:['S'] },
  selector3:{ n:'Selector Manual-0-Auto', l:'SA', w:112, h:112, a:['13', '23'], b:['14', '24'] },
  horario:{ n:'Temporizador de horario', l:'RH', w:112, h:112, a:['L', '3'], b:['N', '4'] }
};
const SENSORES = ['flotador', 'presostato', 'termostato', 'flujostato'];
const PILOTOS = { piloto:'#facc15', pverde:'#22c55e', projo:'#ef4444', pazul:'#3b82f6', sirena:'#a855f7' };
const CONTACTORES = ['contactor', 'contactorx'];
/* aparatos que solo actúan si les llega alimentación a estos dos bornes */
const BOBINAS = { contactor:['A1', 'A2'], contactorx:['A1', 'A2'], temporizador:['A1', 'A2'], horario:['L', 'N'], fotocelda:['L', 'N'], proximidad:['L', 'N'] };
const PARA = {
  breaker:'Protege contra cortocircuito y corta las tres fases de la fuerza.', paro:'Detiene. Es NC: si se suelta un cable, todo para.', marcha:'Arranca. Es NA: solo pasa mientras lo oprimes.', emergencia:'Botón de hongo: corta todo y queda trabado.', doble:'Un botón con un contacto NC y uno NA a la vez.', selector:'Interruptor de dos posiciones: 0 y 1.', final:'Lo acciona una parte de la máquina al llegar a su tope.', contactor:'Interruptor grande que se cierra con su bobina A1-A2.', temporizador:'Cambia sus contactos 3 segundos después de recibir tensión.', termico:'Protege el motor contra sobrecarga.', piloto:'Luz amarilla: suele avisar una falla.', motor:'Motor trifásico: necesita las tres fases.',
  motor1:'Motor de una fase y neutro (120 V).', motor6:'Sus 6 puntas permiten arrancar en estrella y seguir en triángulo.', guardamotor:'Protege el motor contra cortocircuito y sobrecarga, y lo enciende. Trae un auxiliar 13-14.', fusible:'Se funden con un cortocircuito y hay que cambiarlos.', breaker1:'Protege solamente el circuito de mando.', faltafase:'Vigila las tres fases: si falta una, abre 15-18.', contactorx:'Contactor con más auxiliares: 13-14 y 23-24 (NA), 21-22 y 31-32 (NC).', pverde:'Luz verde: suele avisar que está en marcha.', projo:'Luz roja: suele avisar que está detenido.', pazul:'Luz azul: para un segundo motor u otro aviso.', sirena:'Aviso sonoro antes de arrancar o en una falla.', flotador:'Cambia según el nivel de agua del tanque.', presostato:'Cambia según la presión de aire o agua.', termostato:'Cambia según la temperatura.', flujostato:'Cambia cuando hay flujo por la tubería.', fotocelda:'Detecta luz u objetos. Se alimenta (L, N) y entrega fase por S.', proximidad:'Detecta un objeto sin tocarlo. Se alimenta (L, N) y entrega fase por S.', selector3:'Elige Manual (13-14), apagado (0) o Automático (23-24).', horario:'Se alimenta (L, N) y cierra 3-4 dentro del horario programado.'
};
const GRUPOS = {
  'Básicos':['breaker', 'paro', 'marcha', 'contactor', 'termico', 'piloto', 'temporizador', 'motor'],
  'Mando':['paro', 'marcha', 'emergencia', 'doble', 'selector', 'selector3', 'final', 'temporizador', 'horario'],
  'Contactores':['contactor', 'contactorx'],
  'Protección':['breaker', 'breaker1', 'guardamotor', 'termico', 'fusible', 'faltafase'],
  'Señales':['pverde', 'projo', 'piloto', 'pazul', 'sirena'],
  'Sensores':['flotador', 'presostato', 'termostato', 'flujostato', 'fotocelda', 'proximidad', 'final'],
  'Motores':['motor', 'motor1', 'motor6']
};
const amplia = () => !!window.matchMedia && window.matchMedia('(min-width:860px)').matches;
let BASE = BASE_ANGOSTA;
const RED = { id:'RED', x:4, y:4, w:BASE - 8, h:54, a:[], b:FUENTES };
let ANCHO = BASE, zoom = 1;
/* a la izquierda va la fuerza y a la derecha el mando */
const FUERZA = ['breaker', 'guardamotor', 'fusible', 'contactor', 'contactorx', 'termico', 'motor', 'motor1', 'motor6'];

/* ---------- circuito guardado ---------- */
let circ = { c:[], w:[] }, est = {}, caida = false, modo = 'cablear', sel = null, reloj = {}, zona = null, oprimido = null, arrastre = null;
const version = () => amplia() ? 6 : 4;
const vacio = () => ({ v:version(), c:[], w:[] });
let info = '', categoria = 'Básicos', reto = '', historia = [], revisando = false, resultado = null;
const llave = () => reto ? CLAVE + '-' + reto : CLAVE;
const foto = () => { historia.push(JSON.stringify(circ)); if (historia.length > 40) historia.shift(); };
const cargar = () => {
  try {
    const d = JSON.parse(localStorage.getItem(llave()));
    const c = (d && d.c || []).filter(a => a && TIPOS[a.t] && /^[A-Z]+\d*$/.test(a.id) && a.id !== 'RED');
    const bornes = new Set([...FUENTES.map(f => 'RED.' + f), ...c.flatMap(a => [...TIPOS[a.t].a, ...TIPOS[a.t].b].map(b => a.id + '.' + b))]);
    return { v:d && d.v, c:c.map(a => ({ id:a.id, t:a.t, x:+a.x || 4, y:+a.y || 70 })), w:(d && d.w || []).filter(p => bornes.has(p[0]) && bornes.has(p[1])) };
  } catch (e) { return vacio(); }
};
const guardar = () => { try { localStorage.setItem(llave(), JSON.stringify(circ)); } catch (e) {} };

/* ---------- aparatos ---------- */
const medidas = a => a.id === 'RED' ? RED : TIPOS[a.t];
const todos = () => [RED, ...circ.c];
const punto = clave => {
  const [id, b] = clave.split('.'), a = todos().find(x => x.id === id), m = medidas(a);
  const arriba = m.a.includes(b), lista = arriba ? m.a : m.b, i = lista.indexOf(b), paso = m.w / lista.length;
  return { x:a.x + paso * (i + .5), y:arriba ? a.y + 14 : a.y + m.h - 14, dir:arriba ? -1 : 1 };
};
/* mesa ancha: fuerza a la izquierda, motores al lado y mando a la derecha */
const esMotor = t => t.startsWith('motor');
const lugarAncho = (t, puestos, total) => {
  const m = TIPOS[t], choca = (x, y) => puestos.some(a => x < a.x + TIPOS[a.t].w + 12 && x + m.w + 12 > a.x && y < a.y + TIPOS[a.t].h + 84 && y + m.h + 84 > a.y);
  const potencia = total.filter(a => FUERZA.includes(a.t) && !esMotor(a.t)), dos = potencia.length > 3;
  let columnas, desde = 120;
  if (esMotor(t)) {
    columnas = dos ? [104, 372] : [372, 500];
    const ys = puestos.filter(a => FUERZA.includes(a.t) && !esMotor(a.t)).map(a => a.y);
    if (ys.length) desde = Math.max(120, Math.max(...ys) - (total.filter(a => esMotor(a.t)).length - 1) * 196);
  } else if (FUERZA.includes(t)) columnas = m.w > 300 ? [30] : dos ? [104, 372] : [104];
  else columnas = dos ? [820, 980] : [720, 880];
  for (let y = desde; y < 5000; y += 14) for (const x of columnas) if (!choca(x, y)) return { x, y };
  return { x:columnas[0], y:desde };
};
const lugar = (t, puestos, total) => {
  if (amplia()) return lugarAncho(t, puestos, total || circ.c);
  const m = TIPOS[t], choca = (x, y) => puestos.some(a => x < a.x + TIPOS[a.t].w + 12 && x + m.w + 12 > a.x && y < a.y + TIPOS[a.t].h + 84 && y + m.h + 84 > a.y);
  const columnas = FUERZA.includes(t) ? (m.w > 300 ? [30] : m.w > 120 ? [104] : [104, 228]) : [446, 576, 706];
  /* los motores van debajo de toda la fuerza */
  const desde = t.startsWith('motor') ? Math.max(120, ...puestos.filter(a => FUERZA.includes(a.t) && !a.t.startsWith('motor')).map(a => a.y + TIPOS[a.t].h + 84)) : 120;
  for (let y = desde; y < 5000; y += 14) for (const x of columnas) {
    if (!FUERZA.includes(t) && x > 446 && y < 640) continue;
    if (!choca(x, y)) return { x, y };
  }
  return { x:24, y:120 };
};
const agregar = t => {
  const m = TIPOS[t];
  let n = 1; while (circ.c.some(a => a.id === m.l + n)) n++;
  const id = (nombresDe(reto)[t] || []).find(x => !circ.c.some(a => a.id === x)) || m.l + n;
  circ.c.push({ id, t, ...lugar(t, circ.c, [...circ.c, { t }]) });
  return id;
};
const ordenar = () => {
  const rango = a => { const i = FUERZA.indexOf(a.t); return i < 0 ? 20 : i; }, puestos = [];
  [...circ.c].sort((a, b) => rango(a) - rango(b)).forEach(a => { Object.assign(a, lugar(a.t, puestos, circ.c)); puestos.push(a); });
};
const quitar = id => { circ.c = circ.c.filter(a => a.id !== id); circ.w = circ.w.filter(p => !p.some(k => k.startsWith(id + '.'))); delete est[id]; clearTimeout(reloj[id]); delete reloj[id]; };

/* ---------- simulación ---------- */
const cierres = a => {
  const e = est[a.id] || {};
  switch (a.t) {
    case 'breaker': return e.on ? [] : [['1', '2'], ['3', '4'], ['5', '6']];
    case 'paro': return e.on ? [] : [['11', '12']];
    case 'marcha': return e.on ? [['13', '14']] : [];
    case 'emergencia': return e.on ? [] : [['11', '12']];
    case 'selector': return e.on ? [['13', '14']] : [];
    case 'guardamotor': return e.on ? [] : [['1', '2'], ['3', '4'], ['5', '6'], ['13', '14']];
    case 'fusible': return e.on ? [] : [['1', '2'], ['3', '4'], ['5', '6']];
    case 'breaker1': return e.on ? [] : [['1', '2']];
    case 'faltafase': return e.on ? [['15', '18']] : [['15', '16']];
    case 'contactorx': return e.on ? [['1', '2'], ['3', '4'], ['5', '6'], ['13', '14'], ['23', '24']] : [['21', '22'], ['31', '32']];
    case 'flotador': case 'presostato': case 'termostato': case 'flujostato': return e.on ? [['1', '2']] : [['3', '4']];
    case 'fotocelda': case 'proximidad': return e.on && e.act ? [['L', 'S']] : [];
    case 'horario': return e.on && e.act ? [['3', '4']] : [];
    case 'selector3': return e.pos === 1 ? [['13', '14']] : e.pos === 2 ? [['23', '24']] : [];
    case 'doble': case 'final': return e.on ? [['13', '14']] : [['11', '12']];
    case 'contactor': return e.on ? [['1', '2'], ['3', '4'], ['5', '6'], ['13', '14']] : [['21', '22']];
    case 'temporizador': return e.listo ? [['15', '18']] : [['15', '16']];
    case 'termico': return [['1', '2'], ['3', '4'], ['5', '6'], e.on ? ['97', '98'] : ['95', '96']];
    default: return [];
  }
};
/* junta bornes unidos y dice qué alimentación llega a cada grupo */
const red = (conCierres = true) => {
  const padre = {};
  const raiz = k => { while (padre[k] && padre[k] !== k) k = padre[k]; return k; };
  const unir = (x, y) => { const a = raiz(x), b = raiz(y); padre[a] = a; if (a !== b) padre[b] = a; };
  circ.w.forEach(([x, y]) => unir(x, y));
  if (conCierres) circ.c.forEach(a => cierres(a).forEach(([x, y]) => unir(a.id + '.' + x, a.id + '.' + y)));
  const fuentes = {};
  if (!caida) FUENTES.forEach(f => { const r = raiz('RED.' + f); (fuentes[r] = fuentes[r] || []).push(f); });
  return { raiz, de:k => (fuentes[raiz(k)] || [])[0] || null, corto:Object.values(fuentes).find(l => l.length > 1) || null };
};
const conTension = (r, x, y) => { const a = r.de(x), b = r.de(y); return !!a && !!b && a !== b; };
let aviso = '';
const calcular = () => {
  aviso = '';
  for (let paso = 0; paso < 60; paso++) {
    const r = red();
    if (r.corto) {
      caida = true; aviso = `⚠️ Corto circuito entre ${r.corto.join(' y ')}. Se disparó el breaker. Revisa los cables y oprime «Rearmar».`;
      circ.c.forEach(a => { if (BOBINAS[a.t] || a.t === 'faltafase') est[a.id] = { act:(est[a.id] || {}).act }; });
      break;
    }
    /* cambia un solo aparato por vuelta, como pasa en la realidad */
    const debe = a => a.t === 'faltafase' ? !(est[a.id] || {}).falta && new Set(['L1', 'L2', 'L3'].map(b => r.de(a.id + '.' + b)).filter(x => x && x !== 'N')).size === 3 : conTension(r, a.id + '.' + BOBINAS[a.t][0], a.id + '.' + BOBINAS[a.t][1]);
    const cambia = circ.c.find(a => (BOBINAS[a.t] || a.t === 'faltafase') && !!(est[a.id] || {}).on !== debe(a));
    if (!cambia) break;
    const on = !(est[cambia.id] || {}).on;
    const v = est[cambia.id] || {};
    est[cambia.id] = { on, act:v.act, falta:v.falta };
    if (paso === 59) aviso = '⚠️ El circuito vibra: se prende y se apaga solo. Revisa que una bobina no se corte a sí misma con su propio contacto NC.';
  }
  circ.c.filter(a => a.t === 'temporizador').forEach(a => {
    const e = est[a.id] || {};
    if (!e.on) { clearTimeout(reloj[a.id]); delete reloj[a.id]; }
    else if (!e.listo && !reloj[a.id] && !revisando) reloj[a.id] = setTimeout(() => { delete reloj[a.id]; if (est[a.id] && est[a.id].on) { est[a.id].listo = true; calcular(); pintar(); } }, 3000);
  });
};
const motorDe = (r, id) => {
  const t = (circ.c.find(a => a.id === id) || {}).t;
  if (t === 'motor1') { const x = r.de(id + '.U1'), y = r.de(id + '.U2'); return { gira:x && y && x !== y && (x === 'N' || y === 'N') ? 1 : 0, mal:!!(x && y && x !== y && x !== 'N' && y !== 'N') }; }
  if (t === 'motor6') {
    const a = ['U1', 'V1', 'W1'].map(b => r.de(id + '.' + b)), fin = ['U2', 'V2', 'W2'].map(b => id + '.' + b), tres = l => l.every(x => x && x !== 'N') && new Set(l).size === 3;
    if (tres(a) && new Set(fin.map(k => r.raiz(k))).size === 1 && !r.de(fin[0])) return { gira:1, modo:'Y' };
    const pares = a.map((x, i) => { const y = r.de(fin[i]); return x && y && x !== 'N' && y !== 'N' && x !== y ? [x, y].sort().join() : null; });
    if (pares.every(Boolean) && new Set(pares).size === 3) return { gira:1, modo:'D' };
    return { gira:0, zumba:a.filter(Boolean).length > 0 && fin.some(k => r.de(k)) };
  }
  const f = ['U', 'V', 'W'].map(b => r.de(id + '.' + b)), fases = f.filter(x => x && x !== 'N');
  if (new Set(fases).size === 3) return { gira:['L1L2L3', 'L2L3L1', 'L3L1L2'].includes(f.join('')) ? 1 : -1 };
  return { gira:0, zumba:new Set(f.filter(Boolean)).size > 1 };
};
/* ¿la corriente del motor sale de un térmico o de un guardamotor? */
const protegido = (cables, m) => { const sale = b => circ.c.some(f => (f.t === 'termico' || f.t === 'guardamotor') && ['2', '4', '6'].some(t => cables.raiz(f.id + '.' + t) === cables.raiz(m.id + '.' + b))); return m.t === 'motor1' ? ['U1', 'U2'].some(sale) : (m.t === 'motor6' ? ['U1', 'V1', 'W1'] : ['U', 'V', 'W']).every(sale); };
/* lo que se le dice a quien está armando */
const mensajes = () => {
  const r = red(), cables = red(false), lineas = [], cableado = k => circ.w.some(p => p.includes(k));
  if (aviso) lineas.push(aviso);
  if (!circ.c.length) lineas.push('Pon un aparato desde el cuadro de arriba, o mira el «Ejemplo».');
  circ.c.forEach(a => {
    const e = est[a.id] || {};
    if (BOBINAS[a.t] || PILOTOS[a.t]) {
      const [x, y] = PILOTOS[a.t] ? ['X1', 'X2'] : BOBINAS[a.t], sin = [x, y].filter(b => !cableado(a.id + '.' + b));
      if (sin.length) lineas.push(`${a.id}: falta cable en ${sin.join(' y ')}.`);
      else if (modo === 'probar') {
        const p = a.id + '.' + x, q = a.id + '.' + y;
        if (conTension(r, p, q)) {
          lineas.push(`✅ ${a.id} ${a.t === 'sirena' ? 'sonando' : PILOTOS[a.t] ? 'encendido' : CONTACTORES.includes(a.t) ? 'metido' : a.t === 'temporizador' ? 'energizado' + (e.listo ? ', ya cumplió el tiempo' : ', contando 3 s') : 'alimentado' + (e.act ? (a.t === 'horario' ? ', en horario' : ', detectando') : '')}.`);
          if (r.de(p) !== 'N' && r.de(q) !== 'N') lineas.push(`Ojo: ${a.id} recibe dos fases. Solo sirve si su bobina es para esa tensión.`);
        } else {
          const faltan = [[x, r.de(p)], [y, r.de(q)]].filter(v => !v[1]).map(v => v[0]);
          lineas.push(`${a.id} apagado: ${faltan.length ? 'a ' + faltan.join(' y ') + ' no le llega tensión' : 'los dos lados tienen ' + r.de(p) + ', no hay diferencia'}.`);
        }
      }
    }
    if (a.t.startsWith('motor')) {
      const bornes = [...TIPOS[a.t].a, ...TIPOS[a.t].b], puestos = bornes.filter(b => cableado(a.id + '.' + b));
      if (puestos.length < bornes.length) lineas.push(`${a.id}: faltan cables en sus puntas.`);
      else {
        if (!protegido(cables, a)) lineas.push(`⚠️ ${a.id} no pasa por un térmico ni un guardamotor: quedaría sin protección de sobrecarga.`);
        if (modo === 'probar') { const m = motorDe(r, a.id); lineas.push(m.modo ? `✅ ${a.id} girando en ${m.modo === 'Y' ? 'estrella' : 'triángulo'}.` : m.mal ? `⚠️ ${a.id} recibe dos fases (220 V) y es de 120 V.` : m.gira ? `✅ ${a.id} girando ${m.gira > 0 ? 'en un sentido ⟳' : 'al contrario ⟲'}.` : m.zumba ? `⚠️ ${a.id} zumba y no gira: le falta una fase o le llega el neutro.` : `${a.id} detenido.`); }
      }
    }
    if (a.t === 'termico' && !(cableado(a.id + '.95') && cableado(a.id + '.96'))) lineas.push(`⚠️ El 95-96 de ${a.id} no está en el mando: si dispara, no apaga nada.`);
  });
  if (modo === 'probar' && !circ.w.length && circ.c.length) lineas.push('Todavía no hay cables.');
  return lineas;
};

/* ---------- retos: se califican haciendo funcionar el circuito ---------- */
const RETOS = [
  { id:'a11', t:'Directo con marcha, paro y emergencia', piezas:{ breaker:1, contactor:1, termico:1, emergencia:1, paro:1, marcha:1, motor:1 },
    meta:'Con Marcha el motor arranca y sigue al soltar. Paro y Emergencia lo detienen. Si dispara el térmico o se baja el breaker, se apaga.' },
  { id:'a02', t:'Directo con térmico y piloto de falla', piezas:{ breaker:1, contactor:1, termico:1, paro:1, marcha:1, motor:1, piloto:1 },
    meta:'Marcha y paro como siempre. Si dispara el térmico, el motor se apaga y prende el piloto (97-98). Al rearmar no arranca solo.' },
  { id:'a07', t:'Arranque retardado con sirena', piezas:{ breaker:1, contactor:2, temporizador:1, termico:1, paro:1, marcha:1, motor:1, piloto:1 },
    meta:'Con Marcha suena la sirena (usa el piloto). A los 3 segundos se calla y arranca el motor. Un contactor hace de relé auxiliar. Paro lo detiene todo.' },
  { id:'a12', t:'Inversión de giro', piezas:{ breaker:1, contactor:2, termico:1, paro:1, marcha:2, motor:1 },
    meta:'Una marcha gira el motor en un sentido y la otra al contrario. Para cambiar hay que pasar por Paro. Nunca pueden entrar los dos contactores.' },
  { id:'a17', t:'Inversión con finales de carrera', piezas:{ breaker:1, contactor:2, termico:1, paro:1, marcha:2, final:2, motor:1 },
    meta:'Como la inversión de giro, y además cada final de carrera detiene un solo sentido (el suyo).' },
  { id:'a15', t:'Dos motores en secuencia', piezas:{ breaker:1, contactor:2, temporizador:1, termico:2, paro:1, marcha:1, motor:2 },
    meta:'Con Marcha arranca un motor y 3 segundos después el otro. Paro, o cualquiera de los dos térmicos, detiene los dos.' }
];
/* los demás arranques: tu circuito debe responder igual que el de la lección, en todas las combinaciones */
const TITULOS = { a01:'Directo (monofásico)', a03:'Temporizador digital y señales (mono)', a04:'Dos motores en secuencia (mono)', a05:'Manual-auto con flotador (mono)', a06:'Manual-auto con presostato (mono)', a08:'Manual-auto con termostato (mono)', a09:'Con guardamotor (mono)', a10:'Protegido con flujostato (mono)', a13:'Estrella–triángulo', a14:'Falta de fase y horario', a16:'Manual-auto con flotador', a18:'Manual-auto con presostato', a19:'Principal y reserva', a20:'Manual-auto con termostato' };
const SENSOR_DE = { a05:'flotador', a16:'flotador', a06:'presostato', a18:'presostato', a08:'termostato', a20:'termostato', a10:'flujostato', a17:'final' };
const LAMPARA = { H1:'pverde', H2:'projo', H3:'piloto', H4:'pazul', BZ:'sirena' };
/* qué aparato de la mesa corresponde a cada letra del diagrama */
const tipoDe = (id, d) => d === 'S0' ? 'emergencia' : d === 'S1' ? 'paro' : d === 'S2' || d === 'S3' ? 'marcha' : d[0] === 'F' && d !== 'FR' ? 'termico' : d === 'Q1' ? 'guardamotor' : d === 'SA' ? 'selector3' : d === 'RH' ? 'horario' : d === 'FR' ? 'faltafase' : d[0] === 'B' && d !== 'BZ' ? SENSOR_DE[id] : null;
const arranqueDe = id => (window.ARRANQUES || []).find(a => a.id === id);
const usadosDe = A => [...new Set([...A.red.contactos.map(x => x.d), ...A.red.cargas.map(x => x.c)])];
const motoresDe = A => { const t = A.fuerza[0]; return t === 'm1' ? ['motor1'] : t === 'm2' ? ['motor1', 'motor1'] : t === 't2' ? ['motor', 'motor'] : t === 'yd' ? ['motor6'] : ['motor']; };
const retoDe = id => {
  const A = arranqueDe(id), piezas = { breaker:1 }, suma = (t, n = 1) => piezas[t] = (piezas[t] || 0) + n;
  usadosDe(A).forEach(d => {
    if (/^K/.test(d) && d !== 'KT') { const aux = A.red.contactos.some(x => x.d === d && /^(23|31)/.test(x.t)); suma(aux ? 'contactorx' : 'contactor'); }
    else suma(LAMPARA[d] || (d === 'KT' ? 'temporizador' : tipoDe(id, d)));
  });
  motoresDe(A).forEach(m => suma(m));
  if ((A.fuerza[1] || {}).f && !piezas.termico) suma('termico');
  return { id, t:TITULOS[id], piezas, generico:true, meta:'Arma el mando y la fuerza de la lección. Al revisar se prueban todos los botones y sensores, y tu circuito debe responder igual.' + (piezas.faltafase ? ' El relé de falta de fase va en L1, L2 y L3.' : '') };
};
Object.keys(TITULOS).forEach(id => { if (arranqueDe(id)) RETOS.push(retoDe(id)); });
RETOS.sort((a, b) => a.id.localeCompare(b.id));

/* los seis primeros retos son versiones propias: cada uno trae su plano */
const planoPropio = id => {
  const { na, nc, o, c } = window.Arr, T = () => nc('F1', '95-96'), P = () => nc('S1', '11-12'), sello = (s, k) => o([na(s, '13-14')], [na(k, '13-14')]);
  const inversion = (b1, b2) => [T(), P(), o([sello('S2', 'K1'), ...b1, nc('K2', '21-22'), c('K1')], [sello('S3', 'K2'), ...b2, nc('K1', '21-22'), c('K2')])];
  const m = id === 'a11' ? [T(), nc('S0', '11-12'), P(), sello('S2', 'K1'), c('K1')]
    : id === 'a02' ? o([T(), P(), sello('S2', 'K1'), c('K1')], [na('F1', '97-98'), c('H3')])
    : id === 'a07' ? [T(), P(), sello('S2', 'KA'), o([c('KA')], [c('KT')], [nc('KT', '15-16'), c('H3')], [na('KT', '15-18'), c('K1')])]
    : id === 'a12' ? inversion([], [])
    : id === 'a17' ? inversion([nc('B1', '11-12')], [nc('B2', '11-12')])
    : [T(), nc('F2', '95-96'), P(), sello('S2', 'K1'), o([c('K1')], [c('KT')], [na('KT', '15-18'), c('K2')])];
  const plano = { id, mando:m, fuerza:[id === 'a12' || id === 'a17' ? 'inv' : id === 'a15' ? 't2' : 't1'] };
  plano.red = redDe(m);
  return plano;
};
/* numera los puntos de unión del plano, igual que en las lecciones */
const redDe = arbol => {
  let n = 1; const contactos = [], cargas = [];
  const termina = x => Array.isArray(x) ? termina(x[x.length - 1]) : x.p ? x.p.some(termina) : !!x.c;
  const camino = (x, ent, sal) => {
    if (Array.isArray(x)) { let a = ent; x.forEach((y, i) => { a = camino(y, a, i === x.length - 1 ? sal : null); }); return a; }
    if (x.p) { const fin = x.p.some(termina) ? null : (sal != null ? sal : n++); x.p.forEach(r => camino(r, ent, fin)); x.ent = ent; x.sal = fin; return fin; }
    if (x.c) { x.ent = ent; cargas.push(x); return null; }
    x.ent = ent; x.sal = sal != null ? sal : n++; contactos.push(x); return x.sal;
  };
  camino(arbol, 0, null);
  return { arbol, contactos, cargas };
};
const planoDe = id => !id || !window.Arr ? null : TITULOS[id] ? arranqueDe(id) : planoPropio(id);
/* las piezas de un reto se llaman como en su plano (S1, K1, H3…) */
const nombresDe = id => {
  const A = planoDe(id), r = {}; if (!A) return r;
  const pon = (t, n) => (r[t] = r[t] || []).push(n), usados = usadosDe(A);
  [...usados].sort().forEach(d => {
    const t = /^K/.test(d) && d !== 'KT' ? (A.red.contactos.some(x => x.d === d && /^(23|31)/.test(x.t)) ? 'contactorx' : 'contactor') : LAMPARA[d] || (d === 'KT' ? 'temporizador' : tipoDe(id, d));
    if (t) pon(t, d);
  });
  pon('breaker', usados.includes('Q1') ? 'Q0' : 'Q1');
  const dos = A.fuerza[0] === 't2' || A.fuerza[0] === 'm2';
  if (!r.termico && ((A.fuerza[1] || {}).f || ['t1', 't2', 'inv', 'yd'].includes(A.fuerza[0]))) { pon('termico', 'F1'); if (dos) pon('termico', 'F2'); }
  motoresDe(A).forEach((t, i) => pon(t, 'M' + (i + 1)));
  return r;
};
const renombrar = () => {
  const nombres = nombresDe(reto), cambio = {};
  Object.entries(nombres).forEach(([t, ns]) => circ.c.filter(a => a.t === t).forEach((a, i) => { if (ns[i] && ns[i] !== a.id) cambio[a.id] = ns[i]; }));
  if (!Object.keys(cambio).length) return;
  const nuevo = id => cambio[id] || id, ids = circ.c.map(a => nuevo(a.id));
  if (new Set(ids).size !== ids.length) return;
  circ.c.forEach(a => { a.id = nuevo(a.id); });
  circ.w = circ.w.map(p => p.map(k => { const [id, b] = k.split('.'); return nuevo(id) + '.' + b; }));
};
const vistaPlano = A => `<h2>Plano de mando</h2>${window.Arr.mando(A.red, window.Arr.nuevo(A))}<h2>Plano de fuerza</h2>${window.Arr.fuerza(A.fuerza[0], A.fuerza[1] || {})}`;
/* en el computador: barra arriba, aparatos en fila, plano a la izquierda y mesa a la derecha */
const acomodar = () => {
  const q = x => zona.querySelector(x), caja = (clase, hijos) => { const d = document.createElement('div'); d.className = clase; d.append(...hijos.filter(Boolean)); return d; };
  zona.classList.add('amplia');
  const arriba = caja('lb-arriba', [q('.lb-volver'), ...q('.lb-herr .lb-barra').children, ...q('.lb-paleta').querySelectorAll('button'), ...q('.lb-zoom').children]);
  const fila = caja('lb-fila', [q('.lb-grupo'), q('.lb-piezas')]);
  const medio = caja('lb-medio', [q('.lb-meta'), q('.leyenda'), q('.lb-extra'), Object.assign(document.createElement('small'), { textContent:'Simulación para aprender: antes de montar algo real, que lo revise un electricista.' })]);
  q('.lb-herr').remove(); q('.lb-zoom').remove();
  const cuerpo = caja('lb-cuerpo', [q('.lb-plano'), q('.lb-mesa')]);
  zona.append(arriba, fila, medio, cuerpo);
};
const permutar = (l, n) => n === 0 ? [[]] : l.flatMap((x, i) => permutar([...l.slice(0, i), ...l.slice(i + 1)], n - 1).map(r => [x, ...r]));
const comparar = def => {
  const A = arranqueDe(def.id), Arr = window.Arr, ids = t => circ.c.filter(a => a.t === t).map(a => a.id);
  const usados = usadosDe(A), entradas = usados.filter(d => tipoDe(def.id, d)), luces = usados.filter(d => LAMPARA[d]), tiposM = motoresDe(A);
  const grupos = {}; entradas.forEach(d => (grupos[tipoDe(def.id, d)] = grupos[tipoDe(def.id, d)] || []).push(d));
  if (tiposM.length) grupos.MOTOR = tiposM.map((_, i) => 'M' + (i + 1));
  let mapas = [{}];
  Object.entries(grupos).forEach(([t, ds]) => { const propios = ids(t === 'MOTOR' ? tiposM[0] : t); mapas = mapas.flatMap(m => permutar(propios, ds.length).map(p => ({ ...m, ...Object.fromEntries(ds.map((d, i) => [d, p[i]])) }))); });
  const acciones = entradas.flatMap(d => d === 'SA' ? A.sel.v.map((v, i) => ({ d, sel:v, pos:i + 1, n:'poner el selector en ' + A.sel.n[v] })) : [{ d, n:Arr.APARATOS[d].k === 'pulso' ? 'oprimir ' + Arr.APARATOS[d].b : 'accionar ' + Arr.APARATOS[d].n }]);
  if (usados.includes('KT')) acciones.push({ d:'KT', n:'esperar 3 s' });
  const copiaRef = x => ({ est:{ ...x.est }, k:{ ...x.k }, vivo:new Set(x.vivo), sel:x.sel, listo:!!x.listo });
  const hacerRef = (x, ac) => {
    const r = copiaRef(x);
    if (ac.d === 'KT') { if (r.k.KT) r.listo = true; }
    else if (ac.d === 'SA') r.sel = ac.sel;
    else if (Arr.APARATOS[ac.d].k === 'pulso') { r.est[ac.d] = true; Arr.resolver(A.red, r); r.est[ac.d] = false; }
    else r.est[ac.d] = !r.est[ac.d];
    return Arr.resolver(A.red, r);
  };
  const BANDERA = { horario:'act', faltafase:'falta' };
  const hacer = (m, ac) => {
    if (ac.d === 'KT') { ids('temporizador').forEach(id => { if ((est[id] || {}).on) est[id].listo = true; }); return calcular(); }
    const id = m[ac.d], t = tipoDe(def.id, ac.d);
    if (ac.d === 'SA') { est[id] = { pos:ac.pos }; return calcular(); }
    if (t === 'paro' || t === 'marcha') { est[id] = { on:true }; calcular(); est[id] = { on:false }; return calcular(); }
    const k = BANDERA[t] || 'on'; est[id] = { ...est[id], [k]:!(est[id] || {})[k] }; calcular();
  };
  const espera = x => ({ motores:tiposM.map((t, i) => { const k = x.k; return t === 'motor6' ? (k.K1 && k.K2 ? 'Y' : k.K1 && k.K3 ? 'D' : '') : (i ? k.K2 : k.K1) ? 'si' : ''; }), luces:luces.map(d => !!x.k[d]) });
  const hay = m => { const r = red(); return { motores:tiposM.map((t, i) => { const g = motorDe(r, m['M' + (i + 1)]); return g.gira ? (g.modo || 'si') : ''; }), luces:luces.map(d => { const id = ids(LAMPARA[d])[0]; return conTension(r, id + '.X1', id + '.X2'); }) }; };
  const dif = (a, b) => {
    for (let i = 0; i < a.motores.length; i++) if (a.motores[i] !== b.motores[i]) { const n = a.motores.length > 1 ? 'el motor ' + (i + 1) : 'el motor', como = v => v === 'Y' ? 'en estrella' : v === 'D' ? 'en triángulo' : v ? 'en marcha' : 'detenido'; return n + ' debería estar ' + como(a.motores[i]) + ' y está ' + como(b.motores[i]); }
    for (let i = 0; i < a.luces.length; i++) if (a.luces[i] !== b.luces[i]) return (luces[i] === 'BZ' ? 'la sirena' : 'el ' + Arr.APARATOS[luces[i]].n.split(':')[0].toLowerCase()) + ' debería estar ' + (a.luces[i] ? 'encendido' : 'apagado');
    return '';
  };
  const clave = x => JSON.stringify([x.est, x.k, x.sel, x.listo, circ.c.map(a => { const e = est[a.id] || {}; return [e.on, e.act, e.pos, e.falta, e.listo].map(v => +!!v + (v === 2)); })]);
  /* prueba todas las situaciones posibles, de la más corta a la más larga */
  const probar = m => {
    est = {}; caida = false; calcular();
    if (A.sel) est[m.SA] = { pos:1 };
    calcular();
    const inicio = Arr.resolver(A.red, Arr.nuevo(A));
    const fallo = (x, pasos) => caida ? 'hay un corto circuito' : aviso ? 'el circuito vibra' : dif(espera(x), hay(m));
    let cola = [{ ref:inicio, est:JSON.stringify(est), pasos:[] }], f = fallo(inicio, []);
    if (f) return { n:0, t:'Sin tocar nada, ' + f + '.' };
    const vistos = new Set([clave(inicio)]);
    for (let i = 0; i < cola.length && i < 2500; i++) {
      for (const ac of acciones) {
        est = JSON.parse(cola[i].est); caida = false;
        const x = hacerRef(cola[i].ref, ac), pasos = [...cola[i].pasos, ac.n]; hacer(m, ac);
        f = fallo(x);
        if (f) return { n:pasos.length, t:'Después de ' + pasos.join(', luego ') + ': ' + f + '.' };
        const c = clave(x); if (!vistos.has(c)) { vistos.add(c); cola.push({ ref:x, est:JSON.stringify(est), pasos }); }
      }
    }
    return null;
  };
  let mejor = null;
  for (const m of mapas) { const r = probar(m); if (!r) return ''; if (!mejor || r.n > mejor.n) mejor = r; }
  return mejor.t;
};
const hechos = () => { try { return JSON.parse(localStorage.getItem(CLAVE + '-hechos')) || []; } catch (e) { return []; } };
const NOMBRE = { breaker:'breaker', contactor:'contactor', termico:'térmico', emergencia:'emergencia', paro:'paro', marcha:'marcha', motor:'motor', piloto:'piloto', temporizador:'temporizador', final:'final de carrera', guardamotor:'guardamotor', selector3:'selector Manual-0-Auto', horario:'temporizador de horario', faltafase:'relé de falta de fase', flotador:'flotador', presostato:'presostato', termostato:'termostato', flujostato:'flujostato', contactorx:'contactor con auxiliares', pverde:'piloto verde', projo:'piloto rojo', pazul:'piloto azul', sirena:'sirena', motor1:'motor monofásico', motor6:'motor de 6 puntas' };
NOMBRE.piloto = 'piloto amarillo';
/* devuelve '' si el circuito cumple el reto, o lo primero que falla */
const revisar = def => {
  const ids = t => circ.c.filter(a => a.t === t).map(a => a.id);
  const faltan = Object.entries(def.piezas).filter(([t, n]) => ids(t).length < n).map(([t, n]) => (n - ids(t).length) + ' ' + NOMBRE[t]);
  if (faltan.length) return 'Todavía te falta poner: ' + faltan.join(', ') + '.';
  const antes = { est, caida, aviso };
  revisando = true;
  const calc = () => { calcular(); if (caida) throw new Error('Hay un corto circuito: se dispara el breaker. Revisa los cables.'); if (aviso) throw new Error('El circuito vibra: se prende y se apaga solo.'); };
  const poner = (id, on) => { est[id] = { on }; calc(); };
  const pulsar = id => { poner(id, true); poner(id, false); };
  const tiempo = () => { ids('temporizador').forEach(id => { if ((est[id] || {}).on) est[id].listo = true; }); calc(); };
  const nuevo = () => { est = {}; caida = false; calc(); };
  const motores = () => { const r = red(); return ids('motor').map(id => motorDe(r, id)); };
  const andan = () => motores().filter(m => m.gira).length;
  const luz = () => { const r = red(); return ids('piloto').some(id => conTension(r, id + '.X1', id + '.X2')); };
  const debe = (ok, t) => { if (!ok) throw new Error(t); };
  try {
    const cables = red(false);
    circ.c.filter(a => (def.piezas.termico || def.piezas.guardamotor) && def.piezas[a.t] && a.t.startsWith('motor')).forEach(m => debe(protegido(cables, m), m.id + ' debe conectarse por un térmico o un guardamotor (bornes 2, 4 y 6).'));
    if (def.generico) {
      nuevo(); const [qf] = ids('breaker'), f = comparar(def); debe(!f, f);
      /* la fuerza debe pasar por el breaker: con él abajo ningún motor gira */
      nuevo(); debe(circ.c.filter(a => a.t.startsWith('motor')).every(a => ['U', 'V', 'W', 'U1', 'U2', 'V1', 'W1'].every(b => { const cortado = red(false); return !TIPOS[a.t].a.includes(b) || cortado.raiz(a.id + '.' + b) !== cortado.raiz('RED.L1') && cortado.raiz(a.id + '.' + b) !== cortado.raiz('RED.L2') && cortado.raiz(a.id + '.' + b) !== cortado.raiz('RED.L3'); })), 'El motor no puede ir directo a la red: pásalo por el breaker y el contactor.');
      return '';
    }
    nuevo(); debe(!andan(), 'Sin oprimir nada el motor debe estar quieto.');
    const [paro] = ids('paro'), [m1, m2] = ids('marcha'), [q] = ids('breaker');
    /* apaga con lo que se le diga y comprueba que no quede andando */
    const detiene = (arranca, id, texto, fijo) => { nuevo(); arranca(); if (fijo) poner(id, true); else pulsar(id); debe(!andan(), texto); };
    if (def.id === 'a12' || def.id === 'a17') {
      pulsar(m1); const s1 = motores()[0].gira; debe(s1, 'Al oprimir ' + m1 + ' el motor debe girar y seguir al soltar.');
      pulsar(m2); debe(motores()[0].gira === s1, 'Girando en un sentido, la otra marcha no debe hacer nada (falta el enclavamiento 21-22).');
      poner(paro, true); debe(!andan(), 'El paro no detiene el motor.'); poner(paro, false); debe(!andan(), 'Al soltar el paro el motor no debe arrancar solo.');
      pulsar(m2); debe(motores()[0].gira === -s1, 'La segunda marcha debe girar el motor al contrario: intercambia dos fases.');
      pulsar(m1); debe(motores()[0].gira === -s1, 'Girando al contrario, la otra marcha no debe hacer nada.');
      const uno = () => pulsar(m1), dos = () => pulsar(m2);
      detiene(dos, paro, 'El paro no detiene el segundo sentido.');
      ids('termico').slice(0, 1).forEach(t => { detiene(uno, t, 'El térmico debe apagar el motor (95-96 en el mando).', true); detiene(dos, t, 'El térmico debe apagar el segundo sentido.', true); });
      detiene(uno, q, 'Al bajar el breaker el motor debe parar.', true);
      if (def.id === 'a17') {
        const corta = arranca => ids('final').filter(id => { nuevo(); arranca(); poner(id, true); return !andan(); });
        const a = corta(uno), b = corta(dos);
        debe(a.length === 1 && b.length === 1 && a[0] !== b[0], 'Cada final de carrera debe detener solo un sentido, y uno distinto.');
      }
    } else if (def.id === 'a07') {
      const inicio = () => pulsar(m1);
      inicio(); debe(luz(), 'Al oprimir Marcha debe prender la sirena (el piloto).'); debe(!andan(), 'El motor no debe arrancar antes de los 3 segundos.');
      tiempo(); debe(andan(), 'Pasados los 3 segundos el motor debe arrancar.'); debe(!luz(), 'La sirena debe callarse cuando arranca el motor (15-16).');
      const listo = () => { inicio(); tiempo(); };
      detiene(listo, paro, 'El paro no detiene el motor.'); debe(!luz(), 'Con paro la sirena debe quedar callada.');
      detiene(listo, ids('termico')[0], 'El térmico debe apagar el motor.', true);
      detiene(listo, q, 'Al bajar el breaker el motor debe parar.', true);
    } else if (def.id === 'a15') {
      const inicio = () => pulsar(m1);
      inicio(); debe(andan() === 1, 'Al oprimir Marcha debe arrancar un solo motor y seguir al soltar.');
      tiempo(); debe(andan() === 2, 'A los 3 segundos debe arrancar el segundo motor.');
      const listo = () => { inicio(); tiempo(); };
      detiene(listo, paro, 'El paro debe detener los dos motores.');
      ids('termico').forEach(t => detiene(listo, t, 'Si dispara ' + t + ' deben parar los dos motores.', true));
      detiene(listo, q, 'Al bajar el breaker los dos deben parar.', true);
    } else {
      const inicio = () => pulsar(m1);
      inicio(); debe(andan(), 'Al oprimir Marcha el motor debe arrancar y seguir al soltar (revisa el sello 13-14).');
      debe(motores()[0].gira, 'El motor no gira.');
      poner(paro, true); debe(!andan(), 'El paro no detiene el motor.'); poner(paro, false); debe(!andan(), 'Al soltar el paro el motor no debe arrancar solo.');
      const t = ids('termico')[0];
      inicio(); poner(t, true); debe(!andan(), 'El térmico debe apagar el motor (95-96 en el mando).');
      if (def.id === 'a02') debe(luz(), 'Con el térmico disparado debe prender el piloto (97-98).');
      poner(t, false); debe(!andan(), 'Al rearmar el térmico el motor no debe arrancar solo.');
      if (def.id === 'a02') debe(!luz(), 'Sin falla, el piloto de falla debe estar apagado.');
      if (def.id === 'a11') detiene(inicio, ids('emergencia')[0], 'La emergencia no detiene el motor.', true);
      detiene(inicio, q, 'Al bajar el breaker el motor debe parar.', true);
    }
    return '';
  } catch (e) { return e.message; }
  finally { est = antes.est; caida = antes.caida; aviso = antes.aviso; revisando = false; }
};

/* ---------- barra de herramientas ---------- */
const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const trazo = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
const bot = col => `<circle cx="12" cy="12" r="9" fill="#cbd5e1"/><circle cx="12" cy="12" r="6" fill="${col}"/>`;
const ICO = {
  cablear:`<path ${trazo} d="M5 19C5 8 19 16 19 5"/><circle cx="5" cy="19" r="2.4" fill="currentColor"/><circle cx="19" cy="5" r="2.4" fill="currentColor"/>`,
  mover:`<path ${trazo} d="M6 3l12 9-5.5 1 3 6-2.8 1.3-3-6L6 18z"/>`,
  probar:`<path d="M7 4l13 8-13 8z" fill="currentColor"/>`,
  borrar:`<path ${trazo} d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>`,
  deshacer:`<path ${trazo} d="M9 14L4 9l5-5M4 9h11a5 5 0 0 1 0 10h-4"/>`,
  breaker:`<rect x="4" y="2" width="16" height="20" rx="2" fill="#e2e8f0" stroke="#475569"/><rect x="7" y="9" width="10" height="7" rx="1" fill="#334155"/><rect x="8" y="10" width="8" height="2.5" fill="#16a34a"/>`,
  paro:bot('#dc2626'), marcha:bot('#16a34a'),
  emergencia:'<circle cx="12" cy="12" r="10" fill="#fde047"/><circle cx="12" cy="12" r="6.5" fill="#dc2626"/>',
  doble:'<circle cx="12" cy="12" r="9" fill="#cbd5e1"/><circle cx="12" cy="12" r="6" fill="#111827"/>',
  selector:'<circle cx="12" cy="12" r="9" fill="#1f2937"/><path d="M12 12L7 7" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  final:'<rect x="4" y="11" width="13" height="11" rx="2" fill="#64748b"/><path d="M10 11l8-6" stroke="#64748b" stroke-width="2.5"/><circle cx="19" cy="5" r="3" fill="#f97316"/>',
  contactor:'<rect x="3" y="3" width="18" height="18" rx="3" fill="#d1d5db" stroke="#475569"/><rect x="6" y="9" width="12" height="6" rx="1" fill="#1f2937"/><path d="M7 5h10M7 19h10" stroke="#475569" stroke-width="2" stroke-dasharray="2 2"/>',
  temporizador:'<rect x="3" y="3" width="18" height="18" rx="3" fill="#fde68a" stroke="#92400e"/><circle cx="12" cy="12" r="6" fill="#334155"/><path d="M12 12V8M12 12l3 2" stroke="#fff" stroke-width="1.6"/>',
  termico:'<rect x="3" y="4" width="18" height="16" rx="3" fill="#d1d5db" stroke="#475569"/><circle cx="9" cy="12" r="4" fill="#fff" stroke="#334155"/><rect x="15" y="8" width="3.5" height="8" rx="1" fill="#dc2626"/>',
  piloto:'<circle cx="12" cy="12" r="9" fill="#cbd5e1"/><circle cx="12" cy="12" r="6" fill="#facc15"/>',
  motor:'<rect x="3" y="7" width="15" height="12" rx="3" fill="#475569"/><path d="M7 8v10M11 8v10M15 8v10" stroke="#94a3b8"/><path d="M18 13h4" stroke="#475569" stroke-width="3"/>'
};
const CORTO = { motor1:'Motor 1F', motor6:'6 puntas', guardamotor:'Guardam.', fusible:'Fusible', breaker1:'Br. mando', faltafase:'Falta fase', contactorx:'+ aux.', pverde:'Verde', projo:'Rojo', pazul:'Azul', sirena:'Sirena', flotador:'Flotador', presostato:'Presost.', termostato:'Termost.', flujostato:'Flujost.', fotocelda:'Fotocelda', proximidad:'Proximid.', selector3:'Man-0-Au', horario:'Horario', breaker:'Breaker', paro:'Paro', marcha:'Marcha', emergencia:'Emergen.', doble:'Doble', selector:'Selector', final:'Final', contactor:'Contactor', temporizador:'Timer', termico:'Térmico', piloto:'Piloto', motor:'Motor' };
const luzIco = c => `<circle cx="12" cy="12" r="9" fill="#cbd5e1"/><circle cx="12" cy="12" r="6" fill="${c}"/>`;
const caj = (c, d) => `<rect x="3" y="3" width="18" height="18" rx="3" fill="${c}" stroke="#475569"/>${d}`;
Object.assign(ICO, {
  pverde:luzIco('#22c55e'), projo:luzIco('#ef4444'), pazul:luzIco('#3b82f6'),
  sirena:'<path d="M5 17a7 7 0 0 1 14 0z" fill="#a855f7"/><rect x="3" y="17" width="18" height="3" fill="#475569"/><path d="M4 7l3 2M20 7l-3 2M12 3v4" stroke="#a855f7" stroke-width="1.8"/>',
  motor1:ICO.motor, motor6:caj('#475569', '<path d="M7 6h.1M12 6h.1M17 6h.1M7 18h.1M12 18h.1M17 18h.1" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'),
  guardamotor:caj('#e2e8f0', '<circle cx="12" cy="12" r="5" fill="#1f2937"/><path d="M12 12V8" stroke="#fff" stroke-width="1.8"/>'),
  fusible:caj('#f8fafc', '<path d="M8 7v10M12 7v10M16 7v10" stroke="#94a3b8" stroke-width="2.5"/>'),
  breaker1:ICO.breaker, contactorx:ICO.contactor,
  faltafase:caj('#d1d5db', '<path d="M7 8h10M7 12h10M7 16h5" stroke="#334155" stroke-width="1.8"/><circle cx="17" cy="16" r="2" fill="#22c55e"/>'),
  flotador:caj('#dbeafe', '<path d="M12 5v8" stroke="#334155" stroke-width="1.8"/><ellipse cx="12" cy="15" rx="6" ry="3" fill="#f97316"/>'),
  presostato:caj('#e2e8f0', '<circle cx="12" cy="12" r="6" fill="#fff" stroke="#334155"/><path d="M12 12l3-3" stroke="#b91c1c" stroke-width="1.8"/>'),
  termostato:caj('#e2e8f0', '<path d="M12 6v9" stroke="#dc2626" stroke-width="3"/><circle cx="12" cy="16" r="3" fill="#dc2626"/>'),
  flujostato:caj('#e2e8f0', '<rect x="5" y="13" width="14" height="4" fill="#60a5fa"/><path d="M11 6l3 9" stroke="#334155" stroke-width="2"/>'),
  fotocelda:caj('#1f2937', '<circle cx="12" cy="12" r="5" fill="#fde047"/>'),
  proximidad:caj('#1f2937', '<rect x="6" y="9" width="12" height="6" rx="2" fill="#f59e0b"/>'),
  selector3:ICO.selector,
  horario:caj('#fde68a', '<circle cx="12" cy="12" r="6" fill="#fff" stroke="#334155"/><path d="M12 12V8M12 12h3" stroke="#111827" stroke-width="1.6"/>')
});
const piezasDe = () => GRUPOS[categoria].map(k => tb(`data-poner="${k}" title="${TIPOS[k].n}"`, k, CORTO[k])).join('');
const tb = (atr, k, t) => `<button type="button" class="lb-tb" ${atr}>${ico(ICO[k])}<span>${t}</span></button>`;

/* ---------- dibujo ---------- */
const txt = (x, y, t, e = '') => `<text x="${x}" y="${y}" font-size="11" text-anchor="middle" ${e}>${t}</text>`;
const rc = (x, y, w, h, f, rx = 4, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${e}/>`;
const ci = (x, y, rad, f, e = 'stroke="#334155" stroke-width="1.5"') => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" ${e}/>`;
const blanco = 'style="fill:#fff" font-weight="700"';
/* etiquetas que dicen qué es cada pin */
const TONO = { NA:'#15803d', NC:'#b91c1c' };
const chip = (x, y, t, w) => { const an = w || t.length * 5.6 + 8; return rc(x - an / 2, y - 8, an, 11, TONO[t] || '#475569', 3) + txt(x, y + .5, t, 'font-size="8" font-weight="700" style="fill:#fff"'); };
const pines = a => {
  const m = TIPOS[a.t], x = a.x, y = a.y, w = m.w, cy = y + m.h / 2, col = (i, n) => x + w * (i + .5) / n;
  switch (a.t) {
    case 'paro': case 'emergencia': return chip(x + 16, cy + 18, 'NC');
    case 'marcha': case 'selector': return chip(x + 16, cy + 18, 'NA');
    case 'doble': return chip(x + 16, cy + 18, 'NC') + chip(x + w - 16, cy + 18, 'NA');
    case 'final': return chip(col(0, 2), y + 47, 'NC') + chip(col(1, 2), y + 47, 'NA');
    case 'contactor': return chip(col(0, 6), y + 47, 'bobina') + chip((col(1, 6) + col(3, 6)) / 2, y + 47, 'fuerza', w * 3 / 6 - 8) + chip(col(4, 6), y + 47, 'NA') + chip(col(5, 6), y + 47, 'NC');
    case 'termico': return chip((col(0, 5) + col(2, 5)) / 2, y + 47, 'fuerza', w * 3 / 5 - 8) + chip(col(3, 5), y + 47, 'NC') + chip(col(4, 5), y + 47, 'NA');
    case 'temporizador': return chip(col(0, 2), y + 47, 'bobina') + chip(col(1, 2), y + 47, 'común') + chip(col(1, 3), y + m.h - 40, 'NC') + chip(col(2, 3), y + m.h - 40, 'NA');
    case 'contactorx': return chip(col(0, 8), y + 47, 'bobina') + chip((col(1, 8) + col(3, 8)) / 2, y + 47, 'fuerza', w * 3 / 8 - 8) + chip(col(4, 8), y + 47, 'NA') + chip(col(5, 8), y + 47, 'NC') + chip(col(6, 8), y + 47, 'NA') + chip(col(7, 8), y + 47, 'NC');
    case 'guardamotor': return chip((col(0, 4) + col(2, 4)) / 2, y + 47, 'fuerza', w * 3 / 4 - 8) + chip(col(3, 4), y + 47, 'NA');
    case 'faltafase': return chip(col(0, 3), y + m.h - 40, 'común') + chip(col(1, 3), y + m.h - 40, 'NC') + chip(col(2, 3), y + m.h - 40, 'NA');
    case 'flotador': case 'presostato': case 'termostato': case 'flujostato': return chip(col(0, 2), y + 47, 'NA') + chip(col(1, 2), y + 47, 'NC');
    case 'selector3': return chip(col(0, 2), y + 47, 'NA') + chip(col(1, 2), y + 47, 'NA');
    case 'fotocelda': case 'proximidad': return chip(cx0(a), y + m.h - 40, 'salida');
    case 'horario': return chip(col(0, 2), y + 47, 'aliment.') + chip(col(1, 2), y + 47, 'NA');
    default: return '';
  }
};
const cx0 = a => a.x + TIPOS[a.t].w / 2;

/* cada aparato dibujado como se ve en el tablero */
const cara = (a, r) => {
  const m = TIPOS[a.t], e = est[a.id] || {}, x = a.x, y = a.y, w = m.w, h = m.h, cx = x + w / 2, cy = y + h / 2;
  const [b1, b2] = PILOTOS[a.t] ? ['X1', 'X2'] : BOBINAS[a.t] || ['A1', 'A2'];
  const luz = modo === 'probar' && conTension(r, a.id + '.' + b1, a.id + '.' + b2);
  const borde = 'stroke="#475569" stroke-width="1.5"';
  const regletas = (col) => rc(x + 3, y + 3, w - 6, 24, col, 3) + rc(x + 3, y + h - 27, w - 6, 24, col, 3);
  const nombre = (t, e2 = '') => txt(x + 16, cy + 4, t, 'font-weight="700" ' + e2);
  if (CONTACTORES.includes(a.t)) return rc(x, y, w, h, '#e5e7eb', 8, borde) + regletas('#9ca3af')
    + rc(x + 46, cy - 6, w - 92, 22, '#1f2937', 5) + rc(cx - 27, cy - 3 + (luz ? 2 : 0), 54, 14, luz ? '#22c55e' : '#f8fafc', 3)
    + txt(cx, cy + 8 + (luz ? 2 : 0), luz ? 'metido' : 'suelto', 'font-size="10" font-weight="700"') + nombre(a.id) + txt(x + w - 24, cy + 4, 'AC-3', 'font-size="9"');
  if (a.t === 'breaker') return rc(x, y, w, h, '#f8fafc', 6, borde) + [1, 2].map(i => `<path d="M${x + i * w / 3} ${y + 4}V${y + h - 4}" stroke="#cbd5e1" stroke-width="1.5"/>`).join('')
    + rc(x + 30, cy - 15, w - 40, 30, '#334155', 4) + rc(x + 34, cy + (e.on ? 1 : -12), w - 48, 11, e.on ? '#dc2626' : '#16a34a', 3)
    + txt(cx + 10, cy + (e.on ? -4 : 11), e.on ? 'OFF' : 'ON', 'font-size="10" ' + blanco) + nombre(a.id);
  if (a.t === 'termico') return rc(x, y, w, h, '#d1d5db', 8, borde) + regletas('#6b7280')
    + ci(x + 66, cy + 6, 9, '#f8fafc') + `<path d="M${x + 66} ${cy + 6}l5 -6" stroke="#111827" stroke-width="2.5"/>` + txt(x + 92, cy + 10, 'A', 'font-size="10"')
    + rc(x + 108, cy, 16, 13, '#2563eb', 3) + rc(x + 130, cy, 16, 13, '#dc2626', 3)
    + rc(x + 154, cy - 1, w - 164, 15, e.on ? '#dc2626' : '#16a34a', 4) + txt(x + 154 + (w - 164) / 2, cy + 10, e.on ? 'DISPARÓ' : 'normal', 'font-size="10" ' + blanco) + nombre(a.id);
  if (a.t === 'temporizador') return rc(x, y, w, h, '#fde68a', 6, borde) + regletas('#d6a94a')
    + ci(cx + 6, cy + 3, 8, '#334155') + `<path d="M${cx + 6} ${cy + 3}l${e.listo ? '6 4' : '-5 -5'}" stroke="#fff" stroke-width="3"/>`
    + ci(x + w - 14, cy, 5, luz ? '#22c55e' : '#94a3b8') + txt(x + 16, cy + 11, a.id, 'font-weight="700"');
  if (a.t.startsWith('motor')) {
    const g = modo === 'probar' ? motorDe(r, a.id) : { gira:0 }, color = g.gira ? '#16a34a' : g.zumba ? '#eab308' : '#475569';
    return rc(x + 8, y + 30, w - 30, h - 36, color, 10, borde) + [0, 1, 2, 3, 4].map(i => `<path d="M${x + 20 + i * 14} ${y + 34}V${y + h - 10}" stroke="#ffffff55" stroke-width="4"/>`).join('')
      + rc(x + 4, y + 2, w - 8, 36, '#94a3b8', 6, borde) + rc(x + 14, y + h - 7, 18, 7, '#334155', 2) + rc(x + w - 48, y + h - 7, 18, 7, '#334155', 2)
      + rc(x + w - 24, cy + 2, 10, 14, '#cbd5e1', 2) + ci(x + w - 12, cy + 9, 11, '#e2e8f0')
      + `<g class="${g.gira > 0 ? 'lb-gira' : g.gira < 0 ? 'lb-gira reversa' : ''}">` + `<path d="M${x + w - 21} ${cy + 9}h18M${x + w - 12} ${cy}v18" stroke="#111827" stroke-width="3"/></g>`
      + txt(cx - 8, cy + 22, a.id + (g.gira > 0 ? ' ⟳' : g.gira < 0 ? ' ⟲' : ''), blanco);
  }
  const fondo = (col) => rc(x, y, w, h, col, 8, borde), rotulo = (t, yy = cy + 4, xx = x + 18) => txt(xx, yy, t, 'font-weight="700"');
  if (a.t === 'guardamotor') return fondo('#e2e8f0') + regletas('#9ca3af') + rc(cx - 34, cy - 7, 68, 26, '#1f2937', 5) + ci(cx, cy + 6, 9, '#475569') + `<path d="M${cx} ${cy + 6}l${e.on ? '8 0' : '0 -8'}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` + rotulo(a.id, cy + 9) + txt(x + w - 26, cy + 9, e.on ? 'DISPARÓ' : 'I', 'font-size="10" font-weight="700"');
  if (a.t === 'fusible') return fondo('#f8fafc') + [0, 1, 2].map(i => rc(x + 10 + i * 36, cy - 12, 20, 24, e.on ? '#fca5a5' : '#cbd5e1', 3)).join('') + txt(cx, cy + 4, a.id, 'font-weight="700"');
  if (a.t === 'breaker1') return fondo('#f8fafc') + rc(cx - 16, cy - 15, 32, 30, '#334155', 4) + rc(cx - 12, cy + (e.on ? 1 : -12), 24, 11, e.on ? '#dc2626' : '#16a34a', 3) + rotulo(a.id);
  if (a.t === 'faltafase') return fondo('#d1d5db') + ci(cx + 16, cy, 7, e.on ? '#22c55e' : '#94a3b8') + txt(cx + 16, cy + 18, e.falta ? 'falta fase' : 'fases', 'font-size="9"') + rotulo(a.id);
  if (a.t === 'flotador') return fondo('#dbeafe') + `<path d="M${cx + 10} ${cy - 14}V${cy + (e.on ? -8 : 4)}" stroke="#334155" stroke-width="3"/>` + `<ellipse cx="${cx + 10}" cy="${cy + (e.on ? -2 : 10)}" rx="20" ry="9" fill="#f97316"/>` + rotulo(a.id);
  if (a.t === 'presostato') return fondo('#e2e8f0') + ci(cx + 10, cy, 17, '#fff') + `<path d="M${cx + 10} ${cy}l${e.on ? '10 -8' : '-10 -8'}" stroke="#b91c1c" stroke-width="3"/>` + txt(cx + 10, cy + 13, 'psi', 'font-size="9"') + rotulo(a.id);
  if (a.t === 'termostato') return fondo('#e2e8f0') + rc(cx + 6, cy - 16, 9, 26, '#fff', 4, borde) + ci(cx + 10.5, cy + 12, 8, '#dc2626') + rc(cx + 8, cy + (e.on ? -13 : -2), 5, e.on ? 24 : 13, '#dc2626', 2) + rotulo(a.id);
  if (a.t === 'flujostato') return fondo('#e2e8f0') + rc(x + 34, cy + 2, w - 42, 14, '#60a5fa', 3) + `<path d="M${cx + 10} ${cy - 14}l${e.on ? '12 20' : '0 22'}" stroke="#334155" stroke-width="4"/>` + rotulo(a.id, cy - 4);
  if (a.t === 'fotocelda' || a.t === 'proximidad') return fondo('#1f2937') + (a.t === 'fotocelda' ? ci(cx + 10, cy, 15, e.act ? '#fde047' : '#64748b') : rc(cx - 6, cy - 12, 36, 24, '#f59e0b', 6) + ci(cx + 24, cy, 5, e.act ? '#22c55e' : '#fff')) + txt(x + 20, cy + 4, a.id, blanco);
  if (a.t === 'selector3') return fondo('#e2e8f0') + ci(cx + 6, cy + 2, 13, '#1f2937') + `<path d="M${cx + 6} ${cy + 2}l${e.pos === 1 ? '-9 -8' : e.pos === 2 ? '9 -8' : '0 -11'}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` + txt(cx - 18, cy + 8, 'Man', 'font-size="9"') + txt(cx + 32, cy + 8, 'Auto', 'font-size="9"') + txt(x + 14, cy - 8, a.id, 'font-weight="700"');
  if (a.t === 'horario') return fondo('#fde68a') + ci(cx + 4, cy, 15, '#fff') + `<path d="M${cx + 4} ${cy}V${cy - 10}M${cx + 4} ${cy}h8" stroke="#111827" stroke-width="2"/>` + txt(x + w - 20, cy + 4, e.act ? 'SÍ' : 'no', 'font-size="10" font-weight="700"') + rotulo(a.id, cy + 4, x + 16);
  /* botones y pilotos: placa metálica de la puerta con su bloque de contactos */
  const placa = rc(x, y, w, h, '#e2e8f0', 10, borde) + rc(x + 8, y + 4, w - 16, 20, '#9ca3af', 3) + rc(x + 8, y + h - 24, w - 16, 20, '#9ca3af', 3)
    + ci(cx + 8, cy, 19, '#cbd5e1') + nombre(a.id);
  const tapa = (col, rad) => ci(cx + 8, cy, rad, col) + ci(cx + 3, cy - 5, rad / 4, '#ffffff66', '');
  if (a.t === 'paro') return placa + tapa('#dc2626', e.on ? 11 : 14);
  if (a.t === 'marcha') return placa + tapa('#16a34a', e.on ? 11 : 14);
  if (a.t === 'doble') return placa + tapa('#111827', e.on ? 11 : 14);
  if (a.t === 'emergencia') return placa + ci(cx + 8, cy, 19, '#fde047') + tapa('#dc2626', e.on ? 11 : 16);
  if (a.t === 'selector') return placa + ci(cx + 8, cy, 15, '#1f2937') + `<path d="M${cx + 8} ${cy}l${e.on ? '10 -10' : '-10 -10'}" stroke="#f8fafc" stroke-width="6" stroke-linecap="round"/>`;
  if (a.t === 'final') return rc(x, y, w, h, '#64748b', 8, borde) + rc(x + 8, y + 4, w - 16, 20, '#cbd5e1', 3) + rc(x + 8, y + h - 24, w - 16, 20, '#cbd5e1', 3)
    + `<path d="M${cx} ${cy + 6}L${cx + (e.on ? 30 : 22)} ${cy + (e.on ? 2 : -12)}" stroke="#e2e8f0" stroke-width="6"/>` + ci(cx + (e.on ? 32 : 24), cy + (e.on ? 2 : -14), 8, e.on ? '#f97316' : '#f8fafc')
    + nombre(a.id, blanco) + txt(cx, cy + 16, e.on ? 'pisado' : 'libre', 'font-size="9" ' + blanco);
  const tono = PILOTOS[a.t] || '#facc15';
  return placa + (luz ? ci(cx + 8, cy, 24, tono + '66', '') : '') + tapa(luz ? tono : '#94a3b8', 14) + (luz ? '' : ci(cx + 8, cy, 6, tono, ''));
};
const POLOS = ['breaker', 'guardamotor', 'fusible', 'contactor', 'contactorx', 'termico'];
/* una "unión" son todos los bornes conectados entre sí por cables: comparten color, número y carril, como en un tablero */
const TONOS_MANDO = ['#7c3aed', '#059669', '#ea580c', '#db2777', '#0891b2', '#65a30d', '#c026d3', '#0f766e', '#92400e', '#4d7c0f', '#6d28d9', '#334155'];
const uniones = () => {
  const padre = {}, raiz = k => { while (padre[k] !== undefined && padre[k] !== k) k = padre[k]; return k; };
  const unir = (x, y) => { const a = raiz(x), b = raiz(y); padre[a] = a; padre[b] = a; };
  circ.w.forEach(([x, y]) => unir(x, y));
  /* fuerza: entre aparatos de potencia; lo demás es mando */
  const deFuerza = k => { const [id, b] = k.split('.'), a = circ.c.find(x => x.id === id); return id === 'RED' ? b !== 'N' : !!a && (a.t.startsWith('motor') || POLOS.includes(a.t) && /^[1-6]$/.test(b)); };
  const mapa = new Map();
  circ.w.forEach(([x, y], i) => {
    const r = raiz(x); if (!mapa.has(r)) mapa.set(r, { bornes:new Set(), cables:[] });
    const u = mapa.get(r); u.bornes.add(x); u.bornes.add(y); u.cables.push(i);
  });
  let n = 0;
  const lista = [...mapa.values()], polos = circ.c.filter(a => POLOS.includes(a.t)), deRed = new Map();
  lista.forEach(u => { u.estrella = polos.some(a => ['1', '3', '5'].filter(b => u.bornes.has(a.id + '.' + b)).length > 1 || ['2', '4', '6'].filter(b => u.bornes.has(a.id + '.' + b)).length > 1); });
  const uDe = k => lista.find(u => u.bornes.has(k));
  const cola = ['L1', 'L2', 'L3'].map(f => { const u = uDe('RED.' + f); if (u) deRed.set(u, f); return u; }).filter(Boolean);
  for (let i = 0; i < cola.length; i++) polos.forEach(a => [['1', '2'], ['3', '4'], ['5', '6']].forEach(par => par.forEach((b, j) => {
    if (!cola[i].bornes.has(a.id + '.' + b)) return;
    const otro = uDe(a.id + '.' + par[1 - j]);
    if (otro && !otro.estrella && !deRed.has(otro)) { deRed.set(otro, deRed.get(cola[i])); cola.push(otro); }
  })));
  lista.forEach(u => {
    const b = [...u.bornes];
    if (b.includes('RED.N')) { u.color = COLOR.N; u.num = 'N'; u.nombre = 'Neutro'; return; }
    u.num = String(++n);
    if (u.estrella) { u.fase = 'Y'; u.color = '#475569'; u.nombre = 'Puente de estrella ' + u.num; }
    else if (deRed.has(u)) { u.fase = deRed.get(u); u.color = COLOR[u.fase]; u.nombre = 'Cable ' + u.num + ' (fuerza ' + u.fase + ')'; }
    else { u.color = TONOS_MANDO[n % TONOS_MANDO.length]; u.nombre = 'Cable ' + u.num; }
  });
  return lista;
};
const unionDe = (lista, i) => lista.find(u => u.cables.includes(i));
/* dibuja los cables: cada unión baja o sube por un solo carril de la canaleta */
const rutas = lista => {
  const cajas = circ.c.map(a => ({ x0:a.x - 5, x1:a.x + TIPOS[a.t].w + 5, y0:a.y - 2, y1:a.y + TIPOS[a.t].h + 2 }));
  const pasillos = {}, alturas = {}, carriles = [], stub = {};
  /* altura de salida: cada unión tiene su propio renglón encima o debajo de cada fila */
  lista.forEach((u, n) => u.bornes.forEach(k => {
    const p = punto(k), fila = Math.round(p.y / 24) + (p.dir < 0 ? '-' : '+'), de = pasillos[fila] = pasillos[fila] || [];
    if (!de.includes(n)) de.push(n);
    stub[k] = p.y + p.dir * (20 + (de.indexOf(n) % 7) * 7);
  }));
  const derF = Math.max(0, ...circ.c.filter(a => FUERZA.includes(a.t)).map(a => a.x + TIPOS[a.t].w)), izqM = Math.min(ANCHO, ...circ.c.filter(a => !FUERZA.includes(a.t)).map(a => a.x));
  const [ca, cb] = izqM - derF < 40 ? [346, 434] : [derF + 12, Math.min(izqM - 12, derF + 180)], medio = (ca + cb) / 2;
  const libres = [];
  for (let x = ca; x <= cb; x += 11) libres.push(x);
  for (let x = 6; x < ANCHO; x += 11) if (x < ca || x > cb) libres.push(x);
  lista.forEach(u => {
    const ys = [...u.bornes].map(k => stub[k]), arriba = Math.min(...ys), abajo = Math.max(...ys);
    if (abajo - arriba < 30) { u.x = null; u.y = (arriba + abajo) / 2; return; }
    const xs = [...u.bornes].map(k => punto(k).x);
    let mejor = 6, costo = 1e9;
    libres.forEach(g => {
      const tapa = cajas.filter(c => g > c.x0 && g < c.x1 && c.y1 > arriba && c.y0 < abajo).length;
      const ocupado = carriles.filter(c => Math.abs(c.x - g) < 9 && c.arriba < abajo + 6 && c.abajo > arriba - 6).length;
      /* la fuerza va por su lado; el mando, por la canaleta */
      const lejos = u.fase ? (g < 100 ? (100 - g) / 2 : 120 + xs.reduce((t, x) => t + Math.abs(g - x), 0) / xs.length) : (g >= ca && g <= cb ? Math.abs(g - medio) / 4 : 300 + Math.abs(g - medio));
      const v = tapa * 3000 + ocupado * 1200 + lejos;
      if (v < costo) { costo = v; mejor = g; }
    });
    u.x = mejor; carriles.push({ x:mejor, arriba, abajo });
  });
  return { stub, caminos:circ.w.map(([x, y], i) => {
    const u = unionDe(lista, i), a = punto(x), b = punto(y);
    if (u.x === null) return `M${a.x} ${a.y}V${u.y}H${b.x}V${b.y}`;
    if (Math.abs(stub[x] - stub[y]) < 30) { const m = a.dir < 0 ? Math.min(stub[x], stub[y]) : Math.max(stub[x], stub[y]); return `M${a.x} ${a.y}V${m}H${b.x}V${b.y}`; }
    return `M${a.x} ${a.y}V${stub[x]}H${u.x}V${stub[y]}H${b.x}V${b.y}`;
  }) };
};
const dibujo = () => {
  BASE = amplia() ? 1010 : BASE_ANGOSTA; ANCHO = Math.max(BASE, ...circ.c.map(a => a.x + TIPOS[a.t].w + 16)); RED.w = ANCHO - 8;
  const r = red(), alto = Math.max(420, ...circ.c.map(a => a.y + TIPOS[a.t].h + 70));
  const lista = uniones(), { caminos, stub } = rutas(lista);
  /* al tocar un aparato o un cable se resalta lo suyo */
  const elegida = sel && sel[0] === 'w' ? unionDe(lista, +sel.slice(1)) : null;
  const toca = u => elegida ? u === elegida : !!info && [...u.bornes].some(k => k.startsWith(info + '.'));
  const mio = (p, i) => toca(unionDe(lista, i)), hayFoco = !!info || (sel && sel[0] === 'w');
  const cajas = todos().map(a => {
    const m = medidas(a), red = a.id === 'RED';
    const bornes = [...m.a, ...m.b].map(b => {
      const k = a.id + '.' + b, p = punto(k), f = modo === 'probar' ? r.de(k) : red ? b : null;
      return `<g class="lb-borne" data-k="${k}"><circle cx="${p.x}" cy="${p.y}" r="15" fill="transparent"/><circle cx="${p.x}" cy="${p.y}" r="9" fill="${sel === k ? '#facc15' : f ? COLOR[f] : '#f1f5f9'}" stroke="#334155" stroke-width="1.6"/><path d="M${p.x - 4} ${p.y + 4}l8 -8" stroke="${f && sel !== k ? '#fff' : '#475569'}" stroke-width="2"/></g>`;
    }).join('');
    return `<g class="lb-aparato" data-id="${a.id}">${red ? rc(a.x, a.y, m.w, m.h, '#e2e8f0', 10, 'stroke="#64748b" stroke-width="1.5"') + txt(ANCHO / 2, a.y + 16, caida ? 'RED · breaker disparado' : 'RED (alimentación)', 'font-weight="700"') : cara(a, r) + pines(a)}${bornes}</g>`;
  }).join('');
  const hilos = circ.w.map((p, i) => {
    const d = caminos[i], f = r.de(p[0]), elegido = sel === 'w' + i, vivo = modo === 'probar' && f;
    const col = modo === 'probar' ? (f ? COLOR[f] : '#d5dae3') : unionDe(lista, i).color;
    return `<g class="lb-cable" data-w="${i}"><path d="${d}" fill="none" stroke="transparent" stroke-width="12"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${elegido || hayFoco && mio(p, i) ? 4 : vivo ? 3 : 2.2}" stroke-linejoin="round" opacity="${hayFoco && !mio(p, i) ? .15 : 1}"/></g>`;
  }).join('');
  const marcas = lista.filter(u => u.num).map(u => {
    const op = hayFoco && !toca(u) ? .2 : 1;
    return [...u.bornes].map(k => {
      const p = punto(k), y = p.y + p.dir * 15;
      return `<g opacity="${op}" style="pointer-events:none"><rect x="${p.x - 7}" y="${y - 6}" width="14" height="12" rx="3" fill="${u.color}"/><text x="${p.x}" y="${y + 3.4}" text-anchor="middle" style="fill:#fff;font-size:9.5px;font-weight:700">${u.num}</text></g>`;
    }).join('') + (u.x === null || u.bornes.size < 3 ? '' : [...u.bornes].map(k => `<circle cx="${u.x}" cy="${stub[k]}" r="3.2" fill="${u.color}" opacity="${op}"/>`).join(''));
  }).join('');
  return `<svg viewBox="0 0 ${ANCHO} ${alto}" font-family="system-ui,sans-serif" role="img" aria-label="Tu circuito">${cajas}${hilos}${marcas}${todos().flatMap(a => { const m = medidas(a); return [...m.a, ...m.b].map(b => { const p = punto(a.id + '.' + b); return txt(p.x, p.y + (p.dir < 0 ? 22 : -14), b, 'class="lb-n" font-size="10" font-weight="700"'); }); }).join('')}${todos().flatMap(a => { const m = medidas(a); return [...m.a, ...m.b].filter(b => sel === a.id + '.' + b).map(b => { const p = punto(a.id + '.' + b); return `<circle cx="${p.x}" cy="${p.y}" r="12" fill="none" stroke="#ca8a04" stroke-width="3" pointer-events="none"/>`; }); }).join('')}</svg>`;
};

/* tamaño del dibujo: cabe a lo ancho, y se acerca o se aleja desde ahí */
const escalar = todo => {
  const caja = zona.querySelector('.lb-lienzo'), svg = caja.querySelector('svg'), [, , w, h] = svg.getAttribute('viewBox').split(' ').map(Number);
  const tope = amplia() ? 1.4 : 1.15;
  if (todo) zoom = Math.min(1, caja.clientHeight / h / Math.min(caja.clientWidth / w, tope));
  svg.style.width = Math.round(w * Math.min((caja.clientWidth || 360) / w, tope) * zoom) + 'px';
};
window.addEventListener('resize', () => { if (zona && zona.isConnected && zona.querySelector('.lb-lienzo svg')) escalar(); });
const pintar = () => {
  if (!zona || !zona.isConnected) return;
  const q = s => zona.querySelector(s);
  const caja = q('.lb-lienzo'), sl = caja.scrollLeft, st = caja.scrollTop;
  caja.innerHTML = dibujo();
  escalar(); caja.scrollLeft = sl; caja.scrollTop = st;
  zona.dataset.modo = modo;
  zona.querySelectorAll('[data-modo-b]').forEach(b => b.setAttribute('aria-pressed', b.dataset.modoB === modo));
  q('[data-acc="deshacer"]').disabled = !historia.length;
  q('[data-acc="ejemplo"]').hidden = !!reto;
  const extra = [];
  if (modo === 'cablear' && sel && sel[0] === 'w' && circ.w[+sel.slice(1)]) extra.push(`<button class="btn" data-acc="cortar">Quitar este cable (${circ.w[+sel.slice(1)].join(' – ').replace(/RED\./g, '')})</button>`);
  if (reto) extra.push('<button class="btn" data-acc="revisar">✔ Revisar mi circuito</button>');
  if (caida) extra.push('<button class="btn" data-acc="rearmar">Rearmar breaker</button>');
  if (modo === 'probar') circ.c.filter(a => a.t === 'termico').forEach(a => extra.push(`<button class="btn sec" data-acc="termico" data-id="${a.id}">${(est[a.id] || {}).on ? 'Rearmar' : 'Simular sobrecarga'} ${a.id}</button>`));
  q('.lb-extra').innerHTML = extra.join('');
  const guia = modo === 'cablear' ? (sel && sel[0] !== 'w' ? `Elegiste ${sel.replace('RED.', '')}. Toca el otro borne.` : 'Toca un borne y luego otro para poner un cable.') : modo === 'mover' ? 'Arrastra un aparato para acomodarlo.' : modo === 'borrar' ? 'Toca un aparato o un cable para quitarlo.' : 'Oprime los botones y mira qué pasa.';
  const lista = uniones(), elegida = sel && sel[0] === 'w' ? unionDe(lista, +sel.slice(1)) : null;
  const une = elegida ? `<p class="lb-info"><b style="color:${elegida.color}">${elegida.nombre}</b> une: ${[...elegida.bornes].map(k => k.replace('RED.', 'red ').replace('.', ' borne ')).join(' · ')}</p>` : '';
  const tocado = circ.c.find(a => a.id === info);
  q('.lb-estado').innerHTML = une + (tocado ? `<p class="lb-info"><b>${tocado.id} · ${TIPOS[tocado.t].n}:</b> ${PARA[tocado.t]}</p>` : '') + (resultado === null ? '' : resultado ? `<p class="lb-mal">✖ ${resultado}</p>` : '<p class="lb-bien">✅ ¡Reto superado! Tu circuito hace todo lo que se pide.</p>') + `<p><b>${guia}</b></p>${mensajes().map(m => `<p>${m}</p>`).join('')}`;
};
const reiniciar = () => { Object.values(reloj).forEach(clearTimeout); reloj = {}; est = {}; caida = false; oprimido = null; aviso = ''; };
const cambio = () => { resultado = null; guardar(); if (modo === 'probar') calcular(); pintar(); };

/* ---------- ejemplo ---------- */
const ejemplo = () => {
  circ = vacio(); reiniciar();
  [['breaker', 110, 124], ['contactor', 104, 334], ['paro', 446, 124], ['marcha', 446, 334], ['termico', 104, 544], ['piloto', 446, 544], ['motor', 142, 750]].forEach(([t, x, y]) => { agregar(t); Object.assign(circ.c[circ.c.length - 1], { x, y }); });
  circ.w = ['RED.L1 Q1.1', 'RED.L2 Q1.3', 'RED.L3 Q1.5', 'Q1.2 K1.1', 'Q1.4 K1.3', 'Q1.6 K1.5', 'K1.2 F1.1', 'K1.4 F1.3', 'K1.6 F1.5', 'F1.2 M1.U', 'F1.4 M1.V', 'F1.6 M1.W',
    'Q1.2 F1.95', 'F1.96 S1.11', 'S1.12 S2.13', 'S2.14 K1.A1', 'K1.13 S2.13', 'K1.14 S2.14', 'K1.A2 RED.N', 'H1.X1 K1.A1', 'H1.X2 RED.N'].map(x => x.split(' '));
};

/* ---------- toques ---------- */
const aqui = ev => { const s = zona.querySelector('.lb-lienzo svg'), m = s.getScreenCTM().inverse(); return new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m); };
const presionar = ev => {
  /* con el ratón, arrastrar el fondo mueve la mesa */
  if (ev.pointerType === 'mouse' && !ev.target.closest('.lb-borne,.lb-cable,.lb-aparato')) { const caja = zona.querySelector('.lb-lienzo'); paneo = { caja, x:caja.scrollLeft + ev.clientX, y:caja.scrollTop + ev.clientY }; ev.preventDefault(); }
  const borne = ev.target.closest('.lb-borne'), cable = ev.target.closest('.lb-cable'), aparato = ev.target.closest('.lb-aparato');
  if (modo === 'cablear') {
    info = !borne && !cable && aparato && aparato.dataset.id !== 'RED' ? aparato.dataset.id : '';
    if (borne) {
      const k = borne.dataset.k;
      if (!sel || sel[0] === 'w') sel = k;
      else { if (sel !== k && !circ.w.some(p => p.includes(sel) && p.includes(k))) { foto(); circ.w.push([sel, k]); resultado = null; } sel = null; guardar(); }
    } else sel = cable ? 'w' + cable.dataset.w : null;
    pintar();
  } else if (modo === 'borrar') {
    if (cable) { foto(); circ.w.splice(+cable.dataset.w, 1); cambio(); }
    else if (aparato && aparato.dataset.id !== 'RED') { foto(); quitar(aparato.dataset.id); cambio(); }
  } else if (modo === 'mover') {
    if (aparato && aparato.dataset.id !== 'RED') { const a = circ.c.find(c => c.id === aparato.dataset.id), p = aqui(ev); foto(); arrastre = { a, dx:p.x - a.x, dy:p.y - a.y }; ev.preventDefault(); }
  } else if (aparato) {
    const a = circ.c.find(c => c.id === aparato.dataset.id);
    if (!a) return;
    if (['paro', 'marcha', 'doble'].includes(a.t)) { est[a.id] = { on:true }; oprimido = a.id; }
    else if (['emergencia', 'selector', 'final', 'breaker', 'breaker1', 'fusible', 'guardamotor', ...SENSORES].includes(a.t)) est[a.id] = { on:!(est[a.id] || {}).on };
      else if (['fotocelda', 'proximidad', 'horario'].includes(a.t)) est[a.id] = { ...est[a.id], act:!(est[a.id] || {}).act };
      else if (a.t === 'faltafase') est[a.id] = { ...est[a.id], falta:!(est[a.id] || {}).falta };
      else if (a.t === 'selector3') est[a.id] = { pos:(((est[a.id] || {}).pos || 0) + 1) % 3 };
    else return;
    ev.preventDefault(); calcular(); pintar();
  }
};
let paneo = null;
window.addEventListener('pointermove', ev => {
  if (paneo) { paneo.caja.scrollLeft = paneo.x - ev.clientX; paneo.caja.scrollTop = paneo.y - ev.clientY; }
  if (!arrastre || !zona || !zona.isConnected) return;
  const p = aqui(ev), m = TIPOS[arrastre.a.t];
  arrastre.a.x = Math.round(Math.max(2, Math.min(900, p.x - arrastre.dx)) / 2) * 2;
  arrastre.a.y = Math.round(Math.max(62, Math.min(2000, p.y - arrastre.dy)) / 2) * 2;
  pintar();
});
const soltar = () => {
  paneo = null;
  if (arrastre) { arrastre = null; guardar(); }
  if (oprimido) { est[oprimido] = {}; oprimido = null; calcular(); pintar(); }
};
window.addEventListener('pointerup', soltar);
window.addEventListener('pointercancel', soltar);
window.addEventListener('hashchange', () => { if (location.hash !== '#libre') { reiniciar(); arrastre = null; } });

/* ---------- la página ---------- */
window.VISTAS = window.VISTAS || {};
window.RETOS_LIBRE = { lista:RETOS, planoDe, nombresDe, tipoDe, LAMPARA, probar:(id, c) => { circ = c; reiniciar(); return revisar(RETOS.find(r => r.id === id)); } };
window.VISTAS.libre = main => {
  const f = window.Falta ? window.Falta(PIDE) : null;
  if (f) { main.innerHTML = `<h1>Armar mi circuito</h1><p class="bloqueado">🔒 Se desbloquea al aprobar la prueba del módulo ${f.n}: <a href="#m-${f.id}">${f.t}</a>.</p>`; return; }
  if (reto && (window.Falta && window.Falta(reto) || !RETOS.some(r => r.id === reto))) reto = '';
  circ = cargar(); if (reto) renombrar(); if (circ.v !== version()) { ordenar(); circ.v = version(); } reiniciar(); info = ''; zoom = 1; sel = null; modo = 'cablear'; historia = []; resultado = null;
  const def = RETOS.find(r => r.id === reto), ya = hechos(), plano = planoDe(reto), ancho = amplia();
  const opciones = RETOS.map(r => { const c = window.Falta && window.Falta(r.id); return `<option value="${r.id}"${r.id === reto ? ' selected' : ''}${c ? ' disabled' : ''}>${c ? '🔒 ' : ya.includes(r.id) ? '✅ ' : ''}${r.t}${c ? ' (aprueba el módulo ' + c.n + ')' : ''}</option>`; }).join('');
  main.innerHTML = `<h1>Armar mi circuito</h1><p>Elige un reto o usa el modo libre. Pon los aparatos, únelos con cables y pruébalo.</p>
  <div class="libre">
    <a class="lb-volver" href="#inicio">← Volver al curso</a>
    <div class="lb-herr">
    <div class="lb-barra"><select aria-label="Reto" class="lb-reto"><option value="">Modo libre</option>${opciones}</select>
      <button data-acc="ejemplo">Ejemplo</button><button data-acc="borrar">Borrar todo</button><button data-acc="llena" aria-label="Pantalla completa">⛶</button></div>
    ${def ? `<details class="lb-meta"${ancho ? '' : ' open'}><summary>Qué debe hacer (toca aquí)</summary><p>${def.meta}</p><p>Usa: ${Object.entries(def.piezas).map(([t, n]) => n + ' ' + NOMBRE[t]).join(', ')}. <a href="#m-${def.id}">Ver el diagrama en la lección</a></p></details>` : ''}
    <div class="lb-paleta" role="toolbar" aria-label="Herramientas">
      ${tb('data-modo-b="cablear"', 'cablear', 'Cablear')}${tb('data-modo-b="mover"', 'mover', 'Mover')}${tb('data-modo-b="probar"', 'probar', 'Probar')}${tb('data-modo-b="borrar"', 'borrar', 'Borrar')}${tb('data-acc="deshacer"', 'deshacer', 'Deshacer')}<i></i>
      </div>
    <label class="lb-grupo">Aparatos: <select class="lb-cat">${Object.keys(GRUPOS).map(g => `<option${g === categoria ? ' selected' : ''}>${g}</option>`).join('')}</select></label>
    <div class="lb-paleta lb-piezas">${piezasDe()}
    </div>
    <p class="leyenda"><b class="na">NA</b> abierto: deja pasar solo cuando lo accionas. <b class="nc">NC</b> cerrado: deja pasar hasta que lo accionas.</p>
    <div class="lb-extra"></div>
    </div>
    <div class="lb-mesa">
    <div class="lb-barra lb-zoom"><button data-acc="herr">▲ Ocultar</button><button data-acc="menos" aria-label="Alejar">−</button><button data-acc="todo">Ver todo</button><button data-acc="mas" aria-label="Acercar">+</button><button data-acc="ordenar">Ordenar</button>${plano ? `<button data-acc="plano">${ancho ? 'Ocultar plano' : 'Ver plano'}</button>` : ''}</div>
    ${plano ? `<div class="lb-plano"${ancho ? '' : ' hidden'}>${vistaPlano(plano)}</div>` : ''}
    <div class="lb-lienzo"></div>
    <div class="lb-estado" aria-live="polite"></div>
    </div>
  </div>
  <p class="nota">Es una simulación para aprender: el mando usa fase y neutro, y no calcula corrientes ni aparatos conectados en serie entre sí. Los dibujos son genéricos, no de una marca. Antes de montar algo real, que lo revise un electricista.</p>`;
  zona = main.querySelector('.libre'); main.classList.add('ancha');
  if (ancho) { const pl = zona.querySelector('.lb-plano'), mesa = zona.querySelector('.lb-mesa'); if (pl) zona.append(pl); acomodar(); }
  const lista = zona.querySelector('.lb-reto');
  /* desde la misma lista se pasa a los arranques que ya vienen armados */
  const armados = Object.entries(window.Motor ? window.Motor.TIPOS : {}).filter(([k]) => window.VISTAS['sim-' + k]);
  if (armados.length) lista.insertAdjacentHTML('beforeend', '<optgroup label="Arranques ya armados">' + armados.map(([k,t]) => '<option value="sim:' + k + '">▶ ' + t + '</option>').join('') + '</optgroup>');
  lista.onchange = () => { if (lista.value.startsWith('sim:')) return window.VISTAS['sim-' + lista.value.slice(4)](main); reto = lista.value; window.VISTAS.libre(main); };
  const cat = zona.querySelector('.lb-cat');
  cat.onchange = () => { categoria = cat.value; zona.querySelector('.lb-piezas').innerHTML = piezasDe(); };
  zona.querySelector('.lb-lienzo').addEventListener('pointerdown', presionar);
  /* en el computador, la rueda acerca y aleja donde está el puntero */
  zona.querySelector('.lb-lienzo').addEventListener('wheel', ev => {
    const caja = ev.currentTarget, svg = caja.querySelector('svg');
    if (!amplia() || !svg) return;
    ev.preventDefault();
    const r = svg.getBoundingClientRect(), fx = (ev.clientX - r.left) / r.width, fy = (ev.clientY - r.top) / r.height;
    zoom = Math.max(.3, Math.min(3, zoom * (ev.deltaY < 0 ? 1.15 : 1 / 1.15))); escalar();
    const n = svg.getBoundingClientRect();
    caja.scrollLeft += n.left + fx * n.width - ev.clientX; caja.scrollTop += n.top + fy * n.height - ev.clientY;
  }, { passive:false });
  zona.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.poner) { if (circ.c.length >= 40) return; foto(); const id = agregar(b.dataset.poner); info = id; if (modo !== 'mover') modo = 'cablear'; sel = null; reiniciar(); cambio(); const z = zona.querySelector('.lb-lienzo'), g = z.querySelector(`[data-id="${id}"]`); if (g) z.scrollTop += g.getBoundingClientRect().top - z.getBoundingClientRect().top - 40; return; }
    if (b.dataset.modoB) { modo = b.dataset.modoB; sel = null; reiniciar(); if (modo === 'probar') calcular(); return pintar(); }
    const acc = b.dataset.acc;
    /* borrar o reemplazar pide un segundo toque */
    if ((acc === 'borrar' || acc === 'ejemplo') && circ.c.length && !b.dataset.seguro) {
      const antes = b.textContent; b.dataset.seguro = '1'; b.textContent = '¿Seguro?';
      setTimeout(() => { delete b.dataset.seguro; b.textContent = antes; }, 3000); return;
    }
    if (b.dataset.seguro) { delete b.dataset.seguro; b.textContent = acc === 'borrar' ? 'Borrar todo' : 'Ejemplo'; }
    if (acc === 'revisar') { resultado = revisar(RETOS.find(r => r.id === reto)); if (!resultado && !hechos().includes(reto)) { try { localStorage.setItem(CLAVE + '-hechos', JSON.stringify([...hechos(), reto])); } catch (e) {} const o = zona.querySelector('.lb-reto').selectedOptions[0]; o.textContent = '✅ ' + o.textContent; } pintar(); zona.querySelector('.lb-estado').scrollTop = 0; return; }
    if (acc === 'deshacer') { const a = historia.pop(); if (a) { circ = JSON.parse(a); reiniciar(); sel = null; cambio(); } return; }
    if (acc === 'ejemplo') { foto(); ejemplo(); if (ancho) ordenar(); info = ''; zoom = 1; sel = null; modo = 'probar'; }
    if (acc === 'borrar') { foto(); circ = vacio(); reiniciar(); sel = null; modo = 'cablear'; }
    if (acc === 'mas' || acc === 'menos') { zoom = Math.max(.3, Math.min(3, zoom * (acc === 'mas' ? 1.25 : .8))); escalar(); return; }
    if (acc === 'todo') { escalar(true); zona.querySelector('.lb-lienzo').scrollTo(0, 0); return; }
    if (acc === 'herr') { b.textContent = zona.classList.toggle('sin-herr') ? '▼ Herramientas' : '▲ Ocultar'; escalar(); return; }
    if (acc === 'ordenar') { foto(); ordenar(); zoom = 1; cambio(); if (ancho) escalar(true); return; }
    if (acc === 'plano') { const pl = zona.querySelector('.lb-plano'); pl.hidden = !pl.hidden; b.textContent = pl.hidden ? 'Ver plano' : 'Ocultar plano'; escalar(ancho); return; }
    if (acc === 'llena') { setTimeout(() => escalar(), 0); b.textContent = zona.classList.toggle('llena') ? '✕' : '⛶'; return; }
    if (acc === 'cortar') { foto(); circ.w.splice(+sel.slice(1), 1); sel = null; }
    if (acc === 'rearmar') { caida = false; aviso = ''; }
    if (acc === 'termico') est[b.dataset.id] = { on:!(est[b.dataset.id] || {}).on };
    cambio();
    if (ancho && (acc === 'ejemplo' || acc === 'borrar')) escalar(true);
  });
  pintar();
  if (ancho) escalar(true);
};
/* al pasar de pantalla angosta a ancha (o girar el celular) se vuelve a armar la página */
if (window.matchMedia) window.matchMedia('(min-width:860px)').addEventListener('change', () => { if (zona && zona.isConnected) window.VISTAS.libre(zona.parentElement); });
})();
