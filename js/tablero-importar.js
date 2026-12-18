/* ---------- tablero: leer archivos de otros programas (PDF, imagen, texto) y exportar DXF ---------- */
let csDat=null;
const csLoad=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});
/* texto de un PDF: junta las piezas de cada renglón; si el PDF es una imagen escaneada, lo pasa por OCR */
async function csPdfTexto(f,est){
  const L=await loadPdfJs(),doc=await L.getDocument({data:new Uint8Array(await f.arrayBuffer())}).promise;let out='';
  for(let n=1;n<=Math.min(doc.numPages,8);n++){const pg=await doc.getPage(n),tc=await pg.getTextContent(),rows={};
    tc.items.forEach(it=>{const y=Math.round(it.transform[5]/4);(rows[y]=rows[y]||[]).push([it.transform[4],it.str]);});
    out+=Object.keys(rows).map(Number).sort((a,b)=>b-a).map(y=>rows[y].sort((a,b)=>a[0]-b[0]).map(q=>q[1]).join(' ')).join('\n')+'\n';}
  if(out.replace(/\s/g,'').length<40){est('El PDF parece una imagen escaneada; leyendo con OCR…');
    const pg=await doc.getPage(1),v=pg.getViewport({scale:2.2}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;await pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;
    out=await csOcr(c,est);}
  return out;}
async function csOcr(src,est){if(!window.Tesseract)await csLoad('https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.1.0/tesseract.min.js');
  est('Reconociendo el texto de la imagen (la primera vez descarga el idioma, puede tardar)…');
  const r=await window.Tesseract.recognize(src,'spa');return r.data.text||'';}
async function csTextoDe(f,est){
  if(f.type==='application/pdf'||/\.pdf$/i.test(f.name))return csPdfTexto(f,est);
  if(/^image\//.test(f.type))return csOcr(f,est);
  return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).slice(0,80000));r.onerror=rej;r.readAsText(f);});}
function csRender(){
  const box=$('#csPrev');if(!csDat){box.innerHTML='';return;}
  const d=csDat,gOpts=(sel)=>`<option value="">auto</option>`+d.groups.map(g=>`<option value="${g.key}"${sel===g.key?' selected':''}>${esc(g.name.slice(0,22))}</option>`).join('');
  box.innerHTML=`<b style="font-size:14px">Vista previa: esto fue lo que entendí (corrige lo que haga falta)</b>
  <p class="hint" style="margin:0;color:#475569">${d.items.length} circuito${d.items.length===1?'':'s'}${d.groups.length?`, ${d.groups.length} diferencial${d.groups.length===1?'':'es'}`:''}${d.main?`, general de ${d.main} A`:''}. Desmarca los que no quieras. Si algo no se leyó bien, lo ajustas después en el editor.</p>
  ${d.bad.length?`<div class="tbal warn"><span>${esc(d.bad.slice(0,3).join(' '))}</span></div>`:''}
  <div style="overflow-x:auto"><table style="font-size:13px"><thead><tr><th></th><th>Circuito</th><th>Polos</th><th>A</th><th>Curva</th><th>Cable</th><th>Largo m</th><th>Watts</th><th>Diferencial</th></tr></thead><tbody>${d.items.map((x,i)=>`<tr data-i="${i}"><td><input type="checkbox" data-k="on" ${x.off?'':'checked'} aria-label="Incluir"></td><td><input data-k="nm" value="${esc(x.nm)}" style="min-width:150px"></td><td><select data-k="p">${[1,2,3].map(v=>`<option${x.p===v?' selected':''}>${v}</option>`).join('')}</select></td><td><input data-k="In" type="number" value="${x.In||''}" style="width:60px"></td><td><select data-k="cv">${['B','C','D'].map(v=>`<option${x.cv===v?' selected':''}>${v}</option>`).join('')}</select></td><td><input data-k="mm" value="${x.mm?tbLab(x.mm,$('#csNorma').value):''}" placeholder="auto" style="width:80px"></td><td><input data-k="len" type="number" value="${x.len}" style="width:60px"></td><td><input data-k="w" type="number" value="${x.w||''}" style="width:72px"></td><td><select data-k="g">${gOpts(x.g)}</select></td></tr>`).join('')}</tbody></table></div>`;
  box.querySelectorAll('[data-k]').forEach(el=>el.addEventListener('change',()=>{const x=d.items[+el.closest('tr').dataset.i],k=el.dataset.k;
    if(k==='on')x.off=!el.checked;else if(k==='nm')x.nm=el.value.slice(0,60);else if(k==='p')x.p=+el.value;else if(k==='cv')x.cv=el.value;else if(k==='g')x.g=el.value;
    else if(k==='mm')x.mm=tbCalibre(el.value,$('#csNorma').value==='iec'?'iec':'co');else x[k]=Math.max(0,parseFloat(el.value)||0);}));}
async function csLeer(){
  const est=t=>{$('#csEst').textContent=t;};
  try{const f=$('#csFile').files[0];if(f){est('Leyendo el archivo…');$('#csTxt').value=(await csTextoDe(f,est)).slice(0,60000);}
    const nor=$('#csNorma').value==='iec'?'iec':'co',r=tbLeerTexto($('#csTxt').value,nor);
    if(!r.items.length){csDat=null;csRender();est('No encontré circuitos. Revisa el texto de abajo (puedes corregirlo o escribir las líneas tú) y pulsa de nuevo.');return false;}
    csDat=r;csRender();est('');return true;}
  catch(e){est('No se pudo leer el archivo (si es PDF o imagen se necesita internet). Pega el texto a mano.');return false;}}
$('#csLeer').onclick=csLeer;
$('#csFile').onchange=()=>{csDat=null;csRender();};
$('#csTxt').addEventListener('input',()=>{csDat=null;csRender();});

/* ---------- exportar DXF (AutoCAD): gabinete, rieles, aparatos y cuadro de cargas ---------- */
function tbDxf(st){
  const R=tbCalc(st),mm=tbMM(st),e=[];let H=mm.h;
  const f=v=>(Math.round(v*100)/100).toString(),Y=y=>H-y;
  const ln=(l,x1,y1,x2,y2,c)=>e.push(`0\nLINE\n8\n${l}\n62\n${c||7}\n10\n${f(x1)}\n20\n${f(Y(y1))}\n30\n0\n11\n${f(x2)}\n21\n${f(Y(y2))}\n31\n0`);
  const rc=(l,x,y,w,h,c)=>{ln(l,x,y,x+w,y,c);ln(l,x+w,y,x+w,y+h,c);ln(l,x+w,y+h,x,y+h,c);ln(l,x,y+h,x,y,c);};
  const tx=(l,x,y,h,t,c)=>e.push(`0\nTEXT\n8\n${l}\n62\n${c||7}\n10\n${f(x)}\n20\n${f(Y(y))}\n30\n0\n40\n${f(h)}\n1\n${String(t).replace(/[^\x20-\x7E]/g,ch=>({'á':'a','é':'e','í':'i','ó':'o','ú':'u','ñ':'n','Á':'A','É':'E','Í':'I','Ó':'O','Ú':'U','Ñ':'N','°':'o','²':'2','–':'-','·':'-','Ω':'ohm','×':'x','≤':'<='}[ch]||'?')).replace(/[\r\n]/g,' ')}`);
  const M=18,DH=90,TAG={};let n=0,r=0;tbOrden(st).forEach(d=>{TAG[d.id]=d.k==='mcb'?'Q'+(++n):d.k==='rcd'?'ID'+(++r):d.k==='main'?'QG':'SPD';});
  rc('GABINETE',0,0,mm.w,mm.h,5);tx('TEXTOS',10,16,8,`${st.meta.proj||st.meta.title} - ${mm.w} x ${mm.h} mm`,2);
  st.rows.forEach((row,ri)=>{const y0=40+ri*125;rc('RIEL',20,y0+DH/2-17.5,mm.w-40,35,8);let x=25;
    row.ids.forEach(id=>{const d=tbDev(st,id);if(!d)return;const w=tbMods(d)*M,c=d.k==='main'?1:d.k==='rcd'?5:d.k==='spd'?2:3;
      rc('APARATOS',x,y0,w-1,DH,c);const lab=d.k==='mcb'?d.c+d.in:d.in+'A'+(d.k==='rcd'?'/'+d.ma+'mA':'');tx('TEXTOS',x+2,y0+28,5,lab,7);tx('TEXTOS',x+2,y0+DH+8,5,TAG[id],7);x+=w;});});
  const y0=40+st.rows.length*125+10,cp=R.cir;tx('TEXTOS',20,y0+10,6,'CUADRO DE CARGAS',2);
  cp.forEach((c,i)=>tx('TEXTOS',20,y0+24+i*9,4.5,`${c.tag}  ${c.d.name}  ${c.d.p}P ${c.d.c}${c.d.in}A  ${tbLab(c.d.mm,st.sup.norma)}  ${c.d.len}m  ${Math.round(c.P)}W  Ib=${r1(c.I)}A`,7));
  H=Math.max(H,0);
  return `0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1009\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n${e.join('\n')}\n0\nENDSEC\n0\nEOF\n`;}
