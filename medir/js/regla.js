/* regla en pantalla; k = píxeles CSS por milímetro */
const Regla={k:leer('pxmm',6.2),y:null};
function reglaPinta(){const cv=$('rCv');if($('v-regla').hidden)return;
  $('rCard').style.width=85.6*Regla.k+'px';$('rCard').style.height=53.98*Regla.k+'px';
  const dpr=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;cv.width=w*dpr;cv.height=h*dpr;
  const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.strokeStyle=c.fillStyle='#0f172a';c.font='13px system-ui';
  for(let mm=0;mm*Regla.k<=h;mm++){const y=mm*Regla.k+0.5,l=mm%10===0?34:mm%5===0?24:14;c.beginPath();c.moveTo(0,y);c.lineTo(l,y);c.stroke();if(mm%10===0&&mm)c.fillText(mm/10+' cm',40,y+4);}
  if(Regla.y!==null){c.fillStyle='rgba(37,99,235,.12)';c.fillRect(0,0,w,Regla.y);c.fillStyle='#dc2626';c.fillRect(0,Regla.y-1,w,2);$('rVal').textContent=fmtL(Regla.y/Regla.k/1000);}
  else $('rVal').textContent='Arrastra sobre la regla';}
function reglaToca(e){const r=$('rCv').getBoundingClientRect();Regla.y=Math.max(0,Math.min(r.height,e.clientY-r.top));reglaPinta();}
$('rCv').addEventListener('pointerdown',e=>{$('rCv').setPointerCapture(e.pointerId);reglaToca(e);});
$('rCv').addEventListener('pointermove',e=>{if(e.buttons)reglaToca(e);});
$('rCal').value=Regla.k;
$('rCal').oninput=()=>{Regla.k=parseFloat($('rCal').value);guardar('pxmm',Regla.k);reglaPinta();};
Vistas.regla=reglaPinta;
