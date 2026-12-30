/* ---------- comandos de motores (pestaña «Comandos» del tablero): datos, cálculo, diagramas y simulador ---------- */
const MD_TIPOS={directo:'Arranque directo (marcha y paro)',inversion:'Inversión de giro',estrella:'Estrella–triángulo',bomba:'Motobomba con flotador (Manual / 0 / Auto)'};
const MD_HP=[0.25,0.5,0.75,1,1.5,2,3,5,7.5,10,15,20,25];
const MD_AC3=[9,12,18,25,32,40,50,65,80,95];
const MD_TERM=[[0.63,1],[1,1.6],[1.6,2.5],[2.5,4],[4,6],[5.5,8],[7,10],[9,13],[12,18],[17,25],[23,32],[30,40],[37,50],[48,65],[55,70],[63,80]];
const MD_RET=4000;   /* ms del temporizador estrella-triángulo en el simulador */
let mdSel=null,mdS=null,mdTimers=[],mdDemo=null; /* mdDemo: práctica desde «Aprende», no se guarda */

function mdNorm(a){return (Array.isArray(a)?a:[]).filter(x=>x&&MD_TIPOS[x.tipo]).slice(0,20).map(x=>{
  const f=x.tipo==='directo'||x.tipo==='bomba'?(num(x.f,3)===1?1:3):3;
  return {id:String(x.id||uid()),tipo:x.tipo,name:str(x.name,'Motor',40),hp:MD_HP.includes(num(x.hp,0))?num(x.hp,0):1,f,v:Math.min(480,Math.max(100,num(x.v,220))),
    ipl:Math.min(200,Math.max(0,num(x.ipl,0))),vc:Math.min(480,Math.max(12,num(x.vc,120))),len:Math.min(500,Math.max(1,num(x.len,15))),dev:str(x.dev,'',20)};});}
function mdVdef(st,f){return f===3?tbVll(st.sup.v,st.sup):(tbVll(st.sup.v,st.sup)||st.sup.v);}
function mdNuevo(st,tipo){const f=tipo==='bomba'&&st.sup.legs<3?1:3;return {id:uid(),tipo,name:'Motor '+((st.mando||[]).length+1),hp:1,f,v:f===3&&st.sup.legs<3?220:mdVdef(st,f),ipl:0,vc:120,len:15,dev:''};}

/* corriente, contactor, térmico, breaker y cable. Prediseño: manda la placa del motor */
function mdCalc(st,m){
  const est=m.f===3?m.hp*746/(Math.sqrt(3)*m.v*0.64):m.hp*746/(m.v*0.46),I=m.ipl>0?m.ipl:est,y=m.tipo==='estrella',r3=1/Math.sqrt(3);
  const ac3=x=>MD_AC3.find(a=>a>=x)||null,set=y?I*r3:I;
  const rango=MD_TERM.find(r=>r[0]<=set&&r[1]>=set*1.1)||MD_TERM.find(r=>r[1]>=set)||null;
  const br=tbInMin(I*1.25,st.sup.norma),mm=br?tbCableMin({len:m.len,m:'B1',g:1},I*1.25,br,m.v,st.sup.temp,st.sup.norma):null;
  const K=y?[['K1 (línea)',ac3(I*r3)],['K3 (triángulo)',ac3(I*r3)],['K2 (estrella)',ac3(I*0.34)]]:m.tipo==='inversion'?[['K1 (adelante)',ac3(I)],['K2 (atrás)',ac3(I)]]:[['K1',ac3(I)]];
  return {I,est,set,rango,br,mm,K};}

/* materiales de control de todos los motores (el breaker y el cable de fuerza salen del tablero) */
function mdBom(st,add){for(const m of st.mando||[]){const c=mdCalc(st,m),vc=m.vc+' V';
  c.K.forEach(([,a])=>add('k'+(a||'x')+'-'+m.vc,`Contactor tripolar AC-3 ${a?a+' A':'(sobre 95 A, según catálogo)'}, bobina ${vc}`,1));
  add('ft'+(c.rango?c.rango.join('_'):'x'),`Relé térmico ${c.rango?String(c.rango[0]).replace('.',',')+'–'+String(c.rango[1]).replace('.',',')+' A':'(según catálogo)'}`,1);
  add('qc','Interruptor termomagnético de control 2 A',1);
  const start=m.tipo==='inversion'?2:1;add('pbv','Pulsador verde (NA)',start);add('pbr','Pulsador rojo (NC)',1);
  add('plv'+m.vc,`Piloto verde ${vc}`,1);add('plr'+m.vc,`Piloto rojo ${vc}`,1);
  if(m.tipo==='inversion')add('encl','Enclavamiento mecánico para contactores',1);
  if(m.tipo==='estrella')add('tyd'+m.vc,`Temporizador estrella–triángulo, ${vc}`,1);
  if(m.tipo==='bomba'){add('sel','Selector de 3 posiciones (Manual / 0 / Auto)',1);add('flot','Flotador eléctrico (interruptor de nivel)',1);}
  add('caja','Caja o cofre para el arrancador',1);}}

/* ---------- circuito de mando ----------
   contacto: {r:referencia, nc, t:rótulo, n:bornes, b:botón}; paralelo: {p:[[serie],[serie]]}
   com = parte común en serie; rungs = ramas hasta una bobina o piloto (pre: antes de la parte común) */
function mdCircuito(tipo){
  const F={r:'F1',nc:1,t:'F1',n:'95-96'},S0={r:'S0',nc:1,t:'S0 paro',n:'11-12',b:1},S1={r:'S1',t:'S1 marcha',n:'13-14',b:1},S2={r:'S2',t:'S2 atrás',n:'13-14',b:1};
  const no=(r,n,t)=>({r,t:t||r,n}),nc=(r,n,t)=>({r,nc:1,t:t||r,n});
  const H2={pre:1,x:[no('F1','97-98','F1')],c:'H2',t:'H2 falla',piloto:'#dc2626'},H1={x:[no('K1','23-24')],c:'H1',t:'H1 marcha',piloto:'#16a34a'};
  if(tipo==='inversion')return {com:[F,S0],rungs:[
    {x:[{p:[[S1],[no('K1','13-14')]]},nc('K2','21-22')],c:'K1',t:'K1 adelante'},
    {x:[{p:[[S2],[no('K2','13-14')]]},nc('K1','21-22')],c:'K2',t:'K2 atrás'},
    {x:[no('K1','43-44')],c:'H1',t:'H1 adelante',piloto:'#16a34a'},{x:[no('K2','43-44')],c:'H3',t:'H3 atrás',piloto:'#2563eb'},H2]};
  if(tipo==='estrella')return {com:[F,S0],rungs:[
    {x:[{p:[[S1],[no('K1','13-14')]]}],c:'K1',t:'K1 línea'},
    {x:[no('K1','23-24')],c:'KT',t:'KT tiempo'},
    {x:[no('K1','23-24'),nc('KT','15-16'),nc('K3','21-22')],c:'K2',t:'K2 estrella'},
    {x:[no('K1','23-24'),no('KT','15-18'),nc('K2','21-22')],c:'K3',t:'K3 triángulo'},H2]};
  if(tipo==='bomba')return {com:[F],rungs:[
    {x:[{p:[[no('SA','3-4','Auto'),no('FLOT','nivel','Flotador')],[no('SM','1-2','Manual'),S0,{p:[[S1],[no('K1','13-14')]]}]]}],c:'K1',t:'K1 bomba'},H1,H2]};
  return {com:[F,S0],rungs:[{x:[{p:[[S1],[no('K1','13-14')]]}],c:'K1',t:'K1'},H1,H2]};}

function mdEstadoIni(){return {q:true,qc:true,acom:true,pb:{},trip:false,k:{},kt:false,flot:false,sel:'A',log:[]};}
const mdActivo=(s,r)=>r==='F1'?s.trip:r==='KT'?s.kt:r==='FLOT'?s.flot:r==='SA'?s.sel==='A':r==='SM'?s.sel==='M':r[0]==='S'?!!s.pb[r]:!!s.k[r];
const mdCierra=(s,c)=>c.nc?!mdActivo(s,c.r):mdActivo(s,c.r);
const mdConduce=(s,serie)=>serie.every(c=>c.p?c.p.some(b=>mdConduce(s,b)):mdCierra(s,c));
/* los relés se evalúan en orden hasta que nada cambie (así funcionan sellos y enclavamientos) */
function mdResolver(tipo,s){const C=mdCircuito(tipo),alim=s.acom&&s.qc;
  for(let i=0;i<8;i++){let cambio=false;const comun=alim&&mdConduce(s,C.com);
    for(const r of C.rungs){const v=(r.pre?alim:comun)&&mdConduce(s,r.x);if(!!s.k[r.c]!==v){s.k[r.c]=v;cambio=true;}}
    if(!cambio)break;}
  if(!s.k.KT)s.kt=false;
  return s;}
/* qué hace el motor con los contactores actuales */
function mdMotor(tipo,s){const p=s.acom&&s.q,k=s.k;
  if(!p)return {gira:0,t:'Motor detenido (sin tensión de fuerza)'};
  if(tipo==='estrella'){if(k.K1&&k.K3)return {gira:1,t:'En marcha en TRIÁNGULO'};if(k.K1&&k.K2)return {gira:1,t:'Arrancando en ESTRELLA'};return {gira:0,t:k.K1?'Motor alimentado sin unir: no gira':'Motor detenido'};}
  if(tipo==='inversion'&&k.K2)return {gira:-1,t:'Girando ATRÁS ⟲'};
  if(k.K1)return {gira:1,t:tipo==='inversion'?'Girando ADELANTE ⟳':'Motor en marcha'};
  return {gira:0,t:'Motor detenido'};}

/* ---------- dibujo ---------- */
const MD_ON='#dc2626',MD_OFF='#94a3b8',MD_CW=108,MD_EH=58;
const mdCol=on=>on?MD_ON:MD_OFF;
const mdL=(x1,y1,x2,y2,on)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${mdCol(on)}" stroke-width="${on?3:2}" fill="none"/>`;
const mdT=(x,y,t,o)=>`<text x="${x}" y="${y}" font-size="${o&&o.s||11}" text-anchor="${o&&o.a||'start'}" fill="${o&&o.c||'#0f172a'}"${o&&o.b?' font-weight="700"':''}>${esc(t)}</text>`;
/* un contacto vertical de alto MD_EH; cerrado = según el estado */
function mdContacto(x,y,c,s,on){const cerrado=mdCierra(s,c),sal=on&&cerrado;
  let o=mdL(x,y,x,y+18,on)+mdL(x,y+40,x,y+MD_EH,sal);
  o+=cerrado?mdL(x,y+18,x,y+40,on):`<path d="M${x} ${y+40}L${x-13} ${y+20}" stroke="#334155" stroke-width="2.4" fill="none"/>`;
  o+=`<circle cx="${x}" cy="${y+18}" r="2.6" fill="#334155"/><circle cx="${x}" cy="${y+40}" r="2.6" fill="#334155"/>`;
  if(c.nc)o+=`<path d="M${x-7} ${y+18}h12" stroke="#334155" stroke-width="2"/>`;
  if(c.b)o+=`<path d="M${x-26} ${y+29}h${cerrado?22:14}M${x-26} ${y+22}v14" stroke="#334155" stroke-width="1.6" fill="none"/>`;
  return o+mdT(x+9,y+27,c.t,{b:1})+mdT(x+9,y+40,c.n,{s:9,c:'#64748b'});}
const mdAncho=serie=>Math.max(1,...serie.map(c=>c.p?c.p.reduce((a,b)=>a+mdAncho(b),0):1));
const mdAlto=serie=>serie.reduce((a,c)=>a+(c.p?Math.max(...c.p.map(mdAlto))+20:MD_EH),0);
/* dibuja una serie desde (x,y); devuelve {svg, y, on} */
function mdSerie(x,y,serie,s,on){let o='';
  for(const c of serie){
    if(!c.p){o+=mdContacto(x,y,c,s,on);y+=MD_EH;on=on&&mdCierra(s,c);continue;}
    const alt=Math.max(...c.p.map(mdAlto)),y0=y+8,y1=y0+alt;let bx=x,alguna=false,ult=x;const xs=[];
    o+=mdL(x,y,x,y0,on);
    for(const b of c.p){const R=mdSerie(bx,y0,b,s,on);o+=R.svg+mdL(bx,R.y,bx,y1,R.on);alguna=alguna||R.on;xs.push({x:bx,on:R.on});ult=bx;bx+=mdAncho(b)*MD_CW;}
    o+=mdL(x,y0,ult,y0,on);for(let i=xs.length-1;i>0;i--)o+=mdL(xs[i-1].x,y1,xs[i].x,y1,xs.slice(i).some(q=>q.on));
    on=alguna;o+=mdL(x,y1,x,y1+12,on);y=y1+12;}
  return {svg:o,y,on};}
function mdBobina(x,y,r,s){const on=!!s.k[r.c];
  if(r.piloto)return `<circle cx="${x}" cy="${y+18}" r="15" fill="${on?r.piloto:'#fff'}" stroke="#334155" stroke-width="2"/><path d="M${x-10} ${y+8}l20 20M${x+10} ${y+8}l-20 20" stroke="${on?'#fff':'#334155'}" stroke-width="1.6"/>`+mdT(x,y+66,r.t,{a:'middle',b:1});
  return `<rect x="${x-20}" y="${y+4}" width="40" height="28" rx="3" fill="${on?'#fee2e2':'#fff'}" stroke="${on?MD_ON:'#334155'}" stroke-width="2.4"/>`+mdT(x,y+22,r.c,{a:'middle',b:1})+mdT(x,y+66,r.t,{a:'middle',b:1});}
function mdSvgMando(m,s){const C=mdCircuito(m.tipo),alim=s.acom&&s.qc,x0=56,yL=40;
  let o=mdT(8,yL-14,'L (control '+m.vc+' V, Qc)',{b:1});
  const com=mdSerie(x0,yL+10,C.com,s,alim),yB=com.y+14;
  o+=mdL(x0,yL,x0,yL+10,alim)+com.svg+mdL(x0,com.y,x0,yB,com.on);
  let x=x0;const cols=[];
  for(const r of C.rungs){cols.push({r,x});x+=mdAncho(r.x)*MD_CW+(r===C.rungs[0]?14:0);}
  const alto=Math.max(...C.rungs.map(r=>mdAlto(r.x))),yC=yB+alto+22,yN=yC+92,W=x+20;
  const normales=cols.filter(c=>!c.r.pre),pre=cols.filter(c=>c.r.pre);
  if(normales.length>1)o+=mdL(x0,yB,normales[normales.length-1].x,yB,com.on);
  o+=mdL(x0,yL,pre.length?pre[pre.length-1].x:x0,yL,alim);
  for(const c of cols){const y=c.r.pre?yL:yB,R=mdSerie(c.x,y+8,c.r.x,s,c.r.pre?alim:com.on),on=!!s.k[c.r.c];
    o+=mdL(c.x,y,c.x,y+8,c.r.pre?alim:com.on)+R.svg+mdL(c.x,R.y,c.x,yC+4,R.on)+mdBobina(c.x,yC,c.r,s)+mdL(c.x,yC+(c.r.piloto?33:32),c.x,yC+44,on)+mdL(c.x,yC+74,c.x,yN,false);}
  o+=mdL(x0,yN,cols[cols.length-1].x,yN,false)+mdT(8,yN+16,'N',{b:1});
  return {w:W,h:yN+28,svg:o};}
/* circuito de fuerza */
function mdSvgFuerza(m,s){const tri=m.f===3,n=tri?3:2,X=tri?[50,90,130]:[60,120],p=s.acom&&s.q,k=s.k,nom=tri?['L1','L2','L3']:['L1',m.v<150?'N':'L2'];
  let o='';X.forEach((x,i)=>{o+=mdT(x,16,nom[i],{a:'middle',b:1})+mdL(x,22,x,40,s.acom);});
  const polos=(xs,y,cerrado,on,rot,der)=>{let q='';xs.forEach(x=>{q+=mdL(x,y,x,y+10,on)+(cerrado?mdL(x,y+10,x,y+34,on):`<path d="M${x} ${y+34}L${x-11} ${y+12}" stroke="#334155" stroke-width="2.4" fill="none"/>`)+mdL(x,y+34,x,y+44,on&&cerrado)+`<circle cx="${x}" cy="${y+10}" r="2.4" fill="#334155"/><circle cx="${x}" cy="${y+34}" r="2.4" fill="#334155"/>`;});
    return q+`<path d="M${xs[0]-6} ${y+22}H${xs[xs.length-1]-6}" stroke="#334155" stroke-dasharray="3 3"/>`+mdT(der!=null?der:xs[xs.length-1]+10,y+26,rot,{b:1});};
  o+=polos(X,40,s.q,s.acom,'Q1');
  const caja=(y,on,xs)=>`<rect x="${xs[0]-16}" y="${y}" width="${xs[xs.length-1]-xs[0]+32}" height="30" fill="#fff" stroke="#334155" stroke-width="2"/>`+xs.map(x=>`<path d="M${x} ${y}v8h9v14h-9v8" stroke="${mdCol(on)}" stroke-width="2" fill="none"/>`).join('')+mdT(xs[xs.length-1]+20,y+20,'F1',{b:1});
  const motor=(cx,cy)=>{const M=mdMotor(m.tipo,s);return `<circle cx="${cx}" cy="${cy}" r="38" fill="${M.gira?'#dcfce7':'#fff'}" stroke="#334155" stroke-width="2.4"/><g class="${M.gira?(M.gira>0?'mdgira':'mdgira rev'):''}" style="transform-origin:${cx}px ${cy}px"><path d="M${cx} ${cy-30}a30 30 0 0 1 26 15" stroke="#16a34a" stroke-width="3" fill="none"/><path d="M${cx} ${cy+30}a30 30 0 0 1-26-15" stroke="#16a34a" stroke-width="3" fill="none"/></g>`+mdT(cx,cy+2,'M',{a:'middle',b:1,s:18})+mdT(cx,cy+18,tri?'3~':'1~',{a:'middle'});};
  if(m.tipo==='inversion'){const X2=[200,240,280],on=p,y=96;
    [0,1,2].forEach(i=>{const yb=88+i*3;o+=mdL(X[i],84,X[i],y,on)+mdL(X[i],yb,X2[i],yb,on)+mdL(X2[i],yb,X2[i],y,on);});
    o+=polos(X,y,!!k.K1,on,'K1')+polos(X2,y,!!k.K2,on,'K2');
    [0,1,2].forEach(i=>{const j=2-i,ym=150+i*9,v=p&&(!!k.K1||!!k.K2);o+=mdL(X[i],140,X[i],190,v)+mdL(X2[i],140,X2[i],ym,p&&!!k.K2)+mdL(X2[i],ym,X[j],ym,p&&!!k.K2);});
    const v=p&&(!!k.K1||!!k.K2);o+=caja(190,v,X);X.forEach(x=>o+=mdL(x,220,x,248,v));o+=mdL(50,248,130,248,v)+motor(90,286)+mdT(200,178,'K2 cruza L1 y L3',{s:10,c:'#475569'});
    return {w:340,h:340,svg:o};}
  const v=p&&!!k.K1;
  X.forEach(x=>{o+=mdL(x,84,x,96,p);});o+=polos(X,96,!!k.K1,p,'K1');X.forEach(x=>{o+=mdL(x,140,x,160,v);});o+=caja(160,v,X);
  if(m.tipo==='estrella'){
    X.forEach((x,i)=>{o+=mdL(x,190,x,224,v)+mdT(x-4,220,['U1','V1','W1'][i],{a:'end',s:10});});
    o+=`<rect x="30" y="224" width="120" height="52" rx="8" fill="${mdMotor(m.tipo,s).gira?'#dcfce7':'#fff'}" stroke="#334155" stroke-width="2.4"/>`+mdT(90,255,'M 3~ (6 puntas)',{a:'middle',b:1});
    const XD=[200,240,280],XY=[50,90,130],u=v&&(!!k.K3||!!k.K2);
    XY.forEach((x,i)=>{o+=mdL(x,276,x,330,u)+mdT(x-4,290,['U2','V2','W2'][i],{a:'end',s:10});});
    XD.forEach((x,i)=>{const yt=146+i*5;o+=mdL(X[i],yt,x,yt,v)+mdL(x,yt,x,330,v);});
    o+=polos(XD,330,!!k.K3,v,'K3 Δ')+polos(XY,330,!!k.K2,u,'K2 Y');
    XD.forEach((x,i)=>{const j=[2,0,1][i],yy=384+i*8;o+=mdL(x,374,x,yy,v&&!!k.K3)+mdL(x,yy,XY[j],yy,v&&!!k.K3)+mdL(XY[j],yy,XY[j],322-i*6,v&&!!k.K3);});
    o+=mdL(50,374,50,412,v&&!!k.K2)+mdL(90,374,90,412,v&&!!k.K2)+mdL(130,374,130,412,v&&!!k.K2)+mdL(50,412,130,412,v&&!!k.K2)+mdT(90,426,'punto estrella',{a:'middle',s:10});
    return {w:330,h:436,svg:o};}
  const cx=tri?90:90;X.forEach(x=>{o+=mdL(x,190,x,226,v);});o+=mdL(X[0],226,X[n-1],226,v)+motor(cx,264);
  if(!tri)o+=mdT(140,262,'+ condensador',{s:10,c:'#475569'})+mdT(140,276,'del motor',{s:10,c:'#475569'});
  return {w:230,h:310,svg:o};}

/* ---------- vista y simulador ---------- */
const mdSelM=()=>mdDemo||(S.mando||[]).find(x=>x.id===mdSel)||(S.mando||[])[0];
function mdLog(t,k){mdS.log.unshift({t,k:k||'ok'});mdS.log.length=Math.min(mdS.log.length,6);}
function mdReinicia(){mdTimers.forEach(clearTimeout);mdTimers=[];mdS=mdEstadoIni();}
/* aplica un cambio, resuelve el circuito y explica lo que pasó */
function mdCambia(fn,txt){const m=mdSelM();if(!m)return;const antes={...mdS.k},g=mdMotor(m.tipo,mdS).t;
  if(fn)fn(mdS);mdResolver(m.tipo,mdS);if(txt)mdLog(txt);
  const dif=Object.keys(mdS.k).filter(k=>/^K[0-9]$/.test(k)&&!!mdS.k[k]!==!!antes[k]).map(k=>k+(mdS.k[k]?' entra':' cae'));
  const M=mdMotor(m.tipo,mdS).t;if(dif.length||M!==g)mdLog((dif.length?dif.join(', ')+' → ':'')+M,'inf');
  if(mdS.k.KT&&!antes.KT){const s=mdS;mdTimers.push(setTimeout(()=>{if(mdS===s&&s.k.KT)mdCambia(q=>{q.kt=true;},'El temporizador KT cumplió el tiempo.');},MD_RET));}
  mdPintaSim();}
function mdPulsa(r,v){if(!mdS||!!mdS.pb[r]===v)return;mdCambia(s=>{s.pb[r]=v;},v?'Oprimes '+r+'.':'');}
function mdSobrecarga(){const m=mdSelM();if(mdS.trip)return;if(!mdMotor(m.tipo,mdS).gira){mdLog('El motor está detenido: no hay sobrecarga que medir. Arráncalo primero.','bad');mdPintaSim();return;}
  mdLog('Sobrecarga: la corriente sube por encima del ajuste del térmico…','bad');mdPintaSim();const s=mdS;
  mdTimers.push(setTimeout(()=>{if(mdS===s&&mdMotor(m.tipo,s).gira)mdCambia(q=>{q.trip=true;},'El térmico F1 disparó: abre 95-96 (mando) y cierra 97-98 (piloto de falla).');},1500));}
function mdPintaSim(){const m=mdSelM();if(!m||!$('#mdMando'))return;const s=mdS;
  const put=(id,g,lab)=>{$(id).innerHTML=`<svg viewBox="0 0 ${g.w} ${g.h}" style="width:100%;max-width:${g.w*1.25}px;min-width:${g.w*.85}px;height:auto" font-family="Inter, system-ui, sans-serif" role="img" aria-label="${lab}">${g.svg}</svg>`;};
  put('#mdFuerza',mdSvgFuerza(m,s),'Circuito de fuerza');put('#mdMando',mdSvgMando(m,s),'Circuito de mando');
  $('#mdEst').textContent=mdMotor(m.tipo,s).t+(s.trip?' · térmico disparado':'');
  $('#mdLogL').innerHTML=s.log.map(l=>`<div class="tbal ${l.k==='bad'?'bad':l.k==='inf'?'info':'ok'}"><span>${esc(l.t)}</span></div>`).join('')||'<p class="hint" style="color:#475569">Oprime S1 para arrancar.</p>';
  const P=(id,on,t)=>{const b=$(id);if(!b)return;b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('pri',on);if(t)b.textContent=t;};
  P('#mdQ',s.q,'Q1 fuerza: '+(s.q?'ON':'OFF'));P('#mdQc',s.qc,'Qc mando: '+(s.qc?'ON':'OFF'));P('#mdFl',s.flot,s.flot?'Flotador: pide agua':'Flotador: tanque lleno');
  document.querySelectorAll('[data-sel]').forEach(b=>P('[data-sel="'+b.dataset.sel+'"]',s.sel===b.dataset.sel));}

function mdEnTablero(m){const c=mdCalc(S,m);
  if(m.f===3&&S.sup.legs<3){toast('Este tablero no es trifásico. Cambia el sistema en «Datos y cálculo» o usa un motor monofásico.');return;}
  if(!c.br||!c.mm){toast('El motor es muy grande para los calibres de la app; dimensiónalo aparte.');return;}
  if(m.dev&&tbDev(S,m.dev)){toast('Ese motor ya tiene su breaker en el tablero.');return;}
  const p=m.f===3?3:m.v>150&&S.sup.legs>1?2:1,pf=m.f===3?0.8:0.7;
  const d=tbNewDev(S,'mcb',{n:m.name,p,in:c.br,c:'D',mm:c.mm,len:m.len,loads:[],ll:p===2});
  if(p===2)d.v=tbVll(S.sup.v,S.sup);
  d.loads=[{id:uid(),n:`Motor ${String(m.hp).replace('.',',')} HP`,w:Math.round(c.I*m.v*(m.f===3?Math.sqrt(3):1)*pf),q:1,pf,on:true}];
  S.devs.push(d);tbPlace(S,d);m.dev=d.id;commit();toast('Breaker '+c.br+' A curva D agregado al tablero.');}

function mdRender(){if(S.kind!=='tablero')return;const L=S.mando||(S.mando=[]),m=mdSelM(),box=$('#mdBody');
  if(m&&mdSel!==m.id){mdSel=m.id;mdReinicia();}
  if(!mdS)mdReinicia();
  const foco=box.contains(document.activeElement)&&document.activeElement.dataset.k;
  const nuevo=`<div class="card" style="padding:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b>Agregar arrancador:</b>${Object.entries(MD_TIPOS).map(([k,t])=>`<button type="button" class="btn" data-nuevo="${k}">+ ${t}</button>`).join('')}</div>`;
  if(!m){box.innerHTML=nuevo+'<p class="hint" style="color:#475569">Elige un tipo de arranque: verás los diagramas de fuerza y mando, el simulador y los equipos calculados.</p>';return;}
  const c=mdCalc(S,m),f=v=>fx(v,1),solo=m.tipo==='directo'||m.tipo==='bomba';
  const sel=(id,l,opts,v)=>`<label style="display:flex;flex-direction:column;gap:2px;font-size:13px">${l}<select data-k="${id}">${opts.map(([a,b])=>`<option value="${a}"${a==v?' selected':''}>${b}</option>`).join('')}</select></label>`;
  const inp=(id,l,v,t)=>`<label style="display:flex;flex-direction:column;gap:2px;font-size:13px">${l}<input data-k="${id}" type="${t||'number'}" step="any" min="0" value="${esc(String(v))}" style="width:${t?150:100}px"></label>`;
  const mom=(r,t,col)=>`<button type="button" class="btn mdpb" data-pb="${r}" style="border-color:${col};border-width:3px;touch-action:none;user-select:none">${t}</button>`;
  box.innerHTML=nuevo+
  `<div class="card" style="padding:10px;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end">${sel('sel','Arrancador',L.map(x=>[x.id,esc(x.name)+' · '+MD_TIPOS[x.tipo].split(' (')[0]]),m.id)}${inp('name','Nombre',m.name,'text')}${sel('hp','Potencia (HP)',MD_HP.map(h=>[h,String(h).replace('.',',')]),m.hp)}${solo?sel('f','Motor',[[3,'Trifásico'],[1,'Monofásico']],m.f):''}${inp('v','Tensión (V)',m.v)}${inp('ipl','Corriente de placa (A)',m.ipl||'')}${sel('vc','Bobinas (V)',[24,120,220,240].map(v=>[v,v]),m.vc)}${inp('len','Largo cable (m)',m.len)}<button type="button" class="btn" id="mdDel">Eliminar</button></div>
  <div class="card invc"><div class="ctitle">EQUIPOS CALCULADOS</div><div style="padding:6px 10px 10px;line-height:1.7">Corriente del motor: <b>${f(c.I)} A</b> ${m.ipl?'(de la placa)':'(estimada: escribe la de la placa)'}<br>Contactores AC-3: ${c.K.map(([n,a])=>`${n} <b>${a?a+' A':'> 95 A'}</b>`).join(' · ')}<br>Relé térmico: <b>${c.rango?c.rango.map(x=>String(x).replace('.',',')).join('–')+' A':'según catálogo'}</b>, ajustado en <b>${f(c.set)} A</b>${m.tipo==='estrella'?' (va antes del motor, en la rama que sigue a K1: 0,58 × In)':''}${m.tipo==='estrella'?`<br><b>Ojo:</b> solo sirve si el motor trae 6 puntas y en triángulo trabaja a ${m.v} V (placa ${m.v}/${Math.round(m.v*Math.sqrt(3)/10)*10} V).`:''}<br>Breaker de fuerza Q1: <b>${c.br?c.br+' A curva D':'—'}</b> · Cable: <b>${c.mm?tbLab(c.mm,S.sup.norma):'—'}</b><br><button type="button" class="btn pri" id="mdAdd"${m.dev&&tbDev(S,m.dev)?' disabled':''}>${m.dev&&tbDev(S,m.dev)?'Ya está en el tablero ✓':'Poner su breaker en el tablero'}</button><p class="hint" style="margin:6px 0 0;color:#475569">Los contactores, térmico, pulsadores y pilotos ya salen en la lista de materiales y el presupuesto. Prediseño: verifica con la placa, el catálogo y un profesional.</p></div></div>
  <div class="card"><div class="ctitle">SIMULADOR</div><div style="padding:8px 10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center">
  ${m.tipo==='bomba'?`<span>Selector:</span>${[['M','Manual'],['0','0'],['A','Auto']].map(([v,t])=>`<button type="button" class="btn" data-sel="${v}">${t}</button>`).join('')}<button type="button" class="btn" id="mdFl"></button>`:''}
  ${mom('S1',m.tipo==='inversion'?'S1 adelante':'S1 marcha','#16a34a')}${m.tipo==='inversion'?mom('S2','S2 atrás','#2563eb'):''}${mom('S0','S0 paro','#dc2626')}
  <button type="button" class="btn" id="mdQ"></button><button type="button" class="btn" id="mdQc"></button><button type="button" class="btn org" id="mdOv">Simular sobrecarga</button><button type="button" class="btn" id="mdRe">Rearmar térmico</button><button type="button" class="btn" id="mdRs">Reiniciar</button></div>
  <div style="padding:0 10px 8px;font-weight:700" id="mdEst" role="status"></div>
  <div class="mdgrid"><div><div class="hint" style="color:#475569">Fuerza</div><div id="mdFuerza" class="mdsvg"></div></div><div><div class="hint" style="color:#475569">Mando (rojo = con tensión)</div><div id="mdMando" class="mdsvg"></div></div></div>
  <div id="mdLogL" style="padding:6px 10px 10px"></div></div>`;
  if(mdDemo){box.querySelectorAll(':scope>.card').forEach((c,i,a)=>{if(i<a.length-1)c.remove();});
    box.insertAdjacentHTML('afterbegin',`<div class="card" style="padding:10px;display:flex;gap:10px;flex-wrap:wrap;align-items:center"><b>Práctica: ${MD_TIPOS[m.tipo]}</b>${curId==='curso'?'':'<span class="hint" style="color:#475569">No se guarda ni entra al presupuesto.</span>'}<button type="button" class="btn" id="mdVolver">← Volver a la lección</button><button type="button" class="btn" id="mdSalir">Salir de la práctica</button></div>`);}
  if(foco){const el=box.querySelector(`[data-k="${foco}"]`);if(el)el.focus();}
  mdPintaSim();}

/* eventos (una sola vez; el contenido se vuelve a dibujar) */
(()=>{const box=$('#mdBody');
  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const m=mdSelM();
    if(b.id==='mdVolver'){location.hash='#p-'+curId+'-a';return;}
    if(b.id==='mdSalir'){mdDemo=null;mdSel=null;mdReinicia();mdRender();return;}
    if(b.dataset.nuevo){const n=mdNuevo(S,b.dataset.nuevo);S.mando.push(n);mdSel=n.id;mdReinicia();commit();return;}
    if(b.dataset.sel)return mdCambia(s=>{s.sel=b.dataset.sel;},'Selector en '+({M:'Manual','0':'0',A:'Auto'})[b.dataset.sel]+'.');
    if(b.id==='mdDel'){S.mando=S.mando.filter(x=>x!==m);mdSel=null;commit();toast('Arrancador eliminado (puedes deshacer). El breaker, si lo pusiste, sigue en el tablero.');}
    else if(b.id==='mdAdd')mdEnTablero(m);
    else if(b.id==='mdFl')mdCambia(s=>{s.flot=!s.flot;},mdS.flot?'El tanque se llenó.':'El nivel bajó: el flotador cierra.');
    else if(b.id==='mdQ')mdCambia(s=>{s.q=!s.q;},'Cambias Q1 (fuerza).');
    else if(b.id==='mdQc')mdCambia(s=>{s.qc=!s.qc;},'Cambias Qc (mando).');
    else if(b.id==='mdOv')mdSobrecarga();
    else if(b.id==='mdRe'){if(mdS.trip)mdCambia(s=>{s.trip=false;},'Rearmaste el térmico.');}
    else if(b.id==='mdRs'){mdReinicia();mdResolver(m.tipo,mdS);mdPintaSim();}
    else if(b.dataset.pb&&e.detail===0){mdPulsa(b.dataset.pb,true);setTimeout(()=>mdPulsa(b.dataset.pb,false),350);}});
  /* los pulsadores son momentáneos: actúan mientras se mantienen oprimidos */
  box.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-pb]');if(!b)return;e.preventDefault();const r=b.dataset.pb;mdPulsa(r,true);
    const fin=()=>{mdPulsa(r,false);removeEventListener('pointerup',fin);removeEventListener('pointercancel',fin);};addEventListener('pointerup',fin);addEventListener('pointercancel',fin);});
  box.addEventListener('contextmenu',e=>{if(e.target.closest('[data-pb]'))e.preventDefault();});
  box.addEventListener('change',e=>{const k=e.target.dataset.k;if(!k)return;const v=e.target.value;
    if(k==='sel'){mdSel=v;mdReinicia();mdRender();return;}
    const m=mdSelM();m[k]=k==='name'?v:num(v,0);if(k==='f')m.v=m.f===3&&S.sup.legs<3?220:mdVdef(S,m.f);
    S.mando=mdNorm(S.mando);mdReinicia();setTimeout(commit,0);});
})();
