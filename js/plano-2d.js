/* ---------- geometría ---------- */
const snap=v=>grid?Math.round(v/5)*5:Math.round(v);
function dSeg(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-ax-t*dx,py-ay-t*dy);}
function onCable(c,x,y,tol){for(let i=0;i<c.pts.length-1;i++){const a=c.pts[i],b=c.pts[i+1];if(dSeg(x,y,a[0],a[1],b[0],b[1])<=tol)return true;}return false;}
function roomAt(x,y,f){let best=null;for(const r of S.rooms){if(r.kind==='field')continue;if(x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h&&(f==null||r.f===f)){if(!best||r.w*r.h<best.w*best.h)best=r;}}return best;}
const isRack=d=>typeOf(d.t).shape==='rack';
const rackItems=d=>(d&&Array.isArray(d.items)?d.items:[]);
const rackHW=d=>Math.max(48,(8+28*rackItems(d).length)/2);
function devHit(d,x,y,tol){if(isRack(d))return Math.abs(x-d.x)<=rackHW(d)+tol&&Math.abs(y-d.y)<=26+tol;return Math.hypot(x-d.x,y-d.y)<=14+tol;}
function devTouches(d,c){if(isRack(d))return c.pts.some(p=>devHit(d,p[0],p[1],6));return onCable(c,d.x,d.y,16);}
function nets(){
  const n=S.cables.length,p=[...Array(n).keys()];const fd=i=>p[i]===i?i:(p[i]=fd(p[i]));
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){if(i===j)continue;const a=S.cables[i],b=S.cables[j];
    const e1=a.pts[0],e2=a.pts[a.pts.length-1];
    if(onCable(b,e1[0],e1[1],6)||onCable(b,e2[0],e2[1],6))p[fd(i)]=fd(j);}
  const m=new Map();S.cables.forEach((c,i)=>{const r=fd(i);if(!m.has(r))m.set(r,[]);m.get(r).push(c);});
  return [...m.values()];
}
function links(){
  const L=new Map(S.devs.map(d=>[d.id,new Set()]));
  for(const net of nets()){const ds=S.devs.filter(d=>net.some(c=>devTouches(d,c)));
    for(const a of ds)for(const b of ds)if(a!==b)L.get(a.id).add(b.id);}
  return L;
}
function where(d){if(d.loc)return d.loc;const r=roomAt(d.x,d.y,d.f);if(!r)return 'Exterior';return r.name||'Espacio sin nombre';}
const pad=n=>String(n).padStart(2,'0');
/* filas del inventario: cada rack se abre en los equipos que tiene, en orden de conexión */
const PRE={une:'ISP',mk:'RTR',sw:'SW'};
function rackIds(r,n){const used={};return rackItems(r).map(tid=>{const t=typeOf(tid),p=PRE[tid]||t.short||'EQ';used[p]=(used[p]||0)+1;return p+'-'+n+(used[p]>1?'-'+used[p]:'');});}
function rackDist(r,n){const its=rackItems(r),ids=rackIds(r,n);if(!its.length)return r.name||'Rack';let k=-1;its.forEach((tid,i)=>{if(tid==='sw'||typeOf(tid).short==='SW')k=i;});return ids[k>=0?k:its.length-1];}
function invRows(){
  const L=links(),racks=S.devs.filter(isRack),rn=new Map(racks.map((r,i)=>[r.id,pad(i+1)]));
  const ref=id=>{const d=S.devs.find(x=>x.id===id);if(!d)return '';return rn.has(id)?rackDist(d,rn.get(id)):(d.name||typeOf(d.t).short);};
  const rows=[];
  for(const r of racks){const n=rn.get(r.id),loc=where(r)+' · '+(r.name||'Rack'),its=rackItems(r),ids=rackIds(r,n),dist=rackDist(r,n);
    const others=[...L.get(r.id)].filter(id=>{const d=S.devs.find(x=>x.id===id);return d&&typeOf(d.t).infra;}).map(ref);
    if(!its.length)rows.push({id:r.name||'Rack',eq:'Rack (sin equipos)',loc,con:others.join(' · ')||'—',dev:r});
    its.forEach((tid,i)=>{const t=typeOf(tid);let con=i===0?(tid==='une'||/m[oó]dem|ont|isp/i.test(t.name)?'Internet':'—'):ids[i-1];
      if(ids[i]===dist&&others.length)con=[con,...others].filter(x=>x&&x!=='—').join(' · ');
      rows.push({id:ids[i],eq:t.name,loc,con,dev:r});});}
  const rest=S.devs.filter(d=>!isRack(d)).sort((a,b)=>(typeOf(b.t).infra-typeOf(a.t).infra)||a.name.localeCompare(b.name,'es',{numeric:true}));
  for(const d of rest){const ids=[...L.get(d.id)];const t=typeOf(d.t);
    let con=ids.filter(id=>{const x=S.devs.find(y=>y.id===id);return x&&typeOf(x.t).infra;}).map(ref);
    if(!con.length)con=ids.map(ref);
    rows.push({id:d.name||t.short,eq:t.name,loc:where(d),con:con.join(' · ')||'—',dev:d});}
  return rows;
}

/* ---------- dibujo 2D ---------- */
const svg=$('#plan'),cv=$('#cv');
const visF=f=>vF==='all'||String(f)===vF;
function devShape(d,t){
  const sh=t.short.length>2?8:9,s=esc(t.short);
  if(t.shape==='rack'){const nm=esc(((d&&d.name)||'Rack').toUpperCase()),hw=d?rackHW(d):48,its=d?rackItems(d):['une','mk','sw'];
    return `<rect x="${-hw}" y="-26" width="${hw*2}" height="52" rx="6" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/><text x="${-hw+6}" y="-9" font-size="9" font-weight="700" fill="#0f172a" letter-spacing=".7">${nm}</text>`+
      (its.length?its.map((id,i)=>{const it=typeOf(id),x=-hw+6+i*28;return `<rect x="${x}" y="-1" width="24" height="18" rx="3" fill="${it.color}"/><text x="${x+12}" y="11" text-anchor="middle" font-size="${it.short.length>2?7:8}" font-weight="700" fill="#fff">${esc(it.short)}</text>`;}).join('')
        :`<text x="${-hw+6}" y="12" font-size="8" fill="#64748b">VACÍO</text>`);}
  if(t.shape==='square')return `<rect x="-16" y="-11" width="32" height="22" rx="4" fill="${t.color}"/><text y="3.2" text-anchor="middle" font-size="${sh}" font-weight="700" fill="#fff">${s}</text>`;
  return `<circle r="14.5" fill="none" stroke="${t.color}" stroke-width="1.5"/><circle r="12" fill="${t.color}" stroke="#fff" stroke-width="2"/><text y="3.2" text-anchor="middle" font-size="${sh}" font-weight="700" fill="#fff">${s}</text>`;
}
function riserSVG(x,y,col,txt,side='r'){
  const tp=side==='l'?`x="${x-12}" y="${y+4}" text-anchor="end"`:side==='d'?`x="${x}" y="${y+21}" text-anchor="middle"`:side==='u'?`x="${x}" y="${y-13}" text-anchor="middle"`:`x="${x+12}" y="${y+4}"`;return `<g pointer-events="none"><circle cx="${x}" cy="${y}" r="8.5" fill="#fff" stroke="${col}" stroke-width="2"/><path d="M${x} ${y-5} V${y+5} M${x-3} ${y-2} L${x} ${y-5} L${x+3} ${y-2} M${x-3} ${y+2} L${x} ${y+5} L${x+3} ${y+2}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>${txt?`<text ${tp} font-size="10" font-weight="700" fill="${col}" paint-order="stroke" stroke="#fff" stroke-width="3">${txt}</text>`:''}</g>`;}
function risers(c){const out=[];const dir=(p,q)=>!q?null:Math.abs(q[0]-p[0])>=Math.abs(q[1]-p[1])?(q[0]>p[0]?'r':'l'):(q[1]>p[1]?'d':'u');
  for(let i=1;i<c.pts.length;i++)if(c.pts[i][2]!==c.pts[i-1][2]){const p=c.pts[i],used=[dir(p,c.pts[i-1]),dir(p,c.pts[i+1])];
    out.push([p[0],p[1],c.pts[i-1][2],p[2],['l','r','d','u'].find(x=>!used.includes(x))||'r']);}return out;}
function darker(hex){const n=parseInt(hex.slice(1),16);const r=n>>16,g=n>>8&255,b=n&255;const k=.62;return '#'+[r,g,b].map(v=>Math.round(v*k).toString(16).padStart(2,'0')).join('');}
function planBody(exp){
  let o='';
  const rs=[...S.rooms].sort((a,b)=>(a.kind==='field'?0:a.f)-(b.kind==='field'?0:b.f));
  for(const r of rs){
    const v=exp||visF(r.f),op=v?1:.2,pe=v?'':' pointer-events="none"';
    if(r.kind==='field'){
      const cx=r.x+r.w/2,cy=r.y+r.h/2,gw=r.w*.11,gh=r.h*.48,cr=Math.min(r.w,r.h)*.18;
      o+=`<g data-id="${r.id}" opacity="${op}"${pe}><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#ecfdf5" stroke="#86efac" stroke-width="2"/><line x1="${cx}" y1="${r.y}" x2="${cx}" y2="${r.y+r.h}" stroke="#86efac" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${cr}" fill="none" stroke="#86efac" stroke-width="2"/><rect x="${r.x}" y="${cy-gh/2}" width="${gw}" height="${gh}" fill="none" stroke="#86efac" stroke-width="2"/><rect x="${r.x+r.w-gw}" y="${cy-gh/2}" width="${gw}" height="${gh}" fill="none" stroke="#86efac" stroke-width="2"/>`;
      if(r.name)o+=`<text x="${r.x+8}" y="${r.y+r.h-9}" font-size="10" font-weight="600" fill="#15803d" letter-spacing=".8">${esc(r.name.toUpperCase())}</text>`;
      o+='</g>';continue;
    }
    o+=`<g data-id="${r.id}" opacity="${op}"${pe}><rect x="${r.x+1}" y="${r.y+1}" width="${r.w-2}" height="${r.h-2}" fill="${r.rack?'#fff7ed':'#ffffff'}" stroke="#334155" stroke-width="2"/>`;
    if(r.name){const narrow=r.w<110,fs=narrow?10:11,px=narrow?7:11;const words=r.name.toUpperCase().split(/\s+/);const maxc=Math.max(4,Math.floor((r.w-px*2)/(fs*.72)));
      const lines=[];let cur='';for(const w of words){if((cur+' '+w).trim().length>maxc&&cur){lines.push(cur);cur=w;}else cur=(cur+' '+w).trim();}if(cur)lines.push(cur);
      lines.forEach((ln,i)=>{o+=`<text x="${r.x+px}" y="${r.y+r.h-10-(lines.length-1-i)*14}" font-size="${fs}" font-weight="600" fill="#475569" letter-spacing="${narrow?.3:.66}">${esc(ln)}</text>`;});}
    o+='</g>';
  }
  const dots=[];
  for(const c of S.cables){
    const ct=ctypeOf(c.t),v=exp||c.pts.some(p=>visF(p[2])),op=v?1:.2,pe=v?'':' pointer-events="none"';
    const pts=c.pts.map(p=>p[0]+','+p[1]).join(' ');
    o+=`<g data-id="${c.id}" opacity="${op}"${pe}><polyline points="${pts}" fill="none" stroke="${ct.color}" stroke-width="${ct.w}" stroke-linejoin="miter"/>`;
    if(!exp)o+=`<polyline points="${pts}" fill="none" stroke="transparent" stroke-width="14"/>`;
    o+='</g>';
    for(const e of [c.pts[0],c.pts[c.pts.length-1]])for(const b of S.cables){if(b===c)continue;
      const be=[b.pts[0],b.pts[b.pts.length-1]];
      if(onCable(b,e[0],e[1],4)&&!be.some(p=>Math.hypot(p[0]-e[0],p[1]-e[1])<3)&&!S.devs.some(d=>devHit(d,e[0],e[1],2)))dots.push(`<circle cx="${e[0]}" cy="${e[1]}" r="4.5" fill="${ct.color}" opacity="${op}"/>`);}
  }
  o+=dots.join('');
  for(const c of S.cables){const ct=ctypeOf(c.t),v=exp||c.pts.some(p=>visF(p[2]));if(!v)continue;for(const [x,y,a,b,sd] of risers(c))o+=riserSVG(x,y,darker(ct.color),a+'↔'+b,sd);}
  for(const d of S.devs){
    const t=typeOf(d.t),v=exp||visF(d.f),op=v?1:.2,pe=v?'':' pointer-events="none"';
    o+=`<g data-id="${d.id}" transform="translate(${d.x} ${d.y})" opacity="${op}"${pe}>${devShape(d,t)}`;
    if(d.name&&t.shape!=='rack')o+=`<text y="${t.shape==='square'?-17:-23}" text-anchor="middle" font-size="11" font-weight="700" fill="${darker(t.color)}">${esc(d.name)}</text>`;
    o+='</g>';
  }
  for(const l of S.labels){
    const v=exp||visF(l.f),op=v?1:.2,pe=v?'':' pointer-events="none"';const tx=l.upper?l.text.toUpperCase():l.text;
    o+=`<g data-id="${l.id}" opacity="${op}"${pe}>`;
    if(l.arrow)o+=`<path d="M${l.x+6} ${l.y+1} V${l.y-9} M${l.x+2} ${l.y-5} L${l.x+6} ${l.y-9} L${l.x+10} ${l.y-5}" fill="none" stroke="${l.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;
    o+=`<text x="${l.x+(l.arrow?18:0)}" y="${l.y}" font-size="11" font-weight="600" fill="${l.color}" letter-spacing="${l.upper?.66:0}">${esc(tx)}</text></g>`;
  }
  return o;
}
function labelW(l){return (l.arrow?18:0)+l.text.length*(l.upper?8:6.6);}
function render2D(){
  if(S.kind==='rack')return;
  const r=cv.getBoundingClientRect(),W=Math.max(1,r.width),H=Math.max(1,r.height);
  const vb=`${view.x} ${view.y} ${W/view.k} ${H/view.k}`;svg.setAttribute('viewBox',vb);bgLayer(vb);
  let o=bgEdit&&S.bg?`<g pointer-events="none">${planBody(false)}</g>`:planBody(false);
  if(bgEdit&&S.bg&&S.bg.show){const B=S.bg,bh=B.w/B.ar,z=Math.max(7,10/view.k);
    o+=`<rect x="${B.x}" y="${B.y}" width="${B.w}" height="${bh}" fill="none" stroke="#ea580c" stroke-width="${2/view.k}" stroke-dasharray="${8/view.k} ${5/view.k}" pointer-events="none"/>`;
    for(const [c,x,y] of [['nw',B.x,B.y],['ne',B.x+B.w,B.y],['sw',B.x,B.y+bh],['se',B.x+B.w,B.y+bh]])o+=`<rect data-bgh="${c}" x="${x-z}" y="${y-z}" width="${z*2}" height="${z*2}" rx="${z*.3}" fill="#fff" stroke="#ea580c" stroke-width="${2/view.k}" style="cursor:${c==='nw'||c==='se'?'nwse':'nesw'}-resize"/>`;}
  const hs=Math.max(5,8/view.k),sw=1.5/view.k,dash=`stroke-dasharray="${6/view.k} ${4/view.k}"`;
  const [it,k]=sel?find(sel):[null,null];
  if(it){
    if(k==='rooms'){o+=`<rect x="${it.x-3}" y="${it.y-3}" width="${it.w+6}" height="${it.h+6}" fill="none" stroke="#2563eb" stroke-width="${sw*1.5}" ${dash} pointer-events="none"/>`;
      for(const [h,x,y] of [['nw',it.x,it.y],['ne',it.x+it.w,it.y],['sw',it.x,it.y+it.h],['se',it.x+it.w,it.y+it.h]])o+=`<rect data-h="${h}" x="${x-hs}" y="${y-hs}" width="${hs*2}" height="${hs*2}" fill="#fff" stroke="#2563eb" stroke-width="${sw}" style="cursor:${h==='nw'||h==='se'?'nwse':'nesw'}-resize"/>`;}
    if(k==='devs'){if(isRack(it))o+=`<rect x="${it.x-rackHW(it)-5}" y="${it.y-31}" width="${rackHW(it)*2+10}" height="62" rx="8" fill="none" stroke="#2563eb" stroke-width="${sw*1.5}" ${dash} pointer-events="none"/>`;
      else o+=`<circle cx="${it.x}" cy="${it.y}" r="24" fill="none" stroke="#2563eb" stroke-width="${sw*1.5}" ${dash} pointer-events="none"/>`;}
    if(k==='labels')o+=`<rect x="${it.x-5}" y="${it.y-15}" width="${labelW(it)+10}" height="21" fill="none" stroke="#2563eb" stroke-width="${sw*1.5}" ${dash} pointer-events="none"/>`;
    if(k==='cables')for(let i=0;i<it.pts.length-1;i++){const p=it.pts[i],q=it.pts[i+1],L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L*view.k<34)continue;
      const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2,hz=p[1]===q[1],vt=p[0]===q[0],z=hs*.75;
      o+=`<g data-h="s${i}" style="cursor:${hz?'ns-resize':vt?'ew-resize':'move'}"><rect x="${mx-z*1.6}" y="${my-z*1.6}" width="${z*3.2}" height="${z*3.2}" fill="transparent"/><rect x="${mx-z}" y="${my-z}" width="${z*2}" height="${z*2}" rx="${z*.4}" fill="#2563eb" stroke="#fff" stroke-width="${sw}"/><path d="${hz?`M${mx} ${my-z*.55}V${my+z*.55}`:vt?`M${mx-z*.55} ${my}H${mx+z*.55}`:`M${mx-z*.5} ${my}H${mx+z*.5}M${mx} ${my-z*.5}V${my+z*.5}`}" stroke="#fff" stroke-width="${sw*1.2}"/></g>`;}
    if(k==='cables')it.pts.forEach((p,i)=>{o+=`<circle data-h="p${i}" cx="${p[0]}" cy="${p[1]}" r="${hs*(i===selPt?1.15:.9)}" fill="${i===selPt?'#2563eb':'#fff'}" stroke="#2563eb" stroke-width="${sw*1.5}" style="cursor:move"/>`;});
  }
  if(tool==='link'&&linkA){const d=S.devs.find(x=>x.id===linkA);if(d){if(isRack(d))o+=`<rect x="${d.x-rackHW(d)-6}" y="${d.y-32}" width="${rackHW(d)*2+12}" height="64" rx="9" fill="none" stroke="#f59e0b" stroke-width="${3/view.k}" pointer-events="none"/>`;else o+=`<circle cx="${d.x}" cy="${d.y}" r="24" fill="none" stroke="#f59e0b" stroke-width="${3/view.k}" pointer-events="none"/>`;}}
  if(drag&&drag.mode==='newroom'){const x=Math.min(drag.sx,drag.x),y=Math.min(drag.sy,drag.y);o+=`<rect x="${x}" y="${y}" width="${Math.abs(drag.x-drag.sx)}" height="${Math.abs(drag.y-drag.sy)}" fill="#fff" fill-opacity=".8" stroke="#2563eb" stroke-width="${sw*1.5}" ${dash}/>`;}
  if(draft){const ct=ctypeOf(draft.t);const pts=draft.pts.map(p=>p[0]+','+p[1]);if(draft.cur)pts.push(draft.cur[0]+','+draft.cur[1]);
    o+=`<polyline points="${pts.join(' ')}" fill="none" stroke="${ct.color}" stroke-width="${ct.w}" stroke-opacity=".75" pointer-events="none"/>`;
    draft.pts.forEach(p=>{o+=`<circle cx="${p[0]}" cy="${p[1]}" r="${4/view.k+1}" fill="${ct.color}" pointer-events="none"/>`;});
    for(const [x,y,a,b,sd] of risers(draft))o+=riserSVG(x,y,darker(ct.color),a+'↔'+b,sd);}
  svg.innerHTML=o;
  $('#undo').disabled=hi<=0;$('#redo').disabled=hi>=hist.length-1;
}
function bbox(){
  let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;const add=(x,y)=>{a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y);};
  S.rooms.forEach(r=>{add(r.x,r.y);add(r.x+r.w,r.y+r.h);});
  S.devs.forEach(v=>{if(isRack(v)){add(v.x-rackHW(v)-2,v.y-28);add(v.x+rackHW(v)+2,v.y+28);}else{add(v.x-26,v.y-36);add(v.x+26,v.y+16);}});
  S.cables.forEach(cb=>cb.pts.forEach(p=>add(p[0],p[1])));S.labels.forEach(l=>{add(l.x,l.y-14);add(l.x+labelW(l),l.y+6);});
  if(a===Infinity)return {x:0,y:0,w:800,h:600};
  return {x:a,y:b,w:c-a,h:d-b};
}
/* espacio que ocupa la barra de herramientas para no dibujar debajo de ella al ajustar la vista */
function dockPad(c){const d=c&&c.querySelector('.dock');if(!d||!d.offsetWidth)return {l:0,r:0};const w=d.offsetWidth+14;return matchMedia('(max-width:700px)').matches?{l:0,r:w}:{l:w,r:0};}
function fit(){const r=cv.getBoundingClientRect(),bb=bgUnion(bbox()),m=24,P=dockPad(cv),W=r.width-P.l-P.r;if(!r.width||!r.height)return;
  view.k=Math.min((W-m*2)/bb.w,(r.height-m*2)/bb.h,2.5);view.k=Math.max(.15,view.k);
  view.x=bb.x-(P.l+(W-bb.w*view.k)/2)/view.k;view.y=bb.y-(r.height/view.k-bb.h)/2;render2D();}

/* ---------- interacción 2D ---------- */
const hints={sel:'Haz clic en un elemento para editarlo o arrástralo para moverlo. Arrastra el fondo para desplazarte; rueda o pellizco para acercar. Supr borra lo seleccionado.',
  room:'Arrastra sobre la planta para dibujar un espacio nuevo en el piso de trabajo.',
  dev:'Haz clic donde quieras poner el equipo. Puedes poner varios seguidos; Esc para terminar.',
  link:'Haz clic en el primer equipo y luego en el segundo: el cable se traza solo por la ruta más limpia, aunque estén en pisos distintos. Puedes seguir conectando; Esc para terminar.',
  cable:'Haz clic punto por punto (se ajusta a líneas rectas; mantén Alt para diagonal). Para bajar o subir de piso, cambia el "Piso de trabajo" sin terminar el cable: el siguiente punto será la bajante. Doble clic o Enter para terminar, Esc para cancelar.',
  text:'Haz clic donde quieras escribir un texto.'};
function setTool(t){tool=t;if(t!=='cable')draft=null;if(t!=='sel'&&bgEdit){bgEdit=false;bgPanel();}if(t!=='link')linkA=null;
  document.querySelectorAll('#tools button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));
  $('#gDev').hidden=t!=='dev';$('#gCab').hidden=t!=='cable'&&t!=='link';
  const ao=$('#cabType').querySelector('option[value=""]');if(ao)ao.hidden=t!=='link';if(t==='cable'&&!$('#cabType').value)$('#cabType').value=S.ctypes[0].id;if(t==='link')$('#cabType').value='';
  cv.className='cv'+(t==='sel'?'':' draw');$('#hint').textContent=hints[t];render2D();}
document.querySelectorAll('#tools button').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.t)));
function setSeg(q,attr,val){document.querySelectorAll(q+' button').forEach(b=>b.setAttribute('aria-pressed',b.dataset[attr]===String(val)));}
function renderFloorUI(){
  if(S.kind==='rack')return;
  if(aF>S.floors)aF=S.floors;if(vF!=='all'&&+vF>S.floors)vF='all';if(f3!=='all'&&+f3>S.floors)f3='all';
  const nums=Array.from({length:S.floors},(_,i)=>i+1);
  $('#aFloor').innerHTML=nums.map(n=>`<button type="button" data-f="${n}" aria-pressed="${aF===n}">${ord(n)}</button>`).join('');
  $('#vFloor').innerHTML=`<button type="button" data-f="all" aria-pressed="${vF==='all'}">Todos</button>`+nums.map(n=>`<button type="button" data-f="${n}" aria-pressed="${vF===String(n)}">Piso ${n}</button>`).join('');
  $('#pisos').innerHTML=`<button type="button" data-f="all" aria-pressed="${f3==='all'}">Todos</button>`+nums.map(n=>`<button type="button" data-f="${n}" aria-pressed="${f3===String(n)}">${ord(n)}</button>`).join('');
  $('#delF').disabled=S.floors<=1;$('#addF').disabled=S.floors>=8;
}
$('#aFloor').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;aF=+b.dataset.f;renderFloorUI();});
$('#vFloor').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;vF=b.dataset.f;if(vF!=='all')aF=+vF;renderFloorUI();render2D();});
$('#pisos').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;f3=b.dataset.f;renderFloorUI();applyFloor3();});
function twins(r){return S.rooms.filter(o=>o.kind==='room'&&Math.abs(o.x-r.x)<3&&Math.abs(o.y-r.y)<3&&Math.abs(o.w-r.w)<3&&Math.abs(o.h-r.h)<3);}
function floorUsed(n){return S.rooms.some(r=>r.f===n)||S.devs.some(d=>d.f===n)||S.labels.some(l=>l.f===n)||S.cables.some(c=>c.pts.some(p=>p[2]===n));}
$('#addF').onclick=()=>{if(S.floors>=8)return;S.floors++;aF=S.floors;commit();$('#hint').textContent=`Se agregó el ${ord(S.floors)}. Ya puedes dibujar espacios y equipos en él.`;};
$('#delF').onclick=()=>{const n=S.floors;if(n<=1)return;
  if(floorUsed(n)){$('#hint').textContent=`El ${ord(n)} tiene elementos. Bórralos o pásalos a otro piso antes de quitarlo.`;return;}
  S.floors--;commit();$('#hint').textContent=`Se quitó el ${ord(n)}.`;};
$('#undo').onclick=undo;$('#redo').onclick=redo;$('#fit').onclick=fit;
$('#proj').onclick=()=>{commit();sel=null;projOpen=!projOpen;renderPanel();render2D();};

function world(e){const r=cv.getBoundingClientRect();return {x:view.x+(e.clientX-r.left)/view.k,y:view.y+(e.clientY-r.top)/view.k};}
function snapPt(w,prev,free){
  for(const d of S.devs){if(!visF(d.f))continue;
    if(isRack(d)){if(devHit(d,w.x,w.y,8)){const x=Math.max(d.x-rackHW(d)+8,Math.min(d.x+rackHW(d)-8,snap(w.x)));return [x,w.y<d.y?d.y-26:d.y+26,d.f,true];}}
    else if(Math.hypot(d.x-w.x,d.y-w.y)<20)return [d.x,d.y,d.f,true];}
  for(const c of S.cables)for(const p of c.pts){if(Math.hypot(p[0]-w.x,p[1]-w.y)<9)return [p[0],p[1],p[2],true];}
  let x=snap(w.x),y=snap(w.y);
  if(prev&&!free){if(Math.abs(x-prev[0])>Math.abs(y-prev[1]))y=prev[1];else x=prev[0];}
  return [x,y,aF,false];
}
function finishDraft(){
  if(!draft)return;
  const pts=draft.pts.filter((p,i,a)=>i===0||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>2);
  if(pts.length>1){const c={id:uid(),t:draft.t,pts};S.cables.push(c);sel=c.id;}
  draft=null;setTool('sel');commit();
}
function nextName(t){const ty=typeOf(t),rk=ty.shape==='rack',pre=rk?'Rack ':ty.short+'-';let n=1;const names=new Set(S.devs.map(d=>d.name));
  const nm=i=>pre+(rk?i:pad(i));while(names.has(nm(n)))n++;return nm(n);}
function attached(d){const a=[];S.cables.forEach(c=>c.pts.forEach((p,i)=>{if(devHit(d,p[0],p[1],4))a.push([c.id,i,p[0],p[1]]);}));return a;}

const ptrs=new Map();let pin=null;
svg.addEventListener('pointerdown',e=>{
  if(e.button===2)return;
  commit();
  svg.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(ptrs.size===2){const [a,b]=[...ptrs.values()];pin={d:Math.hypot(a.x-b.x,a.y-b.y),k:view.k,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2};drag=null;return;}
  const w=world(e);
  if(tool==='sel'&&bgEdit&&S.bg){const B=S.bg,bh=B.w/B.ar,hd=e.target.closest('[data-bgh]');
    if(hd){drag={mode:'bgres',c:hd.dataset.bgh,orig:{...B}};return;}
    if(w.x>=B.x&&w.x<=B.x+B.w&&w.y>=B.y&&w.y<=B.y+bh){drag={mode:'bgmove',sx:w.x,sy:w.y,orig:{...B}};return;}
    drag={mode:'pan',cx:e.clientX,cy:e.clientY,vx:view.x,vy:view.y};cv.classList.add('pan');return;}
  if(tool==='sel'){
    const h=e.target.closest('[data-h]');
    if(h&&sel){const hv=h.dataset.h,[it]=find(sel);if(!it)return;
      if(hv[0]==='p'){selPt=+hv.slice(1);drag={mode:'pt',id:sel,i:selPt};render2D();renderPanel();return;}
      if(hv[0]==='s'){selPt=null;drag={mode:'seg',id:sel,i:+hv.slice(1),orig:clone(it.pts),sx:w.x,sy:w.y};return;}
      drag={mode:'resize',id:sel,h:hv,orig:clone(it)};return;}
    const g=e.target.closest('[data-id]');
    if(g){if(g.dataset.id!==sel)selPt=null;sel=g.dataset.id;projOpen=false;const [it,k]=find(sel);drag={mode:'move',id:sel,k,sx:w.x,sy:w.y,orig:clone(it),att:k==='devs'?attached(it):[],moved:false};render2D();renderPanel();return;}
    if(sel){sel=null;renderPanel();}
    drag={mode:'pan',cx:e.clientX,cy:e.clientY,vx:view.x,vy:view.y};cv.classList.add('pan');render2D();return;
  }
  if(tool==='room'){const x=snap(w.x),y=snap(w.y);drag={mode:'newroom',sx:x,sy:y,x,y};return;}
  if(tool==='dev'){const t=$('#devType').value||S.types[0].id;const d={id:uid(),t,x:snap(w.x),y:snap(w.y),f:aF,name:nextName(t),loc:'',notes:''};if(typeOf(t).shape==='rack')d.items=['une','mk','sw'].filter(x=>S.types.some(y=>y.id===x));S.devs.push(d);sel=d.id;projOpen=false;commit();return;}
  if(tool==='text'){const l={id:uid(),x:snap(w.x),y:snap(w.y),f:aF,text:'Texto',color:'#475569',upper:true,arrow:false};S.labels.push(l);sel=l.id;projOpen=false;setTool('sel');commit();const i=$('#pText');if(i){i.focus();i.select();}return;}
  if(tool==='link'){
    const d=[...S.devs].reverse().find(x=>visF(x.f)&&devHit(x,w.x,w.y,8));
    if(!d){$('#hint').textContent='Haz clic justo sobre un equipo (access point, rack, cámara…).';return;}
    if(!linkA||!S.devs.some(x=>x.id===linkA)){linkA=d.id;$('#hint').textContent=`Primer equipo: ${d.name||typeOf(d.t).name}. Ahora haz clic en el equipo con el que se conecta.`;render2D();return;}
    if(d.id===linkA)return;
    const c=makeAutoCable(linkA,d.id,$('#cabType').value);linkA=null;
    if(!c){$('#hint').textContent='No se encontró una ruta entre esos equipos.';render2D();return;}
    sel=c.id;selPt=null;projOpen=false;commit();$('#hint').textContent=hints.link;return;
  }
  if(tool==='cable'){
    if(!draft)draft={t:$('#cabType').value||S.ctypes[0].id,pts:[]};
    const prev=draft.pts[draft.pts.length-1];const p=snapPt(w,prev,e.altKey);
    if(prev&&(Math.hypot(p[0]-prev[0],p[1]-prev[1])<3||(draft.last&&Math.hypot(e.clientX-draft.last[0],e.clientY-draft.last[1])<7))){finishDraft();return;}
    draft.last=[e.clientX,e.clientY];
    draft.pts.push(p.slice(0,3));
    if(p[3]&&draft.pts.length>1&&S.devs.some(d=>devHit(d,p[0],p[1],1))){finishDraft();return;}
    render2D();
  }
});
svg.addEventListener('pointermove',e=>{
  const pp=ptrs.get(e.pointerId);if(pp){pp.x=e.clientX;pp.y=e.clientY;}
  if(pin&&ptrs.size===2){const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);const r=cv.getBoundingClientRect();
    const wx=view.x+(pin.cx-r.left)/view.k,wy=view.y+(pin.cy-r.top)/view.k;view.k=Math.min(6,Math.max(.15,pin.k*d/pin.d));
    view.x=wx-(pin.cx-r.left)/view.k;view.y=wy-(pin.cy-r.top)/view.k;render2D();return;}
  const w=world(e);
  if(draft&&tool==='cable'){const prev=draft.pts[draft.pts.length-1];const p=snapPt(w,prev,e.altKey);draft.cur=[p[0],p[1]];render2D();}
  if(!drag)return;
  if(drag.mode==='pan'){view.x=drag.vx-(e.clientX-drag.cx)/view.k;view.y=drag.vy-(e.clientY-drag.cy)/view.k;render2D();return;}
  if(drag.mode==='newroom'){drag.x=snap(w.x);drag.y=snap(w.y);render2D();return;}
  if(drag.mode==='bgmove'&&S.bg){S.bg.x=Math.round(drag.orig.x+w.x-drag.sx);S.bg.y=Math.round(drag.orig.y+w.y-drag.sy);render2D();return;}
  if(drag.mode==='bgres'&&S.bg){const o=drag.orig,oh=o.w/o.ar,c=drag.c,ax=c.includes('w')?o.x+o.w:o.x,ay=c.includes('n')?o.y+oh:o.y;
    const nw=Math.max(40,Math.abs(w.x-ax),Math.abs(w.y-ay)*o.ar),nh=nw/o.ar;S.bg.w=Math.round(nw);S.bg.x=Math.round(c.includes('w')?ax-nw:ax);S.bg.y=Math.round(c.includes('n')?ay-nh:ay);render2D();return;}
  const [it]=find(drag.id);if(!it)return;
  if(drag.mode==='move'){
    const dx=w.x-drag.sx,dy=w.y-drag.sy;if(Math.hypot(dx,dy)*view.k>3)drag.moved=true;if(!drag.moved)return;
    if(drag.k==='cables')it.pts=drag.orig.pts.map(p=>[snap(p[0]+dx),snap(p[1]+dy),p[2]]);
    else{it.x=snap(drag.orig.x+dx);it.y=snap(drag.orig.y+dy);}
    if(drag.k==='devs')for(const [cid,i,ox,oy] of drag.att){const c=S.cables.find(z=>z.id===cid);if(c&&c.pts[i]){c.pts[i][0]=ox+(it.x-drag.orig.x);c.pts[i][1]=oy+(it.y-drag.orig.y);}}
  }
  if(drag.mode==='resize'){const o=drag.orig,x=snap(w.x),y=snap(w.y);let x0=o.x,y0=o.y,x1=o.x+o.w,y1=o.y+o.h;
    if(drag.h.includes('w'))x0=Math.min(x,x1-10);if(drag.h.includes('e'))x1=Math.max(x,x0+10);
    if(drag.h.includes('n'))y0=Math.min(y,y1-10);if(drag.h.includes('s'))y1=Math.max(y,y0+10);
    it.x=x0;it.y=y0;it.w=x1-x0;it.h=y1-y0;}
  if(drag.mode==='seg'){const o=drag.orig,i=drag.i,p=o[i],q=o[i+1],dx=w.x-drag.sx,dy=w.y-drag.sy,hz=p[1]===q[1],vt=p[0]===q[0];
    const pts=clone(o);let a=i,b=i+1;
    if(hz||vt){if(a===0){pts.unshift([...pts[0]]);a++;b++;}if(b===pts.length-1)pts.push([...pts[pts.length-1]]);
      if(hz){const ny=snap(p[1]+dy);pts[a][1]=ny;pts[b][1]=ny;}else{const nx=snap(p[0]+dx);pts[a][0]=nx;pts[b][0]=nx;}}
    else{pts[a]=[snap(p[0]+dx),snap(p[1]+dy),p[2]];pts[b]=[snap(q[0]+dx),snap(q[1]+dy),q[2]];}
    it.pts=pts;}
  if(drag.mode==='pt'){const prev=it.pts[drag.i-1]||it.pts[drag.i+1];const p=snapPt(w,null,true);
    if(!p[3]&&prev&&!e.altKey){if(Math.abs(p[0]-prev[0])<8)p[0]=prev[0];if(Math.abs(p[1]-prev[1])<8)p[1]=prev[1];}
    it.pts[drag.i]=[p[0],p[1],p[3]?p[2]:it.pts[drag.i][2]];}
  render2D();
});
function endPtr(e){
  ptrs.delete(e.pointerId);if(ptrs.size<2)pin=null;
  if(!drag)return;
  if(drag.mode==='newroom'){const x=Math.min(drag.sx,drag.x),y=Math.min(drag.sy,drag.y),w=Math.abs(drag.x-drag.sx),h=Math.abs(drag.y-drag.sy);
    if(w>=15&&h>=15){const r={id:uid(),x,y,w,h,f:aF,name:'',rack:false,kind:'room'};S.rooms.push(r);sel=r.id;projOpen=false;drag=null;setTool('sel');commit();const i=$('#pName');if(i)i.focus();return;}}
  if(drag.mode==='seg'){const [it]=find(drag.id);if(it)simplifyCable(it);}
  drag=null;cv.classList.remove('pan');commit();render2D();
}
function simplifyCable(c){const p=c.pts.filter((q,i,a)=>i===0||Math.hypot(q[0]-a[i-1][0],q[1]-a[i-1][1])>1||q[2]!==a[i-1][2]);
  for(let i=1;i<p.length-1;i++){const a=p[i-1],b=p[i],d=p[i+1];if(a[2]===b[2]&&b[2]===d[2]&&((a[0]===b[0]&&b[0]===d[0])||(a[1]===b[1]&&b[1]===d[1]))){p.splice(i,1);i--;}}
  if(p.length>1)c.pts=p;}
function addBend(c,w){let best=-1,bd=Infinity;for(let i=0;i<c.pts.length-1;i++){const a=c.pts[i],b=c.pts[i+1],d=dSeg(w.x,w.y,a[0],a[1],b[0],b[1]);if(d<bd){bd=d;best=i;}}
  if(best<0||bd>20/view.k+6)return -1;const a=c.pts[best],b=c.pts[best+1];let x=snap(w.x),y=snap(w.y);
  if(a[1]===b[1])y=a[1];else if(a[0]===b[0])x=a[0];
  c.pts.splice(best+1,0,[x,y,a[2]===b[2]?a[2]:b[2]]);return best+1;}
svg.addEventListener('pointerup',endPtr);svg.addEventListener('pointercancel',endPtr);
svg.addEventListener('dblclick',e=>{
  if(tool==='cable'){finishDraft();return;}
  const h=e.target.closest('[data-h]');
  if(h&&h.dataset.h[0]==='p'){const [it]=find(sel);if(it&&it.pts.length>2){it.pts.splice(+h.dataset.h.slice(1),1);selPt=null;commit();}return;}
  if(h)return;
  const g=e.target.closest('[data-id]'),[it,k]=sel?find(sel):[null,null];
  if(g&&k==='cables'&&g.dataset.id===sel){const i=addBend(it,world(e));if(i>=0){selPt=i;panelMsg={t:`Quiebre agregado (punto ${i+1}). Arrástralo a donde va el cable real.`,k:'ok',sel};commit();renderPanel();}}
});
cv.addEventListener('wheel',e=>{if(e.target.closest('.panel'))return;e.preventDefault();const r=cv.getBoundingClientRect(),w=world(e);
  view.k=Math.min(6,Math.max(.15,view.k*(e.deltaY>0?.9:1.1)));view.x=w.x-(e.clientX-r.left)/view.k;view.y=w.y-(e.clientY-r.top)/view.k;render2D();},{passive:false});
function delSel(){if(!sel)return;selPt=null;const [,k]=find(sel);if(!k)return;S[k]=S[k].filter(i=>i.id!==sel);sel=null;commit();}
window.addEventListener('keydown',e=>{
  if($('#v2d').hidden||!$('#modal').hidden)return;
  const inField=/INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  if(e.key==='Escape'&&bgEdit){bgSetEdit(false);return;}
  if(e.key==='Escape'){if(tool==='link'&&linkA){linkA=null;$('#hint').textContent=hints.link;render2D();return;}if(draft){draft=null;render2D();}else if(tool!=='sel')setTool('sel');else if(!inField&&(sel||projOpen)){sel=null;projOpen=false;renderAll();}return;}
  if(inField)return;
  if(e.key==='Enter'&&draft){e.preventDefault();finishDraft();return;}
  if((e.key==='Delete'||e.key==='Backspace')&&sel){e.preventDefault();delSel();return;}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return;}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();}
});

/* ---------- cableado automático ---------- */
const VARS=[{turn:6,wall:5,inside:.4,field:1.5,name:'equilibrada'},{turn:3,wall:1,inside:0,field:.5,name:'más directa'},{turn:9,wall:9,inside:1.4,field:3,name:'por pasillos'}];
function anchorOf(d,o){if(isRack(d)){const dx=o.x-d.x,dy=o.y-d.y,hw=rackHW(d);if(Math.abs(dx)>Math.abs(dy)*1.2)return {x:d.x+Math.sign(dx)*hw,y:d.y};return {x:d.x,y:dy<0?d.y-26:d.y+26};}return {x:d.x,y:d.y};}
function autoRoute(A,B,variant){
  const V=VARS[variant||0],G=10,a=anchorOf(A,B),b=anchorOf(B,A),bb=bbox();
  const ox=((a.x%G)+G)%G,oy=((a.y%G)+G)%G;
  const x0=Math.floor((Math.min(bb.x,a.x,b.x)-60)/G),y0=Math.floor((Math.min(bb.y,a.y,b.y)-60)/G);
  const W=Math.ceil((Math.max(bb.x+bb.w,a.x,b.x)+60)/G)-x0+1,H=Math.ceil((Math.max(bb.y+bb.h,a.y,b.y)+60)/G)-y0+1;
  if(W*H>200000)return null;
  const PX=cx=>(cx+x0)*G+ox,PY=cy=>(cy+y0)*G+oy;
  const fl=new Set([A.f,B.f]),keys=new Map(),rid=new Int32Array(W*H).fill(-1),area=new Float64Array(W*H).fill(Infinity),fld=new Uint8Array(W*H),obs=new Uint8Array(W*H),onw=new Uint8Array(W*H);
  const key=r=>{const k=Math.round(r.x)+','+Math.round(r.y)+','+Math.round(r.w)+','+Math.round(r.h);if(!keys.has(k))keys.set(k,keys.size);return keys.get(k);};
  const each=(x1,y1,x2,y2,fn)=>{for(let cy=Math.max(0,Math.floor((y1-oy)/G)-y0);cy<=Math.min(H-1,Math.ceil((y2-oy)/G)-y0);cy++)for(let cx=Math.max(0,Math.floor((x1-ox)/G)-x0);cx<=Math.min(W-1,Math.ceil((x2-ox)/G)-x0);cx++){const px=PX(cx),py=PY(cy);if(px>x1&&px<x2&&py>y1&&py<y2)fn(cy*W+cx);}};
  for(const r of S.rooms){if(!fl.has(r.f))continue;const k=r.kind==='field'?-2:key(r),ar=r.w*r.h;
    each(r.x,r.y,r.x+r.w,r.y+r.h,i=>{if(k===-2){fld[i]=1;return;}if(ar<area[i]){area[i]=ar;rid[i]=k;}});
    if(k!==-2){each(r.x-3,r.y-3,r.x+r.w+3,r.y+3,i=>{onw[i]=1;});each(r.x-3,r.y+r.h-3,r.x+r.w+3,r.y+r.h+3,i=>{onw[i]=1;});each(r.x-3,r.y-3,r.x+3,r.y+r.h+3,i=>{onw[i]=1;});each(r.x+r.w-3,r.y-3,r.x+r.w+3,r.y+r.h+3,i=>{onw[i]=1;});}}
  for(const d of S.devs){if(!fl.has(d.f)||((d===A||d===B)&&!isRack(d)))continue;if(isRack(d)){const hw=rackHW(d);each(d.x-hw-4,d.y-30,d.x+hw+4,d.y+30,i=>{obs[i]=1;});}else each(d.x-14,d.y-14,d.x+14,d.y+14,i=>{obs[i]=1;});}
  const rA=roomAt(A.x,A.y,A.f),rB=roomAt(B.x,B.y,B.f),kA=rA?key(rA):-1,kB=rB?key(rB):-1;
  const cell=p=>[Math.max(0,Math.min(W-1,Math.round((p.x-ox)/G)-x0)),Math.max(0,Math.min(H-1,Math.round((p.y-oy)/G)-y0))];
  const [sx,sy]=cell(a),[gx,gy]=cell(b);obs[sy*W+sx]=0;obs[gy*W+gx]=0;const N=W*H*5,g=new Float32Array(N).fill(Infinity),prev=new Int32Array(N).fill(-1);
  const DX=[1,-1,0,0],DY=[0,0,1,-1];
  const heap=[];const push=(f,s)=>{heap.push([f,s]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}return top;};
  const s0=(sy*W+sx)*5+4;g[s0]=0;push(Math.abs(sx-gx)+Math.abs(sy-gy),s0);let end=-1,guard=0;
  while(heap.length&&guard++<2e6){const [,s]=pop(),ci=(s/5)|0,d=s%5,cx=ci%W,cy=(ci/W)|0,gc=g[s];
    if(cx===gx&&cy===gy){end=s;break;}
    for(let nd=0;nd<4;nd++){const nx=cx+DX[nd],ny=cy+DY[nd];if(nx<0||ny<0||nx>=W||ny>=H)continue;const ni=ny*W+nx;
      const c=1+(d!==4&&d!==nd?V.turn:0)+(rid[ni]!==rid[ci]?V.wall:0)+(rid[ni]>=0&&rid[ni]!==kA&&rid[ni]!==kB?V.inside:0)+(fld[ni]?V.field:0)+(obs[ni]?15:0)+(onw[ni]?1.5:0);
      const ns=ni*5+nd,ng=gc+c;if(ng<g[ns]){g[ns]=ng;prev[ns]=s;push(ng+Math.abs(nx-gx)+Math.abs(ny-gy),ns);}}}
  if(end<0)return null;
  const cells=[];for(let s=end;s>=0;s=prev[s])cells.push((s/5)|0);cells.reverse();
  const P=cells.map(i=>({x:PX(i%W),y:PY((i/W)|0),k:rid[i]}));
  /* la bajante va en la fachada del espacio que está más alto */
  let ex=-1;
  if(A.f>B.f){ex=P.findIndex((p,i)=>i>0&&p.k!==kA);if(ex<0)ex=P.length-1;}
  else if(A.f<B.f){for(let i=P.length-2;i>=0;i--)if(P[i].k!==kB){ex=i;break;}if(ex<0)ex=0;}
  const dir=(p,q)=>Math.abs(p.x-q.x)<.5?'v':'h';
  let v=[];P.forEach((p,i)=>{if(i===0||i===P.length-1||i===ex||dir(P[i-1],p)!==dir(p,P[i+1]))v.push({x:p.x,y:p.y,ex:i===ex});});
  if(v.length===1)v.push({...v[0]});
  v[0].x=a.x;v[0].y=a.y;
  /* alinear el último tramo recto con el punto de llegada */
  const n=v.length-1,dl=dir(v[n-1],v[n]);
  for(let i=n;i>0;i--){if(dir(v[i-1],v[i])!==dl&&i<n)break;if(dl==='h')v[i-1].y=b.y;else v[i-1].x=b.x;if(i-1===0)break;if(i>1&&dir(v[i-2],v[i-1])!==dl)break;}
  v[n].x=b.x;v[n].y=b.y;
  v[0].x=a.x;v[0].y=a.y;
  const w=[v[0]];for(let i=1;i<v.length;i++){const p=w[w.length-1],q=v[i];if(Math.abs(p.x-q.x)>.5&&Math.abs(p.y-q.y)>.5)w.push({x:q.x,y:p.y,ex:false});w.push(q);}
  const out=[];let up=false;
  w.forEach((p,i)=>{if(p.ex)up=true;const f=A.f===B.f?A.f:(up?B.f:A.f);const q=[Math.round(p.x),Math.round(p.y),f];const l=out[out.length-1];
    if(l&&Math.abs(l[0]-q[0])<1&&Math.abs(l[1]-q[1])<1){if(q[2]!==l[2]&&i===w.length-1)l[2]=q[2];return;}out.push(q);});
  if(A.f!==B.f&&out[out.length-1][2]!==B.f)out[out.length-1][2]=B.f;
  for(let i=1;i<out.length-1;i++){const p=out[i-1],q=out[i],r=out[i+1];if(q[2]===p[2]&&q[2]===r[2]&&((p[0]===q[0]&&q[0]===r[0])||(p[1]===q[1]&&q[1]===r[1]))){out.splice(i,1);i--;}}
  /* quitar escalones mínimos en los extremos: el cable puede terminar un poco antes, dentro del equipo */
  if(out.length>2){const l=out[out.length-1],p=out[out.length-2];if(Math.hypot(l[0]-p[0],l[1]-p[1])<=7&&devHit(B,p[0],p[1],6)){p[2]=l[2];out.pop();}}
  if(out.length>2){const f0=out[0],q=out[1];if(Math.hypot(f0[0]-q[0],f0[1]-q[1])<=7&&devHit(A,q[0],q[1],6)&&q[2]===f0[2])out.shift();}
  return out.length>1?out:null;
}
function autoType(A,B){const inf=typeOf(A.t).infra&&typeOf(B.t).infra;const pick=id=>S.ctypes.find(t=>t.id===id);return (inf?pick('trk'):pick('utp'))||S.ctypes[0];}
function makeAutoCable(aId,bId,tId){const A=S.devs.find(d=>d.id===aId),B=S.devs.find(d=>d.id===bId);if(!A||!B)return null;
  const pts=autoRoute(A,B,0);if(!pts)return null;const c={id:uid(),t:tId&&S.ctypes.some(t=>t.id===tId)?tId:autoType(A,B).id,pts,auto:{a:aId,b:bId,v:0}};S.cables.push(c);return c;}
function rerouteCable(c,nextVariant){const A=S.devs.find(d=>d.id===c.auto.a),B=S.devs.find(d=>d.id===c.auto.b);if(!A||!B)return 'Uno de los equipos de este cable ya no existe.';
  const same=p=>JSON.stringify(p)===JSON.stringify(c.pts);
  if(!nextVariant){const p=autoRoute(A,B,c.auto.v);if(!p)return 'No se encontró una ruta.';c.pts=p;return `Ruta recalculada (${VARS[c.auto.v].name}).`;}
  for(let k=1;k<=3;k++){const v=(c.auto.v+k)%3,p=autoRoute(A,B,v);if(p&&!same(p)){c.pts=p;c.auto.v=v;return `Ruta ${VARS[v].name}. Pulsa otra vez para ver otra opción.`;}}
  return 'No hay otra ruta distinta para estos equipos.';}

