/* ---------- plano de fondo para calcar (la imagen se guarda aparte: fondos/{ref}) ---------- */
const bgImgs=new Map();let bgEdit=false,bgM='';
const bgKey=ref=>'plano-fondo-'+ref;
/* devuelve la imagen: texto data:… si está, '' si está cargando, null si no se encontró */
function bgSrc(ref){if(!ref)return null;const v=bgImgs.get(ref);if(v!==undefined)return v;bgImgs.set(ref,'');
  (async()=>{let img='';try{if(store.mode==='db'){const g=await store.db.doc('fondos/'+ref).get();img=(g.exists&&(g.data()||{}).img)||'';}else img=localStorage.getItem(bgKey(ref))||'';}catch(e){}
    bgImgs.set(ref,img||null);if(S.bg&&S.bg.ref===ref){render2D();bgPanel();}})();return '';}
async function bgStore(ref,img){if(store.mode==='db')await store.db.doc('fondos/'+ref).set({img,by:myId,updated:Date.now()});else localStorage.setItem(bgKey(ref),img);bgImgs.set(ref,img);}
async function bgGc(ref){for(const [,it] of store.items)if(it.json&&it.json.includes('"'+ref+'"'))return;try{if(store.mode==='db')await store.db.doc('fondos/'+ref).delete();else localStorage.removeItem(bgKey(ref));}catch(e){}bgImgs.delete(ref);}
function bgLayer(vb){const g=$('#bgsvg'),B=S.bg,bs=B&&B.show?bgSrc(B.ref):null;if(!bs){g.style.display='none';return;}g.style.display='';g.setAttribute('viewBox',vb);
  let im=g.firstElementChild;if(!im){im=document.createElementNS('http://www.w3.org/2000/svg','image');im.setAttribute('preserveAspectRatio','none');g.appendChild(im);}
  if(im._src!==bs){im.setAttribute('href',bs);im._src=bs;}im.setAttribute('x',B.x);im.setAttribute('y',B.y);im.setAttribute('width',B.w);im.setAttribute('height',B.w/B.ar);im.setAttribute('opacity',B.op);}
function bgUnion(bb){const B=S.bg;if(!B||!B.show||!bgSrc(B.ref))return bb;const has=S.rooms.length||S.devs.length||S.cables.length||S.labels.length,bh=B.w/B.ar;if(!has)return {x:B.x,y:B.y,w:B.w,h:bh};
  const x0=Math.min(bb.x,B.x),y0=Math.min(bb.y,B.y);return {x:x0,y:y0,w:Math.max(bb.x+bb.w,B.x+B.w)-x0,h:Math.max(bb.y+bb.h,B.y+bh)-y0};}
function loadPdfJs(){return new Promise((res,rej)=>{if(window.pdfjsLib)return res(window.pdfjsLib);const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  s.onload=()=>{const L=window.pdfjsLib;if(!L)return rej(new Error('pdf'));L.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';res(L);};s.onerror=rej;document.head.appendChild(s);});}
async function fileToCanvas(f){const MAX=2000,mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);return [c,x];};
  if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){const L=await loadPdfJs(),doc=await L.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise,pg=await doc.getPage(1),v0=pg.getViewport({scale:1}),v=pg.getViewport({scale:Math.min(4,MAX/Math.max(v0.width,v0.height))});
    const [c,x]=mk(v.width,v.height);await pg.render({canvasContext:x,viewport:v}).promise;return {c,pages:doc.numPages,pdf:true};}
  const url=URL.createObjectURL(f);try{const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url;});
    const sc=Math.min(1,MAX/Math.max(im.naturalWidth,im.naturalHeight)),[c,x]=mk(im.naturalWidth*sc,im.naturalHeight*sc);x.drawImage(im,0,0,c.width,c.height);return {c,pages:1};}finally{URL.revokeObjectURL(url);}}
/* JPEG liviano para que quepa en la base de datos */
function canvasJpeg(c){let q=.8,s=c,out=s.toDataURL('image/jpeg',q);
  while(out.length>650000&&s.width>300){if(q>.55)q-=.1;else{const t=document.createElement('canvas');t.width=Math.round(s.width*.8);t.height=Math.round(s.height*.8);t.getContext('2d').drawImage(s,0,0,t.width,t.height);s=t;}out=s.toDataURL('image/jpeg',q);}return out;}
function bgMsg(t){bgM=t;const el=$('#bgMsg');if(el)el.textContent=t;}
async function bgUpload(f){if(!f)return;if(!canWrite()){bgMsg('Solo lectura: no puedes cambiar el fondo.');return;}bgMsg('Preparando el plano…');let isPdf=false;
  try{const r=await fileToCanvas(f);isPdf=!!r.pdf;const img=canvasJpeg(r.c),ref=uid(),ar=r.c.width/r.c.height;await bgStore(ref,img);
    const has=S.rooms.length||S.devs.length||S.cables.length||S.labels.length;let w=1000,x=0,y=0;
    if(has){const bb=bbox();w=Math.max(bb.w,bb.h*ar);x=bb.x+bb.w/2-w/2;y=bb.y+bb.h/2-w/ar/2;}
    S.bg={ref,x:Math.round(x),y:Math.round(y),w:Math.round(w),ar,op:.5,show:true};sel=null;projOpen=false;setTool('sel');bgEdit=true;commit();fit();renderPanel();
    bgM=(r.pages>1?`Usé la página 1 de ${r.pages}. `:'')+'Arrastra el fondo para moverlo y las esquinas naranjas para escalarlo. Cuando quede bien, desmarca "Ajustar fondo" y dibuja encima.';bgPanel();
    $('#hint').textContent='Ajustando el fondo: arrástralo para moverlo y usa las esquinas naranjas para escalarlo. Esc para volver a dibujar.';}
  catch(e){bgMsg(e&&e.code==='quota_exceeded'?'La imagen es demasiado grande para guardarse. Prueba con una más pequeña.':isPdf||/\.pdf$/i.test(f.name)?'No pude leer el PDF. Prueba exportando esa página como imagen (JPG o PNG).':'No se pudo subir el plano. Prueba con otra imagen (JPG o PNG).');}}
function bgSetEdit(on){bgEdit=!!on&&!!S.bg;if(bgEdit){S.bg.show=true;sel=null;projOpen=false;setTool('sel');renderPanel();$('#hint').textContent='Ajustando el fondo: arrástralo para moverlo y usa las esquinas naranjas para escalarlo. Esc para volver a dibujar.';}
  else $('#hint').textContent=hints[tool];commit();render2D();bgPanel();}
function bgZoom(k){const B=S.bg,cx=B.x+B.w/2,cy=B.y+B.w/B.ar/2;B.w=Math.round(Math.max(40,B.w*k));B.x=Math.round(cx-B.w/2);B.y=Math.round(cy-B.w/B.ar/2);commit();}
function bgPanel(){const box=$('#bgBox');if(!box||S.kind==='rack')return;const b=S.bg,src=b?bgSrc(b.ref):null;
  let o=canWrite()?`<label class="btn pri" for="bgFile" style="justify-content:center">${b?'Cambiar plano de fondo':'Subir imagen o PDF'}</label>`:'';
  if(!b)o+=`<p class="hint" style="margin:0;color:#475569">Sube una foto, un escaneo o un PDF del plano. Queda detrás del dibujo, semitransparente, para que lo calques. No sale en el PDF ni en el PNG que descargas.</p>`;
  else{const op=Math.round(b.op*100);
    o+=(src===null?'<div class="pmsg warn">No se encontró la imagen de este fondo. Vuelve a subirla.</div>':src===''?'<p class="hint" style="margin:0;color:#475569">Cargando la imagen…</p>':'')+
    `<label class="ck"><input type="checkbox" id="bgShow"${b.show?' checked':''} style="width:20px;height:20px"> Mostrar el fondo</label>
    <div class="grp"><span>Opacidad</span><div style="display:flex;align-items:center;gap:10px"><input type="range" id="bgOp" min="5" max="100" step="5" value="${op}" aria-label="Opacidad del fondo" style="flex:1;accent-color:#ea580c"><b id="bgOpV" style="min-width:44px;font-size:13px">${op} %</b></div></div>
    <label class="ck"><input type="checkbox" id="bgEd"${bgEdit?' checked':''} style="width:20px;height:20px"> Ajustar fondo (mover y escalar)</label>
    <div class="grp"><span>Tamaño</span><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn" type="button" data-bgz="0.9" aria-label="Achicar el fondo 10 %">−10 %</button><button class="btn" type="button" data-bgz="1.1" aria-label="Agrandar el fondo 10 %">+10 %</button><button class="btn" type="button" id="bgFit" title="Ajusta el fondo al tamaño de lo que ya está dibujado">Al dibujo</button></div></div>
    <button class="btn danger" type="button" id="bgDel">Quitar fondo</button>`;}
  o+=`<p class="hint" id="bgMsg" role="status" style="margin:0;color:#475569">${esc(bgM)}</p>`;box.innerHTML=o;}
$('#bgFile').onchange=e=>{const f=e.target.files[0];e.target.value='';bgUpload(f);};
$('#bgBox').addEventListener('input',e=>{if(!S.bg||e.target.id!=='bgOp')return;S.bg.op=+e.target.value/100;$('#bgOpV').textContent=e.target.value+' %';render2D();});
$('#bgBox').addEventListener('change',e=>{if(!S.bg)return;const t=e.target;
  if(t.id==='bgOp')commit();
  if(t.id==='bgShow'){S.bg.show=t.checked;if(!t.checked)bgEdit=false;commit();fit();bgPanel();}
  if(t.id==='bgEd')bgSetEdit(t.checked);});
$('#bgBox').addEventListener('click',e=>{if(!S.bg)return;const z=e.target.closest('[data-bgz]');if(z){bgZoom(+z.dataset.bgz);return;}
  if(e.target.id==='bgFit'){if(!(S.rooms.length||S.devs.length||S.cables.length||S.labels.length)){bgMsg('Todavía no hay nada dibujado para ajustar el fondo.');return;}const bb=bbox(),B=S.bg;B.w=Math.round(Math.max(bb.w,bb.h*B.ar));B.x=Math.round(bb.x+bb.w/2-B.w/2);B.y=Math.round(bb.y+bb.h/2-B.w/B.ar/2);commit();fit();return;}
  if(e.target.id==='bgDel'){S.bg=null;bgEdit=false;$('#hint').textContent=hints[tool];commit();fit();bgM='Se quitó el plano de fondo. Puedes recuperarlo con Deshacer.';bgPanel();}});

