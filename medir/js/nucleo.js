/* funciones comunes: unidades, sensores de inclinación, cámara y pestañas */
const $=id=>document.getElementById(id);
const leer=(k,d)=>{try{const v=localStorage.getItem('medidor.'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}};
const guardar=(k,v)=>{try{localStorage.setItem('medidor.'+k,JSON.stringify(v));}catch(e){}};
const num=(v,d)=>v.toLocaleString('es-CO',{minimumFractionDigits:d,maximumFractionDigits:d});

/* longitudes en metros, áreas en m² */
function fmtL(m){let u=$('unidad').value;if(u==='auto')u=m<0.01?'mm':m<1?'cm':'m';
  if(u==='mm')return num(m*1000,0)+' mm';if(u==='cm')return num(m*100,1)+' cm';
  if(u==='in')return num(m/0.0254,2)+' pulg';return num(m,2)+' m';}
function fmtA(a){let u=$('unidad').value;if(u==='auto')u=a<1?'cm':'m';
  if(u==='mm')return num(a*1e6,0)+' mm²';if(u==='cm')return num(a*1e4,0)+' cm²';
  if(u==='in')return num(a/0.00064516,1)+' pulg²';return num(a,2)+' m²';}

/* vector "arriba" en los ejes del celular (x derecha, y borde superior, z sale de la pantalla) */
const Sensor={u:null,subs:[],activo:false,
  desde(beta,gamma){const b=beta*Math.PI/180,g=gamma*Math.PI/180;return[-Math.cos(b)*Math.sin(g),Math.sin(b),Math.cos(b)*Math.cos(g)];},
  oir(e){if(e.beta===null||e.gamma===null)return;const n=Sensor.desde(e.beta,e.gamma),a=Sensor.u;
    let v=a?n.map((x,i)=>a[i]+(x-a[i])*0.25):n;const l=Math.hypot(...v)||1;Sensor.u=v.map(x=>x/l);Sensor.subs.forEach(f=>f(Sensor.u));},
  /* se escucha siempre; donde el navegador pide permiso (iPhone, Chrome nuevo) hace falta un toque */
  async activar(){const D=window.DeviceOrientationEvent;if(!D)return false;
    window.addEventListener('deviceorientation',Sensor.oir);
    if(!Sensor.activo&&typeof D.requestPermission==='function'){try{if(await D.requestPermission()!=='granted')return!!Sensor.u;}catch(e){return!!Sensor.u;}}
    Sensor.activo=true;return true;}
};

let flujo=null;
async function abrirCamara(video){cerrarCamara();
  flujo=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
  video.srcObject=flujo;await video.play().catch(()=>{});return flujo;}
function cerrarCamara(){if(flujo){flujo.getTracks().forEach(t=>t.stop());flujo=null;}}

const Vistas={};
function verPestana(t){if(!$('v-'+t))t='nivel';
  if(t!=='lejos')cerrarCamara();
  document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!=='v-'+t);
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  guardar('tab',t);if(Vistas[t])Vistas[t]();}
function segmento(id,attr,fn){$(id).addEventListener('click',e=>{const b=e.target.closest('button[data-'+attr+']');if(!b)return;
  $(id).querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));fn(b.dataset[attr]);});}
