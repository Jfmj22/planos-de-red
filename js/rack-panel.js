/* panel */
const rlab=t=>`<div style="font-size:13px;font-weight:600;color:#475569">${t}</div>`;
function rBind(id,fn){const el=rPanel.querySelector('#'+id);if(!el)return;el.addEventListener('input',()=>{fn(el);rRender();rRenderSide();});el.addEventListener('change',()=>commit());}
let rPanelFor=null;
function rRenderPanel(){
  if(S.kind!=='rack')return;if(rMsg&&rsel&&rMsg.key!==(rsel.id||'proj'))rMsg=null;
  const msg=rMsg?`<div class="pmsg ${rMsg.k}" role="status">${esc(rMsg.t)}</div>`:'';const close='<button class="x" type="button" id="rpClose">Cerrar</button>';
  rPanelFor=rsel?(rsel.t+':'+(rsel.id||'')+':'+(rsel.p||'')):null;
  if(!rsel){rPanel.hidden=true;rPanel.innerHTML='';return;}rPanel.hidden=false;let o='';
  if(rsel.t==='proj'){const M=S.meta,planos=[...store.items.entries()].filter(([,it])=>{const s=itemState(it);return s&&s.kind!=='rack';});
    o=`<h2>Datos del proyecto ${close}</h2>
      <label class="f">Nombre del proyecto<input type="text" id="mProj" value="${esc(M.proj)}"></label>
      <label class="f">Título de la hoja<input type="text" id="mTitle" value="${esc(M.title)}"></label>
      <label class="f">Subtítulo<input type="text" id="mSub" value="${esc(M.sub)}"></label>
      <div class="row"><label class="f" style="flex:2">Código<input type="text" id="mCode" value="${esc(M.code)}"></label><label class="f" style="flex:1">Revisión<input type="text" id="mRev" value="${esc(M.rev)}"></label></div>
      <label class="f">Institución<input type="text" id="mInst" value="${esc(M.inst)}"></label>
      <label class="f">Elaboró (opcional)<input type="text" id="mElab" value="${esc(M.elab)}"></label>
      <div class="row"><label class="f" style="flex:1">Fecha<input type="text" id="mFecha" value="${esc(M.fecha)}"></label><label class="f" style="flex:1">Tamaño del rack (U)<input type="number" id="mU" min="4" max="52" value="${esc(M.rackU)}"></label></div>
      <label class="f">Plano de red vinculado<select id="mPlano"><option value="">Ninguno</option>${planos.map(([id,it])=>`<option value="${esc(id)}"${M.plano===id?' selected':''}>${esc(it.name||'Proyecto')}</option>`).join('')}</select></label>
      <p class="hint" style="margin:0;color:#475569">Con un plano vinculado, la ubicación de cada punto de red te sugiere los espacios de ese plano.</p>
      ${rlab('Sectores y colores de los puertos')}
      <div style="display:flex;flex-direction:column;gap:8px">${(S.sectors||[]).map((x,i)=>`<div class="row" style="align-items:center;flex-wrap:nowrap"><input type="color" data-sc1="${i}" value="${x.c1}" aria-label="Color de ${esc(x.name)}"><span style="position:relative;display:inline-flex;flex:none"><input type="color" data-sc2="${i}" value="${x.c2||'#ffffff'}" aria-label="Segundo color de ${esc(x.name)}" style="${x.c2?'':'opacity:.35'}" title="${x.c2?'Segundo color':'Sin segundo color: tócalo para agregar uno'}">${x.c2?`<button type="button" data-sc2x="${i}" aria-label="Quitar segundo color de ${esc(x.name)}" title="Quitar el segundo color (queda de un solo color)" style="position:absolute;top:-7px;right:-7px;width:20px;height:20px;padding:0;border-radius:50%;border:1px solid #cbd5e1;background:#fff;color:#334155;font-size:11px;line-height:18px;cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.2)">✕</button>`:''}</span><input type="text" data-sn="${i}" value="${esc(x.name)}" aria-label="Nombre del sector" style="min-width:0"><button class="x" type="button" data-sd="${i}" aria-label="Quitar ${esc(x.name)}">✕</button></div>`).join('')||'<p class="hint" style="margin:0;color:#475569">Aún no hay sectores. Agrega uno y asígnalo a los puertos para que se pinten con su color.</p>'}</div>
      <button class="btn" type="button" id="secAdd">+ Agregar sector</button>`;
    rPanel.innerHTML=o;
    rPanel.querySelector('#secAdd').onclick=()=>{const n=(S.sectors||[]).length;S.sectors=[...(S.sectors||[]),{id:uid(),name:'Sector '+(n+1),c1:SECPAL[n%SECPAL.length],c2:''}];rPanelFor=null;commit();};
    rPanel.querySelectorAll('[data-sc1]').forEach(el=>el.oninput=()=>{S.sectors[+el.dataset.sc1].c1=el.value;rRender();});
    rPanel.querySelectorAll('[data-sc1]').forEach(el=>el.onchange=()=>commit());
    rPanel.querySelectorAll('[data-sc2]').forEach(el=>el.onchange=()=>{rPanelFor=null;commit();});
    rPanel.querySelectorAll('[data-sc2x]').forEach(el=>el.onclick=()=>{S.sectors[+el.dataset.sc2x].c2='';rPanelFor=null;commit();});
    rPanel.querySelectorAll('[data-sc2]').forEach(el=>el.oninput=()=>{S.sectors[+el.dataset.sc2].c2=el.value;el.style.opacity=1;rRender();});
    rPanel.querySelectorAll('[data-sn]').forEach(el=>{el.oninput=()=>{S.sectors[+el.dataset.sn].name=el.value.slice(0,40);};el.onchange=()=>commit();});
    rPanel.querySelectorAll('[data-sd]').forEach(el=>el.onclick=()=>{const x=S.sectors[+el.dataset.sd];S.sectors=S.sectors.filter(y=>y!==x);S.devs.forEach(d=>{if(d.pl)Object.keys(d.pl).forEach(p=>{if(d.pl[p].s===x.id)setPI(d,+p,{s:''});});});rPanelFor=null;commit();});[['mProj','proj'],['mTitle','title'],['mSub','sub'],['mCode','code'],['mRev','rev'],['mInst','inst'],['mElab','elab'],['mFecha','fecha'],['mU','rackU']].forEach(([id,k])=>rBind(id,el=>{S.meta[k]=el.value.slice(0,140);}));
    rPanel.querySelector('#mPlano').onchange=e=>{S.meta.plano=e.target.value;commit();};}
  else if(rsel.t==='l'){const l=S.links.find(x=>x.id===rsel.id);if(!l){rsel=null;return rRenderPanel();}const A=rkDev(S,l.a.d),B=rkDev(S,l.b.d);
    o=`<h2>Patch cord ${close}</h2><div class="ro">${esc(devName(A,l.a.p))} ↔ ${esc(devName(B,l.b.p))}</div>${msg}
      <label class="f">Tipo<select id="lT">${Object.entries(LT).map(([k,v])=>`<option value="${k}"${l.t===k?' selected':''}>${v.n}</option>`).join('')}</select></label>
      <div class="row"><label class="f" style="flex:1">VLAN<input type="text" id="lV" value="${esc(l.vlan)}" placeholder="Ej.: 10"></label><label class="f" style="flex:2">Etiqueta del cable<input type="text" id="lL" value="${esc(l.label)}" placeholder="${esc(defLabel(l))}"></label></div>
      <label class="f">Notas<textarea id="lN" placeholder="Longitud, color del cable, observaciones">${esc(l.notes)}</textarea></label>
      ${rHl&&rHl.lines.length?`<div class="ro">${rHl.lines.map(esc).join('<br>')}</div>`:''}
      <p class="hint" style="margin:0;color:#475569">Arrastra los cuadritos azules para mover cada tramo. Para doblar el cable, usa "Agregar quiebre" o haz doble clic sobre el cable donde lo quieras doblar.</p>
      <div class="row"><button class="btn" type="button" id="lBend">+ Agregar quiebre</button>${l.my!=null||lcOk(l)?'<button class="btn" type="button" id="lReset">Ruta automática</button>':''}</div>
      <button class="btn danger" type="button" id="rDel">Desconectar</button>`;
    rPanel.innerHTML=o;rPanel.querySelector('#lT').onchange=e=>{l.t=e.target.value;commit();};rBind('lV',el=>{l.vlan=el.value.slice(0,20);});rBind('lL',el=>{l.label=el.value.slice(0,40);});rBind('lN',el=>{l.notes=el.value.slice(0,300);});
    const rs=rPanel.querySelector('#lReset');if(rs)rs.onclick=()=>{l.my=null;l.c=null;rkLanes(S);commit();};
    rPanel.querySelector('#lBend').onclick=()=>{const g=linkGeom(S,l,S.links.indexOf(l));let best=1,bl=-1;
      for(let k=1;k<=g.c.length;k++){const P=g.pts[k],Q=g.pts[k+1],len=Math.abs(P.x-Q.x)+Math.abs(P.y-Q.y);if(len>bl){bl=len;best=k;}}
      const P=g.pts[best],Q=g.pts[best+1];lcAddBend(S,l,best,(P.x+Q.x)/2,(P.y+Q.y)/2);rMsg={t:'Quiebre agregado: arrastra los cuadritos azules para acomodar el cable.',k:'ok',key:l.id};commit();};}
  else if(rsel.t==='p'&&rkDev(S,rsel.id)&&rkDev(S,rsel.id).ports>1){const D=rkDev(S,rsel.id),P=rsel.p,pi=pInfo(D,P)||{},ls=linksAt(S,D,P),secs=S.sectors||[];
    o=`<h2>${esc(D.name)} · puerto ${P} ${close}</h2>${msg}
      <div class="row" style="justify-content:space-between"><button class="btn" type="button" id="ppPrev"${P<=1?' disabled':''}>◀ Puerto ${P-1||''}</button><button class="btn" type="button" id="ppNext"${P>=D.ports?' disabled':''}>Puerto ${P<D.ports?P+1:''} ▶</button></div>
      <div class="ro">${ls.length?ls.map(l=>{const far=l.a.d===D.id&&l.a.p===P?l.b:l.a;return `Conectado a <b>${esc(devName(rkDev(S,far.d),far.p))}</b> <button class="x" type="button" data-vl="${l.id}">Ver cable</button>`;}).join('<br>'):'Sin cable conectado'}</div>
      ${rHl&&rHl.lines.length?`<div class="ro">${rHl.lines.map(esc).join('<br>')}</div>`:''}
      <label class="f">Etiqueta del punto<input type="text" id="ppN" value="${esc(pi.n||'')}" placeholder="Ej.: B6D09"></label>
      <label class="f">Sector<select id="ppS"><option value="">Sin sector</option>${secs.map(x=>`<option value="${esc(x.id)}"${pi.s===x.id?' selected':''}>${esc(x.name)}</option>`).join('')}<option value="__new">+ Nuevo sector…</option></select></label>
      <div id="ppNew" class="flbox" hidden><label class="f">Nombre del sector<input type="text" id="ppNN" placeholder="Ej.: Sala de maestros"></label><div class="row"><label class="f">Color<input type="color" id="ppC1" value="${SECPAL[secs.length%SECPAL.length]}"></label><label class="f">2.º color (opcional)<input type="color" id="ppC2" value="#ffffff"></label><label class="ck"><input type="checkbox" id="ppC2on"> Usar 2 colores</label></div><button class="btn pri" type="button" id="ppNC">Crear sector</button></div>
      <label class="f">Estado<select id="ppSt">${Object.entries(PST).map(([k,v])=>`<option value="${k}"${(pi.st||'')===k?' selected':''}>${v}</option>`).join('')}</select></label>
      <p class="hint" style="margin:0;color:#475569">Los puertos con falla (mal ponchado, dañado o no encontrado) se marcan en rojo y salen en "Reparaciones pendientes".</p>
      <button class="btn" type="button" id="ppDev">Editar ${esc(D.name)}</button>`;
    rPanel.innerHTML=o;
    rBind('ppN',el=>{setPI(D,P,{n:el.value.slice(0,40)});});
    rPanel.querySelector('#ppS').onchange=e=>{if(e.target.value==='__new'){rPanel.querySelector('#ppNew').hidden=false;rPanel.querySelector('#ppNN').focus();return;}setPI(D,P,{s:e.target.value});commit();};
    rPanel.querySelector('#ppNC').onclick=()=>{const nm=rPanel.querySelector('#ppNN').value.trim().slice(0,40)||'Sector '+(secs.length+1);const x={id:uid(),name:nm,c1:rPanel.querySelector('#ppC1').value,c2:rPanel.querySelector('#ppC2on').checked?rPanel.querySelector('#ppC2').value:''};
      S.sectors=[...secs,x];setPI(D,P,{s:x.id});rMsg={t:`Sector "${nm}" creado y asignado al puerto ${P}.`,k:'ok',key:D.id};rPanelFor=null;commit();};
    rPanel.querySelector('#ppSt').onchange=e=>{setPI(D,P,{st:e.target.value});commit();};
    const go=q=>{commit();rsel={t:'p',id:D.id,p:q};rRenderAll();const n=rPanel.querySelector('#ppN');if(n&&matchMedia('(hover:hover)').matches)n.focus();};
    rPanel.querySelector('#ppPrev').onclick=()=>go(P-1);rPanel.querySelector('#ppNext').onclick=()=>go(P+1);
    rPanel.querySelector('#ppDev').onclick=()=>{commit();rsel={t:'d',id:D.id};rRenderAll();};
    rPanel.querySelectorAll('[data-vl]').forEach(bt=>bt.onclick=()=>{rsel={t:'l',id:bt.dataset.vl};rRenderAll();});}
  else{const D=rkDev(S,rsel.id);if(!D){rsel=null;return rRenderPanel();}const pl=S.meta.plano&&store.items.get(S.meta.plano),pst=pl&&itemState(pl);
    const rooms=pst&&pst.rooms?[...new Set(pst.rooms.map(r=>r.name).filter(Boolean))]:[];
    const portList=D.ports>1?Array.from({length:D.ports},(_,i)=>i+1).map(p=>{const ls=linksAt(S,D,p),pi=pInfo(D,p),se=pi&&secOf(S,pi.s),bad=pi&&PBAD.has(pi.st);
      return `<button type="button" data-pp="${p}" style="all:unset;cursor:pointer;display:flex;gap:6px;align-items:center;font-size:13px;min-height:28px;color:#0f172a"><span class="chip" style="background:${se?se.c1:(ls.length?LT[ls[0].t].c:'#cbd5e1')};color:${se?inkOn(se.c1):'#fff'};width:26px;${bad?'outline:2px solid #dc2626;outline-offset:1px':''}">${p}</span>${pi&&pi.n?`<b>${esc(pi.n)}</b>`:''}<span style="color:#475569">${ls.length?ls.map(l=>{const far=l.a.d===D.id&&l.a.p===p?l.b:l.a;return '→ '+esc(devName(rkDev(S,far.d),far.p));}).join(' · '):'Libre'}</span>${bad?` <span style="color:#b91c1c;font-size:11px;font-weight:700">${PST[pi.st]}</span>`:''}</button>`;}).join(''):'';
    const others=S.devs.filter(x=>x!==D&&x.ports>1),secs=S.sectors||[];
    const bulk=D.ports>1?`<details class="flbox"><summary>Etiquetas, sectores y estado por lote</summary>
        <div class="row"><label class="f" style="flex:1">Desde el puerto<input type="number" id="bLf" min="1" max="${D.ports}" value="1"></label></div>
        <label class="f">Etiquetas, una por línea<textarea id="bLt" placeholder="B6D09&#10;B6D10&#10;B6D11"></textarea></label>
        <button class="btn" type="button" id="bLgo">Poner etiquetas</button>
        <div class="row"><label class="f" style="flex:1">Puertos del<input type="number" id="bRa" min="1" max="${D.ports}" value="1"></label><label class="f" style="flex:1">al<input type="number" id="bRb" min="1" max="${D.ports}" value="${D.ports}"></label></div>
        <label class="f">Sector<select id="bRs"><option value="-">No cambiar</option><option value="">Sin sector</option>${secs.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select></label>
        <label class="f">Estado<select id="bRst"><option value="-">No cambiar</option>${Object.entries(PST).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
        <button class="btn" type="button" id="bRgo">Aplicar a esos puertos</button>
        ${secs.length?'':'<p class="hint" style="margin:0;color:#475569">Crea sectores con sus colores en "Datos del proyecto", o desde el panel de un puerto.</p>'}</details>
      ${others.length?`<details class="flbox"><summary>Conectar en espejo</summary>
        <p class="hint" style="margin:0;color:#475569">Conecta varios puertos seguidos de una vez: el primero con el primero, el segundo con el segundo…</p>
        <div class="row"><label class="f" style="flex:1">De este equipo, del puerto<input type="number" id="mgA" min="1" max="${D.ports}" value="1"></label><label class="f" style="flex:1">al<input type="number" id="mgB" min="1" max="${D.ports}" value="${Math.min(D.ports,24)}"></label></div>
        <label class="f">Hacia<select id="mgT">${others.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('')}</select></label>
        <label class="f">Empezando en su puerto<input type="number" id="mgC" min="1" value="1"></label>
        <button class="btn pri" type="button" id="mgGo">Conectar en espejo</button></details>`:''}`:'';
    const trace=D.ports<=1&&rHl&&rHl.lines.length?`<div class="ro">${rHl.lines.map(esc).join('<br>')}</div>`:'';
    o=`<h2>${D.ports<=1?'Punto o equipo final':'Equipo del rack'} ${close}</h2>${msg}
      <label class="f">Nombre<input type="text" id="dN" value="${esc(D.name)}"></label>
      <label class="f">Descripción<input type="text" id="dS" value="${esc(D.sub)}"></label>
      ${trace}
      ${D.ports<=1?`<label class="f">Ubicación<input type="text" id="dLoc" value="${esc(D.loc)}" list="rRooms" placeholder="${rooms.length?'Elige un espacio del plano':'Ej.: Oficina 1'}"><datalist id="rRooms">${rooms.map(n=>`<option value="${esc(n)}">`).join('')}</datalist></label>`:''}
      <div class="row"><label class="f" style="flex:1">IP<input type="text" id="dIp" value="${esc(D.ip)}" placeholder="192.168.1.1"></label>${D.ports<=1?'':`<label class="f" style="flex:1">Puertos<input type="number" id="dP" min="1" max="96" value="${D.ports}"></label>`}</div>
      ${D.ports>24?`<label class="ck"><input type="checkbox" id="dRow1"${D.row1?' checked':''}> Todos los puertos en una sola fila</label>`:''}
      ${D.ports>1?`<label class="ck"><input type="checkbox" id="dPoe"${D.poe==='all'?' checked':''}> Todos los puertos dan PoE</label>
        ${D.poe!=='all'?`<label class="f">Puertos con PoE (ej.: 1-4, 8)<input type="text" id="dPoeL" value="${esc(Array.isArray(D.poe)?D.poe.join(', '):'')}"></label>`:''}
        ${isPoeDev(D)?`<label class="f">Presupuesto PoE (W)<input type="number" id="dB" min="0" value="${D.budget||''}" placeholder="Ej.: 65"></label>`:''}`:
        `<label class="ck"><input type="checkbox" id="dNeed"${D.need?' checked':''}> Necesita PoE (se alimenta por el cable)</label>${D.need?`<label class="f">Consumo PoE (W)<input type="number" id="dW" min="0" value="${D.poew||''}" placeholder="Ej.: 12"></label>`:''}`}
      ${D.ports>1||D.u>0?`<div class="row"><label class="f" style="flex:1">Alto en el rack (U)<input type="number" id="dU" min="0" max="12" value="${D.u}"></label><label class="f" style="flex:1">Posición (U superior)<input type="number" id="dPos" min="0" max="52" value="${D.pos||''}" placeholder="Automática"></label></div>`:''}
      <label class="f">Fila en el diagrama<select id="dRow"><option value="">${esc(rowLabel(rkRows(S).find(r=>r.it.includes(D))||{it:[D]},rkRows(S).findIndex(r=>r.it.includes(D))))} (actual)</option>${rWhereOpts(D).replace(/<option value="in:[^"]*">En la /g,m=>m.replace('En la ','Pasar a la '))}</select></label>
      <label class="f">Notas<textarea id="dNo" placeholder="Modelo, serie, observaciones">${esc(D.notes)}</textarea></label>
      ${D.ports>1?`${rlab('Puertos (toca uno para editarlo)')}<div style="display:flex;flex-direction:column;gap:2px;max-height:240px;overflow:auto">${portList}</div>${bulk}`:''}
      <button class="btn danger" type="button" id="rDel">Eliminar equipo</button>`;
    rPanel.innerHTML=o;rBind('dN',el=>{D.name=el.value.slice(0,60)||'Equipo';});rBind('dS',el=>{D.sub=el.value.slice(0,60);});rBind('dLoc',el=>{D.loc=el.value.slice(0,80);});rBind('dIp',el=>{D.ip=el.value.slice(0,60);});rBind('dNo',el=>{D.notes=el.value.slice(0,400);});
    rBind('dP',el=>{const n=Math.max(1,Math.min(96,Math.round(num(el.value,D.ports))));D.ports=n;S.links=S.links.filter(l=>!((l.a.d===D.id&&l.a.p>n)||(l.b.d===D.id&&l.b.p>n)));if(Array.isArray(D.poe))D.poe=D.poe.filter(p=>p<=n);});
    const cp=rPanel.querySelector('#dPoe');if(cp)cp.onchange=e=>{D.poe=e.target.checked?'all':[];commit();};
    const r1=rPanel.querySelector('#dRow1');if(r1)r1.onchange=e=>{D.row1=e.target.checked;if(S.meta.auto!=='0')rkArrange(S);else rkTidy(S);commit();rFit();};
    rBind('dPoeL',el=>{D.poe=parseList(el.value,D.ports);});rBind('dB',el=>{D.budget=Math.max(0,num(el.value,0));});rBind('dW',el=>{D.poew=Math.max(0,num(el.value,0));});
    const cn=rPanel.querySelector('#dNeed');if(cn)cn.onchange=e=>{D.need=e.target.checked;commit();};
    const dr=rPanel.querySelector('#dRow');if(dr)dr.onchange=e=>{if(!e.target.value)return;rkDetach(S,D);const extra=rApplyWhere(D,e.target.value);rMsg={t:`${D.name} cambió de fila. ${extra}`,k:'ok',key:D.id};commit();rFit();};
    rBind('dU',el=>{D.u=Math.max(0,Math.min(12,Math.round(num(el.value,D.u))));});rBind('dPos',el=>{D.pos=Math.max(0,Math.round(num(el.value,0)));});
    rPanel.querySelectorAll('[data-pp]').forEach(bt=>bt.onclick=()=>{commit();rsel={t:'p',id:D.id,p:+bt.dataset.pp};rRenderAll();});
    const q=id=>rPanel.querySelector('#'+id),clampP=v=>Math.max(1,Math.min(D.ports,Math.round(num(v,1))));
    if(q('bLgo'))q('bLgo').onclick=()=>{const f=clampP(q('bLf').value),lines=q('bLt').value.split(/\r?\n/).map(x=>x.trim());while(lines.length&&!lines[lines.length-1])lines.pop();let n=0;
      lines.forEach((t,i)=>{const p=f+i;if(p<=D.ports){setPI(D,p,{n:t.slice(0,40)});n++;}});rMsg={t:`Etiquetas puestas en ${n} puerto${n===1?'':'s'} (del ${f} al ${f+n-1}).`,k:'ok',key:D.id};rPanelFor=null;commit();};
    if(q('bRgo'))q('bRgo').onclick=()=>{let a=clampP(q('bRa').value),b=clampP(q('bRb').value);if(a>b)[a,b]=[b,a];const sv=q('bRs').value,st=q('bRst').value;if(sv==='-'&&st==='-')return;
      for(let p=a;p<=b;p++){const patch={};if(sv!=='-')patch.s=sv;if(st!=='-')patch.st=st;setPI(D,p,patch);}rMsg={t:`Listo: puertos del ${a} al ${b} actualizados.`,k:'ok',key:D.id};rPanelFor=null;commit();};
    if(q('mgGo'))q('mgGo').onclick=()=>{let a=clampP(q('mgA').value),b=clampP(q('mgB').value);if(a>b)[a,b]=[b,a];const T=rkDev(S,q('mgT').value),c=Math.max(1,Math.round(num(q('mgC').value,1)));if(!T)return;
      const r=rkMirror(S,D,a,b,T,c);rkAuto();if(S.meta.auto==='0')rkLanes(S);rMsg={t:`Conecté ${r.ok} cable${r.ok===1?'':'s'} en espejo con ${T.name}.`+(r.skip.length?` Me salté ${r.skip.length}: ${r.skip.slice(0,6).join('; ')}${r.skip.length>6?'…':''}.`:''),k:r.ok?'ok':'warn',key:D.id};rPanelFor=null;commit();};}
  const del=rPanel.querySelector('#rDel');if(del)del.onclick=rDelSel;
  rPanel.querySelector('#rpClose').onclick=()=>{commit();rsel=null;rRenderAll();};
}
const isPoeDev=d=>d.poe==='all'||(Array.isArray(d.poe)&&d.poe.length>0);
function parseList(s,max){const out=new Set();String(s).split(/[,;\s]+/).forEach(t=>{const m=t.match(/^(\d+)(?:-(\d+))?$/);if(!m)return;const a=+m[1],b=m[2]?+m[2]:a;for(let i=Math.min(a,b);i<=Math.max(a,b)&&i<=max;i++)if(i>=1)out.add(i);});return [...out].sort((a,b)=>a-b);}
function shortOf(d){const w=d.name.replace(/[^A-Za-z0-9ÁÉÍÓÚÑáéíóúñ ]/g,'').split(/\s+/).filter(Boolean);return (w.length>1?w.map(x=>x[0]).join(''):(w[0]||'EQ').slice(0,3)).toUpperCase().slice(0,4);}
function defLabel(l){const A=rkDev(S,l.a.d),B=rkDev(S,l.b.d);if(!A||!B)return '';return `${shortOf(A)}${A.ports>1?l.a.p:''}-${shortOf(B)}${B.ports>1?l.b.p:''}`;}
function rRenderSide(){
  const M=S.meta;$('#rTitle').textContent=M.title;$('#rSub').textContent=M.sub;$('#rCode').innerHTML=`${esc(M.code)?`PLANO <b>${esc(M.code)}</b> · `:''}REV. <b>${esc(M.rev)}</b>`;
  $('#edName').textContent=M.proj||M.title;const t=rkStats(S);
  $('#edSt').innerHTML=`<span>${t.devs} equipos en rack</span><span>${t.points} puntos</span><span>${t.used} de ${t.tot} puertos en uso</span><span>${t.links} patch cords</span>${t.alerts?`<span style="background:#fee2e2;border-color:#f87171;color:#991b1b">${t.alerts} alerta${t.alerts>1?'s':''}</span>`:''}`;
  const used=new Set(S.links.map(l=>l.t));
  $('#rConv').innerHTML=`<div><div class="sub">ENLACES</div>${Object.entries(LT).filter(([k])=>used.has(k)).map(([,v])=>`<div class="it"><span class="lsw" style="height:4px;background:${v.c}"></span>${v.n}</div>`).join('')||'<div class="it">—</div>'}</div>
    <div><div class="sub">PUERTOS</div><div class="it"><span class="chip" style="background:#1D9E7533;color:#085041;border:1px solid #1D9E75">3</span>Puerto en uso</div><div class="it"><span class="chip" style="background:#fff;color:#64748b;border:1px dashed #94a3b8">4</span>Puerto libre</div><div class="it"><span style="width:8px;height:8px;border-radius:50%;background:#BA7517;display:inline-block;margin:0 8px"></span>Puerto con PoE</div></div>`;
  {const secs=(S.sectors||[]).filter(x=>S.devs.some(d=>d.pl&&Object.values(d.pl).some(e=>e.s===x.id))),anyBad=S.devs.some(d=>d.pl&&Object.values(d.pl).some(e=>PBAD.has(e.st)));
    if(secs.length||anyBad)$('#rConv').innerHTML+=`<div style="grid-column:1/-1"><div class="sub">SECTORES Y ESTADO DE PUERTOS</div><div style="display:flex;flex-wrap:wrap;gap:8px 16px;margin-top:8px">${secs.map(x=>`<div class="it"><span class="chip" style="background:${x.c2?`linear-gradient(90deg,${x.c1} 50%,${x.c2} 50%)`:x.c1};border:1px solid #94a3b8"></span>${esc(x.name)}</div>`).join('')}${anyBad?'<div class="it"><span class="chip" style="background:#fff;border:2.5px solid #dc2626"></span>Puerto con falla</div>':''}</div></div>`;}
  {const bad=[];S.devs.forEach(d=>{if(d.pl)Object.keys(d.pl).map(Number).sort((a,b)=>a-b).forEach(p=>{const e=d.pl[p];if(PBAD.has(e.st))bad.push({d,p,e});});});
    $('#rRep').innerHTML=bad.length?`<div style="font-size:13px;color:#475569;margin-bottom:8px">${bad.length} puerto${bad.length===1?'':'s'} con falla:</div><div style="display:flex;flex-direction:column;gap:4px">${bad.map(x=>`<button type="button" data-rp="${x.d.id}:${x.p}" style="all:unset;cursor:pointer;display:flex;gap:8px;align-items:center;font-size:13px;min-height:28px;color:#0f172a"><span class="chip" style="background:#fee2e2;color:#991b1b;border:2px solid #dc2626;width:30px">${x.p}</span><b>${esc(x.d.name)}</b>${x.e.n?' · '+esc(x.e.n):''}<span style="color:#b91c1c;font-weight:600"> · ${PST[x.e.st]}</span></button>`).join('')}</div>`:'<div class="pmsg ok">Sin puertos con falla registrados.</div>';}
  {const cand=S.devs.filter(d=>d.ports>1).sort((a,b)=>(a.k==='patch'?0:1)-(b.k==='patch'?0:1));const sel=$('#rPTdev');
    if(!cand.some(d=>d.id===rPTsel))rPTsel=(cand.find(d=>d.k==='patch'&&d.pl&&Object.keys(d.pl).length)||cand.find(d=>d.k==='patch')||cand[0]||{}).id||null;
    sel.innerHTML=cand.map(d=>`<option value="${esc(d.id)}"${d.id===rPTsel?' selected':''}>${esc(d.name)}</option>`).join('');sel.hidden=!cand.length;
    const D=rkDev(S,rPTsel);let rows='';
    if(D){let last=null;for(let p=1;p<=D.ports;p++){const e=pInfo(D,p)||{},se=secOf(S,e.s),ls=linksAt(S,D,p),bad=PBAD.has(e.st);
      if(se&&se.id!==last){rows+=`<tr><td colspan="4" style="font-weight:700;font-size:11px;letter-spacing:.06em;padding-top:10px;color:#0f172a"><span class="chip" style="width:14px;height:10px;margin-right:6px;vertical-align:-1px;background:${se.c2?`linear-gradient(90deg,${se.c1} 50%,${se.c2} 50%)`:se.c1}"></span>${esc(se.name.toUpperCase())}</td></tr>`;}last=se?se.id:null;
      rows+=`<tr data-rp="${D.id}:${p}" style="cursor:pointer${bad?';background:#fee2e2':''}"><td><b>${p}</b></td><td>${esc(e.n||'—')}</td><td>${ls.length?ls.map(l=>{const far=l.a.d===D.id&&l.a.p===p?l.b:l.a;return esc(devName(rkDev(S,far.d),far.p));}).join(', '):'<span style="color:#64748b">Libre</span>'}</td><td${bad?' style="color:#991b1b;font-weight:700"':''}>${e.st?PST[e.st]:''}</td></tr>`;}}
    $('#rPT').innerHTML=D?`<thead><tr><th>#</th><th>ETIQUETA</th><th>CONECTADO A</th><th>ESTADO</th></tr></thead><tbody>${rows}</tbody>`:'<tbody><tr><td>Agrega un patch panel o un switch para ver sus puertos.</td></tr></tbody>';}
  const al=rkAlerts(S);$('#rAlerts').innerHTML=al.length?al.map(a=>`<div class="pmsg ${a.k==='warn'?'warn':'del'}" style="margin-bottom:6px"><button type="button" data-ad="${a.id}" style="all:unset;cursor:pointer">${esc(a.t)}</button></div>`).join(''):'<div class="pmsg ok">Sin alertas: los equipos que necesitan PoE lo reciben.</div>';
  const rows=S.links.map(l=>{const A=rkDev(S,l.a.d),B=rkDev(S,l.b.d);let [x,px,y,py]=[A,l.a.p,B,l.b.p];if((x.ports<=1&&y.ports>1)||(x.k==='patch'&&y.ports>1&&y.k!=='patch'&&y.y<x.y))[x,px,y,py]=[y,py,x,px];return {l,o:devName(x,px),d:devName(y,py),key:S.devs.indexOf(x)*1000+px};}).sort((a,b)=>a.key-b.key);
  $('#rTab').innerHTML=`<thead><tr><th>ETIQUETA</th><th>ORIGEN</th><th>DESTINO</th><th>TIPO</th><th>VLAN</th></tr></thead><tbody>${rows.length?rows.map(r=>`<tr data-tl="${r.l.id}" style="cursor:pointer"><td><b>${esc(r.l.label||defLabel(r.l))}</b></td><td>${esc(r.o)}</td><td>${esc(r.d)}</td><td><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${LT[r.l.t].c};margin-right:6px"></span>${LT[r.l.t].n}</td><td>${esc(r.l.vlan||'—')}</td></tr>`).join(''):'<tr><td colspan="5">Aún no hay patch cords. Usa "Conectar puertos".</td></tr>'}</tbody>`;
  $('#rRot').innerHTML=`<div class="s2 bt"><div class="k">INSTITUCIÓN</div><div class="v">${esc(M.inst)}</div></div><div class="bt"><div class="k">PLANO</div><div class="v">${esc(M.code)} · Rev. ${esc(M.rev)}</div></div>
    <div class="s2">${M.elab?`<div class="k">ELABORÓ</div><div class="v">${esc(M.elab)}</div>`:''}</div><div><div class="k">FECHA · RACK</div><div class="v">${esc(M.fecha||'—')} · ${esc(M.rackU)}U</div></div>`;
}
let rPTsel=null;
$('#rPTdev').onchange=e=>{rPTsel=e.target.value;rRenderSide();};
['#rRep','#rPT'].forEach(q=>$(q).addEventListener('click',e=>{const b=e.target.closest('[data-rp]');if(!b)return;const [d,p]=b.dataset.rp.split(':');rsel={t:'p',id:d,p:+p};rRender();rRenderPanel();rcv.scrollIntoView({block:'nearest',behavior:'smooth'});}));
$('#rTab').addEventListener('click',e=>{const tr=e.target.closest('[data-tl]');if(!tr)return;rsel={t:'l',id:tr.dataset.tl};rRender();rRenderPanel();});
$('#rAlerts').addEventListener('click',e=>{const b=e.target.closest('[data-ad]');if(!b)return;rsel={t:'d',id:b.dataset.ad};rRender();rRenderPanel();});
function rRenderAll(){if(S.kind!=='rack')return;$('#rAuto').checked=S.meta.auto!=='0';rWhereFill();rRender();rRenderSide();const want=rsel?(rsel.t+':'+(rsel.id||'')+':'+(rsel.p||'')):null;if(rPanelFor!==want||!rPanel.contains(document.activeElement))rRenderPanel();if(!$('#vRackU').hidden)rRenderU();}

/* vista frontal en U */
function rackLayout(st){const U=Math.max(4,Math.min(52,Math.round(num(st.meta.rackU,24)))),occ=new Array(U+1).fill(null),out=[];
  const inRack=st.devs.filter(d=>d.u>0);
  for(const d of inRack.filter(d=>d.pos>0)){const top=Math.min(d.pos,U);let ok=true;for(let i=top;i<top+d.u;i++)if(i>U||occ[i])ok=false;if(ok){for(let i=top;i<top+d.u;i++)occ[i]=d.id;out.push({d,top,auto:false});}else out.push({d,top:0,auto:true,over:true});}
  for(const d of inRack.filter(d=>!d.pos||out.some(o=>o.d===d&&o.over))){const o0=out.findIndex(o=>o.d===d);if(o0>=0)out.splice(o0,1);let top=0;
    for(let t=1;t+d.u-1<=U;t++){let ok=true;for(let i=t;i<t+d.u;i++)if(occ[i])ok=false;if(ok){top=t;break;}}
    if(top){for(let i=top;i<top+d.u;i++)occ[i]=d.id;out.push({d,top,auto:true});}else out.push({d,top:0,auto:true,out:true});}
  return {U,items:out,free:occ.slice(1).filter(x=>!x).length};}
function rRenderU(){if(S.kind!=='rack')return;const L=rackLayout(S),uh=24,W=520,y0=20,x0=70,iw=380;
  let o=`<rect x="${x0-24}" y="${y0-12}" width="${iw+48}" height="${L.U*uh+24}" rx="10" fill="#334155"/><rect x="${x0}" y="${y0}" width="${iw}" height="${L.U*uh}" fill="#1e293b"/>`;
  for(let u=1;u<=L.U;u++){const y=y0+(u-1)*uh;o+=`<text x="${x0-30}" y="${y+16}" text-anchor="end" font-size="11" fill="#64748b">${u}</text><line x1="${x0}" y1="${y}" x2="${x0+iw}" y2="${y}" stroke="#334155"/>`;
    o+=`<circle cx="${x0-12}" cy="${y+12}" r="2.5" fill="#94a3b8"/><circle cx="${x0+iw+12}" cy="${y+12}" r="2.5" fill="#94a3b8"/>`;}
  for(const it of L.items){if(!it.top)continue;const d=it.d,[f,s,t]=kcol(d),y=y0+(it.top-1)*uh+2,h=d.u*uh-4,sd=rsel&&rsel.id===d.id;
    o+=`<g data-ud="${d.id}" style="cursor:pointer"><rect x="${x0+4}" y="${y}" width="${iw-8}" height="${h}" rx="4" fill="${f}" stroke="${sd?'#2563eb':s}" stroke-width="${sd?2.5:1}"/>`+
      '';
    let mw=0;if(d.ports>1){const n=Math.min(d.ports,24),pw=Math.max(3,Math.min(9,160/n-2));mw=n*(pw+2);const sx=x0+iw-46-mw;for(let p=1;p<=n;p++){const ls=linksAt(S,d,p);o+=`<rect x="${sx+(p-1)*(pw+2)}" y="${y+Math.min(h/2,12)-4}" width="${pw}" height="8" rx="1.5" fill="${ls.length?LT[ls[0].t].c:'#cbd5e1'}"/>`;}}
    {const maxc=Math.max(6,Math.floor((iw-70-mw)/7.2)),nm=d.name.length>maxc?d.name.slice(0,maxc-1)+'…':d.name;o+=`<text x="${x0+14}" y="${y+Math.min(h/2+4,16)}" font-size="12" font-weight="700" fill="${t}">${esc(nm)}</text>`;}
    o+=`<text x="${x0+iw-12}" y="${y+Math.min(h/2+4,16)}" text-anchor="end" font-size="11" fill="${s}">${d.u}U</text></g>`;}
  $('#rUsvg').setAttribute('viewBox',`0 0 ${W} ${L.U*uh+y0+30}`);$('#rUsvg').innerHTML=o;
  const outs=L.items.filter(i=>!i.top);
  $('#rUinfo').innerHTML=`<div class="pst" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div style="--c:#0F6E56"><b>${L.U}U</b><span>Tamaño del rack</span></div><div style="--c:#BA7517"><b>${L.U-L.free}U</b><span>Ocupadas</span></div><div style="--c:#64748b"><b>${L.free}U</b><span>Libres</span></div></div>
    ${outs.length?`<div class="pmsg warn">No caben en el rack: ${outs.map(i=>esc(i.d.name)).join(', ')}. Aumenta el tamaño en "Datos del proyecto".</div>`:''}
    <p class="hint">Haz clic en un equipo para editar su alto y posición. Los equipos sin posición se acomodan solos de arriba hacia abajo.</p>
    <div class="tl">${L.items.filter(i=>i.top).sort((a,b)=>a.top-b.top).map(i=>`<div><span class="chip" style="background:${kcol(i.d)[1]};width:44px">U${i.top}</span>${esc(i.d.name)} <small style="color:var(--mut)">${i.d.u}U${i.auto?' · automática':''}</small></div>`).join('')}</div>`;
}
$('#rUsvg').addEventListener('click',e=>{const g=e.target.closest('[data-ud]');if(!g)return;rsel={t:'d',id:g.dataset.ud};rRenderU();rRenderPanelU();});
function rRenderPanelU(){/* reutiliza el panel del diagrama dentro de la vista U */const host=$('#rUpanel');host.innerHTML='';host.appendChild(rPanel);rRenderPanel();}

/* hoja para PDF / PNG */
function rackSheetSVG(){
  const st=S,M=st.meta,W=1680,F='Inter, Segoe UI, Arial, sans-serif',rx=1000,rw=616;let y=120,R='';
  const rows=st.links.map(l=>{const A=rkDev(st,l.a.d),B=rkDev(st,l.b.d);let [x,px,yy,py]=[A,l.a.p,B,l.b.p];if((x.ports<=1&&yy.ports>1))[x,px,yy,py]=[yy,py,x,px];return {l,o:devName(x,px),d:devName(yy,py),key:st.devs.indexOf(x)*1000+px};}).sort((a,b)=>a.key-b.key);
  const al=rkAlerts(st).filter(a=>a.k==='warn');
  const used=Object.entries(LT).filter(([k])=>st.links.some(l=>l.t===k));
  const hConv=66+used.length*26;
  R+=`<rect x="${rx}" y="${y}" width="${rw}" height="${hConv}" rx="14" fill="#fff" stroke="#cbd5e1"/><text x="${rx+24}" y="${y+32}" font-size="12" font-weight="700" letter-spacing="1" fill="#475569">CONVENCIONES</text>`;
  used.forEach(([,v],i)=>{const yy=y+60+i*26;R+=`<rect x="${rx+24}" y="${yy-6}" width="32" height="4" fill="${v.c}"/><text x="${rx+66}" y="${yy}" font-size="13" fill="#0f172a">${v.n}</text>`;});
  R+=`<circle cx="${rx+330}" cy="${y+56}" r="4" fill="#BA7517"/><text x="${rx+344}" y="${y+60}" font-size="13" fill="#0f172a">Puerto con PoE</text>`;
  y+=hConv+20;
  if(al.length){const h=40+al.length*22;R+=`<rect x="${rx}" y="${y}" width="${rw}" height="${h}" rx="14" fill="#fef2f2" stroke="#fca5a5"/><text x="${rx+24}" y="${y+28}" font-size="12" font-weight="700" letter-spacing="1" fill="#991b1b">ALERTAS</text>`;
    al.forEach((a,i)=>{R+=`<text x="${rx+24}" y="${y+50+i*22}" font-size="12.5" fill="#991b1b">${esc(a.t.length>92?a.t.slice(0,90)+'…':a.t)}</text>`;});y+=h+20;}
  const hT=20+26+28+rows.length*26+12,cols=[rx+24,rx+124,rx+300,rx+480,rx+560];
  R+=`<rect x="${rx}" y="${y}" width="${rw}" height="${hT}" rx="14" fill="#fff" stroke="#cbd5e1"/><text x="${rx+24}" y="${y+32}" font-size="12" font-weight="700" letter-spacing="1" fill="#475569">TABLA DE PUERTOS</text>`;
  const hy=y+62;['ETIQUETA','ORIGEN','DESTINO','TIPO','VLAN'].forEach((h,i)=>{R+=`<text x="${cols[i]}" y="${hy}" font-size="11" font-weight="600" fill="#64748b">${h}</text>`;});
  rows.forEach((r,i)=>{const yy=hy+26*(i+1);const cut=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
    R+=`<line x1="${rx+14}" y1="${yy-17}" x2="${rx+rw-14}" y2="${yy-17}" stroke="#e2e8f0"/><text x="${cols[0]}" y="${yy}" font-size="12" font-weight="700" fill="#0f172a">${esc(cut(r.l.label||defLabel(r.l),12))}</text><text x="${cols[1]}" y="${yy}" font-size="12" fill="#0f172a">${esc(cut(r.o,24))}</text><text x="${cols[2]}" y="${yy}" font-size="12" fill="#0f172a">${esc(cut(r.d,25))}</text><text x="${cols[3]}" y="${yy}" font-size="12" fill="${LT[r.l.t].c}" font-weight="700">${{poe:'PoE',dat:'Datos',fo:'Fibra',otr:'Otros'}[r.l.t]}</text><text x="${cols[4]}" y="${yy}" font-size="12" fill="#0f172a">${esc(r.l.vlan||'—')}</text>`;});
  y+=hT+20;const rh=56,c3=rx+rw*2/3;
  R+=`<rect x="${rx}" y="${y}" width="${rw}" height="${rh*2}" rx="6" fill="#fff" stroke="#0f172a" stroke-width="1.5"/><line x1="${rx}" y1="${y+rh}" x2="${rx+rw}" y2="${y+rh}" stroke="#94a3b8"/><line x1="${c3}" y1="${y}" x2="${c3}" y2="${y+rh*2}" stroke="#94a3b8"/>`;
  const cell=(x,yy,k,v)=>`<text x="${x+14}" y="${yy+22}" font-size="10" font-weight="600" fill="#64748b">${k}</text><text x="${x+14}" y="${yy+40}" font-size="13" font-weight="600" fill="#0f172a">${esc(v)}</text>`;
  R+=cell(rx,y,'INSTITUCIÓN',M.inst)+cell(c3,y,'PLANO',M.code+' · Rev. '+M.rev)+(M.elab?cell(rx,y+rh,'ELABORÓ',M.elab):'')+cell(c3,y+rh,'FECHA · RACK',(M.fecha||'—')+' · '+M.rackU+'U');y+=rh*2;
  const H=Math.max(1060,y+30),pw=940,ph=H-150,bb=rkBBox(st),pm=24,s=Math.min((pw-pm*2)/bb.w,(ph-pm*2)/bb.h,1.3),ox=40+(pw-bb.w*s)/2-bb.x*s,oy=120+(ph-bb.h*s)/2-bb.y*s;
  return {w:W,h:H,s:`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${F}"><rect width="${W}" height="${H}" fill="#f1f5f9"/>
    <text x="64" y="70" font-size="30" font-weight="700" fill="#0f172a">${esc(M.title)}</text><text x="64" y="102" font-size="15" fill="#475569">${esc(M.sub)}</text>
    <text x="1616" y="64" text-anchor="end" font-size="13" fill="#475569">PLANO <tspan font-weight="700" fill="#0f172a">${esc(M.code)}</tspan> · REV. <tspan font-weight="700" fill="#0f172a">${esc(M.rev)}</tspan></text>
    <rect x="40" y="120" width="${pw}" height="${ph}" rx="14" fill="#fff" stroke="#cbd5e1"/><g transform="translate(${ox} ${oy}) scale(${s})">${rkBody(st,true,null,null)}</g>${R}</svg>`};
}
/* hojas extra del PDF/PNG: reparaciones pendientes y tabla de puertos de cada equipo, en dos columnas que siguen en la hoja siguiente */
function rackPortPages(st){
  const W=1680,H=1060,TOP=140,BOT=H-36,CW=776,XS=[40,40+CW+48],RH=22,CX=[14,80,226,390,640],M=st.meta,F='Inter, Segoe UI, Arial, sans-serif';
  const cut=(s,n)=>{s=String(s==null?'':s);return s.length>n?s.slice(0,n-1)+'…':s;};
  const blocks=[],bad=[];
  st.devs.forEach(d=>{if(d.pl)Object.keys(d.pl).map(Number).sort((a,b)=>a-b).forEach(p=>{const e=d.pl[p];if(PBAD.has(e.st))bad.push({d,p,e});});});
  if(bad.length)blocks.push({title:'REPARACIONES PENDIENTES',sub:`${bad.length} puerto${bad.length===1?'':'s'} con falla`,red:true,head:['PUERTO','ETIQUETA','SECTOR','EQUIPO','ESTADO'],
    rows:bad.map(x=>({c:[x.p,x.e.n||'—',secOf(st,x.e.s),x.d.name,PST[x.e.st]],bad:true}))});
  st.devs.filter(d=>d.ports>1).sort((a,b)=>(a.k==='patch'?0:1)-(b.k==='patch'?0:1)).forEach(D=>{const rows=[];
    for(let p=1;p<=D.ports;p++){const e=pInfo(D,p)||{},ls=linksAt(st,D,p);
      rows.push({c:[p,e.n||'—',secOf(st,e.s),ls.length?ls.map(l=>{const far=l.a.d===D.id&&l.a.p===p?l.b:l.a;return devName(rkDev(st,far.d),far.p);}).join(', '):'Libre',e.st?PST[e.st]:''],bad:PBAD.has(e.st),free:!ls.length});}
    blocks.push({title:D.name.toUpperCase(),sub:`${D.ports} puertos`,head:['#','ETIQUETA','SECTOR','CONECTADO A','ESTADO'],rows});});
  if(!blocks.length)return [];
  const pages=[];let pg='',col=0,y=TOP,seg=null;
  const close=()=>{if(!seg)return;pg+=`<rect x="${seg.x}" y="${seg.y0}" width="${CW}" height="${y-seg.y0+10}" rx="12" fill="${seg.red?'#fef2f2':'#fff'}" stroke="${seg.red?'#fca5a5':'#cbd5e1'}"/>`+seg.s;seg=null;};
  const next=()=>{close();col++;if(col>1){pages.push(pg);pg='';col=0;}y=TOP;};
  const start=(b,cont)=>{const x=XS[col];seg={x,y0:y,s:'',red:b.red};y+=30;
    seg.s+=`<text x="${x+CX[0]}" y="${y}" font-size="13" font-weight="700" letter-spacing="1" fill="${b.red?'#991b1b':'#0f172a'}">${esc(cut(b.title,46))}${cont?' (continuación)':''}</text><text x="${x+CW-14}" y="${y}" text-anchor="end" font-size="12" fill="#64748b">${esc(b.sub)}</text>`;
    y+=26;b.head.forEach((h,i)=>{seg.s+=`<text x="${x+CX[i]}" y="${y}" font-size="11" font-weight="600" fill="#64748b">${h}</text>`;});y+=4;};
  for(const b of blocks){if(y+60+RH>BOT)next();start(b,false);
    for(const r of b.rows){if(y+RH>BOT){next();start(b,true);}
      const x=XS[col],[p,lab,se,con,est]=r.c;y+=RH;let s='';
      if(r.bad&&!b.red)s+=`<rect x="${x+6}" y="${y-16}" width="${CW-12}" height="${RH}" fill="#fee2e2"/>`;
      s+=`<line x1="${x+10}" y1="${y-16}" x2="${x+CW-10}" y2="${y-16}" stroke="${b.red?'#fecaca':'#e2e8f0'}"/><text x="${x+CX[0]}" y="${y}" font-size="12" font-weight="700" fill="#0f172a">${p}</text><text x="${x+CX[1]}" y="${y}" font-size="12" fill="#0f172a">${esc(cut(lab,20))}</text>`;
      if(se){const cx=x+CX[2];s+=se.c2?`<rect x="${cx}" y="${y-10}" width="8" height="11" fill="${se.c1}"/><rect x="${cx+8}" y="${y-10}" width="8" height="11" fill="${se.c2}"/>`:`<rect x="${cx}" y="${y-10}" width="16" height="11" fill="${se.c1}"/>`;
        s+=`<rect x="${cx}" y="${y-10}" width="16" height="11" fill="none" stroke="#94a3b8"/><text x="${cx+22}" y="${y}" font-size="12" fill="#0f172a">${esc(cut(se.name,18))}</text>`;}
      s+=`<text x="${x+CX[3]}" y="${y}" font-size="12" fill="${r.free?'#94a3b8':'#0f172a'}">${esc(cut(con,34))}</text><text x="${x+CX[4]}" y="${y}" font-size="12"${r.bad?' font-weight="700" fill="#b91c1c"':' fill="#0f172a"'}>${esc(est)}</text>`;
      seg.s+=s;}
    close();y+=28;}
  if(pg)pages.push(pg);
  const N=pages.length+1;
  return pages.map((p,i)=>({w:W,h:H,s:`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${F}"><rect width="${W}" height="${H}" fill="#f1f5f9"/>
    <text x="64" y="70" font-size="30" font-weight="700" fill="#0f172a">${esc(M.title)}</text><text x="64" y="102" font-size="15" fill="#475569">${bad.length?'Reparaciones pendientes y puertos por equipo':'Puertos por equipo'} · Hoja ${i+2} de ${N}</text>
    <text x="1616" y="64" text-anchor="end" font-size="13" fill="#475569">PLANO <tspan font-weight="700" fill="#0f172a">${esc(M.code)}</tspan> · REV. <tspan font-weight="700" fill="#0f172a">${esc(M.rev)}</tspan></text>${p}</svg>`}));
}

