/* ---------- tablero eléctrico: catálogo y cálculo (sin tocar la pantalla) ---------- */
/* Criterios (IEC 60364 o Colombia NTC 2050 / RETIE, según S.sup.norma): Ib ≤ In ≤ Iz y caída de tensión ≤ 3 % en circuitos terminales.
   Cobre con aislamiento PVC, 2 conductores cargados, 30 °C. Es una ayuda de prediseño: no reemplaza el cálculo de un ingeniero ni la norma local (RETIE / NTC 2050). */
const TB_IN=[6,10,16,20,25,32,40,50,63,80,100];
const TB_MM=[1.5,2.5,4,6,10,16,25,35];
/* Colombia (NTC 2050 / RETIE): calibres AWG de cobre THHN/THWN, columna de 60 °C (Tabla 310.15(B)(16)); [área mm², nombre, A] */
const TB_AWG=[[2.08,'#14',15],[3.31,'#12',20],[5.26,'#10',30],[8.37,'#8',40],[13.3,'#6',55],[21.2,'#4',70],[33.6,'#2',95],[53.5,'#1/0',125]];
const TB_AWG75=[20,25,35,50,65,85,115,150];   /* columna de 75 °C (terminales y breakers para 75 °C) */
let TB_T75=false;                          /* lo fija tbCalc según el proyecto */
const TB_INCO=[10,15,16,20,25,30,32,40,50,60,63,70,80,90,100,125];       /* breakers comunes en Colombia */
const TB_NEC=[15,20,25,30,35,40,45,50,60,70,80,90,100,110,125];          /* tamaños normalizados NTC 2050 240.6(A) */
const tbCo=n=>n==='co';
const tbAreas=n=>tbCo(n)?TB_AWG.map(a=>a[0]):TB_MM;
const tbLab=(mm,n)=>{if(tbCo(n)){const a=TB_AWG.find(x=>Math.abs(x[0]-mm)<.01);return a?a[1]+' AWG':mm+' mm²';}return String(mm).replace('.',',')+' mm²';};
/* los breakers enchufables vienen en otros tamaños que los de riel */
const TB_INEN=[15,20,30,40,50,60,70,90,100,125];
const tbEnchHoy=()=>typeof S!=='undefined'&&!!S&&S.kind==='tablero'&&!!S.sup&&S.sup.tipo==='ench';
const tbInList=n=>tbEnchHoy()?TB_INEN:tbCo(n)?TB_INCO:TB_IN;
const tbBr=(st,d)=>(st&&st.sup?st.sup.tipo==='ench':tbEnchHoy())?d.in+' A':d.c+d.in;
const TB_LAV=/lavad|plancha|ropas/i;
const tbEsLavado=d=>TB_LAV.test(d.name)||(d.loads||[]).some(l=>/lavadora|plancha/i.test(l.n));
/* pasa un aparato a un tamaño que exista en enchufable, sin dejar el cable por debajo del breaker */
function tbAjustaEnch(st,d){if(d.k!=='mcb'&&d.k!=='main')return;d.in=TB_INEN.find(x=>x>=d.in)||125;
  if(d.k!=='mcb')return;const L=tbAreas(st.sup.norma);let i=Math.max(0,L.findIndex(a=>a>=d.mm-.001));while(i<L.length-1&&tbIz(L[i],d.m,st.sup.temp,d.g,st.sup.norma)<d.in)i++;d.mm=L[i];}
/* tierra de equipos: IEC por sección de fase; NTC 2050 Tabla 250.122 por breaker */
const tbTierra=(d,n)=>{if(tbCo(n)){const i=d.in;return (i<=15?'#14':i<=20?'#12':i<=60?'#10':i<=100?'#8':'#6')+' AWG';}const mm=d.mm;return String(mm<=16?mm:mm<=35?16:mm/2).replace('.',',')+' mm²';};
/* protección máxima que permite el calibre en Colombia: #14→15, #12→20, #10→30 (240.4(D)); el resto, hasta el siguiente tamaño normalizado */
const tbLimCo=(mm,iz)=>mm<=5.27?(mm<2.5?15:mm<4?20:30):(TB_NEC.find(x=>x>=iz)||iz);
const TB_AMP={B1:[15.5,21,28,36,50,68,89,110],C:[17.5,24,32,41,57,76,96,119]};
const TB_RHO=0.0225;           /* ohm·mm²/m, cobre a ~70 °C */
const TB_DV=3;                 /* % máximo de caída de tensión por circuito */
const TB_METODOS={B1:'Embutido en tubo (pared)',C:'Superficial / canaleta'};
const TB_KT=[[10,1.22],[15,1.17],[20,1.12],[25,1.06],[30,1],[35,.94],[40,.87],[45,.79],[50,.71],[55,.61],[60,.5]];
const TB_KG=[1,1,.8,.7,.65,.6,.57,.54,.52,.5,.48,.46,.45];
const TB_CURVAS={B:3,C:5,D:10};  /* disparo magnético mínimo (× In) */
const TB_CARGAS=[
  {n:'Bombillo LED 9 W',w:9,pf:.9},{n:'Ventilador de techo',w:75,pf:.9},{n:'Televisor',w:120,pf:.95},{n:'Computador',w:300,pf:.95},
  {n:'Nevera',w:250,pf:.8,ar:6},{n:'Microondas',w:1200,pf:1},{n:'Licuadora',w:500,pf:.85,ar:4},{n:'Lavadora',w:1000,pf:.9,ar:5},{n:'Plancha',w:1200,pf:1},
  {n:'Hervidor eléctrico',w:1800,pf:1},{n:'Secador de pelo',w:1800,pf:1},{n:'Horno eléctrico',w:3500,pf:1},{n:'Estufa de inducción',w:3500,pf:1},
  {n:'Ducha eléctrica',w:5500,pf:1,ll:true},{n:'Calentador de agua',w:3000,pf:1,ll:true},{n:'Aire acondicionado 12000 BTU',w:1500,pf:.85,ar:6},
  {n:'Bomba de agua',w:750,pf:.8,ar:6},{n:'Cargador de carro eléctrico',w:3300,pf:1,ll:true},{n:'Motor trifásico 3 HP',w:2240,pf:.85,ar:6,tri:true},{n:'Toma de uso general (180 VA)',w:180,pf:1}];
/* circuitos tipo para agregar rápido */
const TB_TIPOS=[
  {id:'luz',n:'Iluminación',p:1,in:10,c:'C',mm:1.5,len:15,loads:[['Bombillo LED 9 W',8]]},
  {id:'tom',n:'Tomacorrientes generales',p:1,in:16,c:'C',mm:2.5,len:18,loads:[['Toma de uso general (180 VA)',8]]},
  {id:'coc',n:'Cocina (tomas)',p:1,in:20,c:'C',mm:4,len:12,loads:[['Microondas',1],['Licuadora',1]]},
  {id:'nev',n:'Nevera (toma dedicada)',p:1,in:10,c:'C',mm:2.5,len:10,loads:[['Nevera',1]]},
  {id:'lav',n:'Lavadora',p:1,in:20,c:'C',mm:4,len:10,loads:[['Lavadora',1]]},
  {id:'hor',n:'Horno eléctrico',p:2,in:25,c:'C',mm:4,len:10,ll:1,loads:[['Horno eléctrico',1]]},
  {id:'duc',hum:1,n:'Ducha eléctrica',p:2,in:32,c:'C',mm:6,len:8,ll:1,loads:[['Ducha eléctrica',1]]},
  {id:'aac',n:'Aire acondicionado',p:1,in:16,c:'C',mm:2.5,len:12,loads:[['Aire acondicionado 12000 BTU',1]]},
  {id:'hum',hum:1,n:'Baño y zona húmeda',p:1,in:20,c:'C',mm:2.5,len:12,loads:[['Toma de uso general (180 VA)',4]]},
  {id:'veh',n:'Cargador de carro eléctrico',p:2,in:32,c:'C',mm:6,len:15,ll:1,loads:[['Cargador de carro eléctrico',1]]},
  {id:'bom',n:'Bomba de agua',p:1,in:16,c:'C',mm:2.5,len:15,loads:[['Bomba de agua',1]]},
  {id:'mot',n:'Motor trifásico',p:3,in:16,c:'D',mm:2.5,len:15,loads:[['Motor trifásico 3 HP',1]]},
  {id:'vac',n:'Circuito vacío',p:1,in:16,c:'C',mm:2.5,len:10,loads:[]}];
const tbCarga=n=>TB_CARGAS.find(c=>c.n===n);
/* tensión entre fases: la del sistema elegido, o el doble de la de fase si es de 120/127 V */
const tbVll=(v,sup)=>sup&&sup.vll>0?sup.vll:(v<=130?v*2:v);
/* sistemas de distribución: [fase–neutro, entre fases, nombre] */
const TB_SIS={co240:[120,240,'120/240 V monofásico trifilar (residencial en Colombia)',2],co208:[120,208,'120/208 V, 2 fases de una red trifásica',2],co220:[127,220,'127/220 V, 2 fases de una red trifásica',2],tri208:[120,208,'120/208 V trifásico 4 hilos (edificios)',3],tri220:[127,220,'127/220 V trifásico 4 hilos',3],otro:[0,0,'Otro (elijo la tensión, una fase y neutro)',1]};
/* al cambiar el sistema, los circuitos de 2 polos pasan a la tensión entre fases nueva */
function tbSyncV(st){const ll=tbVll(st.sup.v,st.sup);st.devs.forEach(d=>{if(d.k==='mcb'&&d.v)d.v=d.p===2?ll:0;if(d.p===3)d.v=0;});}
const tbAcomTxt=sup=>`${sup.v>0&&sup.v<=130?sup.v+'/'+tbVll(sup.v,sup):sup.v} V · 60 Hz · ${sup.legs>=3?'3F + N + T':sup.legs===2||sup.v<=130?'2F + N + T':'1F + N + T'}`;
const r1=x=>String(Math.round(x*10)/10).replace('.',',');
const fx=(x,n)=>Number(x).toFixed(n).replace('.',',');
function tbKT(t){if(t<=TB_KT[0][0])return TB_KT[0][1];for(let i=1;i<TB_KT.length;i++)if(t<=TB_KT[i][0]){const [a,b]=[TB_KT[i-1],TB_KT[i]];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]);}return TB_KT[TB_KT.length-1][1];}
const tbKG=n=>TB_KG[Math.max(1,Math.min(TB_KG.length-1,Math.round(n||1)))];
/* corriente que soporta el cable (A) con factores de temperatura y agrupamiento */
function tbKTco(t){if(TB_T75)return t<=25?1.05:t<=30?1:t<=35?.94:t<=40?.88:t<=45?.82:t<=50?.75:t<=55?.67:.58;return t<=25?1.08:t<=30?1:t<=35?.91:t<=40?.82:t<=45?.71:t<=50?.58:t<=55?.41:.29;}
const tbKGco=g=>{const n=2*Math.max(1,Math.round(g||1));return n<=3?1:n<=6?.8:n<=9?.7:n<=20?.5:n<=30?.45:n<=40?.4:.35;};
function tbIz(mm,m,temp,g,nor){if(tbCo(nor)){const a=TB_AWG.find(x=>Math.abs(x[0]-mm)<.01);return a?(TB_T75?TB_AWG75[TB_AWG.indexOf(a)]:a[2])*tbKTco(temp)*tbKGco(g):0;}const i=TB_MM.indexOf(mm);if(i<0)return 0;return TB_AMP[m==='C'?'C':'B1'][i]*tbKT(temp)*tbKG(g);}
/* tiempo aproximado de disparo de un termomagnético según cuántas veces In pasa (curva B/C/D) */
function tbTrip(ratio,curva){
  const mg=TB_CURVAS[curva]||5;
  if(ratio<=1.13)return {s:Infinity,txt:'no dispara'};
  if(ratio<1.45)return {s:3600,txt:'dispara en más de 1 hora'};
  if(ratio<2.55){const s=3600*Math.pow(60/3600,(ratio-1.45)/1.1);return {s,txt:'dispara en unos '+fmtT(s)};}
  if(ratio<mg){const s=60*Math.pow(.1/60,(ratio-2.55)/(mg-2.55));return {s,txt:'dispara en unos '+fmtT(s)};}
  return {s:.05,txt:'dispara al instante (magnético)'};}
function fmtT(s){if(s>=5400)return Math.round(s/3600)+' h';if(s>=90)return Math.round(s/60)+' min';if(s>=1)return Math.round(s)+' s';return '<1 s';}
/* poles de un dispositivo y módulos que ocupa */
const tbMods=d=>d.k==='mcb'?(d.p===3?3:d.p===2?2:1):d.k==='rcd'&&d.tri?4:2;
/* corriente (A) de un circuito: suma de cargas encendidas / tensión (con factor de potencia).
   ld = {idCarga:true|false} fuerza una carga prendida o apagada (simulador); all = cuenta todo lo instalado */
function tbCorriente(loads,V,ld,all){let P=0,S=0;
  for(const l of loads){const on=all?true:(ld&&l.id in ld?ld[l.id]:l.on!==false);if(!on)continue;const p=l.w*l.q;P+=p;S+=p/(l.pf||1);}
  return {P,I:V>0?S/V:0};}
function tbDV(c,I,V){const mm=c.mm||1.5,dv=2*(c.len||0)*I*TB_RHO/mm;return {v:dv,p:V>0?dv/V*100:0};}
/* cable mínimo para un circuito (sección que cumple Iz ≥ In, Iz ≥ I y caída ≤ 3 %) */
function tbCableMin(c,I,In,V,temp,nor){for(const mm of tbAreas(nor)){const k={...c,mm},iz=tbIz(mm,c.m,temp,c.g,nor);
  if(tbDV(k,I,V).p>TB_DV)continue;if(tbCo(nor)?(iz>=I&&tbLimCo(mm,iz)>=In):iz>=Math.max(In,I))return mm;}return null;}
const tbInMin=(I,nor)=>tbInList(nor).find(x=>x>=I&&x<=(tbCo(nor)?125:63))||null;
/* al cambiar de norma: acerca cada cable y breaker a un valor válido de la nueva lista */
function tbConvNorma(st){const L=tbAreas(st.sup.norma),co=tbCo(st.sup.norma);st.devs.forEach(d=>{if(d.k!=='mcb')return;d.mm=L.find(a=>a>=d.mm-.001)||L[L.length-1];
  if(!tbInList(st.sup.norma).includes(d.in))d.in=co?(TB_INCO.find(x=>x>=d.in)||125):(TB_IN.find(x=>x>=d.in)||100);});}

/* cálculo de diseño: todo lo instalado (sin simulación). Devuelve circuitos, diferenciales, general y alertas */
function tbCalc(S,ex){
  ex=ex||{};if(tbEnch(S))tbEnchSlots(S);TB_T75=!!S.sup.t75&&S.sup.norma==='co';const V=S.sup.v,temp=S.sup.temp,kd=S.sup.kd;
  const all=tbOrden(S),main=all.find(d=>d.k==='main')||null,rcds=all.filter(d=>d.k==='rcd'),mcbs=all.filter(d=>d.k==='mcb');
  const num=new Map();mcbs.forEach((d,i)=>num.set(d.id,i+1));
  const cir=mcbs.map(d=>{
    const t3=d.p===3&&(S.sup.legs||1)>2,v=t3?tbVll(V,S.sup):(d.v||V),vE=t3?v*Math.sqrt(3):v,ls=d.loads.concat((ex.extra&&ex.extra[d.id])||[]),{P,I}=tbCorriente(ls,vE,ex.ld,ex.all===undefined?!ex.ld:ex.all),Pi=tbCorriente(ls,vE,null,true).P;
    const co=tbCo(S.sup.norma),mt=ls.filter(l=>(tbCarga(l.n)||{}).ar).map(l=>({Im:l.w*l.q/(l.pf||1)/vE,ar:tbCarga(l.n).ar})).sort((a,b)=>b.Im-a.Im)[0],Im=mt&&I>0?mt.Im:0,ist=Im?I+(mt.ar-1)*Im:0,Ie=co?(d.cont?I*1.25:I+.25*Im):I,cab=tbLab(d.mm,S.sup.norma),Iz=tbIz(d.mm,d.m,temp,d.g,S.sup.norma),dv=t3?(x=>({v:x.v*1.5,p:x.p*1.5}))(tbDV(d,I,vE)):tbDV(d,I,v),rc=tbEnch(S)?tbPropia(d):d.up&&rcds.find(r=>r.id===d.up)||(d.gfo?tbVrc(d,true):null),msgs=[];
    const ratio=d.in?I/d.in:0,uso=Iz?I/Iz:0;
    if(!ls.length)msgs.push(/vac[ií]o|reserva/i.test(d.name)?{k:'info',t:'Circuito de reserva sin cargas.'}:{k:'warn',t:'Indica la potencia de la carga para calcular corriente y caída de tensión: agrega una carga abajo.'});
    const lim=co?tbLimCo(d.mm,Iz):Iz,cm=tbCableMin({...d},Math.max(Ie,0),d.in,v,temp,S.sup.norma),cmt=cm?tbLab(cm,S.sup.norma):'uno más grueso';
    if(Iz&&d.in>lim)msgs.push({k:'bad',t:co?`El cable ${cab} admite solo ${r1(Iz)} A (ya corregido por temperatura y agrupamiento) y permite un breaker de ${lim} A como máximo (NTC 2050 240.4); el interruptor es de ${d.in} A. Aumenta la sección (${cmt}) o usa un breaker de ${tbInMax(lim,S.sup.norma)} A o menos.`:`El cable de ${cab} admite solo ${r1(Iz)} A (ya corregido por temperatura y agrupamiento), menos que el interruptor de ${d.in} A: si hay sobrecarga se calienta antes de que el breaker dispare. Aumenta la sección (${cmt}) o usa un breaker de ${tbInMax(Iz)} A o menos.`,fx:cm&&cm>d.mm?{op:'mm',id:d.id,v:cm,lab:'Cable '+cmt}:null});
    if(Iz&&Ie>Iz)msgs.push({k:'bad',t:`La carga${Ie>I?' continua (×125 %)':''} (${r1(Ie)} A) pasa de lo que soporta el cable (${r1(Iz)} A): se sobrecalienta.`,fx:cm&&cm>d.mm?{op:'mm',id:d.id,v:cm,lab:'Cable '+cmt}:null});
    if(co&&d.cont&&d.in<Ie&&d.in>=I)msgs.push({k:'warn',t:`Carga continua (3 h o más): el breaker debe ser de al menos ${r1(Ie)} A (125 % de ${r1(I)} A).`,fx:(x=>x?{op:'in',id:d.id,v:x,lab:'Breaker de '+x+' A'}:null)(tbInMin(Ie,S.sup.norma))});
    const ducha=tbEsDucha(d),blinda=ducha&&d.blind;
    if(d.hum&&!blinda){if(!rc||rc.ma>30)msgs.push({k:'bad',t:tbEnch(S)?'Zona húmeda o exterior: necesita protección contra falla a tierra, con toma GFCI o breaker GFCI (RETIE 3.28.1 g y h).':'Zona húmeda o exterior: necesita protección de 30 mA, con diferencial en el tablero o toma GFCI (RETIE 3.28.1 g y h).',fx:{op:'rcd',id:d.id,lab:tbEnch(S)?'Ponerle protección GFCI':'Pasarlo a un diferencial de 30 mA'}});}
    else if(co&&!ducha&&/ba[ñn]o|cocina|lavader|exterior|garaj|terraza|patio/i.test(d.name)&&!(rc&&rc.ma<=30))msgs.push({k:'info',t:'Parece zona húmeda: la NTC 2050 (210.8) pide protección GFCI/diferencial en estas tomas. Márcalo como "Zona húmeda / exterior" para que se verifique.'});
    if(I>d.in*1.13)msgs.push({k:'bad',t:`La carga (${r1(I)} A) es mayor que el breaker de ${d.in} A: va a disparar (${tbTrip(ratio,d.c).txt}).`,fx:(x=>x?{op:'in',id:d.id,v:x,lab:'Breaker de '+x+' A'}:null)(tbInMin(Ie,S.sup.norma))});
    else if(I>d.in)msgs.push({k:'warn',t:`La carga (${r1(I)} A) supera los ${d.in} A del breaker; aún no dispara pero está al límite.`,fx:(x=>x?{op:'in',id:d.id,v:x,lab:'Breaker de '+x+' A'}:null)(tbInMin(Ie,S.sup.norma))});
    else if(I>=d.in*.8)msgs.push({k:'warn',t:`Trabaja al ${Math.round(ratio*100)} % del breaker. Conviene dejar margen (80 % o menos si la carga es continua).`,fx:(x=>x?{op:'in',id:d.id,v:x,lab:'Breaker de '+x+' A'}:null)(tbInMin(Math.max(Ie,I)/.8,S.sup.norma))});
    if(dv.p>TB_DV)msgs.push({k:dv.p>5?'bad':'warn',t:`Caída de tensión de ${fx(dv.p,1)} % (${fx(dv.v,1)} V) con ${d.len} m de cable; lo ideal es ${TB_DV} % o menos. Sube la sección o acorta el recorrido.`,fx:cm&&cm>d.mm?{op:'mm',id:d.id,v:cm,lab:'Cable '+cmt}:null});
    {const nv=ls.find(l=>l.n==='Nevera'),otros=ls.filter(l=>l!==nv&&l.w*l.q>=1000);
     if(nv&&otros.length)msgs.push({k:'warn',t:`La nevera comparte circuito con ${otros.map(l=>l.n.toLowerCase()).join(' y ')}. Si el breaker dispara por esos aparatos, la nevera se queda sin energía y se daña la comida. Conviene una toma dedicada para la nevera.`,fx:{op:'nev',id:d.id,lab:'Darle a la nevera su propio circuito'}});}
    if(tbEnch(S)&&!TB_INEN.includes(d.in))msgs.push({k:'warn',t:`${d.in} A no es un tamaño de breaker enchufable (vienen de 15, 20, 30, 40, 50 A…).`,fx:{op:'in',id:d.id,v:TB_INEN.find(x=>x>=d.in)||125,lab:'Breaker de '+(TB_INEN.find(x=>x>=d.in)||125)+' A'}});
    if(co&&!ducha&&tbEsLavado(d)&&d.in<20)msgs.push({k:'warn',t:'El circuito de lavadora y plancha debe ser de 20 A o más (RETIE 3.28.1 l y NTC 2050 210.11, este último por verificar).',fx:{op:'in',id:d.id,v:20,lab:'Breaker de 20 A'}});
    if(co&&ducha){
      if(!blinda&&!d.hum&&(!rc||rc.ma>30))msgs.push({k:'bad',t:'La ducha o calentador necesita protección contra falla a tierra, salvo que su resistencia sea blindada (RETIE 3.17.15 c).',fx:{op:'rcd',id:d.id,lab:'Ponerle protección de 30 mA'}});
      const otros=ls.filter(l=>!TB_DUCHA.test(l.n));if(otros.length&&ls.length>otros.length)msgs.push({k:'bad',t:'La ducha o calentador va en un circuito exclusivo, sin otras cargas (RETIE 3.17.15 b y d).'});
      if(!ls.length&&d.in<30)msgs.push({k:'warn',t:'Circuito de ducha sin la ducha instalada: se dimensiona para 30 A (RETIE 3.17.15 b).',fx:{op:'in',id:d.id,v:30,lab:'Breaker de 30 A'}});}
    if(!rc&&!tbEnch(S)&&!blinda)msgs.push({k:co?'info':'warn',t:co?'Sin diferencial. Aquí no se detecta una zona que lo exija; ponerlo es una recomendación.':'No está protegido por un diferencial (no corta si hay fuga a tierra).',fx:{op:'rcd',id:d.id,lab:'Ponerle un diferencial'}});
    const st=msgs.some(m=>m.k==='bad')?'bad':msgs.some(m=>m.k==='warn')?'warn':'ok';
    return {d,n:num.get(d.id),tag:'Q'+num.get(d.id),V:v,P,Pi,I,Iz,dv,rc,ratio,uso,msgs,st,ist};});
  tbCirExtra(S,cir,rcds);
  const sumI=cs=>cs.reduce((a,c)=>a+c.I,0),sumP=cs=>cs.reduce((a,c)=>a+c.P,0);
  const rr=rcds.map((d,i)=>{const cs=cir.filter(c=>c.rc===d),I=sumI(cs),Id=I*kd,msgs=[];
    if(Id>d.in)msgs.push({k:'bad',t:`Con la demanda estimada pasan ${r1(Id)} A por este diferencial de ${d.in} A.`,fx:(x=>x?{op:'rcdIn',id:d.id,v:x,lab:'Diferencial de '+x+' A'}:null)([25,40,63,80,100,125].find(x=>x>=Id))});
    else if(I>d.in)msgs.push({k:'warn',t:`Con todo prendido pasarían ${r1(I)} A por un diferencial de ${d.in} A.`,fx:(x=>x?{op:'rcdIn',id:d.id,v:x,lab:'Diferencial de '+x+' A'}:null)([25,40,63,80,100,125].find(x=>x>=I))});
    if(main&&main.in>d.in)msgs.push({k:'warn',t:`El general (${main.in} A) es mayor que este diferencial (${d.in} A): una sobrecarga puede dañar el diferencial sin que el general dispare. Usa un diferencial de ${main.in} A o más.`,fx:{op:'rcdIn',id:d.id,v:[25,40,63,80,100,125].find(x=>x>=main.in)||125,lab:'Diferencial de '+([25,40,63,80,100,125].find(x=>x>=main.in)||125)+' A'}});
    {const Lg=S.sup.legs||1,lg=Array(Lg).fill(0);cs.forEach(c=>{if(c.d.p===1)lg[(c.d.fa||0)%Lg]+=c.I;});const pk=Math.max(...lg)*kd;
     if(pk>63&&!tbEnch(S))msgs.push({k:'warn',t:`El peine de conexión estándar aguanta 63 A y por él pasarían unos ${r1(pk)} A (con la demanda estimada) en una misma fase. Reparte los circuitos entre fases o entre más diferenciales.`,fx:Lg>1?{op:'bal',id:'',lab:'Balancear fases'}:null});}
    if(d.ma>30)msgs.push({k:'warn',t:`Sensibilidad de ${d.ma} mA: para proteger personas en tomas y baños se usa 30 mA.`,fx:{op:'rcdMa',id:d.id,v:30,lab:'Cambiar a 30 mA'}});
    return {d,tag:'ID'+(i+1),I,Id,P:sumP(cs),n:cs.length,msgs,st:msgs.some(m=>m.k==='bad')?'bad':msgs.length?'warn':'ok'};});
  const Pt=sumP(cir),It=tbItot(cir,S),Pd=Pt*kd,Id=It*kd,mm=[];
  if(main){if(Id>main.in)mm.push({k:'bad',t:`Con la demanda estimada (${Math.round(kd*100)} %) pasan ${r1(Id)} A y el general es de ${main.in} A. Sube el general o reparte las cargas.`,fx:(x=>x?{op:'mainIn',id:main.id,v:x,lab:'General de '+x+' A'}:null)(tbInMin(Id,S.sup.norma))});
    else if(It>main.in*1.13&&!(S.sup.ack&&S.sup.ack.todo))mm.push({k:'warn',t:`Si todo se prende a la vez pasarían ${r1(It)} A y el general (${main.in} A) dispararía. Con el factor de demanda de ${Math.round(kd*100)} % queda en ${r1(Id)} A.`,fx:{op:'ack',k:'todo',id:'',lab:'Entendido: no todo se prende a la vez'}});
    else if(Id>=main.in*.8)mm.push({k:'warn',t:`El general trabaja al ${Math.round(Id/main.in*100)} % con la demanda estimada.`,fx:(x=>x?{op:'mainIn',id:main.id,v:x,lab:'General de '+x+' A'}:null)(tbInMin(Id/.8,S.sup.norma))});}
  else mm.push({k:'warn',t:'Falta el interruptor general.',fx:{op:'main',id:'',lab:'Agregar el interruptor general'}});
  {const mx=Math.max(...S.rows.map(r=>r.mods)),aw=mx*18+94,ah=S.rows.length*125+143,gw=S.sup.gw||0,gh=S.sup.gh||0;
   if(!tbEnch(S)&&((gw&&gw<aw)||(gh&&gh<ah)))mm.push({k:'warn',t:`El gabinete de ${gw||aw}×${gh||ah} mm es más chico de lo que pide el montaje (≈ ${aw}×${ah} mm para ${S.rows.length} riel${S.rows.length>1?'es':''} y ${mx} módulos). Verifica que los aparatos y la canaleta quepan.`,fx:{op:'gab',id:'',lab:'Usar las medidas automáticas del gabinete'}});}
  if(tbEnch(S)){const q=tbEnchSlots(S);if(q.falta)mm.push({k:'warn',t:`El tablero de ${S.sup.esp} circuitos no alcanza: se necesitan ${q.need} espacios. Usa uno de ${q.esp}.`});}
  if(tbCo(S.sup.norma)){const L2=S.sup.legs||1,kva=main?main.in*S.sup.v*(L2>2?3:L2)/1000:0;
   if(kva>15&&!(S.sup.ack&&S.sup.ack.kva))mm.push({k:'warn',t:`El general de ${main.in} A permite unos ${r1(kva)} kVA: sobre 15 kVA la instalación necesita diseño eléctrico hecho por un profesional con matrícula (RETIE 3.3.1 q).`,fx:{op:'ack',k:'kva',id:'',lab:'Entendido: habrá diseño de un profesional'}});}
  if(typeof plAvisos==='function')mm.push(...plAvisos(S));
  if(tbCo(S.sup.norma)){const area=S.sup.area||0,kw=cir.reduce((a,c)=>a+c.Pi,0)/1000;
   if(area>0&&area<50&&kw<=7){const n=cir.filter(c=>c.d.in>=20&&!tbEsDucha(c.d)).length;if(n<3)mm.push({k:'warn',t:`Vivienda de menos de 50 m² y hasta 7 kVA: mínimo 3 circuitos de 20 A (cocina, lavado y plancha, iluminación y tomas); hay ${n} (RETIE 3.28.1 l).`});}
   if(S.sup.alto&&!cir.some(c=>tbEsDucha(c.d)))mm.push({k:'warn',t:'Vivienda a más de 1500 msnm: debe tener un circuito exclusivo para ducha, salvo que el baño tenga otra forma de calentar el agua (RETIE 3.28.1 m).'});}
  if(!all.some(d=>d.k==='spd'))mm.push({k:'info',t:'Recomendación: agrega un protector de sobretensión (rayos y picos de la red).',fx:{op:'spd',id:'',lab:'Agregar el protector de sobretensión'}});
  const fas=tbGenExtra(S,cir,rr,main,all,mm),dem=tbDemanda(S,cir,main);
  const gen={d:main,tag:'QG',I:It,Id,P:Pt,Pd,msgs:mm,st:mm.some(m=>m.k==='bad')?'bad':mm.some(m=>m.k==='warn')?'warn':'ok'};
  const alerts=[];cir.forEach(c=>c.msgs.filter(m=>m.k==='bad'||m.k==='warn').forEach(m=>alerts.push({k:m.k,w:c.tag+' · '+c.d.name,t:m.t,fx:m.fx})));
  rr.forEach(r=>r.msgs.forEach(m=>alerts.push({k:m.k,w:r.tag+' · diferencial',t:m.t,fx:m.fx})));mm.filter(m=>m.k!=='info'||true).forEach(m=>alerts.push({k:m.k,w:'Tablero general',t:m.t,fx:m.fx}));
  if(tbEnch(S))alerts.forEach(a=>{if(a.fx&&a.fx.op==='bal'){a.fx=null;a.t=a.t.replace(/ Reparte los circuitos.*$/,'')+' En este tablero la fase depende del espacio: cambia el orden de los circuitos.';}});
  alerts.sort((a,b)=>({bad:0,warn:1,info:2}[a.k]-{bad:0,warn:1,info:2}[b.k]));
  return {V,cir,rcds:rr,gen,fas,dem,acom:tbAcom(S,dem,main),alerts,ord:all,bad:alerts.filter(a=>a.k==='bad').length,warn:alerts.filter(a=>a.k==='warn').length};}
const tbInMax=(Iz,nor)=>[...tbInList(nor)].reverse().find(x=>x<=Iz)||tbInList(nor)[0];
/* dispositivos en el orden del tablero (fila por fila, de izquierda a derecha) */
function tbOrden(S){const out=[];for(const r of S.rows)for(const id of r.ids){const d=S.devs.find(x=>x.id===id);if(d)out.push(d);}return out;}
/* lista de materiales: [{k, d, q, u}] con precio opcional guardado en S.prices[k] */
function tbBom(S){
  const rows=[],add=(k,d,q,u)=>{const r=rows.find(x=>x.k===k);if(r)r.q+=q;else rows.push({k,d,q,u:u||'u'});};
  const mk=S.sup.marca&&S.sup.marca!=='Genérica'?' '+S.sup.marca:'',ub=(typeof TB_UBIC!=='undefined'&&TB_UBIC[S.sup.ubic])||['','IP41'],L=S.sup.legs||1;
  const en=tbEnch(S);if(en){add('gab',`Tablero de distribución enchufable de ${tbEnchSlots(S).esp} circuitos, con barras de neutro y tierra`,1);}else{const m=Math.max(...S.rows.map(r=>r.mods));add('gab',`Gabinete de distribución ${S.sup.gw||S.sup.gh?'':'(medidas aprox.) '}${S.sup.gw||m*18+94}×${S.sup.gh||S.rows.length*125+143} mm · ${S.rows.length} fila${S.rows.length>1?'s':''} (${S.rows.map(r=>r.mods).join('+')} módulos) · ${ub[1]}${ub[0]?' ('+ub[0].toLowerCase()+')':''}`,1);}
  if(!en)add('riel','Riel DIN 35 mm',S.rows.length);
  for(const d of tbOrden(S)){
    if(d.k==='main')add('main'+d.in,`Interruptor general ${L>2?'4P (3F+N)':'2P'} ${d.in} A${mk}`,1);
    else if(d.k==='rcd'&&!en)add('rcd'+d.in+'-'+d.ma+d.ty+(d.tri?'t':''),`Interruptor diferencial ${d.tri?'4P':'2P'} ${d.in} A / ${d.ma} mA tipo ${d.ty}${mk}`,1);
    else if(d.k==='spd'){add('spd','Protector de sobretensión '+(L>2?'3F+N':L>1?'L1+L2+N':'1P+N')+', clase II'+mk,1);add('spdb','Interruptor de respaldo del protector de sobretensión '+(L>2?'3P':'2P')+' 40 A (si el fabricante lo pide)',1);}
    else if(d.k==='mcb')add('mcb'+(en?(d.gf?'g':'e'):'')+d.p+d.c+d.in+'-'+d.ka,`Interruptor termomagnético ${en?(d.gf?'enchufable GFCI (30 mA) ':'enchufable '):''}${d.p}P ${en?d.in+' A':d.c+d.in} · ${String(d.ka).replace('.',',')} kA${mk}`,1);}
  const cs=S.devs.filter(d=>d.k==='mcb');
  {const n=cs.filter(d=>d.gfo&&!(en&&d.gf)).length;if(n)add('tgfci','Tomacorriente GFCI 30 mA (primera salida del circuito)',n);}
  if(cs.length&&!en){const co=tbCo(S.sup.norma);add('bn','Barra / borne de neutro'+(co?' (blanco)':''),cs.length);add('bt','Barra / borne de tierra'+(co?' (verde)':' (verde-amarillo)'),cs.length);}
  tuBom(S,add);
  if(typeof plBom==='function')plBom(S,add);
  if(typeof mdBom==='function')mdBom(S,add);
  return rows;}
/* presupuesto: materiales + mano de obra + otros, con IVA opcional sobre todo */
function tbPresu(st,B){const q=st.quote||{},mat=B.reduce((t,r)=>t+(st.prices[r.k]||0)*r.q,0),mo=q.mo||0,otros=q.otros||0,sub=mat+mo+otros,iva=sub*(q.iva||0)/100;
  return {mat,mo,otros,sub,ivaP:q.iva||0,iva,total:sub+iva};}
