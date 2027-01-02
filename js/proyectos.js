/* ---------- proyectos ---------- */
const LSP='plano-proyectos-v1';
let curId=null,myId=null,myName='',UZ=null,migrTried=false,lastKey=null;
const store={mode:'local',ready:false,items:new Map(),db:null};
const itemJson=d=>typeof d.json==='string'?d.json:(d.state&&typeof d.state==='object'?JSON.stringify(d.state):null);
function itemState(it){try{return norm(JSON.parse(it.json));}catch(e){return null;}}
const kindP=st=>['rack','tablero','energia'].includes(st.kind)?st.kind:'plano';
function summary(st){
  return {kind:kindP(st),name:(st.meta.proj||st.meta.title||'Proyecto').slice(0,120),inst:(st.meta.inst||'').slice(0,140),code:(st.meta.code||'').slice(0,40),rev:(st.meta.rev||'').slice(0,20),
    stats:statsOf(st)};}
function statsOf(st){if(st.kind==='rack')return rkStats(st);if(st.kind==='tablero')return tbStats(st);if(st.kind==='energia')return enStats(st);const tt=id=>st.types.find(x=>x.id===id)||{};const rk=st.devs.filter(d=>tt(d.t).shape==='rack');
  return {devs:st.devs.length-rk.length+rk.reduce((a,r)=>a+(Array.isArray(r.items)?r.items.length:0),0),aps:st.devs.filter(d=>tt(d.t).cov).length,racks:rk.length,cables:st.cables.length,rooms:st.rooms.filter(r=>r.kind==='room').length,floors:st.floors};}
function localSave(){try{localStorage.setItem(LSP,JSON.stringify(Object.fromEntries(store.items)));}catch(e){}}
function localLoad(){
  try{store.items=new Map(Object.entries(JSON.parse(localStorage.getItem(LSP)||'{}')).filter(([,v])=>v&&typeof v.json==='string'));}catch(e){store.items=new Map();}
  if(!store.items.size){let st;try{const j=localStorage.getItem('plano-red-v2');st=j?norm(JSON.parse(j)):defaults();}catch(e){st=defaults();}
    st.meta.proj=st.meta.proj||'Colegio de prueba';store.items.set('principal',{json:JSON.stringify(st),...summary(st),updated:Date.now(),by:null});localSave();}
  store.ready=true;
}
async function storeSave(id,j,st){const data={json:j,...summary(st),updated:Date.now(),by:myId};store.items.set(id,data);
  if(store.mode==='db')await store.db.doc('proyectos/'+id).set(data);else localSave();}
async function storeRemove(id){if(store.mode==='db')await store.db.doc('proyectos/'+id).delete();store.items.delete(id);if(store.mode!=='db')localSave();}
function blankState(name,inst){const d=defaults0();d.v=3;d.floors=1;d.rooms=[];d.devs=[];d.cables=[];d.labels=[];
  const now=new Date(),MM=['Ene.','Feb.','Mar.','Abr.','May.','Jun.','Jul.','Ago.','Sep.','Oct.','Nov.','Dic.'];
  d.meta={...META0,proj:name,inst:inst||'',fecha:MM[now.getMonth()]+' '+now.getFullYear()};return norm(d);}
function openProject(id){
  if(curId===id)return true;
  const it=store.items.get(id);if(!it)return false;const st=itemState(it);if(!st)return false;
  if(curId&&hist[hi]!==lastJ){clearTimeout(saveT);flush();}
  curId=id;S=st;lastJ=it.json;hist=[JSON.stringify(S)];hi=0;sel=null;selPt=null;projOpen=false;draft=null;drag=null;vF='all';f3='all';rsel=null;rA=null;rMsg=null;bgEdit=false;bgM='';
  if(S.kind==='rack'){rSetTool('sel');renderAll();return true;}
  if(S.kind==='energia'){enView='ed';renderAll();return true;}
  if(S.kind==='tablero'){tbReset();tbView='ed';tbSim=false;renderAll();return true;}
  aF=Math.min(Math.max(aF,1),S.floors);setTool('sel');renderAll();return true;
}
let seenIdx=false;
function whoName(id){return new Promise(res=>{if(!UZ||!id)return res('');UZ.profiles([id]).then(ps=>res((ps[id]&&ps[id].name)||'')).catch(()=>res(''));});}
function onIndex(qs){
  const m=new Map();qs.docs.forEach(doc=>{const d=doc.data();if(!d)return;const j=itemJson(d);if(!j)return;m.set(doc.id,{...d,json:j});});
  const prev=store.items;
  if(seenIdx&&!qs.metadata.fromCache){
    for(const [id,it] of m){const p=prev.get(id);if(it.by&&it.by===myId)continue;
      if(!p){whoName(it.by).then(n=>toast(`${n||'Alguien'} creó el proyecto «${it.name||'Proyecto'}»`));}
      else if(p.json!==it.json&&id!==curId){whoName(it.by).then(n=>toast(`${n||'Alguien'} actualizó «${it.name||'Proyecto'}»`));}}
    for(const [id,p] of prev)if(!m.has(id)&&id!==curId)toast(`Se eliminó el proyecto «${p.name||'Proyecto'}»`);}
  if(!qs.metadata.fromCache)seenIdx=true;
  store.items=m;store.ready=true;
  if(qs.empty&&!qs.metadata.fromCache&&!migrTried&&!readOnly){migrTried=true;migrate();}
  if(curId){const it=m.get(curId);
    if(it&&it.json!==lastJ&&it.json!==hist[hi]&&!drag&&!draft){const st=itemState(it);
      if(st){S=st;lastJ=it.json;hist=hist.slice(0,hi+1);hist.push(JSON.stringify(S));hi=hist.length-1;if(sel&&!find(sel)[0])sel=null;renderAll();
        whoName(it.by).then(n=>{status(n?`Actualizado por ${n.split(/\s+/)[0]}`:'Proyecto actualizado','remote');toast(`${n||'Otra persona'} hizo cambios en este proyecto. Ya los estás viendo.`);});}}
    else if(it&&it.json===hist[hi])lastJ=it.json;}
  route(true);
}
async function migrate(){try{const g=await store.db.doc('plano/main').get();if(!g.exists)return;const j=itemJson(g.data()||{});if(!j)return;
  const st=norm(JSON.parse(j));st.meta.proj=st.meta.proj||'Colegio de prueba';
  const ex=await store.db.doc('proyectos/principal').get();if(ex.exists)return;await storeSave('principal',JSON.stringify(st),st);}catch(e){}}

/* ---------- inicio ---------- */
const thumbs=new Map();
function thumbSVG(it){if(thumbs.has(it.json))return thumbs.get(it.json);const st=itemState(it);let out='';
  if(st&&st.kind==='energia'){out=enThumb(st);}
  else if(st&&st.kind==='tablero'){out=tbThumbSafe(st);}
  else if(st&&st.kind==='rack'){if(st.devs.length){const bb=rkBBox(st),m=24;out=`<svg viewBox="${bb.x-m} ${bb.y-m} ${bb.w+m*2} ${bb.h+m*2}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Vista previa del conexionado" font-family="Inter, system-ui, sans-serif">${rkBody(st,true,null,null)}</svg>`;}}
  else if(st){const prev=S;S=st;try{if(S.rooms.length||S.devs.length){const bb=bbox(),m=24;out=`<svg viewBox="${bb.x-m} ${bb.y-m} ${bb.w+m*2} ${bb.h+m*2}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Vista previa del plano" font-family="Inter, system-ui, sans-serif">${planBody(true)}</svg>`;}}finally{S=prev;}}
  if(!out)out=`<svg viewBox="0 0 160 100" role="img" aria-label="Plano vacío"><rect x="20" y="16" width="120" height="68" rx="6" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="6 5"/><text x="80" y="55" text-anchor="middle" font-size="10" fill="#94a3b8" font-family="Inter, system-ui, sans-serif">Plano vacío</text></svg>`;
  thumbs.set(it.json,out);if(thumbs.size>200)thumbs.delete(thumbs.keys().next().value);return out;}
function ago(ms){if(!ms)return '';const s=(Date.now()-ms)/1000;if(s<60)return 'hace un momento';const m=s/60;if(m<60)return `hace ${Math.round(m)} min`;const h=m/60;if(h<24)return `hace ${Math.round(h)} h`;const d=h/24;if(d<30)return `hace ${Math.round(d)} día${Math.round(d)===1?'':'s'}`;return new Date(ms).toLocaleDateString('es-CO',{day:'numeric',month:'short',year:'numeric'});}
const canWrite=()=>!(store.mode==='db'&&readOnly);
function renderHome(){
  $('#hello').textContent=myName?`Bienvenido, ${myName.split(/\s+/)[0]}`:'Bienvenido';
  $('#newP').hidden=!canWrite();
  const all=[...store.items.entries()].map(([id,it])=>{const st=itemState(it);return {id,...it,kind:st?kindP(st):'plano',stats:st?statsOf(st):(it.stats||{devs:0,aps:0,racks:0,cables:0,floors:1})};});
  const last=all.slice().sort((a,b)=>(b.updated||0)-(a.updated||0))[0];
  $('#kpis').innerHTML=`<div class="kpi"><b>${all.length}</b><span>${all.length===1?'Proyecto':'Proyectos'}</span></div>`+
    (last?`<a class="kpi kl" href="#p-${esc(last.id)}"><span>Último editado</span><strong>${esc(last.name)}</strong><span>${esc(ago(last.updated))}</span></a>`:'');
  const q=$('#q').value.trim().toLowerCase();
  let list=all.filter(p=>!q||(p.name+' '+p.inst).toLowerCase().includes(q));
  list.sort($('#sort').value==='name'?(a,b)=>String(a.name).localeCompare(String(b.name),'es'):(a,b)=>(b.updated||0)-(a.updated||0));
  let o=canWrite()?`<button class="newc" type="button" id="newC"><b>+</b>Nuevo proyecto</button>`:'';
  if(!store.ready)o+=`<p class="empty">Cargando proyectos…</p>`;
  else if(!list.length)o+=`<p class="empty">${q?'Ningún proyecto coincide con la búsqueda.':'Aún no hay proyectos. Crea el primero.'}</p>`;
  for(const p of list){const href='#p-'+p.id,st=p.stats;
    o+=`<article class="pcard"><a class="thumb" href="${href}" aria-label="Abrir ${esc(p.name)}">${thumbSVG(p)}</a><div class="pbody">
      <h3><a href="${href}">${esc(p.name)}</a></h3>${p.inst?`<p class="pinst">${esc(p.inst)}</p>`:''}
      ${p.kind==='energia'?`<div class="chips"><span class="kind energia">Alimentación / solar</span>${p.code?`<span>${esc(p.code)}${p.rev?' · Rev. '+esc(p.rev):''}</span>`:''}${st.bad?`<span style="background:#fee2e2;border-color:#f87171;color:#991b1b">${st.bad} problema${st.bad>1?'s':''}</span>`:''}</div>
      <div class="pst"><div style="--c:#dc2626"><b>${st.kwh}</b><span>kWh/día</span></div><div style="--c:#f59e0b"><b>${st.pv}</b><span>kWp</span></div><div style="--c:#16a34a"><b>${st.bat}</b><span>kWh bat.</span></div><div style="--c:#2563eb"><b>${st.inv}</b><span>kW inv.</span></div></div>`:p.kind==='tablero'?`<div class="chips"><span class="kind tablero">Tablero eléctrico</span>${p.code?`<span>${esc(p.code)}${p.rev?' · Rev. '+esc(p.rev):''}</span>`:''}${st.bad?`<span style="background:#fee2e2;border-color:#f87171;color:#991b1b">${st.bad} problema${st.bad>1?'s':''}</span>`:''}</div>
      <div class="pst"><div style="--c:#f59e0b"><b>${st.circ}</b><span>Circuitos</span></div><div style="--c:#dc2626"><b>${st.kw}</b><span>kW</span></div><div style="--c:#2563eb"><b>${st.main}</b><span>General</span></div><div style="--c:#64748b"><b>${st.alerts}</b><span>Avisos</span></div></div>`:p.kind==='rack'?`<div class="chips"><span class="kind rack">Conexionado de rack</span>${p.code?`<span>${esc(p.code)}${p.rev?' · Rev. '+esc(p.rev):''}</span>`:''}${st.alerts?`<span style="background:#fee2e2;border-color:#f87171;color:#991b1b">${st.alerts} alerta${st.alerts>1?'s':''}</span>`:''}</div>
      <div class="pst"><div style="--c:#0F6E56"><b>${st.devs}</b><span>Equipos</span></div><div style="--c:#BA7517"><b>${st.used}/${st.tot}</b><span>Puertos</span></div><div style="--c:#1D9E75"><b>${st.links}</b><span>Patch cords</span></div><div style="--c:#64748b"><b>${st.points}</b><span>Puntos</span></div></div>`
      :`<div class="chips"><span class="kind plano">Plano de red</span>${p.code?`<span>${esc(p.code)}${p.rev?' · Rev. '+esc(p.rev):''}</span>`:''}<span>${st.floors} piso${st.floors==1?'':'s'}</span><span>${st.racks} rack${st.racks==1?'':'s'}</span></div>
      <div class="pst"><div style="--c:#ea580c"><b>${st.devs}</b><span><i style="background:#ea580c"></i>Equipos</span></div><div style="--c:#16a34a"><b>${st.aps}</b><span><i style="background:#16a34a"></i>AP</span></div><div style="--c:#dc2626"><b>${st.cables}</b><span><i style="background:#dc2626"></i>Cables</span></div><div style="--c:#64748b"><b>${st.rooms}</b><span><i style="background:#64748b"></i>Espacios</span></div></div>`}
      <p class="pupd">Editado ${esc(ago(p.updated))}<span data-by="${esc(p.by||'')}"></span></p>
      <div class="pact"><a class="btn pri" href="${href}">Abrir</a>${canWrite()?`<button class="btn" type="button" data-dup="${esc(p.id)}">Duplicar</button><button class="btn danger" type="button" data-del="${esc(p.id)}">Eliminar</button>`:''}</div></div></article>`;}
  $('#pgrid').innerHTML=o;
  const nc=$('#newC');if(nc)nc.onclick=openNew;
  if(UZ){const ids=[...new Set(list.map(p=>p.by).filter(Boolean))];if(ids.length)UZ.profiles(ids).then(ps=>{document.querySelectorAll('[data-by]').forEach(sp=>{const p=ps[sp.dataset.by];if(p&&p.name)sp.textContent=' por '+p.name;});}).catch(()=>{});}
}
$('#q').addEventListener('input',renderHome);$('#sort').addEventListener('change',renderHome);
$('#pgrid').addEventListener('click',async e=>{
  const dup=e.target.closest('[data-dup]'),del=e.target.closest('[data-del]');
  if(dup){const it=store.items.get(dup.dataset.dup);const st=it&&itemState(it);if(!st)return;st.meta.proj='Copia de '+(it.name||st.meta.title);const id=uid();
    try{await storeSave(id,JSON.stringify(st),st);location.hash='#p-'+id;}catch(er){status('No se pudo duplicar el proyecto');}}
  if(del){if(!del.dataset.ok){del.dataset.ok='1';del.textContent='¿Eliminar? Clic otra vez';setTimeout(()=>{if(del.isConnected){delete del.dataset.ok;del.textContent='Eliminar';}},4000);return;}
    const id=del.dataset.del,it0=store.items.get(id),bref=it0&&((itemState(it0)||{}).bg||{}).ref;try{await storeRemove(id);if(bref)bgGc(bref);if(curId===id)curId=null;renderHome();status('Proyecto eliminado');}catch(er){status('No se pudo eliminar el proyecto');}}
});
function fillTpl(){const k=$('#nfKind').value,same=[...store.items.entries()].filter(([,it])=>{const s=itemState(it);return s&&kindP(s)===k;});
  $('#nfTpl').innerHTML=(k==='energia'?'<option value="__en_asis">Asistente: me preguntan y la app lo arma (recomendado)</option>'+Object.entries(EN_PLANTILLAS).map(([v,t])=>`<option value="${v?'__en_'+v:''}">${t}</option>`).join(''):k==='tablero'?'<option value="__asis">Asistente: lo armo con mis salidas (recomendado)</option><option value="__csv">Tablero existente: pego o subo mi lista de circuitos</option><option value="__ej">Ejemplo: departamento con 9 circuitos</option><option value="">Tablero en blanco (general y diferencial)</option>':k==='rack'?'<option value="__ej">Ejemplo: MikroTik + switches + patch panel</option><option value="">Rack en blanco (solo el router)</option>':'<option value="__ej">Ejemplo: colegio con 2 pisos, racks y access points</option><option value="">Plano en blanco</option>')+same.map(([id,it])=>`<option value="${esc(id)}">Copia de: ${esc(it.name||'Proyecto')}</option>`).join('');}
function openNew(){
  $('#nfName').value='';$('#nfInst').value='';$('#nfCaja').value='riel';$('#nfMsg').textContent='';fillTpl();asShow();
  $('#modal').hidden=false;$('#nfName').focus();
}
function asShow(){$('#nfCajaL').hidden=$('#nfKind').value!=='tablero';
  const a=$('#nfAsis'),on=$('#nfKind').value==='tablero'&&$('#nfTpl').value==='__asis',c=$('#nfCsv'),oc=$('#nfKind').value==='tablero'&&$('#nfTpl').value==='__csv';a.hidden=!on;a.style.display=on?'flex':'none';
  {const e=$('#nfEn'),oe=$('#nfKind').value==='energia'&&$('#nfTpl').value==='__en_asis';e.hidden=!oe;e.style.display=oe?'flex':'none';if(oe)enAsVer();}c.hidden=!oc;c.style.display=oc?'flex':'none';}
$('#csFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('#csTxt').value=String(r.result).slice(0,60000);};r.readAsText(f);};
$('#nfKind').addEventListener('change',()=>{fillTpl();asShow();});$('#nfTpl').addEventListener('change',asShow);
$('#newP').onclick=openNew;
$('#nfCancel').onclick=()=>{$('#modal').hidden=true;};
$('#modal').addEventListener('keydown',e=>{if(e.key==='Escape'){$('#modal').hidden=true;}});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')$('#modal').hidden=true;});
$('#mForm').addEventListener('submit',async e=>{e.preventDefault();
  const name=$('#nfName').value.trim(),inst=$('#nfInst').value.trim(),tpl=$('#nfTpl').value;if(!name){$('#nfName').focus();return;}
  const kind=$('#nfKind').value;let st;
  if(kind==='energia'&&tpl==='__en_asis'){st=enAsistente(name,inst,enAsLeer());}
  else if(kind==='energia'&&(!tpl||tpl.startsWith('__en_')))st=blankEnergia(name,inst,tpl.slice(5));
  else if(tpl==='__asis'&&kind==='tablero'){const g=k=>+$('#as_'+k).value||0;st=tbAsistente(name,inst,{norma:$('#asNorma').value,sis:$('#asSis').value,area:+$('#as_area').value||0,luz:g('luz'),tom:g('tom'),coc:g('coc'),hum:g('hum'),lav:g('lav'),duc:g('duc'),hor:g('hor'),aac:g('aac'),veh:g('veh'),bom:g('bom'),res:g('res'),nev:g('nev')});}
  else if(tpl==='__csv'&&kind==='tablero'){if(!csDat){$('#nfMsg').textContent='Leyendo…';const ok=await csLeer();$('#nfMsg').textContent=ok?'Revisa la vista previa y pulsa de nuevo "Crear proyecto".':'';return;}
    const its=csDat.items.filter(x=>!x.off);if(!its.length){$('#nfMsg').textContent='Marca al menos un circuito.';return;}
    const R0=tbArmar(name,inst,{items:its,groups:csDat.groups,main:csDat.main,bad:[]},{norma:$('#csNorma').value,sis:$('#csSis').value,main:+$('#csMain').value||0,isc:+$('#csIsc').value||0});st=R0.st;if(R0.bad.length)toast(R0.bad[0]);csDat=null;csRender();}
  else if(tpl==='__ej'&&kind==='plano'){const d=defaults0();const now=new Date(),MM=['Ene.','Feb.','Mar.','Abr.','May.','Jun.','Jul.','Ago.','Sep.','Oct.','Nov.','Dic.'];d.meta={...META0,proj:name,inst:inst,fecha:MM[now.getMonth()]+' '+now.getFullYear()};st=norm(d);}
  else if(tpl==='__ej'&&kind==='tablero'){st=tbExample();st.meta.proj=name;st.meta.inst=inst||st.meta.inst;}
  else if(tpl==='__ej'){st=rackExample();st.meta.proj=name;st.meta.inst=inst;const now=new Date(),MM=['Ene.','Feb.','Mar.','Abr.','May.','Jun.','Jul.','Ago.','Sep.','Oct.','Nov.','Dic.'];st.meta.fecha=MM[now.getMonth()]+' '+now.getFullYear();}
  else if(tpl){const it=store.items.get(tpl);st=it&&itemState(it);if(!st){$('#nfMsg').textContent='No se pudo copiar ese proyecto.';return;}st.meta.proj=name;if(inst)st.meta.inst=inst;}
  else st=kind==='tablero'?blankTablero(name,inst):kind==='rack'?blankRack(name,inst):blankState(name,inst);
  if(kind==='tablero'&&$('#nfCaja').value==='ench')tbAEnch(st);
  const id=uid();$('#nfMsg').textContent='Creando…';
  try{await storeSave(id,JSON.stringify(st),st);$('#modal').hidden=true;location.hash='#p-'+id;}catch(er){$('#nfMsg').textContent='No se pudo crear el proyecto. Revisa tu permiso de edición.';}
});

/* ---------- rutas ---------- */
function show(home){$('#vHome').hidden=!home;$('#edBar').hidden=home;}
function hideEditors(){['#v2d','#v3d','#vRack','#vRackU','#vTab','#vTabRes','#vMando','#vAprende','#vPlano','#vEnergia','#vEnergiaRes'].forEach(q=>$(q).hidden=true);}
function route(fromIndex){
  const h=location.hash.slice(1),m=h.match(/^p-([a-z0-9]+)(-3d|-u|-s|-r|-m|-a|-p)?$/);
  const key=h+'|'+store.ready;
  if(fromIndex===true&&key===lastKey){if(!m)renderHome();return;}
  lastKey=key;
  if(!m){commit();show(true);hideEditors();if(R3)R3.run=false;renderHome();return;}
  if(!store.ready){show(true);hideEditors();renderHome();return;}
  if(!openProject(m[1])){show(true);hideEditors();renderHome();status('No se encontró ese proyecto; puede que lo hayan eliminado.');return;}
  commit();show(false);
  $('#tab4').hidden=$('#tab5').hidden=$('#tab6').hidden=$('#tab7').hidden=S.kind!=='tablero';
  if(S.kind==='energia'){hideEditors();if(R3)R3.run=false;enView=m[2]==='-r'?'res':'ed';
    $('#tab2').textContent='Diseño';$('#tab2').href='#p-'+curId;$('#tab3').textContent='Resumen y PDF';$('#tab3').href='#p-'+curId+'-r';
    $('#tab2').setAttribute('aria-current',enView==='ed'?'page':'false');$('#tab3').setAttribute('aria-current',enView==='res'?'page':'false');
    enRenderAll();return;}
  if(S.kind==='tablero'){hideEditors();if(R3)R3.run=false;tbView=m[2]==='-r'?'res':m[2]==='-m'?'mando':m[2]==='-a'?'aprende':m[2]==='-p'?'plano':'ed';tbSim=m[2]==='-s';
    [['#tab2','Tablero',''],['#tab3','Simulador','-s'],['#tab7','Plano de la casa','-p'],['#tab5','Comandos','-m'],['#tab4','Resumen y PDF','-r'],['#tab6','Aprende','-a']].forEach(([q,t,sf])=>{$(q).textContent=t;$(q).href='#p-'+curId+sf;$(q).setAttribute('aria-current',(tbView==='ed'&&!tbSim&&!sf||tbSim&&sf==='-s'||tbView==='res'&&sf==='-r'||tbView==='mando'&&sf==='-m'||tbView==='aprende'&&sf==='-a'||tbView==='plano'&&sf==='-p')?'page':'false');});
    $('#vTab').hidden=tbView!=='ed';$('#vTabRes').hidden=tbView!=='res';$('#vMando').hidden=tbView!=='mando';$('#vAprende').hidden=tbView!=='aprende';$('#vPlano').hidden=tbView!=='plano';if(tbView==='ed'||tbView==='res'){mdDemo=null;}if(tbView!=='mando'&&typeof mdReinicia==='function')mdReinicia();tbRenderAll();return;}
  if(S.kind==='rack'){hideEditors();if(R3)R3.run=false;const isU=m[2]==='-u';
    $('#tab2').textContent='Diagrama';$('#tab3').textContent='Vista del rack';$('#tab2').href='#p-'+curId;$('#tab3').href='#p-'+curId+'-u';
    $('#tab2').setAttribute('aria-current',isU?'false':'page');$('#tab3').setAttribute('aria-current',isU?'page':'false');
    $('#vRack').hidden=isU;$('#vRackU').hidden=!isU;
    if(isU){$('#rUpanel').appendChild(rPanel);rRenderU();rRenderPanel();}else{rcv.appendChild(rPanel);requestAnimationFrame(()=>{rFit();rRenderAll();});}
    return;}
  $('#vRack').hidden=true;$('#vRackU').hidden=true;$('#tab2').textContent='Plano 2D';$('#tab3').textContent='Vista 3D';
  const is3=m[2]==='-3d';
  $('#tab2').href='#p-'+curId;$('#tab3').href='#p-'+curId+'-3d';
  $('#v2d').hidden=is3;$('#v3d').hidden=!is3;
  $('#tab2').setAttribute('aria-current',is3?'false':'page');$('#tab3').setAttribute('aria-current',is3?'page':'false');
  if(is3){build3D();size3();setView(curV);Object.assign(cam,goal);if(R3&&!R3.run){R3.run=true;frame();}}
  else{if(R3)R3.run=false;requestAnimationFrame(()=>fit());}
}
window.addEventListener('hashchange',()=>route(false));
let lastW=0;new ResizeObserver(()=>{const w=cv.getBoundingClientRect().width;if(!w)return;if(lastW&&Math.abs(w-lastW)>40){lastW=w;fit();}else{lastW=w;render2D();}}).observe(cv);

