/* ---------- alimentación y solar: catálogo y cálculo (sin tocar la pantalla) ---------- */
/* Prediseño: consumo diario → baterías, paneles, controlador/inversor, cables DC y protecciones.
   No reemplaza el cálculo de un ingeniero ni la norma local (RETIE / NTC 2050 art. 690, 706 y 702). */
const EN_SYS={aislado:'Solo solar (sin red)',hibrido:'Solar + red (híbrido)',respaldo:'Respaldo: red + baterías (sin paneles)',inyeccion:'Solar conectado a la red (sin baterías)'};
const EN_CHEM={lifepo4:{n:'Litio LiFePO4',dod:.8,ef:.95,u:12.8,c:.5},gel:{n:'Gel (plomo)',dod:.5,ef:.85,u:12,c:.2},agm:{n:'AGM (plomo)',dod:.5,ef:.85,u:12,c:.2}};
const EN_TIPO={ac:'Corriente alterna (AC)',dc12:'12 V DC',poe:'PoE (48 V)'};
const EN_TR={auto:'Recomendado',inversor:'Interna del inversor + bypass manual de mantenimiento',manual:'Conmutador manual 1-0-2 (red / inversor)',ats:'Transferencia automática (ATS) + bypass manual'};
const EN_PRIO={sbu:'Primero solar, luego batería, al final la red (ahorrar factura)',red:'Primero la red; la batería queda de reserva (máximo respaldo)'};
/* tamaños comunes en el mercado [V, Ah]; no son marcas ni referencias concretas */
const EN_BATS={lifepo4:[[12.8,50],[12.8,100],[12.8,200],[12.8,300],[25.6,100],[25.6,200],[51.2,100],[51.2,200],[51.2,280]],
  gel:[[12,100],[12,150],[12,200],[12,250]],agm:[[12,100],[12,150],[12,200],[12,250]]};
/* cómo quedaría el banco con cada tamaño; marca la más conveniente (sin avisos, menos unidades, menos sobrante) */
function enOpcBat(st){
  const R0=enCalc(st);if(!R0.bat)return [];
  const o=EN_BATS[st.cfg.chem].filter(([v])=>v<=R0.vbat*1.1).map(([v,Ah])=>{
    const cl=JSON.parse(JSON.stringify(st));Object.assign(cl.cfg,{batV:v,batAh:Ah,vbat:R0.vbat});const R=enCalc(cl),b=R.bat,ch=EN_CHEM[st.cfg.chem],p=[];
    if(st.cfg.chem!=='lifepo4'&&b.par>4)p.push('demasiadas ramas en paralelo');else if(b.par>4)p.push('muchas ramas: confirma el máximo del fabricante');
    if(R.pv&&R.pv.regI>b.AhTot*ch.c)p.push('los paneles la cargarían demasiado rápido');
    if(st.cfg.chem==='lifepo4'&&b.serie>2)p.push('muchas en serie: confirma que su BMS lo permita');
    return {v,Ah,serie:b.serie,par:b.par,n:b.n,kWh:b.kWh,horas:b.horas,p};});
  const best=o.slice().sort((a,b)=>a.p.length-b.p.length||a.n-b.n||a.kWh-b.kWh)[0];if(best)best.rec=true;
  return o;}
/* [nombre, W, horas/día, tipo, pico de arranque (×)] */
const EN_CARGAS=[
  ['Cámara IP PoE',8,24,'poe',1],['Cámara PTZ PoE',25,24,'poe',1],['Cámara 12 V',6,24,'dc12',1],['NVR / DVR',25,24,'ac',1],['Switch PoE (consumo propio)',10,24,'ac',1],['Router / módem',12,24,'dc12',1],['Radioenlace PoE',10,24,'poe',1],['Access point PoE',12,24,'poe',1],
  ['Bombillo LED 9 W',9,6,'ac',1],['Reflector LED 50 W',50,12,'ac',1],['Luminaria LED 12 V 10 W',10,12,'dc12',1],
  ['Nevera',150,10,'ac',5],['Televisor',100,5,'ac',1],['Computador portátil',65,8,'ac',1],['Ventilador',60,8,'ac',2],['Cargador de celular',10,3,'ac',1],
  ['Bomba de agua 1/2 HP',450,1,'ac',4],['Motor de portón',350,.3,'ac',3],['Lavadora',500,1,'ac',3],['Microondas',1200,.3,'ac',1],['Otro equipo',50,4,'ac',1]];
/* horas de sol pico aproximadas (promedio anual); afinar con el mapa solar del punto exacto */
const EN_CIUDADES=[['Cali / Valle del Cauca',4.5],['Tuluá / Buga / Palmira',4.6],['Ibagué / Tolima',4.6],['Bogotá',4.0],['Medellín',4.4],['Pereira / Eje cafetero',4.1],['Bucaramanga',4.6],['Cúcuta',4.8],['Barranquilla',5.2],['Cartagena',5.2],['Santa Marta',5.4],['La Guajira',5.9],['Neiva / Huila',4.8],['Villavicencio / Llanos',4.3],['Pasto / Nariño',3.8],['Popayán / Cauca',4.2],['Quibdó / Chocó',3.4],['Buenaventura',3.5]];
const EN_PANEL={w:550,voc:49.9,vmp:41.9,isc:13.9,imp:13.1,coef:.27};
/* cobre flexible: [mm², nombre, A a 75 °C] */
const EN_CAL=[[2.08,'14 AWG',20],[3.31,'12 AWG',25],[5.26,'10 AWG',35],[8.37,'8 AWG',50],[13.3,'6 AWG',65],[21.2,'4 AWG',85],[33.6,'2 AWG',115],[53.5,'1/0 AWG',150],[67.4,'2/0 AWG',175],[107.2,'4/0 AWG',230]];
const EN_FUS=[5,10,15,20,25,30,40,50,60,70,80,100,125,150,175,200,250,300,350,400,500,630];
const EN_INV=[300,600,1000,1500,2000,3000,4000,5000,6000,8000,10000,12000,15000,20000,30000];
const EN_REG=[10,20,30,40,60,80,100];
const EN_BRAC=[10,15,16,20,25,32,40,50,63,80,100,125,160,200];   /* breakers AC */
const EN_RHO=.0195;
const enUp=(l,x)=>l.find(v=>v>=x-1e-9)||l[l.length-1];
/* cable DC/AC de ida y vuelta: aguanta la protección (o la corriente) y no pasa la caída máxima; si no alcanza un calibre, varios en paralelo */
function enCable(I,Imin,L,V,dvMax){
  for(let n=1;n<=6;n++)for(const [mm,nom,a] of EN_CAL){const dv=V>0?2*L*(I/n)*EN_RHO/mm/V*100:0;if(a*n>=Imin&&dv<=dvMax)return {mm,nom:(n>1?n+' × ':'')+nom,dv,ok:true};}
  const [mm,nom]=EN_CAL[EN_CAL.length-1];return {mm,nom:'6 × '+nom,dv:V>0?2*L*(I/6)*EN_RHO/mm/V*100:0,ok:false};}
const enDv=(I,n,L,V,mm)=>V>0?2*L*(I/n)*EN_RHO/mm/V*100:0;
/* protección y cable de un tramo: automáticos, o los que la persona escogió (c.man), con su revisión */
function enTramo(c,key,n,I,fmin,lista,L,V,dvMax){
  const m=(c.man||{})[key]||{},fa=enUp(lista,fmin),f=m.f&&lista.includes(m.f)?m.f:fa;
  const auto=enCable(I,f,L,V,dvMax),cm=EN_CAL.find(x=>x[1]===m.cal);
  const k=cm?{mm:cm[0],nom:cm[1],amp:cm[2],dv:enDv(I,1,L,V,cm[0]),ok:true}:{...auto,amp:0};
  return {key,n,I,L,V,fmin,fa,f,prot:f,lista,dvMax,autoNom:auto.nom,manF:f!==fa,manC:!!cm,...k};}
/* ¿qué tiene de malo esta combinación? devuelve [gravedad, problema, solución, qué arreglar] */
function enRevisa(t){const o=[],N=v=>v.toFixed(1).replace('.',',');
  if(t.f<t.fmin-1e-9)o.push(['bad',`la protección de ${t.f} A es muy pequeña para ${N(t.I)} A: se va a disparar sola.`,`Usa al menos ${t.fa} A.`,'manF']);
  if(t.manC&&t.amp<t.f)o.push(['bad',`el cable ${t.nom} aguanta ${t.amp} A y la protección es de ${t.f} A: el cable se puede quemar antes de que corte.`,`Usa cable ${t.autoNom} o más grueso.`,'manC']);
  if(t.manC&&t.dv>t.dvMax)o.push(['warn',`con cable ${t.nom} se pierde ${N(t.dv)} % del voltaje (máximo ${t.dvMax} %).`,`Usa cable ${t.autoNom} o más grueso.`,'manC']);
  if(t.f>=t.fmin&&t.f>t.fa*2)o.push(['warn',`la protección de ${t.f} A es demasiado grande: casi no protege los equipos.`,`Usa ${t.fa} A.`,'manF']);
  return o;}
function enHsp(c){if(c.hsp>0)return c.hsp;const x=EN_CIUDADES.find(a=>a[0]===c.ciudad);return x?x[1]:4.2;}
function enCalc(st){
  const c=st.cfg,pn=c.panel,al=[],mk=lv=>(t,s,fx)=>al.push({lv,t,s:s||'',fx:fx||null}),bad=mk('bad'),warn=mk('warn'),info=mk('info');
  const fx=(op,v,lab,id)=>({op,v,lab,id}),masV=v=>[150,250,450,500,600,1000].find(x=>x>v);
  const sys=c.sys,conRed=sys!=='aislado',conBat=sys!=='inyeccion',conPv=sys!=='respaldo',hsp=enHsp(c),chem=EN_CHEM[c.chem];
  const L=st.loads.filter(l=>l.q>0&&l.w>0);
  const E=l=>l.w*l.q*l.h,sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
  /* qué queda respaldado: en híbrido y respaldo solo lo marcado como esencial */
  const back=sys==='hibrido'||sys==='respaldo'?L.filter(l=>l.crit):sys==='aislado'?L:[];
  const Eall=sum(L,E),Eback=sum(back,E),Pall=sum(L,l=>l.w*l.q),Pback=sum(back,l=>l.w*l.q);
  const acB=back.filter(l=>l.tipo==='ac'),dcB=back.filter(l=>l.tipo!=='ac');
  const hayInv=sys==='inyeccion'?false:acB.length>0;
  const Pac=sum(acB,l=>l.w*l.q)*c.simul,arr=acB.reduce((m,l)=>Math.max(m,l.w*((l.surge||1)-1)),0),Psurge=Pac+arr,Pdc=sum(dcB,l=>l.w*l.q);
  /* energía que sale de la batería, con pérdidas de inversor y convertidor */
  const dia=sum(acB,E)/.9+sum(dcB,E)/.95;
  const dias=sys==='respaldo'?c.hresp/24:c.auton;
  const Ebat=conBat?dia*dias:0;
  let inv=hayInv?enUp(EN_INV,Math.max(Pac*1.25,Psurge/2)):0;
  if(hayInv&&Math.max(Pac*1.25,Psurge/2)>EN_INV[EN_INV.length-1])bad('La potencia supera el inversor más grande de la lista.','Quita equipos de mucho consumo, déjalos como no esenciales o divide en dos sistemas.');
  /* el voltaje del banco sube con la potencia del inversor, la solar estimada y la energía */
  const pvEst=conPv?Math.ceil(dia*(c.cover/100)/(hsp*chem.ef*.75)/pn.w)*pn.w:0,   /* solar ya redondeada a paneles enteros */
    Pmax=Math.max(inv,Pdc*1.25);
  let vbat=c.vbat||(Pmax<=1000&&pvEst<=800&&Ebat<2500?12:Pmax<=3000&&pvEst<=2000&&Ebat<8000?24:48);
  if(c.vbat&&inv>(vbat===12?2000:vbat===24?4000:1e9))warn(`Un inversor de ${inv} W a ${vbat} V pide demasiada corriente.`,'Sube el voltaje del banco: baja la corriente y los cables salen más delgados.',fx('vbat',0,'Poner el voltaje del banco en automático'));
  /* baterías */
  let bat=null;
  if(conBat&&back.length){
    const Ah=Ebat/(vbat*chem.dod*chem.ef),serie=Math.max(1,Math.round(vbat/(c.batV>0?c.batV:chem.u))),uV=c.batV>0?c.batV:chem.u;
    const Imax=((hayInv?inv/.9:0)+Pdc/.95)/(vbat*.95);
    let par=Math.max(1,Math.ceil(Ah/c.batAh-1e-9));const parI=Math.max(1,Math.ceil(((hayInv?Pac/.9:0)+Pdc/.95)/(vbat*c.batAh*chem.c)-1e-9));
    if(parI>par){info(`Las baterías se aumentaron por corriente de descarga (máx. ${String(chem.c).replace('.',',')} C), no por energía.`,'Con baterías de más Ah o de litio se necesitan menos.');par=parI;}
    if(Math.abs(serie*uV-vbat)/vbat>.12)bad(`Con baterías de ${uV} V no se arma un banco de ${vbat} V.`,'Usa el voltaje normal de la batería; la app las pone en serie.',fx('batV',0,'Volver al voltaje normal de batería'));
    bat={Ah,serie,par,n:serie*par,AhTot:par*c.batAh,kWh:par*c.batAh*vbat/1000,Imax,unidad:`${uV} V ${c.batAh} Ah`,horas:dia>0?par*c.batAh*vbat*chem.dod*chem.ef/(dia/24):0};
    if(c.chem!=='lifepo4'&&par>4)warn('Más de 4 ramas de baterías de plomo en paralelo se desbalancean.','Usa litio o baterías de más Ah.',fx('chem','lifepo4','Cambiar a baterías de litio LiFePO4'));
    if(c.chem==='lifepo4'&&serie>1)info('Baterías de litio en serie.','Confirma en la ficha que su BMS permite conectarlas en serie; si no, usa una batería del voltaje del banco.');
    if(c.chem!=='lifepo4'&&serie>1)info('Baterías de plomo en serie.','Instala un ecualizador y usa todas iguales y de la misma fecha.');
  }
  /* tipo de equipo */
  const integ=hayInv&&conPv&&(c.ctl==='integrado'||c.ctl==='auto'&&inv>=2000&&vbat>=24);
  /* paneles */
  let pv=null;
  if(conPv&&L.length){
    const Edia=sys==='inyeccion'?Eall:dia;   /* con baterías, el sol solo llega a lo que pasa por ellas */
    const Wp=Edia*(c.cover/100)/(hsp*(conBat?chem.ef*.75:.8));
    const n0=Math.max(1,Math.ceil(Wp/pn.w));
    const vmax=c.vmax||(sys==='inyeccion'?550:integ?450:150);
    const vocFrio=pn.voc*(1+pn.coef/100*Math.max(0,25-c.tmin)),vmpCal=pn.vmp*(1-pn.coef/100*40);
    const vmin=sys==='inyeccion'?120:integ?120:vbat*1.25+5;
    const nsMax=Math.floor(vmax*.98/vocFrio),nsMin=Math.max(1,Math.ceil(vmin/vmpCal));
    let ns=1,np=n0,best=1e9;
    for(let s=Math.max(1,Math.min(nsMin,nsMax));s<=Math.max(1,nsMax);s++){const p=Math.ceil(n0/s),score=(s*p-n0)*10+p;if(score<best){best=score;ns=s;np=p;}}
    if(nsMax<1)bad(`Un solo panel (${vocFrio.toFixed(0)} V en frío) ya supera los ${vmax} V que aguanta el equipo: se quemaría.`,'Usa un controlador de más voltaje o un panel más pequeño.',masV(vmax)?fx('vmax',masV(vmax),`Usar equipo de ${masV(vmax)} V de entrada solar`):null);
    else if(ns<nsMin)bad(`Con ${vmax} V de entrada no alcanza a poner ${nsMin} paneles en serie para cargar el banco de ${vbat} V.`,'Sube el voltaje máximo del controlador.',masV(vmax)?fx('vmax',masV(vmax),`Usar controlador de ${masV(vmax)} V`):null);
    const n=ns*np,W=n*pn.w,Voc=ns*vocFrio,Vmp=ns*pn.vmp,Isc=np*pn.isc;
    const regI=sys==='inyeccion'||integ?0:W/vbat*1.05;
    pv={Wp,n,ns,np,W,Voc,Vmp,Isc,vmax,area:n*2.6,Edia,regI,reg:regI?enUp(EN_REG,regI):0,nreg:regI?Math.max(1,Math.ceil(regI/100)):0};
    if(np>1&&pv.nreg>1)info(`Se necesitan ${pv.nreg} controladores.`,'Reparte las ramas de paneles entre ellos.',pv.nreg>1&&vbat<48?fx('vbat',48,'Subir el banco a 48 V (menos corriente)'):null);
  }
  if(sys==='inyeccion'){inv=pv?enUp(EN_INV,pv.W/1.2):0;}
  /* transferencia */
  let tr=null;
  if(conRed&&sys!=='inyeccion'&&back.length){
    tr=integ?'inversor':c.tr!=='auto'?c.tr:'inversor';
    if(!hayInv){tr=null;info('Lo que respaldas es solo corriente continua.','La red alimenta un cargador de baterías y no hace falta transferencia.');}
  }
  const invCarga=integ||tr==='inversor';   /* el propio inversor carga la batería desde la red */
  if(bat&&pv&&pv.regI&&pv.regI>bat.AhTot*chem.c){const ah=enUp([100,150,200,280,300,400,500,600,800,1000],pv.regI/(bat.par*chem.c));warn(`Los paneles pueden cargar a ${Math.round(pv.regI)} A y el banco admite cerca de ${Math.round(bat.AhTot*chem.c)} A: la batería se dañaría.`,'Limita la corriente de carga en el controlador o pon más capacidad de batería.',ah>c.batAh?fx('batAh',ah,`Usar baterías de ${ah} Ah`):null);};
  if(integ&&(c.tr==='manual'||c.tr==='ats'))info('El inversor híbrido ya trae la transferencia.','Se usa la interna, más el bypass manual.',fx('tr','auto','Dejar el cambio en «Recomendado»'));
  /* cables y protecciones */
  const cab=[],prot=[],tr_={};
  const run=(key,n,I,fmin,lista,L_,V,dv)=>{const t=enTramo(c,key,n,I,fmin,lista,L_,V,dv);cab.push(t);tr_[key]=t;
    if(!t.ok&&!t.manC)bad(`Cable «${n}»: no hay calibre que cumpla.`,'Acerca los equipos (menos metros) o sube el voltaje del banco.',vbat<48?fx('vbat',48,'Subir el banco a 48 V'):null);
    enRevisa(t).forEach(([lv,p,sol,op])=>al.push({lv,t:`«${n}»: ${p}`,s:sol,fx:fx(op,0,op==='manF'?`Volver a la protección recomendada (${t.fa} A)`:'Volver al cable recomendado',key)}));return t;};
  if(pv){
    const fs=enUp(EN_FUS,pn.isc*1.56);
    const tp=run('pv','Paneles → '+(sys==='inyeccion'||integ?'inversor':'controlador'),pv.Isc*1.25,pv.Isc*1.56,EN_FUS,c.lpv,pv.Vmp,2);
    if(pv.np>2)prot.push([`Fusible gPV ${fs} A por rama (portafusible DC ${Math.ceil(pv.Voc/100)*100} V)`,pv.np]);
    prot.push([`Seccionador DC para paneles ≥ ${Math.ceil(pv.Voc/50)*50} V · ${tp.f} A`,1],[`DPS DC (sobretensión) ≥ ${Math.ceil(pv.Voc/100)*100} V`,1],['Puesta a tierra de marcos y estructura de paneles (cable 8 AWG o mayor)',1],['Conectores MC4 (par) y cable solar PV',pv.np]);
    if(pv.reg&&conBat){const I=pv.regI/pv.nreg,f=run('ctl','Controlador → baterías',I,enUp(EN_REG,I)*1.25,EN_FUS,c.lbat,vbat,1.5).f;prot.push([`Fusible o breaker DC ${f} A entre controlador y batería`,pv.nreg]);}
  }
  if(bat){
    const f=run('bat',hayInv?'Baterías → inversor':'Baterías → barra DC',bat.Imax,bat.Imax*1.25,EN_FUS,c.lbat,vbat,1).f;
    prot.push([`Fusible principal de batería ${f} A DC (clase T o MRBF), pegado al borne +`,1],[`Seccionador de batería DC ≥ ${f} A`,1],['Barras de cobre + y − con cubierta',2]);
    if(bat.par>1)prot.push([`Fusible por rama de batería ${enUp(EN_FUS,bat.Imax/bat.par*1.5)} A`,bat.par]);
    if(c.chem==='lifepo4')prot.push(['BMS (normalmente viene dentro de la batería de litio): confirma que soporte '+Math.ceil(bat.Imax)+' A',1]);
  }
  const vac=c.vac;
  const Iac=sys==='inyeccion'?inv/vac:hayInv?inv/vac:0;
  if(Iac){
    const f=run('ac',sys==='inyeccion'?'Inversor → tablero de la casa':tr?'Inversor → transferencia → cargas':'Inversor → tablero de cargas',Iac,Iac*1.25,EN_BRAC,c.lac,vac,2).f;
    prot.push([`Breaker AC ${f} A a la salida del inversor`,1],['DPS AC (sobretensión)',1]);
    if(sys!=='inyeccion')prot.push([`Diferencial 30 mA tipo A ≥ ${Math.max(25,f)} A en el tablero de cargas`,1]);
    if(tr)prot.push([`Breaker AC ${f} A en la entrada de red`,1]);
  }else if(conRed&&!hayInv&&bat)prot.push(['Cargador de baterías AC→DC y su breaker de red',1],['DPS AC (sobretensión)',1]);
  const cargador=conRed&&bat&&sys!=='inyeccion'?Math.ceil(bat.AhTot*(c.chem==='lifepo4'?.3:.15)):0;
  /* distribución DC: un cable por cada carga DC, según su distancia */
  const dc=dcB.map(l=>{const poe=l.tipo==='poe',V=poe?48:12,I=l.w/V;
    if(poe){if(l.dist>100)bad(`«${l.n}»: el PoE solo llega a 100 m y está a ${l.dist} m.`,'Pon un extensor o switch PoE intermedio, o lleva fibra y una fuente junto al equipo.');return {l,V,I,txt:'Cable de red Cat6 (PoE), máx. 100 m',dv:null};}
    const key='dc_'+l.id,t=enTramo(c,key,l.n,I,I*1.5,EN_FUS,l.dist,V,3),f=t.f;
    const aPoe=l.dist<=100?fx('tipo','poe',`Alimentar «${l.n}» por PoE (solo si el equipo lo acepta)`,l.id):null;
    if(!t.ok&&!t.manC)bad(`«${l.n}»: a ${l.dist} m el voltaje de 12 V se pierde en el camino.`,'Acércalo, usa PoE o pon la fuente junto al equipo.',aPoe);else if(!t.manC&&t.mm>8.4)warn(`«${l.n}»: a ${l.dist} m en 12 V pide un cable muy grueso (${t.nom}).`,'Sale más barato PoE o un convertidor junto al equipo.',aPoe);
    enRevisa(t).forEach(([lv,p,sol,op])=>al.push({lv,t:`«${l.n}»: ${p}`,s:sol,fx:fx(op,0,op==='manF'?`Volver al fusible recomendado (${t.fa} A)`:'Volver al cable recomendado',key)}));
    return {l,V,I,f,t,txt:t.nom,dv:t.dv};});
  const conv=[];const p12=sum(dcB.filter(l=>l.tipo==='dc12'),l=>l.w*l.q),ppoe=sum(dcB.filter(l=>l.tipo==='poe'),l=>l.w*l.q);
  if(p12){if(vbat!==12)conv.push([`Convertidor DC-DC ${vbat} V → 12 V de ${Math.ceil(p12*1.3/10)*10} W`,1]);else if(c.chem==='lifepo4'||bat)conv.push([`Regulador/estabilizador 12 V de ${Math.ceil(p12*1.3/10)*10} W (la batería varía entre 11 y 14,4 V)`,1]);
    prot.push(['Portafusibles DC por salida de 12 V',sum(dcB.filter(l=>l.tipo==='dc12'),l=>l.q)]);}
  if(ppoe){const puertos=sum(dcB.filter(l=>l.tipo==='poe'),l=>l.q);conv.push([`Switch PoE alimentado en DC (entrada ${vbat} V) de ${puertos} puertos PoE o más, presupuesto ≥ ${Math.ceil(ppoe*1.3)} W`,1]);if(vbat<48)info('El PoE necesita 48 V y tu banco tiene menos.','Compra un switch PoE solar (ya trae elevador) o un convertidor elevador.');}
  /* gabinete */
  const mayor=(inv>3000||bat&&bat.n>4);
  const gab=sys==='inyeccion'?'Inversor en pared, ventilado; protecciones DC y AC en cajas separadas.':
    (mayor?'Gabinete de piso o cuarto técnico (o rack 19″ con baterías tipo rack de 48 V)':'Gabinete metálico de pared, aprox. 60 × 80 × 30 cm')+(c.ext?', IP65 para exterior, con sombra y ventilación; equipos lejos del sol directo.':', interior seco y ventilado.');
  /* avisos generales */
  if(!L.length)warn('Todavía no has dicho qué vas a alimentar.','Agrega cada equipo en «Qué se va a alimentar».');
  if((sys==='hibrido'||sys==='respaldo')&&L.length&&!back.length)warn('No marcaste nada como esencial: si se va la luz, no quedaría nada prendido.','Marca «Esencial» en lo que no se puede apagar.',fx('critall',true,'Marcar todos los equipos como esenciales'));
  if(c.chem==='lifepo4'&&bat&&c.tmin<=0)warn('El litio no se debe cargar bajo 0 °C.','Usa baterías con calefacción o protege el gabinete del frío.');
  if(c.chem!=='lifepo4'&&bat&&c.auton<1&&sys==='aislado')warn('Con plomo y menos de 1 día de autonomía la batería durará poco.','Dale al menos 1 día.',fx('auton',1,'Subir la autonomía a 1 día'));
  if(sys==='aislado'&&c.auton<2&&conBat&&L.length)info('Sin red, con pocos días de autonomía te puedes quedar sin energía cuando esté nublado.','Se recomiendan 2 días o más.',fx('auton',2,'Subir la autonomía a 2 días'));
  if(L.some(l=>l.tipo==='ac'&&l.surge>=4)&&hayInv)info('Hay motores, que piden mucha energía al arrancar.','Usa un inversor de onda senoidal pura que soporte ese pico.');
  if(sys==='inyeccion')info('Sin baterías: cuando se va la red, el sistema se apaga.','Si necesitas respaldo, cambia a «Solar + red». Conectarse a la red exige permiso del operador (Celsia u otro, CREG 174 de 2021) y certificación RETIE.',fx('sys','hibrido','Cambiar a Solar + red (con baterías)'));
  else if(conRed)info('Nunca conectes el inversor en paralelo con la red sin transferencia: puede electrocutar a quien repara la línea.','Usa la transferencia o el bypass de este diseño, instalado por alguien con matrícula.');
  const lat=c.lat,tilt=lat===null?10:Math.max(10,Math.min(60,Math.round(Math.abs(lat))));
  return {tramos:tr_,invCarga,c,sys,conRed,conBat,conPv,hsp,L,back,Eall,Eback,Pall,Pback,Pac,Psurge,Pdc,dia,vbat,inv,hayInv,integ,bat,pv,tr,cargador,cab,prot,conv,dc,gab,al,tilt,
    rumbo:lat!==null&&lat<0?'norte':'sur',nbad:al.filter(a=>a.lv==='bad').length,nwarn:al.filter(a=>a.lv==='warn').length};}
/* lista de materiales: equipos principales, protecciones y cables */
function enBom(R){const o=[],c=R.c;
  if(R.pv)o.push([`Panel solar ${c.panel.w} W (Voc ${c.panel.voc} V)`,R.pv.n],['Estructura de montaje para paneles',1]);
  if(R.pv&&R.pv.reg)o.push([`Controlador de carga MPPT ${R.pv.reg} A, ${R.vbat} V, entrada ≥ ${R.pv.vmax} V`,R.pv.nreg]);
  if(R.sys==='inyeccion'&&R.inv)o.push([`Inversor de conexión a red ${R.inv} W, ${c.vac} V, certificado anti-isla`,1],['Medidor bidireccional (lo define el operador de red)',1]);
  else if(R.hayInv)o.push([R.integ?`Inversor híbrido ${R.inv} W, ${R.vbat} V DC → ${c.vac} V, con MPPT y cargador`:`Inversor${R.invCarga?'/cargador':''} senoidal pura ${R.inv} W, ${R.vbat} V DC → ${c.vac} V`,1]);
  if(R.bat)o.push([`Batería ${EN_CHEM[c.chem].n} ${R.bat.unidad} (${R.bat.serie} en serie × ${R.bat.par} en paralelo)`,R.bat.n]);
  if(R.cargador&&!R.invCarga)o.push([`Cargador de baterías AC ${R.cargador} A, ${R.vbat} V`,1]);
  if(R.tr==='inversor')o.push(['Conmutador de bypass de mantenimiento 1-0-2 (2 polos: fase y neutro)',1]);
  if(R.tr==='manual')o.push(['Conmutador manual 1-0-2 con posición de apagado (2 polos)',1]);
  if(R.tr==='ats')o.push(['Transferencia automática (ATS) con enclavamiento, 2 polos',1],['Conmutador de bypass de mantenimiento 1-0-2 (2 polos)',1]);
  o.push(...R.conv,...R.prot);
  R.cab.forEach(k=>o.push([`Cable ${k.nom} · ${k.n}`,Math.ceil(k.L*2*1.1)+' m']));
  o.push(['Barra y cable de puesta a tierra',1],[R.sys==='inyeccion'?'Cajas de protecciones DC y AC':'Gabinete con riel DIN, canaleta, prensaestopas y rótulos',1]);
  return o;}
/* explicación de cómo cambia entre red, paneles y batería */
function enGuia(R){const c=R.c,o=[];
  if(R.sys==='aislado')return ['No hay red: los paneles cargan la batería de día y las cargas salen siempre de la batería.','Si hay días muy nublados, lo que aguanta es la autonomía. Una planta o cargador de respaldo es opcional.'];
  if(R.sys==='inyeccion')return ['La casa usa primero lo que dan los paneles y el resto lo toma de la red; el sobrante se entrega a la red.','Si se va la luz, el inversor se apaga solo. Si quieres que algo siga prendido, cambia a «Solar + red» con baterías.'];
  if(!R.tr)return ['La red mantiene la batería cargada con un cargador y las cargas DC quedan siempre conectadas a la batería: si se va la luz no se apagan.'];
  if(R.tr==='inversor')o.push(`Modo de operación: ${EN_PRIO[c.prio].toLowerCase()}. Se configura en el inversor.`);
  else o.push('La red carga la batería con un cargador aparte; el conmutador escoge de dónde salen las cargas.');
  if(R.tr==='inversor')o.push('El inversor cambia solo entre red y batería (en milisegundos, tipo UPS; confírmalo en la ficha).','Bypass de mantenimiento: conmutador 1-0-2. Posición 1 = cargas por el inversor (normal). 0 = apagado. 2 = cargas directo de la red, para quitar o reparar el inversor.');
  if(R.tr==='manual')o.push('Cambio a mano: 1 = red, 0 = apagado, 2 = inversor. Siempre pasa por 0 y hay un corte de luz.','Es lo más barato. No sirve si las cargas no pueden apagarse sin que alguien esté.');
  if(R.tr==='ats')o.push('La ATS pasa sola a la otra fuente cuando falla la principal (corte de 0,1 a varios segundos: cámaras y router se pueden reiniciar).','El bypass de mantenimiento 1-0-2 permite alimentar directo de la red mientras se repara el inversor o la ATS.');
  o.push('Se conmutan fase Y neutro (2 polos) y debe haber un solo punto de unión neutro–tierra.');
  if(R.back.length<R.L.length)o.push('Separa dos tableros: «esenciales» (pasa por el inversor) y «no esenciales» (directo de la red).');
  return o;}
