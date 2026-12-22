/* ---------- panel de propiedades ---------- */
const panel=$('#panel');
const floorSeg=(id,f)=>`<div class="seg" id="${id}">${Array.from({length:S.floors},(_,i)=>`<button type="button" data-f="${i+1}" aria-pressed="${f===i+1}">${i+1}</button>`).join('')}</div>`;
const lab=t=>`<div style="font-size:13px;font-weight:600;color:#475569">${t}</div>`;
const closeB='<button class="x" type="button" id="pClose" aria-label="Cerrar panel">Cerrar</button>';
function bindFloor(id,fn){panel.querySelectorAll('#'+id+' button').forEach(b=>b.onclick=()=>{fn(+b.dataset.f);commit();});}
function bindIn(id,fn){const el=panel.querySelector('#'+id);if(!el)return;el.addEventListener('input',()=>{fn(el);render2D();renderSheet();});el.addEventListener('change',()=>commit());}
let panelFor,panelMsg=null;
function renderPanel(){
  if(S.kind)return;
  if(panelMsg&&panelMsg.sel!==sel)panelMsg=null;
  const [it,k]=sel?find(sel):[null,null];
  panelFor=it?sel:(projOpen?'__proj':null);
  if(!it&&!projOpen){panel.hidden=true;panel.innerHTML='';return;}
  panel.hidden=false;
  let o='';
  if(!it){
    const M=S.meta;
    o+=`<h2>Datos del plano ${closeB}</h2>
      <label class="f">Nombre del proyecto<input type="text" id="mProj" value="${esc(M.proj)}" placeholder="${esc(M.title)}"></label>
      <label class="f">Título de la hoja<input type="text" id="mTitle" value="${esc(M.title)}"></label>
      <label class="f">Subtítulo<input type="text" id="mSub" value="${esc(M.sub)}"></label>
      <div class="row"><label class="f" style="flex:2">Código del plano<input type="text" id="mCode" value="${esc(M.code)}"></label><label class="f" style="flex:1">Revisión<input type="text" id="mRev" value="${esc(M.rev)}"></label></div>
      <label class="f">Institución<input type="text" id="mInst" value="${esc(M.inst)}"></label>
      <label class="f">Elaboró (opcional)<input type="text" id="mElab" value="${esc(M.elab)}"></label>
      <div class="row"><label class="f" style="flex:1">Fecha<input type="text" id="mFecha" value="${esc(M.fecha)}"></label><label class="f" style="flex:1">Escala<input type="text" id="mEsc" value="${esc(M.escala)}"></label></div>`;
    o+=`<h3>Tipos de equipo</h3><div class="tl">${S.types.map(t=>`<div><span class="sw" style="background:${t.color};${t.shape==='circle'?'border-radius:50%;width:16px':''}"></span>${esc(t.name)} <small style="color:#475569">${esc(t.short)}</small>${S.devs.some(d=>d.t===t.id||rackItems(d).includes(t.id))||S.types.length<2?'':`<button class="x" style="margin-left:auto" type="button" data-dt="${esc(t.id)}" aria-label="Quitar tipo ${esc(t.name)}">Quitar</button>`}</div>`).join('')}</div>`;
    o+=`<details><summary>Crear tipo de equipo nuevo</summary><div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">
      <label class="f">Nombre<input type="text" id="nName" placeholder="Ej.: Impresora, Repetidor"></label>
      <div class="row"><label class="f" style="flex:1">Sigla (máx. 4)<input type="text" id="nShort" maxlength="4" placeholder="IMP"></label><label class="f">Color<input type="color" id="nColor" value="#2563eb"></label></div>
      <label class="f">Forma<select id="nShape"><option value="circle">Círculo</option><option value="square">Cuadro</option></select></label>
      <label class="f">En 3D va<select id="nMount"><option value="techo">En el techo</option><option value="piso">En el piso</option></select></label>
      <label class="ck"><input type="checkbox" id="nCov"> Da cobertura WiFi</label>
      <label class="ck"><input type="checkbox" id="nInfra"> Es equipo de red principal (router, switch…)</label>
      <button class="btn pri" type="button" id="nAdd">Crear tipo</button></div></details>`;
    o+=`<h3>Tipos de cable</h3><div class="tl">${S.ctypes.map(t=>`<div><span class="ln" style="height:${t.w}px;background:${t.color}"></span>${esc(t.name)}${S.cables.some(c=>c.t===t.id)||S.ctypes.length<2?'':`<button class="x" style="margin-left:auto" type="button" data-ct="${esc(t.id)}" aria-label="Quitar cable ${esc(t.name)}">Quitar</button>`}</div>`).join('')}</div>`;
    o+=`<details><summary>Crear tipo de cable nuevo</summary><div style="display:flex;flex-direction:column;gap:8px;margin-top:6px">
      <label class="f">Nombre<input type="text" id="cName" placeholder="Ej.: Cable coaxial, Enlace inalámbrico"></label>
      <div class="row"><label class="f">Color<input type="color" id="cColor" value="#0891b2"></label><label class="f" style="flex:1">Grosor<select id="cW"><option value="2">Delgado</option><option value="3" selected>Normal</option><option value="5">Grueso</option></select></label></div>
      <button class="btn pri" type="button" id="cAdd">Crear tipo de cable</button></div></details>`;
    panel.innerHTML=o;
    [['mProj','proj'],['mTitle','title'],['mSub','sub'],['mCode','code'],['mRev','rev'],['mInst','inst'],['mElab','elab'],['mFecha','fecha'],['mEsc','escala']].forEach(([id,key])=>bindIn(id,el=>{S.meta[key]=el.value.slice(0,140);}));
    panel.querySelectorAll('[data-dt]').forEach(b=>b.onclick=()=>{S.types=S.types.filter(t=>t.id!==b.dataset.dt);commit();});
    panel.querySelectorAll('[data-ct]').forEach(b=>b.onclick=()=>{S.ctypes=S.ctypes.filter(t=>t.id!==b.dataset.ct);commit();});
    $('#nAdd').onclick=()=>{const n=$('#nName').value.trim();if(!n){$('#nName').focus();return;}
      const t={id:'t'+uid(),name:n.slice(0,60),leg:n.slice(0,60),short:($('#nShort').value.trim()||n.slice(0,3)).toUpperCase().slice(0,4),color:hexOk($('#nColor').value),shape:$('#nShape').value,mount:$('#nMount').value,cov:$('#nCov').checked,infra:$('#nInfra').checked};
      S.types.push(t);projOpen=false;commit();$('#devType').value=t.id;setTool('dev');};
    $('#cAdd').onclick=()=>{const n=$('#cName').value.trim();if(!n){$('#cName').focus();return;}
      const t={id:'c'+uid(),name:n.slice(0,60),color:hexOk($('#cColor').value),w:+$('#cW').value};S.ctypes.push(t);projOpen=false;commit();$('#cabType').value=t.id;setTool('cable');};
  }
  else{
  const del=`<button class="btn danger" type="button" id="pDel">Eliminar</button>`;
  if(k==='rooms'){
    o+=`<h2>${it.kind==='field'?'Cancha':'Espacio'} ${closeB}</h2>
      <label class="f">Nombre<input type="text" id="pName" value="${esc(it.name)}" placeholder="Sin nombre"></label>
      ${it.kind==='room'?'':`${lab('Piso')}${floorSeg('pF',it.f)}`}
      <label class="f">Tipo<select id="pKind"><option value="room"${it.kind==='room'?' selected':''}>Espacio</option><option value="field"${it.kind==='field'?' selected':''}>Cancha</option></select></label>
      <label class="ck"><input type="checkbox" id="pRack"${it.rack?' checked':''}> Espacio con rack de comunicaciones</label>
      ${it.kind==='room'?(()=>{const tw=twins(it),fl=tw.map(o=>o.f).sort((a,b)=>a-b);
        return `<div class="flbox">${lab('Pisos de este espacio')}
        <p class="flsum">Existe en: <b>${fl.map(ord).join(', ')}</b></p>
        <div class="flg" id="pFl">${Array.from({length:Math.min(8,S.floors+1)},(_,i)=>{const n=i+1,has=fl.includes(n),nw=n>S.floors;
          return `<button type="button" class="flb${nw?' new':''}${panelMsg&&panelMsg.n===n&&panelMsg.sel===sel?' just':''}" data-n="${n}" aria-pressed="${has}" aria-label="${ord(n)}: ${has?'existe, clic para quitarlo':'no existe, clic para agregarlo'}"><span class="bx" aria-hidden="true">${has?'✓':(nw?'+':'')}</span><span>${nw?'Nuevo ':''}${ord(n)}<small>${has?(n===it.f?'Editando este':'Existe · quitar'):(nw?'Agregar piso arriba':'Agregar')}</small></span></button>`;}).join('')}</div>
        ${panelMsg&&panelMsg.sel===sel?`<div class="pmsg ${panelMsg.k}" role="status">${esc(panelMsg.t)}</div>`:''}
        ${tw.length>1?`${lab('Estás editando el espacio del')}<div class="seg" id="pEd">${fl.map(n=>`<button type="button" data-n="${n}" aria-pressed="${n===it.f}">${ord(n)}</button>`).join('')}</div>`:''}
        </div>`;})():''}
      <div class="row"><label class="f" style="flex:1">Ancho<input type="number" id="pW" value="${it.w}" min="10" step="5"></label><label class="f" style="flex:1">Alto<input type="number" id="pH" value="${it.h}" min="10" step="5"></label></div>${del}`;
    panel.innerHTML=o;
    bindIn('pName',el=>{it.name=el.value.slice(0,60);});
    bindFloor('pF',f=>{it.f=f;});
    panel.querySelector('#pKind').onchange=e=>{it.kind=e.target.value;commit();};
    panel.querySelector('#pRack').onchange=e=>{it.rack=e.target.checked;commit();};
    panel.querySelectorAll('#pFl button').forEach(b=>b.onclick=()=>{const n=+b.dataset.n,tw=twins(it),here=tw.find(o=>o.f===n);
      if(here){if(tw.length<2){panelMsg={t:'Es el único piso de este espacio. Para borrarlo del todo usa Eliminar.',k:'warn',n,sel};renderPanel();return;}
        S.rooms=S.rooms.filter(o=>o!==here);if(here===it){const keep=tw.find(o=>o!==here);sel=keep.id;}
        panelMsg={t:`Listo: se quitó el ${ord(n)} de este espacio.`,k:'del',n,sel};}
      else{if(n>S.floors)S.floors=n;S.rooms.push({id:uid(),x:it.x,y:it.y,w:it.w,h:it.h,f:n,name:'',rack:false,kind:'room'});
        panelMsg={t:`Listo: se agregó el ${ord(n)}. Para verlo solo, usa «Ver: Piso ${n}».`,k:'ok',n,sel};}
      commit();renderPanel();});
    panel.querySelectorAll('#pEd button').forEach(b=>b.onclick=()=>{const t=twins(it).find(o=>o.f===+b.dataset.n);if(t){const m=panelMsg;sel=t.id;if(m)m.sel=sel;render2D();renderPanel();}});
    bindIn('pW',el=>{it.w=Math.max(10,num(el.value,it.w));});bindIn('pH',el=>{it.h=Math.max(10,num(el.value,it.h));});
  }
  if(k==='devs'){
    const row=invRows().filter(r=>r.dev===it);
    o+=`<h2>Equipo ${closeB}</h2>
      <label class="f">Nombre<input type="text" id="pName" value="${esc(it.name)}"></label>
      <label class="f">Tipo<select id="pType">${S.types.map(t=>`<option value="${esc(t.id)}"${t.id===it.t?' selected':''}>${esc(t.name)}</option>`).join('')}</select></label>
      ${lab('Piso')}${floorSeg('pF',it.f)}
      <label class="f">Ubicación en el inventario<input type="text" id="pLoc" value="${esc(it.loc)}" placeholder="${esc(roomAt(it.x,it.y,it.f)?.name||'Automática según el espacio')}"></label>
      <label class="f">Notas (IP, modelo, MAC…)<textarea id="pNotes" placeholder="Ej.: 192.168.1.10 · TP-Link EAP225">${esc(it.notes)}</textarea></label>
      ${isRack(it)?`${lab('Equipos dentro del rack (en orden de conexión)')}<div class="tl" id="rkList">${rackItems(it).map((tid,i)=>{const t=typeOf(tid);return `<div><span class="chip" style="background:${t.color}">${esc(t.short)}</span>${esc(t.name)}<span style="margin-left:auto;display:flex">${i>0?`<button class="x" type="button" data-up="${i}" aria-label="Subir ${esc(t.name)}">↑</button>`:''}${i<rackItems(it).length-1?`<button class="x" type="button" data-dn="${i}" aria-label="Bajar ${esc(t.name)}">↓</button>`:''}<button class="x danger" type="button" data-rm="${i}" aria-label="Quitar ${esc(t.name)} del rack">Quitar</button></span></div>`;}).join('')||'<div style="color:#64748b">El rack está vacío.</div>'}</div>
      <div class="row"><select id="rkAdd" aria-label="Equipo para agregar al rack" style="flex:1">${S.types.filter(t=>t.shape!=='rack').map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('')}</select><button class="btn" type="button" id="rkAddB">Agregar</button></div>
      <p class="hint" style="margin:0;color:#475569">¿Falta un equipo (NVR, patch panel, UPS…)? Créalo en "Datos del plano y tipos" y luego agrégalo aquí.</p>
      <div class="flbox">${lab('Conexionado de este rack')}<select id="rkLink" aria-label="Proyecto de conexionado"><option value="">Sin vincular</option>${[...store.items.entries()].filter(([,x])=>{const s2=itemState(x);return s2&&s2.kind==='rack';}).map(([id,x])=>`<option value="${esc(id)}"${it.rk===id?' selected':''}>${esc(x.name||'Proyecto')}</option>`).join('')}</select>
        ${it.rk&&store.items.has(it.rk)?`<a class="btn pri" href="#p-${esc(it.rk)}" style="text-decoration:none;justify-content:center">Abrir conexionado</a>`:'<p class="hint" style="margin:0;color:#475569">Vincula un proyecto de "Conexionado de rack" para abrirlo desde aquí.</p>'}</div>`:''}
      ${lab('Conectado a')}<div class="ro">${row.map(r=>esc((row.length>1?r.id+': ':'')+r.con)).join('<br>')}</div>
      <div class="flbox">${lab('Conectar con otro equipo')}<select id="lnTo" aria-label="Equipo destino">${S.devs.filter(d=>d!==it).sort((a,b)=>a.name.localeCompare(b.name,'es',{numeric:true})).map(d=>`<option value="${esc(d.id)}">${esc(d.name||typeOf(d.t).name)} · ${ord(d.f)}</option>`).join('')}</select>
        <select id="lnT" aria-label="Tipo de cable"><option value="">Cable automático (según los equipos)</option>${S.ctypes.map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('')}</select>
        <button class="btn pri" type="button" id="lnGo">Generar cable</button>
        ${panelMsg&&panelMsg.sel===sel?`<div class="pmsg ${panelMsg.k}" role="status">${esc(panelMsg.t)}</div>`:''}</div>${del}`;
    panel.innerHTML=o;
    bindIn('pName',el=>{it.name=el.value.slice(0,40);});
    panel.querySelector('#pType').onchange=e=>{it.t=e.target.value;if(isRack(it)&&!Array.isArray(it.items))it.items=[];if(!isRack(it))delete it.items;commit();};
    bindFloor('pF',f=>{it.f=f;S.cables.forEach(c=>c.pts.forEach(p=>{if(devHit(it,p[0],p[1],4))p[2]=f;}));});
    bindIn('pLoc',el=>{it.loc=el.value.slice(0,60);});
    {const go=panel.querySelector('#lnGo');if(go)go.onclick=()=>{const to=panel.querySelector('#lnTo').value;if(!to)return;const c=makeAutoCable(it.id,to,panel.querySelector('#lnT').value);
      if(!c){panelMsg={t:'No se encontró una ruta entre esos equipos.',k:'warn',sel};renderPanel();return;}
      sel=c.id;selPt=null;panelMsg={t:'Cable generado. Si la ruta no te sirve, prueba otra o edita sus puntos.',k:'ok',sel};commit();renderPanel();};}
    if(isRack(it)){
      panel.querySelector('#rkLink').onchange=e=>{it.rk=e.target.value;commit();};
      panel.querySelector('#rkAddB').onclick=()=>{if(rackItems(it).length>=12){$('#hint').textContent='Un rack admite hasta 12 equipos en el plano.';return;}it.items=[...rackItems(it),panel.querySelector('#rkAdd').value];commit();};
      panel.querySelectorAll('#rkList [data-rm]').forEach(b=>b.onclick=()=>{const a=[...rackItems(it)];a.splice(+b.dataset.rm,1);it.items=a;commit();});
      panel.querySelectorAll('#rkList [data-up]').forEach(b=>b.onclick=()=>{const a=[...rackItems(it)],i=+b.dataset.up;[a[i-1],a[i]]=[a[i],a[i-1]];it.items=a;commit();});
      panel.querySelectorAll('#rkList [data-dn]').forEach(b=>b.onclick=()=>{const a=[...rackItems(it)],i=+b.dataset.dn;[a[i+1],a[i]]=[a[i],a[i+1]];it.items=a;commit();});
    }
    bindIn('pNotes',el=>{it.notes=el.value.slice(0,400);});
  }
  if(k==='cables'){
    const fs=[...new Set(it.pts.map(p=>p[2]))];
    const ad=it.auto?[S.devs.find(d=>d.id===it.auto.a),S.devs.find(d=>d.id===it.auto.b)]:null;
    o+=`<h2>Cable ${closeB}</h2>
      ${it.auto?`<div class="flbox">${lab('Cable generado automáticamente')}<p class="flsum">Entre <b>${esc(ad[0]?ad[0].name||typeOf(ad[0].t).name:'(equipo borrado)')}</b> y <b>${esc(ad[1]?ad[1].name||typeOf(ad[1].t).name:'(equipo borrado)')}</b> · ruta ${esc(VARS[it.auto.v].name)}</p>
        <div class="row"><button class="btn" type="button" id="pAlt">Probar otra ruta</button><button class="btn" type="button" id="pRe">Recalcular</button></div>
        ${panelMsg&&panelMsg.sel===sel?`<div class="pmsg ${panelMsg.k}" role="status">${esc(panelMsg.t)}</div>`:''}
        <p class="hint" style="margin:0;color:#475569">Si la ruta no es la correcta, prueba otra o mueve sus puntos a mano. "Recalcular" vuelve a trazarla si moviste los equipos.</p></div>`:''}
      <label class="f">Tipo<select id="pType">${S.ctypes.map(t=>`<option value="${esc(t.id)}"${t.id===it.t?' selected':''}>${esc(t.name)}</option>`).join('')}</select></label>
      ${lab('Todo el cable en el piso'+(fs.length>1?' (ahora cambia de piso)':''))}${floorSeg('pF',fs.length>1?0:fs[0])}
      ${selPt!=null&&it.pts[selPt]?`<div style="border-top:1px solid #e2e8f0;padding-top:10px;display:flex;flex-direction:column;gap:8px">
        ${lab(`Punto ${selPt+1} de ${it.pts.length} · está en el ${ord(it.pts[selPt][2])}`)}
        ${lab('Solo este punto va al piso')}${floorSeg('pPt',it.pts[selPt][2])}
        ${selPt>0?`${lab('Bajante aquí: desde este punto, el cable sigue en el piso')}${floorSeg('pRis',0)}`:''}
        <button class="btn" type="button" id="pIns">Agregar punto junto a este</button></div>`
      :`<p class="hint" style="margin:0;color:#475569">Toca un círculo azul para elegir un punto: podrás cambiar su piso o crear una bajante en él.</p>`}
      ${risers(it).length?`<div class="ro">${risers(it).map(([,,a,b])=>`Bajante del ${ord(a)} al ${ord(b)}`).join('<br>')}</div>`:''}
      ${!it.auto&&panelMsg&&panelMsg.sel===sel?`<div class="pmsg ${panelMsg.k}" role="status">${esc(panelMsg.t)}</div>`:''}
      <div class="flbox">${lab('Editar el recorrido')}<ul style="margin:0;padding-left:18px;font-size:13px;color:#334155;display:flex;flex-direction:column;gap:4px">
        <li><b>Cuadros azules</b> en la mitad de cada tramo: arrástralos para correr ese tramo. Los quiebres se crean solos y el cable sigue recto.</li>
        <li><b>Doble clic sobre la línea:</b> agrega un quiebre en ese punto.</li>
        <li><b>Círculos:</b> arrastra un punto para moverlo; doble clic sobre él para quitarlo.</li>
        <li>Arrastra la línea para mover todo el cable.</li></ul>
        <button class="btn" type="button" id="pBend">Agregar quiebre en el tramo más largo</button></div>${del}`;
    panel.innerHTML=o;
    panel.querySelector('#pType').onchange=e=>{it.t=e.target.value;commit();};
    bindFloor('pF',f=>{it.pts.forEach(p=>p[2]=f);});
    {const pb=panel.querySelector('#pBend');if(pb)pb.onclick=()=>{let bi=0,bl=-1;for(let i=0;i<it.pts.length-1;i++){const L=Math.hypot(it.pts[i+1][0]-it.pts[i][0],it.pts[i+1][1]-it.pts[i][1]);if(L>bl){bl=L;bi=i;}}
      const a=it.pts[bi],b=it.pts[bi+1];it.pts.splice(bi+1,0,[snap((a[0]+b[0])/2),snap((a[1]+b[1])/2),b[2]]);selPt=bi+1;panelMsg={t:`Quiebre agregado en la mitad del tramo más largo (punto ${bi+2}). Arrástralo a su lugar.`,k:'ok',sel};commit();renderPanel();};}
    if(it.auto){const run=nx=>{const m=rerouteCable(it,nx);selPt=null;panelMsg={t:m,k:/No /.test(m)?'warn':'ok',sel};commit();renderPanel();};
      panel.querySelector('#pAlt').onclick=()=>run(true);panel.querySelector('#pRe').onclick=()=>run(false);}
    if(selPt!=null&&it.pts[selPt]){
      bindFloor('pPt',f=>{it.pts[selPt][2]=f;});
      bindFloor('pRis',f=>{for(let i=selPt;i<it.pts.length;i++)it.pts[i][2]=f;});
      panel.querySelector('#pIns').onclick=()=>{const p=it.pts[selPt],q=it.pts[selPt+1]||it.pts[selPt-1];
        const np=[snap((p[0]+q[0])/2),snap((p[1]+q[1])/2),p[2]];const at=it.pts[selPt+1]?selPt+1:selPt;it.pts.splice(at,0,np);selPt=at;commit();};
    }
  }
  if(k==='labels'){
    o+=`<h2>Texto ${closeB}</h2><label class="f">Texto<input type="text" id="pText" value="${esc(it.text)}"></label>
      <div class="row"><label class="f">Color<input type="color" id="pCol" value="${it.color}"></label>
      <label class="ck"><input type="checkbox" id="pUp"${it.upper?' checked':''}> Mayúsculas</label>
      <label class="ck"><input type="checkbox" id="pArr"${it.arrow?' checked':''}> Flecha</label></div>
      ${lab('Piso')}${floorSeg('pF',it.f)}${del}`;
    panel.innerHTML=o;
    bindIn('pText',el=>{it.text=el.value.slice(0,80)||'Texto';});
    bindIn('pCol',el=>{it.color=hexOk(el.value);});
    panel.querySelector('#pUp').onchange=e=>{it.upper=e.target.checked;commit();};
    panel.querySelector('#pArr').onchange=e=>{it.arrow=e.target.checked;commit();};
    bindFloor('pF',f=>{it.f=f;});
  }
  panel.querySelector('#pDel').onclick=delSel;
  }
  panel.querySelector('#pClose').onclick=()=>{commit();sel=null;projOpen=false;renderPanel();render2D();};
}
function renderSelects(){
  if(S.kind)return;
  const dv=$('#devType').value,cb=$('#cabType').value;
  $('#devType').innerHTML=S.types.map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');
  $('#cabType').innerHTML=`<option value=""${tool==='link'?'':' hidden'}>Automático (según los equipos)</option>`+S.ctypes.map(t=>`<option value="${esc(t.id)}">${esc(t.name)}</option>`).join('');
  if(S.ctypes.some(t=>t.id===cb)||(cb===''&&tool==='link'))$('#cabType').value=cb;else $('#cabType').value=tool==='link'?'':S.ctypes[0].id;
  if(S.types.some(t=>t.id===dv))$('#devType').value=dv;
}

/* ---------- hoja: encabezado, convenciones, inventario, rótulo ---------- */
function convData(){
  const used=new Set(S.devs.map(d=>d.t)),eq=[],seen=new Set();
  const addEq=(key,short,color,shape,text)=>{if(seen.has(key))return;seen.add(key);eq.push({short,color,shape,text});};
  for(const r of S.devs.filter(isRack))for(const tid of rackItems(r)){const t=typeOf(tid);addEq(t.id,t.short,t.color,'square',t.leg||t.name);}
  for(const t of S.types){if(!used.has(t.id)||t.shape==='rack')continue;addEq(t.id,t.short,t.color,t.shape,t.leg||t.name);}
  if(S.devs.some(r=>isRack(r)&&!rackItems(r).length))addEq('__rack','RACK','#0f172a','square','Rack de comunicaciones');
  const cab=S.ctypes.filter(t=>S.cables.some(c=>c.t===t.id)).map(t=>({kind:'line',color:t.color,w:t.w,text:t.name}));
  if(S.cables.length>1)cab.push({kind:'dot',color:(S.ctypes.find(t=>t.id==='utp')||S.ctypes[0]).color,text:'Derivación del cableado'});
  if(S.cables.some(c=>risers(c).length))cab.push({kind:'riser',color:'#0f172a',text:'Bajante entre pisos'});
  if(S.rooms.some(r=>r.rack))cab.push({kind:'room',text:'Espacio con rack de comunicaciones'});
  return {eq,cab};
}
function renderSheet(){
  if(S.kind)return;
  const M=S.meta;
  $('#sTitle').textContent=M.title;$('#edName').textContent=M.proj||M.title;
  {const t=statsOf(S);$('#edSt').innerHTML=`<span>${t.devs} equipos</span><span>${t.aps} AP</span><span>${t.racks} rack${t.racks==1?'':'s'}</span><span>${t.cables} tramos de cable</span><span>${t.floors} piso${t.floors==1?'':'s'}</span>`;}$('#sSub').textContent=M.sub;
  $('#sCode').innerHTML=`PLANO <b>${esc(M.code)}</b> · REV. <b>${esc(M.rev)}</b>`;
  const {eq,cab}=convData();
  $('#conv').innerHTML=`<div><div class="sub">EQUIPOS</div>${eq.map(e=>`<div class="it">${e.shape==='circle'?`<span class="apc" style="background:${e.color}">${esc(e.short)}</span>`:`<span class="chip" style="background:${e.color}">${esc(e.short)}</span>`}${esc(e.text)}</div>`).join('')||'<div class="it">—</div>'}</div>
    <div><div class="sub">CABLEADO</div>${cab.map(c=>`<div class="it">${c.kind==='line'?`<span class="lsw" style="height:${c.w}px;background:${c.color}"></span>`:c.kind==='dot'?`<span class="lsw" style="display:inline-flex;justify-content:center"><span style="width:9px;height:9px;border-radius:50%;background:${c.color}"></span></span>`:c.kind==='riser'?`<svg class="lsw" width="32" height="20" viewBox="0 0 32 20" aria-hidden="true">${riserSVG(16,10,'#0f172a','')}</svg>`:`<span class="lsw" style="height:16px;background:#fff7ed;border:1.5px solid #334155"></span>`}${esc(c.text)}</div>`).join('')||'<div class="it">—</div>'}</div>`;
  const rows=invRows();
  $('#inv').innerHTML=`<thead><tr><th>ID</th><th>EQUIPO</th><th>UBICACIÓN</th><th>CONECTADO A</th></tr></thead><tbody>`+
    (rows.length?rows.map(r=>`<tr title="${esc(r.dev.notes)}"><td><b>${esc(r.id)}</b></td><td>${esc(r.eq)}</td><td>${esc(r.loc)}</td><td>${esc(r.con)}</td></tr>`).join(''):'<tr><td colspan="4">Aún no hay equipos.</td></tr>')+'</tbody>';
  $('#rot').innerHTML=`<div class="s2 bt"><div class="k">INSTITUCIÓN</div><div class="v">${esc(M.inst)}</div></div><div class="bt"><div class="k">PLANO</div><div class="v">${esc(M.code)} · Rev. ${esc(M.rev)}</div></div>
    <div class="s2">${M.elab?`<div class="k">ELABORÓ</div><div class="v">${esc(M.elab)}</div>`:''}</div><div><div class="k">FECHA · ESCALA</div><div class="v">${esc(M.fecha)} · ${esc(M.escala)}</div></div>`;
}
function renderAll(){
  if(S.kind==='rack'){rRenderAll();return;}
  if(S.kind==='tablero'){tbRenderAll();return;}
  if(S.kind==='energia'){enRenderAll();return;}
  renderFloorUI();renderSelects();render2D();renderSheet();
  {const bx=$('#bgBox');if(bx&&!bx.contains(document.activeElement))bgPanel();}
  const want=sel&&find(sel)[0]?sel:(projOpen?'__proj':null);
  if(panelFor!==want||!panel.contains(document.activeElement))renderPanel();
  if(!$('#v3d').hidden)build3D();
}

/* ---------- exportar: la hoja completa como en el PDF ---------- */
let dl=null;const msg=t=>{$('#expMsg').textContent=t;$('#rMsgX').textContent=t;$('#tMsgX').textContent=t;};
function sheetSVG(){
  const M=S.meta,W=1680,F='Inter, Segoe UI, Arial, sans-serif';
  const {eq,cab}=convData(),rows=invRows();
  let y=120,R='';const rx=1000,rw=616;
  const nConv=Math.max(eq.length,cab.length);const hConv=20+12+14+20+nConv*30+16;
  R+=`<rect x="${rx}" y="${y}" width="${rw}" height="${hConv}" rx="14" fill="#fff" stroke="#cbd5e1"/><text x="${rx+24}" y="${y+32}" font-size="12" font-weight="700" letter-spacing="1" fill="#475569">CONVENCIONES</text>`;
  const c1=rx+24,c2=rx+24+296;R+=`<text x="${c1}" y="${y+62}" font-size="11" font-weight="600" fill="#64748b">EQUIPOS</text><text x="${c2}" y="${y+62}" font-size="11" font-weight="600" fill="#64748b">CABLEADO</text>`;
  eq.forEach((e,i)=>{const yy=y+88+i*30;R+=e.shape==='circle'?`<circle cx="${c1+11}" cy="${yy-4}" r="11" fill="${e.color}"/><text x="${c1+11}" y="${yy-1}" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">${esc(e.short)}</text>`:`<rect x="${c1}" y="${yy-13}" width="24" height="18" rx="3" fill="${e.color}"/><text x="${c1+12}" y="${yy-1}" text-anchor="middle" font-size="8" font-weight="700" fill="#fff">${esc(e.short)}</text>`;
    R+=`<text x="${c1+34}" y="${yy}" font-size="13" fill="#0f172a">${esc(e.text)}</text>`;});
  cab.forEach((c,i)=>{const yy=y+88+i*30;R+=c.kind==='line'?`<rect x="${c2}" y="${yy-4-c.w/2}" width="32" height="${c.w}" fill="${c.color}"/>`:c.kind==='dot'?`<circle cx="${c2+16}" cy="${yy-4}" r="4.5" fill="${c.color}"/>`:c.kind==='riser'?riserSVG(c2+16,yy-4,'#0f172a',''):`<rect x="${c2}" y="${yy-12}" width="32" height="16" fill="#fff7ed" stroke="#334155" stroke-width="1.5"/>`;
    R+=`<text x="${c2+42}" y="${yy}" font-size="13" fill="#0f172a">${esc(c.text)}</text>`;});
  y+=hConv+20;
  const hInv=20+26+28+rows.length*26+12;
  R+=`<rect x="${rx}" y="${y}" width="${rw}" height="${hInv}" rx="14" fill="#fff" stroke="#cbd5e1"/><text x="${rx+24}" y="${y+32}" font-size="12" font-weight="700" letter-spacing="1" fill="#475569">INVENTARIO DE EQUIPOS</text>`;
  const cols=[rx+24,rx+24+104,rx+24+250,rx+24+420];
  const hy=y+62;['ID','EQUIPO','UBICACIÓN','CONECTADO A'].forEach((h,i)=>{R+=`<text x="${cols[i]}" y="${hy}" font-size="11" font-weight="600" letter-spacing=".4" fill="#64748b">${h}</text>`;});
  R+=`<line x1="${rx+14}" y1="${hy+9}" x2="${rx+rw-14}" y2="${hy+9}" stroke="#e2e8f0"/>`;
  rows.forEach((r,i)=>{const yy=hy+9+26*(i+1)-9;
    R+=`<text x="${cols[0]}" y="${yy}" font-size="12.5" font-weight="700" fill="#0f172a">${esc(r.id)}</text><text x="${cols[1]}" y="${yy}" font-size="12.5" fill="#0f172a">${esc(r.eq)}</text><text x="${cols[2]}" y="${yy}" font-size="12.5" fill="#0f172a">${esc(r.loc)}</text><text x="${cols[3]}" y="${yy}" font-size="12.5" fill="#0f172a">${esc(r.con)}</text>`;
    if(i<rows.length-1)R+=`<line x1="${rx+14}" y1="${yy+9}" x2="${rx+rw-14}" y2="${yy+9}" stroke="#e2e8f0"/>`;});
  y+=hInv+20;
  const rh=56,c3=rx+rw*2/3;
  R+=`<rect x="${rx}" y="${y}" width="${rw}" height="${rh*2}" rx="6" fill="#fff" stroke="#0f172a" stroke-width="1.5"/><line x1="${rx}" y1="${y+rh}" x2="${rx+rw}" y2="${y+rh}" stroke="#94a3b8"/><line x1="${c3}" y1="${y}" x2="${c3}" y2="${y+rh*2}" stroke="#94a3b8"/>`;
  const cell=(x,yy,k,v)=>k?`<text x="${x+14}" y="${yy+22}" font-size="10" font-weight="600" letter-spacing=".6" fill="#64748b">${k}</text><text x="${x+14}" y="${yy+40}" font-size="13" font-weight="600" fill="#0f172a">${esc(v)}</text>`:'';
  R+=cell(rx,y,'INSTITUCIÓN',M.inst)+cell(c3,y,'PLANO',M.code+' · Rev. '+M.rev)+(M.elab?cell(rx,y+rh,'ELABORÓ',M.elab):'')+cell(c3,y+rh,'FECHA · ESCALA',M.fecha+' · '+M.escala);
  y+=rh*2;
  const H=Math.max(1060,y+30),pw=940,ph=H-150;
  const bb=bbox(),pm=24,s=Math.min((pw-pm*2)/bb.w,(ph-pm*2)/bb.h,1.15),ox=40+(pw-bb.w*s)/2-bb.x*s,oy=120+(ph-bb.h*s)/2-bb.y*s;
  const out=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${F}"><rect width="${W}" height="${H}" fill="#f1f5f9"/>
    <text x="64" y="70" font-size="30" font-weight="700" fill="#0f172a">${esc(M.title)}</text><text x="64" y="102" font-size="15" fill="#475569">${esc(M.sub)}</text>
    <text x="1616" y="64" text-anchor="end" font-size="13" letter-spacing=".5" fill="#475569">PLANO <tspan font-weight="700" fill="#0f172a">${esc(M.code)}</tspan> · REV. <tspan font-weight="700" fill="#0f172a">${esc(M.rev)}</tspan></text>
    <rect x="40" y="120" width="${pw}" height="${ph}" rx="14" fill="#fff" stroke="#cbd5e1"/><g transform="translate(${ox} ${oy}) scale(${s})">${planBody(true)}</g>${R}</svg>`;
  return {w:W,h:H,s:out};
}
/* hojas que se exportan: el rack agrega hojas con los puertos por equipo y las reparaciones pendientes */
function sheetPages(){return S.kind==='energia'?enSheetPages():S.kind==='tablero'?tbSheetPages():S.kind==='rack'?[rackSheetSVG(),...rackPortPages(S)]:[sheetSVG()];}
/* PNG: si hay varias hojas van una debajo de otra en la misma imagen */
async function sheetCanvas(sc){const pages=sheetPages();if(pages.length===1)return svgCanvas(pages[0],sc);
  const W=pages[0].w,H=pages.reduce((a,e)=>a+e.h,0);sc=Math.min(sc,30000/H);const cs=await Promise.all(pages.map(e=>svgCanvas(e,sc)));
  const c=document.createElement('canvas');c.width=Math.round(W*sc);c.height=Math.round(H*sc);const x=c.getContext('2d');let y=0;cs.forEach(r=>{x.drawImage(r.c,0,y);y+=r.c.height;});return {c,w:W,h:H};}
function svgCanvas(e,sc){return new Promise((res,rej)=>{const img=new Image();const url=URL.createObjectURL(new Blob([e.s],{type:'image/svg+xml'}));
  img.onload=()=>{const c=document.createElement('canvas');c.width=e.w*sc;c.height=e.h*sc;const x=c.getContext('2d');x.scale(sc,sc);x.drawImage(img,0,0);URL.revokeObjectURL(url);res({c,w:e.w,h:e.h});};
  img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('img'));};img.src=url;});}
const fileBase=()=>(S.meta.code||'plano').replace(/[^\w.-]+/g,'_')+'_'+(S.meta.title||'red').replace(/[^\wáéíóúñÁÉÍÓÚÑ.-]+/g,'_');
async function save(name,data,ok){try{await dl.save({filename:name,data});msg(ok);}catch(er){msg(er&&er.code==='declined'?'Descarga cancelada.':'No se pudo descargar el archivo.');}}
$('#png').onclick=async()=>{if(!dl)return;try{const {c}=await sheetCanvas(2);c.toBlob(b=>save(fileBase()+'.png',b,'Plano descargado en PNG.'),'image/png');}catch(e){msg('No se pudo generar la imagen.');}};
function loadJsPDF(){return new Promise((res,rej)=>{if(window.jspdf)return res(window.jspdf);const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';s.onload=()=>window.jspdf?res(window.jspdf):rej();s.onerror=rej;document.head.appendChild(s);});}
$('#pdf').onclick=async()=>{if(!dl)return;msg('Generando PDF…');
  try{const pages=sheetPages(),[cs,lib]=await Promise.all([Promise.all(pages.map(e=>svgCanvas(e,2))),loadJsPDF()]);
    let doc=null;cs.forEach(({c,w,h})=>{const pw=w*.75,ph=h*.75;if(!doc){doc=new lib.jsPDF({orientation:pw>=ph?'landscape':'portrait',unit:'pt',format:[pw,ph]});doc.setProperties({title:S.meta.title});}else doc.addPage([pw,ph],pw>=ph?'landscape':'portrait');
      doc.addImage(c.toDataURL('image/jpeg',.92),'JPEG',0,0,pw,ph);});await save(fileBase()+'.pdf',doc.output('blob'),'Plano descargado en PDF.');}
  catch(e){msg('No se pudo generar el PDF. Prueba con PNG.');}};
$('#rpdf').onclick=()=>$('#pdf').onclick();$('#rpng').onclick=()=>$('#png').onclick();
$('#bak').onclick=()=>{if(dl)save('plano-red-respaldo.json',JSON.stringify(S,null,1),'Respaldo descargado.');};
$('#imp').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{try{S=norm(JSON.parse(r.result));sel=null;commit();fit();msg('Respaldo importado.');}catch(er){msg('Ese archivo no es un respaldo válido del plano.');}e.target.value='';};r.readAsText(f);};

