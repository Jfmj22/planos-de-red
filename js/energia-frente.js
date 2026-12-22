/* ---------- alimentación y solar: plano de cableado sobre la vista de frente del gabinete ---------- */
/* Cada conductor tiene su propio carril: en las canaletas (entre filas) y en los ductos laterales. Así ningún cable tapa a otro. */
const EN_COL={pos:'#dc2626',neg:'#111827',fase:'#b45309',neu:'#ffffff',pe:'#16a34a'};
const EN_COLN={pos:'DC positivo (+)',neg:'DC negativo (−)',fase:'AC fase (L)',neu:'AC neutro (N)',pe:'Tierra'};
const EN_PASO=14,EN_SLOT=30;
function enFrente(st,R){
  const c=R.c;
  if(!R.L.length)return {w:1000,h:80,items:[],cables:[],s:'<text x="14" y="44" font-size="15" fill="#475569">Agrega cargas para ver el plano de cableado.</text>'};
  const txt=(x,y,t,o)=>{o=o||{};return `<text x="${x}" y="${y}" text-anchor="${o.a||'middle'}" font-size="${o.s||11}" font-weight="${o.b||600}" fill="${o.c||'#0f172a'}">${esc(t)}</text>`;};
  const rows=[],W_=[],row=n=>rows[n]||(rows[n]=[]);
  const dev=(r,o)=>{const d={w:76,h:112,k:'mod',top:[],bot:[],r,l:[],...o};row(r).push(d);return d;};
  /* un extremo es [aparato, lado 't'|'b', nombre del borne] */
  const wire=(a,b,col,cal)=>{if(a[0]&&b[0])W_.push({a,b,col,cal:cal||''});};
  const cab=n=>{const k=R.cab.find(x=>x.n.startsWith(n));return k?k.nom:'';};
  const cal=(I,f,L,V,dv)=>enCable(I,f||I*1.25,L,V,dv).nom;
  const inv=R.hayInv||R.sys==='inyeccion'&&!!R.inv,iny=R.sys==='inyeccion',sep=!!(R.pv&&R.pv.reg&&!R.integ&&!iny);
  const gPV=cab('Paneles'),gBat=cab('Baterías'),gCtl=cab('Controlador'),gAC=cab('Inversor')||'12 AWG',PE='10 AWG';
  /* fila 0: fuera del gabinete */
  const pan=R.pv?dev(0,{k:'pan',w:200,h:70,t:'Paneles solares',l:[`${R.pv.np} rama(s) × ${R.pv.ns} en serie`],i:`${R.pv.n} paneles. Los cables salen de la caja combinadora de las ramas.`}):null;
  /* fila 1: equipos grandes */
  const reg=sep?dev(1,{k:'caja',w:200,h:104,col:'#7c3aed',t:'Controlador MPPT',l:[`${R.pv.nreg>1?R.pv.nreg+' × ':''}${R.pv.reg} A · ${R.vbat} V`],i:'Carga las baterías con los paneles sin sobrecargarlas.'}):null;
  const iv=inv?dev(1,{k:'caja',w:250,h:104,col:'#2563eb',t:iny?'Inversor a red':R.integ?'Inversor híbrido':R.invCarga?'Inversor / cargador':'Inversor',l:[`${enN(R.inv)} W · ${c.vac} V AC`],i:'Convierte la corriente de la batería o de los paneles en corriente de enchufe.'}):null;
  const ppoe=R.dc.filter(x=>x.l.tipo==='poe'),p12=R.dc.filter(x=>x.l.tipo==='dc12'),q=a=>a.reduce((s,x)=>s+x.l.q,0);
  const poe=ppoe.length?dev(1,{k:'caja',w:190,h:104,col:'#0891b2',t:'Switch PoE',l:[`${q(ppoe)} puerto(s) · entra ${R.vbat} V`,'Sale por cable de red (Cat6)'],i:'Da energía y datos a las cámaras o antenas por el cable de red.'}):null;
  const cv=p12.length?dev(1,{k:'caja',w:190,h:104,col:'#0f766e',t:R.vbat!==12?'Convertidor a 12 V':'Regulador 12 V',l:[`${q(p12)} salida(s) de 12 V`],i:'Entrega 12 V estables a los equipos de corriente continua.'}):null;
  /* fila 2: riel de corriente continua */
  let sf,sec,dps,brc,fm,sb,barP,barN,dcf;
  if(R.pv){
    if(R.pv.np>2)sf=dev(2,{t:'Fusibles',l:[`${R.pv.np} × gPV`],i:'Un fusible por rama de paneles.'});
    sec=dev(2,{t:'Seccion.',l:['Solar DC',`${enUp(EN_FUS,R.pv.Isc*1.56)} A`],sw:1,i:'Desconecta los paneles antes de trabajar. Corta los dos polos.'});
    dps=dev(2,{t:'DPS DC',l:[`${Math.ceil(R.pv.Voc/100)*100} V`],col:'#f59e0b',i:'Protege de rayos y picos que entran por los paneles.'});}
  if(R.bat){
    if(sep)brc=dev(2,{t:'Breaker',l:['Control.',(R.cab.find(k=>k.n.startsWith('Controlador'))||{}).prot+' A'],sw:1,i:'Protege el cable entre el controlador y la batería.'});
    fm=dev(2,{t:'Fusible',l:['Batería',`${enUp(EN_FUS,R.bat.Imax*1.25)} A`],col:'#dc2626',i:'Corta si hay un corto en la batería. Va pegado al borne positivo.'});
    sb=dev(2,{t:'Seccion.',l:['Batería'],sw:1,i:'Corta la batería para hacer mantenimiento.'});
    barP=dev(2,{k:'barra',w:120,h:96,col:EN_COL.pos,t:'Barra +',i:'Punto común de los positivos.'});barN=dev(2,{k:'barra',w:120,h:96,col:EN_COL.neg,t:'Barra −',i:'Punto común de los negativos.'});
    if(poe||cv)dcf=dev(2,{t:'Fusibles',l:['Salidas DC'],i:'Un fusible por salida: si un cable se daña, no se apaga todo.'});}
  /* fila 3: riel de corriente alterna */
  let br,dpa,chg,bi,tr,dif,bc,dpo;
  const A=(R.cab.find(k=>k.n.startsWith('Inversor'))||{}).prot||16;
  if(!iny&&R.conRed&&(inv||R.bat)){br=dev(3,{t:'Breaker',l:['Red',A+' A'],sw:1,i:'Entrada de la energía de la red.'});dpa=dev(3,{t:'DPS AC',l:['Red'],col:'#f59e0b',i:'Protege de picos que llegan por la red.'});}
  if(R.bat&&R.conRed&&!R.invCarga)chg=dev(3,{t:'Cargador',l:['AC → DC',R.cargador+' A'],w:86,i:'Carga las baterías con la energía de la red.'});
  if(inv){bi=dev(3,{t:'Breaker',l:['Inversor',A+' A'],sw:1,i:'Protege la salida del inversor.'});
    if(iny)dpo=dev(3,{t:'DPS AC',l:['Salida'],col:'#f59e0b',i:'Protege el inversor de picos que llegan por la red.'});
    if(R.tr)tr=dev(3,{k:'sel',w:96,t:R.tr==='ats'?'ATS':R.tr==='manual'?'1-0-2':'Bypass',l:R.tr==='ats'?['automática']:['1 inv · 2 red'],i:'Escoge de dónde salen las cargas: inversor o red.'});
    if(!iny){dif=dev(3,{t:'Diferenc.',l:['30 mA','tipo A'],sw:1,col:'#16a34a',i:'Corta la luz si hay una fuga que puede electrocutar.'});
      bc=dev(3,{t:'Breaker',l:['Cargas',A+' A'],sw:1,i:'Salida hacia el tablero de las cargas.'});}}
  /* baterías: una fila por rama */
  let r=4;const bats=[];let ocultas=0;
  if(R.bat){const ramas=Math.min(4,R.bat.par),ns=Math.min(8,R.bat.serie);ocultas=R.bat.par-ramas;
    for(let p=0;p<ramas;p++,r++){const f=[];for(let s=0;s<ns;s++)f.push(dev(r,{k:'bat',w:130,h:76,t:'Batería',l:[R.bat.unidad],i:'Guarda la energía. Todas deben ser iguales y de la misma fecha.'}));bats.push(f);}}
  /* última fila: llegadas, salidas y tierra */
  const red=br?dev(r,{k:'ext',w:130,h:56,t:'Red pública',l:[c.vac+' V · medidor'],i:'Acometida desde el medidor.'}):null;
  const sal=inv?dev(r,{k:'ext',w:160,h:56,t:iny?'Tablero de la casa':'Salida a las cargas',l:['Tablero de cargas AC'],i:'Hacia el tablero donde están los breakers de cada circuito.'}):null;
  const dcl=R.dc.filter(x=>x.l.tipo==='dc12').length?dev(r,{k:'ext',w:150,h:56,t:'Equipos 12 V',l:[`${q(p12)} equipo(s)`],i:p12.map(x=>`${x.l.n}: ${x.txt}, ${x.l.dist} m`).join(' · ')}):null;
  const gnd=dev(r,{k:'tierra',w:170,h:40,t:'Barra de tierra',i:'Todo lo verde llega aquí y de aquí a la varilla de puesta a tierra.'});

  /* ----- conexiones ----- */
  const dest=reg||iv;
  if(pan){const gf=cal(c.panel.isc*1.56,enUp(EN_FUS,c.panel.isc*1.56),c.lpv,R.pv.Vmp,2);
    if(sf){wire([pan,'b','+'],[sf,'t','+'],'pos',gf);wire([sf,'b','+'],[sec,'t','+'],'pos',gPV);}else wire([pan,'b','+'],[sec,'t','+'],'pos',gPV);
    wire([pan,'b','−'],[sec,'t','−'],'neg',gPV);
    wire([sec,'b','+'],[dest,'b','PV+'],'pos',gPV);wire([sec,'b','−'],[dest,'b','PV−'],'neg',gPV);
    wire([sec,'b','+'],[dps,'t','+'],'pos',gPV);wire([sec,'b','−'],[dps,'t','−'],'neg',gPV);
    wire([dps,'b','PE'],[gnd,'t','PE'],'pe',PE);wire([pan,'b','PE'],[gnd,'t','PE'],'pe','8 AWG');}
  if(R.bat){
    if(sep){wire([reg,'b','BAT+'],[brc,'t','1'],'pos',gCtl);wire([brc,'b','2'],[barP,'b','+'],'pos',gCtl);wire([reg,'b','BAT−'],[barN,'t','−'],'neg',gCtl);}
    bats.forEach(f=>{wire([f[0],'t','+'],[fm,'b','1'],'pos',gBat);wire([f[f.length-1],'t','−'],[barN,'b','−'],'neg',gBat);
      for(let s=1;s<f.length;s++)wire([f[s-1],'t','−'],[f[s],'t','+'],'neg',gBat);});
    wire([fm,'t','2'],[sb,'t','1'],'pos',gBat);wire([sb,'b','2'],[barP,'b','+'],'pos',gBat);
    if(iv&&!iny){wire([barP,'t','+'],[iv,'b','BAT+'],'pos',gBat);wire([barN,'t','−'],[iv,'b','BAT−'],'neg',gBat);}
    if(dcf){const P=R.Pdc/.95,I=P/R.vbat,f=enUp(EN_FUS,I*1.5),g=cal(I,f,2,R.vbat,2);
      wire([barP,'t','+'],[dcf,'t','1'],'pos',g);
      [poe,cv].forEach(d=>{if(!d)return;wire([dcf,'t','2'],[d,'b','IN+'],'pos',g);wire([barN,'t','−'],[d,'b','IN−'],'neg',g);});
      if(cv&&dcl){const gs=p12.map(x=>x.txt).sort((a,b)=>(EN_CAL.findIndex(z=>z[1]===b))-(EN_CAL.findIndex(z=>z[1]===a)))[0];wire([cv,'b','OUT+'],[dcl,'t','+'],'pos',gs);wire([cv,'b','OUT−'],[dcl,'t','−'],'neg',gs);}}}
  const par=(a,sa,na,b,sb_,nb,g)=>{wire([a,sa,na+'L'],[b,sb_,nb+'L'],'fase',g);wire([a,sa,na+'N'],[b,sb_,nb+'N'],'neu',g);};
  if(br){par(red,'t','',br,'b','',gAC);par(br,'t','',dpa,'t','',gAC);
    if(tr)par(br,'t','',tr,'t','2·',gAC);
    if(chg){par(br,'t','',chg,'t','',gAC);const g=cal(R.cargador,0,2,R.vbat,2);wire([chg,'b','+'],[barP,'b','+'],'pos',g);wire([chg,'b','−'],[barN,'b','−'],'neg',g);}
    if(iv&&R.invCarga)par(br,'t','',iv,'b','IN·',gAC);
    wire([dpa,'b','PE'],[gnd,'t','PE'],'pe',PE);}
  if(inv&&bi){par(iv,'b','OUT·',bi,'t','',gAC);
    if(iny){par(bi,'b','',sal,'t','',gAC);par(bi,'b','',dpo,'t','',gAC);wire([dpo,'b','PE'],[gnd,'t','PE'],'pe',PE);}
    else{if(tr){par(bi,'b','',tr,'t','1·',gAC);par(tr,'b','',dif,'t','',gAC);}else par(bi,'b','',dif,'t','',gAC);
      par(dif,'b','',bc,'t','',gAC);par(bc,'b','',sal,'t','',gAC);}}
  if(sal)wire([sal,'t','PE'],[gnd,'t','PE'],'pe',PE);
  if(reg)wire([reg,'b','PE'],[gnd,'t','PE'],'pe',PE);
  if(iv)wire([iv,'b','PE'],[gnd,'t','PE'],'pe',PE);

  /* ----- posiciones ----- */
  const filas=rows.filter(Boolean),idx=new Map();filas.forEach((f,i)=>f.forEach((d,j)=>{d.fi=i;idx.set(d,j);}));
  W_.forEach((w,i)=>{w.n=i+1;[[w.a,w.b],[w.b,w.a]].forEach(([e,o])=>{e[0][e[1]==='t'?'top':'bot'].push({w,e,o:o[0]});});});
  filas.forEach(f=>f.forEach(d=>{d.w=Math.max(d.w,d.top.length*EN_SLOT+16,d.bot.length*EN_SLOT+16);}));
  const GAP=34,anchoF=f=>f.reduce((a,d)=>a+d.w,0)+GAP*(f.length-1),ancho=Math.max(900,...filas.map(anchoF));
  /* canal i = canaleta encima de la fila i */
  const can=e=>e[0].fi+(e[1]==='b'?1:0),lanes=Array.from({length:filas.length+1},()=>0),der=w=>w.col==='fase'||w.col==='neu'||w.col==='pe';
  let nL=0,nR=0;W_.forEach(w=>{const a=can(w.a),b=can(w.b);w.ca=a;w.cb=b;w.la=lanes[a]++;if(a!==b){w.lb=lanes[b]++;w.duct=der(w)?nR++:nL++;}});
  const M=26+nL*EN_PASO,MR=26+nR*EN_PASO,W=Math.round(M+ancho+MR+40),x0=20+M;
  const chY=[],chH=lanes.map((n,i)=>(i===0?0:34+n*EN_PASO));let y=i0();function i0(){return 24;}
  filas.forEach((f,i)=>{chY[i]=y;y+=chH[i];let x=x0+(ancho-anchoF(f))/2;const h=Math.max(...f.map(d=>d.h));f.forEach(d=>{d.x=Math.round(x);d.y=Math.round(y+(h-d.h)/2);x+=d.w+GAP;});y+=h;});
  chY[filas.length]=y;y+=chH[filas.length]||0;const H=Math.round(y+62);
  /* bornes: ordenados hacia donde va cada cable, para que se crucen menos */
  const usados=chH.map(()=>[]);
  filas.forEach(f=>f.forEach(d=>['top','bot'].forEach(s=>{const a=d[s];if(!a.length)return;a.sort((p,q_)=>(p.o.x+p.o.w/2)-(q_.o.x+q_.o.w/2)||p.w.n-q_.w.n);
    const paso=d.w/a.length,ch=d.fi+(s==='bot'?1:0);a.forEach((t,i)=>{let px=Math.round(d.x+paso*(i+.5)),k=0;while(usados[ch].some(u=>Math.abs(u-px)<6)&&k++<8)px+=6;usados[ch].push(px);
      t.e.px=px;t.e.py=s==='top'?d.y:d.y+d.h;});})));
  const carril=(ch,l)=>chY[ch]+22+l*EN_PASO;
  W_.forEach(w=>{const a=w.a,b=w.b,ya=carril(w.ca,w.la);
    if(w.ca===w.cb)w.pts=[[a.px,a.py],[a.px,ya],[b.px,ya],[b.px,b.py]];
    else{const dx=der(w)?W-20-MR+22+w.duct*EN_PASO:20+M-22-w.duct*EN_PASO,yb=carril(w.cb,w.lb);w.pts=[[a.px,a.py],[a.px,ya],[dx,ya],[dx,yb],[b.px,yb],[b.px,b.py]];}});

  /* ----- dibujo ----- */
  const gab=filas.filter(f=>f[0].k!=='pan'&&!f.some(d=>d.k==='tierra'));
  let s='';
  if(gab.length){const i1=filas.indexOf(gab[0]),top=chY[i1]+2,bot=chY[filas.length-1]+8;s+=`<rect x="10" y="${top}" width="${W-20}" height="${bot-top}" rx="14" fill="#f8fafc" stroke="#475569" stroke-width="3"/>`+txt(24,top+16,'GABINETE',{a:'start',s:11,c:'#475569',b:700});}
  [2,3].forEach(n=>{const f=rows[n];if(!f)return;const yy=Math.min(...f.map(d=>d.y));s+=`<rect x="${x0-14}" y="${yy+38}" width="${ancho+28}" height="20" fill="#cbd5e1" stroke="#94a3b8"/>`+txt(x0-12,yy-6,n===2?'RIEL DC':'RIEL AC',{a:'start',s:11,c:'#64748b',b:700});});
  const et=[];
  W_.forEach(w=>{const p=w.pts.map(v=>v.join(',')).join(' '),ancho_=w.col==='pe'?2.6:3.4,l=`fill="none" stroke-linejoin="round" points="${p}"`;
    s+=`<g class="enw" data-n="${w.n}"><polyline ${l} stroke="#fff" stroke-width="${ancho_+5}"/>`+(w.col==='neu'?`<polyline ${l} stroke="#475569" stroke-width="${ancho_+2}"/><polyline ${l} stroke="#fff" stroke-width="${ancho_-.6}"/>`:`<polyline ${l} stroke="${EN_COL[w.col]}" stroke-width="${ancho_}"/>`)+`<polyline ${l} stroke="transparent" stroke-width="12" style="cursor:pointer"/></g>`;
    [w.a,w.b].forEach(e=>{const up=e[1]==='t',yy=e.py+(up?-11:11);
      et.push(`<g class="enw" data-n="${w.n}" style="cursor:pointer"><circle cx="${e.px}" cy="${yy}" r="8.5" fill="#fff" stroke="${w.col==='neu'?'#475569':EN_COL[w.col]}" stroke-width="2"/>${txt(e.px,yy+3.4,w.n,{s:9.5,b:700})}</g>`);});});
  const items=[];
  filas.forEach(f=>f.forEach(d=>{const n=items.push(d)-1,cx=d.x+d.w/2;let g='';
    if(d.k==='caja')g=`<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="10" fill="#fff" stroke="${d.col}" stroke-width="2.5"/><rect x="${d.x}" y="${d.y+22}" width="${d.w}" height="24" fill="${d.col}"/>`+txt(cx,d.y+39,d.t,{c:'#fff',s:13,b:700})+d.l.map((t,i)=>txt(cx,d.y+64+i*16,t,{s:11.5})).join('');
    else if(d.k==='pan'){g=`<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="6" fill="#1e3a8a" stroke="#f59e0b" stroke-width="2.5"/>`;for(let i=1;i<5;i++)g+=`<path d="M${d.x+i*d.w/5} ${d.y}v${d.h}" stroke="#3b82f6"/>`;g+=txt(cx,d.y+26,d.t,{c:'#fff',s:13,b:700})+txt(cx,d.y+44,d.l[0],{c:'#dbeafe',s:11});}
    else if(d.k==='barra')g=`<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="6" fill="#b45309" stroke="${d.col}" stroke-width="3"/>`+txt(cx,d.y+62,d.t,{c:'#fff',s:14,b:700});
    else if(d.k==='bat')g=`<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="8" fill="#166534" stroke="#052e16" stroke-width="2"/>`+txt(cx,d.y+42,d.t,{c:'#fff',s:13,b:700})+txt(cx,d.y+60,d.l[0],{c:'#dcfce7',s:11});
    else if(d.k==='ext')g=`<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="8" fill="#0f172a"/>`+txt(cx,d.y+30,d.t,{c:'#fff',s:12.5,b:700})+txt(cx,d.y+46,d.l[0],{c:'#cbd5e1',s:10.5});
    else if(d.k==='tierra')g=`<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="5" fill="#16a34a"/>`+txt(cx,d.y+25,d.t+' → varilla',{c:'#fff',s:12,b:700});
    else{g=`<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="6" fill="#fff" stroke="${d.col||'#334155'}" stroke-width="2"/>`+txt(cx,d.y+32,d.t,{s:11,b:700});
      if(d.k==='sel')g+=`<circle cx="${cx}" cy="${d.y+55}" r="14" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/><path d="M${cx} ${d.y+55}l-8 -9" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>`;
      else if(d.sw)g+=`<rect x="${cx-8}" y="${d.y+40}" width="16" height="28" rx="3" fill="#e2e8f0" stroke="#334155"/><rect x="${cx-6}" y="${d.y+42}" width="12" height="11" rx="2" fill="#334155"/>`;
      else g+=`<rect x="${cx-12}" y="${d.y+42}" width="24" height="22" rx="3" fill="#f1f5f9" stroke="#64748b"/><circle cx="${cx}" cy="${d.y+53}" r="4" fill="${d.col||'#64748b'}"/>`;
      g+=d.l.map((t,i)=>txt(cx,d.y+(d.l.length>1?81:86)+i*12,t,{s:10,c:'#334155'})).join('');}
    /* nombre de cada borne, por dentro del aparato */
    [['top',11],['bot',-4]].forEach(([k,dy])=>d[k].forEach(t=>{const yy=(k==='top'?d.y:d.y+d.h)+dy+(k==='top'?8:-6);g+=txt(t.e.px,yy,t.e[2],{s:8.5,b:700,c:['caja','mod','sel'].includes(d.k)?'#475569':'#fff'});}));
    s+=`<g class="enit" data-i="${n}" tabindex="0" role="button" aria-label="${esc(d.t+': '+d.i)}" style="cursor:pointer"><title>${esc(d.i)}</title>${g}</g>`;}));
  s+=et.join('');
  if(ocultas>0)s+=txt(W/2,H-36,`+ ${ocultas} rama(s) de baterías iguales, conectadas en paralelo igual que las dibujadas`,{s:12});
  let lx=20;Object.entries(EN_COLN).forEach(([k,t])=>{s+=`<rect x="${lx}" y="${H-19}" width="28" height="8" fill="${EN_COL[k]}" stroke="${k==='neu'?'#475569':'none'}"/>`+txt(lx+34,H-11,t,{a:'start',s:11});lx+=145;});
  s+=txt(W-20,H-11,'Sin escala. Cada número es un cable de la tabla de conexiones.',{a:'end',s:11,c:'#64748b'});
  const nom=e=>`${e[0].t}${e[0].l[0]&&e[0].k==='mod'?' '+e[0].l[0]:''} · ${e[2]}`;
  const cables=W_.map(w=>({n:w.n,de:nom(w.a),a:nom(w.b),col:EN_COLN[w.col],cal:w.cal,ids:[items.indexOf(w.a[0]),items.indexOf(w.b[0])]}));
  return {w:W,h:H,s,items,cables};}
