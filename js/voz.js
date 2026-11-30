/* ---------- instrucciones por voz o texto para el conexionado de rack ---------- */
let cmdDict=null,cmdSample=null,cmdOps=null,cmdListening=false,cmdBase='';
const nrm=t=>String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[¿?¡!"“”]/g,'').replace(/\s+/g,' ').trim();
const NUMW={cero:0,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,diecisiete:17,dieciocho:18,diecinueve:19,veinte:20,veintiuno:21,veintidos:22,veintitres:23,veinticuatro:24,veinticinco:25,veintiseis:26,veintisiete:27,veintiocho:28,veintinueve:29,treinta:30,cuarenta:40,cincuenta:50};
function numWords(t){t=t.replace(/\b(treinta|cuarenta|cincuenta) y (uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)\b/g,(m,a,b)=>String(NUMW[a]+NUMW[b]));
  t=t.replace(/\b(puerto|puertos|patch|p) (un|una)\b/g,'$1 1');return t.replace(/\b[a-z]+\b/g,w=>w in NUMW?String(NUMW[w]):w);}
const cap=t=>t.replace(/\b([a-z])/g,m=>m.toUpperCase());
function cmdTpl(t){const n=(t.match(/(\d+)\s*puertos?/)||[])[1],P=n?+n:0;
  if(/patch/.test(t))return {tpl:P>24?'pp48':'pp24',ports:P||undefined};
  if(/switch|suiche|suich|swich/.test(t)){const poe=/poe/.test(t);return {tpl:poe?(P>8?'swp24':'swp8'):(P>24?'sw48':P>16?'sw24':P>8?'sw16':'sw8'),ports:P||undefined};}
  if(/router|mikrotik|enrutador/.test(t))return {tpl:'router8',ports:P||undefined,name:/mikrotik/.test(t)?'MikroTik':'Router'};
  if(/\bnvr\b|grabador/.test(t))return {tpl:'nvr',ports:P||undefined};
  if(/servidor|server/.test(t))return {tpl:'srv'};
  if(/\bups\b/.test(t))return {tpl:'ups'};
  if(/organizador/.test(t))return {tpl:'org'};
  if(/internet|\bisp\b|modem|operador/.test(t))return {tpl:'isp'};
  if(/access point|\baps?\b|punto de acceso|wifi|antena/.test(t))return {tpl:'ap'};
  if(/camara/.test(t))return {tpl:'cam'};
  if(/telefono/.test(t))return {tpl:'tel'};
  if(/computador|\bpc\b/.test(t))return {tpl:'pc'};
  if(/impresora/.test(t))return {tpl:'prn'};
  if(/punto|toma|oficina|sala|bodega|aula|recepcion/.test(t))return {tpl:'pt'};
  return null;}
function cmdEnd(t){t=t.trim().replace(/^(del|de la|de|desde el|desde la|el|la)\s+/,'');let m=t.match(/^puerto\s*(\d+)\s*(?:del|de la|de|en el|en la|en)?\s*(.+)$/);if(m)return {dev:m[2],port:+m[1]};
  m=t.match(/^(.+?)\s*,?\s*(?:puerto|p)\s*(\d+)$/);if(m)return {dev:m[1],port:+m[2]};
  m=t.match(/^(.*patch(?: panel)?)\s+(\d+)$/);if(m)return {dev:m[1],port:+m[2]};return {dev:t,port:null};}
/* intérprete por reglas: funciona sin IA con frases como "conecta el puerto 3 del router al puerto 1 del switch" */
function cmdRules(text){const ops=[],notes=[];let k=0;
  const parts=numWords(nrm(text)).split(/[.;\n]+|\s+(?:y luego|luego|despues|y despues|tambien|ademas)\s+/).flatMap(p=>p.split(/,\s*(?=(?:y\s+)?(?:conect|agreg|anad|pon|crea|quit|elimin|borr|renombr|desconect|une|mete|el puerto|puerto))|\s+y\s+(?=(?:conect|agreg|anad|pon|crea|quit|elimin|borr|renombr|desconect|une|mete|el puerto|puerto))/)).map(p=>p.trim().replace(/^(y|e|ahora|por favor|bueno|entonces)\s+/,'')).filter(Boolean);
  let lastVerb='';
  for(let p of parts){let m;
    if(/^(el |la )?puerto/.test(p)&&lastVerb==='link')p='conecta '+p;
    if((m=p.match(/^(?:agrega|agregar|agregue|anade|anadir|pon|poner|ponga|crea|crear|mete|meter|instala)\s+(?:un|una|el|la|unos|unas)?\s*(\d+)?\s*(.+)$/))){lastVerb='add';
      const cnt=Math.max(1,Math.min(12,+(m[1]||1))),rest=m[2],tp=cmdTpl(rest);if(!tp){notes.push('No reconocí el equipo en: "'+p+'"');continue;}
      let nm=(rest.match(/(?:llamad[oa]s?|que se llame|de nombre|con nombre|nombre)\s+(.+)$/)||[])[1];
      if(!nm&&tp.tpl==='pt'){const q=rest.replace(/^(de red|punto de red|punto|toma)\s*/,'').replace(/^(punto|de red)\s*/,'');if(q&&!/^\d+$/.test(q))nm=q;}
      for(let i=0;i<cnt;i++){const o={op:'add',ref:'r'+(++k),tpl:tp.tpl};if(tp.ports)o.ports=tp.ports;if(/poe/.test(rest)&&/switch|suich/.test(rest))o.poe='all';
        if(nm)o.name=cap(nm)+(cnt>1?' '+(i+1):'');else if(tp.name)o.name=tp.name;else if(cnt>1&&['ap','cam','pt','tel','pc'].includes(tp.tpl))o.name=(RT[tp.tpl].k==='ap'?'AP':RT[tp.tpl].n)+' '+(i+1);
        ops.push(o);}continue;}
    if(/espejo/.test(p)){let mm=p.match(/(?:del?\s+)?(?:puerto\s+)?(\d+)\s+(?:al|a|hasta el)\s+(?:puerto\s+)?(\d+)\s+(?:del?|de la)\s+(.+?)\s+en espejo\s+(?:al|a la|a|con el|con la|con|hacia el)\s+(.+?)(?:\s+(?:desde|empezando en) el\s+(?:puerto\s+)?(\d+))?$/);
      if(!mm){const m2=p.match(/(?:conecta\s+)?(?:el\s+)?(.+?)\s+(?:del?\s+)?(?:puerto\s+)?(\d+)\s+(?:al|a|hasta el)\s+(\d+)\s+en espejo\s+(?:al|a la|a|con el|con la|con|hacia el)\s+(.+?)(?:\s+(?:desde|empezando en) el\s+(?:puerto\s+)?(\d+))?$/);if(m2)mm=[m2[0],m2[2],m2[3],m2[1],m2[4],m2[5]];}
      if(mm){const dv=mm[3].replace(/^(conecta|conectar|une)\s+/,'');ops.push({op:'mirror',a:{dev:dv,from:+mm[1],to:+mm[2]},b:{dev:mm[4],from:mm[5]?+mm[5]:+mm[1]}});lastVerb='link';continue;}}
    if((m=p.match(/^(?:conecta|conectar|conecte|conectamos|une|unir|enlaza|enlazar|cable)\s+(?:un cable\s+)?(?:de(?:sde)?\s+)?(.+?)\s+(?:al|a la|a|con el|con la|con|hasta el|hasta la|hacia el|hacia la)\s+(.+)$/))){lastVerb='link';
      ops.push({op:'link',a:cmdEnd(m[1]),b:cmdEnd(m[2])});continue;}
    if((m=p.match(/^(?:desconecta|desconectar|quita el cable (?:del?|de la)|quita la conexion (?:del?|de la))\s+(.+)$/))){ops.push({op:'unlink',a:cmdEnd(m[1])});continue;}
    if((m=p.match(/^(?:renombra|renombrar|cambia el nombre (?:del?|de la))\s+(.+?)\s+(?:a|por|como)\s+(.+)$/))){ops.push({op:'rename',dev:m[1],name:cap(m[2])});continue;}
    if((m=p.match(/^(?:quita|quitar|elimina|eliminar|borra|borrar|saca|sacar)\s+(.+)$/))){ops.push({op:'delete',dev:m[1]});continue;}
    notes.push('No entendí: "'+p+'"');}
  return {ops,notes};}
/* busca un equipo por id, por referencia de esta misma instrucción o por nombre aproximado */
function cmdFind(st,spec,refs){if(spec==null)return null;const raw=String(spec);if(refs&&refs.has(raw))return rkDev(st,refs.get(raw));const byId=rkDev(st,raw);if(byId)return byId;
  const s=nrm(raw).replace(/^(el|la|los|las|un|una)\s+/,'');if(!s)return null;const all=st.devs,nm=d=>nrm(d.name);
  let m=all.filter(d=>nm(d)===s);if(m.length)return m[m.length-1];
  m=all.filter(d=>nm(d)&&(nm(d).includes(s)||s.includes(nm(d))));if(m.length)return m.sort((a,b)=>Math.abs(nm(a).length-s.length)-Math.abs(nm(b).length-s.length))[0];
  const kind=(f)=>all.filter(f)[0]||null;
  if(/switch|suich/.test(s)){const r=/poe/.test(s)?kind(d=>d.k==='switch'&&d.poe==='all'):kind(d=>d.k==='switch'&&d.poe!=='all')||kind(d=>d.k==='switch');if(r)return r;}
  if(/router|mikrotik/.test(s)){const r=kind(d=>d.k==='router');if(r)return r;}
  if(/patch/.test(s)){const r=kind(d=>d.k==='patch');if(r)return r;}
  if(/nvr|grabador/.test(s)){const r=kind(d=>d.k==='nvr');if(r)return r;}
  if(/internet|isp|modem/.test(s)){const r=kind(d=>d.k==='ext');if(r)return r;}
  const toks=s.split(' ').filter(w=>w.length>2||/^\d+$/.test(w));const sc=all.map(d=>({d,n:toks.filter(w=>nrm(d.name+' '+(d.sub||'')).split(' ').includes(w)).length})).filter(o=>o.n>0).sort((a,b)=>b.n-a.n);
  return sc.length&&(sc.length===1||sc[0].n>sc[1].n)?sc[0].d:null;}
function cmdAutoType(A,pa,B,pb){if(isPoePort(A,pa)||isPoePort(B,pb))return 'poe';if(A.k==='ext'||B.k==='ext'||A.k==='server'||B.k==='server')return 'otr';return 'dat';}
/* ejecuta las operaciones sobre un estado; live=true las aplica de verdad (con ubicación en el diagrama) */
function cmdRun(st,ops,live){const refs=new Map(),res=[];const F=v=>cmdFind(st,v,refs);
  ops.forEach((o,i)=>{const r={txt:'',err:''};res.push(r);try{
    if(o.op==='add'){const tpl=RT[o.tpl]?o.tpl:'otro',d=rackDev(tpl,0,0);if(o.name)d.name=String(o.name).slice(0,60);if(o.sub!=null&&o.sub!=='')d.sub=String(o.sub).slice(0,60);
      if(Number.isFinite(+o.ports)&&+o.ports>0&&(isCard(d)||+o.ports>1))d.ports=Math.max(1,Math.min(96,Math.round(+o.ports)));
      if(o.poe==='all'||o.poe==='todos')d.poe='all';else if(Array.isArray(o.poe))d.poe=o.poe.map(Number).filter(p=>p>=1&&p<=d.ports);
      if(d.k==='point'&&!o.name){d.name='Punto '+(st.devs.filter(x=>x.k==='point').length+1);d.sub='';}
      st.devs.push(d);refs.set(String(o.ref||('#'+i)),d.id);if(live&&st.meta.auto==='0')rkPlaceNew(st,d);
      r.txt=`Agregar ${d.name}${d.sub?' · '+d.sub:''}${d.ports>1&&!/puerto/i.test(d.sub)?` (${d.ports} puertos${d.poe==='all'?', PoE':''})`:''}`;return;}
    if(o.op==='link'){const a=o.a||{},b=o.b||{},A=F(a.dev),B=F(b.dev);r.txt=`Conectar ${A?A.name:'"'+(a.dev||'?')+'"'}${a.port?' · P'+a.port:''} ↔ ${B?B.name:'"'+(b.dev||'?')+'"'}${b.port?' · P'+b.port:''}`;
      if(!A||!B){r.err=`no encontré ${!A?'"'+(a.dev||'?')+'"':'"'+(b.dev||'?')+'"'}`;return;}if(A===B){r.err='es el mismo equipo';return;}
      const pick=(D,p)=>{if(p)return +p;if(D.ports===1)return 1;for(let k=1;k<=D.ports;k++)if(!linksAt(st,D,k).length)return k;return 0;};
      const pa=pick(A,a.port),pb=pick(B,b.port);r.txt=`Conectar ${devName(A,pa||'?')} ↔ ${devName(B,pb||'?')}`+((!a.port&&A.ports>1)||(!b.port&&B.ports>1)?' (primer puerto libre)':'');
      for(const [D,p] of [[A,pa],[B,pb]]){if(!p){r.err=`${D.name} no tiene puertos libres`;return;}if(p<1||p>D.ports){r.err=`${D.name} no tiene puerto ${p} (tiene ${D.ports})`;return;}if(linksAt(st,D,p).length>=maxPerPort(D)){r.err=`${devName(D,p)} ya está ocupado`;return;}}
      if(st.links.some(l=>(l.a.d===A.id&&l.a.p===pa&&l.b.d===B.id&&l.b.p===pb)||(l.b.d===A.id&&l.b.p===pa&&l.a.d===B.id&&l.a.p===pb))){r.err='ya estaban conectados';return;}
      st.links.push({id:uid(),a:{d:A.id,p:pa},b:{d:B.id,p:pb},t:LT[o.type]?o.type:cmdAutoType(A,pa,B,pb),vlan:'',label:'',notes:'',my:null});return;}
    if(o.op==='unlink'){const a=o.a||{},A=F(a.dev);r.txt=`Desconectar ${A?devName(A,a.port||1):'"'+(a.dev||'?')+'"'}`;if(!A){r.err='no encontré el equipo';return;}
      const p=a.port?+a.port:(A.ports===1?1:0),n0=st.links.length;st.links=st.links.filter(l=>!((l.a.d===A.id&&(!p||l.a.p===p))||(l.b.d===A.id&&(!p||l.b.p===p))));if(st.links.length===n0)r.err='no tenía cables';return;}
    if(o.op==='delete'){const A=F(o.dev);r.txt=`Eliminar ${A?A.name:'"'+(o.dev||'?')+'"'}`;if(!A){r.err='no encontré el equipo';return;}st.devs=st.devs.filter(d=>d!==A);st.links=st.links.filter(l=>l.a.d!==A.id&&l.b.d!==A.id);return;}
    if(o.op==='rename'){const A=F(o.dev);r.txt=`Renombrar ${A?A.name:'"'+(o.dev||'?')+'"'} → ${o.name||''}`;if(!A||!o.name){r.err=!A?'no encontré el equipo':'falta el nombre nuevo';return;}A.name=String(o.name).slice(0,60);return;}
    if(o.op==='set'){const A=F(o.dev);r.txt=`Cambiar ${A?A.name:'"'+(o.dev||'?')+'"'}${o.ports?': '+o.ports+' puertos':''}${o.poe?' · PoE':''}${o.sub?' · '+o.sub:''}`;if(!A){r.err='no encontré el equipo';return;}
      if(Number.isFinite(+o.ports)&&+o.ports>0){const n=Math.max(1,Math.min(96,Math.round(+o.ports)));A.ports=n;st.links=st.links.filter(l=>!((l.a.d===A.id&&l.a.p>n)||(l.b.d===A.id&&l.b.p>n)));}
      if(o.poe==='all'||o.poe==='todos')A.poe='all';else if(Array.isArray(o.poe))A.poe=o.poe.map(Number).filter(p=>p>=1&&p<=A.ports);if(o.sub)A.sub=String(o.sub).slice(0,60);return;}
    if(o.op==='mirror'){const a=o.a||{},b=o.b||{},A=F(a.dev),B=F(b.dev),f=Math.round(+a.from||1),t=Math.round(+a.to||f),c=Math.round(+b.from||f);
      r.txt=`Conectar en espejo ${A?A.name:'"'+(a.dev||'?')+'"'} P${f}–P${t} → ${B?B.name:'"'+(b.dev||'?')+'"'} desde P${c}`;
      if(!A||!B){r.err='no encontré el equipo';return;}if(A===B){r.err='es el mismo equipo';return;}if(t<f||f<1||t>A.ports){r.err=`${A.name} tiene ${A.ports} puertos`;return;}
      const m=rkMirror(st,A,f,t,B,c);if(!m.ok){r.err=m.skip[0]||'no se conectó nada';return;}if(m.skip.length)r.txt+=` (se saltan ${m.skip.length})`;return;}
    if(o.op==='label'){const A=F(o.dev),p=Math.round(+o.port||0);r.txt=`Puerto ${p||'?'} de ${A?A.name:'"'+(o.dev||'?')+'"'}:${o.name?' '+o.name:''}${o.sector?' · '+o.sector:''}${o.status&&PST[o.status]?' · '+PST[o.status]:''}`;
      if(!A){r.err='no encontré el equipo';return;}if(!(p>=1&&p<=A.ports)){r.err=`${A.name} no tiene puerto ${p}`;return;}
      const patch={};if(o.name!=null)patch.n=String(o.name).slice(0,40);if(o.status!=null&&PST[o.status]!==undefined)patch.st=o.status;
      if(o.sector){const nm=String(o.sector).slice(0,40);let x=(st.sectors||[]).find(z=>nrm(z.name)===nrm(nm));if(!x){x={id:uid(),name:nm,c1:SECPAL[(st.sectors||[]).length%SECPAL.length],c2:''};st.sectors=[...(st.sectors||[]),x];}patch.s=x.id;}
      setPI(A,p,patch);return;}
    r.txt='Operación desconocida';r.err='no se puede aplicar';}catch(e){r.err='no se pudo aplicar';}});
  if(live){if(st.meta.auto!=='0')rkArrange(st);else rkLanes(st);}
  return res;}
/* pide a Claude que traduzca la instrucción a operaciones */
async function cmdAsk(text){const devs=S.devs.map(d=>({id:d.id,nombre:d.name,desc:d.sub,tipo:d.k,puertos:d.ports,poe:d.poe==='all'?'todos':(d.poe||[]).join(',')}));
  const links=S.links.map(l=>{const A=rkDev(S,l.a.d),B=rkDev(S,l.b.d);return A&&B?`${A.name} [${A.id}] P${l.a.p} <-> ${B.name} [${B.id}] P${l.b.p}`:'';}).filter(Boolean);
  const tpls=Object.entries(RT).map(([k,t])=>`${k}: ${t.n}${t.s?' ('+t.s+')':''}, ${t.ports} puertos`).join('\n');
  const prompt=`Eres el intérprete de instrucciones de un editor de diagramas de conexionado de rack de red. Convierte la instrucción del usuario (dictada por voz en español; puede traer errores de transcripción, números en palabras o muletillas) en operaciones JSON.

EQUIPOS ACTUALES (refiérete a ellos por su "id"):
${JSON.stringify(devs)}

CONEXIONES ACTUALES:
${links.join('\n')||'(ninguna)'}

PLANTILLAS PARA EQUIPOS NUEVOS (campo "tpl"):
${tpls}

Responde SOLO con un objeto JSON: {"ops":[...],"notas":["..."]}
Operaciones:
- {"op":"add","ref":"n1","tpl":"sw8","name":"Switch PoE","sub":"descripción corta","ports":8,"poe":"all"} (ref: nombre corto único para usar en operaciones siguientes; name, sub, ports y poe opcionales; poe puede ser "all", una lista de puertos o [])
- {"op":"link","a":{"dev":"<id o ref>","port":3},"b":{"dev":"<id o ref>","port":1},"type":null} (type: "dat","poe","fo","otr" o null = automático)
- {"op":"unlink","a":{"dev":"<id o ref>","port":3}}
- {"op":"delete","dev":"<id>"}
- {"op":"rename","dev":"<id o ref>","name":"Nuevo nombre"}
- {"op":"set","dev":"<id o ref>","ports":24,"poe":"all","sub":"..."}
- {"op":"mirror","a":{"dev":"<id o ref>","from":1,"to":14},"b":{"dev":"<id o ref>","from":1}} (conexión "en espejo": puertos from..to de a con los puertos seguidos de b desde su "from")
- {"op":"label","dev":"<id o ref>","port":5,"name":"B6D13","sector":"Sala de maestros","status":""} (etiqueta, sector y estado de un puerto; status: "" funciona, "mal" mal ponchado, "dan" dañado, "nf" no encontrado, "vac" vacío o sobrante; omite los campos que no se mencionen)
SECTORES EXISTENTES: ${JSON.stringify((S.sectors||[]).map(x=>x.name))}
Reglas: puntos de red, AP, cámaras, teléfonos, PC e impresoras tienen 1 puerto (port 1). "patch 7" o "punto 7 del patch" es el puerto 7 del patch panel. Si no dice el puerto de un switch o router, deja port en null (la app usa el primer puerto libre). Si pide varios equipos iguales ("3 access point"), crea una operación add por cada uno con nombres numerados (AP1, AP2…) si no da nombres. Usa el nombre que el usuario diga para los equipos nuevos. No inventes conexiones que no pidió. Si algo es ambiguo, elige lo más razonable y explícalo en "notas" (español, breve). Si no entiendes una parte, ponla en "notas".

INSTRUCCIÓN DEL USUARIO:
"""${text.slice(0,4000)}"""`;
  return await cmdSample.json(prompt,{modelTier:'default'});}
function cmdSan(v){const ops=(v&&Array.isArray(v.ops)?v.ops:[]).filter(o=>o&&typeof o==='object'&&typeof o.op==='string').slice(0,200);const notes=(v&&(v.notas||v.notes)||[]).filter(x=>typeof x==='string').slice(0,20);return {ops,notes};}
function cmdShow(r,src){cmdOps=r.ops;const sim=JSON.parse(JSON.stringify(S)),res=cmdRun(sim,r.ops,false),out=$('#cmdOut');
  if(!r.ops.length){out.innerHTML=`<div class="pmsg warn">No encontré cambios para hacer.${r.notes.length?'':' Prueba con frases como "conecta el puerto 3 del router al puerto 1 del switch".'}</div>`+(r.notes.length?`<ul style="margin:6px 0 0;padding-left:18px;font-size:13px;color:#475569">${r.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`:'');$('#cmdApply').disabled=true;return;}
  out.innerHTML=`<div style="font-size:13px;color:#475569;margin-bottom:6px">${esc(src)} Revisa la lista y desmarca lo que no quieras antes de aplicar:</div><div style="display:flex;flex-direction:column;gap:6px">`+
    res.map((x,i)=>`<label style="flex-direction:row;align-items:flex-start;gap:8px;font-weight:500;color:#0f172a"><input type="checkbox" data-i="${i}" style="width:20px;height:20px;min-height:0;flex:none;margin-top:1px"${x.err?'':' checked'}><span>${esc(x.txt)}${x.err?` <b style="color:#991b1b">— ${esc(x.err)}</b>`:''}</span></label>`).join('')+'</div>'+
    (r.notes.length?`<div style="margin-top:8px;font-size:13px;color:#475569"><b>Notas:</b><ul style="margin:4px 0 0;padding-left:18px">${r.notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></div>`:'');
  $('#cmdApply').disabled=!res.some(x=>!x.err);}
function cmdOpen(){if(S.kind!=='rack')return;$('#cmdModal').hidden=false;$('#cmdSt').textContent=cmdSample?'':'Se interpreta con reglas (sin IA): usa frases como las del ejemplo.';$('#cmdTxt').focus();}
function cmdCloseM(){if(cmdListening&&cmdDict)cmdDict.stop().catch(()=>{});$('#cmdModal').hidden=true;}
$('#rCmd').onclick=cmdOpen;$('#cmdClose').onclick=cmdCloseM;
$('#cmdModal').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();cmdCloseM();}});
$('#cmdMic').onclick=()=>{if(!cmdDict)return;if(cmdListening){cmdDict.stop().catch(()=>{});return;}
  const v=$('#cmdTxt').value;cmdBase=v&&!/\s$/.test(v)?v+' ':v;
  cmdDict.start().catch(e=>{const c=e&&(e.code||e.message);if(c==='not_granted'){$('#cmdMic').hidden=true;$('#cmdSt').textContent='No se dio permiso al micrófono. Puedes escribir las instrucciones.';}else $('#cmdSt').textContent='No se pudo iniciar el micrófono. Intenta de nuevo o escribe.';});};
$('#cmdGo').onclick=async()=>{const text=$('#cmdTxt').value.trim();if(!text){$('#cmdSt').textContent='Escribe o dicta primero las instrucciones.';return;}
  if(cmdListening&&cmdDict){try{await cmdDict.stop();}catch(e){}}
  const go=$('#cmdGo');go.disabled=true;$('#cmdApply').disabled=true;
  if(cmdSample){$('#cmdSt').textContent='Interpretando con Claude…';
    try{const r=cmdSan(await cmdAsk(text));$('#cmdSt').textContent='';cmdShow(r,'Esto es lo que entendí.');go.disabled=false;return;}
    catch(e){const c=e&&e.code;if(c==='not_granted')cmdSample=null;$('#cmdSt').textContent=c==='rate_limited'?'Claude está ocupado; usé el intérprete por reglas.':'No pude usar a Claude; usé el intérprete por reglas.';}}
  cmdShow(cmdRules(text),'Esto es lo que entendí (intérprete por reglas).');go.disabled=false;};
$('#cmdApply').onclick=()=>{if(!cmdOps)return;const on=[...$('#cmdOut').querySelectorAll('input[data-i]')].filter(c=>c.checked).map(c=>cmdOps[+c.dataset.i]);if(!on.length)return;
  const res=cmdRun(S,on,true),ok=res.filter(r=>!r.err).length,bad=res.filter(r=>r.err);
  rsel=null;commit();rFit();$('#cmdModal').hidden=true;$('#cmdTxt').value='';$('#cmdOut').innerHTML='';cmdOps=null;
  $('#rHint').textContent=`Listo: apliqué ${ok} cambio${ok===1?'':'s'} desde tus instrucciones.`+(bad.length?` No se pudo: ${bad.map(r=>r.txt+' ('+r.err+')').join('; ')}.`:'')+' Puedes deshacerlo con Deshacer.';};
