/* guarda el mini curso para estudiar sin internet; primero intenta la red */
const C='curso-v1';
const F=['./','index.html','curso.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','../estilos.css','../js/tablero-calculo.js','../js/tablero-mando.js','../js/tablero-aprende.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('curso-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));}return r;}).catch(()=>caches.open(C).then(c=>c.match(e.request,{ignoreSearch:true})).then(m=>m||Response.error())));});
