/* ---------- alimentación y solar: vista sencilla del tablero (para entender; el cableado completo está en energia-frente.js) ---------- */
const EN_COLV={pos:'#dc2626',neg:'#111827',fase:'#b45309',pe:'#16a34a'};
function enTablero(st,R){
  const c=R.c,items=[],wires=[],W=1000;
  if(!R.L.length)return {w:W,h:80,s:'<text x="14" y="44" font-size="15" fill="#475569">Agrega cargas para ver el tablero.</text>'};
  const txt=(x,y,t,o)=>{o=o||{};return `<text x="${x}" y="${y}" text-anchor="${o.a||'middle'}" font-size="${o.s||11}" font-weight="${o.b||600}" fill="${o.c||'#0f172a'}">${esc(t)}</text>`;};
  const dev=(o)=>{items.push(o);return o;};
  const wire=(a,b,col,y,w)=>{if(a&&b)wires.push({a,b,col,y,w:w||3});};
  const top=d=>[d.x+d.w/2,d.y],bot=d=>[d.x+d.w/2,d.y+d.h],at=(d,f,arriba)=>[d.x+d.w*f,arriba?d.y:d.y+d.h];
  const inv=R.hayInv||R.sys==='inyeccion'&&!!R.inv,sep=R.pv&&R.pv.reg&&!R.integ&&R.sys!=='inyeccion';
  /* equipos grandes */
  const reg=sep?dev({k:'caja',x:50,y:110,w:210,h:140,col:'#7c3aed',t:'Controlador MPPT',l:[`${R.pv.nreg>1?R.pv.nreg+' × ':''}${R.pv.reg} A · ${R.vbat} V`,`entrada ≤ ${R.pv.vmax} V`],i:'Carga las baterías con los paneles sin sobrecargarlas.'}):null;
  const iv=inv?dev({k:'caja',x:330,y:110,w:280,h:140,col:'#2563eb',t:R.sys==='inyeccion'?'Inversor a red':R.integ?'Inversor híbrido':R.invCarga?'Inversor / cargador':'Inversor',l:[`${enN(R.inv)} W · ${c.vac} V AC`,R.integ?'MPPT y cargador incluidos':R.sys==='inyeccion'?'se apaga si no hay red':'onda senoidal pura'],i:'Convierte la corriente de la batería o de los paneles en corriente de enchufe.'}):null;
  const ppoe=R.dc.filter(x=>x.l.tipo==='poe'),p12=R.dc.filter(x=>x.l.tipo==='dc12'),q=a=>a.reduce((s,x)=>s+x.l.q,0);
  const poe=ppoe.length?dev({k:'poe',x:670,y:104,w:280,h:66,col:'#0891b2',t:'Switch PoE',l:[`${q(ppoe)} puerto(s) · ${R.vbat} V de entrada`],n:Math.min(12,Math.max(4,q(ppoe))),i:'Da energía y datos a las cámaras o antenas por el cable de red.'}):null;
  const cv=p12.length?dev({k:'caja',x:670,y:poe?190:110,w:280,h:poe?60:100,col:'#0f766e',t:R.vbat!==12?'Convertidor DC-DC a 12 V':'Regulador 12 V',l:[`${q(p12)} salida(s) de 12 V`],i:'Entrega 12 V estables a los equipos de corriente continua.'}):null;
  /* riel 1: corriente continua */
  let x=50;const mod=(y,o,w)=>{const d=dev({k:'mod',x,y,w:w||64,h:96,...o});x+=d.w+10;return d;};
  let sf,sec,dps,brc,fm,sb,barP,barN,dcf;
  if(R.pv){
    if(R.pv.np>2)sf=mod(330,{t:'Fusibles',l:[`${R.pv.np} × gPV`],i:'Un fusible por cada rama de paneles: protege si una rama falla.'},70);
    sec=mod(330,{t:'Seccion.',l:['Solar DC',`${enUp(EN_FUS,R.pv.Isc*1.56)} A`],sw:1,i:'Interruptor para desconectar los paneles antes de trabajar.'});
    dps=mod(330,{t:'DPS DC',l:[`${Math.ceil(R.pv.Voc/100)*100} V`],col:'#f59e0b',i:'Protege de rayos y picos que entran por los paneles. Va a tierra.'});}
  x+=16;
  if(R.bat){
    if(sep){const f=R.cab.find(k=>k.n.startsWith('Controlador'));brc=mod(330,{t:'Breaker',l:['Control.',f?f.prot+' A':''],sw:1,i:'Protege el cable entre el controlador y la batería.'});}
    fm=mod(330,{t:'Fusible',l:['Batería',`${enUp(EN_FUS,R.bat.Imax*1.25)} A`],col:'#dc2626',i:'El más importante: corta si hay un corto en la batería. Va pegado al borne positivo.'});
    sb=mod(330,{t:'Seccion.',l:['Batería'],sw:1,i:'Corta la batería para hacer mantenimiento.'});
    barP=dev({k:'barra',x,y:332,w:130,h:34,col:EN_COLV.pos,t:'Barra +',i:'Punto común de los positivos.'});barN=dev({k:'barra',x,y:392,w:130,h:34,col:EN_COLV.neg,t:'Barra −',i:'Punto común de los negativos.'});x+=142;
    if(R.dc.length)dcf=mod(330,{t:'Fusibles',l:['Salidas DC',`${R.dc.length} grupo(s)`],i:'Un fusible por salida: si un cable se daña, no se apaga todo.'},Math.min(110,W-40-x));
  }
  /* riel 2: corriente alterna */
  x=50;let br,dpa,chg,tr,bi,dif,bc;
  const iac=R.cab.find(k=>k.n.startsWith('Inversor')),A=iac?iac.prot:16;
  if(R.conRed&&(inv||R.bat)){br=mod(490,{t:'Breaker',l:['Red',A+' A'],sw:1,i:'Entrada de la energía de la red (Celsia u otro).'});dpa=mod(490,{t:'DPS AC',l:['Red'],col:'#f59e0b',i:'Protege de picos que llegan por la red. Va a tierra.'});}
  if(R.bat&&R.conRed&&!R.invCarga)chg=mod(490,{t:'Cargador',l:['AC → DC',R.cargador+' A'],i:'Carga las baterías con la energía de la red.'},90);
  if(inv){x+=16;bi=mod(490,{t:'Breaker',l:['Inversor',A+' A'],sw:1,i:'Protege la salida del inversor.'});
    if(R.tr)tr=mod(490,{k:'sel',t:R.tr==='ats'?'ATS':R.tr==='manual'?'1-0-2':'Bypass',l:R.tr==='ats'?['automática']:['1 inv · 2 red'],i:R.tr==='ats'?'Cambia sola entre la red y el inversor.':'Perilla para escoger de dónde salen las cargas: 1 inversor, 0 apagado, 2 red directa.'},100);
    if(R.sys!=='inyeccion'){dif=mod(490,{t:'Diferenc.',l:['30 mA','tipo A'],sw:1,col:'#16a34a',i:'Corta la luz si hay una fuga que puede electrocutar.'},76);
      bc=mod(490,{t:'Breaker',l:['Cargas',A+' A'],sw:1,i:'Salida hacia el tablero de las cargas.'});}}
  /* baterías: cada fila es una rama en serie */
  const bats=[];let by=640,ocultas=0;
  if(R.bat){const ramas=Math.min(4,R.bat.par),ns=Math.min(8,R.bat.serie),bw=Math.min(150,(W-200)/ns-24);ocultas=R.bat.par-ramas;
    for(let p=0;p<ramas;p++){const f=[];for(let s=0;s<ns;s++)f.push(dev({k:'bat',x:100+s*(bw+24),y:by+p*108,w:bw,h:78,t:'Batería',l:[R.bat.unidad],i:'Guarda la energía. Todas deben ser iguales y de la misma fecha.'}));bats.push(f);}
    by+=ramas*108;}
  const H=Math.max(by+70,R.bat?0:660),peY=H-42;
  /* cableado */
  const pvIn=[sec?sec.x+sec.w/2:80,58];
  if(R.pv){const first=sf||sec;wire(pvIn,top(first),EN_COLV.pos,300);wire([pvIn[0]+14,58],at(dps,.7,true),EN_COLV.neg,292);if(sf)wire(at(sf,.7,false),at(sec,.3,false),EN_COLV.pos,444);
    wire(at(sec,.7,true),at(dps,.3,true),EN_COLV.pos,316);
    const dest=reg||iv;if(dest){wire(at(sec,.5,false),at(dest,.2,false),EN_COLV.pos,276);wire(at(dps,.8,true),at(dest,.3,false),EN_COLV.neg,284);}wire(at(dps,.5,false),[dps.x+dps.w/2,peY],EN_COLV.pe,450,2);}
  if(reg&&brc){wire(at(reg,.75,false),top(brc),EN_COLV.pos,268);wire(at(brc,.5,false),at(barP,.15,false),EN_COLV.pos,450);}
  if(R.bat){
    bats.forEach((f,p)=>{const a=f[0],z=f[f.length-1],yy=a.y+39;
      wires.push({pts:[[a.x,yy],[72,yy],[72,610],[fm.x+fm.w/2,610],[fm.x+fm.w/2,fm.y+fm.h]],col:EN_COLV.pos,w:4});
      wires.push({pts:[[z.x+z.w,yy],[W-60,yy],[W-60,620],[barN.x+barN.w/2,620],[barN.x+barN.w/2,barN.y+barN.h]],col:EN_COLV.neg,w:4});
      for(let s=1;s<f.length;s++)wires.push({pts:[[f[s-1].x+f[s-1].w,yy],[f[s].x,yy]],col:EN_COLV.neg,w:4});});
    wire(at(fm,.5,true),at(sb,.5,true),EN_COLV.pos,314);wire(at(sb,.5,false),at(barP,.35,false),EN_COLV.pos,438);
    if(iv){wire(at(barP,.6,true),at(iv,.6,false),EN_COLV.pos,300,4);wire(at(barN,.9,true),at(iv,.75,false),EN_COLV.neg,288,4);}
    if(dcf){wire(at(barP,.85,true),top(dcf),EN_COLV.pos,316);const d=cv||poe;if(d)wire(at(dcf,.7,true),[d.x+d.w*.8,d.y+d.h],EN_COLV.pos,296);if(cv&&poe)wire([dcf.x+dcf.w*.3,dcf.y],[poe.x+12,poe.y+poe.h],EN_COLV.pos,278,2);}}
  if(br){wire([br.x+br.w/2,578],bot(br),EN_COLV.fase);wire(at(br,.5,true),at(dpa,.5,true),EN_COLV.fase,478);wire(at(dpa,.5,false),[dpa.x+dpa.w/2,peY],EN_COLV.pe,600,2);
    if(chg){wire(at(br,.75,true),at(chg,.5,true),EN_COLV.fase,470);wire(at(chg,.8,true),at(barP,.05,false),EN_COLV.pos,464);}
    if(tr)wire(at(br,.3,true),at(tr,.75,true),EN_COLV.fase,456);
    if(iv&&R.invCarga&&R.sys!=='inyeccion')wire(at(br,.65,true),at(iv,.08,false),EN_COLV.fase,462);
    if(R.sys==='inyeccion'&&bi)wire(at(br,.65,true),at(bi,.7,true),EN_COLV.fase,468);}
  if(iv&&bi){wire(at(iv,.9,false),at(bi,.35,true),EN_COLV.fase,482);
    if(tr){wire(at(bi,.5,false),at(tr,.25,false),EN_COLV.fase,598);wire(at(tr,.5,false),at(dif,.5,false),EN_COLV.fase,604);}else if(dif)wire(at(bi,.5,false),at(dif,.5,false),EN_COLV.fase,598);
    if(dif){wire(at(dif,.5,true),at(bc,.5,true),EN_COLV.fase,474);wire(at(bc,.5,false),[bc.x+bc.w/2,578],EN_COLV.fase);}}
  /* dibujo */
  let s=`<rect x="20" y="70" width="${W-40}" height="${H-90}" rx="14" fill="#e5e7eb" stroke="#475569" stroke-width="3"/><rect x="32" y="82" width="${W-64}" height="${H-114}" rx="8" fill="#f8fafc" stroke="#cbd5e1"/>`;
  const riel=(y,t)=>`<rect x="40" y="${y+38}" width="${W-80}" height="20" fill="#cbd5e1" stroke="#94a3b8"/>${txt(W-48,y-6,t,{a:'end',s:11,c:'#64748b'})}`;
  if(R.pv||R.bat)s+=riel(330,'CORRIENTE CONTINUA (DC)');
  if(br||bi)s+=riel(490,'CORRIENTE ALTERNA (AC)');
  if(R.pv){const n=Math.min(8,R.pv.n);for(let i=0;i<n;i++){const px=pvIn[0]+40+i*48;s+=`<rect x="${px}" y="12" width="42" height="44" rx="3" fill="#1e3a8a" stroke="#f59e0b" stroke-width="2"/><path d="M${px+14} 12v44M${px+28} 12v44M${px} 27h42M${px} 41h42" stroke="#60a5fa" stroke-width="1"/>`;}
    s+=txt(pvIn[0]+52+n*48,38,`${R.pv.n} panel(es) · ${R.pv.np} × ${R.pv.ns} en serie`,{a:'start',s:12});}
  wires.forEach(w=>{const pts=w.pts||(w.y===undefined?[w.a,w.b]:[w.a,[w.a[0],w.y],[w.b[0],w.y],w.b]);
    s+=`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${w.col}" stroke-width="${w.w}" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>`;});
  items.forEach((d,n)=>{const cx=d.x+d.w/2;let g='';
    if(d.k==='caja'){g=`<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="10" fill="#fff" stroke="${d.col}" stroke-width="2.5"/><rect x="${d.x}" y="${d.y}" width="${d.w}" height="26" rx="10" fill="${d.col}"/>`+txt(cx,d.y+18,d.t,{c:'#fff',s:13,b:700})+d.l.map((t,i)=>txt(cx,d.y+(d.h<80?44:52)+i*20,t,{s:12})).join('')+(d.h>110?`<rect x="${cx-46}" y="${d.y+d.h-44}" width="92" height="24" rx="4" fill="#0f172a"/><circle cx="${cx-30}" cy="${d.y+d.h-32}" r="4" fill="#4ade80"/>`+txt(cx+10,d.y+d.h-28,'encendido',{c:'#86efac',s:10}):'');}
    else if(d.k==='poe'){g=`<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="6" fill="#1f2937" stroke="${d.col}" stroke-width="2"/>`+txt(cx,d.y+18,d.t+' · '+d.l[0],{c:'#fff',s:12});
      for(let i=0;i<d.n;i++)g+=`<rect x="${d.x+14+i*((d.w-28)/d.n)}" y="${d.y+32}" width="${(d.w-28)/d.n-5}" height="18" rx="2" fill="#0b1220" stroke="#67e8f9"/>`;}
    else if(d.k==='barra'){g=`<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="5" fill="#b45309" stroke="${d.col}" stroke-width="2.5"/>`;for(let i=0;i<5;i++)g+=`<circle cx="${d.x+16+i*24.5}" cy="${d.y+d.h/2}" r="5" fill="#fde68a" stroke="#78350f"/>`;g+=txt(d.x+d.w+4,d.y+d.h/2+4,d.t.slice(-1),{a:'start',s:16,b:700,c:d.col});}
    else if(d.k==='bat'){g=`<rect x="${d.x}" y="${d.y+8}" width="${d.w}" height="${d.h-8}" rx="8" fill="#166534" stroke="#052e16" stroke-width="2"/><rect x="${d.x+10}" y="${d.y}" width="18" height="10" fill="#dc2626"/><rect x="${d.x+d.w-28}" y="${d.y}" width="18" height="10" fill="#111827"/>`+txt(d.x+19,d.y+28,'+',{c:'#fff',s:16,b:700})+txt(d.x+d.w-19,d.y+28,'−',{c:'#fff',s:16,b:700})+txt(cx,d.y+50,d.t,{c:'#fff',s:13,b:700})+txt(cx,d.y+66,d.l[0],{c:'#dcfce7',s:11});}
    else{g=`<rect x="${d.x}" y="${d.y}" width="${d.w}" height="${d.h}" rx="6" fill="#fff" stroke="${d.col||'#334155'}" stroke-width="2"/><rect x="${d.x}" y="${d.y}" width="${d.w}" height="7" fill="${d.col||'#334155'}"/>`+txt(cx,d.y+22,d.t,{s:11,b:700});
      if(d.k==='sel')g+=`<circle cx="${cx}" cy="${d.y+48}" r="17" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/><path d="M${cx} ${d.y+48}l-9 -11" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/>`;
      else if(d.sw)g+=`<rect x="${cx-9}" y="${d.y+30}" width="18" height="28" rx="3" fill="#e2e8f0" stroke="#334155"/><rect x="${cx-7}" y="${d.y+32}" width="14" height="12" rx="2" fill="#334155"/>`;
      else g+=`<rect x="${cx-13}" y="${d.y+32}" width="26" height="22" rx="3" fill="#f1f5f9" stroke="#64748b"/><circle cx="${cx}" cy="${d.y+43}" r="4" fill="${d.col||'#64748b'}"/>`;
      g+=d.l.map((t,i)=>txt(cx,d.y+(d.l.length>1?74:80)+i*14,t,{s:10.5,c:'#334155'})).join('');}
    s+=`<g class="enit" data-i="${n}" tabindex="0" role="button" aria-label="${esc(d.t+': '+d.i)}" style="cursor:pointer"><title>${esc(d.i)}</title>${g}</g>`;});
  if(br)s+=txt(br.x,594,'↑ viene de la red',{a:'start',s:11,c:'#b45309'});
  if(bc)s+=txt(bc.x+bc.w/2,594,'↓ a las cargas',{s:11,c:'#b45309'});
  if(R.sys==='inyeccion'&&br)s+=txt(br.x+150,594,'↕ tablero de la casa',{a:'start',s:11,c:'#b45309'});
  if(ocultas>0)s+=txt(W/2,by+4,`+ ${ocultas} rama(s) de baterías iguales en paralelo`,{s:12});
  s+=`<rect x="50" y="${peY}" width="200" height="10" fill="${EN_COLV.pe}"/>`+txt(258,peY+9,'Barra de tierra → varilla',{a:'start',s:11,c:'#166534'});
  let lx=40;[['pos','DC +'],['neg','DC −'],['fase','AC fase'],['pe','Tierra']].forEach(([k,t])=>{s+=`<rect x="${lx}" y="${H-12}" width="24" height="5" fill="${EN_COLV[k]}"/>`+txt(lx+30,H-6,t,{a:'start',s:11});lx+=110;});
  s+=txt(W-24,H-6,'Guía sin escala: no se dibujan el neutro ni todos los negativos.',{a:'end',s:11,c:'#64748b'});
  return {w:W,h:H+4,s,items};}
