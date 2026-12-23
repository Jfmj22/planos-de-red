/* distancia y altura por inclinación: se conoce la altura de la cámara sobre el piso */
const Lejos={dist:null,alto:null};
const elevacion=u=>Math.asin(Math.max(-1,Math.min(1,-u[2])));
const lejosH=()=>parseFloat($('lH').value)||0;
function lejosDist(u){const e=elevacion(u),h=lejosH();return h>0&&e<-0.02?h/Math.tan(-e):null;}
function lejosVivo(u){if($('v-lejos').hidden)return;const h=lejosH();let t;
  if(Lejos.dist===null){const d=lejosDist(u);t=d?'Distancia ≈ '+fmtL(d):'Apunta hacia la base, en el piso';}
  else t='Altura ≈ '+fmtL(Math.max(0,h+Lejos.dist*Math.tan(elevacion(u))));
  $('lLive').textContent=t+' · '+num(gr(elevacion(u)),1)+'°';}
function lejosRes(){$('lRes').textContent=Lejos.dist===null?'--':'Distancia '+fmtL(Lejos.dist)+(Lejos.alto===null?'':' · Altura '+fmtL(Lejos.alto));
  $('lTop').disabled=Lejos.dist===null;}
async function lejosCamara(){await Sensor.activar();
  try{const f=await abrirCamara($('lVid'));$('lCam').hidden=true;
    const t=f.getVideoTracks()[0],cap=t.getCapabilities?t.getCapabilities():{};$('lLuz').hidden=!cap.torch;let on=false;
    $('lLuz').onclick=()=>{on=!on;t.applyConstraints({advanced:[{torch:on}]}).catch(()=>{});};
  }catch(e){$('lCam').hidden=false;$('lLive').textContent='No pude abrir la cámara: da el permiso en el navegador.';}}
Sensor.subs.push(lejosVivo);
Vistas.lejos=()=>{$('lCam').hidden=false;$('lLuz').hidden=true;lejosRes();};
$('lCam').onclick=lejosCamara;
$('lBase').onclick=()=>{if(!Sensor.u){Sensor.activar();return;}const d=lejosDist(Sensor.u);
  if(!d){$('lRes').textContent='Apunta más abajo, a donde toca el piso.';return;}Lejos.dist=d;Lejos.alto=null;lejosRes();};
$('lTop').onclick=()=>{if(!Sensor.u||Lejos.dist===null)return;Lejos.alto=Math.max(0,lejosH()+Lejos.dist*Math.tan(elevacion(Sensor.u)));lejosRes();};
$('lReset').onclick=()=>{Lejos.dist=Lejos.alto=null;lejosRes();};
$('lH').value=leer('altura',1.4);
$('lH').oninput=()=>{guardar('altura',lejosH());Lejos.dist=Lejos.alto=null;lejosRes();};
