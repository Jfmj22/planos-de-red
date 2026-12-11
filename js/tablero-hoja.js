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
function tbPageWrap(M,n,tot,title,body,asunto){return {w:1680,h:1060,s:`<svg xmlns="http://www.w3.org/2000/svg" width="1680" height="1060" viewBox="0 0 1680 1060" font-family="${TBF}"><rect width="1680" height="1060" fill="#fff"/>
  <rect x="40" y="30" width="1600" height="1000" fill="none" stroke="#0f172a" stroke-width="1.5"/>
  <text x="64" y="68" font-size="12" font-weight="700" fill="#0f172a">${n}. ${esc(title)}</text><text x="1616" y="68" text-anchor="end" font-size="12" font-weight="700" fill="#2563eb">Planos de red · Tablero</text><line x1="64" y1="78" x2="1616" y2="78" stroke="#0f172a"/>
  ${body}${tbRotulo(M,n,tot,asunto||title)}</svg>`};}
/* esquema unifilar: acometida → general → diferenciales → circuitos */
function tbUnifilar(st,R){
  const cw=100,groups=[],direct=R.cir.filter(c=>!c.rc);if(direct.length)groups.push({r:null,cs:direct});R.rcds.forEach(r=>{groups.push({r,cs:R.cir.filter(c=>c.rc===r.d)});});
  const n=Math.max(1,R.cir.length)+groups.length*.4,W=Math.max(520,Math.round(n*cw)+120),y0=30;let s='',x=60;const busY=170;
  s+=`<text x="${W/2}" y="${y0}" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">ACOMETIDA ${st.sup.v} V · 1F + N + T</text><line x1="${W/2}" y1="${y0+8}" x2="${W/2}" y2="${y0+40}" stroke="#0f172a" stroke-width="2"/>`;
  const m=R.gen.d;if(m)s+=`<rect x="${W/2-34}" y="${y0+40}" width="68" height="40" rx="4" fill="#fff" stroke="#0f172a" stroke-width="2"/><text x="${W/2}" y="${y0+57}" text-anchor="middle" font-size="12" font-weight="700" fill="#b91c1c">QG</text><text x="${W/2}" y="${y0+72}" text-anchor="middle" font-size="10.5" fill="#0f172a">${m.in} A 2P</text>`;
  s+=`<line x1="${W/2}" y1="${y0+80}" x2="${W/2}" y2="${busY-34}" stroke="#0f172a" stroke-width="2"/>`;
  const gx=[];groups.forEach(g=>{const w=Math.max(1,g.cs.length)*cw;gx.push({g,x0:x,w});x+=w+40;});
  const left=gx.length?gx[0].x0+cw/2:W/2,right=gx.length?gx[gx.length-1].x0+gx[gx.length-1].w-cw/2:W/2;
  s+=`<line x1="${Math.min(left,W/2)}" y1="${busY-34}" x2="${Math.max(right,W/2)}" y2="${busY-34}" stroke="#0f172a" stroke-width="2.5"/>`;
  gx.forEach(({g,x0,w})=>{const cx0=x0+cw/2,cx1=x0+w-cw/2,mid=(x0+x0+w)/2;
    if(g.r){s+=`<line x1="${mid}" y1="${busY-34}" x2="${mid}" y2="${busY-18}" stroke="#0f172a" stroke-width="1.8"/><rect x="${mid-52}" y="${busY-18}" width="104" height="38" rx="4" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.6"/><text x="${mid}" y="${busY-2}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1e3a8a">${g.r.tag} · ${g.r.d.in} A</text><text x="${mid}" y="${busY+13}" text-anchor="middle" font-size="10" fill="#1e3a8a">${g.r.d.ma} mA</text>`;
      s+=`<line x1="${mid}" y1="${busY+20}" x2="${mid}" y2="${busY+36}" stroke="#0f172a" stroke-width="1.8"/>`;}
    else s+=`<line x1="${mid}" y1="${busY-34}" x2="${mid}" y2="${busY+36}" stroke="#0f172a" stroke-width="1.8"/>`;
    s+=`<line x1="${cx0}" y1="${busY+36}" x2="${cx1}" y2="${busY+36}" stroke="#0f172a" stroke-width="2.5"/>`;
    g.cs.forEach((c,i)=>{const cx=x0+cw/2+i*cw,by=busY+70;
      s+=`<line x1="${cx}" y1="${busY+36}" x2="${cx}" y2="${by-14}" stroke="#0f172a" stroke-width="1.6"/><rect x="${cx-15}" y="${by-14}" width="30" height="28" rx="3" fill="#fff" stroke="#0f172a" stroke-width="1.6"/><line x1="${cx-9}" y1="${by+8}" x2="${cx+9}" y2="${by-8}" stroke="#0f172a" stroke-width="2"/>`;
      s+=`<text x="${cx+19}" y="${by-1}" font-size="11.5" font-weight="700" fill="#0f172a">${c.tag}</text><text x="${cx+19}" y="${by+12}" font-size="9.5" fill="#0f172a">${c.d.p}P ${c.d.c}${c.d.in}</text>`;
      s+=`<line x1="${cx}" y1="${by+14}" x2="${cx}" y2="${by+150}" stroke="${c.st==='bad'?'#dc2626':'#334155'}" stroke-width="1.6"/><text transform="translate(${cx-5} ${by+46}) rotate(90)" font-size="9.5" fill="#334155">${esc(c.d.mm+' mm² · '+c.d.len+' m')}</text>`;
      s+=`<rect x="${cx-26}" y="${by+150}" width="52" height="124" rx="4" fill="#fff7ed" stroke="#9a3412" stroke-width="1.3"/><text transform="translate(${cx+4} ${by+157}) rotate(90)" font-size="10" font-weight="600" fill="#0f172a">${esc(tbCut(c.d.name,16))}</text><text x="${cx}" y="${by+267}" text-anchor="middle" font-size="9.5" fill="#7c2d12">${fm(c.P)} W</text>`;});});
  const H=busY+70+150+124+24;return {s,w:W,h:H};}
function tbSheetPages(){
  const st=S,M=st.meta,R=tbCalc(st),G=R.gen,mem=tbMemoria(R),B=tbBom(st),TOT=5,pages=[];
  /* 1. portada y frente */
  {const {W,H}=tbDims(st),pw=780,ph=800,k=Math.min(pw/W,ph/H,1.1);
   let b=`<text x="64" y="150" font-size="12" font-weight="700" fill="#2563eb" letter-spacing="1.2">PROYECTO DE TABLERO ELÉCTRICO</text><text x="64" y="196" font-size="40" font-weight="700" fill="#0f172a">${esc(tbCut(M.proj||M.title,34))}</text><text x="64" y="226" font-size="17" fill="#475569">${esc(M.sub)}</text>`;
   const kv=(x,y,a,v)=>`<text x="${x}" y="${y}" font-size="10" font-weight="600" fill="#64748b">${a}</text><text x="${x}" y="${y+20}" font-size="15" font-weight="600" fill="#0f172a">${esc(tbCut(v||'—',34))}</text>`;
   b+=kv(64,290,'PREPARADO PARA',M.inst)+kv(64,350,'DIRECCIÓN',M.dir)+kv(64,410,'RESPONSABLE TÉCNICO',M.elab)+kv(64,470,'FECHA',M.fecha);
   const kp=[[R.cir.length,'Circuitos'],[fm(G.P)+' W','Potencia instalada'],[fm(G.Pd)+' W','Demanda ('+Math.round(st.sup.kd*100)+' %)'],[G.d?G.d.in+' A':'—','Interruptor general'],[R.bad?R.bad+' problema(s)':R.warn?R.warn+' aviso(s)':'Todo en orden','Revisión del diseño']];
   kp.forEach((q,i)=>{const x=64+(i%2)*250,y=530+Math.floor(i/2)*98;b+=`<rect x="${x}" y="${y}" width="236" height="84" rx="10" fill="#f1f5f9" stroke="#cbd5e1"/><text x="${x+16}" y="${y+40}" font-size="22" font-weight="700" fill="${i===4?(R.bad?'#b91c1c':R.warn?'#b45309':'#15803d'):'#0f172a'}">${esc(String(q[0]))}</text><text x="${x+16}" y="${y+62}" font-size="11.5" fill="#475569">${q[1]}</text>`;});
   b+=`<text x="64" y="870" font-size="10" font-weight="700" fill="#64748b" letter-spacing="1">CONTENIDO</text>`;['1 Portada y frente del tablero','2 Esquema unifilar y cuadro de cargas','3 Memoria de cálculo','4 Lista de materiales','5 Inspección y acta de entrega'].forEach((t,i)=>{b+=`<text x="64" y="${892+i*21}" font-size="13" fill="#0f172a">${t}</text>`;});
   b+=`<rect x="810" y="100" width="${pw+20}" height="860" rx="14" fill="#fff" stroke="#cbd5e1"/><g transform="translate(${810+10+(pw-W*k)/2} ${100+(860-H*k)/2}) scale(${k})">${tbFront(st)}</g>`;
   pages.push(tbPageWrap(M,1,TOT,'Portada','<rect x="0" y="0" width="0" height="0"/>'+b,'Frente del tablero'));}
  /* 2. unifilar + cuadro de cargas */
  {const U=tbUnifilar(st,R),pw=1520,ph=470,k=Math.min(pw/U.w,ph/U.h,1);let b=`<g transform="translate(${64+(pw-U.w*k)/2} 96) scale(${k})">${U.s}</g>`;
   const cols=[{h:'CIRCUITO',w:90},{h:'DESCRIPCIÓN',w:360},{h:'PROTECCIÓN',w:190},{h:'DIFERENCIAL',w:120},{h:'CABLE',w:130},{h:'POTENCIA',w:130,al:'end'},{h:'CORRIENTE',w:130,al:'end'},{h:'CAÍDA',w:100,al:'end'},{h:'ESTADO',w:120}];
   const rows=R.cir.map(c=>[c.tag,c.d.name,c.d.p+'P '+c.d.c+c.d.in+' A',c.rc?R.rcds.find(r=>r.d===c.rc).tag:'—',c.d.mm+' mm² · '+c.d.len+' m',fm(c.P)+' W',r1(c.I)+' A',fx(c.dv.p,1)+' %',tbSt[c.st][0]]);
   rows.push(['','Potencia instalada','','','',fm(G.P)+' W',r1(G.I)+' A','','']);rows[rows.length-1].b=true;rows[rows.length-1].hl=true;
   const t=tbTabla(64,590,cols,rows.slice(0,15),{rh:23});b+=t.s;
   pages.push(tbPageWrap(M,2,TOT,'Esquema unifilar y cuadro de cargas',b,'Unifilar y cuadro de cargas'));}
  /* 3. memoria */
  {const cols=[{h:'CIRCUITO',w:300},{h:'CORRIENTE  Ib = P ÷ (V · fp)',w:360},{h:'CAPACIDAD DEL CABLE  Iz',w:330},{h:'Ib ≤ In ≤ Iz',w:200},{h:'CAÍDA DE TENSIÓN  ΔV = 2·L·I·ρ ÷ S',w:410}];
   const rows=mem.map(m=>[m.tag+' '+m.name,m.I,m.Iz,m.chk+(m.ok?'  ✓':'  ✗'),m.dv]);let b=`<text x="64" y="118" font-size="22" font-weight="700" fill="#0f172a">Memoria de cálculo</text><text x="64" y="142" font-size="12.5" fill="#475569">Tensión ${st.sup.v} V · temperatura ambiente ${st.sup.temp} °C · cobre con aislamiento PVC · caída máxima ${TB_DV} % · factor de demanda ${Math.round(st.sup.kd*100)} %</text>`;
   const t=tbTabla(64,164,cols,rows.slice(0,24),{rh:26});b+=t.s;let y=164+t.h+28;
   b+=`<text x="64" y="${y}" font-size="13" font-weight="700" fill="#0f172a">Interruptor general</text><text x="64" y="${y+22}" font-size="12.5" fill="#0f172a">Potencia instalada ${fm(G.P)} W · con demanda ${fm(G.Pd)} W · corriente de demanda ${r1(G.Id)} A ${G.d?(G.Id<=G.d.in?'≤':'>')+' '+G.d.in+' A (general)':''}</text>`;y+=56;
   const al=R.alerts.filter(a=>a.k!=='info').slice(0,9);b+=`<text x="64" y="${y}" font-size="13" font-weight="700" fill="${al.length?'#991b1b':'#166534'}">${al.length?'Observaciones':'Sin observaciones: el diseño cumple los criterios revisados.'}</text>`;
   al.forEach((a,i)=>{b+=`<text x="64" y="${y+22+i*20}" font-size="12" fill="#0f172a">• ${esc(tbCut(a.w+': '+a.t,205))}</text>`;});
   b+=`<text x="64" y="980" font-size="10.5" fill="#64748b">Iz según IEC 60364-5-52 (cobre PVC, 2 conductores cargados) × factor de temperatura × factor de agrupamiento. Prediseño: validar con la norma local (RETIE / NTC 2050) y un profesional habilitado.</text>`;
   pages.push(tbPageWrap(M,3,TOT,'Memoria de cálculo',b));}
  /* 4. materiales */
  {const cols=[{h:'ÍTEM',w:60},{h:'DESCRIPCIÓN',w:760},{h:'CANT.',w:160,al:'end'},{h:'PRECIO UNIT.',w:200,al:'end'},{h:'TOTAL',w:220,al:'end'}];let tot=0;
   const rows=B.map((r,i)=>{const p=st.prices[r.k]||0;tot+=p*r.q;return [String(i+1),r.d,r.q+' '+r.u,p?st.sup.mon+' '+fm(p,2):'—',p?st.sup.mon+' '+fm(p*r.q,2):'—'];});
   rows.push(['','Total general','','',st.sup.mon+' '+fm(tot,2)]);rows[rows.length-1].b=true;rows[rows.length-1].hl=true;
   let b=`<text x="64" y="118" font-size="22" font-weight="700" fill="#0f172a">Lista de materiales</text><text x="64" y="142" font-size="12.5" fill="#475569">Cables por estimación del recorrido de cada circuito (fase + neutro + tierra). Los precios son los que escribiste en el proyecto.</text>`;
   b+=tbTabla(64,164,cols,rows.slice(0,28),{rh:26}).s;pages.push(tbPageWrap(M,4,TOT,'Lista de materiales',b));}
  /* 5. inspección y acta */
  {const items=['Apriete de bornes y conexiones del tablero','Continuidad del conductor de protección (tierra)','Resistencia de aislamiento entre fases, neutro y tierra','Polaridad correcta en tomacorrientes y breakers','Prueba del diferencial con su botón T','Prueba del diferencial con equipo (tiempo y corriente de disparo)','Identificación de circuitos en el tablero (rótulos)','Calibre de cables y breakers según esta memoria','Orden, tapas ciegas y cierre del tablero'];
   let b=`<text x="64" y="118" font-size="22" font-weight="700" fill="#0f172a">Inspección y ensayos</text>`;
   b+=tbTabla(64,140,[{h:'VERIFICACIÓN',w:1080},{h:'CUMPLE',w:110},{h:'NO CUMPLE',w:110},{h:'OBSERVACIÓN',w:300}],items.map(t=>[t,'☐','☐','']),{rh:30}).s;
   const y=140+30*(items.length+1)+50;b+=`<text x="64" y="${y}" font-size="22" font-weight="700" fill="#0f172a">Acta de entrega</text><text x="64" y="${y+28}" font-size="13" fill="#0f172a">Se entrega a ${esc(M.inst||'__________________')} el tablero eléctrico de ${esc(M.dir||'__________________')}, instalado según este proyecto, con ${R.cir.length} circuito${R.cir.length===1?'':'s'} y ${fm(G.P)} W instalados.</text>`;
   [[64,'Entrega (instalador)',M.elab],[600,'Recibe (cliente)',M.inst]].forEach(([x,t,n])=>{b+=`<line x1="${x}" y1="${y+120}" x2="${x+420}" y2="${y+120}" stroke="#0f172a"/><text x="${x}" y="${y+140}" font-size="12" font-weight="600" fill="#0f172a">${t}</text><text x="${x}" y="${y+158}" font-size="12" fill="#475569">${esc(n||'Nombre y firma')}</text>`;});
   b+=`<text x="1100" y="${y+140}" font-size="12" font-weight="600" fill="#0f172a">Fecha de entrega</text><line x1="1100" y1="${y+120}" x2="1400" y2="${y+120}" stroke="#0f172a"/>`;
   pages.push(tbPageWrap(M,5,TOT,'Inspección y acta de entrega',b));}
  return pages;}

/* botones de descarga del resumen: usan los mismos del plano */
$('#tpdf').onclick=()=>$('#pdf').onclick();$('#tpng').onclick=()=>$('#png').onclick();$('#tbak').onclick=()=>{if(dl)save('tablero-respaldo.json',JSON.stringify(S,null,1),'Respaldo descargado.');};
$('#timp').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{try{const j=JSON.parse(r.result);if(!j||j.kind!=='tablero')throw 0;S=norm(j);tbSel=null;tbPanelFor=null;commit();msg('Respaldo importado.');}catch(er){msg('Ese archivo no es un respaldo de tablero.');}e.target.value='';};r.readAsText(f);};
