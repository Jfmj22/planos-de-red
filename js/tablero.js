/* ---------- tablero eléctrico: datos, dibujo del frente y editor ---------- */
const TB_COMP={main:'Interruptor general',rcd:'Diferencial',mcb:'Termomagnético',spd:'Protector de sobretensión'};
const TBM=38,TBD=128,TBR=250,TBP=34;   /* ancho de módulo, alto del aparato, alto de cada fila, margen lateral */
let tbSel=null,tbPanelFor=null,tbSim=false,tbView='ed',tbDrag=null,tbS=null;
const tbDev=(st,id)=>st.devs.find(d=>d.id===id);
function tbNewLoad(n,q){const c=tbCarga(n)||{n,w:100,pf:1};return {id:uid(),n:c.n,w:c.w,q:q||1,pf:c.pf||1,on:true};}
function tbNewDev(st,k,tipo){
  const n=st.devs.filter(d=>d.k==='mcb').length+1,d={id:uid(),k,name:'',in:16,c:'C',p:1,ma:30,mm:2.5,len:10,m:'B1',g:1,v:0,up:'',ty:'A',ka:6,cont:false,hum:false,fa:0,ll:false,loads:[]};
  if(k==='main'){d.name='General';d.in=40;d.p=2;}
  else if(k==='rcd'){d.name='Diferencial';d.in=40;d.p=2;d.fa=st.devs.filter(x=>x.k==='rcd'&&!x.ll).length%(st.sup.legs||1);}
  else if(k==='spd'){d.name='Protector de sobretensión';d.p=2;}
  else{d.name='Circuito '+n;const Lg=st.sup.legs||1,p2=!!(tipo&&tipo.p===2),p3=!!(tipo&&tipo.p===3),rc=st.devs.filter(x=>x.k==='rcd'&&(p3?!!x.tri:(!x.tri&&(Lg<2||p2===!!x.ll))));d.fa=st.devs.filter(x=>x.k==='mcb'&&x.p===1).length%Lg;
    if(rc.length){const cnt=r=>st.devs.filter(x=>x.up===r.id).length,r0=rc.reduce((a,b)=>cnt(b)<cnt(a)?b:a);d.up=r0.id;if(Lg>1&&(!r0.ll||Lg>2))d.fa=r0.fa;}
    if(tipo){d.name=tipo.n;d.p=tipo.p;d.in=tipo.in;d.c=tipo.c;d.mm=tipo.mm;d.len=tipo.len;d.hum=!!tipo.hum;if(tipo.ll)d.v=tbVll(st.sup.v,st.sup);d.loads=tipo.loads.map(([nm,q])=>tbNewLoad(nm,q));}}
  if(st.sup&&st.sup.tipo==='ench')tbAjustaEnch(st,d);
  return d;}
/* acomoda el aparato en el primer riel con espacio; si no cabe, crea otro riel */
function tbPlace(st,d){const w=tbMods(d),used=r=>r.ids.reduce((a,id)=>a+tbMods(tbDev(st,id)||{k:'mcb'}),0);
  if(d.k==='mcb'&&d.up){const rr=st.rows.find(x=>x.ids.includes(d.up));
    if(rr&&used(rr)+w<=rr.mods){let at=rr.ids.indexOf(d.up);rr.ids.forEach((id,i)=>{const q=tbDev(st,id);if(i>at&&q&&q.k==='mcb'&&q.up===d.up)at=i;});rr.ids.splice(at+1,0,d.id);return;}}
  let r=st.rows.find(x=>used(x)+w<=x.mods);if(!r){r={id:uid(),mods:st.rows[st.rows.length-1].mods,ids:[]};st.rows.push(r);}r.ids.push(d.id);}
/* orden recomendado: general, protector, y cada diferencial seguido de sus circuitos (por fase: 1P, luego 2P y 3P); lo que no tiene diferencial al final */
function tbOrdenar(st){
  const all=tbOrden(st),before=all.map(d=>d.id).join(),main=all.filter(d=>d.k==='main'),spd=all.filter(d=>d.k==='spd'),rcds=all.filter(d=>d.k==='rcd'),mcbs=all.filter(d=>d.k==='mcb');
  const ordC=a=>a.slice().sort((x,y)=>(x.p===1?0:x.p)-(y.p===1?0:y.p)||(x.p===1?(x.fa||0)-(y.fa||0):0));
  const groups=[main.concat(spd)];rcds.forEach(r=>groups.push([r].concat(ordC(mcbs.filter(m=>m.up===r.id)))));
  groups.push(ordC(mcbs.filter(m=>!rcds.some(r=>r.id===m.up))));
  const cap=st.rows[0].mods,w=a=>a.reduce((s,d)=>s+tbMods(d),0);st.rows.forEach(r=>{r.ids=[];});
  let ri=0,left=st.rows[0].mods;const put=d=>{const m=tbMods(d);while(m>left){ri++;if(!st.rows[ri])st.rows.push({id:uid(),mods:cap,ids:[]});left=st.rows[ri].mods;}st.rows[ri].ids.push(d.id);left-=m;};
  groups.forEach(g=>{if(!g.length)return;if(w(g)>left&&w(g)<=Math.max(...st.rows.map(r=>r.mods))&&left<st.rows[ri].mods){ri++;if(!st.rows[ri])st.rows.push({id:uid(),mods:cap,ids:[]});left=st.rows[ri].mods;}g.forEach(put);});
  while(st.rows.length>1&&!st.rows[st.rows.length-1].ids.length)st.rows.pop();
  return tbOrden(st).map(d=>d.id).join()!==before;}
function blankTablero(name,inst){
  const now=new Date(),MM=['Ene.','Feb.','Mar.','Abr.','May.','Jun.','Jul.','Ago.','Sep.','Oct.','Nov.','Dic.'];
  const st={kind:'tablero',v:1,meta:{proj:name||'',title:'Proyecto de tablero eléctrico',sub:'Tablero de distribución',code:'TAB-01',rev:'A',inst:inst||'',dir:'',elab:'',fecha:MM[now.getMonth()]+' '+now.getFullYear()},
    sup:{v:120,temp:30,kd:.7,mon:'$',norma:'co',gw:0,gh:0,sis:'co240',vll:240,legs:2,area:0,isc:0,trkva:0,trz:0,lacom:0,ubic:'int',marca:'Genérica',t75:false},rows:[{id:uid(),mods:12,ids:[]}],devs:[],prices:{}};
  for(const k of ['main','rcd']){const d=tbNewDev(st,k);st.devs.push(d);tbPlace(st,d);}
  return st;}
function tbExample(){
  const st=blankTablero('Departamento de ejemplo','Familia Costa');Object.assign(st.sup,{kd:.6,area:90,isc:4.5,lacom:12,norma:'iec'});st.meta.dir='Av. de las Flores 120';st.meta.elab='teste@ejemplo.com';
  st.devs=[];st.rows=[{id:uid(),mods:12,ids:[]},{id:uid(),mods:18,ids:[]}];
  const add=(k,fn,row)=>{const d=tbNewDev(st,k);fn&&fn(d);st.devs.push(d);st.rows[row].ids.push(d.id);return d;};
  const lo=(n,q,on)=>{const l=tbNewLoad(n,q);if(on===false)l.on=false;return l;};
  add('main',d=>{d.in=63;},0);add('spd',null,0);
  const r1_=add('rcd',d=>{d.name='Diferencial 1 (fase L1)';d.in=63;d.fa=0;},0),r2_=add('rcd',d=>{d.name='Diferencial 2 (fase L2)';d.in=63;d.fa=1;},1);
  const c=(row,up,n,p,In,mm,len,loads,m)=>add('mcb',d=>{Object.assign(d,{name:n,p,in:In,mm,len,up:up.id,m:m||'B1',loads,fa:up.fa});if(p===2)d.v=tbVll(st.sup.v,st.sup);return d;},row);
  c(0,r1_,'Iluminación sala y dormitorios',1,10,1.5,20,[lo('Bombillo LED 9 W',10)]);
  c(0,r1_,'Tomas sala y dormitorios',1,20,2.5,16,[lo('Toma de uso general (180 VA)',6),lo('Televisor',1),lo('Computador',1)]);
  c(0,r1_,'Nevera (toma dedicada)',1,10,2.5,8,[lo('Nevera',1)]);
  c(0,r1_,'Lavadora',1,20,4,10,[lo('Lavadora',1)]);
  c(1,r2_,'Iluminación cocina y baño',1,10,1.5,14,[lo('Bombillo LED 9 W',6)]);
  c(1,r2_,'Tomas cocina',1,20,2.5,12,[lo('Microondas',1),lo('Licuadora',1)]);
  const ac=c(1,r2_,'Aire acondicionado',1,20,2.5,12,[lo('Aire acondicionado 12000 BTU',1)],'C');ac.cont=true;
  const r3_=add('rcd',d=>{d.name='Diferencial 3 (240 V)';d.in=63;d.ll=true;},1);
  c(1,r3_,'Horno eléctrico',2,25,4,10,[lo('Horno eléctrico',1,false)],'C');
  c(1,r3_,'Ducha eléctrica',2,32,6,8,[lo('Ducha eléctrica',1,false)],'C').hum=true;
  st.sup.norma='co';tbConvNorma(st);return st;}
/* asistente: arma el tablero con las salidas que dice la persona; después ella revisa y ajusta */
function tbAsistente(name,inst,o){
  const st=blankTablero(name,inst);st.devs=[];st.rows=[{id:uid(),mods:12,ids:[]}];
  const sp=TB_SIS[o.sis];st.sup.norma=o.norma==='iec'?'iec':'co';st.sup.sis=TB_SIS[o.sis]?o.sis:'co240';if(sp&&sp[0]){st.sup.v=sp[0];st.sup.vll=sp[1];}st.sup.legs=(TB_SIS[st.sup.sis]||TB_SIS.otro)[3];st.sup.area=Math.max(0,Math.min(2000,+o.area||0));const L=st.sup.legs;
  const co=tbCo(st.sup.norma),used=r=>r.ids.reduce((a,id)=>a+tbMods(tbDev(st,id)),0);
  const add=(k,fn)=>{const d=tbNewDev(st,k);d.up='';if(fn)fn(d);st.devs.push(d);let r=st.rows[st.rows.length-1];if(used(r)+tbMods(d)>r.mods){r={id:uid(),mods:r.mods,ids:[]};st.rows.push(r);}r.ids.push(d.id);return d;};
  const main=add('main'),rcds=[];add('spd');
  const plan=[['luz',o.luz],['tom',o.tom],['coc',o.coc],['nev',o.nev],['hum',o.hum],['lav',o.lav],['duc',o.duc],['hor',o.hor],['aac',o.aac],['veh',o.veh],['bom',o.bom],['vac',o.res]];
  let rc={n:null,l:null},cn={n:0,l:0},nl=0,sumI=0;
  plan.forEach(([id,n])=>{const t=TB_TIPOS.find(x=>x.id===id),q=Math.max(0,Math.min(20,Math.round(+n||0)));
    for(let i=1;i<=q;i++){
      const g=t.ll&&L>1?'l':'n';
      if(!rc[g]||cn[g]>=(L>2&&g==="n"?3:5)){rc[g]=add('rcd',d=>{d.name='Diferencial '+(rcds.length+1)+(g==='l'?' (entre fases)':'');d.ma=30;d.ty='A';d.ll=g==='l';d.fa=g==='l'?0:(nl++)%Math.max(L,1);});rcds.push(rc[g]);cn[g]=0;}
      const rcd=rc[g];
      const v=t.ll?tbVll(st.sup.v,st.sup):st.sup.v;
      const d=add('mcb',d=>{d.name=t.n+(q>1?' '+i:'');d.p=t.p;d.in=t.in;d.c=t.c;d.mm=t.mm;d.len=t.len;d.hum=!!t.hum;if(t.ll)d.v=v;d.up=rcd.id;d.fa=rcd.fa;d.loads=t.loads.map(([nm,k])=>tbNewLoad(nm,k));d.cont=co&&(id==='aac'||id==='veh');});
      const I=tbCorriente(d.loads,v,null,true).I,Ie=d.cont?I*1.25:I,In=tbInMin(d.cont?Ie:I*1.26,st.sup.norma);
      if(In){d.in=In;d.mm=tbCableMin(d,Ie,In,v,st.sup.temp,st.sup.norma)||tbAreas(st.sup.norma).slice(-1)[0];}
      else d.mm=tbAreas(st.sup.norma).slice(-1)[0];
      if(co&&id==='lav'&&d.in<20){d.in=20;d.mm=tbCableMin(d,Ie,20,v,st.sup.temp,st.sup.norma)||d.mm;}
      sumI+=I;cn[g]++;}});
  const Id=sumI*st.sup.kd,lst=co?TB_INCO:TB_IN.concat([125]);main.in=lst.find(x=>x>=Math.max(Id,32))||125;
  rcds.forEach(r=>{r.in=[25,40,63,80,100,125].find(x=>x>=main.in)||125;});
  const out=normTablero(st);if(L>1)tbAutoBalance(out);return out;}
function normTablero(d){
  const B=blankTablero('','');if(!d||typeof d!=='object'||d.kind!=='tablero')return B;
  const m=d.meta&&typeof d.meta==='object'?d.meta:{},o={kind:'tablero',v:1,meta:{}};
  for(const k in B.meta)o.meta[k]=str(m[k],B.meta[k],140);
  const s=d.sup&&typeof d.sup==='object'?d.sup:{};
  {const c=plNorm(d.casa);if(c)o.casa=c;}
  o.sup={tipo:s.tipo==='ench'?'ench':'riel',esp:TB_ESP.includes(num(s.esp,0))?num(s.esp,0):0,disp:['fila','col'].includes(s.disp)?s.disp:'auto',totf:s.totf===true,alto:s.alto===true,tubo:s.tubo==='emt'?'emt':'pvc',ack:s.ack&&typeof s.ack==='object'?Object.fromEntries(Object.entries(s.ack).filter(([k,v])=>/^[a-z0-9]{1,12}$/.test(k)&&v===true)):{},v:Math.min(480,Math.max(100,num(s.v,120))),temp:Math.min(60,Math.max(10,num(s.temp,30))),kd:Math.min(1,Math.max(.1,num(s.kd,.7))),mon:str(s.mon,'$',6),norma:s.norma==='co'?'co':'iec',sis:TB_SIS[s.sis]?s.sis:'otro',vll:num(s.vll,0)>=100&&num(s.vll,0)<=480?num(s.vll,0):0,gw:num(s.gw,0)>=150?Math.min(2000,num(s.gw,0)):0,gh:num(s.gh,0)>=150?Math.min(2000,num(s.gh,0)):0,area:Math.min(2000,Math.max(0,num(s.area,0))),isc:Math.min(200,Math.max(0,num(s.isc,0))),trkva:Math.min(5000,Math.max(0,num(s.trkva,0))),trz:Math.min(15,Math.max(0,num(s.trz,0))),lacom:Math.min(500,Math.max(0,num(s.lacom,0))),ubic:TB_UBIC[s.ubic]?s.ubic:'int',marca:TB_MARCAS.includes(s.marca)?s.marca:'Genérica',t75:s.t75===true};o.sup.legs=(TB_SIS[o.sup.sis]||TB_SIS.otro)[3];
  const ids=new Set();
  o.devs=(Array.isArray(d.devs)?d.devs:[]).filter(x=>x&&TB_COMP[x.k]&&!ids.has(String(x.id||''))).map(x=>{const id=String(x.id||uid());ids.add(id);
    const p=x.k==='mcb'?(num(x.p,1)===3?3:num(x.p,1)===2?2:1):2;
    return {id,k:x.k,name:str(x.name,TB_COMP[x.k],60),in:Math.min(400,Math.max(1,num(x.in,16))),c:['B','C','D'].includes(x.c)?x.c:'C',p,ma:[5,10,30,100,300,500].includes(num(x.ma,30))?num(x.ma,30):30,ty:['AC','A','B'].includes(x.ty)?x.ty:'AC',ka:[3,4.5,6,10,15].includes(num(x.ka,6))?num(x.ka,6):6,cont:x.cont===true,gf:x.gf===true,gfo:x.gfo===true,blind:x.blind===true,hum:x.hum===true,fa:Math.min(2,Math.max(0,Math.round(num(x.fa,0)))),ll:x.ll===true,tri:x.k==='rcd'&&x.tri===true,
      mm:tbAreas(o.sup.norma).includes(num(x.mm,0))?num(x.mm,0):tbAreas(o.sup.norma)[1],len:Math.min(500,Math.max(0,num(x.len,10))),m:x.m==='C'?'C':'B1',g:Math.min(20,Math.max(1,Math.round(num(x.g,1)))),v:num(x.v,0)>=50?Math.min(480,num(x.v,0)):0,up:str(x.up,'',20),
      loads:(Array.isArray(x.loads)?x.loads:[]).filter(Boolean).slice(0,40).map(l=>({id:String(l.id||uid()),n:str(l.n,'Carga',60),w:Math.min(100000,Math.max(0,num(l.w,0))),q:Math.min(999,Math.max(1,Math.round(num(l.q,1)))),pf:Math.min(1,Math.max(.3,num(l.pf,1))),on:l.on!==false}))};});
  const rcds=new Set(o.devs.filter(x=>x.k==='rcd').map(x=>x.id));o.devs.forEach(x=>{if(x.k!=='mcb'||!rcds.has(x.up))x.up='';});
  const seen=new Set();
  o.rows=(Array.isArray(d.rows)?d.rows:[]).filter(Boolean).slice(0,12).map(r=>({id:String(r.id||uid()),mods:[6,8,12,18,24,36].includes(num(r.mods,12))?num(r.mods,12):12,ids:(Array.isArray(r.ids)?r.ids:[]).map(String).filter(id=>ids.has(id)&&!seen.has(id)&&seen.add(id))}));
  if(!o.rows.length)o.rows=[{id:uid(),mods:12,ids:[]}];
  const main=o.devs.find(x=>x.k==='main');o.devs=o.devs.filter(x=>x.k!=='main'||x===main);o.devs.forEach(x=>{if(!seen.has(x.id)&&ids.has(x.id)){tbPlace(o,x);seen.add(x.id);}});
  o.prices={};if(d.prices&&typeof d.prices==='object')for(const k of Object.keys(d.prices).slice(0,200)){const v=num(d.prices[k],0);if(v>0)o.prices[k.slice(0,40)]=v;}
  if(o.sup.legs>1&&!(Array.isArray(d.devs)&&d.devs.some(x=>x&&x.fa!=null)))tbAutoBalance(o);
  o.mando=mdNorm(d.mando);o.quote={mo:Math.max(0,num(d.quote&&d.quote.mo,0)),otros:Math.max(0,num(d.quote&&d.quote.otros,0)),iva:Math.min(100,Math.max(0,num(d.quote&&d.quote.iva,0)))};
  return o;}

/* ---------- dibujo del frente (el mismo para el editor, el simulador, la miniatura y el PDF) ---------- */
let tbUid=0;const TBOX=26,TBOY=38,TBTERM=210,TBEXT=78;   /* margen para cotas y alto de la zona de borneras */
function tbMMauto(st){const m=Math.max(...st.rows.map(r=>r.mods));return {w:m*18+94,h:st.rows.length*125+143};}
function tbMM(st){const a=tbMMauto(st);return {w:st.sup.gw>0?st.sup.gw:a.w,h:st.sup.gh>0?st.sup.gh:a.h,auto:!(st.sup.gw>0||st.sup.gh>0)};}
const TBSD=64;   /* canaleta lateral */
const tbDirH=st=>{const n=st.devs.filter(d=>d.k==='mcb').length;return n?Math.ceil(n/2)*17+34:0;};
function tbDims(st){if(tbEnch(st))return tbEnchDims(st);return {W:Math.max(...st.rows.map(r=>r.mods*TBM+TBP*2))+TBSD+TBOX*2+16,H:st.rows.length*TBR+TBTERM+TBOY+30+TBEXT+tbDirH(st)};}
const TB_DEFS=`<defs>
<linearGradient id="tgB" x1="0" x2="1"><stop offset="0" stop-color="#cfd4db"/><stop offset=".25" stop-color="#f6f7f9"/><stop offset=".75" stop-color="#eceef2"/><stop offset="1" stop-color="#b9c0ca"/></linearGradient>
<linearGradient id="tgC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa3b0"/><stop offset=".5" stop-color="#c3c9d2"/><stop offset="1" stop-color="#8e97a5"/></linearGradient>
<linearGradient id="tgR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef0f3"/><stop offset=".5" stop-color="#b7bec9"/><stop offset="1" stop-color="#8a93a1"/></linearGradient>
<linearGradient id="tgD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9dde3"/><stop offset="1" stop-color="#b5bcc7"/></linearGradient>
<linearGradient id="tgK" x1="0" x2="1"><stop offset="0" stop-color="#4b5563"/><stop offset=".5" stop-color="#1f2937"/><stop offset="1" stop-color="#0b1220"/></linearGradient>
<linearGradient id="tgKr" x1="0" x2="1"><stop offset="0" stop-color="#e0464c"/><stop offset=".5" stop-color="#b3191f"/><stop offset="1" stop-color="#7f1015"/></linearGradient>
<linearGradient id="tgKb" x1="0" x2="1"><stop offset="0" stop-color="#4f7cf0"/><stop offset=".5" stop-color="#1d4ed8"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient>
<radialGradient id="tgS" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f1f3f6"/><stop offset=".6" stop-color="#9aa3b0"/><stop offset="1" stop-color="#5f6877"/></radialGradient>
<linearGradient id="tgH" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
<linearGradient id="tgIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset=".06" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="tgP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eeeae0"/><stop offset="1" stop-color="#ddd8ca"/></linearGradient>
</defs>`;
/* aparato modular con relieve; o: {pos:'on'|'off'|'trip', led, tag, sel, drag, noTop} */
let TBN='iec',TBSUP={};
const tbPal=()=>TBN==='co'?{ph:'#1f2937',ne:'#e5e7eb'}:{ph:'#6b3410',ne:'#1d4ed8'};
function tbDevSVG(d,x,y,o){
  o=o||{};const PAL=tbPal();const w=tbMods(d)*TBM-3,cx=x+w/2,pos=o.pos||'on',two=tbMods(d)>1;
  const screw=(px,py)=>`<circle cx="${px}" cy="${py+.8}" r="4.2" fill="#000" opacity=".22"/><circle cx="${px}" cy="${py}" r="3.7" fill="url(#tgS)" stroke="#5b6471" stroke-width=".7"/><path d="M${px-2.5} ${py}H${px+2.5}M${px} ${py-2.5}V${py+2.5}" stroke="#2f3640" stroke-width="1"/>`;
  const wire=(px,c,top)=>{const yy=top?y-14:y+TBD;return `<rect x="${px-2.3}" y="${yy}" width="4.6" height="14" rx="1.4" fill="${c}"/><rect x="${px-2.9}" y="${top?y-4:y+TBD}" width="5.8" height="${top?4:5}" rx="1" fill="#9aa1ac"/>`;};
  const np=d.k==='main'&&(TBSUP.legs||1)>2?4:d.k==='mcb'&&d.p===3?3:d.k==='rcd'&&d.tri?4:d.k==='spd'&&(TBSUP.legs||1)>1?(TBSUP.legs>2?4:3):two?2:1,pxs=np>1?[...Array(np).keys()].map(i=>x+w*(i+.5)/np):[cx],px1=pxs[0],px2=pxs[1];
  let s=`<g data-d="${d.id}" class="tbd${o.cls?' '+o.cls:''}"${o.drag?' opacity=".3"':''}>`;
  const L=TBSUP.legs||1;let c1=PAL.ph,c2=TBN==='co'&&d.k==='mcb'&&d.p===2?'#b91c1c':PAL.ne,cs=null;
  if(L>1){const fc=i=>tbFaseCol(TBSUP,i),pr=L===2?[0,1]:[[0,1],[1,2],[0,2]][(d.fa||0)%3];
    if(d.k==='spd')cs=L>2?[fc(0),fc(1),fc(2),PAL.ne]:[fc(0),fc(1),PAL.ne];
    else if(np>2){cs=[fc(0),fc(1),fc(2)];if(np===4)cs.push(PAL.ne);}
    else if(d.k==='main'){c1=fc(0);c2=fc(1);}else if(d.k==='mcb'&&d.p===2||d.k==='rcd'&&d.ll){c1=fc(pr[0]);c2=fc(pr[1]);}else{c1=fc((d.fa||0)%L);c2=PAL.ne;}}
  if(!cs)cs=[c1,c2,c2,c2];
  pxs.forEach((px,i)=>{if(!o.noTop)s+=wire(px,cs[i],true);s+=wire(px,cs[i],false);});
  if(o.fl){const col=o.fl==='bad'?'#ef4444':o.fl==='hot'?'#f59e0b':o.fl==='spark'?'#fde047':'#38bdf8',ys=[y-14,y+TBD];
    pxs.forEach((px,i)=>{ys.forEach((yy,j)=>{if(o.fl==='spark'&&j===0)return;
      s+=`<rect x="${px-4.5}" y="${yy-1}" width="9" height="16" rx="4" fill="${col}" opacity=".28"/><line x1="${px}" y1="${yy}" x2="${px}" y2="${yy+14}" stroke="${col}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="3 4" class="flow" style="animation-duration:${o.fl==='bad'?'.35s':o.fl==='hot'?'.6s':'1s'}"/>`;});});
    if(o.fl==='spark'||o.fl==='bad'){const sx=px1,sy=y+TBD+(o.fl==='spark'?8:4);
      s+=`<g class="tbspark" style="transform-origin:${sx}px ${sy}px"><path d="M${sx} ${sy-13}l3 8 8 -3 -6 6 7 5 -9 -1 -1 9 -4 -8 -8 4 5 -7 -8 -3 9 -1z" fill="#fde047" stroke="#f97316" stroke-width=".8"/><circle cx="${sx}" cy="${sy}" r="3" fill="#fff"/></g>`;}}
  s+=`<rect x="${x+1.5}" y="${y+2}" width="${w}" height="${TBD}" rx="5" fill="#000" opacity=".16"/><rect x="${x}" y="${y}" width="${w}" height="${TBD}" rx="4.5" fill="url(#tgB)" stroke="#7d8694" stroke-width="1.1"/>`;
  s+=`<rect x="${x+1}" y="${y+1}" width="${w-2}" height="19" rx="3.5" fill="url(#tgC)" stroke="#6e7886" stroke-width=".6"/><rect x="${x+1}" y="${y+TBD-20}" width="${w-2}" height="19" rx="3.5" fill="url(#tgC)" stroke="#6e7886" stroke-width=".6"/>`;
  s+=pxs.map(px=>screw(px,y+10)+screw(px,y+TBD-10)).join('');
  if(d.k!=='spd')pxs.forEach((px,i)=>{const nn=(d.k==='rcd'&&((np===4&&i===3)||(np===2&&!d.ll&&i===1)))||(d.k==='mcb'&&np===2&&TBN==='iec'&&i===1&&!(TBSUP.legs>1));
    const f=(t,yy)=>`<text x="${px+(np>2?4.6:5.6)}" y="${yy}" font-size="5.2" font-weight="800" fill="#374151">${t}</text>`;s+=f(nn?'N':2*i+1,y+8)+f(nn?'N':2*i+2,y+TBD-8);});
  s+=`<rect x="${x}" y="${y}" width="${w}" height="${TBD}" rx="4.5" fill="url(#tgH)" pointer-events="none"/>`;
  const acc=d.k==='main'?'#c1272d':d.k==='rcd'?'#1d4ed8':d.k==='spd'?'#b8860b':'#4b5563';
  s+=`<rect x="${x+4}" y="${y+23}" width="${w-8}" height="${d.k==='rcd'?30:22}" rx="2" fill="#fff" stroke="#c4cad3" stroke-width=".7"/><rect x="${x+4}" y="${y+23}" width="${w-8}" height="3" rx="1.5" fill="${acc}"/>`;
  const lab=d.k==='mcb'?tbBr(st,d):d.k==='main'?d.in+' A':d.k==='rcd'?d.in+' A':'SPD';
  s+=`<text x="${cx}" y="${y+40}" text-anchor="middle" font-size="${two?12.5:11}" font-weight="800" fill="#0f172a">${esc(lab)}</text>`;
  if(d.k==='rcd')s+=`<text x="${cx}" y="${y+50}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#1e3a8a">${d.ma} mA · tipo ${d.ty}</text>`;
  if(d.k==='mcb')s+=`<text x="${cx}" y="${y+TBD-26}" text-anchor="middle" font-size="7" fill="#4b5563">${np>1?np+'P · ':''}${String(d.ka).replace('.',',')}kA</text><text x="${cx}" y="${y+TBD-33}" text-anchor="middle" font-size="4.8" fill="#6b7280">${tbCo(TBSUP.norma)?'UL 489':'IEC 60898'}</text>`;
  if(d.k==='spd'){const ok=o.led!=='#dc2626';s+=`<rect x="${x+6}" y="${y+58}" width="${w-12}" height="26" rx="3" fill="#1f2937"/><rect x="${x+9}" y="${y+61}" width="${(w-18)/2-1}" height="20" rx="2" fill="${ok?'#22c55e':'#ef4444'}"/><rect x="${x+9+(w-18)/2+1}" y="${y+61}" width="${(w-18)/2-1}" height="20" rx="2" fill="${ok?'#22c55e':'#ef4444'}"/><text x="${cx}" y="${y+TBD-30}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#374151">CLASE II</text>`;}
  else{const ww=two?w-22:w-14,wx=cx-ww/2,wy=y+(d.k==='rcd'?58:52),wh=d.k==='rcd'?36:44,kh=wh*.52,ky=pos==='on'?wy+2:pos==='off'?wy+wh-kh-2:wy+(wh-kh)/2;
    const kg=pos==='trip'?'url(#tgKr)':d.k==='main'?'url(#tgKr)':d.k==='rcd'?'url(#tgKb)':'url(#tgK)';
    s+=`<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="3" fill="#2b3340" stroke="#111827" stroke-width=".8"/><rect x="${wx+2}" y="${ky}" width="${ww-4}" height="${kh}" rx="2.5" fill="${kg}" stroke="#05080f" stroke-opacity=".6" stroke-width=".7"/>`;
    for(let i=1;i<4;i++)s+=`<line x1="${wx+5}" y1="${ky+kh*i/4}" x2="${wx+ww-5}" y2="${ky+kh*i/4}" stroke="#fff" stroke-opacity=".18" stroke-width="1"/>`;
    s+=`<text x="${wx+ww+(two?-3:-1)}" y="${wy+8}" text-anchor="end" font-size="6.5" font-weight="700" fill="${pos==='on'?'#86efac':'#9ca3af'}">I</text><text x="${wx+ww+(two?-3:-1)}" y="${wy+wh-2}" text-anchor="end" font-size="6.5" font-weight="700" fill="${pos==='on'?'#9ca3af':'#fca5a5'}">O</text>`;
    if(d.k==='mcb')s+=`<rect x="${x+w-11}" y="${y+TBD-45}" width="7" height="5" rx="1" fill="${pos==='trip'?'#ef4444':'#374151'}" stroke="#111827" stroke-width=".5"/>`;
    if(d.k==='rcd')s+=`<path d="M${cx-17} ${y+TBD-35}q2.2-5 4.4 0t4.4 0" fill="none" stroke="#1e3a8a" stroke-width="1.1"/><circle cx="${cx}" cy="${y+TBD-35}" r="5.6" fill="#f2b705" stroke="#8a6a00" stroke-width=".8"/><text x="${cx}" y="${y+TBD-32.5}" text-anchor="middle" font-size="7" font-weight="800" fill="#3a2a00">T</text>`;}
  if(o.led)s+=`<circle cx="${x+w-8}" cy="${y+31}" r="3" fill="${o.led}" stroke="#0b1220" stroke-opacity=".5" stroke-width=".6"/><circle cx="${x+w-8.8}" cy="${y+30.2}" r="1" fill="#fff" opacity=".6"/>`;
  if(o.tag!==undefined){const bw=Math.max(w-4,26);s+=`<rect x="${cx-bw/2}" y="${y+TBD+48}" width="${bw}" height="16" rx="3" fill="#fff" stroke="#9aa3b0" stroke-width=".8"/><text x="${cx}" y="${y+TBD+60}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#0f172a">${esc(o.tag)}</text>`;
    }
  if(o.sel)s+=`<rect x="${x-5}" y="${y-22}" width="${w+10}" height="${TBD+44+(o.tag!==undefined?32:0)}" rx="8" fill="#2563eb" fill-opacity=".07" stroke="#2563eb" stroke-width="2.4" stroke-dasharray="6 4"/>`;
  return s+'</g>';}
function tbDirSVG(st,pw,y0,tagOf){const ms=tbOrden(st).filter(d=>d.k==='mcb');if(!ms.length)return '';const cw=pw/2,nr=Math.ceil(ms.length/2);let s=`<rect x="0" y="${y0}" width="${pw}" height="${nr*17+24}" rx="6" fill="#fff" stroke="#9aa3b0"/><text x="10" y="${y0+15}" font-size="10" font-weight="800" fill="#0f172a">CIRCUITOS</text>`;
  ms.forEach((m,i)=>{const x=10+Math.floor(i/nr)*cw,y=y0+32+(i%nr)*17,n=m.name.length>30?m.name.slice(0,29)+'…':m.name,up=!tbEnch(st)&&st.devs.find(q=>q.id===m.up&&q.k==='rcd'),pr=(up?' · '+tagOf[up.id]:tbEnch(st)&&m.gf?' · GFCI':'')+(m.gfo&&!(tbEnch(st)&&m.gf)?' · toma GFCI':'');s+=`<text x="${x}" y="${y}" font-size="10" fill="#0f172a"><tspan font-weight="800">${tagOf[m.id]}</tspan>  ${esc(n)}  <tspan fill="#64748b">${tbBr(st,m)}${pr}</tspan></text>`;});return s;}
/* o: {sel, tags:false, state:(d)=>{pos,led}, drag:{id,x,y,mark,ok}} */
function tbFront(st,o){
  o=o||{};TBN=st.sup.norma==='co'?'co':'iec';TBSUP=st.sup;if(tbEnch(st))return tbFrontEnch(st,o);const D=tbDims(st),mm=tbMM(st),rowWmax=Math.max(...st.rows.map(r=>r.mods*TBM+TBP*2)),pw=rowWmax+16+TBSD,ph=D.H-TBOY-22-TBEXT-tbDirH(st);
  const tagOf={};{let n=0,r=0;for(const x of tbOrden(st)){if(x.k==='mcb')tagOf[x.id]='Q'+(++n);else if(x.k==='rcd')tagOf[x.id]='ID'+(++r);else if(x.k==='main')tagOf[x.id]='QG';else tagOf[x.id]='SPD';}}
  let s=TB_DEFS+`<g transform="translate(${TBOX} ${TBOY})">`;
  /* cotas */
  s+=`<g stroke="#475569" stroke-width="1" fill="none"><line x1="0" y1="-14" x2="${pw}" y2="-14"/><line x1="0" y1="-19" x2="0" y2="-9"/><line x1="${pw}" y1="-19" x2="${pw}" y2="-9"/></g><rect x="${pw/2-30}" y="-22" width="60" height="15" rx="3" fill="#f1f5f9"/><text x="${pw/2}" y="-11" text-anchor="middle" font-size="10" font-weight="700" fill="#334155">${mm.auto?"≈ ":""}${mm.w} MM</text>`;
  s+=`<g stroke="#475569" stroke-width="1" fill="none"><line x1="${pw+16}" y1="0" x2="${pw+16}" y2="${ph}"/><line x1="${pw+11}" y1="0" x2="${pw+21}" y2="0"/><line x1="${pw+11}" y1="${ph}" x2="${pw+21}" y2="${ph}"/></g><text transform="translate(${pw+13} ${ph/2}) rotate(90)" text-anchor="middle" font-size="10" font-weight="700" fill="#334155" stroke="#f1f5f9" stroke-width="5" paint-order="stroke">${mm.auto?"≈ ":""}${mm.h} MM</text>`;
  /* gabinete */
  s+=`<rect x="0" y="0" width="${pw}" height="${ph}" rx="12" fill="#7d8695" stroke="#4b5563" stroke-width="2"/><rect x="9" y="9" width="${pw-18}" height="${ph-18}" rx="7" fill="url(#tgP)" stroke="#a8a290" stroke-width="1.2"/>`;
  s+=`<rect x="9" y="9" width="${pw-18}" height="${ph-18}" rx="7" fill="url(#tgIn)" pointer-events="none"/>`;
  [[18,18],[pw-18,18],[18,ph-18],[pw-18,ph-18]].forEach(([a,b])=>{s+=`<circle cx="${a}" cy="${b}" r="3.2" fill="#9aa3b0" stroke="#59616e" stroke-width=".7"/>`;});
  s+=`<rect x="-3" y="${ph*.18}" width="5" height="22" rx="2" fill="#59616e"/><rect x="-3" y="${ph*.72}" width="5" height="22" rx="2" fill="#59616e"/>`;
  s+=`<g transform="translate(8 0)">`;const curvAt=s.length,mpos={},rpos={};let curv='',ducts='';
  st.rows.forEach((r,ri)=>{const top=14+ri*TBR,rw=r.mods*TBM+TBP*2,dy=top+40,x0=0;
    /* canaletas arriba y abajo */
    const duct=(yy,hh=26)=>{let q=`<rect x="4" y="${yy}" width="${rowWmax-8}" height="${hh}" rx="2" fill="url(#tgD)" stroke="#8f98a6" stroke-width=".9"/>`;for(let i=0;i<Math.floor((rowWmax-24)/9);i++)q+=`<rect x="${14+i*9}" y="${yy+4}" width="3" height="${hh-8}" rx="1.2" fill="#8f98a6" opacity=".75"/>`;q+=`<text x="${rowWmax-12}" y="${yy+16}" text-anchor="end" font-size="6.5" font-weight="700" fill="#5b6471">40×40</text>`;return q;};
    if(o.sel&&r.ids.includes(o.sel))s+=`<rect x="1" y="${top-3}" width="${rw-2}" height="${TBR-14}" rx="6" fill="none" stroke="#2563eb" stroke-width="1.4" stroke-dasharray="6 4"/><text x="${rw-6}" y="${top+7}" text-anchor="end" font-size="7.5" font-weight="800" fill="#2563eb">Riel ${ri+1}</text>`;
    ducts+=duct(top)+duct(dy+TBD+8,36);
    s+=`<text transform="translate(11 ${dy+TBD/2}) rotate(-90)" text-anchor="middle" font-size="8" font-weight="700" fill="#7b7565">RIEL ${ri+1} · ${r.mods} MÓD.</text>`;
    /* riel DIN metálico */
    const ry=dy+TBD/2-8;s+=`<rect x="8" y="${ry}" width="${rw-16}" height="16" rx="2" fill="url(#tgR)" stroke="#6e7886" stroke-width=".9"/>`;
    for(let i=0;i<Math.floor((rw-50)/26);i++)s+=`<rect x="${26+i*26}" y="${ry+5}" width="14" height="6" rx="3" fill="#2b3340" opacity=".85"/>`;
    let col=0;const dr=o.drag;const runs=[];let run=null;
    r.ids.forEach(id=>{const d=tbDev(st,id);if(!d)return;const w=tbMods(d),xx=TBP+col*TBM,st0=o.state?o.state(d):{};
      if(d.k==='mcb'&&d.p===1){const L0=st.sup.legs||1,lg=L0>1?(d.fa||0)%L0:-1;
        if(run&&(run.up!==d.up||(lg>=0&&run.lg>=0&&run.lg!==lg)))run=null;
        if(!run){run={a:xx,b:xx+w*TBM-3,ids:[],lg:lg,up:d.up};runs.push(run);}else if(run.lg<0&&lg>=0)run.lg=lg;run.b=xx+w*TBM-3;run.ids.push(id);}else run=null;
      if(d.k==='main'){const ww=w*TBM-3,pa=(st.sup.legs||1)>2?[0,1,2,3].map(i=>xx+ww*(i+.5)/4):w>1?[xx+ww*.27,xx+ww*.73]:[xx+ww/2],pc=(st.sup.legs||1)>2?[tbFaseCol(st.sup,0),tbFaseCol(st.sup,1),tbFaseCol(st.sup,2),tbPal().ne]:(st.sup.legs||1)>1?[tbFaseCol(st.sup,0),tbFaseCol(st.sup,1)]:[tbPal().ph,TBN==='co'?'#e5e7eb':tbPal().ne];pa.forEach((px,i)=>{s+=`<rect x="${px-2.3}" y="2" width="4.6" height="${dy-2}" rx="1.4" fill="${pc[i]}"/>${st0.fl?`<line x1="${px}" y1="4" x2="${px}" y2="${dy-6}" stroke="${st0.fl==='bad'?'#ef4444':st0.fl==='hot'?'#f59e0b':'#38bdf8'}" stroke-width="2.4" stroke-dasharray="3 4" class="flow" style="animation-duration:.8s"/>`:''}`;});s+=`<text x="${xx+ww+6}" y="26" font-size="8" font-weight="700" fill="#64748b">ACOMETIDA</text>`;}
      if(d.k==='mcb'||d.k==='rcd'){const ww=w*TBM-3,np=d.k==='mcb'&&d.p===3?3:d.k==='rcd'&&d.tri?4:w>1?2:1;(d.k==='mcb'?mpos:rpos)[d.id]={xs:[...Array(np).keys()].map(i=>xx+ww*(i+.5)/np),y:dy+TBD,duct:dy+TBD+11,ri};}
      s+=tbDevSVG(d,xx,dy,{...st0,tag:o.tags===false?undefined:tagOf[id],sel:o.sel===id,drag:dr&&dr.id===id,noTop:d.k==='mcb'&&d.p===1});col+=w;});
    /* peine de conexión sobre los termomagnéticos seguidos */
    runs.forEach(q=>{if(q.b-q.a<20)return;s+=`<rect x="${q.a-1}" y="${dy+2}" width="${q.b-q.a+2}" height="12" rx="2" fill="#b83a3a" stroke="#7a1f1f" stroke-width=".8"/>`;for(let t=q.a+5;t<q.b-2;t+=TBM)s+=`<rect x="${t}" y="${dy+11}" width="${Math.min(TBM-10,q.b-t-4)}" height="6" rx="1" fill="#f59e0b" stroke="#92400e" stroke-width=".5"/>`;if(q.b-q.a>70)s+=`<text x="${(q.a+q.b)/2+10}" y="${dy+10.5}" text-anchor="middle" font-size="6" font-weight="800" fill="#fff">PEINE DE CONEXIÓN · 63A</text>`;
      s+=`<rect x="${q.a+q.b>0?(q.a+q.b)/2-3:0}" y="${dy-12}" width="6" height="14" rx="1.6" fill="${(st.sup.legs||1)>1?tbFaseCol(st.sup,Math.max(0,q.lg)):tbPal().ph}"/>`;});
    for(let c=col;c<r.mods;c++)s+=`<rect x="${TBP+c*TBM}" y="${dy}" width="${TBM-3}" height="${TBD}" rx="4" fill="none" stroke="#a8a290" stroke-width="1" stroke-dasharray="3 4" opacity=".8"/>`;
    if(dr&&dr.mark&&dr.mark.ri===ri){const others=r.ids.filter(i=>i!==dr.id);let c2=0;for(let i=0;i<dr.mark.idx;i++)c2+=tbMods(tbDev(st,others[i]));
      s+=`<rect x="${TBP+c2*TBM-3}" y="${dy-12}" width="4" height="${TBD+24}" rx="2" fill="${dr.ok?'#2563eb':'#dc2626'}"/>`;}});
  /* borneras: colores según la norma elegida por circuito */
  const nc=st.devs.filter(d=>d.k==='mcb').length,ty=14+st.rows.length*TBR+126,by=14+st.rows.length*TBR-12,rw0=rowWmax;
  s+=`<rect x="12" y="${ty+34}" width="${rw0-24}" height="14" rx="2" fill="url(#tgR)" stroke="#6e7886" stroke-width=".9"/>`;
  const ms=tbOrden(st).filter(d=>d.k==='mcb'),p3=(st.sup.legs||1)>2&&ms.some(m=>m.p===3),PL=tbPal(),outc=[PL.ph,TBN==='co'?'#e5e7eb':PL.ne,TBN==='co'?'#22a559':'#e6d11a'];
  if(nc){const vd=(x,y,w,h)=>{let q=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="url(#tgD)" stroke="#8f98a6" stroke-width=".9"/>`;for(let yy=y+10;yy<y+h-6;yy+=9)q+=`<rect x="${x+4}" y="${yy}" width="${w-8}" height="3" rx="1.2" fill="#8f98a6" opacity=".5"/>`;return q;};
    ducts+=vd(rowWmax,14,TBSD-4,ty-30)+`<rect x="4" y="${ty-90}" width="${rowWmax-4}" height="74" rx="2" fill="url(#tgD)" stroke="#8f98a6" stroke-width=".9"/>`;}
  const rcds=tbOrden(st).filter(d=>d.k==='rcd'&&!d.ll),barOf=m=>rcds.some(q=>q.id===m.up)?m.up:'g';
  const bars=[...rcds.filter(q=>ms.some(m=>m.p<2&&m.up===q.id)).map(q=>({id:q.id,t:'Neutro '+tagOf[q.id]})),...(ms.some(m=>m.p<2&&barOf(m)==='g')?[{id:'g',t:'Neutro general'}]:[]),{id:'t',t:'Tierra'}],bw=(rowWmax-24-(bars.length-1)*10)/bars.length;
  if(nc)bars.forEach((b,i)=>{b.x=14+i*(bw+10);const tierra=b.id==='t';s+=`<rect x="${b.x}" y="${by}" width="${bw}" height="18" rx="3" fill="${tierra?'#22a559':'#f1f5f9'}" stroke="#334155" stroke-width="1"/><text x="${b.x+bw/2}" y="${by+12.5}" text-anchor="middle" font-size="9" font-weight="800" fill="${tierra?'#fff':'#0f172a'}">${b.t}</text>`;});
  const path=(pts,c,f)=>{const d='M'+pts.map(q=>q.join(' ')).join('L');let q=`<path d="${d}" fill="none" stroke="#1f2937" stroke-width="2.7" stroke-linejoin="round" opacity=".5"/><path d="${d}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/>`;if(f)q+=`<path d="${d}" fill="none" stroke="${f}" stroke-width="1.6" stroke-dasharray="3 5" class="flow" style="animation-duration:.8s"/>`;curv+=q;};
  /* carriles: se reparten según cuántos cables pasan por cada canaleta */
  const nside_=ms.reduce((a,m)=>a+(m.p||1),0)+rcds.length,nlow_=ms.length*3+3,porFila={};
  ms.forEach(m=>{const q=mpos[m.id];if(q)porFila[q.ri]=(porFila[q.ri]||0)+(m.p||1);});rcds.forEach(m=>{const q=rpos[m.id];if(q)porFila[q.ri]=(porFila[q.ri]||0)+1;});
  let nside=0,nlow=0;const inRow={},side=()=>rowWmax+5+(nside++)*Math.min(3.6,(TBSD-14)/Math.max(1,nside_)),
    lane=q=>{const k=inRow[q.ri]=(inRow[q.ri]||0)+1;return q.duct+(k-1)*Math.min(3,29/Math.max(1,porFila[q.ri]));},
    low=()=>ty-85+(nlow++)*Math.min(3.6,64/nlow_);
  const desdeAparato=(q,px,tx,c,f)=>{const a=lane(q),x=side(),z=low();path([[px,q.y],[px,a],[x,a],[x,z],[tx,z],[tx,ty-12]],c,f);};
  if(nc)rcds.forEach(q=>{const p=rpos[q.id],b=bars.find(b=>b.id===q.id);if(!b||!p||p.xs.length<2)return;const a=lane(p),x=side();path([[p.xs[p.xs.length-1],p.y],[p.xs[p.xs.length-1],a],[x,a],[x,by-6],[b.x+bw/2,by-6],[b.x+bw/2,by]],outc[1]);});
  const desdeBarra=(id,tx,c,f)=>{const b=bars.find(b=>b.id===id);if(!b)return;const k=nlow,z=low(),bx=b.x+8+(k*7)%(bw-16);path([[bx,by+18],[bx,z],[tx,z],[tx,ty-12]],c,f);};
  if(nc){const tw=Math.max(7,Math.min(15,(rw0-90)/(nc*(p3?4:3)+2))),cols=TBN==='co'?[['#2b2f36','#111827'],['#f1f5f9','#cbd5e1'],['#22a559','#166534']]:[['#7a4a25','#5a3417'],['#2f6fd0','#1e4a94'],['#e6d11a','#2f9e44']];let tx=24;
    (p3?cols.concat([cols[0]]):cols).forEach((c,gi)=>{for(let i=0;i<nc;i++){if(gi===3&&ms[i].p!==3)continue;s+=`<rect x="${tx}" y="${ty}" width="${tw-1.5}" height="62" rx="2" fill="${c[0]}" stroke="#1f2937" stroke-width=".6"/>`;
      if(gi===2&&TBN!=='co')s+=`<rect x="${tx}" y="${ty}" width="${(tw-1.5)/2}" height="62" rx="2" fill="#2f9e44"/>`;
      s+=`<rect x="${tx+1.2}" y="${ty+4}" width="${Math.max(2,tw-4.2)}" height="7" rx="1.5" fill="#111827" opacity=".55"/><circle cx="${tx+(tw-1.5)/2}" cy="${ty+22}" r="${Math.min(2.6,tw/4)}" fill="#cfd5dd" opacity=".85"/>`;const mc=ms[i];let oc=outc[gi]||outc[0];if(mc&&(st.sup.legs||1)>1&&(gi<2||gi===3)){const L2=st.sup.legs,pr=mc.p===3?[0,1,2]:mc.p===2?(L2===2?[0,1]:[[0,1],[1,2],[0,2]][(mc.fa||0)%3]):[(mc.fa||0)%L2];if(gi===0)oc=tbFaseCol(st.sup,pr[0]);else if(gi===3)oc=tbFaseCol(st.sup,2);else if(mc.p>=2)oc=tbFaseCol(st.sup,pr[1]);}
      const f=o.state&&mc?o.state(mc).fl:'',fc=f==='bad'?'#ef4444':f==='hot'?'#f59e0b':f==='spark'?'#fde047':'#38bdf8',xc=tx+(tw-1.5)/2;
      if(mc&&mpos[mc.id]){const q=mpos[mc.id],fl=f?fc:'';
        if(gi===0||gi===3)desdeAparato(q,q.xs[gi===3?2:0]??q.xs[0],xc,oc,fl);
        else if(gi===1){if(mc.p>=2)desdeAparato(q,q.xs[1]??q.xs[0],xc,oc,fl);else desdeBarra(barOf(mc),xc,oc,fl);}
        else desdeBarra('t',xc,oc,'');}
      s+=`<rect x="${xc-2.2}" y="${ty-13}" width="4.4" height="14" rx="1.4" fill="${oc}" stroke="#1f2937" stroke-width=".4"/><rect x="${xc-2.2}" y="${ty+61}" width="4.4" height="${ph-ty-61+TBEXT-18}" rx="1.4" fill="${oc}" stroke="#1f2937" stroke-width=".4"/>`;
      if(f&&gi<2)s+=`<line x1="${xc}" y1="${ty-12}" x2="${xc}" y2="${ty}" stroke="${fc}" stroke-width="2.2" stroke-dasharray="3 4" class="flow" style="animation-duration:.8s"/><line x1="${xc}" y1="${ty+62}" x2="${xc}" y2="${ph+TBEXT-20}" stroke="${fc}" stroke-width="2.2" stroke-dasharray="3 4" class="flow" style="animation-duration:.8s"/>`;
      if(gi===0)s+=`<text x="${xc}" y="${ph+TBEXT-6}" text-anchor="middle" font-size="${Math.max(7,Math.min(10,tw*.8))}" font-weight="800" fill="#0f172a">${i+1}</text>`;
      s+=`<text x="${xc}" y="${ty+46}" text-anchor="middle" font-size="${Math.max(5,Math.min(8,tw*.65))}" font-weight="700" fill="${gi===1?'#111827':'#fff'}">${i+1}</text>`;
      tx+=tw;}tx+=10;});
    s+=`<text x="${rw0-14}" y="${ph+TBEXT-6}" text-anchor="end" font-size="8.5" font-weight="700" fill="#64748b">↓ cables a cada circuito de la casa (número = Q)</text>`;}
  s=s.slice(0,curvAt)+ducts+curv+s.slice(curvAt);s+=`</g>`;
  s+=tbDirSVG(st,pw,ph+TBEXT+8,tagOf);
  s+=`</g>`;
  if(o.drag){const d=tbDev(st,o.drag.id);if(d)s+=`<g opacity=".92" style="pointer-events:none">${tbDevSVG(d,o.drag.x-tbMods(d)*TBM/2,o.drag.y-TBD/2,{sel:false,noTop:true})}</g>`;}
  const pf='g'+(++tbUid)+'_';return s.replace(/(id="|url\(#)tg/g,'$1'+pf);}
function tbThumb(st){const {W,H}=tbDims(st);return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Vista previa del tablero" font-family="Inter, system-ui, sans-serif">${tbFront(st,{tags:false})}</svg>`;}

/* ---------- editor ---------- */
const tbSvg=$('#tbSvg');
function tbFit(){const {W,H}=tbDims(S),w=Math.max(260,$('#tbScroll').clientWidth-4),k=Math.min(1.25,Math.max(.62,w/W));tbSvg.setAttribute('viewBox',`0 0 ${W} ${H}`);tbSvg.setAttribute('width',Math.round(W*k));tbSvg.setAttribute('height',Math.round(H*k));}
function tbRenderEd(){if(S.kind!=='tablero')return;{const en=tbEnch(S);['#tbRow','#tbAddRcd','#tbPal [data-cat="rcd"]'].forEach(q=>{const e=document.querySelector(q);if(e)e.hidden=en;});}tbFit();tbSvg.innerHTML=tbFront(S,{sel:tbSel,drag:tbDrag&&tbDrag.on?tbDrag:null});}
const tbPt=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(tbSvg.getScreenCTM().inverse());return {x:p.x,y:p.y};};
function tbDropAt(p,id){
  if(tbEnch(S)){const ri=Math.max(0,S.rows.findIndex(r=>r.ids.includes(id)));return {ri,idx:S.rows[ri].ids.filter(x=>x!==id).length,ok:true};}
  const ox=TBOX+8,oy=TBOY+14,ri=Math.max(0,Math.min(S.rows.length-1,Math.floor((p.y-oy)/TBR))),ids=S.rows[ri].ids.filter(x=>x!==id);let col=0,idx=ids.length;
  for(let i=0;i<ids.length;i++){const w=tbMods(tbDev(S,ids[i]));if(p.x-ox<TBP+(col+w/2)*TBM){idx=i;break;}col+=w;}
  const d=tbDev(S,id),used=ids.reduce((a,x)=>a+tbMods(tbDev(S,x)),0);return {ri,idx,ok:used+tbMods(d)<=S.rows[ri].mods};}
function tbMove(id,ri,idx){for(const r of S.rows){const i=r.ids.indexOf(id);if(i>=0)r.ids.splice(i,1);}S.rows[ri].ids.splice(idx,0,id);}
tbSvg.addEventListener('pointerdown',e=>{if(tbSim)return;const g=e.target.closest('[data-d]');if(!g){tbSelect(null);return;}
  const d=tbDev(S,g.dataset.d);if(!d)return;tbSelect(d.id);if(!tbEnch(S))tbDrag={id:d.id,sx:e.clientX,sy:e.clientY,on:false};try{tbSvg.setPointerCapture(e.pointerId);}catch(er){}});
tbSvg.addEventListener('pointermove',e=>{if(!tbDrag||tbDrag.isNew)return;
  if(!tbDrag.on){if(Math.hypot(e.clientX-tbDrag.sx,e.clientY-tbDrag.sy)<7)return;tbDrag.on=true;}
  const p=tbPt(e),m=tbDropAt(p,tbDrag.id);tbDrag.x=p.x;tbDrag.y=p.y;tbDrag.mark=m;tbDrag.ok=m.ok;tbRenderEd();});
function tbEndDrag(e,cancel){if(!tbDrag||tbDrag.isNew)return;const dr=tbDrag;tbDrag=null;
  if(dr.on&&!cancel&&dr.mark){if(dr.mark.ok){tbMove(dr.id,dr.mark.ri,dr.mark.idx);commit();return;}toast('No cabe en ese riel: faltan módulos libres.');}
  tbRenderEd();}
tbSvg.addEventListener('pointerup',e=>tbEndDrag(e,false));tbSvg.addEventListener('pointercancel',e=>tbEndDrag(e,true));
/* en pantallas angostas el panel queda debajo del dibujo: bajar hasta él */
function tbGo(){if(innerWidth<=1150&&innerWidth>700&&tbSel)setTimeout(()=>tbPanel.scrollIntoView({behavior:'smooth',block:'start'}),60);}
function tbSelect(id){tbSel=id;tbRenderEd();tbRenderPanel();tbGo();}
document.addEventListener('keydown',e=>{if(S.kind!=='tablero'||tbView!=='ed'||!tbSel||tbSel==='proj')return;if(/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();tbRemove(tbSel);}
  else if(e.key==='ArrowLeft'){e.preventDefault();tbNudge(tbSel,-1,0);}else if(e.key==='ArrowRight'){e.preventDefault();tbNudge(tbSel,1,0);}
  else if(e.key==='ArrowUp'){e.preventDefault();tbNudge(tbSel,0,-1);}else if(e.key==='ArrowDown'){e.preventDefault();tbNudge(tbSel,0,1);}});
function tbNudge(id,dx,dy){const ri=S.rows.findIndex(r=>r.ids.includes(id));if(ri<0)return;
  if(dy){const nr=ri+dy;if(nr<0||nr>=S.rows.length)return;const used=S.rows[nr].ids.reduce((a,x)=>a+tbMods(tbDev(S,x)),0);if(used+tbMods(tbDev(S,id))>S.rows[nr].mods){toast('No cabe en ese riel: faltan módulos libres.');return;}tbMove(id,nr,S.rows[nr].ids.length);}
  else{const i=S.rows[ri].ids.indexOf(id),j=i+dx;if(j<0||j>=S.rows[ri].ids.length)return;tbMove(id,ri,j);}
  tbPanelFor=null;commit();}
function tbAdd(k,tipo){
  if(k==='main'&&S.devs.some(d=>d.k==='main')){tbSelect(S.devs.find(d=>d.k==='main').id);toast('El tablero ya tiene interruptor general.');return;}
  const d=tbNewDev(S,k,tipo);S.devs.push(d);tbPlace(S,d);tbSel=d.id;tbPanelFor=null;commit();tbGo();}
function tbRemove(id){const d=tbDev(S,id);if(!d)return;S.devs=S.devs.filter(x=>x.id!==id);S.rows.forEach(r=>{r.ids=r.ids.filter(x=>x!==id);});S.devs.forEach(x=>{if(x.up===id)x.up='';});tbSel=null;tbPanelFor=null;commit();}
function tbDup(id){const d=tbDev(S,id);if(!d||d.k==='main')return;const c=clone(d);c.id=uid();c.name=d.name+' (copia)';c.loads.forEach(l=>{l.id=uid();});S.devs.push(c);const r=S.rows.find(r=>r.ids.includes(id));const used=r.ids.reduce((a,x)=>a+tbMods(tbDev(S,x)),0);
  if(used+tbMods(c)<=r.mods)r.ids.splice(r.ids.indexOf(id)+1,0,c.id);else tbPlace(S,c);tbSel=c.id;tbPanelFor=null;commit();}
$('#tbAddMain').onclick=()=>tbAdd('main');$('#tbAddRcd').onclick=()=>tbAdd('rcd');$('#tbAddSpd').onclick=()=>tbAdd('spd');
$('#tbAddMcb').onclick=()=>tbAdd('mcb',TB_TIPOS.find(t=>t.id===$('#tbTipo').value));
$('#tbToSim').onclick=()=>{location.hash='#p-'+curId+'-s';};
$('#tbOrd').onclick=()=>{const c=tbOrdenar(S);tbPanelFor=null;commit();toast(c?'Orden ajustado: general, protector y cada diferencial con sus circuitos a la derecha.':'Ya estaba en orden.');};
$('#tbRow').onclick=()=>{S.rows.push({id:uid(),mods:S.rows[S.rows.length-1].mods,ids:[]});commit();};
$('#tbUndo').onclick=undo;$('#tbRedo').onclick=redo;
$('#tbProj').onclick=()=>{tbSel=tbSel==='proj'?null:'proj';tbPanelFor=null;tbRenderEd();tbRenderPanel();tbGo();};
$('#tbTipo').innerHTML=TB_TIPOS.map(t=>`<option value="${t.id}">${esc(t.n)}${t.in?' · '+t.p+'P '+t.in+' A':''}</option>`).join('');
new ResizeObserver(()=>{if(S.kind==='tablero'&&tbView==='ed'&&!tbSim)tbFit();}).observe($('#tbScroll'));

/* ---------- catálogo visual: tocar agrega al final; en computador también se arrastra al riel ---------- */
const tbPalEl=$('#tbPal');
const TB_CAT=[['Protecciones',[['main','General','Interruptor del tablero'],['rcd','Diferencial','Protege a las personas'],['spd','Sobretensión','Protege los equipos']]],['Circuitos',TB_TIPOS.map(t=>['mcb:'+t.id,t.n,t.in?t.p+'P '+t.in+' A':''])]];
function tbCatDev(key){const [k,id]=key.split(':'),t=id&&TB_TIPOS.find(x=>x.id===id);return {k,t};}
function tbPalBuild(){
  TBN=S.sup.norma==='co'?'co':'iec';TBSUP=S.sup;let n=0;
  tbPalEl.innerHTML=TB_CAT.map(([g,it])=>`<div class="tbcg"><span class="tbcgt">${g}</span><div class="tbcrow">${it.map(([key,nm,sub])=>{const {k,t}=tbCatDev(key),d=tbNewDev(S,k,t);d.id='x';d.name='';const w=tbMods(d)*TBM;
    const svg=(TB_DEFS+tbDevSVG(d,6,16,{noTop:true})).replace(/(id="|url\(#)tg/g,'$1pc'+(n++)+'_');
    return `<button type="button" class="tbcard" data-cat="${key}" title="Tocar para agregar${innerWidth>700?' o arrastrar al riel':''}"><svg viewBox="0 0 ${w+12} ${TBD+22}" width="${Math.round((w+12)*.7)}" height="${Math.round((TBD+22)*.7)}" aria-hidden="true">${svg}</svg><b>${esc(nm)}</b><small>${esc(sub)}</small></button>`;}).join('')}</div></div>`).join('');}
let tbPalDrag=null;
tbPalEl.addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(!b||tbPalDrag==='did')return;const {k,t}=tbCatDev(b.dataset.cat);tbAdd(k,t);});
tbPalEl.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button)return;const b=e.target.closest('[data-cat]');if(!b)return;tbPalDrag={key:b.dataset.cat,sx:e.clientX,sy:e.clientY,on:false};});
window.addEventListener('pointermove',e=>{const pd=tbPalDrag;if(!pd||pd==='did')return;
  if(!pd.on){if(Math.hypot(e.clientX-pd.sx,e.clientY-pd.sy)<8)return;const {k,t}=tbCatDev(pd.key);if(k==='main'&&S.devs.some(d=>d.k==='main')){tbPalDrag=null;toast('El tablero ya tiene interruptor general.');return;}
    const d=tbNewDev(S,k,t);S.devs.push(d);pd.on=true;pd.id=d.id;tbDrag={id:d.id,on:true,isNew:true};}
  const r=tbSvg.getBoundingClientRect(),inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
  if(inside){const p=tbPt(e),m=tbDropAt(p,pd.id);tbDrag.x=p.x;tbDrag.y=p.y;tbDrag.mark=m;tbDrag.ok=m.ok;}else{tbDrag.mark=null;tbDrag.x=-999;tbDrag.y=-999;}
  tbRenderEd();});
window.addEventListener('pointerup',e=>{const pd=tbPalDrag;if(!pd)return;if(pd==='did'){tbPalDrag=null;return;}if(!pd.on){tbPalDrag=null;return;}
  const m=tbDrag&&tbDrag.mark;tbDrag=null;tbPalDrag='did';setTimeout(()=>{tbPalDrag=null;},50);
  if(m&&m.ok){tbMove(pd.id,m.ri,m.idx);tbSel=pd.id;tbPanelFor=null;commit();tbGo();}
  else{S.devs=S.devs.filter(d=>d.id!==pd.id);if(m)toast('No cabe en ese riel: faltan módulos libres.');tbRenderEd();}});
window.addEventListener('pointercancel',()=>{const pd=tbPalDrag;if(pd&&pd!=='did'&&pd.on){S.devs=S.devs.filter(d=>d.id!==pd.id);tbDrag=null;tbRenderEd();}tbPalDrag=null;});
['#tbAddMain','#tbTipo'].forEach(q=>{const g=$(q).closest('.grp');if(g)g.style.display='none';});

/* ---------- panel de propiedades ---------- */
const tbPanel=$('#tbPanel');
/* selector de fase del aparato (solo si el sistema tiene 2 o 3 fases) */
function tbRowFits(d){const r=S.rows.find(x=>x.ids.includes(d.id));return !r||r.ids.reduce((a,x)=>a+tbMods(tbDev(S,x)),0)<=r.mods;}
function tbFaseSel(d){const L=S.sup.legs||1;if(L<2)return '';
  if(d.k==='rcd'&&d.tri)return `<div class="row"><label class="f" style="flex:1;flex-direction:row;gap:6px;align-items:center"><input type="checkbox" data-f="tri" checked>Trifásico 4P (3F+N)</label></div>`;
  if(d.k==='rcd')return `<div class="row"><label class="f" style="flex:1">${d.ll?'Fases':'Fase'}<select data-f="fa" data-n="1">${(d.ll?(L===2?[0]:[0,1,2]):[...Array(L).keys()]).map(i=>`<option value="${i}"${d.fa%L===i||(d.ll&&L===2&&i===0)?' selected':''}>${d.ll?tbFaseNom(L,i,2):'L'+(i+1)}</option>`).join('')}</select></label><label class="f" style="flex:1;flex-direction:row;gap:6px;align-items:center" title="Para circuitos de 240 V (entre dos fases). Los de 120 V van en un diferencial de fase y neutro"><input type="checkbox" data-f="ll"${d.ll?' checked':''}>Entre fases (240 V)</label>${L>2?`<label class="f" style="flex:1;flex-direction:row;gap:6px;align-items:center"><input type="checkbox" data-f="tri">Trifásico 4P</label>`:''}</div>`;
  if((d.p===2&&L===2)||d.p===3)return '';
  return `<div class="row"><label class="f" style="flex:1">${d.p===2?'Fases':'Fase'}<select data-f="fa" data-n="1">${[...Array(L).keys()].map(i=>`<option value="${i}"${d.fa%L===i?' selected':''}>${tbFaseNom(L,i,d.p)}</option>`).join('')}</select></label></div>`;}
/* al cambiar el sistema: guarda cuántas fases tiene y reparte los circuitos */
function tbLegsSync(st){st.sup.legs=(TB_SIS[st.sup.sis]||TB_SIS.otro)[3];if(st.sup.legs<3)st.devs.forEach(x=>{if(x.k==='rcd')x.tri=false;});if(st.sup.legs<2)st.devs.forEach(x=>{x.fa=0;x.ll=false;});else tbAutoBalance(st);}
const tbOpt=(a,cur)=>a.includes(cur)?a:a.concat([cur]).sort((x,y)=>x-y);
const tbSelOpts=(arr,cur,fmt)=>arr.map(v=>`<option value="${v}"${String(v)===String(cur)?' selected':''}>${fmt?fmt(v):v}</option>`).join('');
const tbFxBtn=f=>f?`<button type="button" class="tbfix" data-fx="${esc(JSON.stringify(f))}">🔧 ${esc(f.lab)}</button>`:'';
function tbChecks(msgs){return msgs.length?msgs.map(m=>`<div class="pmsg ${m.k==='bad'?'warn':m.k==='warn'?'del':m.k==='info'?'inf':'ok'}">${esc(m.t)}${tbFxBtn(m.fx)}</div>`).join(''):'<div class="pmsg ok">Todo en orden: el breaker, el cable y la caída de tensión cumplen.</div>';}
/* arreglos de un clic: cada alerta puede traer fx {op,id,v,lab} */
function tbCirRcd(d){if(tbEnch(S)){tbPonerGfci(d);return {name:tbPropia(d).name};}const L=S.sup.legs||1,cnt=r=>S.devs.filter(x=>x.up===r.id).length;
  const ok=r=>r.k==='rcd'&&(!d.hum||r.ma<=30)&&(L<2?!r.tri:d.p===3?!!r.tri:d.p===2?!r.tri&&!!r.ll&&(L===2||r.fa%3===d.fa%3):!r.tri&&!r.ll&&r.fa%L===d.fa%L);
  let r=S.devs.filter(ok).reduce((a,b)=>!a||cnt(b)<cnt(a)?b:a,null);
  if(!r){r=tbNewDev(S,'rcd');r.name='Diferencial';r.ma=30;r.ll=d.p===2&&L>1;r.tri=d.p===3&&L>2;r.fa=d.fa%L;S.devs.push(r);tbPlace(S,r);}
  d.up=r.id;return r;}
function tbFix(f){
  if(f.op==='bal'){tbAutoBalance(S);return 'Fases balanceadas.';}
  if(f.op==='orden'){return tbOrdenar(S)?'Orden ajustado.':'Ya estaba en orden.';}
  if(f.op==='riel'){S.rows.push({id:uid(),mods:S.rows[S.rows.length-1].mods,ids:[]});return 'Riel agregado.';}
  if(f.op==='gab'){S.sup.gw=0;S.sup.gh=0;return 'Gabinete con medidas automáticas.';}
  if(f.op==='ack'){S.sup.ack=S.sup.ack||{};S.sup.ack[f.k]=true;return 'Aviso aceptado.';}
  if(f.op==='spd'){const q=tbNewDev(S,'spd');S.devs.push(q);tbPlace(S,q);tbOrdenar(S);return 'Protector agregado.';}
  if(f.op==='main'){const q=tbNewDev(S,'main');S.devs.push(q);tbPlace(S,q);tbOrdenar(S);return 'General agregado.';}
  const d=tbDev(S,f.id);if(!d)return '';
  if(f.op==='curva'){d.c=f.v;return 'Curva cambiada.';}
  if(f.op==='nev'){const l=d.loads.find(x=>x.n==='Nevera');if(!l)return '';d.loads=d.loads.filter(x=>x!==l);const q=tbNewDev(S,'mcb',TB_TIPOS.find(x=>x.id==='nev'));q.loads=[l];q.len=d.len;S.devs.push(q);tbPlace(S,q);return 'Nevera con su propio circuito.';}
  if(f.op==='mm'){d.mm=f.v;return 'Cable cambiado.';}
  if(f.op==='in'){d.in=f.v;const c=tbCalc(S).cir.find(x=>x.d===d);if(c){const cm=tbCableMin({...d},Math.max(c.I*(d.cont?1.25:1),0),d.in,c.V,S.sup.temp,S.sup.norma);if(cm&&cm>d.mm)d.mm=cm;}return 'Breaker cambiado.';}
  if(f.op==='ka'){d.ka=f.v;return 'Poder de corte cambiado.';}
  if(f.op==='rcdIn'||f.op==='mainIn'){d.in=f.v;return 'Corriente cambiada.';}
  if(f.op==='rcdMa'){d.ma=f.v;return 'Sensibilidad cambiada.';}
  if(f.op==='rcd'){const r=tbCirRcd(d);return 'Ahora va en el '+(r.name||'diferencial')+'.';}
  return '';}
function tbFixAll(){let n=0;for(let i=0;i<14;i++){const a=tbCalc(S).alerts.find(x=>x.k==='bad'&&x.fx&&x.fx.op!=='all');if(!a)break;const before=JSON.stringify(S);tbFix(a.fx);n++;if(JSON.stringify(S)===before)break;}return n;}
function tbFxDiff(f){
  const keep=S,cl=JSON.parse(JSON.stringify(S)),L=[],co=S.sup.norma;
  const nm=(st,id)=>{const o=tbOrden(st),d=st.devs.find(x=>x.id===id);if(!d)return '?';return d.k==='mcb'?'Q'+(o.filter(x=>x.k==='mcb').indexOf(d)+1)+' '+d.name:d.k==='rcd'?'ID'+(o.filter(x=>x.k==='rcd').indexOf(d)+1)+' '+d.name:d.name;};
  S=cl;try{if(f.op==='all')tbFixAll();else tbFix(f);}catch(e){}finally{S=keep;}
  const F=[['in','Corriente',v=>v+' A'],['mm','Cable',v=>tbLab(v,co)],['ka','Poder de corte',v=>String(v).replace('.',',')+' kA'],['ma','Sensibilidad',v=>v+' mA'],['c','Curva',v=>v],['fa','Fase',v=>'L'+(v+1)],['ll','Entre fases',v=>v?'sí':'no'],['tri','Trifásico 4P',v=>v?'sí':'no']];
  cl.devs.forEach(n=>{const o=keep.devs.find(x=>x.id===n.id);if(!o){L.push('Agrega: '+nm(cl,n.id));return;}
    F.forEach(([k,t,fm_])=>{if(o[k]!==n[k])L.push(`${nm(keep,o.id)}: ${t} ${fm_(o[k])} → ${fm_(n[k])}`);});
    if((o.up||'')!==(n.up||''))L.push(`${nm(keep,o.id)}: ahora va en ${n.up?nm(cl,n.up):'el general solo'}`);
    if(o.loads.length!==n.loads.length)L.push(`${nm(keep,o.id)}: ${o.loads.length} carga(s) → ${n.loads.length}`);});
  if(cl.rows.length!==keep.rows.length)L.push(`Agrega un riel de ${cl.rows[cl.rows.length-1].mods} módulos`);
  else if(JSON.stringify(cl.rows.map(r=>r.ids))!==JSON.stringify(keep.rows.map(r=>r.ids))&&!cl.devs.some(n=>!keep.devs.some(o=>o.id===n.id)))L.push('Reordena los aparatos: general, protector y cada diferencial con sus circuitos a la derecha');
  if(cl.sup.gw!==keep.sup.gw||cl.sup.gh!==keep.sup.gh)L.push('Gabinete: medidas automáticas según el montaje');
  if(JSON.stringify(cl.sup.ack||{})!==JSON.stringify(keep.sup.ack||{}))L.push('Se oculta este aviso (queda guardado en el proyecto)');
  return L;}
function tbAsk(f,why){const L=tbFxDiff(f),ov=document.createElement('div');ov.className='modal';ov.style.zIndex=90;
  ov.innerHTML=`<div class="card" role="dialog" aria-modal="true" style="max-width:520px;width:100%;max-height:85vh;overflow:auto"><div class="ctitle">SOLUCIÓN SUGERIDA</div><h3 style="margin:0 0 6px">${esc(f.lab)}</h3>${why?`<p style="margin:0 0 10px;color:#475569;font-size:14px">${esc(why)}</p>`:''}<b style="font-size:13px">Esto es lo que va a cambiar:</b>${L.length?`<ul style="margin:6px 0 0;padding-left:20px;font-size:14px">${L.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p style="margin:6px 0 0;font-size:14px">Nada: ya está así.</p>'}<div class="row" style="gap:8px;margin-top:16px"><button class="btn pri" type="button" data-a="ok"${L.length?'':' disabled'}>Aceptar y aplicar</button><button class="btn" type="button" data-a="no">Cancelar</button></div></div>`;
  const close=()=>{ov.remove();document.removeEventListener('keydown',kd);},kd=e=>{if(e.key==='Escape')close();};
  ov.addEventListener('click',e=>{if(e.target===ov||e.target.dataset.a==='no')close();else if(e.target.dataset.a==='ok'){close();const m=f.op==='all'?(tbFixAll()+' problema(s) arreglado(s).'):tbFix(f);tbPanelFor=null;commit();if(m)toast(m);}});
  document.addEventListener('keydown',kd);document.body.appendChild(ov);const ok=ov.querySelector('[data-a=ok]');(ok&&!ok.disabled?ok:ov.querySelector('[data-a=no]')).focus();}
document.addEventListener('click',e=>{const b=e.target.closest('.tbfix');if(!b||S.kind!=='tablero')return;e.preventDefault();let f;try{f=JSON.parse(b.dataset.fx);}catch(_){return;}
  const box=b.closest('.pmsg,.tbal'),sp=box&&box.querySelector('span'),why=f.op==='all'?'Voy a aplicar la solución sugerida a cada problema en rojo, uno por uno.':sp?sp.textContent:box?box.childNodes[0].textContent:'';tbAsk(f,why);});
function tbRenderLive(){tbRenderEd();const R=tbCalc(S);tbRenderAlerts(R);const c=$('#tbChk');if(!c||!tbSel||tbSel==='proj')return;const d=tbDev(S,tbSel);if(!d)return;
  const r=d.k==='mcb'?R.cir.find(x=>x.d===d):d.k==='rcd'?R.rcds.find(x=>x.d===d):d.k==='main'?R.gen:null;
  if(!r){c.innerHTML='';return;}
  let o='';if(d.k==='mcb')o=`<div class="tbk"><div><b>${r1(r.P)} W</b><span>Potencia</span></div><div><b>${r1(r.I)} A</b><span>Corriente (Ib)</span></div><div><b>${d.in} A</b><span>Breaker (In)</span></div><div><b>${r1(r.Iz)} A</b><span>Soporta el cable</span></div><div><b>${fx(r.dv.p,1)} %</b><span>Caída de tensión</span></div></div>`;
  else if(d.k==='rcd')o=`<div class="tbk"><div><b>${r.n}</b><span>Circuitos</span></div><div><b>${r1(r.I)} A</b><span>Todo prendido</span></div><div><b>${r1(r.Id)} A</b><span>Con demanda</span></div></div>`;
  else if(d.k==='main')o=`<div class="tbk"><div><b>${r1(r.P)} W</b><span>Instalada</span></div><div><b>${r1(r.I)} A</b><span>Todo prendido</span></div><div><b>${r1(r.Id)} A</b><span>Con demanda (${Math.round(S.sup.kd*100)} %)</span></div></div>`;
  c.innerHTML=o+tbChecks(r.msgs);}
function tbRenderAlerts(R){const a=R.alerts.filter(x=>x.k!=='info');$('#tbAl').innerHTML=a.length?(a.some(x=>x.k==='bad'&&x.fx)?`<button type="button" class="tbfix all" data-fx='{"op":"all"}'>🔧 Arreglar todo lo rojo (${a.filter(x=>x.k==='bad'&&x.fx).length})</button>`:'')+a.map(x=>`<div class="tbal ${x.k}"><b>${esc(x.w)}</b><span>${esc(x.t)}</span>${tbFxBtn(x.fx)}</div>`).join(''):'<div class="pmsg ok">Sin alertas: el diseño cumple los criterios revisados.</div>';
  const n=R.cir.length;$('#tbSum').innerHTML=`<span>${n} circuito${n===1?'':'s'}</span><span>${fm(R.gen.P)} W instalados</span><span>${r1(R.gen.Id)} A de demanda</span>${R.bad?`<span class="b">${R.bad} problema${R.bad>1?'s':''}</span>`:''}${R.warn?`<span class="w">${R.warn} aviso${R.warn>1?'s':''}</span>`:''}`;}
function tbRenderPanel(){
  if(S.kind!=='tablero')return;
  const sel=tbSel==='proj'?'proj':tbDev(S,tbSel)?tbSel:null;if(sel!==tbSel)tbSel=sel;
  tbPanel.classList.toggle('open',!!tbSel);$('#vTab').classList.toggle('sheet',!!tbSel);
  tbPanelFor=sel||'none';
  if(!sel){tbPanel.innerHTML=`<div class="ctitle">PROPIEDADES</div><p style="margin:0;color:#475569;font-size:14px">Toca un aparato del tablero para editarlo. Arrástralo para cambiarlo de lugar, o usa las flechas del teclado.</p><p style="margin:10px 0 0;color:#475569;font-size:14px">Arriba puedes agregar un interruptor general, un diferencial, un protector de sobretensión o un circuito tipo (iluminación, tomas, ducha…).</p>`;tbRenderLive();return;}
  const close='<button class="x" type="button" id="tbClose">Cerrar</button>';let o='';
  if(sel==='proj'){const M=S.meta,U=S.sup;
    o=`<h2>Datos del tablero ${close}</h2>
    <label class="f">Nombre del proyecto<input type="text" data-m="proj" value="${esc(M.proj)}"></label>
    <label class="f">Título de la hoja<input type="text" data-m="title" value="${esc(M.title)}"></label>
    <label class="f">Subtítulo<input type="text" data-m="sub" value="${esc(M.sub)}"></label>
    <div class="row"><label class="f" style="flex:2">Código<input type="text" data-m="code" value="${esc(M.code)}"></label><label class="f" style="flex:1">Revisión<input type="text" data-m="rev" value="${esc(M.rev)}"></label></div>
    <label class="f">Cliente<input type="text" data-m="inst" value="${esc(M.inst)}"></label>
    <label class="f">Dirección de la obra<input type="text" data-m="dir" value="${esc(M.dir)}"></label>
    <label class="f">Responsable técnico<input type="text" data-m="elab" value="${esc(M.elab)}"></label>
    <label class="f">Fecha<input type="text" data-m="fecha" value="${esc(M.fecha)}"></label>
    ${tbEnch(S)?`<div class="row"><label class="f" style="flex:1">Tamaño (circuitos)<select data-u="esp" data-n="1"><option value="0">Automático (${tbEnchSlots(S).esp})</option>${TB_ESP.map(n=>`<option value="${n}"${U.esp===n?' selected':''}>${n}</option>`).join('')}</select></label><label class="f" style="flex:1">Breakers<select data-u="disp"><option value="auto">Automático</option><option value="fila"${U.disp==='fila'?' selected':''}>Verticales, en una hilera</option><option value="col"${U.disp==='col'?' selected':''}>De lado, en dos columnas</option></select></label></div>
    <label class="f" style="flex-direction:row;gap:6px;align-items:center"><input type="checkbox" data-u="totf"${U.totf?' checked':''}>El totalizador va fuera del tablero</label>`:''}
    <h3>Alimentación y criterios de cálculo</h3>
    <div class="row"><label class="f" style="flex:1">Tipo de tablero<select id="tbTipoTab"><option value="riel"${U.tipo!=='ench'?' selected':''}>Riel DIN (con diferenciales de grupo)</option><option value="ench"${U.tipo==='ench'?' selected':''}>Enchufable, residencial (breakers de 1 pulgada)</option></select></label></div>
    <div class="row"><label class="f" style="flex:1" title="Colombia: NTC 2050 / RETIE (cable AWG, colores negro-blanco-verde). IEC: 60364 (mm², marrón-azul-verde/amarillo)">Norma de cálculo<select data-u="norma"><option value="co"${U.norma==='co'?' selected':''}>Colombia (NTC 2050 / RETIE)</option><option value="iec"${U.norma!=='co'?' selected':''}>Internacional (IEC 60364)</option></select></label></div>
    <div class="row"><label class="f" style="flex:1">Sistema eléctrico<select data-u="sis">${Object.entries(TB_SIS).map(([k,v])=>`<option value="${k}"${U.sis===k?' selected':''}>${v[2]}</option>`).join('')}</select></label></div>
    <div class="row"><label class="f" style="flex:1">Tensión fase–neutro (V)<select data-u="v" data-n="1">${tbSelOpts([110,115,120,127,220,230,240],U.v)}</select></label>
    <label class="f" style="flex:1">Temperatura ambiente (°C)<input type="number" data-u="temp" data-n="1" min="10" max="60" value="${U.temp}"></label></div>
    <div class="row"><label class="f" style="flex:1">Factor de demanda (%)<input type="number" data-u="kd" data-n="100" min="10" max="100" value="${Math.round(U.kd*100)}"></label>
    <label class="f" style="flex:1">Moneda<input type="text" data-u="mon" maxlength="6" value="${esc(U.mon)}"></label></div>
    <div class="row"><label class="f" style="flex:1" title="Déjalo vacío para que se calcule solo según los rieles">Gabinete: ancho (mm)<input type="number" data-u="gw" data-n="1" min="150" max="2000" placeholder="${tbMMauto(S).w} (auto)" value="${U.gw||''}"></label>
    <label class="f" style="flex:1">Gabinete: alto (mm)<input type="number" data-u="gh" data-n="1" min="150" max="2000" placeholder="${tbMMauto(S).h} (auto)" value="${U.gh||''}"></label></div>
    ${tbCo(U.norma)?`<label class="f" style="flex-direction:row;gap:6px;align-items:center" title="Cambia lo que exige el RETIE para la ducha"><input type="checkbox" data-u="alto"${U.alto?' checked':''}>Vivienda a más de 1500 msnm</label>`:''}
    <h3>Cortocircuito, carga y acometida</h3>
     <div class="row"><label class="f" style="flex:1" title="Dato de la empresa de energía o del cálculo. Sirve para verificar el poder de corte">Cortocircuito disponible (kA)<input type="number" data-u="isc" data-n="1" min="0" max="200" step="0.1" placeholder="sin dato" value="${U.isc||''}"></label>
     <label class="f" style="flex:1" title="Si no sabes el cortocircuito, se estima con el transformador que alimenta">Transformador (kVA)<input type="number" data-u="trkva" data-n="1" min="0" max="5000" placeholder="opcional" value="${U.trkva||''}"></label>
     <label class="f" style="flex:1">Z del transformador (%)<input type="number" data-u="trz" data-n="1" min="0" max="15" step="0.1" placeholder="4" value="${U.trz||''}"></label></div>
     ${tbIscA(U)>0?`<p class="hint" style="margin:0;color:#475569">Cortocircuito que se usa en el cálculo: <b>${r1(tbIscA(U)/1000)} kA</b>${U.isc>0?'':' (estimado con el transformador)'}.</p>`:''}
     <div class="row"><label class="f" style="flex:1" title="Para la carga de diseño de la NTC 2050 (Art. 220): iluminación y tomas generales a 32 VA/m². Déjalo en blanco si no es vivienda">Área de la vivienda (m²)<input type="number" data-u="area" data-n="1" min="0" max="2000" placeholder="no aplica" value="${U.area||''}"></label>
     <label class="f" style="flex:1" title="Distancia desde el contador hasta este tablero">Alimentador: largo (m)<input type="number" data-u="lacom" data-n="1" min="0" max="500" placeholder="0" value="${U.lacom||''}"></label></div>
     <div class="row"><label class="f" style="flex:1">Ubicación del gabinete<select data-u="ubic">${Object.entries(TB_UBIC).map(([k,v])=>`<option value="${k}"${U.ubic===k?' selected':''}>${v[0]} · ${v[1]}</option>`).join('')}</select></label>
     <label class="f" style="flex:1">Marca de los aparatos<select data-u="marca">${tbSelOpts(TB_MARCAS,U.marca)}</select></label></div>
     ${tbCo(U.norma)?`<label class="f" style="flex-direction:row;gap:6px;align-items:center" title="Úsalo solo si los breakers y bornes están marcados para 75 °C (hoy es lo común)"><input type="checkbox" data-u="t75"${U.t75?' checked':''}>Terminales de 75 °C (más capacidad del cable)</label>`:''}
     ${(U.legs||1)>1&&!tbEnch(S)?`<button class="btn" type="button" id="tbBal">Balancear fases (${U.legs===2?'L1 y L2':'L1, L2 y L3'})</button>`:''}
     <p class="hint" style="margin:0;color:#475569">El factor de demanda es la parte de la potencia instalada que se usa a la vez (0,6–0,8 en vivienda). Cálculo en cobre; sin circuitos trifásicos de 3 polos.</p>
    ${tbEnch(S)?'':`<h3>Rieles</h3>`}
    ${(tbEnch(S)?[]:S.rows).map((r,i)=>`<div class="row" style="align-items:center"><span style="flex:1;font-size:14px">Riel ${i+1}</span><select data-r="${r.id}" aria-label="Módulos del riel ${i+1}" style="flex:1">${tbSelOpts([6,8,12,18,24,36],r.mods,v=>v+' módulos')}</select>${S.rows.length>1&&!r.ids.length?`<button class="btn danger" type="button" data-rdel="${r.id}">Quitar</button>`:''}</div>`).join('')}
    ${tbEnch(S)?'':'<button class="btn" type="button" id="tbRowAdd">+ Agregar riel</button>'}`;
    tbPanel.innerHTML=o;
    tbPanel.querySelectorAll('[data-m]').forEach(el=>{el.oninput=()=>{S.meta[el.dataset.m]=el.value;};el.onchange=()=>commit();});
    tbPanel.querySelectorAll('[data-u]').forEach(el=>{const ap=()=>{const k=el.dataset.u,n=el.dataset.n;S.sup[k]=el.type==='checkbox'?el.checked:n?(el.value===''?0:num(el.value,S.sup[k]*(+n))/(+n)):el.value;};el.oninput=()=>{ap();tbRenderLive();};const prev=S.sup[el.dataset.u];el.onchange=()=>{ap();const k=el.dataset.u;if(k==='norma'&&prev!==S.sup.norma)tbConvNorma(S);
      if(k==='sis'){const p=TB_SIS[S.sup.sis];if(p&&p[0]){S.sup.v=p[0];S.sup.vll=p[1];}tbSyncV(S);tbLegsSync(S);}
      if(k==='v'&&prev!==S.sup.v){S.sup.vll=0;S.sup.sis='otro';tbSyncV(S);tbLegsSync(S);}tbPanelFor=null;commit();};});
    tbPanel.querySelectorAll('[data-r]').forEach(el=>el.onchange=()=>{const r=S.rows.find(x=>x.id===el.dataset.r),m=+el.value,used=r.ids.reduce((a,x)=>a+tbMods(tbDev(S,x)),0);if(m<used){toast('Hay aparatos que no caben en un riel tan corto.');tbPanelFor=null;tbRenderPanel();return;}r.mods=m;commit();});
    tbPanel.querySelectorAll('[data-rdel]').forEach(el=>el.onclick=()=>{S.rows=S.rows.filter(x=>x.id!==el.dataset.rdel);commit();});
    tbPanel.querySelector('#tbTipoTab').onchange=e=>tbPedirTipo(e.target.value);const bl=tbPanel.querySelector('#tbBal');if(bl)bl.onclick=()=>{tbAutoBalance(S);tbPanelFor=null;commit();toast('Fases repartidas según la corriente de cada circuito.');};
    const ra=tbPanel.querySelector('#tbRowAdd');if(ra)ra.onclick=()=>{S.rows.push({id:uid(),mods:S.rows[S.rows.length-1].mods,ids:[]});commit();};
    tbPanel.querySelector('#tbClose').onclick=()=>{tbSel=null;tbRenderEd();tbRenderPanel();};tbRenderLive();return;}
  const d=tbDev(S,sel),rcds=S.devs.filter(x=>x.k==='rcd');
  const mv=`<div class="row" style="gap:6px"><button class="btn" type="button" data-mv="-1,0" aria-label="Mover a la izquierda">◀</button><button class="btn" type="button" data-mv="1,0" aria-label="Mover a la derecha">▶</button><button class="btn" type="button" data-mv="0,-1" aria-label="Subir de riel">▲</button><button class="btn" type="button" data-mv="0,1" aria-label="Bajar de riel">▼</button>${d.k!=='main'?'<button class="btn" type="button" id="tbDup">Duplicar</button>':''}<button class="btn danger" type="button" id="tbDel">Quitar</button></div>`;
  o=`<h2>${esc(TB_COMP[d.k])} ${close}</h2><p class="hint" style="margin:0 0 6px;font-size:12px">${tbMods(d)} módulo${tbMods(d)>1?'s':''} · ${tbMods(d)*18} mm de ancho en el riel</p><label class="f">Nombre<input type="text" data-f="name" maxlength="60" value="${esc(d.name)}"></label>`;
  if(d.k==='main'||d.k==='rcd')o+=`<div class="row"><label class="f" style="flex:1">Corriente (A)<select data-f="in" data-n="1">${tbSelOpts(tbOpt(d.k==='rcd'?[25,40,63,80,100,125]:tbCo(S.sup.norma)?TB_INCO:TB_IN.concat([125]),d.in),d.in)}</select></label>${d.k==='rcd'?`<label class="f" style="flex:1">Sensibilidad<select data-f="ma" data-n="1">${tbSelOpts(tbOpt(tbCo(S.sup.norma)?[5,10,30,100,300]:[10,30,100,300],d.ma),d.ma,v=>v+' mA')}</select></label><label class="f" style="flex:1">Tipo<select data-f="ty">${tbSelOpts(['AC','A','B'],d.ty)}</select></label>`:''}</div>`;
  if(d.k==='mcb'){
    const base=S.sup.v,vll=tbVll(base,S.sup);
    o+=`<div class="row"><label class="f" style="flex:1">Polos<select data-f="p" data-n="1" data-rb="1">${tbSelOpts((S.sup.legs||1)>2?[1,2,3]:[1,2],d.p,v=>v+'P')}</select></label><label class="f" style="flex:1">Corriente (A)<select data-f="in" data-n="1">${tbSelOpts(tbOpt(tbInList(S.sup.norma),d.in),d.in)}</select></label><label class="f" style="flex:1">Curva<select data-f="c">${tbSelOpts(['B','C','D'],d.c)}</select></label></div>
    <div class="row">${d.p===3?`<div class="f" style="flex:1">Tensión<div style="padding:10px 0">${vll} V entre fases (trifásico)</div></div>`:''}<label class="f" style="flex:1${d.p===3?';display:none':''}">Tensión<select data-f="v" data-n="1"><option value="0"${!d.v?' selected':''}>${base} V (fase–neutro)</option>${vll!==base?`<option value="${vll}"${d.v===vll?' selected':''}>${vll} V (entre fases)</option>`:''}</select></label>
    ${tbEnch(S)?`<label class="f" style="flex:1;flex-direction:row;gap:6px;align-items:center"><input type="checkbox" data-f="gf" data-rb="1"${d.gf?' checked':''}>Breaker GFCI (30 mA)</label>`:`<label class="f" style="flex:1">Protegido por<select data-f="up"><option value="auto">Automático (el programa elige)</option><option value="">Solo el general</option>${rcds.map(r=>`<option value="${r.id}"${d.up===r.id?' selected':''}>${esc(r.name)} (${r.in} A${r.ll?' · 240 V':''})</option>`).join('')}</select></label>`}</div>
    ${tbEnch(S)?'':tbFaseSel(d)}
    <div class="row"><label class="f" style="flex:1">Poder de corte<select data-f="ka" data-n="1">${tbSelOpts([3,4.5,6,10,15],d.ka,v=>String(v).replace('.',',')+' kA')}</select></label></div>
    <div class="row"><label class="f" style="flex:1;flex-direction:row;gap:6px;align-items:center" title="Baño, lavadero, exterior: se exige diferencial de 30 mA o menos"><input type="checkbox" data-f="hum"${d.hum?' checked':''}>Zona húmeda / exterior</label>${tbCo(S.sup.norma)?`<label class="f" style="flex:1;flex-direction:row;gap:6px;align-items:center" title="Funciona 3 horas o más: el breaker y el cable se calculan al 125 %"><input type="checkbox" data-f="cont"${d.cont?' checked':''}>Carga continua</label>`:''}</div>
    <div class="row"><label class="f" style="flex:1;flex-direction:row;gap:6px;align-items:center" title="El primer tomacorriente del circuito es GFCI y protege a los que siguen"><input type="checkbox" data-f="gfo"${d.gfo?' checked':''}>Con toma GFCI (30 mA)</label>${tbEsDucha(d)?`<label class="f" style="flex:1;flex-direction:row;gap:6px;align-items:center"><input type="checkbox" data-f="blind"${d.blind?' checked':''}>Ducha de resistencia blindada</label>`:''}</div>
    <h3>Cable del circuito</h3>
    <div class="row"><label class="f" style="flex:1">Sección<select data-f="mm" data-n="1">${tbSelOpts(tbOpt(tbAreas(S.sup.norma),d.mm),d.mm,v=>tbLab(v,S.sup.norma))}</select></label><label class="f" style="flex:1">Largo (m)<input type="number" data-f="len" data-n="1" min="0" max="500" step="1" value="${d.len}"></label></div>
    <div class="row"><label class="f" style="flex:2">Instalación<select data-f="m">${Object.entries(TB_METODOS).map(([k,v])=>`<option value="${k}"${d.m===k?' selected':''}>${v}</option>`).join('')}</select></label><label class="f" style="flex:1" title="Circuitos juntos en el mismo tubo o canaleta">Agrupados<input type="number" data-f="g" data-n="1" min="1" max="20" value="${d.g}"></label></div>
    <button class="btn" type="button" id="tbAuto">Sugerir breaker y cable según las cargas</button>
    <h3>Cargas conectadas</h3>
    <div id="tbLoads">${d.loads.map(l=>`<div class="tbl" data-lid="${l.id}"><label class="ck" title="Prendida"><input type="checkbox" data-lf="on" ${l.on?'checked':''} aria-label="Prendida"></label><input type="text" data-lf="n" value="${esc(l.n)}" aria-label="Nombre"><input type="number" data-lf="q" min="1" max="999" value="${l.q}" aria-label="Cantidad" style="width:56px"><span class="x1">×</span><input type="number" data-lf="w" min="0" max="100000" value="${l.w}" aria-label="Vatios" style="width:78px"><span class="x1">W</span><button class="x" type="button" data-ldel="${l.id}" aria-label="Quitar carga">✕</button></div>`).join('')||'<p class="hint" style="margin:0;color:#475569">Sin cargas. Agrega lo que va conectado a este circuito.</p>'}</div>
    <div class="row"><select id="tbLoadSel" aria-label="Carga para agregar" style="flex:1">${TB_CARGAS.map(c=>`<option>${esc(c.n)}</option>`).join('')}</select><button class="btn" type="button" id="tbLoadAdd">+ Agregar</button></div>`;}
  o+=`<div id="tbChk"></div><h3>Posición</h3>${mv}`;
  tbPanel.innerHTML=o;
  tbPanel.querySelectorAll('[data-f]').forEach(el=>{const ap=()=>{const f=el.dataset.f;d[f]=el.type==='checkbox'?el.checked:el.dataset.n?num(el.value,d[f]):el.value;
      if(f==='up'&&d.up==='auto'&&d.k==='mcb'){const r=tbCirRcd(d);S.rows.forEach(q=>{q.ids=q.ids.filter(x=>x!==d.id);});tbPlace(S,d);toast('Quedó en el '+(r.name||'diferencial')+'.');}
      if(f==='up'&&d.k==='mcb'){const r=tbDev(S,d.up);if(r&&(S.sup.legs||1)>1&&(!r.ll||S.sup.legs>2))d.fa=r.fa;}
      if(f==='ll'||f==='up'||f==='tri')tbPanelFor=null;
      if(f==='tri'&&d.tri){d.ll=false;if(tbRowFits&&!tbRowFits(d))d.tri=false;}
      if(f==='fa'&&d.k==='rcd'&&!d.ll)S.devs.forEach(x=>{if(x.k==='mcb'&&x.up===d.id&&x.p===1)x.fa=d.fa;});};
    el.addEventListener('input',()=>{ap();tbRenderLive();});el.addEventListener('change',()=>{ap();if(el.dataset.rb){if(d.p===2&&!d.v&&false)d.v=0;const ri=S.rows.findIndex(r=>r.ids.includes(d.id)),used=S.rows[ri].ids.reduce((a,x)=>a+tbMods(tbDev(S,x)),0);if(used>S.rows[ri].mods){d.p=1;toast('No cabe un breaker de 2 polos en ese riel.');}tbPanelFor=null;}commit();});});
  tbPanel.querySelectorAll('[data-lf]').forEach(el=>{const row=el.closest('[data-lid]'),l=d.loads.find(x=>x.id===row.dataset.lid),f=el.dataset.lf;
    const ap=()=>{if(f==='on')l.on=el.checked;else if(f==='n')l.n=el.value.slice(0,60);else l[f]=Math.max(f==='q'?1:0,num(el.value,l[f]));};
    el.addEventListener('input',()=>{ap();tbRenderLive();});el.addEventListener('change',()=>{ap();commit();});});
  tbPanel.querySelectorAll('[data-ldel]').forEach(el=>el.onclick=()=>{d.loads=d.loads.filter(l=>l.id!==el.dataset.ldel);tbPanelFor=null;commit();});
  const la=tbPanel.querySelector('#tbLoadAdd');if(la)la.onclick=()=>{d.loads.push(tbNewLoad($('#tbLoadSel').value));tbPanelFor=null;commit();};
  const au=tbPanel.querySelector('#tbAuto');if(au)au.onclick=()=>{const R=tbCalc(S),c=R.cir.find(x=>x.d===d);if(!c)return;
    const I=c.I;
    const Ie=tbCo(S.sup.norma)&&d.cont?I*1.25:I,In=tbInMin(Ie,S.sup.norma);if(!In){toast('La carga pasa del máximo: reparte las cargas en más circuitos.');return;}
    const mm=tbCableMin(d,Ie,In,c.V,S.sup.temp,S.sup.norma);if(!mm){toast('Ni con el cable más grueso cumple: acorta el recorrido o reparte las cargas.');return;}d.in=In;d.mm=mm;tbPanelFor=null;commit();toast(`Listo: breaker de ${In} A y cable ${tbLab(mm,S.sup.norma)}.`);};
  tbPanel.querySelectorAll('[data-mv]').forEach(el=>el.onclick=()=>{const [a,b]=el.dataset.mv.split(',').map(Number);tbNudge(d.id,a,b);});
  const dp=tbPanel.querySelector('#tbDup');if(dp)dp.onclick=()=>tbDup(d.id);
  tbPanel.querySelector('#tbDel').onclick=()=>tbRemove(d.id);
  tbPanel.querySelector('#tbClose').onclick=()=>{tbSel=null;tbRenderEd();tbRenderPanel();};
  tbRenderLive();}
function tbRenderAll(){if(S.kind!=='tablero')return;
  {const sg=S.sup.norma+S.sup.legs+S.sup.sis;if(tbPalEl.dataset.sg!==sg||!tbPalEl.firstChild){tbPalEl.dataset.sg=sg;tbPalBuild();}}
  $('#edName').textContent=S.meta.proj||S.meta.title;{const t=tbStats(S);$('#edSt').innerHTML=`<span>${t.circ} circuitos</span><span>${t.kw} kW</span><span>General ${t.main}</span>${t.bad?`<span style="background:#fee2e2;border-color:#f87171;color:#991b1b">${t.bad} problema${t.bad>1?'s':''}</span>`:''}`;}
  if(tbView==='ed'&&tbSim){$('#vTab').classList.add('simon');tsRender();}
  else if(tbView==='ed'){$('#vTab').classList.remove('simon');tbRenderEd();const want=tbSel&&(tbSel==='proj'||tbDev(S,tbSel))?tbSel:'none';if(tbPanelFor!==want||!tbPanel.contains(document.activeElement))tbRenderPanel();else tbRenderLive();}
  else if(tbView==='mando')mdRender();
  else if(tbView==='aprende')apRender();
  else if(tbView==='plano')plRender();
  else tbResRender();}
