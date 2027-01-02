/* ---------- plano de la casa: ubicar tablero y salidas, y calcular distancias de cable ---------- */
const PL_T={toma:{n:'Toma',h:.4,s:'T'},luz:{n:'Bombillo',h:null,s:'L'},int:{n:'Interruptor',h:1.2,s:'S'},equipo:{n:'Equipo fijo',h:2,s:'E'}};
const PL_COL=['#2563eb','#dc2626','#16a34a','#d97706','#7c3aed','#0891b2','#db2777','#65a30d','#9333ea','#0f766e','#b45309','#475569'];
const PL_HTAB=1.5,PL_HOLGURA=1.1;
let plTool='mover',plSel=null,plCir='',plDrag=null;
const plNum=(v,d,a,b)=>Math.min(b,Math.max(a,Number.isFinite(+v)?+v:d));
const plVacia=()=>({w:10,h:8,alt:2.5,tb:{x:.5,y:.5},rooms:[],pts:[],bg:''});
function plNorm(c){if(!c||typeof c!=='object')return null;const W=plNum(c.w,10,2,60),H=plNum(c.h,8,2,60),xy=o=>({x:plNum(o&&o.x,1,0,60),y:plNum(o&&o.y,1,0,60)});
  return {w:W,h:H,alt:plNum(c.alt,2.5,2,6),tb:xy(c.tb),bg:typeof c.bg==='string'?c.bg.slice(0,30):'',
    rooms:(Array.isArray(c.rooms)?c.rooms:[]).filter(Boolean).slice(0,60).map(r=>({id:String(r.id||uid()),n:String(r.n||'Cuarto').slice(0,30),...xy(r),w:plNum(r.w,3,.5,60),h:plNum(r.h,3,.5,60)})),
    pts:(Array.isArray(c.pts)?c.pts:[]).filter(p=>p&&PL_T[p.t]).slice(0,400).map(p=>({id:String(p.id||uid()),t:p.t,...xy(p),c:String(p.c||'').slice(0,20)}))};}
const plCircs=st=>tbOrden(st).filter(d=>d.k==='mcb');
const plDist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
/* recorrido por circuito: del tablero al punto más cercano y de ahí al siguiente, por el techo en ángulo recto;
   cada interruptor es un ramal (retorno) desde el bombillo más cercano */
function plRutas(st){const C=st.casa;if(!C)return [];
  const baja=p=>p===C.tb?Math.max(0,C.alt-PL_HTAB):PL_T[p.t].h==null?0:Math.max(0,C.alt-PL_T[p.t].h);
  const tramo=(a,b,ret)=>({a,b,ret,m:plDist(a,b)+baja(a)+baja(b),curvas:(Math.abs(a.x-b.x)>.05&&Math.abs(a.y-b.y)>.05?1:0)+(baja(a)?1:0)+(baja(b)?1:0)});
  const cerca=(de,l)=>l.reduce((m,p)=>plDist(de,p)<plDist(de,m)?p:m);
  return plCircs(st).map((d,i)=>{const mios=C.pts.filter(p=>p.c===d.id),left=mios.filter(p=>p.t!=='int'),tramos=[];let cur=C.tb,L=0,ramal=0;
    while(left.length){const p=cerca(cur,left);left.splice(left.indexOf(p),1);const t=tramo(cur,p);tramos.push(t);L+=t.m;cur=p;}
    const luces=mios.filter(p=>p.t==='luz'),base=luces.length?luces:mios.filter(p=>p.t!=='int');
    mios.filter(p=>p.t==='int').forEach(p=>{const t=tramo(base.length?cerca(p,base):C.tb,p,base.length>0);tramos.push(t);ramal=Math.max(ramal,t.m);});
    const n=mios.length;return {d,tag:'Q'+(i+1),col:PL_COL[i%PL_COL.length],tramos,n,len:n?Math.ceil((L+ramal)*PL_HOLGURA):0};});}
function plAplicar(){let n=0;plRutas(S).forEach(r=>{if(r.n&&r.d.len!==r.len){r.d.len=Math.min(500,r.len);n++;}});commit();toast(n?`Actualicé la distancia de ${n} circuito(s). Revisa la caída de tensión en el tablero.`:'Las distancias ya estaban al día.');}
/* filas para la lista de materiales */
function plBom(st,add){const C=st.casa;if(!C)return;const k=t=>C.pts.filter(p=>p.t===t).length;
  const t=k('toma'),l=k('luz'),s=k('int');if(t)add('pltoma','Tomacorriente doble con polo a tierra (según el plano)',t);if(l)add('plluz','Salida de iluminación: caja y portalámpara o luminaria (según el plano)',l);if(s)add('plint','Interruptor sencillo para luz (según el plano)',s);}
/* dibujo en centímetros; se usa en pantalla y en el PDF */
function plSvg(st,o){const C=st.casa,W=C.w*100,H=C.h*100,R=plRutas(st),col={};R.forEach(r=>{col[r.d.id]=r;});const img=o&&o.img;
  let s=`<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" stroke="#0f172a" stroke-width="3"/>`;
  if(img)s+=`<image href="${img}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMin meet" opacity=".55"/>`;
  for(let x=100;x<W;x+=100)s+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#e2e8f0" stroke-width="2"/>`;
  for(let y=100;y<H;y+=100)s+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#e2e8f0" stroke-width="2"/>`;
  for(const r of C.rooms){const on=o&&o.sel===r.id;s+=`<g data-pl="${r.id}"><rect x="${r.x*100}" y="${r.y*100}" width="${r.w*100}" height="${r.h*100}" fill="#64748b" fill-opacity=".06" stroke="${on?'#f97316':'#334155'}" stroke-width="${on?9:7}"/><text x="${r.x*100+14}" y="${r.y*100+34}" font-size="24" font-weight="700" fill="#334155">${esc(r.n)}</text><text x="${r.x*100+14}" y="${r.y*100+60}" font-size="19" fill="#64748b">${String(r.w).replace('.',',')} × ${String(r.h).replace('.',',')} m</text></g>`;}
  for(const r of R){if(!r.n)continue;const d=r.tramos.map(t=>`M${t.a.x*100} ${t.a.y*100}H${t.b.x*100}V${t.b.y*100}`).join('');s+=`<path d="${d}" fill="none" stroke="${r.col}" stroke-width="5" stroke-dasharray="14 8" pointer-events="none"/>`;}
  for(const p of C.pts){const r=col[p.c],c=r?r.col:'#94a3b8',x=p.x*100,y=p.y*100,on=o&&o.sel===p.id;
    s+=`<g data-pl="${p.id}"><circle cx="${x}" cy="${y}" r="34" fill="transparent"/>${on?`<circle cx="${x}" cy="${y}" r="30" fill="none" stroke="#f97316" stroke-width="6"/>`:''}<circle cx="${x}" cy="${y}" r="21" fill="${p.t==='luz'?'#fef08a':'#fff'}" stroke="${c}" stroke-width="6"/><text x="${x}" y="${y+8}" text-anchor="middle" font-size="23" font-weight="700" fill="#0f172a">${PL_T[p.t].s}</text><text x="${x}" y="${y+46}" text-anchor="middle" font-size="19" font-weight="700" fill="${c}">${r?r.tag:'?'}</text></g>`;}
  const t=C.tb;s+=`<g data-pl="tb"><rect x="${t.x*100-32}" y="${t.y*100-24}" width="64" height="48" rx="6" fill="#0f172a" stroke="${o&&o.sel==='tb'?'#f97316':'#fff'}" stroke-width="5"/><text x="${t.x*100}" y="${t.y*100+8}" text-anchor="middle" font-size="22" font-weight="700" fill="#fff">TAB</text></g>`;
  return s;}
function plTubos(){const U=tuCalc(S);
  return `<div class="card"><div class="ctitle">TUBERÍA Y CABLE</div><label class="f">Tipo de tubería<select data-pa="tubo">${Object.entries(TU_TUBO).map(([k,v])=>`<option value="${k}"${U.tipo===k?' selected':''}>${v.n}</option>`).join('')}</select></label><table class="tbl" style="width:100%;font-size:13px;border-collapse:collapse"><tr><th align="left">Circuito</th><th>Cables</th><th>Tubo</th><th>Metros</th></tr>${U.cir.map(c=>`<tr><td><b>${c.tag}</b> ${esc(c.d.name)}${c.plano?'':' *'}</td><td align="center">${c.n} × ${tbLab(c.d.mm,S.sup.norma)}</td><td align="center">${TU_DIAM[c.k]}</td><td align="center">${c.m}</td></tr>`).join('')}</table><p class="hint" style="margin:6px 0 0;color:#475569">* Sin puntos en el plano: usa la distancia escrita en el tablero. Un tubo por circuito. Diámetros estimados: verifícalos con la NTC 2050 o el catálogo del tubo. Bajo tierra o con humedad permanente no uses metal sin protección (RETIE 3.17.6.1 b). Tubo a la vista: franjas naranjas (3.17.6.1 a). La lista completa de materiales está en «Resumen y PDF».</p></div>`;}
function plTabla(R){return `<table class="tbl" style="width:100%;font-size:13px;border-collapse:collapse"><tr><th align="left">Circuito</th><th>Puntos</th><th>Plano</th><th>En el tablero</th></tr>`+
  R.map(r=>`<tr><td><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${r.col}"></i> <b>${r.tag}</b> ${esc(r.d.name)}</td><td align="center">${r.n||'—'}</td><td align="center">${r.n?r.len+' m':'—'}</td><td align="center">${r.d.len} m</td></tr>`).join('')+'</table>';}
function plRender(){const box=$('#plBody');if(!box)return;if(!S.casa)S.casa=plVacia();const C=S.casa,cs=plCircs(S),R=plRutas(S);
  if(plCir&&!cs.some(d=>d.id===plCir))plCir='';if(!plCir&&cs[0])plCir=cs[0].id;
  const p=C.pts.find(x=>x.id===plSel),r=C.rooms.find(x=>x.id===plSel),opts=v=>`<option value="">Sin circuito</option>`+cs.map((d,i)=>`<option value="${d.id}"${d.id===v?' selected':''}>Q${i+1} ${esc(d.name)}</option>`).join('');
  const inp=(a,l,v,step)=>`<label class="f" style="flex:1;min-width:90px">${l}<input type="number" ${a} value="${v}" step="${step||.5}" min="0"></label>`;
  const img=C.bg?bgSrc(C.bg):'';if(C.bg&&img==='')setTimeout(()=>{if(tbView==='plano')plRender();},300);
  box.innerHTML=`<div class="tools"><div class="grp"><span>Poner en el plano</span><div style="display:flex;gap:6px;flex-wrap:wrap">${[['mover','Mover / editar'],...Object.entries(PL_T).map(([k,v])=>[k,'+ '+v.n])].map(([k,n])=>`<button class="btn${plTool===k?' pri':''}" type="button" data-pt="${k}" aria-pressed="${plTool===k}">${n}</button>`).join('')}<button class="btn" type="button" data-pa="room">+ Cuarto</button></div></div>
    <div class="grp"><span>Circuito de lo que pongas</span><select data-pa="cir" aria-label="Circuito" style="background:var(--card);color:var(--ink);border-color:var(--line)">${opts(plCir)}</select></div></div>
    <div class="sgrid tbgrid"><div class="card" style="padding:10px"><svg id="plSvg" viewBox="-20 -20 ${C.w*100+40} ${C.h*100+40}" style="width:100%;max-height:75vh;touch-action:none;cursor:${plTool==='mover'?'default':'crosshair'}" font-family="Inter, system-ui, sans-serif" role="img" aria-label="Plano de la casa, editable">${plSvg(S,{sel:plSel,img})}</svg>
      <p class="hint" style="margin:6px 0 0;color:#475569">Cada cuadro es de 1 m. Elige qué poner y toca el plano. Con «Mover / editar» arrastras los puntos, los cuartos y el tablero (TAB).</p></div>
    <div class="rcol">${p||r?`<div class="card"><div class="ctitle">${p?PL_T[p.t].n.toUpperCase():'CUARTO'}</div>${p?`<label class="f">Circuito<select data-pf="c">${opts(p.c)}</select></label>`:`<label class="f">Nombre<input type="text" data-pf="n" value="${esc(r.n)}" maxlength="30"></label><div class="row">${inp('data-pf="w"','Ancho (m)',r.w,.1)}${inp('data-pf="h"','Largo (m)',r.h,.1)}</div>`}<button class="btn danger" type="button" data-pa="del">Quitar</button></div>`:''}
      <div class="card"><div class="ctitle">DISTANCIAS DE CABLE</div>${plTabla(R)}<button class="btn pri" type="button" data-pa="apl"${R.some(x=>x.n)?'':' disabled'}>Usar estas distancias en el tablero</button><p class="hint" style="margin:6px 0 0;color:#475569">Estimado: recorrido por el techo en ángulo recto, bajadas a cada punto y 10 % de holgura. Mide en obra antes de comprar.</p></div>
      ${plTubos()}
      <div class="card"><div class="ctitle">MEDIDAS DE LA CASA</div><div class="row">${inp('data-pc="w"','Ancho (m)',C.w)}${inp('data-pc="h"','Largo (m)',C.h)}${inp('data-pc="alt"','Alto del techo (m)',C.alt,.1)}</div>
        <div class="row"><label class="btn" style="cursor:pointer">${C.bg?'Cambiar':'Subir'} foto del plano<input type="file" accept="image/*" data-pa="bg" hidden></label>${C.bg?'<button class="btn" type="button" data-pa="sinbg">Quitar foto</button>':''}</div>
        <p class="hint" style="margin:6px 0 0;color:#475569">La foto se ajusta al ancho que escribas: pon el ancho real de lo que se ve en ella.</p></div></div></div>`;}
(()=>{const box=$('#plBody');if(!box)return;const snap=v=>Math.round(v*10)/10;
  const pos=e=>{const sv=$('#plSvg'),q=sv.createSVGPoint();q.x=e.clientX;q.y=e.clientY;const u=q.matrixTransform(sv.getScreenCTM().inverse()),C=S.casa;return {x:snap(plNum(u.x/100,0,0,C.w)),y:snap(plNum(u.y/100,0,0,C.h))};};
  const obj=id=>id==='tb'?S.casa.tb:S.casa.pts.find(x=>x.id===id)||S.casa.rooms.find(x=>x.id===id);
  box.addEventListener('pointerdown',e=>{if(!e.target.closest('#plSvg'))return;e.preventDefault();const at=pos(e);
    if(plTool!=='mover'){const id=uid();S.casa.pts.push({id,t:plTool,x:at.x,y:at.y,c:plCir});plSel=id;commit();plRender();return;}
    const g=e.target.closest('[data-pl]');plSel=g?g.dataset.pl:null;if(g){const o=obj(plSel);plDrag={id:plSel,dx:o.x-at.x,dy:o.y-at.y,mov:false};}plRender();});
  window.addEventListener('pointermove',e=>{if(!plDrag||tbView!=='plano')return;const at=pos(e),o=obj(plDrag.id);if(!o)return;const x=snap(plNum(at.x+plDrag.dx,0,0,S.casa.w)),y=snap(plNum(at.y+plDrag.dy,0,0,S.casa.h));
    if(x!==o.x||y!==o.y){o.x=x;o.y=y;plDrag.mov=true;$('#plSvg').innerHTML=plSvg(S,{sel:plSel,img:S.casa.bg?bgSrc(S.casa.bg):''});}});
  const fin=()=>{if(!plDrag)return;const m=plDrag.mov;plDrag=null;if(m){commit();plRender();}};
  window.addEventListener('pointerup',fin);window.addEventListener('pointercancel',fin);
  box.addEventListener('click',e=>{const t=e.target.closest('[data-pt]');if(t){plTool=t.dataset.pt;plSel=null;plRender();return;}
    const b=e.target.closest('button[data-pa]');if(!b)return;const a=b.dataset.pa,C=S.casa;
    if(a==='room'){const id=uid(),n=C.rooms.length;C.rooms.push({id,n:'Cuarto '+(n+1),x:1+(n%4)*.5,y:1+(n%4)*.5,w:Math.min(3,C.w),h:Math.min(3,C.h)});plSel=id;plTool='mover';}
    if(a==='del'){C.pts=C.pts.filter(x=>x.id!==plSel);C.rooms=C.rooms.filter(x=>x.id!==plSel);plSel=null;}
    if(a==='sinbg')C.bg='';
    if(a==='apl'){plAplicar();plRender();return;}
    commit();plRender();});
  box.addEventListener('change',async e=>{const t=e.target,C=S.casa;
    if(t.dataset.pa==='cir'){plCir=t.value;return;}
    if(t.dataset.pa==='tubo'){S.sup.tubo=t.value==='emt'?'emt':'pvc';commit();plRender();return;}
    if(t.dataset.pa==='bg'){const f=t.files[0];if(!f)return;try{const r=await fileToCanvas(f),ref=uid();await bgStore(ref,canvasJpeg(r.c));C.bg=ref;C.h=Math.round(C.w*r.c.height/r.c.width*10)/10;}catch(er){toast('No pude leer esa imagen.');return;}}
    else if(t.dataset.pc){const k=t.dataset.pc;C[k]=plNum(t.value,C[k],2,k==='alt'?6:60);}
    else if(t.dataset.pf){const o=obj(plSel);if(!o)return;const k=t.dataset.pf;o[k]=k==='w'||k==='h'?plNum(t.value,o[k],.5,60):t.value;}
    else return;
    commit();plRender();});
})();
