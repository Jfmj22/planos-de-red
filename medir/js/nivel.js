/* nivel de burbuja: acostado (dos ejes) y de canto (un eje) */
const Nivel={modo:'auto',hold:false,cero:leer('cero',{x:0,y:0,r:0}),nivelado:false,ult:null};
const gr=r=>r*180/Math.PI;
/* ángulos sin ajuste, ya girados según la orientación de la pantalla */
function nivelAngulos(u){const a=((screen.orientation&&screen.orientation.angle)||0)*Math.PI/180;
  const x=u[0]*Math.cos(a)-u[1]*Math.sin(a),y=u[0]*Math.sin(a)+u[1]*Math.cos(a);
  const asin=v=>gr(Math.asin(Math.max(-1,Math.min(1,v))));
  const giro=gr(Math.atan2(u[0],u[1]));
  return{x:asin(x),y:asin(y),r:giro-Math.round(giro/90)*90,cuarto:Math.round(giro/90),plano:Math.abs(u[2])>0.8};}
function nivelPinta(u){if(Nivel.hold||$('v-nivel').hidden)return;
  $('nPerm').hidden=true;
  const a=nivelAngulos(u);Nivel.ult=a;
  const plano=Nivel.modo==='plano'||(Nivel.modo==='auto'&&a.plano);
  const cv=$('nCv'),dpr=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;
  if(cv.width!==Math.round(w*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);}
  const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
  const R=Math.min(w,h)/2-8,cx=w/2,cy=h/2;let err;
  c.lineWidth=2;c.strokeStyle='#475569';
  if(plano){const x=a.x-Nivel.cero.x,y=a.y-Nivel.cero.y;err=Math.hypot(x,y);
    const k=R/15;let bx=x*k,by=-y*k;const d=Math.hypot(bx,by),max=R-26;if(d>max){bx*=max/d;by*=max/d;}
    [R,R*2/3,R/3,28].forEach(r=>{c.beginPath();c.arc(cx,cy,r,0,7);c.stroke();});
    c.beginPath();c.moveTo(cx-R,cy);c.lineTo(cx+R,cy);c.moveTo(cx,cy-R);c.lineTo(cx,cy+R);c.stroke();
    c.fillStyle=err<0.5?'#22c55e':'#facc15';c.beginPath();c.arc(cx+bx,cy+by,24,0,7);c.fill();
    $('nSub').textContent='Izq./der.: '+num(x,1)+'°  ·  Arriba/abajo: '+num(y,1)+'°';
  }else{const r=a.r-Nivel.cero.r;err=Math.abs(r);
    c.save();c.translate(cx,cy);c.rotate(Math.atan2(u[0],u[1])-Nivel.cero.r*Math.PI/180-a.cuarto*Math.PI/2);
    c.strokeRect(-R,-30,2*R,60);[-28,28].forEach(x=>{c.beginPath();c.moveTo(x,-30);c.lineTo(x,30);c.stroke();});c.restore();
    const bx=Math.max(-R+26,Math.min(R-26,r*R/15));
    c.strokeRect(cx-R,cy+R*0.55,2*R,44);[-24,24].forEach(x=>{c.beginPath();c.moveTo(cx+x,cy+R*0.55);c.lineTo(cx+x,cy+R*0.55+44);c.stroke();});
    c.fillStyle=err<0.5?'#22c55e':'#facc15';c.beginPath();c.arc(cx+bx,cy+R*0.55+22,19,0,7);c.fill();
    $('nSub').textContent='De canto. Gira hasta llegar a 0°.';
  }
  const ok=err<0.5;
  $('nVal').textContent=num(err,1)+'°';$('nVal').classList.toggle('ok',ok);
  $('nSub').textContent+='  ·  Pendiente '+(err<80?num(Math.tan(err*Math.PI/180)*100,1)+' %':'--');
  if(ok&&!Nivel.nivelado)nivelAvisa();
  if(ok)Nivel.nivelado=true;else if(err>1.2)Nivel.nivelado=false;
}
let audio=null;
function nivelAvisa(){if(navigator.vibrate)try{navigator.vibrate(40);}catch(e){}
  if(!$('nSon').checked||!audio)return;const o=audio.createOscillator(),g=audio.createGain();
  o.frequency.value=880;g.gain.value=0.15;o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+0.12);}
async function nivelInicia(){const ok=await Sensor.activar();$('nPerm').hidden=ok;
  setTimeout(()=>{if(!Sensor.u&&!$('v-nivel').hidden)$('nSub').textContent='Este equipo no entrega datos del sensor. Ábrelo en un celular (en iPhone toca "Activar sensores").';},1500);}
Vistas.nivel=nivelInicia;
Sensor.subs.push(nivelPinta);
segmento('nModo','m',m=>{Nivel.modo=m;if(Sensor.u)nivelPinta(Sensor.u);});
$('nPerm').onclick=nivelInicia;
$('nHold').onclick=()=>{Nivel.hold=!Nivel.hold;$('nHold').textContent=Nivel.hold?'Seguir':'Congelar';if(!Nivel.hold&&Sensor.u)nivelPinta(Sensor.u);};
$('nCero').onclick=()=>{const a=Nivel.ult;if(!a)return;
  if(Nivel.modo==='plano'||(Nivel.modo==='auto'&&a.plano)){Nivel.cero.x=a.x;Nivel.cero.y=a.y;}else Nivel.cero.r=a.r;
  guardar('cero',Nivel.cero);nivelPinta(Sensor.u);};
$('nReset').onclick=()=>{Nivel.cero={x:0,y:0,r:0};guardar('cero',Nivel.cero);if(Sensor.u)nivelPinta(Sensor.u);};
$('nSon').onchange=()=>{if($('nSon').checked&&!audio){const A=window.AudioContext||window.webkitAudioContext;if(A)audio=new A();}};
