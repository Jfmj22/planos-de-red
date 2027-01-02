/* ---------- tablero eléctrico: simulador y resumen ---------- */
function tbReset(){tbS={acom:true,open:{},tr:{},leak:{},ld:{},extra:{},log:[],ev:{},toma:{}};tbSel=null;tbPanelFor=null;tbDrag=null;}
tbReset();
/* pruebas que mostraron un problema: se juntan las repeticiones; el Resumen puede incluirlas en el PDF */
let tbSimPdf=false;
function tsEv(key,r){const e=tbS.ev,o=e[key];if(o){o.n++;o.I=Math.max(o.I||0,r.I||0);}else e[key]={...r,n:1};}
function tbSimFilas(){const e=Object.values(tbS.ev||{}),tr=new Set(e.filter(x=>x.tipo!=='over').map(x=>x.id));
  return e.filter(x=>x.tipo!=='over'||!tr.has(x.id)).map(x=>{const q=x.n>1?` (${x.n} veces)`:'',I=r1(x.I||0);
    if(x.tipo==='trip')return [x.tag+' '+x.name,`Disparó el breaker de ${x.In} A con ${I} A${q}.${x.Iz&&x.I>x.Iz?` El cable ${x.lab} solo soporta ${r1(x.Iz)} A.`:''}`,'La carga no cabe en ese circuito: sube breaker y cable o reparte la carga.'];
    if(x.tipo==='main')return ['Interruptor general',`Disparó con ${I} A en un general de ${x.In} A${q}.`,'Se quedó sin luz todo el tablero: sube el general o reduce cargas.'];
    if(x.tipo==='fuga')return [x.tag+' '+x.name,`Fuga a tierra: disparó el diferencial ${x.rcd}${q}.`,'La protección diferencial funcionó como debe.'];
    if(x.tipo==='short')return [x.tag+' '+x.name,`Cortocircuito simulado: disparó el magnético${q}.`,'La protección contra cortocircuito funcionó.'];
    return [x.tag+' '+x.name,`Pasaron ${I} A por una protección de ${x.In} A (${Math.round((x.I||0)/x.In*100)} %)${q}.`,'No disparó, pero trabaja sin margen: baja la carga o sube la protección (y el cable si hace falta).'];});}
function tsPk(key,r){const e=tbS.ev,o=e[key];if(!o)e[key]={...r,n:1};else o.I=Math.max(o.I,r.I);}
function tsLog(t,k){tbS.log.unshift({t,k:k||'bad'});tbS.log.length=Math.min(tbS.log.length,8);}
/* qué está pasando ahora: quién tiene tensión, cuánto pasa por cada aparato y qué dispara */
function tsEval(){
  const sim=tbS,R=tbCalc(S,{ld:sim.ld,extra:sim.extra,all:false}),rs=new Map(R.rcds.map(r=>[r.d.id,r])),main=R.gen.d;
  for(let it=0;it<10;it++){
    R.mainOn=!!(sim.acom&&main&&!sim.open[main.id]&&!sim.tr[main.id]);
    R.rcds.forEach(r=>{r.alive=R.mainOn&&!sim.open[r.d.id]&&!sim.tr[r.d.id];});
    R.cir.forEach(c=>{const r=c.rc&&rs.get(c.rc.id);c.fed=R.mainOn&&(!r||r.alive);c.closed=!sim.open[c.d.id]&&!sim.tr[c.d.id];c.live=c.fed&&c.closed&&!sim.toma[c.d.id];c.Ie=c.live?c.I:0;});
    let ch=false;
    for(const c of R.cir)if(c.live&&c.I>c.d.in*1.13){sim.tr[c.d.id]='over';ch=true;
      tsEv('t'+c.d.id,{tipo:'trip',id:c.d.id,tag:c.tag,name:c.d.name,I:c.I,In:c.d.in,Iz:c.Iz,lab:tbLab(c.d.mm,S.sup.norma)});
      tsLog(`${c.tag} · ${c.d.name} disparó: pasaban ${r1(c.I)} A por un breaker de ${c.d.in} A (${tbTrip(c.ratio,c.d.c).txt}).${c.I>c.Iz?` El cable ${tbLab(c.d.mm,S.sup.norma)} solo soporta ${r1(c.Iz)} A y estuvo sobrecargado hasta ese momento.`:''}`);}
    if(ch)continue;
    for(const c of R.cir)if(c.live&&sim.leak[c.d.id]&&c.rc){if(c.rc.toma){sim.toma[c.d.id]=true;ch=true;tsEv('f'+c.d.id,{tipo:'fuga',id:c.d.id,tag:c.tag,name:c.d.name,rcd:'de la toma GFCI'});tsLog(`${c.tag} · ${c.d.name}: la toma GFCI cortó por la fuga a tierra. El breaker sigue arriba; apágalo y préndelo para rearmar.`);break;}if(c.rc.v){sim.tr[c.d.id]='fuga';ch=true;tsEv('f'+c.d.id,{tipo:'fuga',id:c.d.id,tag:c.tag,name:c.d.name,rcd:'GFCI'});tsLog(`${c.tag} · ${c.d.name}: su breaker GFCI disparó por la fuga a tierra. Los demás circuitos siguen con luz.`);break;}const r=rs.get(c.rc.id);if(r&&r.alive){sim.tr[r.d.id]='fuga';ch=true;tsEv('f'+r.d.id+c.d.id,{tipo:'fuga',id:c.d.id,tag:c.tag,name:c.d.name,rcd:r.tag});tsLog(`${r.tag} · ${r.d.name} disparó por la fuga a tierra en ${c.tag} (${c.d.name}). Cortó todos sus circuitos en milisegundos.`);break;}}
    if(ch)continue;
    const tot=tbItot(R.cir,S,'Ie');
    if(R.mainOn&&tot>main.in*1.13){sim.tr[main.id]='over';ch=true;tsEv('m',{tipo:'main',id:main.id,I:tot,In:main.in});tsLog(`QG · ${main.name} disparó: sumando todo pasaban ${r1(tot)} A y el general es de ${main.in} A (${tbTrip(tot/main.in,'C').txt}). Se quedó todo el tablero sin luz.`);}
    if(!ch)break;}
  R.rcds.forEach(r=>{r.Ie=tbItot(R.cir.filter(c=>c.rc===r.d),S,'Ie');});
  R.total=tbItot(R.cir,S,'Ie');
  R.cir.forEach(c=>{if(c.live&&c.I>c.d.in)tsPk('o'+c.d.id,{tipo:'over',id:c.d.id,tag:c.tag,name:c.d.name,I:c.I,In:c.d.in});});
  if(R.mainOn&&main&&R.total>main.in)tsPk('om',{tipo:'over',id:main.id,tag:'',name:'Interruptor general',I:R.total,In:main.in});
  return R;}
function tsCls(c){const sim=tbS,d=c.d;
  if(sim.tr[d.id])return {k:'trip',t:'DISPARÓ'};if(sim.toma[d.id]&&!sim.open[d.id])return {k:'trip',t:'CORTÓ LA TOMA GFCI'};if(sim.open[d.id])return {k:'off',t:'Apagado'};if(!c.fed)return {k:'dead',t:'Sin tensión'};
  if(sim.leak[d.id]&&!c.rc)return {k:'bad',t:'¡FUGA SIN DIFERENCIAL!'};
  if(c.Iz&&c.I>c.Iz)return {k:'bad',t:'¡CABLE SOBRECALENTADO!'};
  if(c.I>d.in)return {k:'warn',t:'Sobre el límite'};if(c.I>=d.in*.8)return {k:'warn',t:'Carga alta'};
  return {k:'ok',t:c.I>0?'Funcionando':'Sin consumo'};}
const tsGauge=(I,In,Iz)=>{const mx=Math.max(I,In,Iz||0,1)*1.12,pc=v=>Math.min(100,v/mx*100),col=Iz&&I>Iz?'#dc2626':I>In?'#f59e0b':I>=In*.8?'#eab308':'#16a34a';
  return `<div class="gau" role="img" aria-label="${r1(I)} A de ${In} A"><i style="width:${pc(I)}%;background:${col}"></i><u style="left:${pc(In)}%" title="Breaker ${In} A"></u>${Iz?`<s style="left:${pc(Iz)}%" title="Cable ${r1(Iz)} A"></s>`:''}</div>`;};
function tsState(R){return d=>{const sim=tbS;
  if(d.k==='spd')return {led:R.mainOn?'#22c55e':'#94a3b8'};
  const pos=sim.tr[d.id]?'trip':sim.open[d.id]?'off':'on';let led='#94a3b8';
  if(pos==='trip')led='#dc2626';else if(pos==='on'){const c=R.cir.find(x=>x.d===d);const alive=d.k==='main'?R.mainOn:d.k==='rcd'?R.rcds.find(x=>x.d===d).alive:c.fed;
    led=alive?(c&&c.Iz&&c.I>c.Iz?'#f59e0b':'#22c55e'):'#94a3b8';}
  let fl='';
  if(pos==='trip')fl='spark';
  else if(pos==='on'){const c=R.cir.find(x=>x.d===d);
    if(c){if(c.live&&c.I>0)fl=(c.Iz&&c.I>c.Iz)||c.I>d.in*1.13?'bad':(c.Iz&&c.I>c.Iz*.8)||c.I>d.in?'hot':'flow';else if(c.live&&sim.leak[d.id])fl='spark';}
    else if(d.k==='main'&&R.mainOn&&R.total>0)fl=R.total>d.in*1.13?'bad':R.total>d.in*.8?'hot':'flow';
    else if(d.k==='rcd'){const r=R.rcds.find(x=>x.d===d);if(r&&r.alive&&r.Ie>0)fl=r.Ie>d.in?'bad':r.Ie>d.in*.8?'hot':'flow';}}
  return {pos,led,fl};};}
const tsFront=$('#tbSvg');
function tsRender(){
  if(S.kind!=='tablero')return;const sim=tbS,R=tsEval(),{W,H}=tbDims(S);
  const k=Math.min(1.1,Math.max(.62,Math.max(260,$('#tbScroll').clientWidth-4)/W));tsFront.setAttribute('viewBox',`0 0 ${W} ${H}`);tsFront.setAttribute('width',Math.round(W*k));tsFront.setAttribute('height',Math.round(H*k));
  tsFront.innerHTML=tbFront(S,{state:tsState(R)});
  const g=R.gen,m=g.d;
  $('#tsAcom').setAttribute('aria-pressed',String(sim.acom));$('#tsAcom').textContent=sim.acom?'Red con tensión · tocar para cortar':'Red cortada · tocar para energizar';
  let o='';
  o+=`<div class="tsg ${!R.mainOn?'dead':''}"><div><b>QG · ${esc(m?m.name:'Sin general')}</b><span>${m?m.in+' A':''}</span></div>${m?tsGauge(R.total,m.in):''}<p>${R.mainOn?`Pasan <b>${r1(R.total)} A</b> (${Math.round(R.cir.reduce((a,c)=>a+(c.live?c.P:0),0))} W)`:sim.tr[m&&m.id]?'<b class="rd">DISPARÓ</b>':sim.acom?'Apagado':'Sin tensión de la red'}</p></div>`;
  R.rcds.forEach(r=>{o+=`<div class="tsg ${!r.alive?'dead':''}"><div><b>${r.tag} · ${esc(r.d.name)}</b><span>${r.d.in} A · ${r.d.ma} mA</span></div>${tsGauge(r.Ie,r.d.in)}<p>${r.alive?`Pasan <b>${r1(r.Ie)} A</b>`:sim.tr[r.d.id]?'<b class="rd">DISPARÓ</b>':'Sin tensión'}</p></div>`;});
  $('#tsGauges').innerHTML=o;
  {const on=R.cir.filter(c=>c.live).length,W=Math.round(R.cir.reduce((q,c)=>q+(c.live?c.P:0),0)),tr=Object.keys(sim.tr).length,bar=$('#tsBar');
   bar.className='tsbar tbsm'+(!sim.acom||!R.mainOn?' off':tr?' warn':'');
   bar.innerHTML=`<b>${!sim.acom?'Red cortada':!R.mainOn?'Tablero apagado':'Tablero energizado'}</b><span>${on}/${R.cir.length} circuitos encendidos</span><span>${fm(W)} W ≈ ${r1(R.total)} A</span>${tr?`<span>${tr} disparo${tr>1?'s':''}</span>`:''}<em>Toca un breaker del tablero para prenderlo o apagarlo.</em>`;}
  $('#tsLog').innerHTML=sim.log.length?sim.log.map(l=>`<div class="tbal bad"><span>${esc(l.t)}</span></div>`).join(''):'<p class="hint" style="margin:0;color:#475569">Aquí aparece lo que pase: disparos, fugas y sobrecargas.</p>';
  let c='';
  for(const x of R.cir){const d=x.d,cl=tsCls(x),ex=sim.extra[d.id]||[],ls=d.loads.concat(ex),flow=x.live&&x.I>0,mmw=1.5+Math.log2(d.mm+1)*.8;
    const cabCol=!flow?'#94a3b8':x.Iz&&x.I>x.Iz?'#dc2626':x.Iz&&x.I>x.Iz*.7?'#f59e0b':'#16a34a',dur=Math.max(.35,1.6-x.I/Math.max(1,x.Iz||x.I)*1.2).toFixed(2);
    const lv=sim.tr[d.id]?'M30 22L36 11':sim.open[d.id]?'M30 22L40 5':'M30 22L50 22';
    const msgs=sim.tr[d.id]?[]:x.msgs.filter(m=>m.k==='bad'||m.k==='warn').slice(0,2);
    c+=`<article class="tsc ${cl.k}" data-c="${d.id}"><header><b>${x.tag}</b><span class="tn">${esc(d.name)}</span><span class="tbchip ${cl.k}">${cl.t}</span></header>
    <svg class="tsw" viewBox="0 0 320 44" role="img" aria-label="Breaker, cable y cargas de ${esc(d.name)}"><circle cx="30" cy="22" r="4" fill="#475569"/><path d="${lv}" stroke="${sim.tr[d.id]?'#dc2626':'#0f172a'}" stroke-width="3.5" stroke-linecap="round" fill="none"/><circle cx="56" cy="22" r="4" fill="#475569"/><text x="30" y="40" font-size="9" text-anchor="middle" fill="#475569">${d.c}${d.in}</text>
    <line x1="60" y1="22" x2="262" y2="22" stroke="${cabCol}" stroke-width="${Math.round(mmw*10)/10}" stroke-linecap="round"/>${flow?`<line x1="60" y1="22" x2="262" y2="22" stroke="#fff" stroke-opacity=".75" stroke-width="2" stroke-dasharray="3 11" class="flow" style="animation-duration:${dur}s"/>`:''}
    <text x="160" y="14" font-size="9.5" text-anchor="middle" fill="#334155">${tbLab(d.mm,S.sup.norma)} · ${d.len} m · soporta ${r1(x.Iz)} A</text>
    <rect x="266" y="8" width="48" height="28" rx="6" fill="${flow?'#fef3c7':'#e2e8f0'}" stroke="${flow?'#f59e0b':'#94a3b8'}"/><text x="290" y="26" font-size="10" font-weight="700" text-anchor="middle" fill="#0f172a">${Math.round(x.live?x.P:0)} W</text></svg>
    ${tsGauge(x.Ie,d.in,x.Iz)}<p class="tsn">${r1(x.Ie)} A · breaker ${d.in} A · cable ${r1(x.Iz)} A</p>
    <div class="tsl">${ls.map(l=>{const on=l.id in sim.ld?sim.ld[l.id]:l.on!==false,isx=ex.includes(l);return `<label class="tsld${isx?' xt':''}"><input type="checkbox" data-ld="${l.id}"${on?' checked':''}><span>${esc(l.n)}${l.q>1?' ×'+l.q:''}</span><em>${Math.round(l.w*l.q)} W</em>${isx?`<button class="x" type="button" data-xdel="${l.id}" aria-label="Quitar">✕</button>`:''}</label>`;}).join('')||'<p class="hint" style="margin:0;color:#475569">Sin cargas.</p>'}</div>
    ${msgs.length?`<div class="tsm">${msgs.map(m=>`<div class="${m.k}">${esc(m.t)}</div>`).join('')}</div>`:''}
    <div class="tsa"><button class="btn${sim.tr[d.id]?' pri':''}" type="button" data-act="tog">${sim.tr[d.id]?'Rearmar':sim.open[d.id]?'Prender':'Apagar'}</button>
    <select data-xs aria-label="Conectar otra carga">${TB_CARGAS.map(q=>`<option>${esc(q.n)}</option>`).join('')}</select><button class="btn" type="button" data-act="xadd">+ Conectar</button>
    <button class="btn${sim.leak[d.id]?' pri':''}" type="button" data-act="leak" aria-pressed="${!!sim.leak[d.id]}">Fuga a tierra</button><button class="btn" type="button" data-act="short">Cortocircuito</button>
    ${ex.length?'<button class="btn" type="button" data-act="keep">Dejar en el proyecto</button>':''}</div></article>`;}
  $('#tsCards').innerHTML=c||'<p class="empty">Agrega circuitos en la pestaña Tablero para simularlos.</p>';}
tsFront.addEventListener('click',e=>{if(!tbSim)return;const g=e.target.closest('[data-d]');if(!g)return;const d=tbDev(S,g.dataset.d);if(!d||d.k==='spd')return;tsToggle(d.id);});
function tsToggle(id){const sim=tbS;if(sim.tr[id]){delete sim.tr[id];tsLog(`Rearmaste ${tbDev(S,id).name}.`,'ok');}else{sim.open[id]=!sim.open[id];delete sim.toma[id];}if(!sim.open[id])delete sim.open[id];tsRender();}
$('#tsCards').addEventListener('click',e=>{const art=e.target.closest('[data-c]');if(!art)return;const id=art.dataset.c,d=tbDev(S,id),sim=tbS;
  const del=e.target.closest('[data-xdel]');if(del){for(const k in sim.extra)sim.extra[k]=sim.extra[k].filter(l=>l.id!==del.dataset.xdel);tsRender();return;}
  const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
  if(a==='tog')tsToggle(id);
  else if(a==='xadd'){const n=art.querySelector('[data-xs]').value;(sim.extra[id]=sim.extra[id]||[]).push(tbNewLoad(n));tsRender();}
  else if(a==='leak'){sim.leak[id]=!sim.leak[id];if(!sim.leak[id])delete sim.leak[id];tsRender();}
  else if(a==='short'){if(!sim.tr[id]&&!sim.open[id]){sim.tr[id]='short';tsEv('s'+id,{tipo:'short',id,tag:tbCalc(S).cir.find(c=>c.d===d).tag,name:d.name,I:0,In:d.in});tsLog(`${tbCalc(S).cir.find(c=>c.d===d).tag} · ${d.name} disparó al instante por cortocircuito (magnético). Solo se quedó sin luz ese circuito.`);}tsRender();}
  else if(a==='keep'){d.loads.push(...(sim.extra[id]||[]));delete sim.extra[id];commit();}});
$('#tsCards').addEventListener('change',e=>{const el=e.target.closest('[data-ld]');if(!el)return;tbS.ld[el.dataset.ld]=el.checked;tsRender();});
$('#tsExit').onclick=()=>{location.hash='#p-'+curId;};
$('#tsAcom').onclick=()=>{tbS.acom=!tbS.acom;tsRender();};
$('#tsRearm').onclick=()=>{tbS.tr={};tbS.log=[];tsRender();};
$('#tsAllOff').onclick=()=>{S.devs.forEach(d=>d.loads.forEach(l=>{tbS.ld[l.id]=false;}));for(const k in tbS.extra)tbS.extra[k].forEach(l=>{tbS.ld[l.id]=false;});tsRender();};
$('#tsAllOn').onclick=()=>{S.devs.forEach(d=>d.loads.forEach(l=>{tbS.ld[l.id]=true;}));for(const k in tbS.extra)tbS.extra[k].forEach(l=>{tbS.ld[l.id]=true;});tsRender();};
$('#tsReset').onclick=()=>{tbReset();tsRender();};

/* ---------- resumen: cuadro de cargas, memoria, materiales ---------- */
const fm=(n,d)=>Number(n).toLocaleString('es-CO',{minimumFractionDigits:d||0,maximumFractionDigits:d===undefined?0:d});
const tbSt={ok:['Cumple','#166534','#dcfce7'],warn:['Revisar','#92400e','#fef3c7'],bad:['No cumple','#991b1b','#fee2e2']};
function tbMemoria(R){return R.cir.map(c=>{const d=c.d,ls=d.loads;return {tag:c.tag,name:d.name,
  I:`${fm(c.P)} W ÷ (${c.V} V × fp) = ${r1(c.I)} A`,Iz:`${fm(tbCo(S.sup.norma)?TB_AWG.find(a=>a[0]===d.mm)[2]:TB_AMP[d.m==='C'?'C':'B1'][TB_MM.indexOf(d.mm)],1)} × ${fx(tbCo(S.sup.norma)?tbKTco(S.sup.temp):tbKT(S.sup.temp),2)} × ${fx(tbCo(S.sup.norma)?tbKGco(d.g):tbKG(d.g),2)} = ${r1(c.Iz)} A`,
  chk:tbCo(S.sup.norma)?`${r1(d.cont?c.I*1.25:c.I)} ≤ ${d.in} ≤ ${tbLimCo(d.mm,c.Iz)} (máx. del cable)`:`${r1(c.I)} ≤ ${d.in} ≤ ${r1(c.Iz)}`,ok:tbCo(S.sup.norma)?(d.cont?c.I*1.25:c.I)<=d.in&&d.in<=tbLimCo(d.mm,c.Iz)&&(d.cont?c.I*1.25:c.I)<=c.Iz:c.I<=d.in&&d.in<=c.Iz,dv:`2 × ${d.len} × ${r1(c.I)} × ${TB_RHO} ÷ ${String(d.mm).replace('.',',')} = ${fx(c.dv.v,1)} V (${fx(c.dv.p,1)} %)`,st:c.st};});}
/* tarjetas nuevas: fases, cortocircuito, carga de diseño y acometida */
function tbCsv(R,B){const q=v=>{v=String(v==null?'':v);return /[;"\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;},nu=v=>String(Math.round(v*100)/100).replace('.',','),L=S.sup.legs||1;
  const rows=[['Circuito','Descripción','Fase','Polos','Curva','In (A)','Poder de corte (kA)','Cable','Largo (m)','Potencia (W)','Ib (A)','Iz (A)','Caída (%)','Icc mín. (A)','Estado']];
  R.cir.forEach(c=>rows.push([c.tag,c.d.name,L>1?tbFaseNom(L,c.d.fa,c.d.p):'',c.d.p,c.d.c,c.d.in,c.d.ka,tbLab(c.d.mm,S.sup.norma),c.d.len,nu(c.P),nu(c.I),nu(c.Iz),nu(c.dv.p),c.imin?nu(c.imin):'',{ok:'Cumple',warn:'Revisar',bad:'No cumple'}[c.st]]));
  rows.push([]);rows.push(['Lista de materiales']);rows.push(['Descripción','Cantidad','Unidad','Precio unitario','Total']);
  B.forEach(r=>{const pr=S.prices[r.k]||0;rows.push([r.d,r.q,r.u,pr?nu(pr):'',pr?nu(pr*r.q):'']);});
  {const P=tbPresu(S,B);rows.push([]);[['Materiales',P.mat],['Mano de obra',P.mo],['Otros gastos',P.otros],[`IVA ${P.ivaP} %`,P.iva],['TOTAL PRESUPUESTO',P.total]].forEach(([a,v])=>rows.push([a,'','','',nu(v)]));}
  return '\ufeff'+rows.map(r=>r.map(q).join(';')).join('\r\n');}
function tbCards(R){let o='';const G=R.gen,L=S.sup.legs||1,I=tbIscA(S.sup);
  if(R.fas&&R.fas.L>1){const f=R.fas,mx=Math.max(...f.leg,1),pct=v=>Math.round(v/mx*100);
    o+=`<div class="card"><div class="ctitle">FASES Y BALANCE</div><div style="padding:6px 10px 10px">${f.leg.map((v,i)=>`<div style="display:flex;align-items:center;gap:8px;margin:4px 0"><b style="width:30px;color:${tbFaseCol(S.sup,i)}">L${i+1}</b><div class="gau" style="flex:1"><i style="width:${pct(v)}%;background:${tbFaseCol(S.sup,i)}"></i></div><span style="width:70px;text-align:right">${r1(v)} A</span></div>`).join('')}<p class="hint" style="margin:6px 0 0;color:#475569">Neutro: ${r1(f.n)} A (desbalance entre fases). ${tbCo(S.sup.norma)?'Colores RETIE: '+(L>2?'amarillo, azul y rojo':'negro y rojo')+'; neutro blanco; tierra verde.':'Colores IEC: marrón, negro y gris; neutro azul.'}</p></div></div>`;}
  o+=`<div class="card invc"><div class="ctitle">CORTOCIRCUITO Y PODER DE CORTE</div><div style="overflow-x:auto"><table><thead><tr><th>Circuito</th><th>Poder de corte</th><th>Icc mínima al final del cable</th><th>Dispara en (magnético)</th><th>Resultado</th></tr></thead><tbody>${R.cir.map(c=>{const ok=!c.imin||!c.ims||c.imin>=c.ims;return `<tr><td><b>${c.tag}</b> ${esc(c.d.name)}</td><td>${String(c.d.ka).replace('.',',')} kA${I?` (disponible ${r1(I/1000)} kA)`:''}</td><td>${c.imin?fm(c.imin)+' A':'—'}</td><td>${c.ims?fm(c.ims)+' A':'—'}</td><td>${I&&c.d.ka*1000<I?'<span class="tbchip bad">Poder de corte corto</span>':ok?'<span class="tbchip ok">Dispara</span>':'<span class="tbchip bad">Puede no disparar</span>'}</td></tr>`;}).join('')||'<tr><td colspan="5">Sin circuitos.</td></tr>'}</tbody></table></div><p class="hint" style="margin:10px 10px 0;color:#475569">${I?'':'Escribe el cortocircuito disponible o el transformador en <b>Datos y cálculo</b> para comprobar el poder de corte. '}Se compara la corriente de cortocircuito mínima (falla al final del cable) con el disparo magnético (B 5×, C 10×, D 20×).</p></div>`;
  if(R.dem){const d=R.dem;o+=`<div class="card invc"><div class="ctitle">CARGA DE DISEÑO (NTC 2050, ART. 220)</div><div style="overflow-x:auto"><table><thead><tr><th>Concepto</th><th>VA</th><th>Artículo</th></tr></thead><tbody>${d.rows.map(r=>`<tr><td>${esc(r[0])}</td><td>${fm(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody><tfoot><tr><td><b>Carga de diseño</b></td><td><b>${fm(d.VA)} VA</b></td><td><b>${r1(d.I)} A</b></td></tr></tfoot></table></div><p class="hint" style="margin:10px 10px 0;color:#475569">Interruptor general mínimo recomendado: <b>${d.main} A</b>${G.d?` (el actual es de ${G.d.in} A)`:''}. Método estándar de vivienda; para otros usos revisa el Art. 220.</p></div>`;}
  if(R.acom){const a=R.acom;o+=`<div class="card"><div class="ctitle">ACOMETIDA Y PUESTA A TIERRA</div><div style="padding:6px 10px 10px;line-height:1.6">Corriente de diseño: <b>${r1(a.I)} A</b><br>Conductores de fase y neutro (cobre 75 °C): <b>${a.fase} AWG</b> (${L>2?'3 fases + neutro':L===2?'2 fases + neutro':'fase + neutro'})<br>Conductor de puesta a tierra de los equipos (Tabla 250.122/250.66): <b>${a.tierra} AWG</b>${a.dvf!=null?`<br>Caída en el alimentador (${S.sup.lacom} m): <b>${fx(a.dvf,1)} %</b>`:''}<p class="hint" style="margin:6px 0 0;color:#475569">Resistencia de puesta a tierra: se mide en obra (referencia habitual 25 Ω; verifica el valor exigido por el RETIE vigente). Pre-dimensionamiento: no reemplaza el diseño del profesional.</p></div></div>`;}
  return o;}
function tbResTotals(R){const B=tbBom(S);let t=0;B.forEach(r=>{t+=(S.prices[r.k]||0)*r.q;});const e=$('#tbTot');if(e)e.textContent=S.sup.mon+' '+fm(t,2);
  {const P=tbPresu(S,B),q=$('#tbPre');if(q)q.textContent='Total presupuesto: '+S.sup.mon+' '+fm(P.total,2)+(P.iva?' (IVA '+fm(P.iva,2)+')':'');}
  document.querySelectorAll('[data-sub]').forEach(el=>{const r=B.find(x=>x.k===el.dataset.sub);if(r)el.textContent=fm((S.prices[r.k]||0)*r.q,2);});}
let tbPvI=0;const TB_PVN=['Portada','Unifilar','Memoria','Cortocircuito','Materiales','Directorio','Inspección','Simulador'];
function tbPvDraw(){const T=$('#tbPvT'),V=$('#tbPv');if(!T||!V)return;const P=tbSheetPages();if(tbPvI>=P.length)tbPvI=0;
  T.innerHTML=P.map((p,i)=>`<button type="button" class="btn${i===tbPvI?' pri':''}" data-pv="${i}">${i+1}. ${TB_PVN[i]||'Hoja'}</button>`).join('');
  V.innerHTML=P[tbPvI].s;T.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{tbPvI=+b.dataset.pv;tbPvDraw();});}
function tbResRender(){
  if(S.kind!=='tablero')return;const ae=document.activeElement;
  if(ae&&ae.tagName==='INPUT'&&$('#vTabRes').contains(ae)){tbResTotals();return;}
  const R=tbCalc(S),G=R.gen,M=S.meta,B=tbBom(S),chip=s=>`<span class="tbchip ${s==='ok'?'ok':s==='warn'?'warn':'bad'}">${tbSt[s][0]}</span>`;
  let o=`<div class="tbkp"><div><b>${R.cir.length}</b><span>Circuitos</span></div><div><b>${fm(G.P)} W</b><span>Potencia instalada</span></div><div><b>${fm(G.Pd)} W</b><span>Demanda (${Math.round(S.sup.kd*100)} %)</span></div><div><b>${r1(G.Id)} A</b><span>Corriente de demanda</span></div><div><b>${G.d?G.d.in+' A':'—'}</b><span>Interruptor general</span></div><div class="${R.bad?'bd':R.warn?'wn':'gd'}"><b>${R.bad?R.bad+' problema'+(R.bad>1?'s':''):R.warn?R.warn+' aviso'+(R.warn>1?'s':''):'Todo en orden'}</b><span>Revisión</span></div></div>`;
  o+=`<div class="card"><div class="ctitle">REVISIÓN DEL DISEÑO</div>${R.alerts.filter(a=>a.k!=='info').map(x=>`<div class="tbal ${x.k}"><b>${esc(x.w)}</b><span>${esc(x.t)}</span></div>`).join('')||'<div class="pmsg ok">Sin alertas: el diseño cumple los criterios revisados.</div>'}${R.alerts.filter(a=>a.k==='info').map(x=>`<div class="tbal info"><b>${esc(x.w)}</b><span>${esc(x.t)}</span></div>`).join('')}</div>`;
  o+=tbCards(R);
  {const U=tbUnifilar(S,R);o+=`<div class="card"><div class="ctitle">ESQUEMA UNIFILAR</div><div style="overflow-x:auto"><svg viewBox="0 0 ${U.w} ${U.h}" style="width:100%;min-width:${Math.min(U.w,900)}px;height:auto;background:#fff" font-family="Inter, system-ui, sans-serif" role="img" aria-label="Esquema unifilar">${U.s}</svg></div></div>`;}
  o+=`<div class="card invc"><div class="ctitle">CUADRO DE CARGAS</div><div style="overflow-x:auto"><table><thead><tr><th>Circuito</th><th>Descripción</th><th>Protección</th><th>Cable</th><th>Largo</th><th>Potencia</th><th>Corriente</th><th>Soporta</th><th>Caída</th><th>Estado</th></tr></thead><tbody>${R.cir.map(c=>`<tr><td><b>${c.tag}</b></td><td>${esc(c.d.name)}</td><td>${c.d.p}P ${c.d.c}${c.d.in} A${c.rc?' · '+tbRcTag(R,c):''}</td><td>${tbLab(c.d.mm,S.sup.norma)}</td><td>${c.d.len} m</td><td>${fm(c.P)} W</td><td>${r1(c.I)} A</td><td>${r1(c.Iz)} A</td><td>${fx(c.dv.p,1)} %</td><td>${chip(c.st)}</td></tr>`).join('')||'<tr><td colspan="10">Aún no hay circuitos.</td></tr>'}</tbody><tfoot><tr><td colspan="5"><b>Total instalado</b></td><td><b>${fm(G.P)} W</b></td><td><b>${r1(G.I)} A</b></td><td colspan="3"></td></tr></tfoot></table></div></div>`;
  o+=`<div class="card invc"><div class="ctitle">MEMORIA DE CÁLCULO</div><div style="overflow-x:auto"><table><thead><tr><th>Circuito</th><th>Corriente (Ib)</th><th>Capacidad del cable (Iz)</th><th>Ib ≤ In ≤ Iz</th><th>Caída de tensión</th></tr></thead><tbody>${tbMemoria(R).map(m=>`<tr><td><b>${m.tag}</b> ${esc(m.name)}</td><td>${m.I}</td><td>${m.Iz}</td><td>${m.chk} ${m.ok?'✓':'✗'}</td><td>${m.dv}</td></tr>`).join('')}</tbody></table></div><p class="hint" style="margin:10px 10px 0;color:#475569">${tbCo(S.sup.norma)?`Iz = ampacidad de tabla (NTC 2050 Tabla 310.15(B)(16), cobre THHN/THWN, columna de 60 °C) × factor de temperatura (${S.sup.temp} °C) × factor de agrupamiento (310.15(C)(1)). Carga continua al 125 %. Protección máxima por calibre: #14→15 A, #12→20 A, #10→30 A (240.4(D)).`:`Iz = corriente de tabla (IEC 60364-5-52, cobre PVC, ${S.sup.temp} °C) × factor de temperatura × factor de agrupamiento.`} Cálculo de prediseño sin cortocircuito ni selectividad: valídalo con RETIE / NTC 2050 vigentes y un profesional habilitado.</p></div>`;
  o+=`<div class="card invc"><div class="ctitle">LISTA DE MATERIALES</div><div style="overflow-x:auto"><table><thead><tr><th>Descripción</th><th>Cant.</th><th>Precio unit. (${esc(S.sup.mon)})</th><th>Total</th></tr></thead><tbody>${B.map(r=>`<tr><td>${esc(r.d)}</td><td>${r.q} ${r.u}</td><td><input type="number" min="0" step="any" data-pk="${esc(r.k)}" value="${S.prices[r.k]||''}" placeholder="0" aria-label="Precio de ${esc(r.d)}" style="width:110px;min-height:34px"></td><td data-sub="${esc(r.k)}">0</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="3"><b>Total materiales (${esc(S.sup.mon)})</b></td><td id="tbTot"><b></b></td></tr></tfoot></table></div><div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;padding:10px"><b style="flex-basis:100%">Presupuesto</b>${[['mo','Mano de obra'],['otros','Otros gastos (transporte, etc.)'],['iva','IVA (%)']].map(([k,l])=>`<label style="display:flex;flex-direction:column;font-size:13px">${l}<input type="number" min="0" step="any" data-qk="${k}" value="${S.quote&&S.quote[k]||''}" placeholder="0" style="width:150px;min-height:34px"></label>`).join('')}<div style="font-size:18px;font-weight:700" id="tbPre" role="status"></div></div></div>`;
  {const F=tbSimFilas();o+=`<div class="card"><div class="ctitle">PRUEBAS DEL SIMULADOR</div><div style="padding:6px 10px 10px;overflow-x:auto">${F.length?`<table style="font-size:13px"><thead><tr><th>Prueba</th><th>Qué pasó</th><th>Qué significa</th></tr></thead><tbody>${F.map(r=>`<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table><label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="tbSimPdf"${tbSimPdf?' checked':''}>Incluir estas pruebas en el PDF (hoja 8)</label><p class="hint" style="margin:4px 0 0;color:#475569">Son pruebas de estrés hechas en el simulador: no cambian el diseño ni la memoria de cálculo. Se borran con «Reiniciar» o al cerrar la página.</p>`:'<p class="hint" style="margin:0;color:#475569">Aquí aparecerán las pruebas del simulador que mostraron un problema (disparos, sobrecargas, fugas) para que puedas incluirlas en el PDF. Aún no hay ninguna.</p>'}</div></div>`;}
  o+=`<div class="card"><div class="ctitle">VISTA PREVIA DEL PDF</div><div class="tbpvt" id="tbPvT"></div><div id="tbPv" class="tbpv"></div></div>`;
  o+=`<div class="card"><button class=\"btn\" type=\"button\" id=\"tbCsv\">Descargar cuadro de cargas y materiales (Excel / CSV)</button> <button class=\"btn\" type=\"button\" id=\"tbDxf\"${tbEnch(S)?' hidden':''}>Descargar plano del tablero (DXF para AutoCAD)</button></div>`;
  o+=`<details class="card"><summary style="font-weight:700">Guía rápida: breaker y cable típicos por aparato (a ${S.sup.v} V)</summary><div style="overflow-x:auto;margin-top:10px"><table><thead><tr><th>Aparato</th><th>Potencia</th><th>Corriente</th><th>Breaker</th><th>Cable</th></tr></thead><tbody>${TB_CARGAS.filter(c=>c.w>=500).map(c=>{const v=c.ll?tbVll(S.sup.v,S.sup):S.sup.v,I=c.w/c.pf/v,In=tbInMin(I*1.25,S.sup.norma)||tbInMin(I,S.sup.norma),mm=In&&tbCableMin({len:10,m:'B1',g:1},I,In,v,S.sup.temp,S.sup.norma);return `<tr><td>${esc(c.n)}${c.ll?' ('+v+' V)':''}</td><td>${fm(c.w)} W</td><td>${r1(I)} A</td><td>${In?In+' A':'—'}</td><td>${mm?tbLab(mm,S.sup.norma):'—'}</td></tr>`;}).join('')}</tbody></table></div><p class="hint" style="margin:10px 0 0;color:#475569">Breaker con 25 % de margen y cable de 10 m instalado en tubo empotrado.</p></details>`;
  $('#tbResBody').innerHTML=o;tbResTotals(R);
  tbPvDraw();
  $('#tbResBody').querySelectorAll('[data-qk]').forEach(el=>{el.addEventListener('input',()=>{S.quote=S.quote||{mo:0,otros:0,iva:0};S.quote[el.dataset.qk]=Math.max(0,num(el.value,0));tbResTotals();});el.addEventListener('change',()=>setTimeout(commit,0));});
  {const cb=$('#tbSimPdf');if(cb)cb.onchange=()=>{tbSimPdf=cb.checked;};}
  $('#tbDxf').onclick=()=>{if(dl)save('tablero.dxf',tbDxf(S),'Plano DXF descargado (ábrelo en AutoCAD, LibreCAD o similar).');};
  $('#tbCsv').onclick=()=>{if(dl)save('tablero-cuadro-de-cargas.csv',tbCsv(R,B),'Archivo CSV descargado (se abre en Excel).');};
  $('#tbResBody').querySelectorAll('[data-pk]').forEach(el=>{el.addEventListener('input',()=>{const v=num(el.value,0);if(v>0)S.prices[el.dataset.pk]=v;else delete S.prices[el.dataset.pk];tbResTotals();});el.addEventListener('change',()=>setTimeout(commit,0));});
  $('#tbResHead').innerHTML=`<h1 style="margin:0;font-size:22px">${esc(M.title)}</h1><p style="margin:2px 0 0;color:#475569">${esc(M.sub)}${M.inst?' · '+esc(M.inst):''}</p>`;}

/* resumen para la lista de proyectos */
function tbStats(st){const R=tbCalc(st);return {circ:R.cir.length,kw:fm(R.gen.P/1000,1),main:R.gen.d?R.gen.d.in+' A':'—',alerts:R.bad+R.warn,bad:R.bad};}
const tbThumbSafe=st=>{try{return tbThumb(st);}catch(e){return '';}};
