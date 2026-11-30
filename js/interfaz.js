/* ---------- barra de herramientas vertical (tipo SketchUp) ---------- */
const IC={sel:'<path d="M5 3l14 8-6 2-3 6z"/>',room:'<rect x="4" y="5" width="16" height="14" rx="1"/><path d="M4 12h7v7"/>',
  dev:'<rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 12h.01M11 12h.01M15 12h2"/>',cable:'<path d="M4 18c4 0 4-12 8-12s4 12 8 12"/>',
  link:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H13a3 3 0 0 1 3 3v6.5"/>',text:'<path d="M5 7V4h14v3M12 4v16M9 20h6"/>',
  floors:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',fit:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  proj:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',port:'<rect x="5" y="5" width="14" height="11" rx="2"/><path d="M9 9v3M12 9v3M15 9v3M9 16v4M15 16v4"/>',
  add:'<path d="M12 5v14M5 12h14"/>',mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4"/>',
  arr:'<rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="10" width="8" height="4" rx="1"/><rect x="13" y="10" width="8" height="4" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/>',
  bg:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="M21 16l-5-5-9 9"/>',
  tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
  v3:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',vtop:'<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 11h9v9M13 4v7"/>',
  vside:'<path d="M3 20h18"/><rect x="5" y="10" width="6" height="10"/><rect x="13" y="5" width="6" height="15"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'};
const svgI=k=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]||''}</svg>`;
function iconize(b,k,tip){if(!b)return;tip=tip||b.textContent.trim();b.innerHTML=svgI(k)+`<span class="sr">${esc(tip)}</span>`;b.title=tip;b.setAttribute('aria-label',tip);b.classList.add('db');b.classList.remove('btn');}
function closeFlies(){document.querySelectorAll('.fly').forEach(f=>{if(!f.hidden){f.hidden=true;if(f._btn)f._btn.setAttribute('aria-expanded','false');}});}
function placeFly(b,f,cv){const r=cv.getBoundingClientRect(),br=b.getBoundingClientRect(),mob=matchMedia('(max-width:700px)').matches;
  f.style.top=Math.max(6,Math.min(br.top-r.top,r.height-f.offsetHeight-6))+'px';
  if(mob){f.style.left='auto';f.style.right=Math.round(r.right-br.left+6)+'px';}else{f.style.right='auto';f.style.left=Math.round(br.right-r.left+8)+'px';}}
function buildDock(cv,spec){const dock=document.createElement('div');dock.className='dock';dock.setAttribute('role','toolbar');dock.setAttribute('aria-label','Herramientas');dock.setAttribute('aria-orientation','vertical');
  const ctx=document.createElement('div');ctx.className='ctxbar';
  for(const it of spec){
    if(it==='|'){const sp=document.createElement('div');sp.className='sep';dock.appendChild(sp);continue;}
    if(it.seg){const seg=$(it.seg);seg.classList.add('dseg');seg.querySelectorAll('button').forEach(b=>iconize(b,it.icons[b.dataset.t||b.dataset.v],it.tips&&it.tips[b.dataset.t||b.dataset.v]||b.textContent.trim()));dock.appendChild(seg);continue;}
    if(it.btn){const b=$(it.btn);if(b){iconize(b,it.icon,it.tip);dock.appendChild(b);}continue;}
    if(it.ctx){const g=$(it.ctx);if(g)ctx.appendChild(g);continue;}
    if(it.fly){const b=document.createElement('button');b.type='button';b.setAttribute('aria-haspopup','true');b.setAttribute('aria-expanded','false');if(it.id)b.id=it.id;iconize(b,it.icon,it.tip);
      const f=document.createElement('div');f.className='fly';f.hidden=true;f.setAttribute('role','group');f.setAttribute('aria-label',it.tip);
      const h=document.createElement('div');h.className='flyh';h.textContent=it.tip;f.appendChild(h);it.fly.forEach(q=>{const el=typeof q==='string'?$(q):q;if(el)f.appendChild(el);});
      b.onclick=e=>{e.stopPropagation();const open=f.hidden;closeFlies();if(open){f.hidden=false;b.setAttribute('aria-expanded','true');placeFly(b,f,cv);const fc=f.querySelector('select,input,button');if(fc&&matchMedia('(hover:hover)').matches)fc.focus();}};
      f._btn=b;dock.appendChild(b);cv.appendChild(f);}}
  cv.appendChild(dock);cv.appendChild(ctx);return dock;}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.fly')&&!e.target.closest('[aria-haspopup]'))closeFlies();},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeFlies();});
(function initDocks(){
  buildDock($('#cv'),[{seg:'#tools',icons:{sel:'sel',room:'room',dev:'dev',cable:'cable',link:'link',text:'text'}},'|',
    {fly:['#gFloorA','#gFloorV'],icon:'floors',tip:'Pisos'},{fly:['#gBg'],icon:'bg',tip:'Plano de fondo'},'|',{btn:'#undo',icon:'undo',tip:'Deshacer'},{btn:'#redo',icon:'redo',tip:'Rehacer'},{btn:'#fit',icon:'fit',tip:'Ajustar vista'},'|',
    {btn:'#proj',icon:'proj',tip:'Datos del plano y tipos'},{ctx:'#gDev'},{ctx:'#gCab'}]);
  const arr=document.createElement('div');arr.className='grp';arr.id='gRArr';arr.style.gap='10px';const ab=$('#rArr'),al=$('#rAuto').closest('label');arr.append(ab,al);
  const sec=document.createElement('div');sec.className='grp';sec.id='gRSec';sec.innerHTML='<span>Sectores y colores</span>';
  buildDock($('#rcv'),[{seg:'#rTools',icons:{sel:'sel',link:'port'}},{fly:['#gRAdd'],icon:'add',tip:'Agregar equipo'},{btn:'#rCmd',icon:'mic',tip:'Dictar o escribir instrucciones'},'|',
    {btn:'#rUndo',icon:'undo',tip:'Deshacer'},{btn:'#rRedo',icon:'redo',tip:'Rehacer'},{btn:'#rFit',icon:'fit',tip:'Ajustar vista'},{fly:[arr],icon:'arr',tip:'Ordenar'},'|',
    {btn:'#rProj',icon:'proj',tip:'Datos del proyecto'},{ctx:'#rgT'}]);
  buildDock($('#fig'),[{seg:'#vista',icons:{iso:'v3',top:'vtop',side:'vside'},tips:{iso:'Vista 3D',top:'Vista en planta',side:'Vista lateral'}},'|',
    {fly:['#g3Pisos'],icon:'floors',tip:'Pisos'},{fly:['#g3Ver','#g3Radio'],icon:'eye',tip:'Mostrar'}]);
  const ctl3=document.querySelector('#v3d .ctl');if(ctl3&&!ctl3.querySelector('button,select,input'))ctl3.remove();
  document.querySelectorAll('#v2d>.tools,#vRack>.tools').forEach(t=>{if(!t.querySelector('button,select,input'))t.remove();else t.hidden=true;});
})();
/* panel de propiedades en celular: hoja inferior que se puede minimizar para ver y mover el lienzo */
function panelGrab(pn){const ensure=()=>{if(pn.hidden||pn.firstElementChild&&pn.firstElementChild.classList.contains('pgrab'))return;const g=document.createElement('button');g.type='button';g.className='pgrab';
    const upd=()=>{g.setAttribute('aria-expanded',String(!pn.classList.contains('min')));g.lastChild.textContent=pn.classList.contains('min')?'Mostrar panel':'Minimizar panel';};
    g.innerHTML='<span></span>';g.onclick=()=>{pn.classList.toggle('min');upd();};pn.prepend(g);upd();};
  new MutationObserver(ensure).observe(pn,{childList:true,attributes:true,attributeFilter:['hidden']});}
panelGrab($('#panel'));panelGrab($('#rPanel'));
