/* medir sobre una foto usando un objeto de tamaño conocido en el mismo plano */
const Foto={img:null,ref:[],ms:[],act:[],tipo:'dist',giro:false,H:null,hist:[],arr:null};
const REFS={tarjeta:[0.0856,0.05398],carta:[0.2794,0.2159],a4:[0.297,0.21]};
function resolver(A,b){const n=b.length;for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;
    [A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];if(Math.abs(A[i][i])<1e-12)return null;
    for(let r=i+1;r<n;r++){const f=A[r][i]/A[i][i];for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i];}}
  const x=Array(n).fill(0);for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=A[i][c]*x[c];x[i]=s/A[i][i];}return x;}
/* homografía que lleva 4 puntos de la foto a 4 puntos reales */
function homografia(src,dst){const A=[],b=[];src.forEach((p,i)=>{const[x,y]=p,[u,v]=dst[i];
    A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v);});
  const h=resolver(A,b);return h&&(p=>{const w=h[6]*p[0]+h[7]*p[1]+1;return[(h[0]*p[0]+h[1]*p[1]+h[2])/w,(h[3]*p[0]+h[4]*p[1]+h[5])/w];});}
const dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const areaPol=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1];},0))/2;
const fotoNRef=()=>$('fRef').value==='linea'?2:4;
function fotoCalcula(){Foto.H=null;const r=Foto.ref,t=$('fRef').value;if(r.length<fotoNRef())return;
  const W=(parseFloat($('fW').value)||0)/100,Hh=(parseFloat($('fH').value)||0)/100;
  if(t==='linea'){const d=dist(r[0],r[1]);if(d>0&&W>0){const k=W/d;Foto.H=p=>[p[0]*k,p[1]*k];}return;}
  let[a,b]=t==='rect'?[W,Hh]:REFS[t];if(!(a>0&&b>0))return;
  if(t!=='rect'){/* el lado largo va con el borde que se ve más largo */
    const largo12=dist(r[0],r[1])+dist(r[3],r[2])>=dist(r[1],r[2])+dist(r[0],r[3]);if(!largo12)[a,b]=[b,a];}
  if(Foto.giro)[a,b]=[b,a];
  Foto.H=homografia(r,[[0,0],[a,0],[a,b],[0,b]]);}
function fotoTexto(m){if(!Foto.H)return'?';const p=m.p.map(Foto.H);
  if(m.k==='dist')return fmtL(dist(p[0],p[1]));
  if(m.k==='area'){const per=p.reduce((s,a,i)=>s+dist(a,p[(i+1)%p.length]),0);return fmtA(areaPol(p))+' (perímetro '+fmtL(per)+')';}
  const v=[p[0],p[2]].map(q=>Math.atan2(q[1]-p[1][1],q[0]-p[1][0]));let g=Math.abs(gr(v[0]-v[1]));if(g>180)g=360-g;return num(g,1)+'°';}
function fotoEstado(){if(!Foto.img)return;const n=fotoNRef(),r=Foto.ref.length,t=$('fTipo');
  let s;if(r<n)s=n===2?'Toca los 2 extremos de la línea que conoces ('+(r+1)+' de 2).':'Toca las 4 esquinas de la referencia, en orden alrededor ('+(r+1)+' de 4).';
  else if(!Foto.H)s='No se pudo usar la referencia: revisa las medidas o arrastra los puntos.';
  else s={dist:'Toca los 2 extremos de lo que quieres medir.',area:'Toca las esquinas del área y luego "Cerrar área".',ang:'Toca 3 puntos: un lado, el vértice y el otro lado.'}[Foto.tipo]+' Puedes arrastrar cualquier punto.';
  $('fPaso').textContent=s;
  $('fCerrar').hidden=!(Foto.tipo==='area'&&Foto.act.length>=3);
  $('fGirar').hidden=$('fRef').value==='linea';
  $('fList').innerHTML='';Foto.ms.forEach(m=>{const li=document.createElement('li');li.textContent=({dist:'Distancia: ',area:'Área: ',ang:'Ángulo: '})[m.k]+fotoTexto(m);$('fList').appendChild(li);});}
function fotoDibuja(lupa){const cv=$('fCv');if(!Foto.img)return;const c=cv.getContext('2d');c.drawImage(Foto.img,0,0,cv.width,cv.height);
  const k=cv.width/(cv.clientWidth||cv.width);
  const linea=(p,col,cerrar)=>{if(!p.length)return;c.strokeStyle=col;c.lineWidth=2*k;c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));if(cerrar)c.closePath();c.stroke();
    p.forEach(q=>{c.beginPath();c.arc(q[0],q[1],7*k,0,7);c.stroke();c.fillStyle=col;c.beginPath();c.arc(q[0],q[1],1.5*k,0,7);c.fill();});};
  linea(Foto.ref,'#38bdf8',Foto.ref.length===4);
  Foto.ms.forEach(m=>{linea(m.p,'#facc15',m.k==='area');
    const q=m.k==='dist'?[(m.p[0][0]+m.p[1][0])/2,(m.p[0][1]+m.p[1][1])/2]:m.k==='ang'?m.p[1]:m.p.reduce((s,a)=>[s[0]+a[0]/m.p.length,s[1]+a[1]/m.p.length],[0,0]);
    const t=fotoTexto(m).split(' (')[0];c.font='bold '+15*k+'px system-ui';c.textAlign='center';c.lineWidth=4*k;c.strokeStyle='#000';c.strokeText(t,q[0],q[1]-6*k);c.fillStyle='#fff';c.fillText(t,q[0],q[1]-6*k);});
  linea(Foto.act,'#f43f5e',false);
  if(lupa){const R=60*k,z=3,lx=lupa[0]<cv.width/2?cv.width-R-6*k:R+6*k,ly=R+6*k,s=Foto.img.width/cv.width;
    c.save();c.beginPath();c.arc(lx,ly,R,0,7);c.clip();c.fillStyle='#000';c.fillRect(lx-R,ly-R,2*R,2*R);
    c.drawImage(Foto.img,(lupa[0]-R/z)*s,(lupa[1]-R/z)*s,2*R/z*s,2*R/z*s,lx-R,ly-R,2*R,2*R);
    c.strokeStyle='#f43f5e';c.lineWidth=k;c.beginPath();c.moveTo(lx-R,ly);c.lineTo(lx+R,ly);c.moveTo(lx,ly-R);c.lineTo(lx,ly+R);c.stroke();c.restore();
    c.strokeStyle='#fff';c.lineWidth=2*k;c.beginPath();c.arc(lx,ly,R,0,7);c.stroke();}}
function fotoTodo(){fotoCalcula();fotoEstado();fotoDibuja();}
const fotoFoto=()=>JSON.stringify({ref:Foto.ref,ms:Foto.ms,act:Foto.act,giro:Foto.giro});
function fotoAnota(){Foto.hist.push(fotoFoto());if(Foto.hist.length>60)Foto.hist.shift();}
function fotoCargar(img){const max=1800,f=Math.min(1,max/Math.max(img.width,img.height));
  const cv=$('fCv'),base=document.createElement('canvas');base.width=Math.round(img.width*f);base.height=Math.round(img.height*f);
  base.getContext('2d').drawImage(img,0,0,base.width,base.height);
  cv.width=base.width;cv.height=base.height;cv.hidden=false;$('fTools').hidden=false;
  Object.assign(Foto,{img:base,ref:[],ms:[],act:[],hist:[],giro:false});fotoTodo();}
function fotoPos(e){const cv=$('fCv'),r=cv.getBoundingClientRect();
  return[Math.max(0,Math.min(cv.width,(e.clientX-r.left)*cv.width/r.width)),Math.max(0,Math.min(cv.height,(e.clientY-r.top)*cv.height/r.height))];}
$('fCv').addEventListener('pointerdown',e=>{e.preventDefault();const p=fotoPos(e),cv=$('fCv'),tol=18*cv.width/cv.clientWidth;
  cv.setPointerCapture(e.pointerId);fotoAnota();
  const todos=[Foto.act,...Foto.ms.map(m=>m.p),Foto.ref];let mejor=null;
  todos.forEach(l=>l.forEach((q,i)=>{const d=dist(p,q);if(d<tol&&(!mejor||d<mejor.d))mejor={l,i,d};}));
  if(!mejor){const l=Foto.ref.length<fotoNRef()?Foto.ref:Foto.act;l.push(p);mejor={l,i:l.length-1};}
  Foto.arr=mejor;fotoCalcula();fotoDibuja(mejor.l[mejor.i]);});
$('fCv').addEventListener('pointermove',e=>{if(!Foto.arr)return;const a=Foto.arr;a.l[a.i]=fotoPos(e);fotoCalcula();fotoDibuja(a.l[a.i]);});
function fotoSuelta(){if(!Foto.arr)return;Foto.arr=null;
  const n={dist:2,ang:3}[Foto.tipo];if(n&&Foto.act.length>=n){Foto.ms.push({k:Foto.tipo,p:Foto.act.slice(0,n)});Foto.act=[];}
  fotoTodo();}
$('fCv').addEventListener('pointerup',fotoSuelta);$('fCv').addEventListener('pointercancel',fotoSuelta);
$('fFile').onchange=e=>{const f=e.target.files[0];if(!f)return;const url=URL.createObjectURL(f),img=new Image();
  img.onload=()=>{fotoCargar(img);URL.revokeObjectURL(url);};
  img.onerror=()=>{$('fPaso').textContent='No pude abrir esa imagen. Prueba con JPG o PNG.';URL.revokeObjectURL(url);};
  img.src=url;e.target.value='';};
$('fRef').onchange=()=>{const t=$('fRef').value;$('fCustom').hidden=!(t==='rect'||t==='linea');$('fHl').hidden=t!=='rect';
  $('fWl').textContent=t==='linea'?'Largo (cm)':'Ancho 1.º→2.º punto (cm)';
  if(Foto.img){fotoAnota();Foto.ref=[];Foto.act=[];fotoTodo();}};
$('fW').oninput=$('fH').oninput=fotoTodo;
segmento('fTipo','k',k=>{Foto.tipo=k;Foto.act=[];fotoTodo();});
$('fCerrar').onclick=()=>{if(Foto.act.length<3)return;fotoAnota();Foto.ms.push({k:'area',p:Foto.act});Foto.act=[];fotoTodo();};
$('fGirar').onclick=()=>{fotoAnota();Foto.giro=!Foto.giro;fotoTodo();};
/* cada toque guarda una foto del estado; se saltan las que no cambiaron nada */
$('fUndo').onclick=()=>{const ahora=fotoFoto();let s;while((s=Foto.hist.pop())&&s===ahora);if(s){Object.assign(Foto,JSON.parse(s));fotoTodo();}};
$('fClear').onclick=()=>{fotoAnota();Foto.ms=[];Foto.act=[];fotoTodo();};
$('fSave').onclick=()=>{fotoDibuja();$('fCv').toBlob(async b=>{const f=new File([b],'medidas.jpg',{type:'image/jpeg'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return;}catch(e){if(e.name==='AbortError')return;}}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);},'image/jpeg',0.92);};
Vistas.foto=()=>{if(Foto.img)fotoTodo();};
