/* ---------- arranque y capacidades ---------- */
setTool('sel');renderAll();
const C=window.claude;
/* dictado: el de Claude o, fuera de Claude, el reconocimiento de voz del navegador (Chrome o Edge) */
function bindDict(d){cmdDict=d;$('#cmdMic').hidden=false;
  d.onPartial(({text})=>{$('#cmdTxt').value=cmdBase+text;});
  d.onFinal(({text})=>{cmdBase=(cmdBase+text).replace(/\s*$/,' ');$('#cmdTxt').value=cmdBase;});
  d.onState(({state})=>{cmdListening=state==='listening';const b=$('#cmdMic');b.classList.toggle('rec',cmdListening);b.lastChild.textContent=cmdListening?' Detener':' Dictar';$('#cmdSt').textContent=cmdListening?'Escuchando… habla con calma: equipos y de qué puerto a qué puerto.':'';});}
function webDict(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;
  let rec=null;const h={p:()=>{},f:()=>{},s:()=>{}};
  return {onPartial:f=>{h.p=f;},onFinal:f=>{h.f=f;},onState:f=>{h.s=f;},
    start:()=>new Promise((res,rej)=>{rec=new SR();rec.lang='es-CO';rec.continuous=true;rec.interimResults=true;
      rec.onstart=()=>{h.s({state:'listening'});res();};
      rec.onresult=e=>{let fin='',par='';for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)fin+=t;else par+=t;}
        if(fin)h.f({text:fin.trim()});else h.p({text:par});};
      rec.onerror=e=>{rej({code:e.error==='not-allowed'||e.error==='service-not-allowed'?'not_granted':e.error});};
      rec.onend=()=>{h.s({state:'idle'});};
      try{rec.start();}catch(e){rej(e);}}),
    stop:()=>{try{if(rec)rec.stop();}catch(e){}return Promise.resolve();}};}
/* descargas: las de Claude o, fuera de Claude, la descarga normal del navegador */
function useDl(d){dl=d;['#pdf','#png','#bak','#rpdf','#rpng','#tpdf','#tpng','#tbak','#enpdf','#enpng','#enbak'].forEach(q=>$(q).hidden=false);}
const webDl={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data],{type:/\.json$/i.test(filename)?'application/json':'application/octet-stream'});
  const u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);}};
if(!C||!C.use){localLoad();status('Proyectos guardados en este navegador');useDl(webDl);const wd=webDict();if(wd)bindDict(wd);}
route(false);
(async()=>{
  if(!C||!C.use)return;
  C.use('sample').then(sm=>{if(sm){cmdSample=sm;$('#cmdSt').textContent='';}}).catch(()=>{});
  C.use('dictation').then(d=>{if(d)bindDict(d);}).catch(()=>{});
  C.use('downloads').then(d=>{if(d)useDl(d);}).catch(()=>{});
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
