/* ---------- utilidades ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const clone=o=>JSON.parse(JSON.stringify(o));
const num=(v,d)=>{v=Number(v);return Number.isFinite(v)?v:d;};
const hexOk=c=>/^#[0-9a-fA-F]{6}$/.test(c)?c:'#64748b';
const str=(v,d,n)=>typeof v==='string'?v.slice(0,n):d;

/* ---------- plano original (hoja RED-01) ---------- */
const META0={proj:'',title:'Plano de red de datos',sub:'Distribución de equipos activos y cableado estructurado · Planta general',code:'RED-01',rev:'A',inst:'COLEGIO DE PRUEBA',elab:'',fecha:'Nov. 2026',escala:'Sin escala'};
function groundCopies(rooms){
  const out=[];
  for(const r of rooms){if(r.kind!=='room'||r.f<2)continue;
    const below=rooms.concat(out).some(o=>o.kind==='room'&&o.f===r.f-1&&Math.abs(o.x-r.x)<3&&Math.abs(o.y-r.y)<3&&Math.abs(o.w-r.w)<3&&Math.abs(o.h-r.h)<3);
    if(!below)out.push({id:uid(),x:r.x,y:r.y,w:r.w,h:r.h,f:r.f-1,name:'',rack:false,kind:'room'});}
  return out;
}
function defaults(){
  const d=defaults0();d.rooms=groundCopies(d.rooms).concat(d.rooms);return d;
}
function defaults0(){
  const R=(x,y,w,h,f,name='',rack=false,kind='room')=>({id:uid(),x,y,w,h,f,name,rack,kind});
  return {v:3,floors:2,meta:{...META0},
    types:[
      {id:'ap',name:'Access point',leg:'Access point WiFi',short:'AP',color:'#16a34a',shape:'circle',mount:'techo',cov:true,infra:false},
      {id:'rack',name:'Rack de comunicaciones',leg:'',short:'RACK',color:'#0f172a',shape:'rack',mount:'piso',cov:false,infra:true},
      {id:'une',name:'Módem UNE',leg:'Módem / ONT del operador UNE',short:'UNE',color:'#1f2937',shape:'square',mount:'piso',cov:false,infra:true},
      {id:'mk',name:'MikroTik',leg:'Router MikroTik',short:'MK',color:'#ea580c',shape:'square',mount:'piso',cov:false,infra:true},
      {id:'sw',name:'Switch',leg:'Switch',short:'SW',color:'#dc2626',shape:'square',mount:'piso',cov:false,infra:true},
      {id:'cam',name:'Cámara IP',leg:'Cámara IP',short:'CAM',color:'#2563eb',shape:'circle',mount:'techo',cov:false,infra:false}],
    ctypes:[
      {id:'trk',name:'Enlace troncal entre switches',color:'#dc2626',w:4},
      {id:'utp',name:'Cable UTP a access points',color:'#16a34a',w:3},
      {id:'fo',name:'Fibra óptica',color:'#7c3aed',w:3}],
    rooms:[R(64,140,190,131,2),R(252,140,64,131,2),R(314,140,132,131,2),R(444,140,135,131,2),R(577,199,154,156,2,'Sala de profesores'),
      R(69,410,197,155,2),R(264,410,161,155,2,'Sistemas 2',true),R(423,410,155,155,2,'Sistemas 1'),
      R(296,648,323,146,1,'',false,'field'),
      R(69,584,116,115,1),R(69,697,116,107,1),R(69,802,116,92,1),R(762,616,137,110,1,'Cafetería'),R(762,724,137,82,1),
      R(844,804,106,26,1),R(844,828,106,175,1,'Coordinación'),R(286,856,267,147,1),R(551,856,79,147,1,'Rectoría'),
      R(628,856,107,147,1,'Oficinas',true),R(733,856,113,147,1)],
    devs:[
      {id:uid(),t:'rack',x:368,y:502,f:2,name:'Rack 2',loc:'',notes:'',items:['une','mk','sw']},
      {id:uid(),t:'rack',x:682,y:926,f:1,name:'Rack 1',loc:'',notes:'',items:['une','mk','sw']},
      ...[['AP-01',394,200,2,'Bloque superior'],['AP-02',654,300,2,''],['AP-03',290,460,2,''],['AP-04',480,460,2,''],
          ['AP-05',160,750,1,'Bloque izquierdo'],['AP-06',590,870,1,''],['AP-07',660,870,1,''],['AP-08',893,920,1,'']]
        .map(([n,x,y,f,loc])=>({id:uid(),t:'ap',x,y,f,name:n,loc,notes:''}))],
    cables:[
      {id:uid(),t:'utp',pts:[[394,200,2],[394,476,2]]},
      {id:uid(),t:'utp',pts:[[394,460,2],[290,460,2]]},
      {id:uid(),t:'utp',pts:[[394,460,2],[570,460,2],[570,300,2],[654,300,2]]},
      {id:uid(),t:'utp',pts:[[700,900,1],[700,870,1]]},
      {id:uid(),t:'utp',pts:[[160,750,1],[220,750,1],[220,870,1],[893,870,1],[893,920,1]]},
      {id:uid(),t:'trk',pts:[[394,528,2],[394,590,1],[714,590,1],[714,900,1]]}],
    labels:[
      {id:uid(),x:96,y:972,f:1,text:'Entrada',color:'#475569',upper:true,arrow:true},
      {id:uid(),x:470,y:610,f:1,text:'Troncal SW-01 — SW-02',color:'#b91c1c',upper:false,arrow:false}]};
}
function norm(d){
  if(d&&d.kind==='rack')return normRack(d);
  if(d&&d.kind==='tablero')return normTablero(d);
  if(d&&d.kind==='energia')return normEnergia(d);
  return normPlano(d);
}
function normPlano(d){
  const D=defaults(),o={v:3};
  if(!d||typeof d!=='object')return D;
  const m=d.meta&&typeof d.meta==='object'?d.meta:{};
  o.meta={};for(const k in META0)o.meta[k]=str(m[k],k==='title'&&typeof d.title==='string'?d.title:META0[k],140);
  const f=v=>Math.min(8,Math.max(1,Math.round(num(v,1))));
  o.types=(Array.isArray(d.types)&&d.types.length?d.types:D.types).filter(t=>t&&t.id).map(t=>({id:String(t.id),name:str(t.name,'Equipo',60),leg:str(t.leg,'',60),short:str(t.short,'EQ',4),color:hexOk(t.color),shape:['circle','square','rack'].includes(t.shape)?t.shape:'circle',mount:t.mount==='piso'?'piso':'techo',cov:!!t.cov,infra:!!t.infra}));
  o.ctypes=(Array.isArray(d.ctypes)&&d.ctypes.length?d.ctypes:D.ctypes).filter(t=>t&&t.id).map(t=>({id:String(t.id),name:str(t.name,'Cable',60),color:hexOk(t.color),w:Math.min(8,Math.max(1,num(t.w,3)))}));
  o.rooms=(Array.isArray(d.rooms)?d.rooms:[]).filter(Boolean).map(r=>({id:String(r.id||uid()),x:num(r.x,0),y:num(r.y,0),w:Math.max(10,num(r.w,60)),h:Math.max(10,num(r.h,60)),f:f(r.f),name:str(r.name,'',60),rack:!!r.rack,kind:r.kind==='field'?'field':'room'}));
  const tids=new Set(o.types.map(t=>t.id)),cids=new Set(o.ctypes.map(t=>t.id));
  const rackT=new Set(o.types.filter(t=>t.shape==='rack').map(t=>t.id));
  o.devs=(Array.isArray(d.devs)?d.devs:[]).filter(Boolean).map(v=>{const t=tids.has(v.t)?v.t:o.types[0].id,dv={id:String(v.id||uid()),t,x:num(v.x,0),y:num(v.y,0),f:f(v.f),name:str(v.name,'',40),loc:str(v.loc,'',60),notes:str(v.notes,'',400),rk:str(v.rk,'',40)};
    if(rackT.has(t))dv.items=(Array.isArray(v.items)?v.items:['une','mk','sw']).map(String).filter(x=>tids.has(x)&&!rackT.has(x)).slice(0,12);return dv;});
  o.cables=(Array.isArray(d.cables)?d.cables:[]).filter(c=>c&&Array.isArray(c.pts)&&c.pts.length>1).map(c=>{const cb={id:String(c.id||uid()),t:cids.has(c.t)?c.t:o.ctypes[0].id,pts:c.pts.slice(0,200).map(p=>[num(p&&p[0],0),num(p&&p[1],0),f(p&&p[2])])};
    if(c.auto&&typeof c.auto.a==='string'&&typeof c.auto.b==='string')cb.auto={a:c.auto.a,b:c.auto.b,v:Math.max(0,Math.min(2,Math.round(num(c.auto.v,0))))};return cb;});
  o.labels=(Array.isArray(d.labels)?d.labels:[]).filter(Boolean).map(l=>({id:String(l.id||uid()),x:num(l.x,0),y:num(l.y,0),f:f(l.f),text:str(l.text,'Texto',80)||'Texto',color:hexOk(l.color||'#475569'),upper:l.upper!==false,arrow:!!l.arrow}));
  {const b=d.bg;o.bg=b&&typeof b==='object'&&typeof b.ref==='string'&&/^[a-z0-9]{4,20}$/.test(b.ref)?{ref:b.ref,x:num(b.x,0),y:num(b.y,0),w:Math.max(20,num(b.w,800)),ar:Math.max(.05,Math.min(20,num(b.ar,1.4))),op:Math.min(1,Math.max(.05,num(b.op,.5))),show:b.show!==false}:null;}
  if(!(num(d.v,0)>=3))o.rooms=groundCopies(o.rooms).concat(o.rooms);
  let mx=1;for(const k of ['rooms','devs','labels'])o[k].forEach(i=>{mx=Math.max(mx,i.f);});o.cables.forEach(c=>c.pts.forEach(p=>{mx=Math.max(mx,p[2]);}));
  o.floors=Math.min(8,Math.max(mx,Math.round(num(d.floors,2))));
  return o;
}

/* ---------- estado, historial y guardado ---------- */
let S=defaults();
let hist=[JSON.stringify(S)],hi=0;
let linkA=null,selPt=null,sel=null,tool='sel',aF=2,vF='all',f3='all',draft=null,drag=null,grid=true,projOpen=false;
const view={x:20,y:100,k:1};
const ord=n=>(n===1||n===3?n+'.er':n+'.º')+' piso';
const typeOf=id=>S.types.find(t=>t.id===id)||S.types[0];
const ctypeOf=id=>S.ctypes.find(t=>t.id===id)||S.ctypes[0];
function find(id){for(const k of ['rooms','devs','cables','labels']){const it=S[k].find(i=>i.id===id);if(it)return [it,k];}return [null,null];}
const stEl=$('#st'),stP=$('#stp'),stT=$('#stT');
function kindOf(t){if(/Guardando|Generando|Creando/i.test(t))return 'saving';if(/No se pudo|Sin conexión|no se encontró|Revisa/i.test(t))return 'warn';if(/Solo lectura/i.test(t))return 'ro';if(/actualiz/i.test(t))return 'remote';if(/navegador|Cargando/i.test(t))return 'local';return 'ok';}
const hhmm=()=>new Date().toLocaleTimeString('es-CO',{hour:'numeric',minute:'2-digit'});
function status(t,k){k=k||kindOf(t);stEl.textContent=t;stP.dataset.k=k;stT.textContent=(k==='ok'||k==='remote')?'· '+hhmm():'';
  if(k==='remote'){stP.classList.remove('flash');void stP.offsetWidth;stP.classList.add('flash');}}
let toastTm=0;
function toast(t){const el=$('#toast');$('#toastT').textContent=t;el.hidden=false;clearTimeout(toastTm);toastTm=setTimeout(()=>{el.hidden=true;},7000);}
$('#toastX').onclick=()=>{$('#toast').hidden=true;};

let lastJ=null,saving=false,pend=false,readOnly=false,saveT=0;
function commit(){
  const j=JSON.stringify(S);
  if(j===hist[hi])return;
  hist=hist.slice(0,hi+1);hist.push(j);if(hist.length>80)hist.shift();hi=hist.length-1;
  scheduleSave();renderAll();
}
function scheduleSave(){clearTimeout(saveT);saveT=setTimeout(flush,700);}
async function flush(){
  const id=curId,j=hist[hi],st=S;if(!id)return;
  if(store.mode!=='db'){store.items.set(id,{json:j,...summary(st),updated:Date.now(),by:null});localSave();lastJ=j;status('Cambios guardados en este navegador');return;}
  if(readOnly){status('Solo lectura: tus cambios no se guardan');return;}
  if(j===lastJ)return;
  if(saving){pend=true;return;}
  saving=true;status('Guardando…');
  try{await storeSave(id,j,st);if(curId===id)lastJ=j;status('Guardado');}
  catch(e){
    if(e&&e.code==='invalid_argument'){readOnly=true;status('Solo lectura: no tienes permiso para guardar cambios');}
    else if(e&&e.code==='quota_exceeded'){status('No se pudo guardar: el plano es demasiado grande');}
    else status('No se pudo guardar; se reintentará con el próximo cambio');
  }
  saving=false;
  if(pend){pend=false;if(curId===id&&hist[hi]!==lastJ)flush();}
}
function undo(){if(hi>0){hi--;S=norm(JSON.parse(hist[hi]));sel=null;scheduleSave();renderAll();}}
function redo(){if(hi<hist.length-1){hi++;S=norm(JSON.parse(hist[hi]));sel=null;scheduleSave();renderAll();}}

