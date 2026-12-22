/* ---------- alimentación y solar: datos, editor, diagrama y hojas ---------- */
const EN_PLANTILLAS={cam:'Cámaras en un punto remoto (solo solar)',luz:'Iluminación exterior (solo solar)',casa:'Casa: solar + red con respaldo',resp:'Respaldo de rack o router (sin paneles)','':'En blanco'};
function enLoad(nombre,q,o){const x=EN_CARGAS.find(a=>a[0]===nombre)||EN_CARGAS[EN_CARGAS.length-1];
  return {id:uid(),n:x[0],w:x[1],q:q||1,h:x[2],tipo:x[3],surge:x[4],dist:20,crit:true,...o};}
function blankEnergia(name,inst,tpl){
  const now=new Date(),MM=['Ene.','Feb.','Mar.','Abr.','May.','Jun.','Jul.','Ago.','Sep.','Oct.','Nov.','Dic.'];
  const st={kind:'energia',v:1,meta:{proj:name||'',title:'Sistema de alimentación',sub:'Diagrama de principio y memoria de cálculo',code:'ALI-01',rev:'A',inst:inst||'',dir:'',elab:'',fecha:MM[now.getMonth()]+' '+now.getFullYear()},
    cfg:{sys:'aislado',ciudad:'Cali / Valle del Cauca',hsp:0,lat:null,lon:null,tmin:15,auton:2,hresp:4,cover:100,simul:1,vbat:0,chem:'lifepo4',batV:0,batAh:100,ctl:'auto',vmax:0,vac:120,tr:'auto',prio:'sbu',ext:true,lpv:10,lbat:1.5,lac:10,panel:{...EN_PANEL}},loads:[]};
  if(tpl==='cam')st.loads=[enLoad('Cámara IP PoE',4,{dist:40}),enLoad('Router / módem',1,{dist:2}),enLoad('Radioenlace PoE',1,{dist:15})];
  if(tpl==='luz'){st.loads=[enLoad('Luminaria LED 12 V 10 W',6,{dist:15})];}
  if(tpl==='casa'){Object.assign(st.cfg,{sys:'hibrido',auton:.5,ext:false,lpv:15,cover:100});st.loads=[enLoad('Bombillo LED 9 W',10),enLoad('Nevera',1),enLoad('Televisor',1),enLoad('Router / módem',1,{tipo:'ac'}),enLoad('Computador portátil',2),enLoad('Cargador de celular',4),enLoad('Ventilador',2),enLoad('Lavadora',1,{crit:false}),enLoad('Microondas',1,{crit:false})];}
  if(tpl==='resp'){Object.assign(st.cfg,{sys:'respaldo',ext:false});st.loads=[enLoad('NVR / DVR',1),enLoad('Switch PoE (consumo propio)',1),enLoad('Router / módem',1,{tipo:'ac'})];}
  return st;}
function normEnergia(d){
  const B=blankEnergia('','','');if(!d||typeof d!=='object')return B;
  const m=d.meta&&typeof d.meta==='object'?d.meta:{},s=d.cfg&&typeof d.cfg==='object'?d.cfg:{},o={kind:'energia',v:1,meta:{},cfg:{},loads:[]};
  for(const k in B.meta)o.meta[k]=str(m[k],B.meta[k],140);
  const rg=(v,def,a,b)=>Math.min(b,Math.max(a,num(v,def))),opt=(v,l,def)=>l.includes(v)?v:def,C=o.cfg,D=B.cfg;
  C.sys=EN_SYS[s.sys]?s.sys:D.sys;C.ciudad=str(s.ciudad,D.ciudad,60);C.hsp=s.hsp?rg(s.hsp,0,0,8):0;
  C.lat=s.lat===null||s.lat===undefined||s.lat===''?null:rg(s.lat,0,-90,90);C.lon=s.lon===null||s.lon===undefined||s.lon===''?null:rg(s.lon,0,-180,180);
  C.tmin=rg(s.tmin,D.tmin,-30,35);C.auton=rg(s.auton,D.auton,.1,10);C.hresp=rg(s.hresp,D.hresp,.25,72);C.cover=rg(s.cover,100,10,150);C.simul=rg(s.simul,1,.2,1);
  C.vbat=opt(num(s.vbat,0),[0,12,24,48],0);C.chem=EN_CHEM[s.chem]?s.chem:D.chem;C.batV=opt(num(s.batV,0),[0,12,12.8,24,25.6,48,51.2],0);C.batAh=rg(s.batAh,100,5,1000);
  C.ctl=opt(s.ctl,['auto','separado','integrado'],'auto');C.vmax=opt(num(s.vmax,0),[0,100,150,250,450,500,550,600,1000],0);C.vac=opt(num(s.vac,120),[120,208,220,240],120);
  C.tr=EN_TR[s.tr]?s.tr:'auto';C.prio=EN_PRIO[s.prio]?s.prio:'sbu';C.ext=s.ext===undefined?D.ext:!!s.ext;C.lpv=rg(s.lpv,10,1,200);C.lbat=rg(s.lbat,1.5,.3,30);C.lac=rg(s.lac,10,1,300);
  const p=s.panel&&typeof s.panel==='object'?s.panel:{};C.panel={w:rg(p.w,550,5,800),voc:rg(p.voc,49.9,5,80),vmp:rg(p.vmp,41.9,4,70),isc:rg(p.isc,13.9,.2,25),imp:rg(p.imp,13.1,.2,25),coef:rg(p.coef,.27,0,.6)};
  C.man={};if(s.man&&typeof s.man==='object')Object.entries(s.man).slice(0,80).forEach(([k,v])=>{if(!/^[a-z0-9_]{1,24}$/.test(k)||!v)return;const m={};if(EN_FUS.includes(v.f)||EN_BRAC.includes(v.f))m.f=v.f;if(EN_CAL.some(x=>x[1]===v.cal))m.cal=v.cal;if(m.f||m.cal)C.man[k]=m;});
  o.loads=(Array.isArray(d.loads)?d.loads:[]).filter(Boolean).slice(0,60).map(l=>({id:String(l.id||uid()),n:str(l.n,'Carga',60),w:rg(l.w,10,0,100000),q:Math.round(rg(l.q,1,0,500)),h:rg(l.h,24,0,24),tipo:EN_TIPO[l.tipo]?l.tipo:'ac',surge:rg(l.surge,1,1,10),dist:rg(l.dist,20,0,1000),crit:l.crit!==false}));
  return o;}
const enN=(v,d)=>Number(v||0).toLocaleString('es-CO',{maximumFractionDigits:d||0});
function enStats(st){const R=enCalc(st);return {kwh:enN(R.Eall/1000,2),pv:R.pv?enN(R.pv.W/1000,2):'—',bat:R.bat?enN(R.bat.kWh,1):'—',inv:R.inv?enN(R.inv/1000,1):'—',bad:R.nbad,alerts:R.nbad+R.nwarn};}

/* ---------- diagrama de principio ---------- */
function enDiagrama(st,R){
  const c=st.cfg,N=[],E=[];
  const node=(id,col,row,color,titulo,l1,l2)=>N.push({id,x:14+col*262,y:14+row*150,color,titulo,l1,l2:l2||''});
  const cab=n=>{const k=R.cab.find(x=>x.n.startsWith(n));return k?k.nom:'';};
  const edge=(a,b,txt,color)=>E.push({a,b,txt,color:color||'#dc2626'});
  const inv=R.hayInv||R.sys==='inyeccion'&&R.inv,integ=R.integ||R.sys==='inyeccion';
  if(R.pv){node('pv',0,0,'#f59e0b','Paneles solares',`${R.pv.n} × ${c.panel.w} W = ${enN(R.pv.W)} Wp`,`${R.pv.np} rama(s) de ${R.pv.ns} en serie · ${enN(R.pv.Voc)} V`);
    node('pdc',1,0,'#64748b','Protecciones DC',R.pv.np>2?'Fusibles, seccionador y DPS':'Seccionador y DPS',`${enN(R.pv.Isc,1)} A de cortocircuito`);edge('pv','pdc','');}
  if(R.pv&&!integ){node('reg',2,0,'#7c3aed','Controlador MPPT',`${R.pv.nreg>1?R.pv.nreg+' × ':''}${R.pv.reg} A · ${R.vbat} V`,`Entrada hasta ${R.pv.vmax} V`);edge('pdc','reg',cab('Paneles'));}
  if(R.bat){node('bat',1,1,'#16a34a','Baterías '+R.vbat+' V',`${R.bat.n} de ${R.bat.unidad}`,`${enN(R.bat.kWh,1)} kWh · ${EN_CHEM[c.chem].n}`);
    node('bus',2,1,'#64748b','Fusible y barra DC',`Fusible ${R.tramos.bat.f} A`,'Seccionador de batería');edge('bat','bus','');if(R.pv&&!integ)edge('reg','bus',cab('Controlador'));}
  if(inv){node('inv',3,integ&&R.sys==='inyeccion'?0:1,'#2563eb',R.sys==='inyeccion'?'Inversor a red':R.integ?'Inversor híbrido':R.invCarga?'Inversor/cargador':'Inversor',`${enN(R.inv)} W · ${c.vac} V AC`,R.integ?'MPPT + cargador incluidos':'');
    if(R.bat)edge('bus','inv',cab('Baterías'));if(R.pv&&integ)edge('pdc','inv',cab('Paneles'),'#dc2626');}
  if(R.dc.length){const q=R.dc.reduce((a,x)=>a+x.l.q,0);node('dc',2,2,'#0891b2','Cargas DC',`${q} equipo(s) · ${enN(R.Pdc)} W`,R.conv.length?'Con convertidor / switch PoE':'Fusible por salida');edge('bus','dc','');}
  if(R.tr)node('tr',3,2,'#ea580c',R.tr==='ats'?'ATS + bypass':R.tr==='manual'?'Conmutador 1-0-2':'Bypass 1-0-2','Red / inversor','Fase y neutro');
  if(R.conRed&&R.L.length){const col=R.tr?1:R.sys==='inyeccion'?3:1,row=R.tr?2:R.sys==='inyeccion'?1:2;
    node('red',col,R.sys==='inyeccion'?2:row+(R.tr?1:0),'#0f172a','Red pública',`${c.vac} V · medidor`,'Breaker y DPS');
    if(R.tr){edge('red','tr','','#0f172a');if(R.invCarga)edge('red','inv','Carga batería','#0f172a');else if(R.bat)edge('red','bus','Cargador '+R.cargador+' A','#0f172a');}else if(R.sys!=='inyeccion'&&R.bat)edge('red','bus','Cargador '+R.cargador+' A','#0f172a');}
  if(inv){const ess=R.sys!=='inyeccion'&&R.back.length<R.L.length;node('load',3,R.sys==='inyeccion'?1:3,'#334155',R.sys==='inyeccion'?'Tablero de la casa':ess?'Tablero de esenciales':'Tablero de cargas AC',R.sys==='inyeccion'?`${enN(R.Pall)} W conectados`:`${enN(R.Pac)} W · pico ${enN(R.Psurge)} W`,'Breakers y diferencial');
    if(R.sys==='inyeccion'){N.find(n=>n.id==='load').y=14+150;edge('inv','load',cab('Inversor'),'#2563eb');edge('red','load','','#0f172a');}
    else if(R.tr){edge('inv','tr','','#2563eb');edge('tr','load',cab('Inversor'),'#2563eb');}else edge('inv','load',cab('Inversor'),'#2563eb');}
  if(R.tr){const ess=R.back.length<R.L.length;if(ess){node('noess',2,3,'#94a3b8','Cargas no esenciales','Directo de la red','Se apagan si no hay luz');edge('red','noess','','#0f172a');}}
  if(!N.length)return {w:1062,h:80,s:'<text x="14" y="44" font-size="15" fill="#475569">Agrega cargas para ver el diagrama.</text>'};
  const W=236,H=96,by=Object.fromEntries(N.map(n=>[n.id,n]));let s='',lab='';
  E.forEach(e=>{const a=by[e.a],b=by[e.b];if(!a||!b)return;let pts,tx,ty;
    if(a.y===b.y){const r=b.x>a.x,x1=r?a.x+W:a.x,x2=r?b.x:b.x+W,y=a.y+H/2;pts=[[x1,y],[x2,y]];tx=(x1+x2)/2;ty=y-6;
      if(Math.abs(b.x-a.x)>300){pts=[[a.x+W/2,a.y+H],[a.x+W/2,a.y+H+24],[b.x+W/2,a.y+H+24],[b.x+W/2,b.y+H]];tx=(a.x+b.x+W)/2;ty=a.y+H+20;}}
    else if(a.x===b.x){const d=b.y>a.y,x=a.x+W/2,y1=d?a.y+H:a.y,y2=d?b.y:b.y+H;pts=[[x,y1],[x,y2]];tx=x;ty=(y1+y2)/2+4;}
    else{const d=b.y>a.y,ym=d?b.y-27:b.y+H+27;pts=[[a.x+W*(e.b==='inv'?.8:.5),d?a.y+H:a.y],[a.x+W*(e.b==='inv'?.8:.5),ym],[b.x+W*(e.a==='red'?.75:.35),ym],[b.x+W*(e.a==='red'?.75:.35),d?b.y:b.y+H]];tx=(pts[1][0]+pts[2][0])/2;ty=ym-5;}
    s+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${e.color}" stroke-width="3" stroke-linejoin="round"/><circle cx="${pts[pts.length-1][0]}" cy="${pts[pts.length-1][1]}" r="5" fill="${e.color}"/>`;
    if(e.txt){const w=e.txt.length*6.4+12;lab+=`<rect x="${tx-w/2}" y="${ty-12}" width="${w}" height="17" rx="5" fill="#fff" stroke="#e2e8f0"/><text x="${tx}" y="${ty}" text-anchor="middle" font-size="11" font-weight="600" fill="#0f172a">${esc(e.txt)}</text>`;}});
  N.forEach(n=>{s+=`<rect x="${n.x}" y="${n.y}" width="${W}" height="${H}" rx="12" fill="#fff" stroke="${n.color}" stroke-width="2"/><rect x="${n.x}" y="${n.y}" width="${W}" height="30" rx="12" fill="${n.color}"/><rect x="${n.x}" y="${n.y+18}" width="${W}" height="12" fill="${n.color}"/>
    <text x="${n.x+W/2}" y="${n.y+20}" text-anchor="middle" font-size="13.5" font-weight="700" fill="#fff">${esc(n.titulo)}</text><text x="${n.x+W/2}" y="${n.y+56}" text-anchor="middle" font-size="12.5" font-weight="600" fill="#0f172a">${esc(n.l1)}</text><text x="${n.x+W/2}" y="${n.y+78}" text-anchor="middle" font-size="11.5" fill="#475569">${esc(n.l2)}</text>`;});
  return {w:1062,h:Math.max(...N.map(n=>n.y))+H+44,s:s+lab};}
const enSvg=(st,R)=>{const g=enDiagrama(st,R);return `<svg viewBox="0 0 ${g.w} ${g.h}" width="100%" style="min-width:760px;display:block" role="img" aria-label="Diagrama del sistema de alimentación" font-family="Inter, system-ui, sans-serif">${g.s}</svg>`;};
function enThumb(st){const g=enDiagrama(st,enCalc(st));return `<svg viewBox="0 0 ${g.w} ${g.h}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Vista previa del sistema" font-family="Inter, system-ui, sans-serif">${g.s}</svg>`;}

/* ---------- pantalla ---------- */
const EN_GLOS=[['Vatio (W)','Lo que consume un equipo en un instante.'],['kWh','Energía gastada: 1.000 W durante 1 hora.'],['Autonomía','Cuántos días aguantan las baterías sin sol ni red.'],['Controlador MPPT','El que carga las baterías con los paneles sin dañarlas.'],['Inversor','Convierte la energía de la batería en corriente de enchufe (120 V).'],['PoE','El cable de red lleva también la energía a la cámara o antena.'],['Bypass','Un camino para saltarse el inversor y seguir con la red mientras se repara.'],['ATS','Interruptor que cambia solo de una fuente a otra.'],['DPS','Protege contra rayos y picos de voltaje.'],['Diferencial','Corta la luz si hay una fuga que puede electrocutar.']];
let enVista='tab';
$('#enVistas').onclick=e=>{const b=e.target.closest('[data-v]');if(b){enVista=b.dataset.v;enResultados();}};
let enView='ed',enMas=false,enT=0;
$('#enGlos').innerHTML=EN_GLOS.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
function enResumen(R){const k=(t,v,s)=>`<div class="kpi"><b>${v}</b><span>${t}</span>${s?`<span>${s}</span>`:''}</div>`;
  return k('Consumo por día',enN(R.Eall/1000,2)+' kWh',`${enN(R.Pall)} W conectados`)+(R.pv?k('Paneles',R.pv.n+' × '+R.c.panel.w+' W',`${enN(R.pv.area,1)} m² · incl. ${R.tilt}° al ${R.rumbo}`):'')+
    (R.bat?k('Banco de baterías',enN(R.bat.kWh,1)+' kWh',`${R.vbat} V · dura ${R.bat.horas>=48?enN(R.bat.horas/24,1)+' días':enN(R.bat.horas,1)+' h'} sin sol ni red`):'')+
    (R.inv?k('Inversor',enN(R.inv)+' W',R.integ?'híbrido':''):R.pv&&R.pv.reg?k('Controlador',(R.pv.nreg>1?R.pv.nreg+' × ':'')+R.pv.reg+' A','MPPT'):'');}
const enAlertas=(R,btn)=>R.al.map((a,i)=>`<div class="enal ${a.lv}">${a.lv==='bad'?'⛔':a.lv==='warn'?'⚠️':'ℹ️'} <div><b>${esc(a.t)}</b>${a.s?`<div>Solución: ${esc(a.s)}</div>`:''}${btn&&a.fx&&canWrite()?`<button class="btn" type="button" data-fx="${i}">🔧 ${esc(a.fx.lab)}</button>`:''}</div></div>`).join('')||'<div class="enal ok">✅ <span>Sin problemas.</span></div>';

/* arreglos de un clic: siempre se muestra qué cambia antes de aplicar */
function enFix(st,f){
  if(f.op==='critall')st.loads.forEach(l=>{l.crit=true;});
  else if(f.op==='tipo'){const l=st.loads.find(x=>x.id===f.id);if(l)l.tipo=f.v;}
  else if(f.op==='manF'||f.op==='manC'){const m=st.cfg.man[f.id];if(m)delete m[f.op==='manF'?'f':'cal'];}
  else st.cfg[f.op]=f.v;
  return normEnergia(st);}
/* aplica uno tras otro los arreglos de lo rojo y amarillo (no cambia el tipo de sistema ni cómo se alimenta un equipo) */
function enFixTodo(st){let n=0;for(let i=0;i<20;i++){const a=enCalc(st).al.find(x=>x.fx&&x.lv!=='info'&&x.fx.op!=='tipo');if(!a)break;const antes=JSON.stringify(st);st=enFix(st,a.fx);if(JSON.stringify(st)===antes)break;n++;}return {st,n};}
function enFixDiff(f){
  const foto=st=>{const R=enCalc(st),o={'Sistema':EN_SYS[R.sys],'Voltaje del banco':R.bat?R.vbat+' V':'—','Baterías':R.bat?`${R.bat.n} de ${R.bat.unidad}`:'—','Paneles':R.pv?`${R.pv.n} (${R.pv.np} rama(s) de ${R.pv.ns})`:'—','Controlador':R.pv&&R.pv.reg?`${R.pv.nreg} × ${R.pv.reg} A`:'—','Inversor':R.inv?enN(R.inv)+' W':'—','Entrada solar máxima':R.pv?R.pv.vmax+' V':'—','Días de autonomía':R.bat&&R.sys!=='respaldo'?enN(st.cfg.auton,2):'—'};
    R.cab.forEach(k=>{o['Cable '+k.n]=k.nom;o['Protección '+k.n]=k.f+' A';});R.dc.forEach(x=>{if(x.f){o['Cable a '+x.l.n]=x.txt;o['Fusible de '+x.l.n]=x.f+' A';}});st.loads.forEach(l=>{o[l.n+': alimentación']=EN_TIPO[l.tipo];o[l.n+': esencial']=l.crit?'sí':'no';});return o;};
  const a=foto(S),b=foto(f.op==='todo'?enFixTodo(clone(S)).st:enFix(clone(S),f));
  return [...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>a[k]!==b[k]).map(k=>`${k}: ${a[k]||'—'} → ${b[k]||'—'}`);}
function enAsk(a){const L=enFixDiff(a.fx),ov=document.createElement('div');ov.className='modal';ov.style.zIndex=90;
  ov.innerHTML=`<div class="card" role="dialog" aria-modal="true" style="max-width:520px;width:100%;max-height:85vh;overflow:auto;color:#0f172a"><div class="ctitle">SOLUCIÓN SUGERIDA</div><h3 style="margin:0 0 6px">${esc(a.fx.lab)}</h3><p style="margin:0 0 10px;color:#475569;font-size:14px">${esc(a.t)}</p><b style="font-size:13px">Esto es lo que va a cambiar:</b>${L.length?`<ul style="margin:6px 0 0;padding-left:20px;font-size:14px">${L.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p style="margin:6px 0 0;font-size:14px">Nada: ya está así.</p>'}<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:16px"><button class="btn pri" type="button" data-a="ok"${L.length?'':' disabled'}>Aceptar y aplicar</button><button class="btn" type="button" data-a="no">Cancelar</button></div></div>`;
  const close=()=>{ov.remove();document.removeEventListener('keydown',kd);},kd=e=>{if(e.key==='Escape')close();};
  ov.addEventListener('click',e=>{if(e.target===ov||e.target.dataset.a==='no')close();else if(e.target.dataset.a==='ok'){close();S=a.fx.op==='todo'?enFixTodo(S).st:enFix(S,a.fx);commit();toast('Listo. Si no era lo que querías, usa Deshacer.');}});
  document.addEventListener('keydown',kd);document.body.appendChild(ov);ov.querySelector('[data-a=no]').focus();}

/* guía para quien no sabe: en qué va y qué sigue */
function enPasos(R){
  const c=R.c,graves=R.nbad+R.nwarn;
  const p=[[R.L.length>0,'Di qué vas a alimentar','Agrega cada equipo y cuántos son. Si no está en la lista, usa «Otro equipo».'],
    [R.L.length>0,'Revisa vatios y horas','Los valores son típicos. Los vatios vienen en la etiqueta del equipo o de su cargador; si solo dice voltios y amperios, multiplícalos.'],
    [true,'Escoge de dónde toma la energía',`Ahora: ${EN_SYS[c.sys]}. Si hay luz en el sitio y quieres que no se apague nada, usa «Solar + red» o «Respaldo».`]];
  if(R.conPv)p.push([c.hsp>0||c.lat!==null,'Ubica el sitio (opcional, mejora el cálculo)','Elige la zona. Con «Usar mi ubicación» (estando allá) salen la inclinación y el enlace al mapa solar.']);
  p.push([R.L.length>0&&!graves,graves?`Resuelve ${graves} problema(s)`:'Sin problemas pendientes','Abajo, en «Problemas y soluciones». Los que tienen 🔧 los arregla la app.'],
    [false,'Antes de comprar','Compara con las fichas técnicas de los equipos reales y copia los datos del panel en «Ajustes avanzados».'],
    [false,'Entrega al instalador','Descarga el PDF en «Resumen y PDF». Debe instalarlo alguien con matrícula.']);
  return '<ol class="enpasos">'+p.map(([ok,t,d])=>`<li class="${ok?'ok':''}"><b>${ok?'✅ ':''}${esc(t)}</b><span>${esc(d)}</span></li>`).join('')+'</ol>';}

/* asistente: preguntas sencillas y la app arma el primer diseño */
const EN_ASK=[['cam','Cámaras','Cámara IP PoE'],['ptz','Cámaras que giran (PTZ)','Cámara PTZ PoE'],['nvr','Grabador de cámaras (NVR/DVR)','NVR / DVR'],['rou','Router o módem','Router / módem'],['rad','Antenas de radioenlace','Radioenlace PoE'],['ref','Reflectores','Reflector LED 50 W'],['bom','Bombillos','Bombillo LED 9 W'],['nev','Neveras','Nevera'],['tv','Televisores','Televisor'],['pc','Computadores','Computador portátil'],['ven','Ventiladores','Ventilador'],['agua','Bombas de agua','Bomba de agua 1/2 HP'],['por','Motor de portón','Motor de portón']];
function enAsistente(name,inst,o){
  const st=blankEnergia(name,inst,''),c=st.cfg;
  c.sys=o.red==='no'?'aislado':o.quiere==='ahorrar'?'inyeccion':o.sol==='no'?'respaldo':'hibrido';
  c.ciudad=o.ciudad||c.ciudad;c.ext=o.donde==='fuera';
  if(o.aguante){c.auton=Math.max(.1,o.aguante/24);c.hresp=o.aguante;}
  if(o.dist>0){c.lac=Math.min(300,o.dist);}
  EN_ASK.forEach(([k,,n])=>{const q=Math.round(o.q[k]||0);/* la distancia es la de lo que suele quedar lejos; lo demás está junto al gabinete */
    if(q>0)st.loads.push(enLoad(n,q,{dist:['cam','ptz','rad','ref'].includes(k)&&o.dist>0?o.dist:2}));});
  return normEnergia(st);}
$('#enAsQ').innerHTML=EN_ASK.map(([k,t])=>`<label>${t}<input type="number" id="ea_${k}" min="0" max="200" value="0"></label>`).join('');
$('#eaCiudad').innerHTML=EN_CIUDADES.map(([n])=>`<option>${esc(n)}</option>`).join('');
const enAsLeer=()=>({red:$('#eaRed').value,quiere:$('#eaQuiere').value,sol:$('#eaSol').value,aguante:+$('#eaHoras').value||0,ciudad:$('#eaCiudad').value,donde:$('#eaDonde').value,dist:+$('#eaDist').value||0,q:Object.fromEntries(EN_ASK.map(([k])=>[k,+$('#ea_'+k).value||0]))});
/* las preguntas que no aplican se esconden */
function enAsVer(){const red=$('#eaRed').value==='si',ah=red&&$('#eaQuiere').value==='ahorrar';$('#eaQuiereL').hidden=!red;$('#eaSolL').hidden=!red||ah;$('#eaHorasL').hidden=ah;}
['#eaRed','#eaQuiere'].forEach(q=>$(q).addEventListener('change',enAsVer));
function enForm(){
  const c=S.cfg,R0=c.sys,bat=R0!=='inyeccion',pv=R0!=='respaldo',red=R0!=='aislado',ro=canWrite()?'':' disabled';
  const sel=(k,t,opts,v)=>`<label class="f">${t}<select id="en-${k}" data-c="${k}">${opts.map(([a,b])=>`<option value="${esc(a)}"${String(a)===String(v===undefined?c[k]:v)?' selected':''}>${esc(b)}</option>`).join('')}</select></label>`;
  const inp=(k,t,v,o)=>`<label class="f">${t}<input type="number" id="en-${k.replace('.','-')}" data-c="${k}" value="${v===null?'':v}" step="any" ${o||''}></label>`;
  $('#enCfg').innerHTML=`<div class="ctitle">1 · EL SISTEMA</div>
    ${sel('sys','¿De dónde toma la energía?',Object.entries(EN_SYS))}
    ${pv?`${sel('ciudad','Zona (horas de sol)',EN_CIUDADES.map(([n,h])=>[n,n+' · '+enN(h,1)+' h']))}
    <div class="row">${inp('lat','Latitud (opcional)',c.lat,'placeholder="3,45"')}${inp('lon','Longitud (opcional)',c.lon,'placeholder="-76,53"')}</div>
    <div class="row"><button class="btn" type="button" id="enGeo">📍 Usar mi ubicación</button>${c.lat!==null&&c.lon!==null?`<a class="btn" target="_blank" rel="noopener" href="https://globalsolaratlas.info/map?c=${c.lat},${c.lon},11&s=${c.lat},${c.lon}&m=site">Ver sol en el mapa</a>`:''}</div>
    ${inp('hsp','Horas de sol pico reales (opcional, reemplaza la zona)',c.hsp||null,'min="0" max="8"')}`:''}
    ${R0==='respaldo'?inp('hresp','Horas de respaldo cuando se va la luz',c.hresp,'min="0.25"'):bat?inp('auton','Días de autonomía (sin sol'+(red?' ni red':'')+')',c.auton,'min="0.1"'):''}
    ${bat?sel('chem','Tipo de batería',Object.entries(EN_CHEM).map(([a,b])=>[a,b.n])):''}
    ${red&&bat?sel('tr','Cambio entre red e inversor (bypass / transferencia)',Object.entries(EN_TR))+sel('prio','Prioridad de energía',Object.entries(EN_PRIO)):''}
    <details id="enMas"${enMas?' open':''}><summary>Ajustes avanzados (opcionales)</summary><div class="enadv">
    ${bat?`<div class="row">${sel('vbat','Voltaje del banco',[[0,'Automático'],[12,'12 V'],[24,'24 V'],[48,'48 V']])}${inp('batAh','Ah de cada batería',c.batAh,'min="5"')}</div>
    ${sel('batV','Voltaje de cada batería',[[0,'Normal según el tipo'],[12,'12 V'],[12.8,'12,8 V'],[24,'24 V'],[25.6,'25,6 V'],[48,'48 V'],[51.2,'51,2 V']])}`:''}
    ${pv&&bat?sel('ctl','Controlador',[['auto','Automático'],['separado','MPPT separado'],['integrado','Dentro del inversor (híbrido)']]):''}
    ${pv?sel('vmax','Voltaje máximo de entrada solar',[[0,'Automático'],[100,'100 V'],[150,'150 V'],[250,'250 V'],[450,'450 V'],[500,'500 V'],[550,'550 V'],[600,'600 V'],[1000,'1000 V']]):''}
    <div class="row">${sel('vac','Voltaje AC',[[120,'120 V'],[208,'208 V'],[220,'220 V'],[240,'240 V']])}${inp('simul','Uso simultáneo (0,2 a 1)',c.simul,'min="0.2" max="1"')}</div>
    ${pv?`<div class="row">${inp('cover','% del consumo que cubre el sol',c.cover,'min="10" max="150"')}${inp('tmin','Temperatura mínima °C',c.tmin)}</div>
    <h3>Panel (copia la ficha técnica)</h3><div class="row">${inp('panel.w','Potencia W',c.panel.w)}${inp('panel.voc','Voc (V)',c.panel.voc)}${inp('panel.vmp','Vmp (V)',c.panel.vmp)}${inp('panel.isc','Isc (A)',c.panel.isc)}${inp('panel.imp','Imp (A)',c.panel.imp)}${inp('panel.coef','Coef. Voc %/°C',c.panel.coef)}</div>`:''}
    <h3>Distancias (m)</h3><div class="row">${pv?inp('lpv','Paneles → equipo',c.lpv):''}${bat?inp('lbat','Batería → equipo',c.lbat):''}${inp('lac','Salida AC → tablero',c.lac)}</div>
    <label class="ck"><input type="checkbox" id="en-ext" data-c="ext"${c.ext?' checked':''}> El gabinete va a la intemperie</label></div></details>`;
  const ess=red&&bat;
  $('#enLoads').innerHTML=`<div class="ctitle">2 · QUÉ SE VA A ALIMENTAR</div>
    <div class="enadd"><select id="enAddSel" aria-label="Equipo para agregar">${EN_CARGAS.map(a=>`<option>${esc(a[0])}</option>`).join('')}</select><button class="btn pri" type="button" id="enAdd">+ Agregar</button></div>
    ${S.loads.map(l=>{const f=(k,t,o)=>`<label class="f">${t}<input type="number" id="en-${l.id}-${k}" data-l="${k}" value="${l[k]}" step="any" min="0" ${o||''}></label>`;
      return `<div class="enload" data-id="${esc(l.id)}"><div class="enh"><input type="text" id="en-${l.id}-n" data-l="n" value="${esc(l.n)}" aria-label="Nombre"><button class="btn" type="button" data-del="1" aria-label="Quitar ${esc(l.n)}">✕</button></div>
      <div class="eng">${f('q','Cantidad')}${f('w','W c/u')}${f('h','Horas/día','max="24"')}<label class="f">Tipo<select id="en-${l.id}-tipo" data-l="tipo">${Object.entries(EN_TIPO).map(([a,b])=>`<option value="${a}"${l.tipo===a?' selected':''}>${b}</option>`).join('')}</select></label>
      ${l.tipo==='ac'?f('surge','Pico arranque ×','max="10"'):f('dist','Distancia m')}</div>
      ${ess?`<label class="ck"><input type="checkbox" id="en-${l.id}-crit" data-l="crit"${l.crit?' checked':''}> Esencial (sigue prendido sin luz)</label>`:''}</div>`;}).join('')||'<p class="hint">Aún no hay equipos. Elige uno arriba; si no está, usa «Otro equipo» y cambia el nombre y los vatios.</p>'}
    <p class="hint">Los vatios y horas son típicos: cámbialos por los de la ficha o la etiqueta de tu equipo.</p>
    <details id="enVA"><summary>¿La etiqueta no dice los vatios?</summary><div class="row"><label class="f">Voltios (V)<input type="number" id="enV" min="0" step="any"></label><label class="f">Amperios (A)<input type="number" id="enA" min="0" step="any"></label></div><p id="enVAr" style="margin:6px 0 0;font-size:14px">Escribe los dos y te digo los vatios.</p></details>`;
  $('#enVA').oninput=()=>{const w=(+$('#enV').value||0)*(+$('#enA').value||0);$('#enVAr').textContent=w?`Son ${enN(w,1)} W (máximo de la etiqueta; el consumo real suele ser menor).`:'Escribe los dos y te digo los vatios.';};
  if(ro)$('#vEnergia').querySelectorAll('input,select,#enAdd,[data-del],#enGeo').forEach(e=>e.disabled=true);
  $('#enAdd').onclick=()=>{S.loads.push(enLoad($('#enAddSel').value));commit();};
  $('#enAddSel').value=enPick;$('#enAddSel').onchange=e=>{enPick=e.target.value;};
  $('#enMas').ontoggle=e=>{enMas=e.target.open;};
  const g=$('#enGeo');if(g)g.onclick=()=>{if(!navigator.geolocation){toast('Este equipo no permite leer la ubicación; escríbela a mano.');return;}
    navigator.geolocation.getCurrentPosition(p=>{S.cfg.lat=Math.round(p.coords.latitude*1e4)/1e4;S.cfg.lon=Math.round(p.coords.longitude*1e4)/1e4;commit();},()=>toast('No se pudo leer la ubicación; escríbela a mano.'));};
}
let enPick=EN_CARGAS[0][0];
/* plano de cableado: tocar un cable, su número o un aparato resalta las conexiones */
let enVer=1;
function enPlano(R){
  const fr=enVista!=='dia',cab=enVista==='cab',g=cab?enFrente(S,R):fr?enTablero(S,R):null,box=$('#enDiag'),info=$('#enInfo');
  box.innerHTML=fr?`<svg viewBox="0 0 ${g.w} ${g.h}" width="100%" style="min-width:${Math.round(g.w*.85*enVer)}px;width:${enVer*100}%;display:block" role="img" aria-label="${cab?'Plano de cableado del tablero':'Vista de frente del tablero'}" font-family="Inter, system-ui, sans-serif">${g.s}</svg>`:enSvg(S,R);
  document.querySelectorAll('#enVistas button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===enVista));
  $('#enZoom').hidden=!fr;$('#enCables').innerHTML='';info.textContent='';
  if(!fr||!R.L.length)return;
  if(!cab){info.textContent='Toca un aparato para saber para qué sirve.';
    box.querySelectorAll('.enit').forEach(el=>{const d=g.items[+el.dataset.i],ver=()=>{info.textContent=`${d.t} ${d.k==='bat'?'':d.l.join(' ')}: ${d.i}`;};el.onclick=ver;el.onkeydown=e=>{if(e.key==='Enter')ver();};});return;}
  info.textContent='Toca un cable, un número o un aparato para resaltar sus conexiones.';
  const ws=[...box.querySelectorAll('.enw')];
  const ver=ns=>{ws.forEach(e=>{e.style.opacity=!ns||ns.includes(+e.dataset.n)?'':'0.08';});};
  const cable=c=>`Cable ${c.n} · ${c.col} · ${c.cal}: de ${c.de} a ${c.a}.`;
  let sel='';const pick=(k,ns,t)=>{sel=sel===k?'':k;ver(sel?ns:null);info.textContent=sel?t:'Toca un cable, un número o un aparato para resaltar sus conexiones.';};
  ws.forEach(e=>e.onclick=()=>{const c=g.cables[+e.dataset.n-1];pick('w'+c.n,[c.n],cable(c));});
  box.querySelectorAll('.enit').forEach(el=>{const i=+el.dataset.i,d=g.items[i],go=()=>{const ns=g.cables.filter(c=>c.ids.includes(i)).map(c=>c.n);pick('d'+i,ns,`${d.t}: ${d.i} Cables: ${ns.join(', ')||'ninguno'}.`);};el.onclick=go;el.onkeydown=e=>{if(e.key==='Enter')go();};});
  $('#enCables').innerHTML=`<details${enTabla?' open':''}><summary>Tabla de conexiones (${g.cables.length} cables)</summary><div style="overflow-x:auto"><table><thead><tr><th>N.º</th><th>DESDE</th><th>HASTA</th><th>TIPO</th><th>CALIBRE</th></tr></thead><tbody>${g.cables.map(c=>`<tr data-n="${c.n}" tabindex="0" style="cursor:pointer"><td><b>${c.n}</b></td><td>${esc(c.de)}</td><td>${esc(c.a)}</td><td>${esc(c.col)}</td><td>${esc(c.cal)}</td></tr>`).join('')}</tbody></table></div></details>`;
  $('#enCables details').ontoggle=e=>{enTabla=e.target.open;};
  $('#enCables').querySelectorAll('tr[data-n]').forEach(tr=>tr.onclick=()=>{const c=g.cables[+tr.dataset.n-1];sel='';pick('w'+c.n,[c.n],cable(c));box.scrollIntoView({block:'nearest',behavior:'smooth'});});
}
let enTabla=false;
$('#enZoom').onclick=e=>{const b=e.target.closest('[data-z]');if(!b)return;enVer=Math.min(2.5,Math.max(1,enVer+Number(b.dataset.z)));enResultados();};
/* para escoger protección y cable de cada tramo, con la recomendada marcada */
function enOpciones(R){
  const filas=R.cab.concat(R.dc.filter(x=>x.t).map(x=>({...x.t,n:'Salida 12 V: '+x.l.n}))),dis=canWrite()?'':' disabled';
  $('#enTramos').innerHTML=filas.map(t=>{
    const i=t.lista.indexOf(t.fa),ops=t.lista.filter((v,j)=>j>=i-2&&j<=i+4||v===t.f);
    const optF=ops.map(v=>`<option value="${v===t.fa?0:v}"${v===t.f?' selected':''}>${v} A${v===t.fa?' · recomendada':v<t.fmin?' · ⚠ muy pequeña':v>t.fa*2?' · ⚠ muy grande':' · sirve'}</option>`).join('');
    const optC=`<option value="">Recomendado: ${esc(t.autoNom)}</option>`+EN_CAL.map(([mm,nom,amp])=>{const dv=enDv(t.I,1,t.L,t.V,mm),m=amp<t.f?' · ⚠ no aguanta':dv>t.dvMax?' · ⚠ mucha caída':' · sirve';return `<option value="${nom}"${t.manC&&t.nom===nom?' selected':''}>${nom} (${amp} A)${m}</option>`;}).join('');
    const p=enRevisa(t),mal=p.some(x=>x[0]==='bad');
    return `<div class="entramo ${mal?'bad':p.length?'warn':''}"><b>${p.length?(mal?'⛔':'⚠️'):'✅'} ${esc(t.n)}</b><span>${enN(t.I,1)} A · ${enN(t.L,1)} m · caída ${enN(t.dv,1)} % (máx. ${t.dvMax} %)</span>
      <div class="row"><label class="f">Protección<select id="en-man-${t.key}-f" data-man="${t.key}" data-f="f"${dis}>${optF}</select></label><label class="f">Cable<select id="en-man-${t.key}-cal" data-man="${t.key}" data-f="cal"${dis}>${optC}</select></label></div>
      ${p.map(x=>`<p>${esc(x[1][0].toUpperCase()+x[1].slice(1))} <b>${esc(x[2])}</b></p>`).join('')}</div>`;}).join('')||'<p class="hint">Agrega equipos para ver sus cables y protecciones.</p>';
}
/* tipo y capacidad: compara los tamaños del mercado y deja escoger */
function enBaterias(R){
  const card=$('#enBatCard');card.hidden=!R.bat;if(!R.bat)return;
  const c=S.cfg,dis=canWrite()?'':' disabled',dur=h=>h>=48?enN(h/24,1)+' días':enN(h,1)+' h';
  const uso={lifepo4:'Más cara, pero dura muchos más años, pesa menos y se puede descargar hasta el 80 %. La recomendada.',gel:'Plomo sellado: más barata, aguanta calor; solo conviene descargarla al 50 %.',agm:'Plomo sellado económico, entrega bien los picos; solo conviene descargarla al 50 % y dura menos.'};
  $('#enBat').innerHTML=`<label class="f">Tipo de batería<select id="en-bat-chem" data-c="chem"${dis}>${Object.entries(EN_CHEM).map(([k,v])=>`<option value="${k}"${k===c.chem?' selected':''}>${v.n}</option>`).join('')}</select></label>
    <p>${uso[c.chem]}</p><p><b>Ahora:</b> ${R.bat.n} batería(s) de ${R.bat.unidad} · ${R.bat.serie} en serie × ${R.bat.par} en paralelo = ${R.vbat} V, ${R.bat.AhTot} Ah (${enN(R.bat.kWh,1)} kWh), dura ${dur(R.bat.horas)}.</p>
    <p class="hint" style="margin:0"><b>En serie</b> (+ de una con − de la otra) se suman los voltios. <b>En paralelo</b> (+ con + y − con −) se suman los Ah.</p>`+
    enOpcBat(S).map(o=>{const act=o.serie===R.bat.serie&&o.par===R.bat.par&&o.Ah===c.batAh&&R.bat.unidad.startsWith(o.v+' V');
      return `<div class="enopb${act?' act':''}"><div><b>${String(o.v).replace('.',',')} V ${o.Ah} Ah</b>${o.rec?' <em>recomendada</em>':''}<span>${o.n} unidad(es): ${o.serie} en serie × ${o.par} en paralelo · ${enN(o.kWh,1)} kWh · dura ${dur(o.horas)}</span>${o.p.length?`<span class="w">⚠ ${esc(o.p.join('; '))}</span>`:''}</div>
      <button class="btn" type="button" id="en-bat-${String(o.v).replace('.','_')}-${o.Ah}" data-v="${o.v}" data-ah="${o.Ah}"${act?' disabled':dis}>${act?'En uso':'Usar'}</button></div>`;}).join('')+
    '<p class="hint" style="margin:0">Son tamaños comunes, no marcas. Todas las del banco deben ser iguales, nuevas y de la misma referencia.</p>';
}
$('#enBat').addEventListener('click',e=>{const b=e.target.closest('[data-ah]');if(!b)return;S.cfg.batV=Number(b.dataset.v);S.cfg.batAh=Number(b.dataset.ah);S=normEnergia(S);commit();});
function enResultados(){
  const R=enCalc(S),s=enStats(S);
  $('#edName').textContent=S.meta.proj||S.meta.title;
  $('#edSt').innerHTML=`<span>${s.kwh} kWh/día</span><span>${s.pv} kWp</span><span>${s.bat} kWh batería</span>${s.bad?`<span style="background:#fee2e2;border-color:#f87171;color:#991b1b">${s.bad} problema${s.bad>1?'s':''}</span>`:''}`;
  $('#enKpis').innerHTML=R.L.length?enResumen(R):'';
  enPlano(R);
  $('#enAl').innerHTML=enAlertas(R,true);
  $('#enAl').querySelectorAll('[data-fx]').forEach(b=>b.onclick=()=>enAsk(R.al[+b.dataset.fx]));
  if(canWrite()&&R.al.filter(a=>a.fx&&a.lv!=='info'&&a.fx.op!=='tipo').length>1){$('#enAl').insertAdjacentHTML('afterbegin','<button class="btn" type="button" id="enTodo" style="margin-bottom:8px;background:#0f172a;color:#fff">🔧 Arreglar todo</button>');
    $('#enTodo').onclick=()=>enAsk({t:'Aplica las soluciones de todos los problemas que la app puede arreglar.',fx:{op:'todo',lab:'Arreglar todo'}});}
  enOpciones(R);
  enBaterias(R);
  $('#enPasos').innerHTML=enPasos(R);
  $('#enGuia').innerHTML=R.L.length?'<ul>'+enGuia(R).map(t=>`<li>${esc(t)}</li>`).join('')+`</ul><p><b>Gabinete:</b> ${esc(R.gab)}</p>`:'—';
}
function enResRender(){
  const R=enCalc(S),M=S.meta;
  const tab=(h,rows)=>`<div style="overflow-x:auto"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}">—</td></tr>`}</tbody></table></div>`;
  const card=(t,b)=>`<div class="card"><div class="ctitle">${t}</div>${b}</div>`;
  const dis=canWrite()?'':' disabled';
  $('#enResHead').innerHTML=`<h1 style="margin:0;font-size:22px">${esc(M.title)}</h1><p style="margin:2px 0 0;color:var(--mut)">${esc(M.proj)}${M.inst?' · '+esc(M.inst):''}</p>`;
  $('#enResBody').innerHTML=card('DATOS DEL PROYECTO',`<div class="eng">${[['title','Título'],['inst','Cliente'],['dir','Dirección'],['elab','Responsable técnico'],['code','Código'],['rev','Revisión']].map(([k,t])=>`<label class="f">${t}<input type="text" id="en-m-${k}" data-m="${k}" value="${esc(M[k])}" maxlength="140"${dis}></label>`).join('')}</div>`)+
    card('MEMORIA DE CÁLCULO',tab(['CONCEPTO','VALOR'],enMemoria(R)))+
    card('CARGAS',tab(['EQUIPO','CANT.','W c/u','H/DÍA','Wh/DÍA','TIPO'],enFilasCargas(R)))+
    card('CABLES',tab(['TRAMO','CORRIENTE','LARGO','CALIBRE','CAÍDA','PROTECCIÓN'],enFilasCables(R)))+
    (R.dc.length?card('SALIDAS DC',tab(['EQUIPO','VOLTAJE','A c/u','DISTANCIA','CABLE','FUSIBLE'],R.dc.map(x=>[x.l.n,x.V+' V',enN(x.I,2),x.l.dist+' m',x.txt,x.f?x.f+' A':'en el switch']))):'')+
    card('LISTA DE MATERIALES',tab(['DESCRIPCIÓN','CANT.'],enBom(R)))+
    card('PROBLEMAS Y SOLUCIONES',enAlertas(R));
}
function enMemoria(R){const c=R.c,o=[['Sistema',EN_SYS[c.sys]],['Consumo diario total',enN(R.Eall)+' Wh'],['Potencia conectada',enN(R.Pall)+' W']];
  if(R.conBat&&R.back.length)o.push(['Consumo respaldado (con pérdidas)',enN(R.dia)+' Wh/día'],[c.sys==='respaldo'?'Horas de respaldo':'Autonomía',c.sys==='respaldo'?enN(c.hresp,2)+' h':enN(c.auton,2)+' días']);
  if(R.bat)o.push(['Capacidad mínima del banco',`${enN(R.bat.Ah)} Ah a ${R.vbat} V (descarga máx. ${EN_CHEM[c.chem].dod*100} %)`],['Banco instalado',`${R.bat.AhTot} Ah · ${enN(R.bat.kWh,2)} kWh`]);
  if(R.pv)o.push(['Horas de sol pico usadas',enN(R.hsp,2)+' h'+(c.hsp?' (dato propio)':' (aprox. '+c.ciudad+')')],['Potencia solar mínima',enN(R.pv.Wp)+' Wp'],['Arreglo',`${R.pv.np} × ${R.pv.ns} paneles = ${enN(R.pv.W)} Wp`],['Voc del arreglo en frío',enN(R.pv.Voc)+' V (equipo: '+R.pv.vmax+' V)'],['Inclinación y orientación',`${R.tilt}° mirando al ${R.rumbo}${c.lat===null?' (sin latitud: valor mínimo)':''}`]);
  if(c.lat!==null&&c.lon!==null)o.push(['Coordenadas',c.lat+', '+c.lon]);
  if(R.hayInv)o.push(['Potencia AC simultánea / pico',`${enN(R.Pac)} W / ${enN(R.Psurge)} W`]);
  return o;}
const enFilasCargas=R=>R.L.map(l=>[l.n+(R.conRed&&R.conBat&&!l.crit?' (no esencial)':''),l.q,enN(l.w,1),enN(l.h,1),enN(l.w*l.q*l.h),EN_TIPO[l.tipo]]);
const enFilasCables=R=>R.cab.map(k=>[k.n+(k.manF||k.manC?' (elegido a mano)':''),enN(k.I,1)+' A',enN(k.L,1)+' m',k.nom,enN(k.dv,1)+' %',k.prot?k.prot+' A':'—']);
function enRenderAll(){if(S.kind!=='energia')return;
  $('#vEnergia').hidden=enView!=='ed';$('#vEnergiaRes').hidden=enView!=='res';
  const a=document.activeElement,id=a&&a.id&&a.id.startsWith('en')?a.id:null;
  if(enView==='ed'){enForm();enResultados();}else{enResultados();enResRender();}
  if(id){const e=document.getElementById(id);if(e&&e!==document.activeElement)e.focus({preventScroll:true});}
}
/* al cambiar un campo: guarda el valor y redibuja después de que el foco pase al siguiente */
function enChange(e){
  const el=e.target,d=el.dataset;if(!d.c&&!d.l&&!d.m&&!d.man)return;
  if(d.man){const m=S.cfg.man[d.man]||(S.cfg.man[d.man]={});if(d.f==='f')m.f=Number(el.value)||0;else m.cal=el.value;}
  else if(d.m)S.meta[d.m]=el.value.slice(0,140);
  else if(d.c){const k=d.c;let v=el.type==='checkbox'?el.checked:el.value;
    if(el.type==='number')v=el.value===''?(k==='lat'||k==='lon'?null:k==='hsp'?0:undefined):Number(el.value);
    if(['vbat','batV','vmax','vac'].includes(k))v=Number(v);
    if(v!==undefined){if(k.startsWith('panel.'))S.cfg.panel[k.slice(6)]=v;else S.cfg[k]=v;}}
  else{const l=S.loads.find(x=>x.id===el.closest('[data-id]').dataset.id),k=d.l;if(!l)return;
    if(el.type==='checkbox')l[k]=el.checked;else if(el.type==='number')l[k]=num(el.value===''?NaN:el.value,l[k]);else l[k]=el.value;}
  S=normEnergia(S);clearTimeout(enT);enT=setTimeout(()=>{commit();enRenderAll();},0);}
['#vEnergia','#vEnergiaRes'].forEach(q=>$(q).addEventListener('change',enChange));
$('#enLoads').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;const id=b.closest('[data-id]').dataset.id;S.loads=S.loads.filter(l=>l.id!==id);commit();});
$('#enUndo').onclick=undo;$('#enRedo').onclick=redo;
$('#enpdf').onclick=()=>$('#pdf').onclick();$('#enpng').onclick=()=>$('#png').onclick();
$('#enbak').onclick=()=>{if(dl)save('alimentacion-respaldo.json',JSON.stringify(S,null,1),'Respaldo descargado.');};
$('#enimp').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{try{const j=JSON.parse(r.result);if(!j||j.kind!=='energia')throw 0;S=norm(j);commit();msg('Respaldo importado.');}catch(er){msg('Ese archivo no es un respaldo de alimentación.');}e.target.value='';};r.readAsText(f);};

/* ---------- hojas del PDF / PNG ---------- */
function enSheetPages(){
  const R=enCalc(S),M=S.meta,pages=[],g=enDiagrama(S,R);
  const h=(y,t)=>`<text x="64" y="${y}" font-size="17" font-weight="700" fill="#0f172a">${esc(t)}</text>`;
  const corta=(t,n)=>{const o=[];let l='';t.split(' ').forEach(w=>{if((l+' '+w).length>n&&l){o.push(l);l=w;}else l=l?l+' '+w:w;});o.push(l);return o;};
  const texto=(y,items,n)=>{let s='';items.forEach(t=>corta(t,n||190).forEach((l,i)=>{if(y<935)s+=`<text x="${i?92:80}" y="${y}" font-size="12.5" fill="#0f172a">${i?'':'•  '}${esc(l)}</text>`;y+=19;}));return {s,y};};
  {const v=enTablero(S,R),sc=Math.min(1.45,1552/v.w,840/v.h);pages.push(['Vista del tablero',`<g transform="translate(${64+(1552-v.w*sc)/2} 90) scale(${sc})">${v.s}</g>`]);}
  const t=enFrente(S,R);
  {pages.push(['Plano de cableado',t]);
    for(let i=0;i<t.cables.length;i+=32)pages.push(['Tabla de conexiones',h(118,'Tabla de conexiones')+tbTabla(64,132,[{h:'N.º',w:70},{h:'DESDE',w:520},{h:'HASTA',w:520},{h:'TIPO',w:240},{h:'CALIBRE',w:190}],t.cables.slice(i,i+32).map(k=>[k.n,k.de,k.a,k.col,k.cal]),{rh:24}).s]);}
  {const sc=Math.min(1.45,1552/g.w,820/g.h);pages.push(['Diagrama de principio',`<g transform="translate(${64+(1552-g.w*sc)/2} 100) scale(${sc})">${g.s}</g>`]);}
  {const cg=enFilasCargas(R),mem=enMemoria(R);let b=h(118,'Memoria de cálculo')+tbTabla(64,132,[{h:'CONCEPTO',w:300},{h:'VALOR',w:520}],mem,{rh:24}).s;
    b+=tbTabla(910,132,[{h:'EQUIPO',w:300},{h:'CANT.',w:60},{h:'W',w:80},{h:'H/DÍA',w:80},{h:'Wh/DÍA',w:100}],cg.slice(0,30).map(r=>r.slice(0,5)),{rh:24}).s;
    let y=132+24*(Math.max(mem.length,Math.min(cg.length,30))+1)+34;
    b+=h(y,'Cables y protecciones')+tbTabla(64,y+12,[{h:'TRAMO',w:520},{h:'CORRIENTE',w:180},{h:'LARGO',w:140},{h:'CALIBRE',w:220},{h:'CAÍDA',w:140},{h:'PROTECCIÓN',w:200}],enFilasCables(R),{rh:24}).s;
    pages.push(['Memoria de cálculo',b]);}
  {const bom=enBom(R);for(let i=0;i<bom.length;i+=30){pages.push(['Lista de materiales',h(118,'Lista de materiales')+tbTabla(64,132,[{h:'DESCRIPCIÓN',w:1300},{h:'CANT.',w:200}],bom.slice(i,i+30),{rh:26}).s]);}}
  if(R.dc.length)pages.push(['Salidas DC',h(118,'Salidas en corriente continua')+tbTabla(64,132,[{h:'EQUIPO',w:420},{h:'CANT.',w:90},{h:'VOLTAJE',w:110},{h:'DISTANCIA',w:130},{h:'CABLE',w:420},{h:'FUSIBLE',w:160}],R.dc.slice(0,30).map(x=>[x.l.n,x.l.q,x.V+' V',x.l.dist+' m',x.txt,x.f?x.f+' A':'en el switch']),{rh:26}).s]);
  {let t=texto(146,enGuia(R).concat('Gabinete: '+R.gab));let b=h(118,'Operación, transferencia y bypass')+t.s;
    let y=t.y+24;t=texto(y+28,R.al.map(a=>a.t+(a.s?' Solución: '+a.s:'')));b+=h(y,'Problemas y soluciones')+t.s;y=t.y+24;
    t=texto(y+28,['Instalar por un técnico o ingeniero con matrícula; verificar RETIE y NTC 2050 (art. 690 paneles, 706 baterías, 702 respaldo).','Conectar en este orden: batería → controlador/inversor → paneles. Desconectar al revés.','Medir polaridad y voltaje de cada rama de paneles antes de conectarla.','Prediseño: confirmar los datos de cada equipo en su ficha técnica antes de comprar.']);
    pages.push(['Operación y seguridad',b+h(y,'Antes de instalar')+t.s]);}
    return pages.map(([tit,b],i)=>typeof b==='string'?tbPageWrap(M,i+1,pages.length,tit,b,tit,'Alimentación'):enHojaPlano(M,i+1,pages.length,tit,b));}
/* el plano usa una hoja tan alta como haga falta, para que los números y bornes se lean al imprimir o ampliar */
function enHojaPlano(M,n,tot,title,g){const sc=Math.min(1.7,1552/g.w),h=Math.max(1060,Math.ceil(g.h*sc)+200);
  return {w:1680,h,s:`<svg xmlns="http://www.w3.org/2000/svg" width="1680" height="${h}" viewBox="0 0 1680 ${h}" font-family="${TBF}"><rect width="1680" height="${h}" fill="#fff"/><rect x="40" y="30" width="1600" height="${h-60}" fill="none" stroke="#0f172a" stroke-width="1.5"/>
  <text x="64" y="68" font-size="12" font-weight="700" fill="#0f172a">${n}. ${esc(title)}</text><text x="1616" y="68" text-anchor="end" font-size="12" font-weight="700" fill="#2563eb">Planos de red · Alimentación</text><line x1="64" y1="78" x2="1616" y2="78" stroke="#0f172a"/>
  <g transform="translate(${64+(1552-g.w*sc)/2} 90) scale(${sc})">${g.s}</g><g transform="translate(0 ${h-1060})">${tbRotulo(M,n,tot,title)}</g></svg>`};}
