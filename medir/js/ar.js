/* medir con realidad aumentada (WebXR hit-test: Android con Chrome y ARCore) */
const AR={ses:null,pts:[],area:false,hit:null,hechas:[]};
function arProyecta(p,view,w,h){const mul=(m,v)=>[0,1,2,3].map(i=>m[i]*v[0]+m[i+4]*v[1]+m[i+8]*v[2]+m[i+12]*v[3]);
  const c=mul(view.projectionMatrix,mul(view.transform.inverse.matrix,[p[0],p[1],p[2],1]));
  return c[3]>0?[(c[0]/c[3]+1)/2*w,(1-c[1]/c[3])/2*h]:null;}
/* área de un polígono en 3D (puntos casi en un mismo plano) */
function arArea(p){const s=[0,0,0];p.forEach((a,i)=>{const b=p[(i+1)%p.length];s[0]+=a[1]*b[2]-a[2]*b[1];s[1]+=a[2]*b[0]-a[0]*b[2];s[2]+=a[0]*b[1]-a[1]*b[0];});return Math.hypot(...s)/2;}
function arTotal(p){return p.slice(1).reduce((s,q,i)=>s+dist(p[i],q),0);}
function arResumen(){const p=AR.pts;if(p.length<2)return'';
  if(AR.area)return'Área '+fmtA(arArea(p))+' · perímetro '+fmtL(arTotal(p)+dist(p[p.length-1],p[0]));
  return(p.length>2?'Total ':'Distancia ')+fmtL(arTotal(p));}
function arGuarda(){const t=arResumen();if(t){AR.hechas.push(t);const li=document.createElement('li');li.textContent=t;$('arList').appendChild(li);}AR.pts=[];AR.area=false;}
function arDibuja(view){const cv=$('arCv'),dpr=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;
  if(cv.width!==Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);}
  const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
  const lista=AR.pts.slice(),vivo=AR.hit&&!AR.area;if(vivo)lista.push(AR.hit);
  const s=lista.map(p=>arProyecta(p,view,w,h));
  const tramo=(i,j)=>{if(!s[i]||!s[j])return;c.lineWidth=3;c.strokeStyle='#facc15';c.beginPath();c.moveTo(...s[i]);c.lineTo(...s[j]);c.stroke();
    const t=fmtL(dist(lista[i],lista[j])),x=(s[i][0]+s[j][0])/2,y=(s[i][1]+s[j][1])/2;c.font='bold 17px system-ui';c.textAlign='center';c.lineWidth=4;c.strokeStyle='#000';c.strokeText(t,x,y);c.fillStyle='#fff';c.fillText(t,x,y);};
  for(let i=1;i<lista.length;i++)tramo(i-1,i);if(AR.area&&lista.length>2)tramo(lista.length-1,0);
  s.forEach((q,i)=>{if(!q)return;const ret=vivo&&i===s.length-1;c.lineWidth=3;c.strokeStyle=ret?'#22c55e':'#fff';c.beginPath();c.arc(q[0],q[1],ret?16:7,0,7);c.stroke();});
  $('arMsg').textContent=arResumen()||(AR.hit?(AR.pts.length?'Apunta al otro extremo y toca + Punto':'Apunta al inicio y toca + Punto'):'Mueve el celular despacio para detectar la superficie…');
  $('arAdd').disabled=!AR.hit||AR.area;$('arArea').disabled=AR.area||AR.pts.length<3;}
async function arEmpieza(){let ses;
  try{ses=await navigator.xr.requestSession('immersive-ar',{requiredFeatures:['hit-test','dom-overlay'],domOverlay:{root:$('arUI')}});}
  catch(e){$('arEstado').textContent='No se pudo abrir la cámara AR ('+e.message+'). Usa las pestañas Foto o Lejos.';return;}
  AR.ses=ses;AR.pts=[];AR.area=false;AR.hit=null;$('arUI').hidden=false;document.body.classList.add('enAR');
  ses.addEventListener('end',()=>{arGuarda();AR.ses=null;$('arUI').hidden=true;document.body.classList.remove('enAR');});
  try{const gl=document.createElement('canvas').getContext('webgl',{xrCompatible:true});
    await ses.updateRenderState({baseLayer:new XRWebGLLayer(ses,gl)});
    const ref=await ses.requestReferenceSpace('local'),visor=await ses.requestReferenceSpace('viewer'),fuente=await ses.requestHitTestSource({space:visor});
    const cuadro=(t,frame)=>{ses.requestAnimationFrame(cuadro);
      gl.bindFramebuffer(gl.FRAMEBUFFER,ses.renderState.baseLayer.framebuffer);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
      const r=frame.getHitTestResults(fuente),pose=r.length&&r[0].getPose(ref);
      AR.hit=pose?[pose.transform.position.x,pose.transform.position.y,pose.transform.position.z]:null;
      const v=frame.getViewerPose(ref);if(v)arDibuja(v.views[0]);};
    ses.requestAnimationFrame(cuadro);
  }catch(e){$('arEstado').textContent='La cámara AR falló ('+e.message+'). Usa las pestañas Foto o Lejos.';ses.end();}}
$('arStart').onclick=arEmpieza;
$('arAdd').onclick=()=>{if(AR.hit&&!AR.area)AR.pts.push(AR.hit.slice());};
$('arUndo').onclick=()=>{if(AR.area)AR.area=false;else AR.pts.pop();};
$('arArea').onclick=()=>{if(AR.pts.length>2)AR.area=true;};
$('arNew').onclick=arGuarda;
$('arExit').onclick=()=>AR.ses&&AR.ses.end();
(async()=>{let ok=false;try{ok=!!navigator.xr&&await navigator.xr.isSessionSupported('immersive-ar');}catch(e){}
  $('arStart').disabled=!ok;
  $('arEstado').textContent=ok?'Tu celular soporta medición AR: mide directo sobre la superficie, sin referencia.':'Este equipo o navegador no soporta AR (pasa en iPhone y en algunos Android). Usa las pestañas Foto o Lejos.';})();
