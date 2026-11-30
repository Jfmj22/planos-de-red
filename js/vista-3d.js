/* ---------- vista 3D ---------- */
const fig=$('#fig'),lblBox=$('#lbls');
const B1=0.2,FH=3.6,CY=2.6;const lvl=f=>B1+(f-1)*FH;
let R3=null;
function init3D(){
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputEncoding=THREE.sRGBEncoding;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;fig.prepend(renderer.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(38,1,.5,1200);
  scene.add(new THREE.HemisphereLight(0xffffff,0x94a3b8,.75));
  const sun=new THREE.DirectionalLight(0xffffff,.85);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;scene.add(sun,sun.target);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),new THREE.MeshStandardMaterial({color:0xe2e8f0,roughness:.9}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const gridH=new THREE.GridHelper(600,120,0x94a3b8,0x94a3b8);gridH.material.transparent=true;gridH.material.opacity=.16;gridH.position.y=.01;scene.add(gridH);
  const root=new THREE.Group();scene.add(root);
  R3={renderer,scene,camera,sun,ground,gridH,root,g1:null,g2:null,gx:null,gCov:null,labels:[],walls:[],covs:[],mats:{},ext:60,run:false};
  bind3D();theme();
}
const mat=c=>R3.mats[c]||(R3.mats[c]=new THREE.MeshStandardMaterial({color:c,roughness:.6}));
const edgeM=()=>R3.mats.__e||(R3.mats.__e=new THREE.LineBasicMaterial({color:0x334155,transparent:true,opacity:.5}));
function build3D(){
  if(S.kind==='rack')return;
  if(!window.THREE){lblBox.innerHTML='<div class="fhint" style="top:12px;bottom:auto">No se pudo cargar el motor 3D. Revisa la conexión y recarga.</div>';return;}
  if(!R3)init3D();
  const {root}=R3;
  root.traverse(o=>{if(o.geometry)o.geometry.dispose();});
  while(root.children.length)root.remove(root.children[0]);
  lblBox.textContent='';R3.labels=[];R3.walls=[];R3.covs=[];
  const gB=new THREE.Group(),gCov=new THREE.Group();root.add(gB,gCov);
  const FG=new Map(),MX=[];const grp=f=>{if(!FG.has(f)){const g=new THREE.Group();root.add(g);FG.set(f,g);}return FG.get(f);};
  Object.assign(R3,{FG,MX,gB,gCov});
  gCov.visible=$('#tCov').checked;
  const bb=bbox(),cx=(bb.x+bb.w/2)/10,cz=(bb.y+bb.h/2)/10;R3.ext=Math.max(bb.w,bb.h)/10;
  const P=(x,y,h)=>new THREE.Vector3(x/10-cx,h,y/10-cz);
  const base=lvl;
  function box(l,t,w,h,y0,y1,m,g,edges=true){const geo=new THREE.BoxGeometry(Math.max(.05,w/10),Math.max(.01,y1-y0),Math.max(.05,h/10)),me=new THREE.Mesh(geo,m);
    me.position.set((l+w/2)/10-cx,(y0+y1)/2,(t+h/2)/10-cz);me.castShadow=true;me.receiveShadow=true;if(edges)me.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo),edgeM()));g.add(me);return me;}
  function plate(l,t,w,h,y,m,g){const me=new THREE.Mesh(new THREE.PlaneGeometry(w/10,h/10),m);me.rotation.x=-Math.PI/2;me.position.set((l+w/2)/10-cx,y,(t+h/2)/10-cz);me.receiveShadow=true;g.add(me);return me;}
  const L=(text,pos,kind,g,color)=>{const e=document.createElement('div');e.className='lb '+kind;e.textContent=text;if(color){e.style.background=color;}lblBox.appendChild(e);R3.labels.push({e,pos,g});};
  const wH=$('#tWall').checked?3.1:1.2;
  for(const r of S.rooms){
    if(r.kind==='field'){
      const fy=.04,m=new THREE.LineBasicMaterial({color:0xffffff});plate(r.x,r.y,r.w,r.h,.03,mat('#a7f3d0'),gB);
      const ln=pts=>gB.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts.map(p=>P(p[0],p[1],fy))),m));
      const mx=r.x+r.w/2,my=r.y+r.h/2,gw=r.w*.11,gh=r.h*.48,cr=Math.min(r.w,r.h)*.18;
      ln([[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h],[r.x,r.y]]);ln([[mx,r.y],[mx,r.y+r.h]]);
      ln([[r.x,my-gh/2],[r.x+gw,my-gh/2],[r.x+gw,my+gh/2],[r.x,my+gh/2]]);ln([[r.x+r.w,my-gh/2],[r.x+r.w-gw,my-gh/2],[r.x+r.w-gw,my+gh/2],[r.x+r.w,my+gh/2]]);
      const c=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI*2;c.push([mx+Math.cos(a)*cr,my+Math.sin(a)*cr]);}ln(c);
      if(r.name)L(r.name,P(mx,my,.2),'room',r.f===1?gB:grp(r.f));
      continue;
    }
    const b=base(r.f),g=grp(r.f);
    if(r.f>1){box(r.x,r.y,r.w,r.h,b-.25,b,mat('#f8fafc'),g);
      const cx0=r.x+r.w/2,cy0=r.y+r.h/2,sup=S.rooms.some(o=>o!==r&&o.kind==='room'&&o.f===r.f-1&&cx0>=o.x&&cx0<=o.x+o.w&&cy0>=o.y&&cy0<=o.y+o.h);
      if(!sup)for(const [qx,qy] of [[r.x,r.y],[r.x+r.w-4,r.y],[r.x,r.y+r.h-4],[r.x+r.w-4,r.y+r.h-4]])box(qx,qy,4,4,0,b-.25,mat('#94a3b8'),g,false);}
    else box(r.x,r.y,r.w,r.h,0,B1,mat('#f8fafc'),g);
    if(r.rack)plate(r.x+2,r.y+2,r.w-4,r.h-4,b+.01,mat('#fed7aa'),g);
    const T=2;for(const q of [[r.x,r.y,r.w,T],[r.x,r.y+r.h-T,r.w,T],[r.x,r.y,T,r.h],[r.x+r.w-T,r.y,T,r.h]]){
      const m=box(q[0],q[1],q[2],q[3],0,1,mat('#ffffff'),g);m.userData.base=b;m.scale.y=wH;m.position.y=b+wH/2;R3.walls.push(m);}
    if(r.name)L(r.name,P(r.x+r.w/2,r.y+r.h/2,b+.1),'room',g);
  }
  const covR=+$('#rCov').value,covM=R3.mats.__c||(R3.mats.__c=new THREE.MeshBasicMaterial({color:0x22c55e,transparent:true,opacity:.09,depthWrite:false}));
  const devTop=d=>{const t=typeOf(d.t);return base(d.f)+(t.mount==='techo'?CY:(t.shape==='rack'?.15+Math.max(1,rackItems(d).length)*.42:1.0));};
  for(const d of S.devs){
    const t=typeOf(d.t),b=base(d.f),g=grp(d.f);
    if(t.shape==='rack'){(rackItems(d).length?rackItems(d).map((tid,i)=>[typeOf(tid).color,.2+i*.42]):[['#cbd5e1',.2]]).forEach(([c,y])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1.6,.36,1),mat(c));m.position.copy(P(d.x,d.y,b+y));m.castShadow=true;m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),edgeM()));g.add(m);});}
    else{const h=t.mount==='techo'?b+CY:b+.5;let m;
      if(t.shape==='circle')m=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,.3,24),mat(t.color));
      else m=new THREE.Mesh(t.mount==='techo'?new THREE.BoxGeometry(1.1,.4,1.1):new THREE.BoxGeometry(1.2,1,1.2),mat(t.color));
      m.position.copy(P(d.x,d.y,h));m.castShadow=true;g.add(m);}
    if(d.name)L(d.name,P(d.x,d.y,devTop(d)+1),'dev',g,t.shape==='rack'?'#0f172a':t.color);
    if(t.cov){const c=new THREE.Mesh(new THREE.CircleGeometry(1,64),covM);c.rotation.x=-Math.PI/2;c.scale.set(covR,covR,1);c.position.copy(P(d.x,d.y,b+.05));c.userData.f=d.f;gCov.add(c);R3.covs.push(c);}
  }
  for(const c of S.cables){
    const ct=ctypeOf(c.t),m=mat(ct.color),r=.06+ct.w*.025,alt=CY-(ct.id==='trk'?.3:0);
    const fs=new Set(c.pts.map(p=>p[2]));let g;if(fs.size>1){g=new THREE.Group();g.userData.fs=fs;root.add(g);MX.push(g);}else g=grp(c.pts[0][2]);
    const v=[];c.pts.forEach((p,i)=>{const h=base(p[2])+alt;if(i>0){const q=c.pts[i-1],hq=base(q[2])+alt;if(hq!==h)v.push(P(p[0],p[1],hq));}v.push(P(p[0],p[1],h));});
    for(const e of [c.pts[0],c.pts[c.pts.length-1]]){const d=S.devs.find(d=>devHit(d,e[0],e[1],6));
      if(d){const top=devTop(d),h=base(e[2])+alt;if(Math.abs(top-h)>.05||isRack(d)){const seq=[P(d.x,d.y,h),P(d.x,d.y,top)];if(e===c.pts[0])v.unshift(...seq.reverse());else v.push(...seq);}}}
    for(let i=0;i<v.length-1;i++){const a=v[i],b=v[i+1],dv=b.clone().sub(a),len=dv.length();if(len<.01)continue;
      const s=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,10),m);s.position.copy(a).add(b).multiplyScalar(.5);s.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dv.normalize());s.castShadow=true;g.add(s);}
    v.forEach(p=>{const s=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),m);s.position.copy(p);g.add(s);});
  }
  for(const l of S.labels)L(l.text,P(l.x+labelW(l)/2,l.y-5,base(l.f)+.1),'room',grp(l.f));
  const ext=R3.ext;Object.assign(R3.sun.shadow.camera,{left:-ext,right:ext,top:ext,bottom:-ext,near:1,far:ext*4+100});R3.sun.shadow.camera.updateProjectionMatrix();
  R3.sun.position.set(-ext*.6,ext*1.1,ext*.8);
  applyFloor3();legend3();
}
function legend3(){
  void 0;
  const {eq,cab}=convData();
  $('#leg3').innerHTML=eq.map(e=>`<div><span class="sw" style="background:${e.color};${e.shape==='circle'?'border-radius:50%;width:16px':''}"></span>${esc(e.text)}</div>`).join('')+
    cab.filter(c=>c.kind==='line'||c.kind==='riser').map(c=>c.kind==='riser'?`<div><svg width="24" height="20" viewBox="0 0 32 20" aria-hidden="true">${riserSVG(16,10,'#0f172a','')}</svg>Bajante entre pisos</div>`:`<div><span class="ln" style="height:${c.w}px;background:${c.color}"></span>${esc(c.text)}</div>`).join('')+
    `<div><span class="sw" style="background:#fed7aa"></span>Espacio con rack</div><div><span class="sw" style="background:#94a3b8"></span>Columnas de apoyo</div>`;
}
function applyFloor3(){if(!R3||!R3.FG)return;const all=f3==='all';
  R3.FG.forEach((g,f)=>{g.visible=all||String(f)===f3;});R3.MX.forEach(g=>{g.visible=all||g.userData.fs.has(+f3);});
  R3.gB.visible=all||f3==='1';R3.covs.forEach(c=>c.visible=all||String(c.userData.f)===f3);}
const cam={th:-.55,ph:.95,r:1,tx:0,tz:0},goal={th:-.55,ph:.95,r:1,tx:0,tz:0};
const presets={iso:{th:-.55,ph:.95,r:1.3},top:{th:0,ph:.05,r:1.3},side:{th:0,ph:1.38,r:1.2}};
let curV='iso';
function setView(v){curV=v;Object.assign(goal,presets[v],{tx:0,tz:0});document.querySelectorAll('#vista button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));}
function groundHit(cx,cy){if(!R3)return null;const r=fig.getBoundingClientRect();if(!r.width)return null;
  const nd=new THREE.Vector2(((cx-r.left)/r.width)*2-1,-((cy-r.top)/r.height)*2+1),rc=new THREE.Raycaster();rc.setFromCamera(nd,R3.camera);
  const out=new THREE.Vector3();return rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-(R3.ty||0)),out)?out:null;}
function clampT(){const m=Math.max(40,R3?R3.ext:40)*.75;goal.tx=Math.max(-m,Math.min(m,goal.tx));goal.tz=Math.max(-m,Math.min(m,goal.tz));}
function zoomAt(cx,cy,f){const nr=Math.min(4,Math.max(.12,goal.r*f)),k=nr/goal.r;const h=groundHit(cx,cy);
  if(h){goal.tx+=(h.x-goal.tx)*(1-k);goal.tz+=(h.z-goal.tz)*(1-k);clampT();}goal.r=nr;}
function bind3D(){
  const p3=new Map();let pd=0,pan=null;
  fig.addEventListener('contextmenu',e=>e.preventDefault());
  const onUI=e=>!!e.target.closest('.dock,.fly,.ctxbar');
  fig.addEventListener('pointerdown',e=>{if(onUI(e))return;fig.setPointerCapture(e.pointerId);p3.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(p3.size===2){const [a,b]=[...p3.values()];pd=Math.hypot(a.x-b.x,a.y-b.y);pan={mx:(a.x+b.x)/2,my:(a.y+b.y)/2};}
    else if(e.button===2||e.shiftKey)pan={mx:e.clientX,my:e.clientY};else pan=null;});
  fig.addEventListener('pointermove',e=>{const p=p3.get(e.pointerId);if(!p)return;
    const px=p.x,py=p.y;p.x=e.clientX;p.y=e.clientY;
    let mx=e.clientX,my=e.clientY;
    if(p3.size===2){const [a,b]=[...p3.values()];mx=(a.x+b.x)/2;my=(a.y+b.y)/2;const d=Math.hypot(a.x-b.x,a.y-b.y);if(pd&&d){zoomAt(mx,my,pd/d);pd=d;}}
    if(pan){const h0=groundHit(pan.mx,pan.my),h1=groundHit(mx,my);if(h0&&h1){goal.tx-=h1.x-h0.x;goal.tz-=h1.z-h0.z;clampT();cam.tx=goal.tx;cam.tz=goal.tz;}pan.mx=mx;pan.my=my;return;}
    if(p3.size===1){goal.th-=(e.clientX-px)*.006;goal.ph=Math.min(1.45,Math.max(.05,goal.ph-(e.clientY-py)*.005));}});
  const up=e=>{p3.delete(e.pointerId);if(p3.size<2)pd=0;if(!p3.size)pan=null;else if(p3.size===1){const [q]=[...p3.values()];pan=null;}};
  fig.addEventListener('pointerup',up);fig.addEventListener('pointercancel',up);
  fig.addEventListener('wheel',e=>{if(onUI(e))return;e.preventDefault();zoomAt(e.clientX,e.clientY,e.deltaY>0?1.12:1/1.12);},{passive:false});
  fig.addEventListener('dblclick',e=>{if(!onUI(e))setView(curV);});
  document.querySelectorAll('#vista button').forEach(b=>b.onclick=()=>setView(b.dataset.v));
  $('#tWall').onchange=e=>{const h=e.target.checked?3.1:1.2;R3.walls.forEach(m=>{m.scale.y=h;m.position.y=m.userData.base+h/2;});};
  $('#tCov').onchange=e=>{R3.gCov.visible=e.target.checked;};
  $('#rCov').oninput=e=>{const v=+e.target.value;R3.covs.forEach(c=>c.scale.set(v,v,1));if(!$('#tCov').checked){$('#tCov').checked=true;R3.gCov.visible=true;}};
  new ResizeObserver(size3).observe(fig);
  setView('iso');Object.assign(cam,goal);
}
function size3(){if(!R3)return;const W=fig.clientWidth,H=fig.clientHeight;if(!W||!H)return;R3.renderer.setSize(W,H,false);R3.camera.aspect=W/H;R3.camera.fov=W<600?52:38;R3.camera.updateProjectionMatrix();}
function isDark(){const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches;}
function theme(){if(!R3)return;const d=isDark();R3.ground.material.color.set(d?0x1b2740:0xe2e8f0);R3.gridH.material.color.set(d?0x475569:0x94a3b8);}
new MutationObserver(theme).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',theme);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;let v3=null;
function frame(){
  if(!R3||!R3.run)return;
  v3=v3||new THREE.Vector3();
  const k=reduce?1:.14;for(const key of ['th','ph','r','tx','tz'])cam[key]+=(goal[key]-cam[key])*k;
  const rad=cam.r*Math.max(40,R3.ext)*1.15,s=Math.sin(cam.ph),c=R3.camera;
  const ty=f3==='all'?lvl(Math.max(1,S.floors))/2+1:lvl(+f3)+1;R3.ty=ty;c.position.set(cam.tx+rad*s*Math.sin(cam.th),ty+rad*Math.cos(cam.ph),cam.tz+rad*s*Math.cos(cam.th));c.lookAt(cam.tx,ty,cam.tz);
  R3.renderer.render(R3.scene,c);
  const W=fig.clientWidth,H=fig.clientHeight,on=$('#tLbl').checked;
  for(const l of R3.labels){
    let vis=on&&l.g.visible;
    if(vis){v3.copy(l.pos).project(c);vis=v3.z<1&&v3.z>-1;}
    if(!vis){l.e.style.display='none';continue;}
    l.e.style.display='';l.e.style.transform=`translate(${(v3.x+1)/2*W}px,${(1-v3.y)/2*H}px) translate(-50%,-50%)`;
  }
  requestAnimationFrame(frame);
}

