/* ---------- tablero: cortocircuito, fases y balance, carga de diseño (NTC 2050 Art. 220) y acometida ----------
   Todo es una estimación de prediseño: no reemplaza el cálculo y la firma de un profesional habilitado. */
const TB_AWGX=[['#14',2.08,20],['#12',3.31,25],['#10',5.26,35],['#8',8.37,50],['#6',13.3,65],['#4',21.2,85],['#3',26.7,100],['#2',33.6,115],['#1',42.4,130],['#1/0',53.5,150],['#2/0',67.4,175],['#3/0',85,200],['#4/0',107,230]]; /* Cu 75 °C, Tabla 310.15(B)(16) */
const TB_MARCAS=['Genérica','Schneider Electric','ABB','Siemens','Legrand','Eaton','Luminex'];
const TB_UBIC={int:['Interior seco','IP41'],hum:['Interior húmedo (cocina, lavadero, garaje)','IP54'],ext:['Exterior','IP65']};
/* color del conductor de fase según la fase (RETIE para Colombia; IEC en el otro modo) */
function tbFaseCol(sup,fa){const L=sup.legs||1;if(sup.norma==='co')return (L>=3?['#eab308','#2563eb','#dc2626']:['#1f2937','#b91c1c'])[fa%Math.max(1,L)]||'#1f2937';return ['#6b3410','#1f2937','#6b7280'][fa%3];}
const tbFaseNom=(L,fa,p)=>p===2?(L===2?'L1–L2':['L1–L2','L2–L3','L1–L3'][fa%3]):'L'+(fa%Math.max(1,L)+1);
/* corriente por fase: devuelve la de cada fase y la del neutro (cargas lineales) */
function tbLegs(cir,S,key){const L=Math.max(1,S.sup.legs||1);key=key||'I';
  if(L<2)return {leg:[cir.reduce((a,c)=>a+(c[key]||0),0)],n:0,L:1};
  const leg=Array(L).fill(0),one=Array(L).fill(0);
  cir.forEach(c=>{const I=c[key]||0,d=c.d;if(d.p===2){const [a,b]=L===2?[0,1]:[[0,1],[1,2],[0,2]][d.fa%3];leg[a]+=I;leg[b]+=I;}else{const a=d.fa%L;leg[a]+=I;one[a]+=I;}});
  const n=L===2?Math.abs(one[0]-one[1]):Math.sqrt(Math.max(0,one[0]**2+one[1]**2+one[2]**2-one[0]*one[1]-one[1]*one[2]-one[0]*one[2]));
  return {leg,n,L};}
const tbItot=(cir,S,key)=>Math.max(0,...tbLegs(cir,S,key).leg);
/* corriente de cortocircuito disponible en el tablero (A): la que escribe la persona o la que sale del transformador */
function tbIscA(sup){if(sup.isc>0)return sup.isc*1000;if(sup.trkva>0){const vll=tbVll(sup.v,sup),z=sup.trz>0?sup.trz:4;return sup.trkva*1000/((sup.legs>=3?Math.sqrt(3):1)*vll*(z/100));}return 0;}
/* verificaciones por circuito que dependen del sistema: cortocircuito, arranque, fases y diferencial */
function tbCirExtra(S,cir,rcds){
  const Isc=tbIscA(S.sup),L=S.sup.legs||1,MG={B:5,C:10,D:20};
  cir.forEach(c=>{const d=c.d,m=c.msgs;c.isc=Isc;
    if(Isc>0){if(d.ka*1000<Isc)m.push({k:'bad',t:`Poder de corte insuficiente: el breaker corta ${String(d.ka).replace('.',',')} kA y el cortocircuito disponible en el tablero es ${r1(Isc/1000)} kA. Usa uno de mayor poder de corte.`});
      const R=2*(d.len||0)*TB_RHO/d.mm;c.imin=c.V/(c.V/Isc+R);c.ims=(MG[d.c]||10)*d.in;
      if(c.imin<c.ims)m.push({k:'warn',t:`Un cortocircuito al final del cable daría solo ${r1(c.imin)} A y el disparo instantáneo del breaker ${d.c}${d.in} puede pedir hasta ${c.ims} A: tardaría en disparar. Acorta el recorrido, sube la sección o usa curva B.`});}
    if(c.ist&&d.c!=='D'&&c.ist>(TB_CURVAS[d.c]||5)*d.in)m.push({k:'warn',t:`Arranque de motor: la corriente de arranque estimada (${r1(c.ist)} A) pasa de ${(TB_CURVAS[d.c]||5)*d.in} A, el mínimo del disparo instantáneo de la curva ${d.c}. Puede disparar al arrancar: usa curva ${d.c==='B'?'C':'D'}.`});
    if(L>1){const rc=c.rc;if(rc){
        if(d.p===2&&!rc.ll)m.push({k:'bad',t:`Circuito entre fases detrás del diferencial ${rc.name}, que es de fase y neutro: el diferencial dispararía. Usa un diferencial "entre fases" para este circuito.`});
        else if(d.p===1&&rc.ll)m.push({k:'bad',t:`Circuito de fase y neutro detrás del diferencial ${rc.name}, que es entre fases: dispararía. Muévelo a un diferencial de fase y neutro.`});
        else if(d.p===1&&rc.fa%L!==d.fa%L)m.push({k:'bad',t:`Este circuito está en la fase L${d.fa%L+1} pero su diferencial ${rc.name} está en la L${rc.fa%L+1}: la corriente de ida y de vuelta no pasa por el mismo diferencial y dispararía siempre.`});}}
    if(/dormitorio|alcoba|habitaci/i.test(d.name))m.push({k:'info',t:'Dormitorio: la NTC 2050 (basada en NEC 210.12) pide protección contra arcos (AFCI) en los circuitos de dormitorios. Verifica si tu edición la exige.'});
    c.st=m.some(x=>x.k==='bad')?'bad':m.some(x=>x.k==='warn')?'warn':'ok';});}
/* verificaciones del tablero completo */
function tbGenExtra(S,cir,rr,main,all,mm){
  const sup=S.sup,L=sup.legs||1,fs=tbLegs(cir,S,'I'),Isc=tbIscA(sup);
  if(L>1){const mx=Math.max(...fs.leg),mn=Math.min(...fs.leg),desb=mx>0?(mx-mn)/mx*100:0;
    if(desb>15&&mx>5)mm.push({k:'warn',t:`Las fases están desbalanceadas (${fs.leg.map((v,i)=>'L'+(i+1)+' '+r1(v)+' A').join(' · ')}; ${Math.round(desb)} %). Reparte los circuitos de fase y neutro entre las fases o usa "Balancear fases".`});}
  if(!Isc)mm.push({k:'info',t:'Falta la corriente de cortocircuito disponible: escríbela (o los datos del transformador) en "Datos y cálculo" para verificar el poder de corte y el disparo instantáneo.'});
  else if(main&&main.ka*1000<Isc)mm.push({k:'bad',t:`El interruptor general corta ${String(main.ka).replace('.',',')} kA y el cortocircuito disponible es ${r1(Isc/1000)} kA: no alcanza.`});
  if(main){const vals=cir.map(c=>c.d.in);const alto=cir.filter(c=>c.d.in*1.6>main.in);
    if(alto.length&&cir.length>1)mm.push({k:'info',t:`Selectividad: ${alto.length} circuito(s) tienen un breaker (${Math.max(...vals)} A) con menos de 1,6 veces de diferencia con el general (${main.in} A). Ante una falla podría disparar el general en vez del breaker del circuito.`});
    if(main.in>63&&all.some(d=>d.k!=='main'))mm.push({k:'warn',t:`El general es de ${main.in} A: el peine de conexión estándar es de 63 A. Alimenta con barra o borneras de al menos ${main.in} A.`});}
  if(all.some(d=>d.k==='spd'))mm.push({k:'info',t:'El protector de sobretensión necesita su propio breaker o fusible de respaldo (según el fabricante, típicamente 2P de 40 A curva C o menor) y conductores cortos y rectos.'});
  {const tot=S.rows.reduce((a,r)=>a+r.mods,0),usado=all.reduce((a,d)=>a+tbMods(d),0),libre=tot-usado;
   if(tot&&libre/tot<.2)mm.push({k:'warn',t:`Solo queda ${Math.max(0,Math.round(libre/tot*100))} % del riel libre (${Math.max(0,libre)} de ${tot} módulos). La buena práctica es dejar 20 % o más para ampliaciones.`});}
  {const d=tbDemanda(S,cir,main);if(d&&main){if(d.I>main.in)mm.push({k:'bad',t:`La carga de diseño según la NTC 2050 Art. 220 (${r1(d.I)} A) es mayor que el general (${main.in} A). Sube el general a ${d.main} A o reduce cargas.`});
     const ac=tbAcom(S,d,main);if(ac&&ac.dvf!==null&&ac.dvf+Math.max(0,...cir.map(c=>c.dv.p))>5)mm.push({k:'warn',t:`Caída de tensión total (alimentador ${fx(ac.dvf,1)} % + circuito más largo ${fx(Math.max(...cir.map(c=>c.dv.p)),1)} %) pasa del 5 % recomendado.`});}}
  return fs;}
/* carga de diseño de una vivienda (NTC 2050 Art. 220, método estándar): devuelve las filas y la corriente de la acometida */
function tbDemanda(S,cir,main){
  if(!(S.sup.area>0))return null;
  const all=[];cir.forEach(c=>c.d.loads.forEach(l=>all.push({n:l.n,VA:l.w*l.q/(l.pf||1),W:l.w*l.q,q:l.q})));
  const sum=f=>all.filter(f).reduce((a,l)=>a+l.VA,0),has=f=>all.some(f);
  const range=l=>/horno|estufa|cocina el[eé]ctr/i.test(l.n),ac=l=>/aire acond/i.test(l.n),fixed=l=>/ducha|calentador|cargador|bomba/i.test(l.n),lav=l=>/lavadora/i.test(l.n);
  const area=S.sup.area,rows=[],lt=area*32,small=3000,laun=has(lav)?1500:0,gen=lt+small+laun,gd=Math.min(gen,3000)+Math.max(0,Math.min(gen,120000)-3000)*.35+Math.max(0,gen-120000)*.25;
  rows.push([`Iluminación y tomas generales: ${fm(area)} m² × 32 VA/m²`,lt,'220.12']);rows.push(['Circuitos de pequeños aparatos (2 × 1500 VA)',small,'220.52(A)']);if(laun)rows.push(['Circuito de lavandería',laun,'220.52(B)']);
  rows.push(['Demanda de lo anterior: 3000 VA al 100 % y el resto al 35 %',gd,'220.42']);
  const rk=all.filter(range),nR=rk.reduce((a,l)=>a+l.q,0),kW=rk.reduce((a,l)=>a+l.W,0)/1000;let rd=0;
  if(nR){const r=kW/nR,i=Math.min(nR,10)-1;let cl;
    if(r>=8.75){const t=[8,11,14,17,20,21,22,23,24,25];rd=(nR<=10?t[nR-1]:25+(nR-10))*1000;if(r>12)rd+=rd*.05*Math.ceil(r-12);cl='columna C';}
    else{const A=[80,75,70,66,62,59,56,53,51,49],B=[80,65,55,50,45,43,40,36,35,34];rd=kW*1000*(r<3.5?A[i]:B[i])/100;cl=r<3.5?'columna A':'columna B';}
    rows.push([`Cocina eléctrica: ${nR} aparato(s), ${r1(kW)} kW (${cl})`,rd,'220.55']);}
  const fx2=all.filter(fixed),nf=fx2.reduce((a,l)=>a+l.q,0),fd=fx2.reduce((a,l)=>a+l.VA*(/cargador/i.test(l.n)?1.25:1),0)*(nf>=4?.75:1);if(fx2.length)rows.push([`Aparatos fijos (ducha, calentador, cargador, bomba): ${nf}${nf>=4?' · 75 %':''}`,fd,'220.53']);
  const acd=sum(ac);if(acd)rows.push(['Aire acondicionado (100 %)',acd,'220.60']);
  const VA=gd+rd+fd+acd,L=S.sup.legs||1,vll=tbVll(S.sup.v,S.sup),I=VA/(L>=3?Math.sqrt(3)*vll:L===2?vll:S.sup.v);
  return {rows,VA,I,main:(S.sup.norma==='co'?TB_INCO.concat([150,175,200]):TB_IN.concat([125,160,200])).find(x=>x>=I)||200};}
/* acometida: conductor de fase, neutro y tierra (Cu 75 °C) y caída de tensión del alimentador */
function tbAcom(S,dem,main){
  const I=Math.max(dem?dem.I:0,main?main.in:0);if(!(I>0))return null;
  const a=TB_AWGX.find(x=>x[2]>=I)||TB_AWGX[TB_AWGX.length-1],i=TB_AWGX.indexOf(a);
  const g=i<=7?'#8':i<=9?'#6':i<=11?'#4':'#2';
  const Lm=S.sup.lacom||0,vll=tbVll(S.sup.v,S.sup),L=S.sup.legs||1,dvf=Lm>0?((L>=3?Math.sqrt(3):2)*Lm*I*TB_RHO/a[1])/(L>=2?vll:S.sup.v)*100:null;
  return {I,fase:a[0],neutro:a[0],tierra:g,dvf};}
/* reparte fases: cada diferencial con sus circuitos es un bloque; se asigna al la fase menos cargada */
function tbAutoBalance(S){
  const L=S.sup.legs||1;if(L<2)return false;const R=tbCalc(S),leg=Array(L).fill(0),units=[],pr=L===2?[[0,1]]:[[0,1],[1,2],[0,2]];
  R.rcds.forEach(r=>{const cs=R.cir.filter(c=>c.rc===r.d);units.push({rcd:r.d,two:!!r.d.ll,cs:cs.map(c=>c.d),I:cs.reduce((a,c)=>a+c.I,0)});});
  R.cir.filter(c=>!c.rc).forEach(c=>units.push({rcd:null,two:c.d.p===2,cs:[c.d],I:c.I}));
  units.sort((a,b)=>b.I-a.I).forEach(u=>{
    if(u.two){let b=0,bm=1e9;pr.forEach((q,k)=>{const t=leg.slice();t[q[0]]+=u.I;t[q[1]]+=u.I;const m=Math.max(...t)*1000+t.reduce((a,x)=>a+x,0)+k*.001;if(m<bm){bm=m;b=k;}});
      leg[pr[b][0]]+=u.I;leg[pr[b][1]]+=u.I;if(u.rcd)u.rcd.fa=b;u.cs.forEach(d=>{d.fa=b;});}
    else{let m=0;for(let i=1;i<L;i++)if(leg[i]<leg[m])m=i;leg[m]+=u.I;if(u.rcd)u.rcd.fa=m;u.cs.forEach(d=>{d.fa=m;});}});
  return true;}

/* ---------- tablero existente: se arma desde una tabla (CSV, Excel pegado o texto) ----------
   columnas: nombre ; polos ; amperios ; curva ; calibre ; largo (m) ; potencia (W) ; fase (opcional) */
function tbCalibre(txt,nor){
  const t=String(txt||'').trim().toLowerCase().replace(',','.');if(!t)return 0;
  const m=t.match(/(\d+(?:\.\d+)?)(?:\s*\/\s*0)?/);if(!m)return 0;
  const areas=tbAreas(nor);let a=0;
  if(/mm/.test(t))a=+m[1];
  else if(/\/0|0\s*awg|aught/.test(t)&&+m[1]===1)a=53.5;
  else{const g=Math.round(+m[1]),w=TB_AWGX.find(x=>x[0]==='#'+g);if(w)a=w[1];else a=+m[1];}
  if(!(a>0))return 0;return areas.reduce((b,x)=>Math.abs(x-a)<Math.abs(b-a)?x:b,areas[0]);}
function tbDesdeCsv(name,inst,text,o){
  o=o||{};const st=blankTablero(name,inst),co=o.norma!=='iec';st.sup.norma=co?'co':'iec';
  const sis=TB_SIS[o.sis]?o.sis:'co240',sp=TB_SIS[sis];st.sup.sis=sis;st.sup.v=sp[0];st.sup.vll=sp[1];st.sup.legs=sp[3];
  st.sup.area=Math.max(0,+o.area||0);st.sup.isc=Math.max(0,+o.isc||0);
  const nor=st.sup.norma,L=sp[3],lines=String(text||'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean).slice(0,120);
  const sep=lines.some(l=>l.includes(';'))?';':lines.some(l=>l.includes('\t'))?'\t':',';
  const rows=lines.map(l=>l.split(sep).map(c=>c.trim().replace(/^"|"$/g,''))).filter(r=>r[0]);
  if(rows.length&&!/\d/.test(rows[0][1]||'')&&!/\d/.test(rows[0][2]||''))rows.shift();   /* encabezado */
  const mk=[],bad=[];
  rows.forEach((r,i)=>{
    const nm=r[0].slice(0,60),p=/2/.test(r[1]||'')?2:1,w=Math.max(0,parseFloat(String(r[6]||'').replace(/\./g,'').replace(',','.'))||0),
      cv=['B','C','D'].includes((r[3]||'').toUpperCase())?(r[3]||'').toUpperCase():'C',len=Math.min(500,Math.max(0,parseFloat(String(r[5]||'').replace(',','.'))||10)),
      mm=tbCalibre(r[4],nor),fa=Math.max(0,Math.min(2,(parseInt(String(r[7]||'').replace(/\D/g,''),10)||1)-1));
    let In=parseFloat(String(r[2]||'').replace(',','.'))||0;
    if(!(In>0)){const I=w/(p===2?tbVll(st.sup.v,st.sup):st.sup.v);In=tbInMin(I*1.25,nor)||16;}
    const lst=tbInList(nor);In=lst.reduce((b,x)=>Math.abs(x-In)<Math.abs(b-In)?x:b,lst[0]);
    if(!mm)bad.push(`Línea ${i+1} (${nm}): no entendí el calibre; puse el mínimo recomendado, revísalo.`);
    mk.push({nm,p,In,cv,len,mm,w,fa});});
  const mkd=(k,fn)=>{const d=tbNewDev(st,k);d.up='';if(fn)fn(d);st.devs.push(d);return d;};
  const Imax=mk.reduce((a,x)=>a+(x.w/(x.p===2?tbVll(st.sup.v,st.sup):st.sup.v)),0)*st.sup.kd;
  const lst=co?TB_INCO:TB_IN.concat([125]),main=mkd('main',d=>{d.in=+o.main>0?+o.main:(lst.find(x=>x>=Math.max(Imax,32))||125);});mkd('spd');
  const grp={n:null,l:null},cn={n:0,l:0};let nl=0;const rc=[];
  mk.forEach(x=>{const g=x.p===2&&L>1?'l':'n';
    if(!grp[g]||cn[g]>=(L>2&&g==="n"?3:5)){grp[g]=mkd('rcd',d=>{d.name='Diferencial '+(rc.length+1)+(g==='l'?' (entre fases)':'');d.ma=30;d.ty='A';d.ll=g==='l';d.fa=g==='l'?0:(nl++)%Math.max(L,1);d.in=[25,40,63,80,100,125].find(y=>y>=main.in)||125;});rc.push(grp[g]);cn[g]=0;}
    const r=grp[g];cn[g]++;
    const d=mkd('mcb',d=>{d.name=x.nm;d.p=x.p;d.in=x.In;d.c=x.cv;d.len=x.len;d.up=r.id;d.fa=L>1?(x.fa<L?x.fa:r.fa):0;if(L>1&&r.fa!==undefined&&!r.ll)d.fa=r.fa;if(x.p===2)d.v=tbVll(st.sup.v,st.sup);
      d.loads=x.w>0?[{id:uid(),n:x.nm,w:x.w,q:1,pf:1,on:true}]:[];});
    const V=x.p===2?tbVll(st.sup.v,st.sup):st.sup.v,I=x.w/V;
    d.mm=x.mm||tbCableMin(d,I,d.in,V,st.sup.temp,nor)||tbAreas(nor)[1];});
  /* acomodar en rieles de 18 módulos */
  st.rows=[{id:uid(),mods:18,ids:[]}];const used=r=>r.ids.reduce((a,id)=>a+tbMods(tbDev(st,id)),0);
  st.devs.forEach(d=>{let r=st.rows[st.rows.length-1];if(used(r)+tbMods(d)>r.mods){r={id:uid(),mods:18,ids:[]};st.rows.push(r);}r.ids.push(d.id);});
  const out=normTablero(st);if(L>1&&!rows.some(r=>r[7]))tbAutoBalance(out);out.meta.sub='Tablero existente (datos importados)';
  return {st:out,bad};}
