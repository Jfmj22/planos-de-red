/* ---------- conexionado de rack ---------- */
const META_R0={auto:'1',proj:'',title:'Conexionado de rack',sub:'Router, switches, patch panel y puntos de red',code:'RACK-01',rev:'A',inst:'',elab:'',fecha:'',rackU:'24',plano:''};
const RT={
  router8:{n:'MikroTik RB5009',s:'Router principal',k:'router',ports:8,poe:[],u:1,g:'Equipos de rack'},
  router5:{n:'Router',s:'5 puertos',k:'router',ports:5,poe:[],u:1,g:'Equipos de rack'},
  sw8:{n:'Switch',s:'8 puertos',k:'switch',ports:8,poe:[],u:1,g:'Equipos de rack'},
  sw16:{n:'Switch',s:'16 puertos',k:'switch',ports:16,poe:[],u:1,g:'Equipos de rack'},
  sw24:{n:'Switch',s:'24 puertos',k:'switch',ports:24,poe:[],u:1,g:'Equipos de rack'},
  sw48:{n:'Switch',s:'48 puertos',k:'switch',ports:48,poe:[],u:1,g:'Equipos de rack'},
  swp8:{n:'Switch PoE',s:'8 puertos PoE',k:'switch',ports:8,poe:'all',u:1,g:'Equipos de rack'},
  swp24:{n:'Switch PoE',s:'24 puertos PoE',k:'switch',ports:24,poe:'all',u:1,g:'Equipos de rack'},
  pp24:{n:'Patch panel 24 puertos',s:'',k:'patch',ports:24,poe:[],u:1,g:'Equipos de rack'},
  pp48:{n:'Patch panel 48 puertos',s:'',k:'patch',ports:48,poe:[],u:2,g:'Equipos de rack'},
  nvr:{n:'NVR',s:'Grabador de cámaras',k:'nvr',ports:8,poe:'all',u:1,g:'Equipos de rack'},
  srv:{n:'Servidor',s:'Servicios LAN',k:'server',ports:1,poe:[],u:2,g:'Equipos de rack'},
  ups:{n:'UPS',s:'Respaldo de energía',k:'ups',ports:0,poe:[],u:2,g:'Equipos de rack'},
  org:{n:'Organizador de cables',s:'',k:'org',ports:0,poe:[],u:1,g:'Equipos de rack'},
  isp:{n:'Internet',s:'WAN · ISP',k:'ext',ports:1,poe:[],u:0,g:'Puntos y equipos finales'},
  pt:{n:'Punto de red',s:'Punto',k:'point',ports:1,poe:[],u:0,g:'Puntos y equipos finales'},
  ap:{n:'Access point',s:'Wi-Fi · PoE',k:'ap',ports:1,poe:[],u:0,need:true,g:'Puntos y equipos finales'},
  cam:{n:'Cámara IP',s:'Vigilancia',k:'cam',ports:1,poe:[],u:0,need:true,g:'Puntos y equipos finales'},
  tel:{n:'Teléfono IP',s:'',k:'tel',ports:1,poe:[],u:0,need:true,g:'Puntos y equipos finales'},
  pc:{n:'Computador',s:'',k:'pc',ports:1,poe:[],u:0,g:'Puntos y equipos finales'},
  prn:{n:'Impresora',s:'',k:'prn',ports:1,poe:[],u:0,g:'Puntos y equipos finales'},
  otro:{n:'Equipo',s:'',k:'other',ports:1,poe:[],u:0,g:'Puntos y equipos finales'}};
const LT={poe:{n:'PoE',c:'#BA7517'},dat:{n:'Datos',c:'#1D9E75'},fo:{n:'Fibra óptica',c:'#7c3aed'},otr:{n:'Otros enlaces',c:'#888780'}};
const KC={router:['#E1F5EE','#0F6E56','#085041'],switch:['#E1F5EE','#0F6E56','#085041'],switchpoe:['#FAEEDA','#BA7517','#633806'],patch:['#F1EFE8','#888780','#2C2C2A'],nvr:['#FAEEDA','#BA7517','#633806'],
  server:['#F1EFE8','#888780','#2C2C2A'],ups:['#F1EFE8','#888780','#2C2C2A'],org:['#F1EFE8','#888780','#2C2C2A'],ext:['#F1EFE8','#888780','#2C2C2A'],point:['#E1F5EE','#0F6E56','#085041'],
  ap:['#FAEEDA','#BA7517','#633806'],cam:['#FAEEDA','#BA7517','#633806'],tel:['#FAEEDA','#BA7517','#633806'],pc:['#F1EFE8','#888780','#2C2C2A'],prn:['#F1EFE8','#888780','#2C2C2A'],other:['#F1EFE8','#888780','#2C2C2A']};
const kcol=d=>KC[d.k==='switch'&&d.poe==='all'?'switchpoe':d.k]||KC.other;
function rackDev(tpl,x,y,over){const t=RT[tpl]||RT.otro;return Object.assign({id:uid(),k:t.k,name:t.n,sub:t.s,ports:t.ports,poe:t.poe==='all'?'all':[...(t.poe||[])],u:t.u,pos:0,x,y,need:!!t.need,loc:'',ip:'',notes:'',poew:0,budget:0},over||{});}
function rackExample(){
  const D=(k,tpl,x,y,o)=>({key:k,...rackDev(tpl,x,y,o)});
  const ds=[D('r','router8',360,30),D('inet','isp',20,190),D('serv','srv',170,190,{u:2}),D('sw','sw8',320,190,{sub:'Solo datos'}),D('cam','cam',598,190,{name:'Cámaras IP',sub:'Vigilancia'}),D('swp','swp8',748,190,{sub:'Alimenta AP'}),
    D('pp','pp24',150,370),D('ap1','ap',20,540,{name:'AP1'}),D('ap2','ap',160,540,{name:'AP2'}),D('bod','pt',300,540,{name:'Bodega',sub:'Punto 3'}),D('of1','pt',450,540,{name:'Oficina 1',sub:'Punto 7'}),
    D('of2','pt',600,540,{name:'Oficina 2',sub:'Punto 8'}),D('sj','pt',750,540,{name:'Sala de juntas',sub:'Punto 9'})];
  const id=k=>ds.find(d=>d.key===k).id;
  const L=(a,pa,b,pb,t)=>({id:uid(),a:{d:id(a),p:pa},b:{d:id(b),p:pb},t,vlan:'',label:'',notes:'',my:null});
  const links=[L('r',1,'inet',1,'otr'),L('r',2,'serv',1,'otr'),L('r',3,'sw',1,'dat'),L('r',7,'cam',1,'otr'),L('r',8,'swp',1,'poe'),
    L('sw',2,'pp',3,'dat'),L('sw',3,'pp',7,'dat'),L('sw',4,'pp',8,'dat'),L('sw',5,'pp',9,'dat'),L('swp',2,'pp',1,'poe'),L('swp',3,'pp',2,'poe'),
    L('pp',1,'ap1',1,'poe'),L('pp',2,'ap2',1,'poe'),L('pp',3,'bod',1,'dat'),L('pp',7,'of1',1,'dat'),L('pp',8,'of2',1,'dat'),L('pp',9,'sj',1,'dat')];
  ds.forEach(d=>delete d.key);
  const st=normRack({kind:'rack',meta:{...META_R0},devs:ds,links});rkArrange(st);return st;
}
function blankRack(name,inst){const now=new Date(),MM=['Ene.','Feb.','Mar.','Abr.','May.','Jun.','Jul.','Ago.','Sep.','Oct.','Nov.','Dic.'];
  return normRack({kind:'rack',meta:{...META_R0,proj:name,inst:inst||'',fecha:MM[now.getMonth()]+' '+now.getFullYear()},devs:[rackDev('router8',300,40)],links:[]});}
function normRack(d){
  const o={v:1,kind:'rack'},m=d.meta&&typeof d.meta==='object'?d.meta:{};
  o.meta={};for(const k in META_R0)o.meta[k]=str(m[k],META_R0[k],140);
  const kinds=new Set(Object.values(RT).map(t=>t.k));
  o.devs=(Array.isArray(d.devs)?d.devs:[]).filter(Boolean).slice(0,300).map(v=>{const ports=Math.max(0,Math.min(96,Math.round(num(v.ports,1))));
    return {id:String(v.id||uid()),k:kinds.has(v.k)?v.k:'other',name:str(v.name,'Equipo',60),sub:str(v.sub,'',60),ports,
      poe:v.poe==='all'?'all':(Array.isArray(v.poe)?v.poe.map(x=>Math.round(num(x,0))).filter(x=>x>=1&&x<=ports):[]),
      u:Math.max(0,Math.min(12,Math.round(num(v.u,0)))),pos:Math.max(0,Math.round(num(v.pos,0))),x:num(v.x,0),y:num(v.y,0),need:!!v.need,
      loc:str(v.loc,'',80),ip:str(v.ip,'',60),notes:str(v.notes,'',400),poew:Math.max(0,num(v.poew,0)),budget:Math.max(0,num(v.budget,0)),w:Math.max(0,Math.min(4000,num(v.w,0))),pl:normPL(v.pl,ports),row1:!!v.row1};});
  const ids=new Map(o.devs.map(x=>[x.id,x])),ok=e=>e&&ids.has(String(e.d))&&Math.round(num(e.p,0))>=1&&Math.round(num(e.p,0))<=ids.get(String(e.d)).ports;
  o.links=(Array.isArray(d.links)?d.links:[]).filter(l=>l&&ok(l.a)&&ok(l.b)).slice(0,2000).map(l=>({id:String(l.id||uid()),a:{d:String(l.a.d),p:Math.round(l.a.p)},b:{d:String(l.b.d),p:Math.round(l.b.p)},
    t:LT[l.t]?l.t:'dat',vlan:str(l.vlan,'',20),label:str(l.label,'',40),notes:str(l.notes,'',300),my:Number.isFinite(+l.my)&&l.my!==null&&l.my!==''?+l.my:null,c:Array.isArray(l.c)&&l.c.length%2===1&&l.c.length<=41&&l.c.every(v=>Number.isFinite(+v))?l.c.map(v=>Math.round(+v)):null}));
  o.sectors=(Array.isArray(d.sectors)?d.sectors:[]).filter(x=>x&&typeof x==='object').slice(0,60).map(x=>({id:str(x.id,uid(),20),name:str(x.name,'Sector',40),c1:hexOr(x.c1)||'#2563eb',c2:hexOr(x.c2)||''}));
  return o;
}
/* información por puerto: etiqueta, sector y estado */
const PST={'':'Funciona',mal:'Mal ponchado',dan:'Puerto dañado',nf:'No encontrado',vac:'Vacío o sobrante'};
const PBAD=new Set(['mal','dan','nf']);
const hexOr=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c.toLowerCase():'';
function normPL(pl,ports){const o={};if(!pl||typeof pl!=='object')return o;for(const k of Object.keys(pl).slice(0,200)){const p=Math.round(+k),v=pl[k];if(!(p>=1&&p<=ports)||!v||typeof v!=='object')continue;
  const e={};const n=str(v.n,'',40);if(n)e.n=n;const sc=str(v.s,'',20);if(sc)e.s=sc;if(PST[v.st]!==undefined&&v.st)e.st=v.st;if(Object.keys(e).length)o[p]=e;}return o;}
const pInfo=(d,p)=>(d.pl&&d.pl[p])||null;
const secOf=(st,id)=>id?(st.sectors||[]).find(x=>x.id===id)||null:null;
function setPI(d,p,patch){d.pl=d.pl||{};const e={...(d.pl[p]||{}),...patch};Object.keys(e).forEach(k=>{if(!e[k])delete e[k];});if(Object.keys(e).length)d.pl[p]=e;else delete d.pl[p];}
const inkOn=hex=>{const c=hexOr(hex);if(!c)return '#0f172a';const r=parseInt(c.slice(1,3),16),g=parseInt(c.slice(3,5),16),b=parseInt(c.slice(5,7),16);return (0.299*r+0.587*g+0.114*b)>150?'#0f172a':'#ffffff';};
const SECPAL=['#dc2626','#16a34a','#111827','#eab308','#db2777','#2563eb','#ea580c','#7c3aed','#0891b2','#65a30d'];
const isPoePort=(d,p)=>d.poe==='all'||(Array.isArray(d.poe)&&d.poe.includes(p));
const maxPerPort=d=>d.k==='patch'?2:1;
const linksAt=(st,d,p)=>st.links.filter(l=>(l.a.d===d.id&&l.a.p===p)||(l.b.d===d.id&&l.b.p===p));
const isCard=d=>d.u>0||d.ports>1;
/* row1: equipos de más de 24 puertos con todos los puertos en una sola fila (más separados, para que los cables pasen entre ellos) */
const oneRow=d=>d.ports>24&&!!d.row1;
const natW=d=>d.ports>0?Math.max(170,oneRow(d)?24+d.ports*26:24+Math.min(d.ports,24)*23):170;
function rkPrep(st){return 0;}
const RW=d=>isCard(d)?Math.max(natW(d),d.w||0):(d.w||120);
const RH=d=>!isCard(d)?50:(d.ports===0?48:(d.ports>24&&!oneRow(d)?106:74));
function portBox(d,p){const one=oneRow(d),two=d.ports>24&&!one,row=two&&p>24?1:0,i=one?p-1:(p-1)%24,per=one?d.ports:Math.min(d.ports,24),W=RW(d);
  let x;if(W>natW(d)+4&&per>1){const step=(W-48-20)/(per-1);x=d.x+24+i*step;}else if(per===1&&W>natW(d)+4)x=d.x+W/2-10;else x=d.x+12+i*(one?26:23);
  return {x:Math.round(x),y:d.y+RH(d)-30-(two&&row===0?32:0),w:20,h:22};}
function anchor(d,p,o){const oc=o.y+RH(o)/2,dc=d.y+RH(d)/2;
  if(!isCard(d))return {x:d.x+RW(d)/2,y:oc<dc?d.y:d.y+RH(d)};
  const b=portBox(d,p);return {x:b.x+b.w/2,y:oc<dc?b.y:b.y+22};}
const devName=(d,p)=>d.ports<=1?d.name:`${d.name} · P${p}`;
function rkDev(st,id){return st.devs.find(d=>d.id===id);}
/* quiebres del cable: l.c = [y, x, y, x, …, y] (tramos alternos vertical/horizontal entre los dos puertos) */
const lcOk=l=>Array.isArray(l.c)&&l.c.length%2===1&&l.c.every(Number.isFinite);
function linkGeom(st,l,i){const A=rkDev(st,l.a.d),B=rkDev(st,l.b.d);if(!A||!B)return null;const a=anchor(A,l.a.p,B),b=anchor(B,l.b.p,A);
  const c=lcOk(l)?l.c:[l.my!=null?l.my:Math.round((a.y+b.y)/2+((i%5)-2)*6)];
  const pts=[{x:a.x,y:a.y}];let cx=a.x,cy=a.y;c.forEach((v,k)=>{if(k%2===0)cy=v;else cx=v;pts.push({x:cx,y:cy});});pts.push({x:b.x,y:cy},{x:b.x,y:b.y});
  return {a,b,ym:c[0],c,pts,d:'M'+pts.map(p=>p.x+' '+p.y).join('L')};}
/* quita tramos de largo cero y junta los que quedaron alineados */
function lcSimplify(st,l){if(!lcOk(l))return;const g=linkGeom(st,l,0);if(!g)return;let c=l.c.map(v=>Math.round(v));
  for(let k=0;k<c.length;k+=2){/* tramo vertical sobrante: dos alturas casi iguales */if(k+2<c.length&&Math.abs(c[k]-c[k+2])<5){c.splice(k+1,2);k-=2;if(k<-2)k=-2;}}
  if(c.length>=3&&Math.abs(c[1]-g.a.x)<5)c.splice(0,2);
  if(c.length>=3&&Math.abs(c[c.length-2]-g.b.x)<5)c.splice(c.length-2,2);
  if(c.length===1){l.my=c[0];l.c=null;}else l.c=c;}
/* agrega un quiebre (un escalón) en el tramo s del cable, cerca del punto (px,py) */
function lcAddBend(st,l,s,px,py){const g=linkGeom(st,l,0);if(!g)return false;const c=[...g.c],n=c.length;if(s<1||s>n)return false;
  const P=g.pts[s],Q=g.pts[s+1],D=30,inDev=(x,y)=>st.devs.some(o=>x>o.x-6&&x<o.x+RW(o)+6&&y>o.y-6&&y<o.y+RH(o)+6);
  if(P.y===Q.y){const x=Math.round(Math.min(Math.max(px,Math.min(P.x,Q.x)+12),Math.max(P.x,Q.x)-12)),xe=Q.x,ny=[P.y+D,P.y-D].find(v=>!inDev(x,v)&&!inDev(xe,v))??P.y-D;c.splice(s,0,x,ny);}
  else{const y=Math.round(Math.min(Math.max(py,Math.min(P.y,Q.y)+12),Math.max(P.y,Q.y)-12)),nx=[P.x+D,P.x-D].find(v=>!inDev(v,y))??P.x+D;c.splice(s,0,y,nx);}
  l.c=c;l.my=null;return true;}
/* tramo del cable más cercano a un punto (solo los tramos que se pueden mover) */
function lcNearest(g,x,y){let best=null,bd=1e9;for(let s=1;s<=g.c.length;s++){const P=g.pts[s],Q=g.pts[s+1];
  const d=P.y===Q.y?(x<Math.min(P.x,Q.x)?Math.min(P.x,Q.x)-x:x>Math.max(P.x,Q.x)?x-Math.max(P.x,Q.x):0)+Math.abs(y-P.y):(y<Math.min(P.y,Q.y)?Math.min(P.y,Q.y)-y:y>Math.max(P.y,Q.y)?y-Math.max(P.y,Q.y):0)+Math.abs(x-P.x);
  if(d<bd){bd=d;best=s;}}return best;}
/* recorrido: camino más corto hacia el router (los patch panel se recorren puerto a puerto) */
function rkGraph(st){
  const node=(d,p)=>{const D=rkDev(st,d);return D&&D.k==='patch'?d+':'+p:d;};
  const adj=new Map(),add=(a,b,l)=>{if(!adj.has(a))adj.set(a,[]);adj.get(a).push([b,l]);};
  st.links.forEach(l=>{const a=node(l.a.d,l.a.p),b=node(l.b.d,l.b.p);add(a,b,l);add(b,a,l);});
  const root=(st.devs.find(d=>d.k==='router')||st.devs.find(d=>d.k==='switch')||{}).id;
  const prev=new Map();if(root){prev.set(root,null);const q=[root];while(q.length){const n=q.shift();for(const [m,l] of adj.get(n)||[])if(!prev.has(m)){prev.set(m,[n,l]);q.push(m);}}}
  return {node,prev,root,adj};
}
function rkTrace(st,sel){
  const G=rkGraph(st),devs=new Set(),links=new Set(),lines=[];
  const pathFrom=n=>{const out=[];let c=n;while(G.prev.has(c)&&G.prev.get(c)){const [p,l]=G.prev.get(c);out.push(l);c=p;}return out;};
  const starts=[];
  if(sel.t==='l'){const l=st.links.find(x=>x.id===sel.id);if(l)starts.push(G.node(l.a.d,l.a.p),G.node(l.b.d,l.b.p));}
  else if(sel.t==='p'){starts.push(G.node(sel.id,sel.p));}
  else{const D=rkDev(st,sel.id);if(!D)return null;if(D.k==='patch'){for(let p=1;p<=D.ports;p++)starts.push(D.id+':'+p);}else starts.push(D.id);}
  for(const s of starts){for(const l of pathFrom(s)){links.add(l.id);devs.add(l.a.d);devs.add(l.b.d);}
    /* hacia abajo: todo lo que cuelga de este equipo */
    for(const [n,v] of G.prev){if(!v)continue;let c=n,hit=false,chain=[];while(G.prev.has(c)&&G.prev.get(c)){const [p,l]=G.prev.get(c);chain.push(l);if(p===s){hit=true;break;}c=p;}if(hit)chain.forEach(l=>{links.add(l.id);devs.add(l.a.d);devs.add(l.b.d);});}}
  if(sel.t==='d'||sel.t==='p')devs.add(sel.id);
  /* texto del recorrido para equipos finales */
  const D=sel.t==='d'?rkDev(st,sel.id):null;
  if(D&&D.ports<=1){const ch=pathFrom(G.node(D.id,1));let txt=[D.name];let cur=D.id;
    ch.forEach(l=>{const far=l.a.d===cur||(G.node(l.a.d,l.a.p)===cur)?l.b:l.a,near=far===l.b?l.a:l.b,F=rkDev(st,far.d);cur=F.k==='patch'?F.id+':'+far.p:F.id;
      txt.push(F.k==='patch'?`patch ${far.p}`:(F.ports<=1?F.name:`${F.name} (puerto ${far.p})`));});
    lines.push(txt.join(' → '));}
  return {devs,links,lines};
}
/* ruta hasta el primer equipo activo, para revisar PoE */
function firstActive(st,d,p){let cur={d:d.id,p},seen=new Set();for(let k=0;k<20;k++){const ls=linksAt(st,rkDev(st,cur.d),cur.p).filter(l=>!seen.has(l.id));if(!ls.length)return null;const l=ls[0];seen.add(l.id);
  const far=(l.a.d===cur.d&&l.a.p===cur.p)?l.b:l.a,F=rkDev(st,far.d);if(!F)return null;if(F.k!=='patch')return {dev:F,p:far.p};
  const other=linksAt(st,F,far.p).filter(x=>x.id!==l.id);if(!other.length)return null;cur={d:F.id,p:far.p};}return null;}
function rkAlerts(st){const out=[];
  for(const d of st.devs){if(d.need){const fa=firstActive(st,d,1);if(!fa)out.push({k:'info',t:`${d.name} no está conectado.`,id:d.id});
      else if(!isPoePort(fa.dev,fa.p))out.push({k:'warn',t:`${d.name} necesita PoE, pero llega a ${devName(fa.dev,fa.p)}, que no da energía.`,id:d.id});}
    if(d.budget>0){let w=0;for(let p=1;p<=d.ports;p++){if(!isPoePort(d,p))continue;for(const e of st.devs){if(!e.need||!e.poew)continue;const fa=firstActive(st,e,1);if(fa&&fa.dev===d&&fa.p===p)w+=e.poew;}}
      if(w>d.budget)out.push({k:'warn',t:`${d.name}: el consumo PoE (${w} W) supera su presupuesto de ${d.budget} W.`,id:d.id});
      else if(w>d.budget*.8)out.push({k:'info',t:`${d.name}: va en ${w} de ${d.budget} W de PoE (más del 80 %).`,id:d.id});}}
  return out;}
/* acomodo por niveles: router arriba a todo lo ancho, lo que cuelga de él en una fila,
   patch panel a todo lo ancho y los puntos abajo; filas repartidas de forma pareja */
function rkArrange(st){
  const devs=st.devs;if(!devs.length)return;
  const root=devs.find(d=>d.k==='router')||devs.find(d=>d.k==='switch')||devs.find(isCard)||devs[0];
  const nb=new Map(devs.map(d=>[d.id,[]]));
  st.links.forEach(l=>{if(nb.has(l.a.d)&&nb.has(l.b.d)){nb.get(l.a.d).push({o:l.b.d,p:l.a.p,op:l.b.p});nb.get(l.b.d).push({o:l.a.d,p:l.b.p,op:l.a.p});}});
  const lvl=new Map([[root.id,0]]),par=new Map(),q=[root.id];
  while(q.length){const id=q.shift(),L=lvl.get(id);
    for(const n of nb.get(id)){const O=rkDev(st,n.o);if(!O||lvl.has(O.id))continue;
      if(O.k==='patch'){lvl.set(O.id,'patch');par.set(O.id,{d:id,p:n.p});
        for(const m of nb.get(O.id)){const E=rkDev(st,m.o);if(!E||lvl.has(E.id)||E.k==='patch')continue;par.set(E.id,{d:O.id,p:m.p});
          if(isCard(E)){lvl.set(E.id,(typeof L==='number'?L:0)+1);q.push(E.id);}else lvl.set(E.id,'via');}}
      else{lvl.set(O.id,(typeof L==='number'?L:0)+1);par.set(O.id,{d:id,p:n.p});if(isCard(O))q.push(O.id);}}}
  /* equipos aún sin conectar: van a su nivel según el tipo (equipos de rack en la fila de abajo del router, puntos y equipos finales en la última fila) */
  devs.forEach(d=>{if(lvl.has(d.id)||d.k==='patch')return;lvl.set(d.id,(isCard(d)||d.k==='ext')?1:'via');});
  /* routers adicionales: van arriba, debajo del principal y a todo lo ancho, aunque cuelguen de un switch */
  const core=devs.filter(d=>d.k==='router'&&d!==root);core.forEach(d=>lvl.set(d.id,'core'));
  const nums=[...new Set([...lvl.values()].filter(v=>typeof v==='number'))].sort((a,b)=>a-b);
  const rows=[];nums.forEach(n=>{rows.push({full:n===0,items:devs.filter(d=>lvl.get(d.id)===n)});if(n===0)core.forEach(c=>rows.push({full:true,items:[c]}));});
  if(!nums.length)core.forEach(c=>rows.push({full:true,items:[c]}));
  for(let i=rows.length-1;i>=0;i--)if(!rows[i].items.length)rows.splice(i,1);
  const patches=devs.filter(d=>lvl.get(d.id)==='patch'||(d.k==='patch'&&!lvl.has(d.id)));patches.forEach(p=>rows.push({full:true,items:[p]}));
  const via=devs.filter(d=>lvl.get(d.id)==='via');if(via.length)rows.push({full:false,items:via});
  const rest=devs.filter(d=>!lvl.has(d.id)&&d.k!=='patch');if(rest.length)rows.push({full:false,items:rest});
  const X=40,GAP=36,VG=120;
  rows.forEach(r=>{if(!r.full)r.bw=Math.max(150,...r.items.map(d=>isCard(d)?natW(d):150));});
  let TW=600;rows.forEach(r=>{TW=Math.max(TW,r.full?Math.max(...r.items.map(natW)):r.items.length*r.bw+(r.items.length-1)*GAP);});
  const px=d=>{const pp=par.get(d.id);if(!pp)return 1e9;const P=rkDev(st,pp.d);return P?portBox(P,pp.p).x+10:1e9;};
  let y=40;
  for(const r of rows){
    if(r.full){for(const d of r.items){d.x=X;d.y=y;d.w=TW;y+=RH(d)+VG;}continue;}
    r.items.sort((a,b)=>px(a)-px(b)||(par.get(a.id)?.p||0)-(par.get(b.id)?.p||0));
    const n=r.items.length,sp=n>1?(TW-n*r.bw)/(n-1):0;
    r.items.forEach((d,i)=>{d.w=r.bw;d.x=Math.round(n>1?X+i*(r.bw+sp):X+(TW-r.bw)/2);d.y=y;});
    y+=Math.max(...r.items.map(RH))+VG;}
  rkLanes(st);
}
/* carriles: los cables que salen de un mismo equipo comparten altura (bus); los del patch panel van escalonados.
   El tramo horizontal va en el primer hueco debajo del equipo de arriba, para no cruzar filas intermedias. */
function rkLanes(st){
  const tops=[...new Set(st.devs.map(d=>Math.round(d.y)))].sort((a,b)=>a-b);
  const groups=new Map();
  st.links.forEach(l=>{if(lcOk(l))return;const A=rkDev(st,l.a.d),B=rkDev(st,l.b.d);if(!A||!B)return;const up=A.y<=B.y?A:B,dn=up===A?B:A,upP=up===A?l.a.p:l.b.p;
    const ay=up.y+RH(up),nt=tops.find(t=>t>=ay+20),by=Math.min(dn.y,nt==null?dn.y:nt);if(by-ay<20){l.my=null;return;}
    const gk=Math.round(ay)+'|'+Math.round(by),key=up.k==='patch'?up.id+':'+upP:up.id;
    if(!groups.has(gk))groups.set(gk,{ay,by,lanes:new Map()});const G=groups.get(gk);
    if(!G.lanes.has(key))G.lanes.set(key,{x:portBox(up,upP).x,links:[]});G.lanes.get(key).links.push(l);});
  for(const G of groups.values()){const lanes=[...G.lanes.values()].sort((a,b)=>b.x-a.x),n=lanes.length,top=G.ay+14,bot=G.by-14;
    lanes.forEach((ln,k)=>{const ym=Math.round(n===1?(top+bot)/2:top+(bot-top)*k/(n-1));ln.links.forEach(l=>{l.my=ym;});});}
}
const rkAuto=()=>{if(S.kind==='rack'&&S.meta.auto!=='0')rkArrange(S);};
/* ---- filas (modo manual): agregar en una fila, crear fila entre filas, mover de fila ---- */
const RGAP=36,RVG=120;
function rkRows(st,skip){const m=new Map();st.devs.forEach(o=>{if(o===skip)return;const k=Math.round(o.y);if(!m.has(k))m.set(k,[]);m.get(k).push(o);});
  return [...m.entries()].map(([y,it])=>({y:+y,it:it.sort((a,b)=>a.x-b.x),bot:Math.max(...it.map(o=>o.y+RH(o))),left:Math.min(...it.map(o=>o.x)),right:Math.max(...it.map(o=>o.x+RW(o)))})).sort((a,b)=>a.y-b.y);}
function rkFrame(R){if(!R.length)return {minX:40,TW:600};const minX=Math.min(...R.map(r=>r.left));return {minX,TW:Math.max(600,...R.map(r=>r.right-minX))};}
const rkIsFull=(r,F)=>r.it.length===1&&RW(r.it[0])>=F.TW*0.8;
/* agranda los equipos de ancho completo (router principal, patch panel) para que todo siga alineado */
function rkWiden(R,F,TW){if(TW<=F.TW)return;R.forEach(r=>{if(rkIsFull(r,F)){r.it[0].x=F.minX;r.it[0].w=TW;}});F.TW=TW;}
/* reparte una fila a lo ancho del diagrama, todos del mismo ancho */
function rkSpread(R,F,items){const n=items.length;if(!n)return;
  const base=o=>{const w=o.w&&o.w<F.TW*0.8?o.w:0;return isCard(o)?Math.max(natW(o),w):(w||150);};
  const bw=Math.max(150,...items.map(base)),need=n*bw+(n-1)*RGAP;rkWiden(R,F,need);
  const sp=n>1?(F.TW-n*bw)/(n-1):0;items.forEach((o,i)=>{o.w=bw;o.x=Math.round(n>1?F.minX+i*(bw+sp):F.minX+(F.TW-bw)/2);});}
function rkShiftBelow(st,pb,dy,skip){st.devs.forEach(o=>{if(o!==skip&&o.y>pb)o.y+=dy;});st.links.forEach(l=>{if(l.my!=null&&l.my>pb)l.my+=dy;if(lcOk(l))l.c=l.c.map((v,k)=>k%2===0&&v>pb?v+dy:v);});}
const fullKind=d=>d.k==='router'||d.k==='patch';
/* saca un equipo de su fila: si queda vacía se cierra el hueco; si no, se reparte de nuevo */
function rkDetach(st,d){const all=rkRows(st),F=rkFrame(all),y=Math.round(d.y),row=all.find(r=>r.y===y);if(!row)return;
  const rest=row.it.filter(o=>o!==d),R=rkRows(st,d);
  if(!rest.length){const nx=all.find(r=>r.y>y);if(nx)rkShiftBelow(st,y,-(nx.y-y),d);}
  else if(!rkIsFull(row,F)){const r2=R.find(r=>r.y===y);rkSpread(R,F,r2.it);}
  st.links.forEach(l=>{if(l.a.d===d.id||l.b.d===d.id){l.my=null;l.c=null;}});}
/* pone el equipo al final de la fila indicada (por un equipo de esa fila) y la reparte */
function rkIntoRow(st,d,refId){const R=rkRows(st,d),F=rkFrame(R),ref=rkDev(st,refId),row=ref&&R.find(r=>r.it.includes(ref));if(!row)return false;
  d.y=row.y;d.x=row.right+1;rkSpread(R,F,[...row.it,d]);return true;}
/* crea una fila nueva debajo de la fila indicada (o arriba de todo) y pone ahí el equipo */
function rkNewRow(st,d,refId){const R=rkRows(st,d),F=rkFrame(R);let pb;
  if(refId==='top'){pb=R.length?R[0].y-RVG-1:40-RVG;}else{const ref=rkDev(st,refId),row=ref&&R.find(r=>r.it.includes(ref));if(!row)return false;pb=row.bot;}
  /* cables que cruzarán la fila nueva: se evita poner el equipo encima de ellos */
  const xs=[];st.links.forEach(l=>{const A=rkDev(st,l.a.d),B=rkDev(st,l.b.d);if(!A||!B||A===d||B===d)return;if((A.y<=pb)===(B.y<=pb))return;
    const up=A.y<=B.y?A:B,dn=up===A?B:A,dnP=dn===A?l.a.p:l.b.p;xs.push(anchor(dn,dnP,up).x,anchor(up,up===A?l.a.p:l.b.p,dn).x);});
  rkShiftBelow(st,pb,RH(d)+RVG,d);d.y=Math.round(pb+RVG);let warn=false;
  if(fullKind(d)){rkWiden(R,F,natW(d));d.x=F.minX;d.w=F.TW;warn=xs.length>0;}
  else{const w=isCard(d)?Math.max(natW(d),150):150;d.w=w;const c=F.minX+(F.TW-w)/2;let best=null;
    for(let x=F.minX;x<=F.minX+F.TW-w;x+=10){if(xs.some(v=>v>x-10&&v<x+w+10))continue;if(best==null||Math.abs(x-c)<Math.abs(best-c))best=x;}
    if(best==null){best=c;warn=xs.length>0;}d.x=Math.round(best);}
  return warn?'warn':true;}
/* x de los cables que atraviesan de lado a lado la franja [y0,y1] (sin terminar en ella) */
function rkCrossX(st,y0,y1){const xs=[];st.links.forEach((l,i)=>{const g=linkGeom(st,l,i);if(!g)return;
  [[g.a.x,g.a.y,g.ym],[g.b.x,g.ym,g.b.y]].forEach(([x,p,q])=>{if(Math.min(p,q)<y0+2&&Math.max(p,q)>y1-2)xs.push(x);});});return xs;}
/* hueco libre en una fila: sin equipos ni cables que la atraviesen; null si no hay */
function rkFreeX(st,d,row,F){const w=RW(d),xs=rkCrossX(st,row.y,row.y+RH(d)),busy=row.it.filter(o=>o!==d).map(o=>[o.x-RGAP/2,o.x+RW(o)+RGAP/2]);
  const c=F.minX+(F.TW-w)/2;let best=null;
  for(let x=F.minX;x<=F.minX+F.TW-w;x+=10){if(xs.some(v=>v>x-10&&v<x+w+10))continue;if(busy.some(([p,q])=>x<q&&x+w>p))continue;if(best==null||Math.abs(x-c)<Math.abs(best-c))best=x;}
  return best;}
/* con el acomodo automático apagado: ubica un equipo nuevo en la fila que le corresponde según su tipo */
function rkPlaceNew(st,d){
  const R=rkRows(st,d);if(!R.length){d.x=40;d.y=40;if(fullKind(d))d.w=600;return 'la fila de arriba';}
  const F=rkFrame(R),cls=o=>o.k==='patch'?'patch':(isCard(o)||o.k==='ext')?'mid':'end';
  const C=R.map(r=>{const c={mid:0,end:0,patch:0};r.it.forEach(o=>c[cls(o)]++);return c;});
  const rootRow=R[0].it.length===1,want=cls(d);
  const tooWide=r=>{const n=r.it.length+1,bw=Math.max(150,...[...r.it,d].map(o=>isCard(o)?natW(o):150));return n*bw+(n-1)*RGAP>F.TW*1.25;};
  /* entra en la fila: si nada la cruza se reparte; si la cruzan cables, se busca un hueco libre sin mover nada */
  const tryRow=r=>{if(!rkCrossX(st,r.y,r.y+Math.max(...r.it.map(RH))).length){if(tooWide(r))return false;rkIntoRow(st,d,r.it[0].id);return true;}
    if(!isCard(d))d.w=150;else if(!d.w)d.w=Math.max(natW(d),150);const x=rkFreeX(st,d,r,F);if(x==null)return false;d.x=Math.round(x);d.y=r.y;return true;};
  if(want==='mid'){const ok=R.map((r,i)=>i).filter(i=>!(i===0&&rootRow)&&C[i].patch===0&&C[i].mid>=C[i].end&&C[i].mid>0);
    const fit=ok.find(i=>tryRow(R[i]));if(fit!=null)return fit===ok[0]?'la fila de equipos':'la segunda fila de equipos';
    if(ok.length){rkNewRow(st,d,R[ok[ok.length-1]].it[0].id);return 'una fila nueva debajo de la fila de equipos (la otra ya estaba llena)';}
    rkNewRow(st,d,R[0].it[0].id);return 'una fila nueva debajo del router';}
  if(want==='end'){const ok=R.map((r,i)=>i).filter(i=>!(i===0&&rootRow)&&C[i].patch===0&&C[i].end>C[i].mid);
    const fit=[...ok].reverse().find(i=>tryRow(R[i]));if(fit!=null)return 'la fila de puntos';
    rkNewRow(st,d,R[ok.length?ok[ok.length-1]:R.length-1].it[0].id);return 'una fila nueva de puntos';}
  let i=-1;C.forEach((c,k)=>{if(c.patch>0)i=k;});
  if(i<0){const e=R.findIndex((r,k)=>k>0&&C[k].end>C[k].mid&&C[k].patch===0);i=e>0?e-1:R.length-1;}
  rkNewRow(st,d,R[i].it[0].id);return 'la fila del patch panel';
}
/* ordenar respetando las filas que armó el usuario: mismo orden de filas y de equipos,
   anchos parejos, filas repartidas a lo ancho y separación uniforme */
function rkTidy(st){const R=rkRows(st);if(!R.length)return;const F0=rkFrame(R),X=40;
  const full=r=>r.it.length===1&&(fullKind(r.it[0])||RW(r.it[0])>=F0.TW*0.8);
  const bwOf=r=>Math.max(150,...r.it.map(o=>isCard(o)?natW(o):150));
  let TW=600;R.forEach(r=>{TW=Math.max(TW,full(r)?natW(r.it[0]):r.it.length*bwOf(r)+(r.it.length-1)*RGAP);});
  let y=40;
  for(const r of R){if(full(r)){const d=r.it[0];d.x=X;d.y=y;d.w=TW;}
    else{const n=r.it.length,bw=bwOf(r),sp=n>1?(TW-n*bw)/(n-1):0;r.it.forEach((d,i)=>{d.w=bw;d.y=y;d.x=Math.round(n>1?X+i*(bw+sp):X+(TW-bw)/2);});}
    y+=Math.max(...r.it.map(RH))+RVG;}
  st.links.forEach(l=>{l.c=null;});rkLanes(st);}
const rowLabel=(r,i)=>{const n=r.it.map(o=>o.name).join(', ');return `Fila ${i+1} · ${n.length>38?n.slice(0,36)+'…':n}`;};
function rkStats(st){const act=st.devs.filter(d=>d.ports>1);let used=0,tot=0;for(const d of act){tot+=d.ports;for(let p=1;p<=d.ports;p++)if(linksAt(st,d,p).length)used++;}
  return {kind:'rack',devs:st.devs.filter(d=>d.u>0).length,points:st.devs.filter(d=>d.ports<=1&&d.u===0).length,links:st.links.length,used,tot,alerts:rkAlerts(st).filter(a=>a.k==='warn').length};}
function rkBBox(st){rkPrep(st);let a=Infinity,b=Infinity,c=-Infinity,e=-Infinity;st.devs.forEach(d=>{a=Math.min(a,d.x);b=Math.min(b,d.y);c=Math.max(c,d.x+RW(d));e=Math.max(e,d.y+RH(d));});
  st.links.forEach((l,i)=>{const g=linkGeom(st,l,i);if(g)g.pts.forEach(p=>{a=Math.min(a,p.x);c=Math.max(c,p.x);b=Math.min(b,p.y);e=Math.max(e,p.y);});});
  if(a===Infinity)return {x:0,y:0,w:800,h:500};return {x:a,y:b,w:c-a,h:e-b};}
/* ruta del cable con desvíos: si un tramo vertical atraviesa otro equipo y cae sobre un puerto,
   se corre al hueco libre más cercano; devuelve el trazo y los tramos que van por encima de equipos */
function rkRoute(st,l,i){const g=linkGeom(st,l,i);if(!g)return null;
  const others=st.devs.filter(D=>D.id!==l.a.d&&D.id!==l.b.d),over=[];
  const vert=(x,p,q)=>{const dir=q>=p?1:-1;let s='';
    const hits=others.filter(D=>x>D.x+2&&x<D.x+RW(D)-2&&Math.max(p,q)>D.y+2&&Math.min(p,q)<D.y+RH(D)-2).sort((a,b)=>dir*(a.y-b.y));
    for(const D of hits){const top=D.y,bot=D.y+RH(D),e1=dir>0?top-12:bot+12,e2=dir>0?bot+12:top-12;let gx=x;
      {/* zonas a evitar: puertos y textos del equipo */const bx=[],W=RW(D);
        if(isCard(D)){for(let k=1;k<=D.ports;k++){const b=portBox(D,k);bx.push([b.x+3,b.x+b.w-3]);}bx.push([D.x+7,D.x+11+D.name.length*7.6]);if(D.sub)bx.push([D.x+W-11-D.sub.length*6,D.x+W-7]);}
        else{const tw=Math.max(D.name.length*7.6,(D.sub||'').length*6)/2;bx.push([D.x+W/2-tw-1,D.x+W/2+tw+1]);}
        const bad=v=>bx.some(([u,w])=>v>u-5&&v<w+5);
        if(bad(x)){const c=[];bx.forEach(([u,w])=>c.push(u-6,w+6));gx=c.filter(v=>!bad(v)&&v>D.x+8&&v<D.x+W-8).sort((u,v)=>Math.abs(u-x)-Math.abs(v-x))[0];if(gx==null)gx=x;}}
      if(gx!==x&&(e1-p)*dir>0&&(q-e2)*dir>0){s+=`V${e1}H${gx}V${e2}H${x}`;over.push(`M${gx} ${top-1}V${bot+1}`);}
      else{const a=Math.max(Math.min(p,q),top-1),b=Math.min(Math.max(p,q),bot+1);if(b>a+2)over.push(`M${x} ${a}V${b}`);}}
    return s+`V${q}`;};
  let d=`M${g.a.x} ${g.a.y}`;
  for(let k=0;k<g.pts.length-1;k++){const P=g.pts[k],Q=g.pts[k+1];if(P.x===Q.x&&P.y===Q.y)continue;
    if(P.x===Q.x)d+=vert(P.x,P.y,Q.y);
    else{d+=`H${Q.x}`;others.forEach(D=>{const x0=D.x,x1=D.x+RW(D);if(P.y<=D.y+2||P.y>=D.y+RH(D)-2)return;const p=Math.max(Math.min(P.x,Q.x),x0-1),q=Math.min(Math.max(P.x,Q.x),x1+1);if(q>p+2)over.push(`M${p} ${P.y}H${q}`);});}}
  return {g,d,over:over.join('')};}
function rkBody(st,exp,hl,sel){
  rkPrep(st);let o='';const dim=x=>hl&&!x?' opacity="0.16"':'';
  const routes=st.links.map((l,i)=>rkRoute(st,l,i));
  st.links.forEach((l,i)=>{const r=routes[i];if(!r)return;const c=LT[l.t].c,on=!hl||hl.links.has(l.id),s=sel&&sel.t==='l'&&sel.id===l.id;
    o+=`<g data-l="${l.id}"${dim(on)}><path d="${r.d}" fill="none" stroke="${c}" stroke-width="${s?4:(hl&&on?3.2:2.2)}" stroke-linejoin="round"/>`;
    if(!exp)o+=`<path d="${r.d}" fill="none" stroke="transparent" stroke-width="12"/>`;o+='</g>';});
  const conn=new Set();st.links.forEach(l=>{conn.add(l.a.d);conn.add(l.b.d);});
  for(const d of st.devs){const [f,s,t]=kcol(d),w=RW(d),h=RH(d),on=!hl||hl.devs.has(d.id),sd=sel&&(sel.t==='d'||sel.t==='p')&&sel.id===d.id,loose=!exp&&!conn.has(d.id)&&d.ports>0;
    o+=`<g data-d="${d.id}"${dim(on)}><rect x="${d.x}" y="${d.y}" width="${w}" height="${h}" rx="10" fill="${f}" stroke="${sd?'#2563eb':s}" stroke-width="${sd?2.5:(loose?1.6:1)}"${loose&&!sd?' stroke-dasharray="6 4"':''}/>`;
 if(!isCard(d)){o+=`<text x="${d.x+w/2}" y="${d.y+(d.sub?20:29)}" text-anchor="middle" font-size="13" font-weight="700" fill="${t}">${esc(d.name)}</text>`;
      if(d.sub)o+=`<text x="${d.x+w/2}" y="${d.y+37}" text-anchor="middle" font-size="11" fill="${s}">${esc(d.sub)}</text>`;}
    else{o+=`<text x="${d.x+12}" y="${d.y+21}" font-size="13" font-weight="700" fill="${t}">${esc(d.name)}</text>`;
      if(d.sub&&d.name.length*7.6+d.sub.length*6+34<w)o+=`<text x="${d.x+w-12}" y="${d.y+21}" text-anchor="end" font-size="11" fill="${s}">${esc(d.sub)}</text>`;
      for(let p=1;p<=d.ports;p++){const b=portBox(d,p),ls=linksAt(st,d,p),c=ls.length?LT[ls[0].t].c:null,sp=sel&&sel.t==='p'&&sel.id===d.id&&sel.p===p;
        const pi=pInfo(d,p),se=pi&&secOf(st,pi.s),bad=pi&&PBAD.has(pi.st),vac=pi&&pi.st==='vac';
        const tip=[`${d.name} · puerto ${p}`,pi&&pi.n,se&&se.name,pi&&pi.st&&PST[pi.st],ls.length?'→ '+ls.map(l=>{const far=l.a.d===d.id&&l.a.p===p?l.b:l.a,F=rkDev(st,far.d);return F?devName(F,far.p):'';}).join(', '):'libre'].filter(Boolean).join(' · ');
        let g=`<g data-p="${d.id}:${p}"><title>${esc(tip)}</title>`;
        if(se){g+=`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="22" rx="3" fill="${se.c1}"/>`;if(se.c2)g+=`<path d="M${b.x+b.w/2} ${b.y}H${b.x+b.w-3}a3 3 0 0 1 3 3v16a3 3 0 0 1 -3 3H${b.x+b.w/2}z" fill="${se.c2}"/>`;}
        g+=`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="22" rx="3" fill="${se?'none':(vac?'#e2e8f0':(c?c+'33':'#ffffff'))}" stroke="${bad?'#dc2626':(sp?'#2563eb':(c||'#94a3b8'))}" stroke-width="${bad?2.6:(sp?2.2:1)}"${c||bad||se?'':' stroke-dasharray="3 2"'}/>`;
        if(sp&&bad)g+=`<rect x="${b.x-3}" y="${b.y-3}" width="${b.w+6}" height="28" rx="5" fill="none" stroke="#2563eb" stroke-width="1.6"/>`;
        const tc=se?(se.c2?'#ffffff':inkOn(se.c1)):(c?t:'#64748b');
        g+=`<text x="${b.x+b.w/2}" y="${b.y+15}" text-anchor="middle" font-size="10" font-weight="${c||se?700:400}" fill="${tc}"${se&&se.c2?' stroke="#0f172a" stroke-width="2.2" paint-order="stroke"':''}>${p}</text>`+
          (isPoePort(d,p)?`<circle cx="${b.x+b.w-3}" cy="${b.y+3}" r="2.2" fill="#BA7517" stroke="#fff" stroke-width=".8"/>`:'')+'</g>';o+=g;}}
    o+='</g>';}
  /* cables que pasan por encima de otro equipo: ese tramo va punteado y sobre el equipo, para que no parezca que llega a sus puertos */
  st.links.forEach((l,i)=>{const r=routes[i];if(!r||!r.over)return;const c=LT[l.t].c,on=!hl||hl.links.has(l.id),s=sel&&sel.t==='l'&&sel.id===l.id;
    o+=`<g${dim(on)} pointer-events="none"><path d="${r.over}" stroke="#fff" stroke-width="7" opacity="0.95"/><path d="${r.over}" stroke="${c}" stroke-width="${s?3.4:2.2}" stroke-dasharray="5 4"/></g>`;});
  if(!exp){st.links.forEach((l,i)=>{if(!(sel&&sel.t==='l'&&sel.id===l.id))return;const g=linkGeom(st,l,i);if(!g)return;
    for(let k=1;k<=g.c.length;k++){const P=g.pts[k],Q=g.pts[k+1],h=P.y===Q.y,mx=(P.x+Q.x)/2,my=(P.y+Q.y)/2;if(Math.abs(P.x-Q.x)+Math.abs(P.y-Q.y)<14)continue;
      o+=`<g data-lh="${l.id}:${k}" style="cursor:${h?'ns-resize':'ew-resize'}"><rect x="${mx-10}" y="${my-10}" width="20" height="20" fill="transparent"/><rect x="${mx-(h?8:4)}" y="${my-(h?4:8)}" width="${h?16:8}" height="${h?8:16}" rx="3" fill="#2563eb" stroke="#fff" stroke-width="1.5"/></g>`;}
    for(let k=2;k<g.pts.length-2;k++){const P=g.pts[k];o+=`<circle cx="${P.x}" cy="${P.y}" r="3" fill="#fff" stroke="#2563eb" stroke-width="1.5" pointer-events="none"/>`;}});}
  return o;
}

/* editor */
const rsvg=$('#rsvg'),rcv=$('#rcv'),rPanel=$('#rPanel');
let rsel=null,rtool='sel',rA=null,rdrag=null,rMsg=null,rHl=null;const rview={x:0,y:0,k:1};
const rHints={sel:'Arrastra los equipos para ordenarlos. Toca un equipo, un puerto (para ponerle etiqueta, sector y estado) o un cable para editarlo; doble clic sobre un cable para doblarlo. Arrastra el fondo para desplazarte; rueda del mouse o dos dedos para acercar.',
  link:'Haz clic en un puerto y luego en otro (o en un punto de red) para crear el patch cord. Esc para cancelar.'};
function rSetTool(t){rtool=t;rA=null;document.querySelectorAll('#rTools button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));$('#rgT').hidden=t!=='link';$('#rHint').textContent=rHints[t];rcv.className='cv'+(t==='link'?' draw':'');rRender();}
document.querySelectorAll('#rTools button').forEach(b=>b.onclick=()=>rSetTool(b.dataset.t));
$('#rAddT').innerHTML=[...new Set(Object.values(RT).map(t=>t.g))].map(g=>`<optgroup label="${g}">${Object.entries(RT).filter(([,t])=>t.g===g).map(([k,t])=>`<option value="${k}">${esc(t.n)}${t.s&&t.k!=='point'?' · '+esc(t.s):''}</option>`).join('')}</optgroup>`).join('');
/* opciones de ubicación: automático, dentro de una fila, o fila nueva entre filas */
function rWhereOpts(skip){const R=rkRows(S);let a='',b='';R.forEach((r,i)=>{const it=r.it.filter(o=>o!==skip);if(!it.length)return;
    if(!r.it.includes(skip))a+=`<option value="in:${it[0].id}">En la ${esc(rowLabel({it},i))}</option>`;b+=`<option value="new:${it[0].id}">Fila nueva debajo de la fila ${i+1}</option>`;});
  return a+`<option value="new:top">Fila nueva arriba de todo</option>`+b;}
function rWhereFill(){const el=$('#rWhere');if(!el||document.activeElement===el)return;const v=el.value;
  el.innerHTML=`<option value="auto">Ubicar según el tipo</option>`+(S.devs.length?rWhereOpts():'');if([...el.options].some(x=>x.value===v))el.value=v;}
/* aplica una ubicación elegida; con el acomodo automático encendido lo apaga para respetarla */
function rApplyWhere(d,v){let off=false;if(S.meta.auto!=='0'){S.meta.auto='0';off=true;}const [t,ref]=v.split(':');let r;
  r=t==='in'?rkIntoRow(S,d,ref):rkNewRow(S,d,ref);if(!r)rkPlaceNew(S,d);rkLanes(S);
  return (off?'Apagué el acomodo automático para respetar la fila que elegiste. ':'')+(r==='warn'?'Ojo: hay cables que pasan por esa fila; si quedan encima del equipo, muévelo o usa "Ordenar ahora".':'');}
$('#rAdd').onclick=()=>{if(S.kind!=='rack')return;const k=$('#rAddT').value,d=rackDev(k,0,0),v=$('#rWhere').value||'auto';
  if(d.k==='point'){const n=S.devs.filter(x=>x.k==='point').length+1;d.name='Punto '+n;d.sub='';}
  S.devs.push(d);let txt;
  if(v==='auto'){let where='su nivel';if(S.meta.auto!=='0')rkArrange(S);else{where=rkPlaceNew(S,d);rkLanes(S);}txt=`Se agregó ${d.name} en ${where}.`;}
  else{const extra=rApplyWhere(d,v);txt=`Se agregó ${d.name} donde elegiste. ${extra}`;}
  rsel={t:'d',id:d.id};rMsg={t:`${txt} Tiene borde punteado hasta que lo conectes con "Conectar puertos".`,k:'ok',key:d.id};$('#rWhere').value='auto';commit();rFit();};
$('#rArr').onclick=()=>{if(S.kind!=='rack')return;rMsg=null;
  if(S.meta.auto==='0'){rkTidy(S);commit();rFit();$('#rHint').textContent='Listo: ordené el diagrama respetando tus filas (mismo orden, anchos parejos y alineados). Si prefieres que lo reorganice según las conexiones, activa "Acomodo automático". Puedes deshacerlo con Deshacer.';}
  else{S.links.forEach(l=>{l.c=null;});rkArrange(S);commit();rFit();$('#rHint').textContent='Listo: diagrama organizado por niveles según las conexiones. Puedes deshacerlo con Deshacer.';}};
$('#rAuto').onchange=e=>{S.meta.auto=e.target.checked?'1':'0';if(e.target.checked)rkArrange(S);commit();rFit();$('#rHint').textContent=e.target.checked?'Acomodo automático activado: el diagrama se reorganiza solo cada vez que agregas, conectas o borras algo.':'Acomodo automático desactivado: ahora puedes ubicar los equipos a mano. Usa "Ordenar ahora" cuando quieras organizarlo.';};
$('#rUndo').onclick=undo;$('#rRedo').onclick=redo;$('#rFit').onclick=()=>rFit();
$('#rProj').onclick=()=>{commit();rsel={t:'proj'};rRenderPanel();};
function rWorld(e){const r=rcv.getBoundingClientRect();return {x:rview.x+(e.clientX-r.left)/rview.k,y:rview.y+(e.clientY-r.top)/rview.k};}
function rFit(){const r=rcv.getBoundingClientRect();if(!r.width)return;const bb=rkBBox(S),m=24,P=dockPad(rcv),W=r.width-P.l-P.r;rview.k=Math.max(.1,Math.min((W-m*2)/bb.w,(r.height-m*2)/bb.h,1.6));
  rview.x=bb.x-(P.l+(W-bb.w*rview.k)/2)/rview.k;rview.y=bb.y-(r.height/rview.k-bb.h)/2;rRender();}
function rRender(){if(S.kind!=='rack')return;const r=rcv.getBoundingClientRect();rsvg.setAttribute('viewBox',`${rview.x} ${rview.y} ${Math.max(1,r.width)/rview.k} ${Math.max(1,r.height)/rview.k}`);
  rHl=rsel&&rsel.t!=='proj'?rkTrace(S,rsel):null;let o=rkBody(S,false,rHl,rsel);
  if(rtool==='link'&&rA){const d=rkDev(S,rA.d);if(d){const b=!isCard(d)?{x:d.x,y:d.y,w:RW(d),h:RH(d)}:portBox(d,rA.p);o+=`<rect x="${b.x-4}" y="${b.y-4}" width="${b.w+8}" height="${b.h+8}" rx="5" fill="none" stroke="#f59e0b" stroke-width="${3/rview.k}" pointer-events="none"/>`;}}
  rsvg.innerHTML=o;$('#rUndo').disabled=hi<=0;$('#rRedo').disabled=hi>=hist.length-1;}
/* conecta en espejo: puertos a..b de A con los puertos c, c+1… de B */
function rkMirror(st,A,a,b,B,c){const res={ok:0,skip:[]};for(let p=a,q=c;p<=b;p++,q++){
    if(q>B.ports){res.skip.push(`${B.name} no tiene puerto ${q}`);continue;}
    if(linksAt(st,A,p).length>=maxPerPort(A)){res.skip.push(`${A.name} P${p} ya ocupado`);continue;}
    if(linksAt(st,B,q).length>=maxPerPort(B)){res.skip.push(`${B.name} P${q} ya ocupado`);continue;}
    st.links.push({id:uid(),a:{d:A.id,p},b:{d:B.id,p:q},t:cmdAutoType(A,p,B,q),vlan:'',label:'',notes:'',my:null,c:null});res.ok++;}
  return res;}
function rLinkType(A,pa,B,pb){const v=$('#rLinkT').value;if(v)return v;if(isPoePort(A,pa)||isPoePort(B,pb))return 'poe';if(A.k==='ext'||B.k==='ext'||A.k==='server'||B.k==='server')return 'otr';return 'dat';}
function rTryLink(a,b){const A=rkDev(S,a.d),B=rkDev(S,b.d);if(!A||!B)return 'Equipo no encontrado.';if(A===B)return 'Conecta puertos de equipos distintos.';
  for(const [D,p] of [[A,a.p],[B,b.p]])if(linksAt(S,D,p).length>=maxPerPort(D))return `${devName(D,p)} ya está ocupado${D.k==='patch'?' por los dos lados':''}.`;
  if(S.links.some(l=>(l.a.d===A.id&&l.a.p===a.p&&l.b.d===B.id&&l.b.p===b.p)||(l.b.d===A.id&&l.b.p===a.p&&l.a.d===B.id&&l.a.p===b.p)))return 'Esos puertos ya están conectados.';
  const l={id:uid(),a,b,t:rLinkType(A,a.p,B,b.p),vlan:'',label:'',notes:'',my:null};S.links.push(l);rkAuto();rsel={t:'l',id:l.id};rMsg={t:`Conectado: ${devName(A,a.p)} ↔ ${devName(B,b.p)}.`,k:'ok',key:l.id};commit();return null;}
const rptrs=new Map();let rpin=null;
rsvg.addEventListener('pointerdown',e=>{if(e.button===2)return;commit();rsvg.setPointerCapture(e.pointerId);rptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});const w=rWorld(e);
  /* dos dedos: zoom con pellizco (cancela lo que hacía el primer dedo) */
  if(rptrs.size===2){const [p1,p2]=[...rptrs.values()],r=rcv.getBoundingClientRect(),mx=(p1.x+p2.x)/2,my=(p1.y+p2.y)/2;
    if(rdrag&&rdrag.m==='mv'&&rdrag.moved){const D=rkDev(S,rdrag.id);if(D){D.x=rdrag.x0;D.y=rdrag.y0;}}
    rdrag=null;rpin={d:Math.hypot(p1.x-p2.x,p1.y-p2.y)||1,k:rview.k,wx:rview.x+(mx-r.left)/rview.k,wy:rview.y+(my-r.top)/rview.k};rRender();return;}
  if(rptrs.size>2)return;
  const pe=e.target.closest('[data-p]'),de=e.target.closest('[data-d]'),le=e.target.closest('[data-l]'),lh=e.target.closest('[data-lh]');
  if(rtool==='link'){let tgt=null;if(pe){const [d,p]=pe.dataset.p.split(':');tgt={d,p:+p};}else if(de){const D=rkDev(S,de.dataset.d);if(D&&D.ports===1&&!isCard(D))tgt={d:D.id,p:1};}
    if(!tgt){$('#rHint').textContent='Haz clic justo sobre un puerto numerado o sobre un punto de red.';return;}
    if(!rA){rA=tgt;const D=rkDev(S,tgt.d);$('#rHint').textContent=`Origen: ${devName(D,tgt.p)}. Ahora haz clic en el puerto de destino.`;rRender();return;}
    const err=rTryLink(rA,tgt);rA=null;$('#rHint').textContent=err||rHints.link;if(err)rRender();return;}
  if(lh){const [lid,ks]=lh.dataset.lh.split(':'),l=S.links.find(x=>x.id===lid);if(l){const g=linkGeom(S,l,S.links.indexOf(l)),k=+ks||1;l.c=[...g.c];l.my=null;
    const h=k%2===1;rdrag={m:'lh',id:l.id,k,h,s0:h?w.y:w.x,v0:l.c[k-1]};}return;}
  if(pe){const [d,p]=pe.dataset.p.split(':');rsel={t:'p',id:d,p:+p};rdrag={m:'mv',id:d,sx:w.x,sy:w.y,x0:rkDev(S,d).x,y0:rkDev(S,d).y,moved:false};rRender();rRenderPanel();return;}
  if(de){rsel={t:'d',id:de.dataset.d};const D=rkDev(S,de.dataset.d);rdrag={m:'mv',id:D.id,sx:w.x,sy:w.y,x0:D.x,y0:D.y,moved:false};rRender();rRenderPanel();return;}
  if(le){rsel={t:'l',id:le.dataset.l};rRender();rRenderPanel();return;}
  if(rsel){rsel=null;rRenderPanel();}rdrag={m:'pan',cx:e.clientX,cy:e.clientY,vx:rview.x,vy:rview.y};rRender();});
rsvg.addEventListener('pointermove',e=>{if(rptrs.has(e.pointerId))rptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(rpin&&rptrs.size>=2){const [p1,p2]=[...rptrs.values()],r=rcv.getBoundingClientRect(),mx=(p1.x+p2.x)/2,my=(p1.y+p2.y)/2;
    rview.k=Math.min(4,Math.max(.15,rpin.k*Math.hypot(p1.x-p2.x,p1.y-p2.y)/rpin.d));rview.x=rpin.wx-(mx-r.left)/rview.k;rview.y=rpin.wy-(my-r.top)/rview.k;rRender();return;}
  if(!rdrag)return;const w=rWorld(e);
  if(rdrag.m==='pan'){rview.x=rdrag.vx-(e.clientX-rdrag.cx)/rview.k;rview.y=rdrag.vy-(e.clientY-rdrag.cy)/rview.k;rRender();return;}
  if(rdrag.m==='mv'){const D=rkDev(S,rdrag.id);if(!D)return;const dx=w.x-rdrag.sx,dy=w.y-rdrag.sy;if(Math.hypot(dx,dy)*rview.k>3)rdrag.moved=true;if(!rdrag.moved)return;D.x=Math.round((rdrag.x0+dx)/10)*10;D.y=Math.round((rdrag.y0+dy)/10)*10;
    {const o2=S.devs.find(x=>x!==D&&Math.abs(x.y-D.y)<24);if(o2)D.y=o2.y;}rRender();return;}
  if(rdrag.m==='lh'){const l=S.links.find(x=>x.id===rdrag.id);if(l&&lcOk(l)){l.c[rdrag.k-1]=Math.round((rdrag.v0+(rdrag.h?w.y:w.x)-rdrag.s0)/5)*5;rRender();}}});
/* doble clic sobre un cable: agrega un quiebre en ese punto */
rsvg.addEventListener('dblclick',e=>{if(S.kind!=='rack'||rtool!=='sel')return;const le=e.target.closest('[data-l]');if(!le)return;const l=S.links.find(x=>x.id===le.dataset.l);if(!l)return;
  const w=rWorld(e),g=linkGeom(S,l,S.links.indexOf(l)),k=lcNearest(g,w.x,w.y);if(k&&lcAddBend(S,l,k,w.x,w.y)){rsel={t:'l',id:l.id};rMsg={t:'Quiebre agregado: arrastra los cuadritos azules para acomodar el cable.',k:'ok',key:l.id};commit();rRenderAll();}});
const rEnd=e=>{rptrs.delete(e.pointerId);if(rptrs.size<2)rpin=null;if(!rdrag)return;if(rdrag.m==='lh'){const l=S.links.find(x=>x.id===rdrag.id);if(l)lcSimplify(S,l);}rdrag=null;commit();rRender();};
rsvg.addEventListener('pointerup',rEnd);rsvg.addEventListener('pointercancel',rEnd);
rcv.addEventListener('wheel',e=>{if(e.target.closest('.panel'))return;e.preventDefault();const r=rcv.getBoundingClientRect(),w=rWorld(e);rview.k=Math.min(4,Math.max(.2,rview.k*(e.deltaY>0?.9:1.1)));
  rview.x=w.x-(e.clientX-r.left)/rview.k;rview.y=w.y-(e.clientY-r.top)/rview.k;rRender();},{passive:false});
new ResizeObserver(()=>{if(rcv.getBoundingClientRect().width)rRender();}).observe(rcv);
function rDelSel(){if(!rsel)return;if(rsel.t==='l')S.links=S.links.filter(l=>l.id!==rsel.id);
  else if(rsel.t==='d'){const id=rsel.id;S.devs=S.devs.filter(d=>d.id!==id);S.links=S.links.filter(l=>l.a.d!==id&&l.b.d!==id);}else return;rsel=null;rkAuto();commit();}
window.addEventListener('keydown',e=>{if($('#vRack').hidden||!$('#modal').hidden||!$('#cmdModal').hidden)return;const inField=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  if(e.key==='Escape'){if(rA){rA=null;rRender();$('#rHint').textContent=rHints.link;}else if(rtool!=='sel')rSetTool('sel');else if(!inField&&rsel){rsel=null;rRenderAll();}return;}
  if(inField)return;if((e.key==='Delete'||e.key==='Backspace')&&rsel){e.preventDefault();rDelSel();return;}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return;}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();}});

