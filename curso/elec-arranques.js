/* Arranques paso a paso: 20 circuitos. Textos y dibujos propios.
   De una sola descripción del mando salen el diagrama, el simulador y el cableado cable por cable. */
(() => {
const na = (d, t, pos) => ({ d, t, pos }), nc = (d, t) => ({ d, t, nc:1 });
const o = (...p) => ({ p }), c = (d, t) => ({ c:d, t:t || (d[0] === 'H' || d === 'BZ' ? ['X1','X2'] : d === 'RH' ? ['L','N'] : ['A1','A2']) });
const esc = s => String(s).replace(/[&<>"]/g, x => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));

/* ---------- aparatos ---------- */
const APARATOS = {
  S0:{ n:'Paro de emergencia', k:'seta' }, S1:{ n:'Pulsador de paro (rojo)', k:'pulso', b:'Paro S1' }, S2:{ n:'Pulsador de marcha (verde)', k:'pulso', b:'Marcha S2' }, S3:{ n:'Pulsador de marcha atrás', k:'pulso', b:'Atrás S3' },
  K1:{ n:'Contactor K1', k:'bobina' }, K2:{ n:'Contactor K2', k:'bobina' }, K3:{ n:'Contactor K3', k:'bobina' }, KA:{ n:'Relé auxiliar KA', k:'bobina' }, KT:{ n:'Temporizador KT (al energizar)', k:'tiempo' },
  F1:{ n:'Relé térmico F1', k:'termico' }, F2:{ n:'Relé térmico F2', k:'termico' }, Q1:{ n:'Guardamotor Q1 (contacto auxiliar)', k:'guarda' }, FR:{ n:'Relé de falta de fase FR', k:'estado', on:1, v:['Falta una fase','Fases completas'] },
  H1:{ n:'Piloto verde: en marcha', k:'piloto', col:'#16a34a' }, H2:{ n:'Piloto rojo: detenido', k:'piloto', col:'#dc2626' }, H3:{ n:'Piloto amarillo: sobrecarga', k:'piloto', col:'#d97706' }, H4:{ n:'Piloto azul: segundo motor o sentido', k:'piloto', col:'#2563eb' }, BZ:{ n:'Sirena de aviso', k:'piloto', col:'#7c3aed' }, RH:{ n:'Temporizador digital RH (horario)', k:'estado', v:['Fuera de horario','En horario'] }
};

/* ---------- red de cables a partir del árbol ---------- */
function red(arbol) {
  let n = 1; const contactos = [], cargas = [];
  const camino = (x, ent, sal) => {
    if (Array.isArray(x)) { let a = ent; x.forEach((y, i) => { a = camino(y, a, i === x.length - 1 ? sal : null); }); return a; }
    if (x.p) { const fin = x.p.some(termina) ? null : (sal != null ? sal : n++); x.p.forEach(r => camino(r, ent, fin)); x.ent = ent; x.sal = fin; return fin; }
    if (x.c) { x.ent = ent; cargas.push(x); return null; }
    x.ent = ent; x.sal = sal != null ? sal : n++; contactos.push(x); return x.sal;
  };
  camino(arbol, 0, null);
  return { arbol, contactos, cargas };
}
const termina = x => Array.isArray(x) ? termina(x[x.length - 1]) : x.p ? x.p.some(termina) : !!x.c;

/* ---------- lógica ---------- */
const nuevo = def => { const s = { est:{}, k:{}, vivo:new Set([0]), sel:def.sel ? def.sel.v[0] : null }; Object.entries(APARATOS).forEach(([d, a]) => { s.est[d] = !!a.on || a.k === 'guarda'; }); return s; };
const activo = (s, x) => { const a = APARATOS[x.d]; if (x.d === 'SA') return s.sel === x.pos; if (a.k === 'bobina') return !!s.k[x.d]; if (a.k === 'tiempo') return !!s.listo; return !!s.est[x.d]; };
const cierra = (s, x) => x.nc ? !activo(s, x) : activo(s, x);
function resolver(R, s) {
  for (let i = 0; i < 12; i++) {
    const vivo = new Set([0]);
    for (let cambio = true; cambio;) { cambio = false; R.contactos.forEach(x => { if (vivo.has(x.ent) && !vivo.has(x.sal) && cierra(s, x)) { vivo.add(x.sal); cambio = true; } }); }
    const k = {}; R.cargas.forEach(x => { if (vivo.has(x.ent)) k[x.c] = true; });
    const igual = R.cargas.every(x => !!k[x.c] === !!s.k[x.c]);
    s.vivo = vivo; s.k = k; if (!k.KT) s.listo = false;
    if (igual) break;
  }
  return s;
}

/* ---------- diagrama de mando ---------- */
const AN = 86, AL = 62, ON = '#dc2626', OFF = '#64748b';
const linea = (d, on) => `<path d="${d}" fill="none" stroke="${on ? ON : OFF}" stroke-width="${on ? 3 : 1.8}"/>`;
const tx = (x, y, t, extra) => `<text x="${x}" y="${y}" font-size="11" fill="#0f172a" ${extra || ''}>${esc(t)}</text>`;
const ancho = x => Array.isArray(x) ? Math.max(...x.map(ancho)) : x.p ? x.p.reduce((a, b) => a + ancho(b), 0) : 1;
const alto = x => Array.isArray(x) ? x.reduce((a, b) => a + alto(b), 0) : x.p ? Math.max(...x.p.map(alto)) + .4 : 1;
function mando(R, s) {
  const yN = 34 + alto(R.arbol) * AL + 14; let der = 0;
  const poner = (x, X, Y) => {
    if (Array.isArray(x)) { let q = '', y = Y; x.forEach(z => { q += poner(z, X, y); y += alto(z) * AL; }); return q; }
    const on = s.vivo.has(x.ent); der = Math.max(der, X);
    if (x.p) {
      let q = '', bx = X; const h = alto(x) * AL, y0 = Y + .2 * AL, y1 = Y + h - .2 * AL, xs = [];
      x.p.forEach(r => { xs.push(bx); q += linea(`M${bx} ${y0}V${Y + .2 * AL}`, on) + poner(r, bx, y0); if (x.sal != null) q += linea(`M${bx} ${y0 + alto(r) * AL}V${y1}`, s.vivo.has(x.sal)); bx += ancho(r) * AN; });
      q = linea(`M${X} ${Y}V${y0}H${xs[xs.length - 1]}`, on) + q;
      if (x.sal != null) q += linea(`M${xs[xs.length - 1]} ${y1}H${X}V${Y + h}`, s.vivo.has(x.sal));
      return q;
    }
    if (x.c) {
      const a = APARATOS[x.c] || {}, e = !!s.k[x.c];
      const cuerpo = a.k === 'piloto'
        ? `<circle cx="${X}" cy="${Y + 30}" r="14" fill="${e ? a.col : '#fff'}" stroke="#334155" stroke-width="2"/><path d="M${X - 9} ${Y + 21}l18 18M${X + 9} ${Y + 21}l-18 18" stroke="${e ? '#fff' : '#334155'}"/>`
        : `<rect x="${X - 18}" y="${Y + 17}" width="36" height="26" rx="3" fill="${e ? '#fee2e2' : '#fff'}" stroke="${e ? ON : '#334155'}" stroke-width="2.2"/>`;
      return linea(`M${X} ${Y}V${Y + 16}`, on) + cuerpo + tx(X + 20, Y + 28, x.c, 'font-weight="700"') + tx(X + 20, Y + 41, x.t[0] + '-' + x.t[1]) + linea(`M${X} ${Y + 44}V${yN}`, false);
    }
    const cer = cierra(s, x), sal = s.vivo.has(x.sal);
    let q = linea(`M${X} ${Y}V${Y + 18}`, on) + linea(`M${X} ${Y + 44}V${Y + AL}`, sal);
    q += cer ? linea(`M${X} ${Y + 18}V${Y + 44}`, sal) : `<path d="M${X} ${Y + 44}l-13 -22" stroke="#334155" stroke-width="2.4"/>`;
    q += `<circle cx="${X}" cy="${Y + 18}" r="2.6" fill="#334155"/><circle cx="${X}" cy="${Y + 44}" r="2.6" fill="#334155"/>`;
    if (x.nc) q += `<path d="M${X - 8} ${Y + 18}h13" stroke="#334155" stroke-width="2"/>`;
    q += tx(X + 7, Y + 29, x.d === 'SA' ? 'SA ' + x.pos : x.d, 'font-weight="700"') + tx(X + 7, Y + 42, x.t);
    const a = APARATOS[x.d];
    if (x.d !== 'SA' && (!a || !['pulso','seta','termico','guarda','estado'].includes(a.k))) return q;
    return `<g class="toque" ${x.d === 'SA' ? `data-sel="${x.pos}"` : `data-d="${x.d}"`} role="button" tabindex="0" aria-label="Accionar ${x.d}"><rect x="${X - 24}" y="${Y + 10}" width="72" height="42" rx="9"/>${q}</g>`;
  };
  const x0 = 44, cuerpo = poner(R.arbol, x0, 30);
  const q = tx(6, 16, 'Fase (L), después del breaker de mando', 'font-weight="700"') + linea(`M${x0} 22V30`, true) + cuerpo + linea(`M${x0} ${yN}H${der}`, false) + tx(6, yN + 18, 'Neutro (N)', 'font-weight="700"');
  return lienzo(q, Math.max(der + 62, 260), yN + 28, 'Diagrama de mando');
}
const lienzo = (q, w, h, nombre) => `<div class="lienzo"><svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:${Math.round(w * 1.25)}px;min-width:${Math.round(Math.min(w, w * .85))}px;height:auto" font-family="system-ui,sans-serif" role="img" aria-label="${nombre}">${q}</svg></div>`;

/* ---------- cableado cable por cable ---------- */
function cables(R) {
  const nodos = new Map(), pon = (n, d, b) => { if (!nodos.has(n)) nodos.set(n, []); const l = nodos.get(n); if (!l.some(t => t.d === d && t.b === b)) l.push({ d, b }); };
  pon(0, 'L', 'L');
  R.contactos.forEach(x => { const [a, b] = x.t.split('-'); pon(x.ent, x.d, a); pon(x.sal, x.d, b); });
  R.cargas.forEach(x => { pon(x.ent, x.c, x.t[0]); pon('N', x.c, x.t[1]); });
  pon('N', 'N', 'N');
  const orden = [...nodos.keys()].filter(k => k !== 'N').sort((a, b) => a - b).concat('N'), lista = [];
  orden.forEach(k => { const l = k === 'N' ? [{ d:'N', b:'N' }, ...nodos.get(k).filter(t => t.d !== 'N')] : nodos.get(k); for (let i = 1; i < l.length; i++) lista.push({ a:l[i - 1], b:l[i], n:k, neutro:k === 'N' }); });
  return lista;
}
const nombreBorne = t => t.d === 'L' ? 'la fase (salida del breaker de mando)' : t.d === 'N' ? 'la bornera del neutro' : `${t.d}, borne ${t.b}`;
/* la cara de cada aparato como se ve en el tablero; sin estado (e) se dibuja en reposo */
function cara(d, X, y, e, def) {
  const a = APARATOS[d] || { k:'selector' }, cx = X + 100, cy = y + 34;
  const rc = (x, yy, w, h, f, rx, ex) => `<rect x="${x}" y="${yy}" width="${w}" height="${h}" rx="${rx || 4}" fill="${f}" ${ex || ''}/>`;
  const ci = (x, yy, r, f) => `<circle cx="${x}" cy="${yy}" r="${r}" fill="${f}" stroke="#334155" stroke-width="1.5"/>`;
  const rot = (x, yy, t, col) => `<text x="${x}" y="${yy}" font-size="10" font-weight="700" text-anchor="middle" fill="${col || '#0f172a'}">${t}</text>`;
  const boton = (col, r) => ci(cx, cy, 25, '#cbd5e1') + ci(cx, cy, r, col) + `<circle cx="${cx - 5}" cy="${cy - 6}" r="4" fill="#ffffff77"/>`;
  const on = e && (a.k === 'bobina' || a.k === 'piloto' ? !!e.k[d] : !!e.est[d]);
  if (a.k === 'bobina') return rc(X + 46, y + 8, 108, 52, '#d1d5db', 8) + rc(X + 58, y + 18, 84, 32, '#1f2937', 5) + rc(X + 72, y + 24 + (on ? 4 : 0), 56, 16, on ? '#22c55e' : '#f8fafc', 3) + rot(cx, y + 36 + (on ? 4 : 0), on ? 'metido' : 'suelto');
  if (a.k === 'tiempo') { const listo = e && e.listo, contando = e && e.k.KT; return rc(X + 58, y + 8, 84, 52, '#fde68a', 6) + ci(cx - 8, cy, 18, '#334155') + `<path d="M${cx - 8} ${cy}l${listo ? '12 8' : '-10 -11'}" stroke="#fff" stroke-width="3"/>` + ci(cx + 26, cy, 6, listo ? '#22c55e' : contando ? '#facc15' : '#94a3b8'); }
  if (a.k === 'termico') return rc(X + 46, y + 8, 108, 52, '#d1d5db', 8) + ci(X + 70, cy, 14, '#f8fafc') + `<path d="M${X + 70} ${cy}l7 -10" stroke="#111827" stroke-width="3"/>` + rc(X + 90, cy - 9, 14, 18, '#2563eb', 3) + rc(X + 108, cy - 10, 42, 20, on ? '#dc2626' : '#16a34a', 4) + rot(X + 129, cy + 4, on ? 'FALLA' : 'bien', '#fff');
  if (a.k === 'guarda') { const sube = !e || on; return rc(X + 58, y + 8, 84, 52, '#1f2937', 8) + ci(cx, cy, 19, '#475569') + `<path d="M${cx} ${cy}l${sube ? '0 -17' : '17 0'}" stroke="#f8fafc" stroke-width="6" stroke-linecap="round"/>` + rot(X + 76, y + 20, sube ? 'I' : '0', '#fff'); }
  if (a.k === 'seta') return ci(cx, cy, 27, '#fde047') + ci(cx, cy, on ? 16 : 22, '#dc2626');
  if (a.k === 'pulso') return boton(d === 'S1' ? '#dc2626' : '#16a34a', 18);
  if (a.k === 'piloto') return (on ? `<circle cx="${cx}" cy="${cy}" r="29" fill="${a.col}" opacity=".35"/>` : '') + ci(cx, cy, 24, '#cbd5e1') + ci(cx, cy, 17, on ? a.col : '#94a3b8') + (on ? '' : `<circle cx="${cx}" cy="${cy}" r="7" fill="${a.col}"/>`);
  if (a.k === 'selector') { const izq = !e || !def.sel || e.sel === def.sel.v[0]; return ci(cx, cy, 25, '#cbd5e1') + ci(cx, cy, 17, '#1f2937') + `<path d="M${cx} ${cy}l${izq ? '-12 -12' : '12 -12'}" stroke="#f8fafc" stroke-width="6" stroke-linecap="round"/>`; }
  const v = (def && def.v && def.v[d]) || a.v;
  return rc(X + 46, y + 8, 108, 52, '#d1d5db', 8) + ci(X + 66, cy, 8, on ? '#22c55e' : '#94a3b8') + rot(X + 114, cy + 4, e && v ? (v[on ? 1 : 0].length > 15 ? (on ? 'activo' : 'inactivo') : v[on ? 1 : 0]) : d);
}
function tablero(R, lista, paso, e, def) {
  const aparatos = [], bornes = {};
  lista.forEach(w => [w.a, w.b].forEach(t => { if (t.d === 'L' || t.d === 'N') return; if (!aparatos.includes(t.d)) aparatos.push(t.d); (bornes[t.d] = bornes[t.d] || new Set()).add(t.b); }));
  const pos = {}; let q = '', rotulos = '', toques = '';
  /* qué es cada pin: NA, NC, común, bobina o luz */
  const clase = {}, anota = (k, t) => { clase[k] = clase[k] && clase[k] !== t ? 'común' : t; };
  R.contactos.forEach(x => x.t.split('-').forEach(b => anota(x.d + '|' + b, x.nc ? 'NC' : 'NA')));
  R.cargas.forEach(x => x.t.forEach(b => anota(x.c + '|' + b, (APARATOS[x.c] || {}).k === 'piloto' ? 'luz' : 'bobina')));
  const chip = (x, y, t) => { const w = t.length * 5.4 + 6; return `<rect x="${x - w / 2}" y="${y - 8}" width="${w}" height="11" rx="3" fill="${t === 'NA' ? '#15803d' : t === 'NC' ? '#b91c1c' : '#475569'}" style="pointer-events:none"/><text x="${x}" y="${y + .5}" font-size="8" font-weight="700" text-anchor="middle" fill="#fff" style="pointer-events:none">${t}</text>`; };
  const halo = 'stroke="#f8fafc" stroke-width="4" paint-order="stroke" style="pointer-events:none"';
  const caja = (x, y, w, h, t, col) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${col}" stroke="#334155" stroke-width="1.6"/>` + tx(x + w / 2, y + h / 2 + 4, t, 'text-anchor="middle" font-weight="700"');
  q += caja(14, 8, 92, 30, 'Fase L', '#fecaca') + caja(244, 8, 92, 30, 'Neutro N', '#bfdbfe'); pos['L|L'] = [60, 38]; pos['N|N'] = [290, 38];
  let y = 62;
  for (let i = 0; i < aparatos.length; i += 2) {
    let alt = 0;
    aparatos.slice(i, i + 2).forEach((d, j) => {
      const X = 6 + j * 176, pares = [...bornes[d]].sort((a, b) => a.localeCompare(b, 'es', { numeric:true })), filas = Math.ceil(pares.length / 4), h = 72 + filas * 46;
      q += `<rect x="${X}" y="${y}" width="162" height="${h}" rx="8" fill="#e2e8f0" stroke="#334155" stroke-width="1.6"/><rect x="${X + 4}" y="${y + 66}" width="154" height="${h - 70}" rx="5" fill="#9ca3af"/>` + cara(d, X, y, e, def);
      rotulos += tx(X + 8, y + 20, d, 'font-weight="700" ' + halo);
      const a = APARATOS[d];
      const atributo = d === 'SA' ? e && `data-sel="${def.sel.v.find(v => v !== e.sel)}"` : e && a && ['pulso','seta','termico','guarda','estado'].includes(a.k) && `data-d="${d}"`;
      if (atributo) toques += `<g class="toque" ${atributo} role="button" tabindex="0" aria-label="Accionar ${d}"><rect x="${X + 46}" y="${y + 4}" width="108" height="60" rx="10"/></g>`;
      pares.forEach((b, m) => { const n = Math.min(4, pares.length - Math.floor(m / 4) * 4), bx = X + 81 + (m % 4 - (n - 1) / 2) * 38, by = y + 78 + Math.floor(m / 4) * 46; pos[d + '|' + b] = [bx, by]; q += `<circle cx="${bx}" cy="${by}" r="7" fill="#f8fafc" stroke="#334155" stroke-width="1.8"/><path d="M${bx - 3} ${by + 3}l6 -6" stroke="#475569" stroke-width="2"/>`; rotulos += tx(bx, by + 18, b, 'text-anchor="middle" font-weight="700" ' + halo) + chip(bx, by + 30, clase[d + '|' + b]); });
      alt = Math.max(alt, h);
    });
    y += alt + 26;
  }
  const cable = (w, actual) => {
    const [x1, y1] = pos[w.a.d + '|' + w.a.b], [x2, y2] = pos[w.b.d + '|' + w.b.b];
    const vivo = e && !w.neutro && e.vivo.has(w.n), col = w.neutro ? '#2563eb' : e && !vivo ? '#475569' : '#dc2626';
    const curva = Math.abs(y1 - y2) < 8 ? `M${x1} ${y1}C${x1} ${y1 - 34} ${x2} ${y2 - 34} ${x2} ${y2}` : `M${x1} ${y1}C${x1 + (x1 < 175 ? 40 : -40)} ${(y1 + y2) / 2} ${x2 + (x2 < 175 ? 40 : -40)} ${(y1 + y2) / 2} ${x2} ${y2}`;
    return `<path d="${curva}" fill="none" stroke="${col}" stroke-width="${actual || vivo ? 3.5 : 1.8}" opacity="${actual || vivo ? 1 : e ? .6 : .38}" style="pointer-events:none"/>` + (actual ? [[x1, y1], [x2, y2]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="10" fill="none" stroke="${col}" stroke-width="3"/>`).join('') : '');
  };
  const hasta = paso < 0 ? lista.length : paso;
  lista.slice(0, hasta).forEach(w => q += cable(w, false));
  if (paso >= 0 && paso < lista.length) q += cable(lista[paso], true);
  return lienzo(q + rotulos + toques, 350, y, e ? 'Tablero del mando' : 'Cableado del mando');
}

/* ---------- diagrama de fuerza ---------- */
function fuerza(tipo, op) {
  let q = '';
  const h = (x1, y1, x2, y2, col) => q += `<path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${col}" stroke-width="2.2"/>`;
  const via = (d, col) => q += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.2"/>`;
  const aparato = (xs, y, rot, arr, aba, sub) => {
    const x = xs[0] - 17, w = xs[xs.length - 1] - xs[0] + 34;
    q += `<rect x="${x}" y="${y}" width="${w}" height="44" rx="6" fill="#f8fafc" stroke="#334155" stroke-width="1.8"/>` + tx(x + w / 2, y + 27, rot, 'text-anchor="middle" font-weight="700"');
    xs.forEach((bx, i) => { q += `<circle cx="${bx}" cy="${y}" r="3" fill="#334155"/><circle cx="${bx}" cy="${y + 44}" r="3" fill="#334155"/>` + tx(bx + 4, y + 11, arr[i] || '') + tx(bx + 4, y + 41, aba[i] || ''); });
    if (sub) q += tx(x + w / 2, y + 57, sub, 'text-anchor="middle"');
  };
  const motor = (x, y, rot, t) => { q += `<circle cx="${x}" cy="${y}" r="30" fill="#fff" stroke="#334155" stroke-width="2.2"/>` + tx(x, y - 1, rot, 'text-anchor="middle" font-weight="700"') + tx(x, y + 14, t, 'text-anchor="middle"'); };
  const COL = ['#ca8a04', '#2563eb', '#dc2626'], N = '#94a3b8';
  const ent = (xs, rot, cols) => xs.forEach((x, i) => { q += tx(x, 13, rot[i], 'text-anchor="middle" font-weight="700"'); h(x, 18, x, 34, cols[i]); });
  const tierra = (x, y) => { via(`M${x + 30} ${y}h16v22`, '#16a34a'); via(`M${x + 36} ${y + 22}h20M${x + 40} ${y + 27}h12M${x + 44} ${y + 32}h4`, '#16a34a'); q += tx(x + 40, y - 6, 'PE'); };
  if (tipo === 'm1' || tipo === 'm2') {
    const col = [COL[0], N], grupo = (X, k, f, m, y0) => {
      const xs = [X, X + 46, X + 92];
      col.forEach((cc, i) => h(xs[i], y0, xs[i], y0 + 20, cc));
      aparato([X, X + 46], y0 + 20, k, ['1','3'], ['2','4']);
      if (f) {
        h(X, y0 + 64, X, y0 + 92, col[0]); h(X + 46, y0 + 64, X + 46, y0 + 92, col[1]);
        aparato(xs, y0 + 92, f, ['1','3','5'], ['2','4','6']);
        via(`M${X + 46} ${y0 + 136}v10h23V${y0 + 82}h23v10`, col[1]);
        h(X, y0 + 136, X, y0 + 176, col[0]); via(`M${X + 92} ${y0 + 136}v20H${X + 46}v20`, col[1]);
      } else { h(X, y0 + 64, X, y0 + 176, col[0]); h(X + 46, y0 + 64, X + 46, y0 + 176, col[1]); }
      motor(X + 23, y0 + 200, m, '1~'); tierra(X + 23, y0 + 200);
      q += tx(X - 4, y0 + 172, 'U1', 'text-anchor="end"') + tx(X + 50, y0 + 172, 'U2');
    };
    const X = tipo === 'm2' ? 40 : 70;
    ent([X, X + 46], ['L','N'], col);
    aparato([X], 34, 'Q1', ['1'], ['2'], null); h(X + 46, 34, X + 46, 78, N); if (op.guarda) q += tx(X + 22, 60, 'guardamotor');
    grupo(X, 'K1', op.f ? 'F1' : null, 'M1', 78);
    if (tipo === 'm2') { via(`M${X} 88H${X + 160}V98`, col[0]); via(`M${X + 46} 93H${X + 206}V98`, col[1]); grupo(X + 160, 'K2', op.f ? 'F2' : null, 'M2', 78); }
    return lienzo(q, tipo === 'm2' ? 340 : 240, 330, 'Diagrama de fuerza');
  }
  const L = ['L1','L2','L3'], U = ['U1','V1','W1'];
  const tres = x => [x, x + 40, x + 80];
  if (tipo === 't1' || tipo === 't2') {
    const xs = tres(tipo === 't2' ? 30 : 60); ent(xs, L, COL);
    aparato(xs, 34, 'Q1', ['1','3','5'], ['2','4','6']);
    const rama = (x, k, f, m) => { const b = tres(x); b.forEach((bx, i) => h(bx, 100, bx, 118, COL[i])); aparato(b, 118, k, ['1','3','5'], ['2','4','6']); b.forEach((bx, i) => h(bx, 162, bx, 186, COL[i])); aparato(b, 186, f, ['1','3','5'], ['2','4','6']); b.forEach((bx, i) => via(`M${bx} 230V264L${b[1] + (i - 1) * 20} 274`, COL[i])); b.forEach((bx, i) => q += tx(bx - 3, 262, U[i], 'text-anchor="end"')); motor(b[1], 296, m, '3~'); tierra(b[1], 296); };
    xs.forEach((x, i) => h(x, 78, x, 100, COL[i]));
    rama(xs[0], 'K1', 'F1', 'M1');
    if (tipo === 't2') { const d = tres(xs[0] + 180); xs.forEach((x, i) => via(`M${x} ${84 + i * 5}H${d[i]}V100`, COL[i])); rama(d[0], 'K2', 'F2', 'M2'); }
    if (op.fr) { xs.forEach((x, i) => via(`M${x} ${84 + i * 5}H${200 + i * 30}V118`, COL[i])); aparato([200, 230, 260], 118, 'FR', L, []); q += tx(230, 178, 'vigila las fases', 'text-anchor="middle"'); }
    return lienzo(q, tipo === 't2' ? 340 : op.fr ? 300 : 240, 345, 'Diagrama de fuerza');
  }
  if (tipo === 'inv') {
    const a = tres(30), b = tres(200); ent(a, L, COL); aparato(a, 34, 'Q1', ['1','3','5'], ['2','4','6']);
    a.forEach((x, i) => { h(x, 78, x, 122, COL[i]); via(`M${x} ${86 + i * 6}H${b[i]}V122`, COL[i]); });
    aparato(a, 122, 'K1', ['1','3','5'], ['2','4','6']); aparato(b, 122, 'K2', ['1','3','5'], ['2','4','6']);
    a.forEach((x, i) => h(x, 166, x, 222, COL[i]));
    b.forEach((x, i) => via(`M${x} 166V${180 + i * 10}H${a[2 - i]}`, COL[i]));
    aparato(a, 222, 'F1', ['1','3','5'], ['2','4','6']); a.forEach((x, i) => { via(`M${x} 266V296L${a[1] + (i - 1) * 20} 306`, COL[i]); q += tx(x - 3, 288, U[i], 'text-anchor="end"'); });
    motor(a[1], 328, 'M1', '3~'); tierra(a[1], 328); q += tx(200, 232, 'K2 cruza L1 y L3');
    return lienzo(q, 320, 380, 'Diagrama de fuerza');
  }
  /* estrella-triángulo: el motor con sus seis puntas */
  const a = tres(36), d = tres(176), punto = (x, y, col) => q += `<circle cx="${x}" cy="${y}" r="3.6" fill="${col}"/>`;
  ent(a, L, COL); aparato(a, 34, 'Q1', ['1','3','5'], ['2','4','6']); a.forEach((x, i) => h(x, 78, x, 122, COL[i]));
  a.forEach((x, i) => { punto(x, 90 + i * 9, COL[i]); via(`M${x} ${90 + i * 9}H${d[i]}V122`, COL[i]); });
  aparato(a, 122, 'K1', ['1','3','5'], ['2','4','6']); aparato(d, 122, 'K3', ['1','3','5'], ['2','4','6']);
  a.forEach((x, i) => h(x, 166, x, 186, COL[i])); aparato(a, 186, 'F1', ['1','3','5'], ['2','4','6']); a.forEach((x, i) => h(x, 230, x, 262, COL[i]));
  q += `<rect x="14" y="262" width="124" height="76" rx="14" fill="#fff" stroke="#334155" stroke-width="2.2"/>` + tx(77, 304, 'Motor M1', 'text-anchor="middle" font-weight="700"');
  a.forEach((x, i) => { punto(x, 262, '#334155'); punto(x, 338, '#334155'); q += tx(x, 278, U[i], 'text-anchor="middle"') + tx(x, 330, ['W2','U2','V2'][i], 'text-anchor="middle"'); });
  via('M138 300h12v22', '#16a34a'); via('M142 322h16M145 327h10M148 332h4', '#16a34a'); q += tx(154, 296, 'PE');
  d.forEach((x, i) => { const y = 356 + i * 11; h(x, 166, x, 402, COL[i]); punto(x, y, COL[i]); via(`M${x} ${y}H${a[i]}V338`, COL[i]); });
  aparato(d, 402, 'K2', ['1','3','5'], ['2','4','6']); via(`M${d[0]} 446v14H${d[2]}v-14M${d[1]} 446v14`, '#334155'); q += tx(d[1], 476, 'punto estrella', 'text-anchor="middle"');
  q += tx(268, 148, 'triángulo') + tx(268, 428, 'estrella') + tx(a[0] - 17, 112, '');
  return lienzo(q, 340, 484, 'Diagrama de fuerza');
}

/* ---------- catálogo de arranques ---------- */
const A = [];
const arranque = def => { def.red = red(def.mando); A.push(def); };
window.ARRANQUES = A;
window.Arr = { APARATOS, na, nc, o, c, arranque, red, resolver, nuevo, cables, mando, tablero, fuerza };

/* ---------- vistas dentro del módulo ---------- */
function simulador(zona, def) {
  let s = nuevo(def), reloj = null, nota = '';
  const R = def.red, usados = [...new Set(R.contactos.map(x => x.d))];
  const boton = (d, t, color, on) => `<button type="button" class="btn pulsa${on ? ' activo' : ''}" data-d="${d}" style="--c:${color || '#64748b'}">${t}</button>`;
  zona.innerHTML = `<div class="sim"><div class="sim-botones"></div><div class="mesa-estado"><span class="motores"></span><p class="sim-estado" role="status"></p></div><div class="vistas" role="group" aria-label="Cómo verlo"><button type="button" data-vista="plano">Plano</button><button type="button" data-vista="tablero">Tablero</button></div><div class="d"></div><p class="nota"></p></div>`;
  let vista = 'plano'; try { vista = localStorage.getItem('nexo-vista') === 'tablero' ? 'tablero' : 'plano'; } catch (e) {}
  const lista = cables(R);
  window.Mesa(zona.firstElementChild);
  const rueda = (n, gira) => `<svg viewBox="0 0 48 48" width="52" height="52" role="img" aria-label="Motor ${n}: ${gira ? 'girando' : 'detenido'}"><circle cx="24" cy="24" r="22" fill="${gira ? '#dcfce7' : '#fff'}" stroke="#334155" stroke-width="2"/><g class="${gira ? (gira > 0 ? 'gira' : 'gira rev') : ''}" style="transform-origin:24px 24px"><path d="M24 7a17 17 0 0 1 15 9M24 41a17 17 0 0 1-15-9" fill="none" stroke="#16a34a" stroke-width="4"/></g><text x="24" y="29" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">${n}</text></svg>`;
  const motores = k => { const t = def.fuerza[0]; if (t === 't2' || t === 'm2') return rueda('M1', k.K1 ? 1 : 0) + rueda('M2', k.K2 ? 1 : 0); if (t === 'inv') return rueda('M1', k.K1 ? 1 : k.K2 ? -1 : 0); if (t === 'yd') return rueda('M1', k.K1 && (k.K2 || k.K3) ? 1 : 0); return rueda('M1', k.K1 ? 1 : 0); };
  const pinta = () => {
    let b = '';
    usados.forEach(d => {
      const a = APARATOS[d];
      if (d === 'SA') b += def.sel.v.map(v => `<button type="button" class="btn pulsa${s.sel === v ? ' activo' : ''}" data-sel="${v}" style="--c:#334155">${def.sel.n[v]}</button>`).join('');
      else if (a.k === 'pulso') b += boton(d, a.b, d === 'S1' ? '#dc2626' : '#16a34a');
      else if (a.k === 'seta') b += boton(d, s.est[d] ? 'Soltar emergencia' : 'Emergencia', '#dc2626', s.est[d]);
      else if (a.k === 'termico') b += boton(d, s.est[d] ? 'Rearmar ' + d : 'Falla ' + d, '#d97706', s.est[d]);
      else if (a.k === 'guarda') b += boton(d, s.est[d] ? 'Disparar guardamotor' : 'Rearmar guardamotor');
      else if (a.k === 'estado') { const v = (def.v && def.v[d]) || a.v; b += boton(d, v[s.est[d] ? 1 : 0], '#2563eb', s.est[d]); }
    });
    zona.querySelector('.sim-botones').innerHTML = b + boton('reinicio', 'Reiniciar');
    zona.querySelector('.motores').innerHTML = motores(s.k);
    zona.querySelector('.sim-estado').textContent = def.estado(s.k, s) + (s.k.KT && !s.listo ? ' · el temporizador está contando…' : '') + (nota ? ' · ' + nota : '');
    const x = zona.querySelector('.d .lienzo'), izq = x ? x.scrollLeft : 0;
    zona.querySelector('.d').innerHTML = vista === 'plano' ? mando(R, s) : tablero(R, lista, -1, s, def); zona.querySelector('.d .lienzo').scrollLeft = izq;
    zona.querySelectorAll('[data-vista]').forEach(x => x.setAttribute('aria-pressed', x.dataset.vista === vista));
    zona.querySelector('.nota').textContent = vista === 'plano' ? 'Toca los botones o los símbolos con borde azul.' : 'Es el mismo mando del plano, con los aparatos de verdad. NA: pin de contacto abierto. NC: pin de contacto cerrado. Cable rojo grueso: tiene fase. Gris: sin fase. Azul: neutro.';
  };
  const paso = () => {
    resolver(R, s);
    if (!s.k.KT && reloj) { clearTimeout(reloj); reloj = null; }
    if (s.k.KT && !s.listo && !reloj) reloj = setTimeout(() => { reloj = null; if (!zona.isConnected) return; s.listo = true; paso(); pinta(); }, 3000);
  };
  zona.onclick = e => {
    const b = e.target.closest('button,.toque'); if (!b) return;
    if (b.dataset.vista) { vista = b.dataset.vista; try { localStorage.setItem('nexo-vista', vista); } catch (x) {} pinta(); return; }
    const d = b.dataset.d; nota = '';
    if (b.dataset.sel) s.sel = b.dataset.sel;
    else if (d === 'reinicio') { clearTimeout(reloj); reloj = null; s = nuevo(def); }
    else if (APARATOS[d].k === 'pulso') { s.est[d] = true; paso(); s.est[d] = false; }
    else { s.est[d] = !s.est[d]; }
    paso(); pinta();
  };
  zona.onkeydown = e => { const g = e.target.closest('.toque'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); zona.onclick(e); } };
  paso(); pinta();
}
function cableado(zona, def) {
  const lista = cables(def.red); let i = 0;
  zona.innerHTML = `<div class="sim"><div class="sim-botones"><button type="button" class="btn sec" data-p="-1">← Anterior</button><button type="button" class="btn" data-p="1"></button></div><p class="sim-estado" role="status"></p><div class="d"></div></div>
  <details><summary>Ver la lista completa de cables</summary><ol>${lista.map(x => `<li>De ${nombreBorne(x.a)} a ${nombreBorne(x.b)}</li>`).join('')}</ol></details>`;
  window.Mesa(zona.firstElementChild);
  const pinta = () => {
    const w = lista[i];
    zona.querySelector('[data-p="1"]').textContent = i >= lista.length ? 'Volver a empezar' : 'Siguiente cable →';
    zona.querySelector('.sim-estado').textContent = w ? `Cable ${i + 1} de ${lista.length}: de ${nombreBorne(w.a)} a ${nombreBorne(w.b)}.` : `Listo: ${lista.length} cables puestos. Antes de energizar, repásalos uno por uno.`;
    zona.querySelector('.d').innerHTML = tablero(def.red, lista, i);
  };
  zona.onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; const d = +b.dataset.p; i = i >= lista.length && d > 0 ? 0 : Math.max(0, Math.min(lista.length, i + d)); pinta(); };
  pinta();
}
/* el simulador se abre al aprobar la prueba de su propio módulo */
function abrirSim(d, def) {
  if (window.Falta && window.Falta(def.id)) d.innerHTML = '<p class="bloqueado">🔒 El simulador (Plano y Tablero) se desbloquea al aprobar la prueba de este módulo. Lee las explicaciones y presenta la prueba, abajo.</p>';
  else if (!d.querySelector('.sim')) simulador(d, def);
}
const botonesAntes = window.BotonesLab;
window.BotonesLab = (id, zona) => {
  if (botonesAntes) botonesAntes(id, zona);
  const def = A.find(x => x.id === id);
  if (def) document.querySelectorAll(`[data-arr="${id}"][data-ver="sim"]`).forEach(d => abrirSim(d, def));
};
const antesDe = window.DespuesModulo;
window.DespuesModulo = zona => {
  if (antesDe) antesDe(zona);
  zona.querySelectorAll('[data-arr]').forEach(d => {
    const def = A.find(x => x.id === d.dataset.arr); if (!def) return;
    if (d.dataset.ver === 'sim') abrirSim(d, def);
    else if (d.dataset.ver === 'cable') cableado(d, def);
    else d.innerHTML = fuerza(def.fuerza[0], def.fuerza[1] || {});
  });
};
})();
