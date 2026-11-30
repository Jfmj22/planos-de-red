/* ---------- arranque y capacidades ---------- */
setTool('sel');renderAll();
const C=window.claude;
if(!C||!C.use){localLoad();status('Proyectos guardados en este navegador');}
route(false);
(async()=>{
  if(!C||!C.use)return;
  C.use('sample').then(sm=>{if(sm){cmdSample=sm;$('#cmdSt').textContent='';}}).catch(()=>{});
  C.use('dictation').then(d=>{if(!d)return;cmdDict=d;$('#cmdMic').hidden=false;
    d.onPartial(({text})=>{$('#cmdTxt').value=cmdBase+text;});
    d.onFinal(({text})=>{cmdBase=(cmdBase+text).replace(/\s*$/,' ');$('#cmdTxt').value=cmdBase;});
    d.onState(({state})=>{cmdListening=state==='listening';const b=$('#cmdMic');b.classList.toggle('rec',cmdListening);b.lastChild.textContent=cmdListening?' Detener':' Dictar';$('#cmdSt').textContent=cmdListening?'Escuchando… habla con calma: equipos y de qué puerto a qué puerto.':'';});}).catch(()=>{});
  C.use('downloads').then(d=>{if(d){dl=d;['#pdf','#png','#bak','#rpdf','#rpng'].forEach(q=>$(q).hidden=false);}}).catch(()=>{});
  C.use('desktop').then(async d=>{
    if(!d)return;
    if(d.app&&d.app.dock){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
      x.fillStyle='#0f172a';x.beginPath();x.roundRect?x.roundRect(0,0,256,256,56):x.rect(0,0,256,256);x.fill();
      x.strokeStyle='#dc2626';x.lineWidth=14;x.beginPath();x.moveTo(70,190);x.lineTo(70,128);x.lineTo(186,128);x.lineTo(186,66);x.stroke();
      x.fillStyle='#16a34a';[[70,66],[186,190]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,30,0,7);x.fill();});
      x.fillStyle='#ea580c';x.fillRect(48,168,44,44);x.fillStyle='#ffffff';x.fillRect(164,44,44,44);
      d.app.dock.setIcon(c.toDataURL('image/png')).catch(()=>{});}
    else if(d.install){try{if(await d.install.state()==='available'){const b=$('#inst');b.hidden=false;b.onclick=()=>d.install.request().catch(()=>{});}}catch(e){}}
  }).catch(()=>{});
  const [db,u]=await Promise.all([C.use('db').catch(()=>null),C.use('user').catch(()=>null)]);
  if(u){UZ=u;try{myId=await u.id();}catch(e){}try{if(await u.canEdit()===false)readOnly=true;}catch(e){}try{myName=(await u.name())||'';}catch(e){}}
  if(!db){localLoad();status('Proyectos guardados solo en este navegador');route(true);renderHome();return;}
  store.mode='db';store.db=db;
  const t=setTimeout(()=>{if(!store.ready)status('No se pudo conectar todavía con tus proyectos');},10000);
  db.collection('proyectos').onSnapshot(qs=>{if(!qs.metadata.fromCache)clearTimeout(t);const before=stP.dataset.k;onIndex(qs);if(!saving&&before!=='remote'&&before!=='saving')status(readOnly?'Solo lectura':'Sincronizado · al día','ok');},
    ()=>{clearTimeout(t);store.mode='local';localLoad();status('Sin conexión con la nube; usando lo guardado en este navegador');lastKey=null;route(false);});
  if($('#vHome').hidden===false)renderHome();
})();
