/* Comandos eléctricos: circuitos, lógica, dibujos y simulador (partió del simulador propio de Amperia). */
window.Motor = (() => {
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const RET = 3000; /* ms de los temporizadores en el simulador */

const TIPOS = {
  directo:'Arranque directo (marcha y paro)', dos:'Marcha y paro desde dos sitios', inversion:'Inversión de giro',
  estrella:'Estrella–triángulo', bomba:'Motobomba con flotador', secuencia:'Dos motores en secuencia',
  falla:'Directo con relé de falla de fase', mono:'Monofásico con inversión de giro'
};

/* ---------- circuito de mando ----------
   contacto {r:referencia, nc, t:rótulo, n:bornes, b:botón}; paralelo {p:[[serie],[serie]]} */
const no = (r, n, t, b) => ({ r, n, t:t || r, b }), nc = (r, n, t, b) => ({ r, n, t:t || r, nc:1, b });
function circuito(tipo) {
  const F1 = nc('F1','95-96'), S0 = nc('S0','11-12','S0 paro',1), S1 = no('S1','13-14','S1 marcha',1);
  const H2 = { pre:1, x:[no('F1','97-98')], c:'H2', t:'H2 falla', piloto:'#dc2626' };
  const H1 = { x:[no('K1','23-24')], c:'H1', t:'H1 marcha', piloto:'#16a34a' };
  const sello = { p:[[S1],[no('K1','13-14')]] };
  const gemelos = (a, b) => [
    { x:[{ p:[[no('S1','13-14',a,1)],[no('K1','13-14')]] }, nc('K2','21-22')], c:'K1', t:'K1 ' + b[0] },
    { x:[{ p:[[no('S2','13-14',b[2],1)],[no('K2','13-14')]] }, nc('K1','21-22')], c:'K2', t:'K2 ' + b[1] },
    { x:[no('K1','43-44')], c:'H1', t:'H1 ' + b[0], piloto:'#16a34a' }, { x:[no('K2','43-44')], c:'H3', t:'H3 ' + b[1], piloto:'#2563eb' }, H2];
  if (tipo === 'inversion' || tipo === 'mono') return { com:[F1,S0], rungs:gemelos('S1 adelante', ['adelante','atrás','S2 atrás']) };
  if (tipo === 'estrella') return { com:[F1,S0], rungs:[
    { x:[sello], c:'K1', t:'K1 línea' },
    { x:[no('K1','23-24')], c:'KT', t:'KT tiempo' },
    { x:[no('K1','23-24'), nc('KT','15-16'), nc('K3','21-22')], c:'K2', t:'K2 estrella' },
    { x:[no('K1','23-24'), no('KT','15-18'), nc('K2','21-22')], c:'K3', t:'K3 triángulo' }, H2] };
  if (tipo === 'bomba') return { com:[F1], rungs:[
    { x:[{ p:[[no('SA','3-4','Auto'), no('FLOT','nivel','Flotador')], [no('SM','1-2','Manual'), S0, sello]] }], c:'K1', t:'K1 bomba' }, H1, H2] };
  if (tipo === 'dos') return { com:[F1, S0, nc('S0B','11-12','S0 paro 2',1)], rungs:[
    { x:[{ p:[[S1],[no('S1B','13-14','S1 marcha 2',1)],[no('K1','13-14')]] }], c:'K1', t:'K1' }, H1, H2] };
  if (tipo === 'secuencia') return { com:[F1, nc('F2','95-96'), S0], rungs:[
    { x:[sello], c:'K1', t:'K1 motor 1' }, { x:[no('K1','23-24')], c:'KT', t:'KT tiempo' },
    { x:[no('KT','15-18')], c:'K2', t:'K2 motor 2' },
    { x:[no('K1','43-44')], c:'H1', t:'H1 M1', piloto:'#16a34a' }, { x:[no('K2','43-44')], c:'H3', t:'H3 M2', piloto:'#2563eb' }] };
  if (tipo === 'falla') return { com:[F1, no('RF','15-18','RF fases'), S0], rungs:[{ x:[sello], c:'K1', t:'K1' }, H1, H2] };
  return { com:[F1,S0], rungs:[{ x:[sello], c:'K1', t:'K1' }, H1, H2] };
}

/* ---------- lógica ---------- */
const nuevoEstado = () => ({ q:true, qc:true, pb:{}, trip:false, k:{}, kt:false, flot:false, sel:'A', fase:true, roto:{}, lec:{} });
const activo = (s, r) => r === 'F1' ? s.trip : r === 'F2' ? false : r === 'KT' ? s.kt : r === 'RF' ? s.fase : r === 'FLOT' ? s.flot
  : r === 'SA' ? s.sel === 'A' : r === 'SM' ? s.sel === 'M' : r[0] === 'S' ? !!s.pb[r] : !!s.k[r];
const cierra = (s, c) => !s.roto[c.r + '|' + c.n] && (c.nc ? !activo(s, c.r) : activo(s, c.r));
const conduce = (s, serie) => serie.every(c => c.p ? c.p.some(b => conduce(s, b)) : cierra(s, c));
/* los relés se evalúan hasta que nada cambie: así funcionan sellos y enclavamientos */
function resolver(tipo, s) {
  const C = circuito(tipo);
  for (let i = 0; i < 8; i++) {
    let cambio = false; const comun = s.qc && conduce(s, C.com);
    for (const r of C.rungs) {
      const v = (r.pre ? s.qc : comun) && conduce(s, r.x) && !s.roto['bob|' + r.c];
      if (!!s.k[r.c] !== v) { s.k[r.c] = v; cambio = true; }
    }
    if (!cambio) break;
  }
  if (!s.k.KT) s.kt = false;
  return s;
}
function motor(tipo, s) {
  const k = s.k, g = (gira, t) => ({ gira, t });
  if (!s.q) return g(0, 'Motor detenido (Q1 de fuerza abajo)');
  const marcha = k.K1 || k.K2;
  if (!s.fase && marcha) return g(0, '⚠ Falta una fase: el motor zumba y se calienta');
  if (tipo === 'estrella') return k.K1 && k.K3 ? g(1,'En marcha en TRIÁNGULO') : k.K1 && k.K2 ? g(1,'Arrancando en ESTRELLA') : g(0, k.K1 ? 'Alimentado sin unir las puntas: no gira' : 'Motor detenido');
  if (tipo === 'secuencia') return g(k.K1 ? 1 : 0, 'Motor 1: ' + (k.K1 ? 'en marcha' : 'detenido') + ' · Motor 2: ' + (k.K2 ? 'en marcha' : 'detenido'));
  if ((tipo === 'inversion' || tipo === 'mono') && k.K2) return g(-1, 'Girando ATRÁS ⟲');
  if (k.K1) return g(1, tipo === 'inversion' || tipo === 'mono' ? 'Girando ADELANTE ⟳' : 'Motor en marcha');
  return g(0, 'Motor detenido');
}

/* ---------- dibujo ---------- */
const ON = '#dc2626', OFF = '#94a3b8', CW = 108, EH = 58;
const col = on => on ? ON : OFF;
const L = (x1,y1,x2,y2,on) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${col(on)}" stroke-width="${on?3:2}" fill="none"/>`;
const T = (x,y,t,o) => `<text x="${x}" y="${y}" font-size="${o&&o.s||11}" text-anchor="${o&&o.a||'start'}" fill="${o&&o.c||'#0f172a'}"${o&&o.b?' font-weight="700"':''}>${esc(t)}</text>`;
function contacto(x, y, c, s, on) {
  const cer = cierra(s, c) || (!!s.roto[c.r + '|' + c.n] && (c.nc ? !activo(s, c.r) : activo(s, c.r))); /* el dibujo no delata la falla */
  const sal = on && cierra(s, c), k = c.r + '|' + c.n;
  s.lec[k] = { t:c.t + ' (' + c.n + ')', antes:on, despues:sal };
  let o = L(x,y,x,y+18,on) + L(x,y+40,x,y+EH,sal);
  o += cer ? L(x,y+18,x,y+40,sal) : `<path d="M${x} ${y+40}L${x-13} ${y+20}" stroke="#334155" stroke-width="2.4" fill="none"/>`;
  o += `<circle cx="${x}" cy="${y+18}" r="2.6" fill="#334155"/><circle cx="${x}" cy="${y+40}" r="2.6" fill="#334155"/>`;
  if (c.nc) o += `<path d="M${x-7} ${y+18}h12" stroke="#334155" stroke-width="2"/>`;
  if (c.b) o += `<path d="M${x-26} ${y+29}h${cer?22:14}M${x-26} ${y+22}v14" stroke="#334155" stroke-width="1.6" fill="none"/>`;
  o += T(x+9,y+27,c.t,{b:1}) + T(x+9,y+40,c.n,{s:9,c:'#64748b'});
  return `<g data-m="${k}">${o}<rect class="toca" x="${x-30}" y="${y+6}" width="92" height="46" fill="transparent"/></g>`;
}
const ancho = serie => Math.max(1, ...serie.map(c => c.p ? c.p.reduce((a,b) => a + ancho(b), 0) : 1));
const alto = serie => serie.reduce((a,c) => a + (c.p ? Math.max(...c.p.map(alto)) + 20 : EH), 0);
function serie(x, y, lista, s, on) {
  let o = '';
  for (const c of lista) {
    if (!c.p) { o += contacto(x,y,c,s,on); y += EH; on = on && cierra(s,c); continue; }
    const h = Math.max(...c.p.map(alto)), y0 = y+8, y1 = y0+h; let bx = x, alguna = false, ult = x; const xs = [];
    o += L(x,y,x,y0,on);
    for (const b of c.p) { const R = serie(bx,y0,b,s,on); o += R.svg + L(bx,R.y,bx,y1,R.on); alguna = alguna || R.on; xs.push({x:bx,on:R.on}); ult = bx; bx += ancho(b)*CW; }
    o += L(x,y0,ult,y0,on); for (let i = xs.length-1; i > 0; i--) o += L(xs[i-1].x,y1,xs[i].x,y1,xs.slice(i).some(q => q.on));
    on = alguna; o += L(x,y1,x,y1+12,on); y = y1+12;
  }
  return { svg:o, y, on };
}
function bobina(x, y, r, s, llega) {
  const on = !!s.k[r.c];
  s.lec['bob|' + r.c] = { t:r.t, antes:llega, bobina:true, on };
  const cuerpo = r.piloto
    ? `<circle cx="${x}" cy="${y+18}" r="15" fill="${on?r.piloto:'#fff'}" stroke="#334155" stroke-width="2"/><path d="M${x-10} ${y+8}l20 20M${x+10} ${y+8}l-20 20" stroke="${on?'#fff':'#334155'}" stroke-width="1.6"/>`
    : `<rect x="${x-20}" y="${y+4}" width="40" height="28" rx="3" fill="${on?'#fee2e2':'#fff'}" stroke="${on?ON:'#334155'}" stroke-width="2.4"/>` + T(x,y+22,r.c,{a:'middle',b:1});
  return `<g data-m="bob|${r.c}">${cuerpo}${T(x,y+66,r.t,{a:'middle',b:1})}<rect class="toca" x="${x-30}" y="${y}" width="60" height="72" fill="transparent"/></g>`;
}
function svgMando(tipo, s) {
  const C = circuito(tipo), alim = s.qc, x0 = 56, yL = 40; s.lec = {};
  let o = T(8,yL-14,'Fase de control (después de su breaker)',{b:1});
  const com = serie(x0,yL+10,C.com,s,alim), yB = com.y+14;
  o += L(x0,yL,x0,yL+10,alim) + com.svg + L(x0,com.y,x0,yB,com.on);
  let x = x0; const cols = [];
  for (const r of C.rungs) { cols.push({r,x}); x += ancho(r.x)*CW + (r === C.rungs[0] ? 14 : 0); }
  const h = Math.max(...C.rungs.map(r => alto(r.x))), yC = yB+h+22, yN = yC+92, W = Math.max(x+20, 230);
  const normales = cols.filter(c => !c.r.pre), pre = cols.filter(c => c.r.pre);
  if (normales.length > 1) o += L(x0,yB,normales[normales.length-1].x,yB,com.on);
  if (pre.length) o += L(x0,yL,pre[pre.length-1].x,yL,alim);
  for (const c of cols) {
    const y = c.r.pre ? yL : yB, R = serie(c.x,y+8,c.r.x,s,c.r.pre ? alim : com.on), on = !!s.k[c.r.c];
    o += L(c.x,y,c.x,y+8,c.r.pre ? alim : com.on) + R.svg + L(c.x,R.y,c.x,yC+4,R.on) + bobina(c.x,yC,c.r,s,R.on) + L(c.x,yC+(c.r.piloto?33:32),c.x,yC+44,on) + L(c.x,yC+74,c.x,yN,false);
  }
  o += L(x0,yN,cols[cols.length-1].x,yN,false) + T(8,yN+16,'Neutro o retorno',{b:1});
  return { w:W, h:yN+28, svg:o };
}
const polos = (xs, y, cerrado, on, rot, der) => {
  let q = '';
  xs.forEach(x => { q += L(x,y,x,y+10,on) + (cerrado ? L(x,y+10,x,y+34,on) : `<path d="M${x} ${y+34}L${x-11} ${y+12}" stroke="#334155" stroke-width="2.4" fill="none"/>`) + L(x,y+34,x,y+44,on&&cerrado) + `<circle cx="${x}" cy="${y+10}" r="2.4" fill="#334155"/><circle cx="${x}" cy="${y+34}" r="2.4" fill="#334155"/>`; });
  return q + `<path d="M${xs[0]-6} ${y+22}H${xs[xs.length-1]-6}" stroke="#334155" stroke-dasharray="3 3"/>` + T(der != null ? der : xs[xs.length-1]+10,y+26,rot,{b:1});
};
const termico = (y, on, xs, rot) => `<rect x="${xs[0]-16}" y="${y}" width="${xs[xs.length-1]-xs[0]+32}" height="30" fill="#fff" stroke="#334155" stroke-width="2"/>` + xs.map(x => `<path d="M${x} ${y}v8h9v14h-9v8" stroke="${col(on)}" stroke-width="2" fill="none"/>`).join('') + T(xs[xs.length-1]+20,y+20,rot||'F1',{b:1});
const rueda = (cx, cy, gira, rot, tipo) => `<circle cx="${cx}" cy="${cy}" r="38" fill="${gira?'#dcfce7':'#fff'}" stroke="#334155" stroke-width="2.4"/><g class="${gira?(gira>0?'gira':'gira rev'):''}" style="transform-origin:${cx}px ${cy}px"><path d="M${cx} ${cy-30}a30 30 0 0 1 26 15" stroke="#16a34a" stroke-width="3" fill="none"/><path d="M${cx} ${cy+30}a30 30 0 0 1-26-15" stroke="#16a34a" stroke-width="3" fill="none"/></g>` + T(cx,cy+2,rot,{a:'middle',b:1,s:18}) + T(cx,cy+18,tipo,{a:'middle'});

function svgFuerza(tipo, s) {
  const p = s.q, k = s.k, M = motor(tipo, s);
  if (tipo === 'mono') {
    let o = T(10,18,'L',{b:1}) + T(10,44,'N',{b:1}) + L(26,14,300,14,p) + L(26,40,300,40,false);
    const caja = (x, on, n, filas) => `<rect x="${x}" y="58" width="132" height="92" rx="8" fill="${on?'#fee2e2':'#fff'}" stroke="${on?ON:'#334155'}" stroke-width="2.4"/>` + T(x+66,78,n,{a:'middle',b:1}) + filas.map((f,i) => T(x+66,100+i*18,f,{a:'middle'})).join('');
    o += L(80,14,80,58,p) + L(230,14,230,58,p) + caja(14,k.K1,'K1 adelante',['L → U1 y Z1','N → U2 y Z2']) + caja(164,k.K2,'K2 atrás',['L → U1 y Z2','N → U2 y Z1']);
    o += L(80,150,80,178,p&&k.K1) + L(230,150,230,178,p&&k.K2) + L(80,178,230,178,p&&(k.K1||k.K2)) + L(155,178,155,200,p&&(k.K1||k.K2)) + rueda(155,238,M.gira,'M','1~');
    o += T(155,296,'U1-U2: devanado principal',{a:'middle'}) + T(155,312,'Z1-Z2: devanado auxiliar (arranque)',{a:'middle'});
    return { w:310, h:322, svg:o };
  }
  const X = [50,90,130]; let o = '';
  X.forEach((x,i) => { const hay = i !== 1 || s.fase; o += T(x,16,['L1','L2','L3'][i],{a:'middle',b:1}) + L(x,22,x,40,hay); });
  o += polos(X,40,s.q,p,'Q1');
  if (tipo === 'inversion') {
    const X2 = [200,240,280], y = 96;
    [0,1,2].forEach(i => { const yb = 86+i*4; o += L(X[i],84,X[i],y,p) + L(X[i],yb,X2[i],yb,p) + L(X2[i],yb,X2[i],y,p); });
    o += polos(X,y,!!k.K1,p,'K1') + polos(X2,y,!!k.K2,p,'K2');
    const v = p && (k.K1 || k.K2);
    [0,1,2].forEach(i => { const j = 2-i, ym = 150+i*9; o += L(X[i],140,X[i],190,v) + L(X2[i],140,X2[i],ym,p&&k.K2) + L(X2[i],ym,X[j],ym,p&&k.K2); });
    o += termico(190,v,X); X.forEach(x => o += L(x,220,x,248,v)); o += L(50,248,130,248,v) + rueda(90,286,M.gira,'M','3~') + T(198,178,'K2 cruza L1 y L3',{s:10,c:'#475569'});
    return { w:340, h:340, svg:o };
  }
  if (tipo === 'secuencia') {
    const X2 = [210,250,290];
    [0,1,2].forEach(i => { const yb = 86+i*4; o += L(X[i],84,X[i],98,p) + L(X[i],yb,X2[i],yb,p) + L(X2[i],yb,X2[i],98,p); });
    o += polos(X,98,!!k.K1,p,'K1') + polos(X2,98,!!k.K2,p,'K2');
    [[X,k.K1,'F1','M1'],[X2,k.K2,'F2','M2']].forEach(([xs,on,f,m]) => { const v = p && on; xs.forEach(x => o += L(x,142,x,160,v)); o += termico(160,v,xs,f); xs.forEach(x => o += L(x,190,x,214,v)); o += L(xs[0],214,xs[2],214,v) + rueda(xs[1],252,v?1:0,m,'3~'); });
    return { w:340, h:300, svg:o };
  }
  const v = p && !!k.K1;
  X.forEach(x => o += L(x,84,x,96,p)); o += polos(X,96,!!k.K1,p,'K1'); X.forEach(x => o += L(x,140,x,160,v)); o += termico(160,v,X);
  if (tipo === 'estrella') {
    X.forEach((x,i) => o += L(x,190,x,224,v) + T(x-4,220,['U1','V1','W1'][i],{a:'end',s:10}));
    o += `<rect x="30" y="224" width="120" height="52" rx="8" fill="${M.gira?'#dcfce7':'#fff'}" stroke="#334155" stroke-width="2.4"/>` + T(90,255,'M 3~ (6 puntas)',{a:'middle',b:1});
    const XD = [200,240,280], u = v && (k.K3 || k.K2);
    X.forEach((x,i) => o += L(x,276,x,330,u) + T(x-4,290,['U2','V2','W2'][i],{a:'end',s:10}));
    XD.forEach((x,i) => { const yt = 146+i*5; o += L(X[i],yt,x,yt,v) + L(x,yt,x,330,v); });
    o += polos(XD,330,!!k.K3,v,'K3 Δ') + polos(X,330,!!k.K2,u,'K2 Y');
    XD.forEach((x,i) => { const j = [2,0,1][i], yy = 384+i*8; o += L(x,374,x,yy,v&&k.K3) + L(x,yy,X[j],yy,v&&k.K3) + L(X[j],yy,X[j],322-i*6,v&&k.K3); });
    X.forEach(x => o += L(x,374,x,412,v&&k.K2)); o += L(50,412,130,412,v&&k.K2) + T(90,426,'punto estrella',{a:'middle',s:10});
    return { w:330, h:436, svg:o };
  }
  X.forEach(x => o += L(x,190,x,226,v)); o += L(50,226,130,226,v) + rueda(90,264,M.gira,'M','3~');
  if (tipo === 'falla') o += `<rect x="190" y="50" width="96" height="44" rx="6" fill="${s.fase?'#dcfce7':'#fee2e2'}" stroke="#334155" stroke-width="2"/>` + T(238,70,'RF',{a:'middle',b:1}) + T(238,86,s.fase?'3 fases bien':'falta fase',{a:'middle',s:10}) + `<path d="M130 30H238V50" stroke="#94a3b8" stroke-dasharray="4 3" fill="none"/>`;
  return { w:tipo === 'falla' ? 300 : 230, h:310, svg:o };
}
const svg = (g, etiqueta) => `<div class="lienzo"><svg viewBox="0 0 ${g.w} ${g.h}" style="width:100%;max-width:${Math.round(g.w*1.2)}px;min-width:${Math.round(g.w*.8)}px;height:auto" font-family="system-ui, sans-serif" role="img" aria-label="${esc(etiqueta)}">${g.svg}</svg></div>`;

/* ---------- simulador reutilizable ---------- */
/* montar(zona, tipo, {alCambiar(estado, motor), medir:bool, falla:fn}) */
function montar(zona, tipo, op = {}) {
  let s, timers = [], registro = [], medir = false, sostener = false;
  const vivo = () => zona.isConnected;
  const anota = (t, c) => { registro.unshift({ t, c:c || '' }); registro.length = Math.min(registro.length, 5); };
  const marcha = tipo === 'inversion' || tipo === 'mono' ? 'S1 adelante' : 'S1 marcha';
  const fijo = op.sostener || 'S1', nombreFijo = fijo === 'S2' ? 'S2 atrás' : marcha;
  const bot = (r, t, c) => `<button type="button" class="btn pulsa" data-pb="${r}" style="--c:${c}">${t}</button>`;
  const alt = (id, t) => `<button type="button" class="btn sec" data-a="${id}">${t}</button>`;
  zona.innerHTML = `<div class="sim">
  <div class="sim-botones">${tipo === 'bomba' ? '<span>Selector:</span>' + [['M','Manual'],['0','0'],['A','Auto']].map(([v,t]) => `<button type="button" class="btn sec" data-sel="${v}">${t}</button>`).join('') + alt('flot','Flotador') : ''}
  ${bot('S1',marcha,'#16a34a')}${tipo === 'inversion' || tipo === 'mono' ? bot('S2','S2 atrás','#2563eb') : ''}${tipo === 'dos' ? bot('S1B','S1 marcha 2','#16a34a') : ''}${bot('S0','S0 paro','#dc2626')}${tipo === 'dos' ? bot('S0B','S0 paro 2','#dc2626') : ''}</div>
  <div class="sim-botones">${alt('q','')}${alt('qc','')}${op.medir ? alt('medir','') + alt('sostener','') : alt('ov','Simular sobrecarga') + alt('re','Rearmar térmico') + (tipo === 'mono' || tipo === 'bomba' ? '' : alt('fase',''))}${alt('rs','Reiniciar')}</div>
  <p class="sim-estado" role="status"></p>${op.medir ? '<p class="lectura" role="status">Activa el multímetro y toca un contacto o una bobina del diagrama de mando.</p>' : ''}
  <div class="sim-rejilla"><div><small>Fuerza</small><div class="sf"></div></div><div><small>Mando (rojo = con tensión). Desliza a los lados si no cabe.</small><div class="sm"></div></div></div>
  <ul class="sim-log"></ul></div>`;
  const $ = q => zona.querySelector(q);
  const pinta = () => {
    const m = motor(tipo, s);
    const x = $('.sm .lienzo'), izq = x ? x.scrollLeft : 0;
    $('.sm').innerHTML = svg(svgMando(tipo, s), 'Circuito de mando'); $('.sm .lienzo').scrollLeft = izq;
    $('.sf').innerHTML = svg(svgFuerza(tipo, s), 'Circuito de fuerza');
    $('.sim-estado').textContent = m.t + (s.trip ? ' · térmico disparado' : '');
    $('.sim-log').innerHTML = registro.map(r => `<li class="${r.c}">${esc(r.t)}</li>`).join('') || '<li>Oprime el botón de marcha para empezar.</li>';
    const pon = (id, on, t) => { const b = $(`[data-a="${id}"]`); if (!b) return; b.setAttribute('aria-pressed', !!on); b.classList.toggle('activo', !!on); if (t) b.textContent = t; };
    pon('q', s.q, 'Fuerza Q1: ' + (s.q ? 'arriba' : 'abajo')); pon('qc', s.qc, 'Mando: ' + (s.qc ? 'arriba' : 'abajo'));
    pon('flot', s.flot, s.flot ? 'Flotador: pide agua' : 'Flotador: tanque lleno'); pon('fase', !s.fase, s.fase ? 'Quitar fase L2' : 'Devolver fase L2');
    pon('medir', medir, medir ? '🔎 Multímetro: activo' : '🔎 Usar multímetro'); pon('sostener', sostener, (sostener ? 'Soltar ' : 'Mantener ') + nombreFijo);
    zona.querySelectorAll('[data-sel]').forEach(b => b.classList.toggle('activo', s.sel === b.dataset.sel));
    if (op.alCambiar) op.alCambiar(s, m);
  };
  const cambia = (fn, texto) => {
    if (!vivo()) return;
    const antes = { ...s.k }, g = motor(tipo, s).t;
    if (fn) fn(s); resolver(tipo, s); if (texto) anota(texto);
    const dif = Object.keys(s.k).filter(k => /^K\d$/.test(k) && !!s.k[k] !== !!antes[k]).map(k => k + (s.k[k] ? ' entra' : ' cae'));
    const t = motor(tipo, s).t;
    if (dif.length || t !== g) anota((dif.length ? dif.join(', ') + ' → ' : '') + t, 'info');
    const e = s;
    if (s.k.KT && !antes.KT) timers.push(setTimeout(() => { if (s === e && s.k.KT) cambia(q => { q.kt = true; }, 'El temporizador KT cumplió su tiempo.'); }, RET));
    pinta();
  };
  const reinicia = () => { timers.forEach(clearTimeout); timers = []; s = nuevoEstado(); registro = []; sostener = false; if (op.falla) op.falla(s); resolver(tipo, s); pinta(); };
  const pulsa = (r, v) => { if (!!s.pb[r] !== v) cambia(e => { e.pb[r] = v; }, v ? 'Oprimes ' + r + '.' : ''); };
  zona.onclick = e => {
    const m = e.target.closest('[data-m]');
    if (m && medir) {
      const x = s.lec[m.dataset.m], si = v => v ? '<b>SÍ</b>' : '<b>NO</b>';
      $('.lectura').innerHTML = x.bobina ? `${esc(x.t)}: ¿le llega tensión? ${si(x.antes)}. ¿Está activada? ${si(x.on)}.` : `${esc(x.t)}: tensión a la entrada (arriba) ${si(x.antes)}; a la salida (abajo) ${si(x.despues)}.`;
      return;
    }
    if (m) {
      const r = m.dataset.m.split('|')[0], boton = q => { const x = zona.querySelector(q); if (x) x.click(); };
      if (/^S\d/.test(r)) { pulsa(r, true); setTimeout(() => { if (vivo()) pulsa(r, false); }, 350); }
      else if (r === 'F1') boton(s.trip ? '[data-a="re"]' : '[data-a="ov"]');
      else if (r === 'FLOT') boton('[data-a="flot"]');
      else if (r === 'SA' || r === 'SM') boton(`[data-sel="${r[1]}"]`);
      return;
    }
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.a;
    if (b.dataset.sel) return cambia(q => { q.sel = b.dataset.sel; }, 'Selector en ' + ({M:'Manual','0':'0',A:'Auto'})[b.dataset.sel] + '.');
    if (b.dataset.pb) { if (e.detail === 0) { pulsa(b.dataset.pb, true); setTimeout(() => { if (vivo()) pulsa(b.dataset.pb, false); }, 350); } return; }
    if (a === 'q') cambia(q => { q.q = !q.q; }, 'Mueves Q1 (fuerza).');
    else if (a === 'qc') cambia(q => { q.qc = !q.qc; }, 'Mueves el breaker de mando.');
    else if (a === 'flot') cambia(q => { q.flot = !q.flot; }, s.flot ? 'El tanque se llenó.' : 'El nivel bajó: el flotador cierra.');
    else if (a === 'fase') { cambia(q => { q.fase = !q.fase; }, s.fase ? 'Se pierde la fase L2.' : 'Vuelve la fase L2.');
      const e2 = s; if (!s.fase && tipo !== 'falla' && (s.k.K1 || s.k.K2)) timers.push(setTimeout(() => { if (s === e2 && !s.fase && (s.k.K1 || s.k.K2)) cambia(q => { q.trip = true; }, 'El térmico disparó por la corriente alta en las otras dos fases.'); }, 2500)); }
    else if (a === 'ov') {
      if (!motor(tipo, s).gira && !s.k.K1) { anota('El motor está detenido: arráncalo antes de sobrecargarlo.', 'mal'); return pinta(); }
      anota('Sobrecarga: la corriente supera el ajuste del térmico…', 'mal'); pinta();
      const e2 = s; timers.push(setTimeout(() => { if (s === e2 && s.k.K1) cambia(q => { q.trip = true; }, 'F1 disparó: abre 95-96 y cierra 97-98.'); }, 1500));
    }
    else if (a === 're') { if (s.trip) cambia(q => { q.trip = false; }, 'Rearmas el térmico.'); }
    else if (a === 'medir') { medir = !medir; zona.firstElementChild.classList.toggle('midiendo', medir); pinta(); }
    else if (a === 'sostener') { sostener = !sostener; pulsa(fijo, sostener); pinta(); }
    else if (a === 'rs') reinicia();
  };
  window.Mesa(zona.firstElementChild, true);
  /* pulsadores momentáneos: actúan mientras se mantienen oprimidos */
  zona.onpointerdown = e => {
    const b = e.target.closest('[data-pb]'); if (!b) return; e.preventDefault(); const r = b.dataset.pb; pulsa(r, true);
    const fin = () => { if (vivo()) pulsa(r, false); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin); };
    addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
  };
  zona.oncontextmenu = e => { if (e.target.closest('[data-pb]')) e.preventDefault(); };
  reinicia();
}

/* ---------- dibujos fijos para las lecciones ---------- */
function dibujo(d) {
  const s = nuevoEstado();
  if (d === 'contactos') return svg({ w:440, h:90, svg:[no('x','13-14','NA'), nc('x','21-22','NC'), no('x','13-14','S1 marcha',1), nc('x','11-12','S0 paro',1)].map((c,i) => contacto(40+i*110,14,c,s,false)).join('') }, 'Símbolos de contactos en reposo');
  if (d === 'serie') {
    const fila = (y, t, cuerpo) => T(10,y-22,t,{b:1}) + cuerpo;
    const sw = (x, y, n) => `<circle cx="${x}" cy="${y}" r="3" fill="#334155"/><circle cx="${x+30}" cy="${y}" r="3" fill="#334155"/><path d="M${x} ${y}l28 -14" stroke="#334155" stroke-width="2.4"/>` + T(x+15,y+18,n,{a:'middle',b:1});
    const foco = (x, y) => `<circle cx="${x}" cy="${y}" r="14" fill="#fff" stroke="#334155" stroke-width="2"/><path d="M${x-10} ${y-10}l20 20M${x+10} ${y-10}l-20 20" stroke="#334155"/>`;
    return svg({ w:300, h:210, svg:fila(46,'Serie: A y B',L(10,46,50,46)+sw(50,46,'A')+L(80,46,130,46)+sw(130,46,'B')+L(160,46,226,46)+foco(240,46)+L(254,46,290,46))
      + fila(118,'Paralelo: A o B',L(10,118,60,118)+L(60,118,60,170)+sw(90,118,'A')+sw(90,170,'B')+L(60,118,90,118)+L(60,170,90,170)+L(120,118,160,118)+L(120,170,160,170)+L(160,118,160,170)+L(160,118,226,118)+foco(240,118)+L(254,118,290,118)) }, 'Circuito en serie y en paralelo');
  }
  if (d === 'bornes') {
    const b = (x, titulo, puentes) => {
      let o = T(x+60,14,titulo,{a:'middle',b:1});
      for (const [n,i,j] of [['W2',0,0],['U2',1,0],['V2',2,0],['U1',0,1],['V1',1,1],['W1',2,1]]) { const cx = x+20+i*40, cy = 44+j*50; o += `<circle cx="${cx}" cy="${cy}" r="7" fill="#fff" stroke="#334155" stroke-width="2"/>` + T(cx,j?cy+24:cy-13,n,{a:'middle',s:10}); }
      return o + puentes.map(([x1,y1,x2,y2]) => `<path d="M${x+x1} ${y1}L${x+x2} ${y2}" stroke="#dc2626" stroke-width="6" stroke-linecap="round" opacity=".75"/>`).join('');
    };
    return svg({ w:320, h:130, svg:b(10,'Triángulo (Δ)',[[20,44,20,94],[60,44,60,94],[100,44,100,94]]) + b(180,'Estrella (Y)',[[20,44,100,44]]) }, 'Puentes en la caja de bornes');
  }
  if (d === 'contactor') {
    let o = `<rect x="30" y="34" width="250" height="92" rx="10" fill="#fff" stroke="#334155" stroke-width="2.4"/>` + T(155,84,'CONTACTOR K1',{a:'middle',b:1,s:14});
    [['1L1','2T1',55],['3L2','4T2',100],['5L3','6T3',145],['13 NA','14',200]].forEach(([a,b,x]) => o += L(x,18,x,34) + L(x,126,x,142) + T(x,13,a,{a:'middle',b:1}) + T(x,156,b,{a:'middle',b:1}));
    o += T(248,56,'A1',{a:'middle',b:1}) + T(248,114,'A2',{a:'middle',b:1}) + `<rect x="236" y="66" width="24" height="30" fill="none" stroke="#dc2626" stroke-width="2"/>`;
    o += T(100,176,'Potencia (al motor)',{a:'middle'}) + T(200,176,'Auxiliar',{a:'middle'}) + T(266,176,'Bobina',{a:'middle'});
    return svg({ w:310, h:186, svg:o }, 'Bornes de un contactor');
  }
  const [que, tipo] = d.split(':');
  const uno = que === 'fuerza' ? svg(svgFuerza(tipo, s), 'Circuito de fuerza') : svg(svgMando(tipo, resolver(tipo, s)), 'Circuito de mando');
  return `<small>${que === 'fuerza' ? 'Circuito de fuerza (en reposo)' : 'Circuito de mando (en reposo)'}</small>${uno}`;
}
return { TIPOS, circuito, resolver, motor, nuevoEstado, montar, dibujo };
})();

/* Mesa de simulación: todo en una pantalla, con acercar y pantalla completa. */
window.Mesa = (caja, dosPlanos) => {
  const barra = document.createElement('div'); barra.className = 'mesa-util';
  const boton = (t, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = e => { e.stopPropagation(); fn(b); }; barra.append(b); return b; };
  if (dosPlanos) { caja.classList.add('ver-mando'); boton('Ver fuerza', b => { const m = caja.classList.toggle('ver-mando'); b.textContent = m ? 'Ver fuerza' : 'Ver mando'; }); }
  boton('🔍 Acercar', b => { b.textContent = caja.classList.toggle('acercado') ? '🔍 Ver todo' : '🔍 Acercar'; });
  boton('⛶ Pantalla completa', b => { const l = caja.classList.toggle('llena'); document.body.classList.toggle('con-mesa-llena', l); b.textContent = l ? '✕ Salir' : '⛶ Pantalla completa'; });
  caja.classList.add('mesa'); caja.prepend(barra);
};
window.addEventListener('hashchange', () => document.body.classList.remove('con-mesa-llena'));
