/* ---------- tablero eléctrico: hojas del PDF / PNG (portada, unifilar, memoria, materiales, acta) ---------- */
const TBF='Inter, Segoe UI, Arial, sans-serif';
const tbCut=(s,n)=>{s=String(s==null?'':s);return s.length>n?s.slice(0,n-1)+'…':s;};
/* tabla: cols [{h,w,al}], rows [[...]]; devuelve {s,h} */
function tbTabla(x,y,cols,rows,o){o=o||{};const rh=o.rh||25,W=cols.reduce((a,c)=>a+c.w,0);let s=`<rect x="${x}" y="${y}" width="${W}" height="${rh}" fill="#0f172a"/>`,cx=x;
  cols.forEach(c=>{s+=`<text x="${c.al==='end'?cx+c.w-8:cx+8}" y="${y+rh*.68}" font-size="11" font-weight="700" fill="#fff" text-anchor="${c.al||'start'}">${esc(c.h)}</text>`;cx+=c.w;});
  rows.forEach((r,i)=>{const yy=y+rh*(i+1);s+=`<rect x="${x}" y="${yy}" width="${W}" height="${rh}" fill="${r.hl?'#fef9c3':i%2?'#f8fafc':'#fff'}" stroke="#e2e8f0"/>`;cx=x;
    cols.forEach((c,j)=>{s+=`<text x="${c.al==='end'?cx+c.w-8:cx+8}" y="${yy+rh*.67}" font-size="11.5" ${r.b?'font-weight="700" ':''}fill="#0f172a" text-anchor="${c.al||'start'}">${esc(tbCut(r[j],Math.max(4,Math.floor(c.w/6.4))))}</text>`;cx+=c.w;});});
  return {s,h:rh*(rows.length+1)};}
function tbRotulo(M,pg,tot,asunto){const x=40,y=1060-96,W=1600,c=[x,x+300,x+820,x+1260];
  let s=`<rect x="${x}" y="${y}" width="${W}" height="68" fill="#fff" stroke="#0f172a" stroke-width="1.5"/><line x1="${x}" y1="${y+34}" x2="${x+W}" y2="${y+34}" stroke="#94a3b8"/>`;
  [c[1],c[2],c[3],x+W-110].forEach(v=>{s+=`<line x1="${v}" y1="${y}" x2="${v}" y2="${y+68}" stroke="#94a3b8"/>`;});
  const cell=(cx,cy,k,v)=>`<text x="${cx+10}" y="${cy+12}" font-size="8.5" font-weight="600" fill="#64748b">${k}</text><text x="${cx+10}" y="${cy+27}" font-size="12" font-weight="600" fill="#0f172a">${esc(tbCut(v,52))}</text>`;
  s+=cell(c[0],y,'CLIENTE',M.inst||'—')+cell(c[1],y,'OBRA / PROYECTO',M.proj||M.title)+cell(c[2],y,'RESPONSABLE TÉCNICO',M.elab||'—')+cell(c[0],y+34,'DIRECCIÓN',M.dir||'—')+cell(c[1],y+34,'ASUNTO',asunto)+cell(c[2],y+34,'FECHA · CÓDIGO',(M.fecha||'—')+' · '+M.code+' Rev. '+M.rev);
  s+=`<text x="${x+W-55}" y="${y+22}" text-anchor="middle" font-size="8.5" font-weight="600" fill="#64748b">HOJA</text><text x="${x+W-55}" y="${y+48}" text-anchor="middle" font-size="16" font-weight="700" fill="#0f172a">${pg}/${tot}</text>`;return s;}
function tbPageWrap(M,n,tot,title,body,asunto,mod){return {w:1680,h:1060,s:`<svg xmlns="http://www.w3.org/2000/svg" width="1680" height="1060" viewBox="0 0 1680 1060" font-family="${TBF}"><rect width="1680" height="1060" fill="#fff"/>
  <rect x="40" y="30" width="1600" height="1000" fill="none" stroke="#0f172a" stroke-width="1.5"/>
  <text x="64" y="68" font-size="12" font-weight="700" fill="#0f172a">${n}. ${esc(title)}</text><text x="1616" y="68" text-anchor="end" font-size="12" font-weight="700" fill="#2563eb">Amperia · ${mod||'Tablero'}</text><line x1="64" y1="78" x2="1616" y2="78" stroke="#0f172a"/>
  ${body}${tbRotulo(M,n,tot,asunto||title)}</svg>`};}
/* esquema unifilar con símbolos IEC 60617: medidor, general, diferenciales, termomagnéticos, cargas, tierra, y cuadro alineado debajo */
const tbPE=mm=>mm<=16?mm:mm<=35?16:mm/2;
const tbN=v=>String(v).replace('.',',');
function tbSymBreaker(x,y,poles,bad){const c=bad?'#b91c1c':'#0f172a';
  let s=`<g stroke="${c}" stroke-width="1.7" fill="none" stroke-linecap="round"><line x1="${x}" y1="${y}" x2="${x}" y2="${y+16}"/><line x1="${x}" y1="${y+44}" x2="${x}" y2="${y+62}"/><line x1="${x}" y1="${y+44}" x2="${x-13}" y2="${y+19}"/>`;
  s+=`<line x1="${x-4.5}" y1="${y+11.5}" x2="${x+4.5}" y2="${y+20.5}"/><line x1="${x+4.5}" y1="${y+11.5}" x2="${x-4.5}" y2="${y+20.5}"/>`;
  s+=`<path d="M${x-8.8} ${y+30}l4.5 -2.6 2.6 4.5 -4.5 2.6z" fill="#fff" stroke-width="1.2"/>`;
  for(let i=0;i<poles;i++)s+=`<line x1="${x-5}" y1="${y+4-i*0}" x2="${x+5}" y2="${y-2}" stroke-width="1.2" transform="translate(0 ${i*5})"/>`;
  return s+'</g>';}
function tbSymToroid(x,y){return `<g stroke="#0f172a" stroke-width="1.6" fill="none"><circle cx="${x}" cy="${y}" r="9" fill="#fff"/><line x1="${x}" y1="${y-22}" x2="${x}" y2="${y+22}"/></g><path d="M${x-9.5} ${y-26}V${y-4}" stroke="#0f172a" stroke-width="1.1" stroke-dasharray="3 2" fill="none" transform="translate(-6 0)"/><text x="${x-16}" y="${y-28}" font-size="8" font-weight="700" fill="#0f172a">IΔ</text>`;}
function tbSymLoad(x,y,name){const n=name.toLowerCase();let s='<g stroke="#0f172a" stroke-width="1.6" fill="#fff">';
  if(/ilum|luz|l[aá]mpar|bombill/.test(n))s+=`<circle cx="${x}" cy="${y+13}" r="12"/><path d="M${x-8.5} ${y+4.5}l17 17M${x+8.5} ${y+4.5}l-17 17" fill="none"/>`;
  else if(/toma|enchufe/.test(n))s+=`<circle cx="${x}" cy="${y+13}" r="12"/><path d="M${x-12} ${y+13}h24M${x} ${y+13}v12" fill="none"/><path d="M${x-12} ${y+13}a12 12 0 0 1 24 0z" fill="#0f172a"/>`;
  else if(/ducha|calent|horno|estufa|plancha|herv/.test(n))s+=`<rect x="${x-15}" y="${y+4}" width="30" height="18" rx="1"/><path d="M${x-9} ${y+13}h3l2-5 4 10 4-10 2 5h3" fill="none" stroke-width="1.2"/>`;
  else if(/aire|bomba|lavad|motor|nevera|ventil/.test(n))s+=`<circle cx="${x}" cy="${y+13}" r="12.5"/><text x="${x}" y="${y+18.5}" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a" stroke="none">M</text>`;
  else s+=`<rect x="${x-14}" y="${y+3}" width="28" height="20" rx="2"/><path d="M${x-14} ${y+23}L${x+14} ${y+3}" fill="none" stroke-width="1"/>`;
  return s+'</g>';}
function tbWrap(t,n){const w=String(t).split(/\s+/),o=[''];w.forEach(x=>{if((o[o.length-1]+' '+x).trim().length>n&&o[o.length-1])o.push(x);else o[o.length-1]=(o[o.length-1]+' '+x).trim();});if(o.length>3){o.length=3;o[2]=tbCut(o[2],n);}return o;}
function tbUnifilar(st,R){
  const cw=98,LW=124,X0=LW+40,gap=40,F=TBF;
  const groups=[],direct=R.cir.filter(c=>!c.rc||c.rc.v);if(direct.length)groups.push({r:null,cs:direct});R.rcds.forEach(r=>{groups.push({r,cs:R.cir.filter(c=>c.rc===r.d)});});
  const Y={top:26,kwh:92,main:132,bus:244,rcd:262,gbus:376,cb:398,cab:470,load:604,pe:716,tab:748};
  let x=X0;const gx=groups.map(g=>{const w=Math.max(1,g.cs.length)*cw,o={g,x0:x,w};x+=w+gap;return o;});
  const spd=st.devs.find(d=>d.k==='spd'),span0=gx.length?gx[0].x0+cw/2:X0,span1=gx.length?gx[gx.length-1].x0+gx[gx.length-1].w-cw/2:X0;
  const xm=Math.max(X0+90,(span0+span1)/2),W=Math.max(span1+cw/2+(spd?120:30),xm+260,760);
  let s='';
  /* acometida, medidor y general */
  s+=`<text x="${xm+22}" y="${Y.top+14}" font-size="12" font-weight="700" fill="#0f172a">ACOMETIDA ${tbAcomTxt(st.sup)}</text><text x="${xm+22}" y="${Y.top+29}" font-size="10" fill="#475569">Desde la red del operador</text>`;
  s+=`<path d="M${xm} ${Y.top+4}v26" stroke="#0f172a" stroke-width="1.8"/><path d="M${xm-6} ${Y.top+22}l6 8 6-8" fill="#0f172a"/>`;
  s+=`<line x1="${xm}" y1="${Y.top+30}" x2="${xm}" y2="${Y.kwh-16}" stroke="#0f172a" stroke-width="1.8"/><circle cx="${xm}" cy="${Y.kwh}" r="16" fill="#fff" stroke="#0f172a" stroke-width="1.7"/><text x="${xm}" y="${Y.kwh+4}" text-anchor="middle" font-size="11" font-weight="700" fill="#0f172a">kWh</text><text x="${xm+26}" y="${Y.kwh+4}" font-size="10" fill="#475569">Medidor (operador)</text>`;
  const m=R.gen.d;
  s+=`<line x1="${xm}" y1="${Y.kwh+16}" x2="${xm}" y2="${Y.main}" stroke="#0f172a" stroke-width="1.8"/>`;
  if(m){s+=tbSymBreaker(xm,Y.main,2,false)+`<text x="${xm+22}" y="${Y.main+28}" font-size="12" font-weight="800" fill="#b91c1c">QG</text><text x="${xm+22}" y="${Y.main+43}" font-size="10.5" fill="#0f172a">${esc(tbCut(m.name,26))}</text><text x="${xm+22}" y="${Y.main+57}" font-size="10.5" font-weight="700" fill="#0f172a">${m.in} A · ${(st.sup.legs||1)>2?'4P':'2P'} · curva C</text>`;
    s+=`<line x1="${xm}" y1="${Y.main+62}" x2="${xm}" y2="${Y.bus}" stroke="#0f172a" stroke-width="1.8"/>`;}
  else s+=`<line x1="${xm}" y1="${Y.main}" x2="${xm}" y2="${Y.bus}" stroke="#0f172a" stroke-width="1.8"/>`;
  /* barra general */
  const bx0=Math.min(span0,xm),bx1=Math.max(span1,xm)+(spd?90:0);
  s+=`<line x1="${bx0}" y1="${Y.bus}" x2="${bx1}" y2="${Y.bus}" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round"/><text x="${bx0}" y="${Y.bus-8}" font-size="9.5" font-weight="700" fill="#475569">BARRA DE FASE Y NEUTRO</text>`;
  if(spd){const sx=bx1;s+=`<line x1="${sx}" y1="${Y.bus}" x2="${sx}" y2="${Y.bus+30}" stroke="#0f172a" stroke-width="1.7"/><rect x="${sx-13}" y="${Y.bus+30}" width="26" height="44" fill="#fff" stroke="#0f172a" stroke-width="1.7"/><path d="M${sx-8} ${Y.bus+40}l16 24" stroke="#0f172a" stroke-width="1.5"/><path d="M${sx-5} ${Y.bus+44}h10v-0" stroke="#0f172a" stroke-width="1.3"/><line x1="${sx}" y1="${Y.bus+74}" x2="${sx}" y2="${Y.pe}" stroke="#16a34a" stroke-width="1.7" stroke-dasharray="5 3"/><text x="${sx+18}" y="${Y.bus+50}" font-size="11" font-weight="800" fill="#0f172a">SPD</text><text x="${sx+18}" y="${Y.bus+64}" font-size="9.5" fill="#475569">Sobretensión</text>`;}
  /* grupos */
  gx.forEach(({g,x0,w})=>{const c0=x0+cw/2,c1=x0+w-cw/2,mid=(c0+c1)/2;
    s+=`<rect x="${x0-6}" y="${Y.rcd-18}" width="${w+12}" height="${Y.pe-Y.rcd+36}" rx="8" fill="${g.r||tbEnch(st)?'#f8fafc':'#fff7f7'}" stroke="${g.r||tbEnch(st)?'#94a3b8':'#fca5a5'}" stroke-width="1.2" stroke-dasharray="6 4"/>`;
    s+=`<line x1="${mid}" y1="${Y.bus}" x2="${mid}" y2="${g.r?Y.rcd:Y.gbus}" stroke="#0f172a" stroke-width="1.8"/>`;
    if(g.r){s+=tbSymBreaker(mid,Y.rcd,2,false)+tbSymToroid(mid,Y.rcd+82);
      s+=`<text x="${mid+22}" y="${Y.rcd+24}" font-size="12" font-weight="800" fill="#1d4ed8">${g.r.tag}</text><text x="${mid+22}" y="${Y.rcd+38}" font-size="10" font-weight="700" fill="#0f172a">${g.r.d.in} A · ${g.r.d.ma} mA · ${g.r.d.ty}</text><text x="${mid+22}" y="${Y.rcd+51}" font-size="9.5" fill="#475569">Diferencial 2P</text>`;
      s+=`<line x1="${mid}" y1="${Y.rcd+92}" x2="${mid}" y2="${Y.gbus}" stroke="#0f172a" stroke-width="1.8"/>`;}
    else s+=`<text x="${mid+8}" y="${Y.gbus-26}" font-size="9.5" font-weight="700" fill="${tbEnch(st)?'#1d4ed8':'#b91c1c'}">${tbEnch(st)?'30 mA: GFCI DONDE SE INDICA':'SIN DIFERENCIAL'}</text>`;
    s+=`<line x1="${c0}" y1="${Y.gbus}" x2="${Math.max(c1,mid)}" y2="${Y.gbus}" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round"/>`;
    g.cs.forEach((c,i)=>{const cx=x0+cw/2+i*cw,bad=c.st==='bad',col=bad?'#b91c1c':'#0f172a',d=c.d;
      s+=`<line x1="${cx}" y1="${Y.gbus}" x2="${cx}" y2="${Y.cb}" stroke="#0f172a" stroke-width="1.6"/>`+tbSymBreaker(cx,Y.cb,d.p,bad);
      s+=`<text x="${cx+16}" y="${Y.cb+30}" font-size="11.5" font-weight="800" fill="${col}">${c.tag}</text><text x="${cx+16}" y="${Y.cb+43}" font-size="9.5" fill="#0f172a">${tbBr(st,d)} · ${d.p}P</text>`;
      s+=`<line x1="${cx}" y1="${Y.cb+62}" x2="${cx}" y2="${Y.load}" stroke="${col}" stroke-width="1.6"/>`;
      const ym=(Y.cb+62+Y.load)/2;s+=`<path d="M${cx-5} ${ym-3}l10 -7M${cx-5} ${ym+5}l10 -7" stroke="${col}" stroke-width="1.4" fill="none"/>`;
      s+=`<text transform="translate(${cx+7} ${Y.cab+10}) rotate(90)" font-size="9.5" fill="${col}">2×${tbN(tbLab(d.mm,st.sup.norma))} + T ${tbTierra(d,st.sup.norma)} · Cu</text>`;
      s+=`<path d="M${cx+30} ${Y.cb+50}V${Y.pe}" stroke="#16a34a" stroke-width="1.4" stroke-dasharray="5 3" fill="none"/><path d="M${cx+30} ${Y.load+14}H${cx+12}" stroke="#16a34a" stroke-width="1.2" stroke-dasharray="3 2" fill="none"/>`;
      s+=tbSymLoad(cx,Y.load,d.name);
      tbWrap(d.name,15).forEach((t,k)=>{s+=`<text x="${cx-8}" y="${Y.load+46+k*11}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#0f172a">${esc(t)}</text>`;});
      s+=`<text x="${cx-8}" y="${Y.load+46+Math.min(3,tbWrap(d.name,15).length)*11+3}" text-anchor="middle" font-size="9" fill="#7c2d12">${fm(c.P)} W</text>`;});});
  /* barra de tierra */
  const px0=X0-34,px1=bx1+20;
  s+=`<line x1="${px0}" y1="${Y.pe}" x2="${px1}" y2="${Y.pe}" stroke="#16a34a" stroke-width="5" stroke-linecap="round"/>${tbCo(st.sup.norma)?'':`<line x1="${px0}" y1="${Y.pe}" x2="${px1}" y2="${Y.pe}" stroke="#facc15" stroke-width="3" stroke-dasharray="9 7"/>`}`;
  s+=`<text x="${px0}" y="${Y.pe-9}" font-size="9.5" font-weight="700" fill="#166534">BARRA DE TIERRA (PE)</text><path d="M${px0+2} ${Y.pe}v14M${px0-8} ${Y.pe+14}h20M${px0-5} ${Y.pe+19}h14M${px0-2} ${Y.pe+24}h8" stroke="#166534" stroke-width="1.6"/><text x="12" y="${Y.pe+4}" font-size="9.5" fill="#166534">Puesta a tierra</text>`;
  /* cuadro alineado */
  const rows=[['Circuito',c=>c.tag],['Descripción',c=>tbCut(c.d.name,15)],['Protección',c=>`${c.d.p}P ${st.sup.tipo==='ench'?'':c.d.c}${c.d.in} A`],['Diferencial',c=>tbRcTag(R,c)||'—'],['Cable',c=>tbN(tbLab(c.d.mm,st.sup.norma))],['Largo',c=>`${c.d.len} m`],['Tensión',c=>`${c.V} V`],['Potencia',c=>fm(c.P)+' W'],['Corriente',c=>tbN(r1(c.I))+' A'],['Caída ΔV',c=>fx(c.dv.p,1)+' %'],['Estado',c=>tbSt[c.st][0]]];
  const rh=21,tx0=14,tx1=Math.max(X0,...gx.map(g=>g.x0+g.w))+6;
  rows.forEach(([h,f],i)=>{const yy=Y.tab+i*rh;s+=`<rect x="${tx0}" y="${yy}" width="${LW+12}" height="${rh}" fill="#0f172a" stroke="#fff" stroke-width=".5"/><text x="${tx0+8}" y="${yy+14.5}" font-size="10.5" font-weight="700" fill="#fff">${h}</text>`;
    s+=`<rect x="${X0-34}" y="${yy}" width="${tx1-X0+34}" height="${rh}" fill="${i%2?'#f1f5f9':'#fff'}" stroke="#cbd5e1" stroke-width=".6"/>`;
    gx.forEach(({g,x0})=>g.cs.forEach((c,k)=>{const cx=x0+cw/2+k*cw,t=f(c);const clr=h==='Estado'?(c.st==='bad'?'#b91c1c':c.st==='warn'?'#b45309':'#15803d'):'#0f172a';
      s+=`<text x="${cx-8}" y="${yy+14.5}" text-anchor="middle" font-size="${h==='Circuito'?11.5:10}" font-weight="${h==='Circuito'||h==='Estado'?800:500}" fill="${clr}">${esc(t)}</text>`;}));});
  s+=`<g font-size="9" fill="#475569"><text x="14" y="${Y.tab+rows.length*rh+22}" font-weight="700">Simbología:</text><text x="78" y="${Y.tab+rows.length*rh+22}">× interruptor termomagnético · círculo con IΔ = diferencial · kWh = medidor · // = conductores (fase+neutro) · ${tbCo(st.sup.norma)?'verde = tierra · Cu = cobre THHN':'verde/amarillo = tierra · Cu = cobre PVC'}</text></g>`;
  return {s,w:W,h:Y.tab+rows.length*rh+34};}
function tbSheetPages(){
  const st=S,M=st.meta,R=tbCalc(st),G=R.gen,mem=tbMemoria(R),B=tbBom(st),SF=typeof tbSimPdf!=='undefined'&&tbSimPdf?tbSimFilas():[],PL=st.casa&&st.casa.pts.length?st.casa:null,TOT=7+(SF.length?1:0)+(PL?PL.pisos||1:0),pages=[],L=st.sup.legs||1;
  /* 1. portada y frente */
  {const {W,H}=tbDims(st),pw=780,ph=800,k=Math.min(pw/W,ph/H,1.1);
   let b=`<text x="64" y="150" font-size="12" font-weight="700" fill="#2563eb" letter-spacing="1.2">PROYECTO DE TABLERO ELÉCTRICO</text><text x="64" y="196" font-size="40" font-weight="700" fill="#0f172a">${esc(tbCut(M.proj||M.title,34))}</text><text x="64" y="226" font-size="17" fill="#475569">${esc(M.sub)}</text>`;
   const kv=(x,y,a,v)=>`<text x="${x}" y="${y}" font-size="10" font-weight="600" fill="#64748b">${a}</text><text x="${x}" y="${y+20}" font-size="15" font-weight="600" fill="#0f172a">${esc(tbCut(v||'—',34))}</text>`;
   b+=kv(64,290,'PREPARADO PARA',M.inst)+kv(64,350,'DIRECCIÓN',M.dir)+kv(64,410,'RESPONSABLE TÉCNICO',M.elab)+kv(64,470,'FECHA',M.fecha);
   const kp=[[R.cir.length,'Circuitos'],[fm(G.P)+' W','Potencia instalada'],[fm(G.Pd)+' W','Demanda ('+Math.round(st.sup.kd*100)+' %)'],[G.d?G.d.in+' A':'—','Interruptor general'],[R.bad?R.bad+' problema(s)':R.warn?R.warn+' aviso(s)':'Todo en orden','Revisión del diseño']];
   kp.forEach((q,i)=>{const x=64+(i%2)*250,y=530+Math.floor(i/2)*98;b+=`<rect x="${x}" y="${y}" width="236" height="84" rx="10" fill="#f1f5f9" stroke="#cbd5e1"/><text x="${x+16}" y="${y+40}" font-size="22" font-weight="700" fill="${i===4?(R.bad?'#b91c1c':R.warn?'#b45309':'#15803d'):'#0f172a'}">${esc(String(q[0]))}</text><text x="${x+16}" y="${y+62}" font-size="11.5" fill="#475569">${q[1]}</text>`;});
   b+=`<text x="64" y="840" font-size="10" font-weight="700" fill="#64748b" letter-spacing="1">CONTENIDO</text>`;['1 Portada y frente del tablero','2 Esquema unifilar y cuadro de cargas','3 Memoria de cálculo','4 Cortocircuito, carga de diseño y acometida','5 Lista de materiales','6 Directorio de circuitos y documentación','7 Inspección, ensayos y acta de entrega'].forEach((t,i)=>{b+=`<text x="${i<4?64:360}" y="${864+(i%4)*22}" font-size="12.5" fill="#0f172a">${t}</text>`;});
   b+=`<rect x="810" y="100" width="${pw+20}" height="860" rx="14" fill="#fff" stroke="#cbd5e1"/><g transform="translate(${810+10+(pw-W*k)/2} ${100+(860-H*k)/2}) scale(${k})">${tbFront(st)}</g>`;
   pages.push(tbPageWrap(M,1,TOT,'Portada','<rect x="0" y="0" width="0" height="0"/>'+b,'Frente del tablero'));}
  /* 2. unifilar con cuadro alineado */
  {const U=tbUnifilar(st,R),pw=1536,ph=820,k=Math.min(pw/U.w,ph/U.h,1.15);const b=`<g transform="translate(${64+(pw-U.w*k)/2} ${90+(ph-U.h*k)/2}) scale(${k})">${U.s}</g>`;
   pages.push(tbPageWrap(M,2,TOT,'Esquema unifilar y cuadro de cargas',b,'Unifilar y cuadro de cargas'));}
  /* 3. memoria */
  {const cols=[{h:'CIRCUITO',w:260},{h:'CORRIENTE  Ib = P ÷ (V · fp)',w:300},{h:'CAPACIDAD DEL CABLE  Iz',w:260},{h:'Ib ≤ In ≤ Iz',w:310},{h:'CAÍDA DE TENSIÓN  ΔV = 2·L·I·ρ ÷ S',w:400}];
   const rows=mem.map(m=>[m.tag+' '+m.name,m.I,m.Iz,m.chk+(m.ok?'  ✓':'  ✗'),m.dv]);let b=`<text x="64" y="118" font-size="22" font-weight="700" fill="#0f172a">Memoria de cálculo</text><text x="64" y="142" font-size="12.5" fill="#475569">Tensión ${st.sup.v} V · temperatura ambiente ${st.sup.temp} °C · cobre con aislamiento PVC · caída máxima ${TB_DV} % · factor de demanda ${Math.round(st.sup.kd*100)} %</text>`;
   const t=tbTabla(64,164,cols,rows.slice(0,24),{rh:26});b+=t.s;let y=164+t.h+28;
   b+=`<text x="64" y="${y}" font-size="13" font-weight="700" fill="#0f172a">Interruptor general</text><text x="64" y="${y+22}" font-size="12.5" fill="#0f172a">Potencia instalada ${fm(G.P)} W · con demanda ${fm(G.Pd)} W · corriente de demanda ${r1(G.Id)} A ${G.d?(G.Id<=G.d.in?'≤':'>')+' '+G.d.in+' A (general)':''}</text>`;y+=56;
   const al=R.alerts.filter(a=>a.k!=='info').slice(0,9);b+=`<text x="64" y="${y}" font-size="13" font-weight="700" fill="${al.length?'#991b1b':'#166534'}">${al.length?'Observaciones':'Sin observaciones: el diseño cumple los criterios revisados.'}</text>`;
   al.forEach((a,i)=>{b+=`<text x="64" y="${y+22+i*20}" font-size="12" fill="#0f172a">• ${esc(tbCut(a.w+': '+a.t,205))}</text>`;});
   b+=`<text x="64" y="980" font-size="10.5" fill="#64748b">${tbCo(st.sup.norma)?'Iz según NTC 2050 Tabla 310.15(B)(16), cobre THHN/THWN a 60 °C, × factor de temperatura y agrupamiento; carga continua al 125 %. Colores RETIE: fase negro/rojo, neutro blanco, tierra verde.':'Iz según IEC 60364-5-52 (cobre PVC, 2 conductores cargados) × factor de temperatura × factor de agrupamiento.'} Prediseño: la verificación de cortocircuito está en la página 4. Validar con RETIE / NTC 2050 y un profesional habilitado.</text>`;
   pages.push(tbPageWrap(M,3,TOT,'Memoria de cálculo',b));}
  /* 4. cortocircuito, carga de diseño y acometida */
  {const I=tbIscA(st.sup),dm=R.dem,ac=R.acom,L=st.sup.legs||1;let b=`<text x="64" y="118" font-size="22" font-weight="700" fill="#0f172a">Cortocircuito, carga de diseño y acometida</text>`,y=150;
   if(dm){const t=tbTabla(64,y,[{h:'CARGA DE DISEÑO (NTC 2050, ART. 220)',w:1000},{h:'VA',w:200,al:'end'},{h:'ARTÍCULO',w:220}],dm.rows.map(r=>[r[0],fm(r[1]),r[2]]).concat([['Carga de diseño total  ·  corriente '+r1(dm.I)+' A  ·  general mínimo '+dm.main+' A',fm(dm.VA),'']]),{rh:25});b+=t.s;y+=t.h+22;}
   if(ac){b+=`<text x="64" y="${y}" font-size="13" font-weight="700" fill="#0f172a">Acometida y puesta a tierra</text><text x="64" y="${y+22}" font-size="12.5" fill="#0f172a">Fase y neutro #${ac.fase.replace('#','')} AWG Cu 75 °C (${L>2?'3F+N':L===2?'2F+N':'F+N'}) · tierra de equipos #${ac.tierra.replace('#','')} AWG${ac.dvf!=null?' · caída en el alimentador '+fx(ac.dvf,1)+' %':''} · la resistencia de puesta a tierra se mide en obra (ver acta).</text>`;y+=50;}
   if(R.fas&&R.fas.L>1)b+=`<text x="64" y="${y}" font-size="12.5" fill="#0f172a">Corriente por fase: ${R.fas.leg.map((v,i)=>'L'+(i+1)+' '+r1(v)+' A').join(' · ')} · neutro ${r1(R.fas.n)} A.</text>`,y+=34;
   const rows=R.cir.slice(0,16).map(c=>[c.tag+' '+c.d.name,String(c.d.ka).replace('.',',')+' kA',c.imin?fm(c.imin)+' A':'—',c.ims?fm(c.ims)+' A':'—',I&&c.d.ka*1000<I?'Poder de corte corto':(c.imin&&c.ims&&c.imin<c.ims?'Puede no disparar':'Cumple')]);
   b+=tbTabla(64,y,[{h:'CORTOCIRCUITO  ·  CIRCUITO',w:560},{h:'PODER DE CORTE',w:200},{h:'Icc MÍN. AL FINAL',w:260},{h:'DISPARO MAGNÉTICO',w:260},{h:'RESULTADO',w:220}],rows,{rh:25}).s;
   b+=`<text x="64" y="980" font-size="10.5" fill="#64748b">${I?'Cortocircuito disponible '+r1(I/1000)+' kA (dato del proyecto'+(st.sup.isc>0?'':' estimado con el transformador')+').':'Sin dato de cortocircuito disponible: pídelo a la empresa de energía o calcúlalo con el transformador.'} Valores de prediseño: validar con un profesional habilitado.</text>`;
   pages.push(tbPageWrap(M,4,TOT,'Cortocircuito, carga de diseño y acometida',b));}
  /* 5. materiales */
  {const cols=[{h:'ÍTEM',w:60},{h:'DESCRIPCIÓN',w:760},{h:'CANT.',w:160,al:'end'},{h:'PRECIO UNIT.',w:200,al:'end'},{h:'TOTAL',w:220,al:'end'}];let tot=0;
   const rows=B.map((r,i)=>{const p=st.prices[r.k]||0;tot+=p*r.q;return [String(i+1),r.d,r.q+' '+r.u,p?st.sup.mon+' '+fm(p,2):'—',p?st.sup.mon+' '+fm(p*r.q,2):'—'];});
   const P=tbPresu(st,B),din=v=>st.sup.mon+' '+fm(v,2),pie=[['','Materiales','','',din(tot)]];
   if(P.mo)pie.push(['','Mano de obra','','',din(P.mo)]);if(P.otros)pie.push(['','Otros gastos','','',din(P.otros)]);if(P.iva)pie.push(['',`IVA ${P.ivaP} %`,'','',din(P.iva)]);
   pie.push(['','TOTAL PRESUPUESTO','','',din(P.total)]);pie[pie.length-1].b=true;pie[pie.length-1].hl=true;
   const max=43-pie.length;if(rows.length>max){const extra=rows.length-max+1;rows.splice(max-1,extra,['',`… y ${extra} ítems más (están en la descarga CSV)`,'','','']);}
   rows.push(...pie);
   let b=`<text x="64" y="118" font-size="22" font-weight="700" fill="#0f172a">Lista de materiales</text><text x="64" y="142" font-size="12.5" fill="#475569">Cable, tubería y cajas estimados por el recorrido de cada circuito; verificar en obra. Los precios son los que escribiste en el proyecto.</text>`;
   b+=tbTabla(64,164,cols,rows,{rh:Math.min(26,Math.floor(790/(rows.length+1)))}).s;pages.push(tbPageWrap(M,5,TOT,'Lista de materiales',b));}
  /* 6. directorio de circuitos y documentación */
  {let b=`<text x="64" y="118" font-size="22" font-weight="700" fill="#0f172a">Directorio de circuitos (para pegar en la puerta del tablero)</text>`;
   b+=tbTabla(64,140,[{h:'N.º',w:80},{h:'CIRCUITO',w:520},{h:'FASE',w:140},{h:'BREAKER',w:200},{h:'CABLE',w:200},{h:'DIFERENCIAL',w:300}],R.cir.slice(0,22).map(c=>[c.tag,c.d.name,L>1?tbFaseNom(L,c.d.fa,c.d.p):'—',c.d.p+'P '+(st.sup.tipo==='ench'?c.d.in:c.d.c+c.d.in)+' A',tbLab(c.d.mm,st.sup.norma),tbRcTag(R,c)||'—']),{rh:26}).s;
   const y=140+26*(Math.min(R.cir.length,22)+1)+44;
   b+=`<text x="64" y="${y}" font-size="16" font-weight="700" fill="#0f172a">Documentación para la entrega (verifica lo que exige el RETIE vigente)</text>`;
   ['Declaración de cumplimiento del RETIE firmada por el instalador','Dictamen de inspección (cuando aplique) por organismo acreditado','Matrícula profesional del responsable (técnico/ingeniero electricista) y copia','Memoria de cálculo y planos (este documento) firmados','Certificados de conformidad de los productos (breakers, diferenciales, cables)','Medición de la resistencia de puesta a tierra y de aislamiento (acta página 7)','Rotulado de circuitos y señalización de riesgo eléctrico en el gabinete'].forEach((t,i)=>{b+=`<text x="80" y="${y+30+i*26}" font-size="13" fill="#0f172a">☐  ${t}</text>`;});
   pages.push(tbPageWrap(M,6,TOT,'Directorio de circuitos y documentación',b));}
  /* 7. inspección y acta */
  {const items=['Apriete de bornes y conexiones del tablero','Continuidad del conductor de protección (tierra)','Resistencia de aislamiento fase–neutro–tierra (Ω / MΩ)','Resistencia de puesta a tierra (Ω)','Polaridad correcta en tomacorrientes y breakers','Prueba del diferencial con su botón T','Disparo del diferencial con equipo (mA y ms)','Tensión medida en el tablero (V) y balance de fases','Identificación de circuitos en el tablero (rótulos)','Calibre de cables y breakers según esta memoria','Orden, tapas ciegas y cierre del tablero'];
   let b=`<text x="64" y="118" font-size="22" font-weight="700" fill="#0f172a">Inspección, ensayos y acta</text>`;
   b+=tbTabla(64,140,[{h:'VERIFICACIÓN',w:760},{h:'VALOR MEDIDO',w:240},{h:'CUMPLE',w:100},{h:'NO CUMPLE',w:110},{h:'OBSERVACIÓN',w:290}],items.map(t=>[t,'','☐','☐','']),{rh:28}).s;
   const y=140+28*(items.length+1)+44;b+=`<text x="64" y="${y}" font-size="20" font-weight="700" fill="#0f172a">Acta de entrega</text><text x="64" y="${y+26}" font-size="13" fill="#0f172a">Se entrega a ${esc(M.inst||'__________________')} el tablero eléctrico de ${esc(M.dir||'__________________')}, instalado según este proyecto, con ${R.cir.length} circuito${R.cir.length===1?'':'s'} y ${fm(G.P)} W instalados.</text>`;
   [[64,'Entrega (instalador)',M.elab],[600,'Recibe (cliente)',M.inst]].forEach(([x,t,n])=>{b+=`<line x1="${x}" y1="${y+100}" x2="${x+420}" y2="${y+100}" stroke="#0f172a"/><text x="${x}" y="${y+120}" font-size="12" font-weight="600" fill="#0f172a">${t}</text><text x="${x}" y="${y+138}" font-size="12" fill="#475569">${esc(n||'Nombre y firma')}</text>`;});
   b+=`<text x="1100" y="${y+120}" font-size="12" font-weight="600" fill="#0f172a">Fecha de entrega</text><line x1="1100" y1="${y+100}" x2="1400" y2="${y+100}" stroke="#0f172a"/>`;
   pages.push(tbPageWrap(M,7,TOT,'Inspección, ensayos y acta de entrega',b));}
  if(SF.length){let b=`<text x="64" y="118" font-size="22" font-weight="700" fill="#0f172a">Pruebas del simulador</text><text x="64" y="142" font-size="12.5" fill="#475569">Pruebas de estrés hechas en el simulador el ${new Date().toLocaleDateString('es-CO')}. Son solo pruebas: no cambian el diseño ni la memoria de cálculo.</text>`;
   b+=tbTabla(64,164,[{h:'PRUEBA',w:380},{h:'QUÉ PASÓ',w:620},{h:'QUÉ SIGNIFICA',w:600}],SF.slice(0,16).map(r=>[tbCut(r[0],40),tbCut(r[1],70),tbCut(r[2],68)]),{rh:30}).s;
   pages.push(tbPageWrap(M,8,TOT,'Pruebas del simulador',b));}
  /* plano de la casa, si hay puntos ubicados: una hoja por piso */
  if(PL){const R2=plRutas(st),U=tuCalc(st),pw=1060,ph=850,k=Math.min(pw/(PL.w*100+40),ph/(PL.h*100+50));
    for(let f=0;f<PL.pisos;f++){const ref=plBg(PL,f),n=7+(SF.length?1:0)+f+1,nom='Plano de la casa'+(PL.pisos>1?' · piso '+(f+1):'');
      let b=`<g transform="translate(${64+(pw-PL.w*100*k)/2} ${92+15*k+(ph-(PL.h*100+50)*k)/2}) scale(${k})">${plSvg(st,{img:ref?bgSrc(ref):'',f})}</g>`;
      const t=tbTabla(1150,100,[{h:'CIRCUITO',w:250},{h:'PUNTOS',w:66},{h:'RECORRIDO',w:90},{h:'TUBO',w:60}],R2.filter(r=>r.n).slice(0,28).map(r=>[r.tag+' '+r.d.name,String(r.n),r.len+' m',TU_DIAM[(U.cir.find(c=>c.d===r.d)||{k:0}).k]]),{rh:26});
      b+=t.s+`<text x="1150" y="${128+t.h}" font-size="11" fill="#64748b">Longitud y diámetro estimados; verificar en obra.</text>`;
      pages.push(tbPageWrap(st.meta,n,TOT,nom,b,nom));}}
  return pages;}

/* botones de descarga del resumen: usan los mismos del plano */
$('#tpdf').onclick=()=>$('#pdf').onclick();$('#tpng').onclick=()=>$('#png').onclick();$('#tbak').onclick=()=>{if(dl)save('tablero-respaldo.json',JSON.stringify(S,null,1),'Respaldo descargado.');};
$('#timp').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{try{const j=JSON.parse(r.result);if(!j||j.kind!=='tablero')throw 0;S=norm(j);tbSel=null;tbPanelFor=null;commit();msg('Respaldo importado.');}catch(er){msg('Ese archivo no es un respaldo de tablero.');}e.target.value='';};r.readAsText(f);};
