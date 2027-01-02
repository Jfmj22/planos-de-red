/* ---------- tubería, cajas y cable: estimado a partir del plano de la casa ---------- */
/* Áreas en mm² según NEC 2017 cap. 9 (base de la NTC 2050 2.ª act.), tablas 4 y 5: POR VERIFICAR contra la norma o el catálogo */
const TU_AWG=[[2.08,6.26],[3.31,8.58],[5.26,13.61],[8.37,23.61],[13.3,32.71],[21.15,53.16],[33.6,74.71],[53.5,119.7]];
const TU_IEC=[[1.5,8.55],[2.5,11.9],[4,15.2],[6,22.9],[10,36.3],[16,50.3],[25,75.4],[35,95],[50,133]];
const TU_DIAM=['1/2"','3/4"','1"','1-1/4"','1-1/2"','2"'];
const TU_TUBO={pvc:{n:'PVC rígido',a:[184,327,535,935,1282,2124]},emt:{n:'EMT metálico',a:[196,343,556,968,1314,2165]}};
const tuArea=(mm,co)=>{const T=co?TU_AWG:TU_IEC,x=T.find(a=>a[0]>=mm-.05)||T[T.length-1];return x[1];};
/* máximo de ocupación: 53 % un cable, 31 % dos, 40 % tres o más */
function tuDiam(tipo,mm,n,co){const need=n*tuArea(mm,co),f=n===1?.53:n===2?.31:.4,i=TU_TUBO[tipo].a.findIndex(a=>a*f>=need);return i<0?TU_DIAM.length-1:i;}
/* conductores de un circuito: 1P fase+neutro+tierra; 2P y 3P las fases+tierra */
const tuCond=d=>d.p===1?{fase:1,neutro:1,tierra:1}:{fase:d.p,neutro:0,tierra:1};
const tuColor=(d,co)=>!co?'fase':d.p===1?((d.fa||0)%2?'fase roja':'fase negra'):'fases';
/* tubería compartida: parte los recorridos horizontales y verticales en tramos comunes y junta hasta 3 circuitos por tubo */
function tuCompartir(piezas,tipo,co){const lineas={},tubos={},curvas={},grupo={};
  const key=v=>Math.round(v*10)/10;
  for(const q of piezas){const {a,b}=q.t,f=a.f||0,fb=b.f||0;
    const pon=(k,u,v)=>{if(Math.abs(u-v)<.05)return;(lineas[k]=lineas[k]||[]).push({de:Math.min(u,v),a:Math.max(u,v),q});};
    pon(`${f}|${q.t.bajo?'p':'t'}|h|${key(a.y)}`,a.x,b.x);pon(`${fb}|${q.t.bajo?'p':'t'}|v|${key(b.x)}`,a.y,b.y);}
  let metros={};
  for(const segs of Object.values(lineas)){const cortes=[...new Set(segs.flatMap(s=>[key(s.de),key(s.a)]))].sort((x,y)=>x-y);
    for(let i=0;i<cortes.length-1;i++){const m=cortes[i+1]-cortes[i],med=cortes[i]+m/2,en=segs.filter(s=>s.de<med&&s.a>med);if(!en.length)continue;
      const porCir={};en.forEach(s=>{(porCir[s.q.d.id]=porCir[s.q.d.id]||[]).push(s.q);});const ids=Object.keys(porCir);
      for(let j=0;j<ids.length;j+=3){const g=ids.slice(j,j+3),qs=g.flatMap(id=>porCir[id]),area=qs.reduce((s,q)=>s+q.nw*tuArea(q.d.mm,co),0),nw=qs.reduce((s,q)=>s+q.nw,0),f=nw<3?(nw===1?.53:.31):.4;
        let k=TU_TUBO[tipo].a.findIndex(x=>x*f>=area);if(k<0)k=TU_DIAM.length-1;metros[k]=(metros[k]||0)+m;g.forEach(id=>{grupo[id]=Math.max(grupo[id]||1,g.length);});}}}
  return {metros,grupo};}
function tuCalc(st){
  const C=st.casa,co=tbCo(st.sup.norma),tipo=st.sup.tubo==='emt'?'emt':'pvc',R=plRutas(st),cir=[],tubos={},cables={},curvas={},term={},union={},cajas={},piezas=[],comp=!!(C&&C.comp);let grupo={};
  const suma=(o,k,v)=>{if(v)o[k]=(o[k]||0)+v;};
  plCircs(st).forEach((d,i)=>{const r=R.find(x=>x.d===d),cond=tuCond(d),n=cond.fase+cond.neutro+cond.tierra;
    /* tramos: {m: metros, n: conductores, curvas, ret: es retorno de interruptor} */
    const tramos=r&&r.n?r.tramos:d.len&&(d.loads||[]).length?[{m:d.len,curvas:2}]:[];if(!tramos.length)return;
    let tm=0,mayor=0;
    for(const t of tramos){const w=t.w||cond,nw=Object.values(w).reduce((a,b)=>a+b,0),k=tuDiam(tipo,d.mm,nw,co),m=t.m*1.1;
      mayor=Math.max(mayor,k);tm+=m;
      /* lo horizontal se puede compartir; las bajadas van solas */
      let solo=m;if(comp&&t.a){const h=plDist(t.a,t.b)*1.1;solo=Math.max(0,m-h);piezas.push({d,t,nw});}suma(tubos,k,solo);suma(curvas,k,t.curvas);suma(term,k,2);if(!comp)suma(union,k,Math.max(0,Math.ceil(m/3)-1));
      for(const c in w)suma(cables,d.mm+'|'+(c==='fase'?tuColor(d,co):c),(m+.6)*w[c]);
      suma(cajas,'paso',Math.floor(t.m/15));}
    cir.push({d,tag:'Q'+(i+1),n,k:mayor,m:Math.ceil(tm),plano:!!(r&&r.n)});});
  if(comp){const G=tuCompartir(piezas,tipo,co);grupo=G.grupo;for(const k in G.metros)suma(tubos,k,G.metros[k]*1.1);for(const k in tubos)suma(union,k,Math.max(0,Math.ceil(tubos[k]/3)-1));}
  if(C)for(const p of C.pts)suma(cajas,p.t==='luz'?'oct':p.t==='equipo'?'cuad':'rect',1);
  /* soportes a la vista: PVC cada 0,9 m; EMT cada 3 m más uno junto a cada caja (NEC 352.30 y 358.30, por verificar) */
  const abraz={};if(C&&C.vista)for(const k in tubos)abraz[k]=tipo==='pvc'?Math.ceil(tubos[k]/.9):Math.ceil(tubos[k]/3)+(term[k]||0);
  return {tipo,co,cir,tubos,cables,curvas,term,union,cajas,abraz,grupo};}
function tuBom(st,add){
  const U=tuCalc(st),T=TU_TUBO[U.tipo].n,L=st.sup.legs||1,porMm={};
  for(const k in U.cables){const [mm,c]=k.split('|');(porMm[mm]=porMm[mm]||[]).push([c,Math.ceil(U.cables[k])]);}
  Object.keys(porMm).map(Number).sort((a,b)=>a-b).forEach(mm=>{const v=porMm[mm],col={'fase negra':'negro','fase roja':'rojo',neutro:U.co?'blanco':'neutro',tierra:U.co?'verde':'tierra',fases:L>2?'am/az/rojo':'negro+rojo',viajero:'viajeros'};
    add('cab'+mm,`Cable ${U.co?'THHN/THWN ':''}${tbLab(mm,st.sup.norma)}: ${v.map(x=>`${col[x[0]]||x[0]} ${x[1]}`).join(' · ')}`,v.reduce((a,x)=>a+x[1],0),'m');});
  const ord=o=>Object.keys(o).map(Number).sort((a,b)=>a-b);
  ord(U.tubos).forEach(k=>add(`tubo-${U.tipo}-${k}`,`Tubo ${T} ${TU_DIAM[k]} (tramos de 3 m)`,Math.ceil(U.tubos[k]/3)));
  ord(U.curvas).forEach(k=>add(`curva-${U.tipo}-${k}`,`Curva 90° ${T} ${TU_DIAM[k]}`,U.curvas[k]));
  ord(U.union).forEach(k=>add(`union-${U.tipo}-${k}`,`Unión ${T} ${TU_DIAM[k]}`,U.union[k]));
  ord(U.term).forEach(k=>add(`term-${U.tipo}-${k}`,`Terminal o conector a caja ${T} ${TU_DIAM[k]}`,U.term[k]));
  ord(U.abraz).forEach(k=>add(`abraz-${U.tipo}-${k}`,`Abrazadera ${TU_DIAM[k]} con chazo y tornillo`,U.abraz[k]));
  if(st.casa&&st.casa.vista&&Object.keys(U.tubos).length)add('naranja','Pintura o cinta naranja para marcar la tubería a la vista (rollo)',1);
  const nc=Object.values(U.cajas).reduce((a,b)=>a+b,0);if(nc){add('resorte','Conector de resorte para empalmes (estimado)',nc*3);add('cinta','Cinta aislante (rollo, estimado)',Math.max(1,Math.ceil(nc/10)));}
  const mat=U.tipo==='emt'?'metálica':'PVC';
  if(U.cajas.rect)add('caja-r',`Caja rectangular ${mat} (toma e interruptor)`,U.cajas.rect);
  if(U.cajas.oct)add('caja-o',`Caja octagonal ${mat} (salida de luz)`,U.cajas.oct);
  if(U.cajas.cuad)add('caja-c',`Caja cuadrada ${mat} con tapa (equipo fijo)`,U.cajas.cuad);
  if(U.cajas.paso)add('caja-p',`Caja de paso ${mat} con tapa (tramos de más de 15 m)`,U.cajas.paso);}
