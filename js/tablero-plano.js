/* ---------- plano de la casa: ubicar tablero y salidas, y calcular distancias de cable ---------- */
const PL_T={toma:{n:'Toma',h:.4,s:'T'},luz:{n:'Bombillo',h:null,s:'L'},int:{n:'Interruptor',h:1.2,s:'S'},conm:{n:'Conmutable',h:1.2,s:'S3'},equipo:{n:'Equipo fijo',h:2,s:'E'}};
const PL_COL=['#2563eb','#dc2626','#16a34a','#d97706','#7c3aed','#0891b2','#db2777','#65a30d','#9333ea','#0f766e','#b45309','#475569'];
const PL_HTAB=1.5,PL_HOLGURA=1.1;
const PL_VANO={puerta:{n:'Puerta',w:.9},ventana:{n:'Ventana',w:1.2}};
let plTool='mover',plSel=null,plCir='',plDrag=null,plF=0,plVista='color',plSolo='';
const plNum=(v,d,a,b)=>Math.min(b,Math.max(a,Number.isFinite(+v)?+v:d));
const plVacia=()=>({w:10,h:8,alt:2.5,pisos:1,tomas:'piso',comp:false,vista:false,tb:{x:.5,y:.5,f:0},rooms:[],pts:[],vanos:[],bg:'',bgs:{}});
function plNorm(c){if(!c||typeof c!=='object')return null;const W=plNum(c.w,10,2,60),H=plNum(c.h,8,2,60),P=Math.round(plNum(c.pisos,1,1,4)),xy=o=>({x:plNum(o&&o.x,1,0,60),y:plNum(o&&o.y,1,0,60),f:Math.round(plNum(o&&o.f,0,0,P-1))});
  const arr=a=>(Array.isArray(a)?a:[]).filter(Boolean),bgs={};for(let i=1;i<P;i++)if(c.bgs&&typeof c.bgs[i]==='string')bgs[i]=c.bgs[i].slice(0,30);
  return {w:W,h:H,alt:plNum(c.alt,2.5,2,6),pisos:P,tomas:c.tomas==='techo'?'techo':'piso',comp:c.comp===true,vista:c.vista===true,tb:xy(c.tb),bg:typeof c.bg==='string'?c.bg.slice(0,30):'',bgs,
    rooms:arr(c.rooms).slice(0,80).map(r=>({id:String(r.id||uid()),n:String(r.n||'Cuarto').slice(0,30),...xy(r),w:plNum(r.w,3,.5,60),h:plNum(r.h,3,.5,60)})),
    pts:arr(c.pts).filter(p=>PL_T[p.t]).slice(0,500).map(p=>({id:String(p.id||uid()),t:p.t,...xy(p),c:String(p.c||'').slice(0,20)})),
    vanos:arr(c.vanos).filter(v=>PL_VANO[v.t]).slice(0,120).map(v=>({id:String(v.id||uid()),t:v.t,...xy(v),w:plNum(v.w,.9,.4,6),v:v.v===true}))};}
const plBg=(C,f)=>f?(C.bgs||{})[f]||'':C.bg;
const plCircs=st=>tbOrden(st).filter(d=>d.k==='mcb');
const plDist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
/* recorrido por circuito: del tablero al punto más cercano y de ahí al siguiente, por el techo en ángulo recto.
   Interruptor: ramal desde el bombillo más cercano. Conmutables (de a dos): fase al primero, retorno desde el segundo y dos viajeros entre ellos */
function plRutas(st){const C=st.casa;if(!C)return [];
  const piso=(a,b)=>Math.abs((a.f||0)-(b.f||0))*(C.alt+.2);
  const lejos=(a,b)=>plDist(a,b)+piso(a,b);
  /* z: altura (desde el piso 1) a la que corre el cable. Entre pisos va por la placa (tomas) o por el techo del piso de arriba */
  const base=f=>(f||0)*(C.alt+.2);
  const tramo=(a,b,w,bajo)=>{bajo=!!bajo;const z=base(Math.max(a.f||0,b.f||0))+(bajo?0:C.alt),va=Math.abs(base(a.f)+plZ(C,a)-z),vb=Math.abs(base(b.f)+plZ(C,b)-z),h=plDist(a,b),v=va+vb;
    return {a,b,w,bajo,z,h,v,m:h+v,curvas:(Math.abs(a.x-b.x)>.05&&Math.abs(a.y-b.y)>.05?1:0)+(va>.05?1:0)+(vb>.05?1:0)};};
  const cerca=(de,l)=>l.reduce((m,p)=>lejos(de,p)<lejos(de,m)?p:m);
  return plCircs(st).map((d,i)=>{const mios=C.pts.filter(p=>p.c===d.id),mando=p=>p.t==='int'||p.t==='conm',left=mios.filter(p=>!mando(p)),tramos=[];let cur=C.tb,L=0,ramal=0,suelto=0;
    const bajo=C.tomas!=='techo'&&mios.length>0&&mios.every(p=>p.t==='toma');
    while(left.length){const p=cerca(cur,left);left.splice(left.indexOf(p),1);const t=tramo(cur,p,undefined,bajo);tramos.push(t);L+=t.m;cur=p;}
    const luces=mios.filter(p=>p.t==='luz'),base=luces.length?luces:mios.filter(p=>!mando(p)),desde=p=>base.length?cerca(p,base):C.tb;
    const add=(a,b,w)=>{const t=tramo(a,b,w);tramos.push(t);return t.m;};
    mios.filter(p=>p.t==='int').forEach(p=>{ramal=Math.max(ramal,add(desde(p),p,base.length?{fase:1,retorno:1,tierra:1}:undefined));});
    const cv=mios.filter(p=>p.t==='conm');
    while(cv.length>1){const a=cv.shift(),b=cerca(a,cv);cv.splice(cv.indexOf(b),1);
      const m1=add(desde(a),a,{fase:1,tierra:1}),m2=add(a,b,{viajero:2,tierra:1}),m3=add(desde(b),b,{retorno:1,tierra:1});ramal=Math.max(ramal,m1+m2+m3);}
    if(cv.length){suelto=1;ramal=Math.max(ramal,add(desde(cv[0]),cv[0],{fase:1,retorno:1,tierra:1}));}
    const n=mios.length;return {d,tag:'Q'+(i+1),col:PL_COL[i%PL_COL.length],tramos,n,suelto,bajo,h:Math.round(tramos.reduce((a,t)=>a+t.h,0)),v:Math.round(tramos.reduce((a,t)=>a+t.v,0)),len:n?Math.ceil((L+ramal)*PL_HOLGURA):0};});}
function plAplicar(){let n=0;const U=tuCalc(S);plRutas(S).forEach(r=>{if(!r.n)return;const g=S.casa.comp?U.grupo[r.d.id]||1:r.d.g;if(r.d.len!==r.len||r.d.g!==g){r.d.len=Math.min(500,r.len);r.d.g=g;n++;}});commit();toast(n?`Actualicé ${n} circuito(s)${S.casa.comp?' (distancia y circuitos agrupados)':''}. Revisa el calibre y la caída de tensión.`:'Las distancias ya estaban al día.');}
/* revisión del plano: tablero junto a escalera y paredes lejos de un tomacorriente (NTC 2050 210.52, por verificar) */
const PL_CUARTO=r=>/alcoba|habitaci|dormitorio|cuarto|sala|comedor|estar|estudio/i.test(r.n)&&!/ba[ñn]o|ropa|lavad/i.test(r.n);
/* puntos del perímetro (cada 10 cm) que quedan a más de 1,8 m de una toma, midiendo por la pared */
function plHuecos(C,r){const W=r.w,H=r.h,P=2*(W+H),N=Math.round(P*10),f=r.f||0;if(N<1)return [];
  const en=s=>s<W?{x:r.x+s,y:r.y}:s<W+H?{x:r.x+W,y:r.y+s-W}:s<2*W+H?{x:r.x+2*W+H-s,y:r.y+H}:{x:r.x,y:r.y+P-s};
  const cerca=(a,tol)=>{const dx=a.x-r.x,dy=a.y-r.y;if(dx<-tol||dy<-tol||dx>W+tol||dy>H+tol)return null;
    const c=[[Math.abs(dy),dx],[Math.abs(dx-W),W+dy],[Math.abs(dy-H),W+H+W-dx],[Math.abs(dx),P-dy]].sort((p,q)=>p[0]-q[0])[0];return c[0]<=tol?c[1]:null;};
  const puerta=new Array(N).fill(false),toma=new Array(N).fill(false);
  for(const v of C.vanos.filter(v=>v.t==='puerta'&&(v.f||0)===f)){const s=cerca(v,.45);if(s==null)continue;for(let i=Math.round((s-v.w/2)*10);i<Math.round((s+v.w/2)*10);i++)puerta[(i%N+N)%N]=true;}
  for(const p of C.pts.filter(p=>p.t==='toma'&&(p.f||0)===f)){const s=cerca(p,.45);if(s!=null)toma[(Math.round(s*10)%N+N)%N]=true;}
  /* largo de cada tramo de pared entre puertas: los de menos de 60 cm no cuentan */
  const corto=new Array(N).fill(false),ini=puerta.indexOf(true);if(ini>=0){let t=[];for(let k=1;k<=N;k++){const i=(ini+k)%N;if(puerta[i]){if(t.length<6)t.forEach(j=>{corto[j]=true;});t=[];}else t.push(i);}}
  const out=[];for(let i=0;i<N;i++){if(puerta[i]||corto[i])continue;let ok=toma[i];
    for(const dir of [1,-1]){for(let k=1;k<=18&&!ok;k++){const j=((i+dir*k)%N+N)%N;if(puerta[j])break;ok=toma[j];}}
    if(!ok)out.push(en(i/10));}
  return out;}
const plDosBastan=(C,r)=>/alcoba|habitaci|dormitorio|cuarto/i.test(r.n)&&r.w*r.h<=9&&C.pts.filter(p=>p.t==='toma'&&(p.f||0)===(r.f||0)&&p.x>=r.x-.45&&p.x<=r.x+r.w+.45&&p.y>=r.y-.45&&p.y<=r.y+r.h+.45).length>=2;
const plSinTomas=C=>C.pts.some(p=>p.t==='toma')?C.rooms.filter(r=>PL_CUARTO(r)&&!plDosBastan(C,r)).map(r=>({r,h:plHuecos(C,r)})).filter(x=>x.h.length>4):[];
function plAvisos(st){const C=st.casa,out=[];if(!C||!tbCo(st.sup.norma))return out;const t=C.tb;
  for(const r of C.rooms.filter(r=>/escalera/i.test(r.n)&&(r.f||0)===(t.f||0))){const dentro=t.x>r.x+.15&&t.x<r.x+r.w-.15&&t.y>r.y+.15&&t.y<r.y+r.h-.15,cerca=t.x>=r.x-.15&&t.x<=r.x+r.w+.15&&t.y>=r.y-.15&&t.y<=r.y+r.h+.15;
    if(cerca&&!dentro){out.push({k:'bad',t:'El tablero está en una pared junto a los peldaños de la escalera: no se permite (RETIE 3.17.8 v). Muévelo a otra pared en el plano.'});break;}}
  const s=plSinTomas(C);if(s.length)out.push({k:'warn',t:`Faltan tomacorrientes en ${s.map(x=>x.r.n+(C.pisos>1?' (piso '+((x.r.f||0)+1)+')':'')).join(', ')}: ningún punto de pared debe quedar a más de 1,8 m de uno (RETIE 3.28.1 o; NTC 2050 210.52, por verificar).`});
  return out;}
/* filas para la lista de materiales */
function plBom(st,add){const C=st.casa;if(!C)return;const k=t=>C.pts.filter(p=>p.t===t).length;
  const t=k('toma'),l=k('luz'),s=k('int'),c=k('conm');if(t)add('pltoma','Tomacorriente doble con polo a tierra (según el plano)',t);if(l)add('plluz','Salida de iluminación: caja y portalámpara o luminaria (según el plano)',l);if(s)add('plint','Interruptor sencillo para luz (según el plano)',s);if(c)add('plconm','Interruptor conmutable (según el plano)',c);}
/* dibujo en centímetros; se usa en pantalla y en el PDF */
function plSvg(st,o){const C=st.casa,W=C.w*100,H=C.h*100,R=plRutas(st),col={},F=(o&&o.f)||0,aqui=p=>(p.f||0)===F;R.forEach(r=>{col[r.d.id]=r;});const img=o&&o.img,V=(o&&o.vista)||'color',solo=(o&&o.solo)||'',tenue=c=>solo&&c!==solo?.15:1;let nombres='';
  let s=`<rect x="0" y="0" width="${W}" height="${H}" fill="#fff" stroke="#0f172a" stroke-width="3"/>`;
  if(img)s+=`<image href="${img}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMin meet" opacity=".55"/>`;
  for(let x=100;x<W;x+=100)s+=`<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#e2e8f0" stroke-width="2"/>`;
  for(let y=100;y<H;y+=100)s+=`<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#e2e8f0" stroke-width="2"/>`;
  for(const r of C.rooms.filter(aqui)){const on=o&&o.sel===r.id;s+=`<g data-pl="${r.id}"><rect x="${r.x*100}" y="${r.y*100}" width="${r.w*100}" height="${r.h*100}" fill="#64748b" fill-opacity=".06" stroke="${on?'#f97316':'#334155'}" stroke-width="${on?9:7}"/></g>`;nombres+=`<text stroke="#fff" stroke-width="7" paint-order="stroke" pointer-events="none" x="${r.x*100+14}" y="${r.y*100+34}" font-size="24" font-weight="700" fill="#334155">${esc(r.n)}</text><text stroke="#fff" stroke-width="7" paint-order="stroke" pointer-events="none" x="${r.x*100+14}" y="${r.y*100+60}" font-size="19" fill="#64748b">${String(r.w).replace('.',',')} × ${String(r.h).replace('.',',')} m</text>`;}
  for(const v of (C.vanos||[]).filter(aqui)){const x=v.x*100,y=v.y*100,m=v.w*50,on=o&&o.sel===v.id,c=on?'#f97316':v.t==='puerta'?'#92400e':'#0284c7';
    const marco=`<line x1="${x-m}" y1="${y}" x2="${x+m}" y2="${y}" stroke="#fff" stroke-width="12"/>`+(v.t==='puerta'?`<path d="M${x-m} ${y}v${-2*m}A${2*m} ${2*m} 0 0 1 ${x+m} ${y}" fill="none" stroke="${c}" stroke-width="5"/>`:`<path d="M${x-m} ${y-7}h${2*m}M${x-m} ${y+7}h${2*m}M${x-m} ${y-12}v24M${x+m} ${y-12}v24" fill="none" stroke="${c}" stroke-width="5"/>`);
    s+=`<g data-pl="${v.id}"${v.v?` transform="rotate(90 ${x} ${y})"`:''}><rect x="${x-m}" y="${y-22}" width="${2*m}" height="44" fill="transparent"/>${marco}</g>`;}
  for(const r of R){if(!r.n)continue;const d=r.tramos.filter(t=>aqui(t.a)||aqui(t.b)).map(t=>`M${t.a.x*100} ${t.a.y*100}H${t.b.x*100}V${t.b.y*100}`).join('');if(d)s+=`<path d="${d}" fill="none" stroke="${V==='simbolos'?'#475569':r.col}" stroke-width="${V==='simbolos'?3:5}"${V==='equipos'?'':' stroke-dasharray="14 8"'} opacity="${tenue(r.d.id)}" pointer-events="none"/>`;}
  s+=nombres;
  if(o&&o.huecos&&tbCo(st.sup.norma))for(const x of plSinTomas(C).filter(x=>aqui(x.r)))s+=x.h.map(q=>`<circle cx="${q.x*100}" cy="${q.y*100}" r="7" fill="#ef4444" opacity=".75" pointer-events="none"/>`).join('');
  for(const p of C.pts.filter(aqui)){const r=col[p.c],c=r?r.col:'#94a3b8',x=p.x*100,y=p.y*100,on=o&&o.sel===p.id;
    s+=`<g data-pl="${p.id}" opacity="${tenue(p.c)}"><circle cx="${x}" cy="${y}" r="34" fill="transparent"/>${on?`<circle cx="${x}" cy="${y}" r="33" fill="none" stroke="#f97316" stroke-width="6"/>`:''}${plIcono(p.t,x,y,c,V)}<text x="${x}" y="${y+48}" text-anchor="middle" font-size="19" font-weight="700" fill="${V==='simbolos'?'#0f172a':c}" stroke="#fff" stroke-width="5" paint-order="stroke">${r?r.tag:'?'}</text></g>`;}
  const t=C.tb;if(aqui(t))s+=`<g data-pl="tb"><rect x="${t.x*100-32}" y="${t.y*100-24}" width="64" height="48" rx="6" fill="#0f172a" stroke="${o&&o.sel==='tb'?'#f97316':'#fff'}" stroke-width="5"/><text x="${t.x*100}" y="${t.y*100+8}" text-anchor="middle" font-size="22" font-weight="700" fill="#fff">TAB</text></g>`;
  return s;}
function plTubos(){const U=tuCalc(S);
  return `<div class="card"><div class="ctitle">TUBERÍA Y CABLE</div><label class="f">Tipo de tubería<select data-pa="tubo">${Object.entries(TU_TUBO).map(([k,v])=>`<option value="${k}"${U.tipo===k?' selected':''}>${v.n}</option>`).join('')}</select></label><table class="tbl" style="width:100%;font-size:13px;border-collapse:collapse"><tr><th align="left">Circuito</th><th>Cables</th><th>Tubo</th><th>Metros</th></tr>${U.cir.map(c=>`<tr><td><b>${c.tag}</b> ${esc(c.d.name)}${c.plano?'':' *'}</td><td align="center">${c.n} × ${tbLab(c.d.mm,S.sup.norma)}</td><td align="center">${TU_DIAM[c.k]}</td><td align="center">${c.m}</td></tr>`).join('')}</table><label class="f" style="flex-direction:row;gap:6px;align-items:center"><input type="checkbox" data-pa="comp"${S.casa.comp?' checked':''}>Compartir tubo donde los recorridos coinciden (máx. 3 circuitos)</label>${S.casa.comp?`<p class="hint" style="margin:0;color:#475569">Circuitos juntos en un tubo aguantan menos corriente: toca «Usar estas distancias» para que el tablero lo revise.</p>`:''}<label class="f" style="flex-direction:row;gap:6px;align-items:center"><input type="checkbox" data-pa="vista"${S.casa.vista?' checked':''}>Tubería a la vista (abrazaderas y franjas naranjas)</label><p class="hint" style="margin:6px 0 0;color:#475569">* Sin puntos en el plano: usa la distancia escrita en el tablero. Diámetros estimados: verifícalos con la NTC 2050 o el catálogo del tubo. Bajo tierra o con humedad permanente no uses metal sin protección (RETIE 3.17.6.1 b). Tubo a la vista: franjas naranjas (3.17.6.1 a). La lista completa de materiales está en «Resumen y PDF».</p></div>`;}
function plTabla(R){return `<table class="tbl" style="width:100%;font-size:13px;border-collapse:collapse"><tr><th align="left">Circuito</th><th>Puntos</th><th>Plano</th><th>En el tablero</th></tr>`+
  R.map(r=>`<tr><td><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${r.col}"></i> <b>${r.tag}</b> ${esc(r.d.name)}</td><td align="center">${r.n||'—'}</td><td align="center">${r.n?`${r.len} m<br><small style="color:#64748b">↔${r.h} ↕${r.v}${r.bajo?' piso':''}</small>`:'—'}</td><td align="center">${r.d.len} m</td></tr>`).join('')+'</table>';}
function plLienzo(img){const C=S.casa,iso=plVista==='iso'?plIso(S,{f:plF,solo:plSolo}):null;
  return `<svg id="${iso?'plIso':'plSvg'}" viewBox="${iso?iso.vb:`-30 -30 ${C.w*100+60} ${C.h*100+90}`}" style="width:100%;max-height:75vh;${iso?'':`touch-action:none;cursor:${plTool==='mover'?'default':'crosshair'}`}" font-family="Inter, system-ui, sans-serif" role="img" aria-label="${iso?'Vista 3D de las instalaciones':'Plano de la casa, editable'}">${iso?iso.s:plSvg(S,{sel:plSel,img,f:plF,vista:plVista,solo:plSolo,huecos:true})}</svg>`;}
function plRender(){const box=$('#plBody');if(!box)return;if(!S.casa)S.casa=plVacia();const C=S.casa,cs=plCircs(S),R=plRutas(S);
  if(plCir&&!cs.some(d=>d.id===plCir))plCir='';if(!plCir&&cs[0])plCir=cs[0].id;plF=Math.min(plF,C.pisos-1);
  const p=C.pts.find(x=>x.id===plSel),r=C.rooms.find(x=>x.id===plSel),v=C.vanos.find(x=>x.id===plSel),opts=x=>`<option value="">Sin circuito</option>`+cs.map((d,i)=>`<option value="${d.id}"${d.id===x?' selected':''}>Q${i+1} ${esc(d.name)}</option>`).join('');
  const inp=(a,l,val,step)=>`<label class="f" style="flex:1;min-width:90px">${l}<input type="number" ${a} value="${val}" step="${step||.5}" min="0"></label>`;
  const ref=plBg(C,plF),img=ref?bgSrc(ref):'';if(ref&&img==='')setTimeout(()=>{if(tbView==='plano')plRender();},300);
  const btn=(a,k,n)=>`<button class="btn${plTool===k&&a==='pt'?' pri':''}" type="button" data-${a}="${k}">${n}</button>`,sueltos=R.filter(x=>x.suelto).map(x=>x.tag);
  const sel=p?`<div class="card"><div class="ctitle">${PL_T[p.t].n.toUpperCase()}</div><label class="f">Circuito<select data-pf="c">${opts(p.c)}</select></label><button class="btn danger" type="button" data-pa="del">Quitar</button></div>`
    :r?`<div class="card"><div class="ctitle">CUARTO</div><label class="f">Nombre<input type="text" data-pf="n" value="${esc(r.n)}" maxlength="30"></label><div class="row">${inp('data-pf="w"','Ancho (m)',r.w,.1)}${inp('data-pf="h"','Largo (m)',r.h,.1)}</div><button class="btn danger" type="button" data-pa="del">Quitar</button></div>`
    :v?`<div class="card"><div class="ctitle">${PL_VANO[v.t].n.toUpperCase()}</div>${inp('data-pf="w"','Ancho (m)',v.w,.1)}<div class="row"><button class="btn" type="button" data-pa="gira">Girar</button><button class="btn danger" type="button" data-pa="del">Quitar</button></div></div>`:'';
  box.innerHTML=`<div class="tools"><div class="grp"><span>Poner en el plano</span><div style="display:flex;gap:6px;flex-wrap:wrap">${btn('pt','mover','Mover / editar')}${Object.entries(PL_T).map(([k,x])=>btn('pt',k,'+ '+x.n)).join('')}${btn('pa','room','+ Cuarto')}${btn('pa','puerta','+ Puerta')}${btn('pa','ventana','+ Ventana')}</div></div>
    <div class="grp"><span>Circuito de lo que pongas</span><select data-pa="cir" aria-label="Circuito" style="background:var(--card);color:var(--ink);border-color:var(--line)">${opts(plCir)}</select></div>
    <div class="grp"><span>Forma de verlo</span><div style="display:flex;gap:6px;flex-wrap:wrap">${Object.entries(PL_VISTAS).map(([k,n])=>`<button class="btn${plVista===k?' pri':''}" type="button" data-vista="${k}" aria-pressed="${plVista===k}">${n}</button>`).join('')}</div></div>
    <div class="grp"><span>Resaltar</span><select data-pa="solo" aria-label="Resaltar circuito" style="background:var(--card);color:var(--ink);border-color:var(--line)"><option value="">Todos los circuitos</option>${cs.map((d,i)=>`<option value="${d.id}"${d.id===plSolo?' selected':''}>Q${i+1} ${esc(d.name)}</option>`).join('')}</select></div>
    ${C.pisos>1&&plVista!=='iso'?`<div class="grp"><span>Piso que ves</span><div style="display:flex;gap:6px">${[...Array(C.pisos)].map((_,i)=>`<button class="btn${plF===i?' pri':''}" type="button" data-piso="${i}">Piso ${i+1}</button>`).join('')}</div></div>`:''}</div>
    ${plAvisos(S).map(a=>`<div class="pmsg warn">${a.k==='bad'?'⛔ ':''}${esc(a.t)}${/tomacorrientes/.test(a.t)?' Los puntos rojos marcan esas paredes.':''}</div>`).join('')}
    ${sueltos.length?`<div class="pmsg warn">Los conmutables van de a dos: falta la pareja en ${sueltos.join(', ')}.</div>`:''}
    <div class="sgrid tbgrid"><div class="card" style="padding:10px">${plLienzo(img)}
      <p class="hint" style="margin:6px 0 0;color:#475569">${plVista==='iso'?'Vista 3D: se ve por dónde sube, corre y baja cada cable. Para mover o agregar, usa otra vista.':'Cada cuadro es de 1 m. Elige qué poner y toca el plano. Con «Mover / editar» arrastras puntos, cuartos, puertas y el tablero (TAB).'}</p></div>
    <div class="rcol">${sel}
      <div class="card"><div class="ctitle">DISTANCIAS DE CABLE</div>${plTabla(R)}<button class="btn pri" type="button" data-pa="apl"${R.some(x=>x.n)?'':' disabled'}>Usar estas distancias en el tablero</button><p class="hint" style="margin:6px 0 0;color:#475569">Estimado: ↔ horizontal en ángulo recto, ↕ subidas y bajadas (tablero a 1,5 m, tomas a 0,4 m, interruptores a 1,2 m) y 10 % de holgura. La distancia es hasta el punto más lejano; ↔ y ↕ suman todo el tubo del circuito. Mide en obra antes de comprar.</p></div>
      ${plTubos()}
      <div class="card"><div class="ctitle">MEDIDAS DE LA CASA</div><div class="row">${inp('data-pc="w"','Ancho (m)',C.w)}${inp('data-pc="h"','Largo (m)',C.h)}${inp('data-pc="alt"','Alto del techo (m)',C.alt,.1)}<label class="f" style="flex:1;min-width:90px">Pisos<select data-pc="pisos">${[1,2,3,4].map(n=>`<option${n===C.pisos?' selected':''}>${n}</option>`).join('')}</select></label></div>
        <label class="f">Las tomas van desde el tablero<select data-pc="tomas"><option value="piso"${C.tomas!=='techo'?' selected':''}>bajando, por el piso</option><option value="techo"${C.tomas==='techo'?' selected':''}>subiendo, por el techo</option></select></label>
        <div class="row"><label class="btn" style="cursor:pointer">${ref?'Cambiar':'Subir'} foto del plano${C.pisos>1?' (piso '+(plF+1)+')':''}<input type="file" accept="image/*" data-pa="bg" hidden></label>${ref?'<button class="btn" type="button" data-pa="sinbg">Quitar foto</button>':''}</div>
        <p class="hint" style="margin:6px 0 0;color:#475569">La foto se ajusta al ancho que escribas: pon el ancho real de lo que se ve en ella.</p></div></div></div>`;}
(()=>{const box=$('#plBody');if(!box)return;const snap=v=>Math.round(v*10)/10;
  const pos=e=>{const sv=$('#plSvg'),q=sv.createSVGPoint();q.x=e.clientX;q.y=e.clientY;const u=q.matrixTransform(sv.getScreenCTM().inverse()),C=S.casa;return {x:snap(plNum(u.x/100,0,0,C.w)),y:snap(plNum(u.y/100,0,0,C.h))};};
  const obj=id=>id==='tb'?S.casa.tb:S.casa.pts.find(x=>x.id===id)||S.casa.vanos.find(x=>x.id===id)||S.casa.rooms.find(x=>x.id===id);
  box.addEventListener('pointerdown',e=>{if(!e.target.closest('#plSvg'))return;e.preventDefault();const at=pos(e);
    if(plTool!=='mover'){const id=uid();S.casa.pts.push({id,t:plTool,x:at.x,y:at.y,f:plF,c:plCir});plSel=id;commit();plRender();return;}
    const g=e.target.closest('[data-pl]');plSel=g?g.dataset.pl:null;if(g){const o=obj(plSel);plDrag={id:plSel,dx:o.x-at.x,dy:o.y-at.y,mov:false};}plRender();});
  window.addEventListener('pointermove',e=>{if(!plDrag||tbView!=='plano')return;const at=pos(e),o=obj(plDrag.id);if(!o)return;const x=snap(plNum(at.x+plDrag.dx,0,0,S.casa.w)),y=snap(plNum(at.y+plDrag.dy,0,0,S.casa.h));
    if(x!==o.x||y!==o.y){o.x=x;o.y=y;plDrag.mov=true;$('#plSvg').innerHTML=plSvg(S,{sel:plSel,img:plBg(S.casa,plF)?bgSrc(plBg(S.casa,plF)):'',f:plF,vista:plVista,solo:plSolo,huecos:true});}});
  const fin=()=>{if(!plDrag)return;const m=plDrag.mov;plDrag=null;if(m){commit();plRender();}};
  window.addEventListener('pointerup',fin);window.addEventListener('pointercancel',fin);
  box.addEventListener('click',e=>{const t=e.target.closest('[data-pt]');if(t){plTool=t.dataset.pt;plSel=null;plRender();return;}
    const vs=e.target.closest('[data-vista]');if(vs){plVista=vs.dataset.vista;plSel=null;plRender();return;}
    const pz=e.target.closest('[data-piso]');if(pz){plF=+pz.dataset.piso;plSel=null;plRender();return;}
    const b=e.target.closest('button[data-pa]');if(!b)return;const a=b.dataset.pa,C=S.casa;
    if(a==='room'){const id=uid(),n=C.rooms.length;C.rooms.push({id,n:'Cuarto '+(n+1),x:1+(n%4)*.5,y:1+(n%4)*.5,f:plF,w:Math.min(3,C.w),h:Math.min(3,C.h)});plSel=id;plTool='mover';}
    if(a==='puerta'||a==='ventana'){const id=uid(),n=C.vanos.length;C.vanos.push({id,t:a,x:Math.min(C.w-1,2+(n%4)),y:Math.min(C.h-1,2),f:plF,w:PL_VANO[a].w,v:false});plSel=id;plTool='mover';}
    if(a==='gira'){const v=C.vanos.find(x=>x.id===plSel);if(v)v.v=!v.v;}
    if(a==='del'){C.vanos=C.vanos.filter(x=>x.id!==plSel);C.pts=C.pts.filter(x=>x.id!==plSel);C.rooms=C.rooms.filter(x=>x.id!==plSel);plSel=null;}
    if(a==='sinbg'){if(plF)delete C.bgs[plF];else C.bg='';}
    if(a==='apl'){plAplicar();plRender();return;}
    commit();plRender();});
  box.addEventListener('change',async e=>{const t=e.target,C=S.casa;
    if(t.dataset.pa==='cir'){plCir=t.value;return;}
    if(t.dataset.pa==='solo'){plSolo=t.value;plRender();return;}
    if(t.dataset.pa==='comp'||t.dataset.pa==='vista'){C[t.dataset.pa]=t.checked;if(t.dataset.pa==='comp'&&!t.checked)plRutas(S).forEach(r=>{if(r.n)r.d.g=1;});commit();plRender();return;}
    if(t.dataset.pa==='tubo'){S.sup.tubo=t.value==='emt'?'emt':'pvc';commit();plRender();return;}
    if(t.dataset.pa==='bg'){const f=t.files[0];if(!f)return;try{const r=await fileToCanvas(f),ref=uid();await bgStore(ref,canvasJpeg(r.c));if(plF)C.bgs[plF]=ref;else{C.bg=ref;C.h=Math.round(C.w*r.c.height/r.c.width*10)/10;}}catch(er){toast('No pude leer esa imagen.');return;}}
    else if(t.dataset.pc){const k=t.dataset.pc;if(k==='tomas'){C.tomas=t.value==='techo'?'techo':'piso';}else if(k==='pisos'){C.pisos=Math.round(plNum(t.value,1,1,4));Object.assign(C,plNorm(C));}else C[k]=plNum(t.value,C[k],2,k==='alt'?6:60);}
    else if(t.dataset.pf){const o=obj(plSel);if(!o)return;const k=t.dataset.pf;o[k]=k==='w'||k==='h'?plNum(t.value,o[k],.4,60):t.value;}
    else return;
    commit();plRender();});
})();
