/* ---------- tablero enchufable (residencial): protección por circuito (GFCI) y su dibujo ---------- */
const tbEnch=st=>!!(st&&st.sup&&st.sup.tipo==='ench');
const TB_HUMEDO=/ba[ñn]o|ducha|cocina|lavader|lavadora|exterior|garaj|terraza|patio/i;
/* "diferencial" propio de un breaker GFCI: mismos datos que revisa el cálculo, pero sin aparato aparte */
const tbVrc=d=>({id:'gf'+d.id,v:true,name:'breaker GFCI',ma:30,ll:d.p===2,tri:d.p===3,fa:d.fa||0});
const tbRcTag=(R,c)=>!c.rc?'':c.rc.v?'GFCI':R.rcds.find(r=>r.d===c.rc).tag;
const tbEnchCambios=st=>({gfci:st.devs.filter(d=>d.k==='mcb'&&(d.hum||TB_HUMEDO.test(d.name))),rcd:st.devs.filter(d=>d.k==='rcd')});
function tbAEnch(st){const c=tbEnchCambios(st);c.gfci.forEach(d=>{d.gf=true;});st.devs=st.devs.filter(d=>d.k!=='rcd');const ids=new Set(st.devs.map(d=>d.id));st.rows.forEach(r=>{r.ids=r.ids.filter(i=>ids.has(i));});st.devs.forEach(d=>{d.up='';});st.sup.tipo='ench';}
function tbPedirTipo(tipo){
  if(tipo===(S.sup.tipo||'riel'))return;
  const c=tbEnchCambios(S),L=tipo==='ench'?['El dibujo y la lista de materiales pasan a tablero con breakers enchufables (1 pulgada).',
    c.rcd.length?`Se quitan ${c.rcd.length} diferencial(es) de grupo: en este tablero no se pueden usar.`:'',
    c.gfci.length?'Quedan con breaker GFCI (30 mA): '+c.gfci.map(d=>d.name).join(', ')+'.':'Ningún circuito parece de zona húmeda; márcalo en cada breaker si lo necesita.']
    :['El dibujo y los materiales vuelven a riel DIN.','Los diferenciales de grupo no vuelven solos: agrégalos o usa los botones de arreglo.'];
  const ov=document.createElement('div');ov.className='modal';ov.style.zIndex=90;
  ov.innerHTML=`<div class="card" role="dialog" aria-modal="true" style="max-width:520px;width:100%;max-height:85vh;overflow:auto"><div class="ctitle">CAMBIAR TIPO DE TABLERO</div><ul>${L.filter(Boolean).map(t=>`<li>${esc(t)}</li>`).join('')}</ul><div class="row" style="gap:8px"><button class="btn pri" type="button" data-a="ok">Cambiar</button><button class="btn" type="button" data-a="no">Cancelar</button></div></div>`;
  ov.addEventListener('click',e=>{if(e.target===ov||e.target.dataset.a==='no'){ov.remove();tbPanelFor=null;tbRenderPanel();}else if(e.target.dataset.a==='ok'){ov.remove();if(tipo==='ench')tbAEnch(S);else S.sup.tipo='riel';tbPanelFor=null;commit();toast('Listo. Si no era lo que querías, usa «Deshacer».');}});
  document.body.appendChild(ov);ov.querySelector('[data-a=ok]').focus();}
/* acomodo en los espacios: dos columnas; en cada fila la barra es una fase */
const TBEW=600,TBEH=44,TBEY=190;
function tbEnchSlots(st){const L=st.sup.legs||1,used=[{},{}],pos=[];
  tbOrden(st).filter(d=>d.k==='mcb'||d.k==='spd').forEach(d=>{const n=d.k==='spd'?2:d.p;
    for(let r=0;r<80;r++){let c=-1;for(const k of [0,1]){let libre=true;for(let i=0;i<n;i++)if(used[k][r+i])libre=false;if(libre){c=k;break;}}
      if(c<0||(L>1&&d.k==='mcb'&&n<3&&r%L!==(d.fa||0)%L))continue;for(let i=0;i<n;i++)used[c][r+i]=1;pos.push({d,r,c,n});break;}});
  const filas=Math.max(2,...pos.map(p=>p.r+p.n)),esp=[4,6,8,12,18,24,30,36,42].find(x=>x>=filas*2)||filas*2;
  return {pos,esp,filas:esp/2};}
const tbEnchAlto=st=>TBEY+tbEnchSlots(st).filas*TBEH+70;
const tbEnchDims=st=>({W:TBEW+TBOX*2,H:tbEnchAlto(st)+TBOY+90+tbDirH(st)});
function tbFrontEnch(st,o){
  o=o||{};const S_=tbEnchSlots(st),ph=tbEnchAlto(st),pw=TBEW,mid=pw/2,L=st.sup.legs||1,PL=tbPal(),fc=i=>L>1?tbFaseCol(st.sup,i%L):PL.ph,neu=PL.ne,tie=TBN==='co'?'#22a559':'#e6d11a',yb=TBEY+S_.filas*TBEH;
  const tagOf={};{let n=0;for(const x of tbOrden(st)){if(x.k==='mcb')tagOf[x.id]='Q'+(++n);else if(x.k==='main')tagOf[x.id]='QG';else if(x.k==='spd')tagOf[x.id]='SPD';}}
  const cable=(pts,c,f)=>{const d='M'+pts.map(q=>q.join(' ')).join('L');return `<path d="${d}" fill="none" stroke="#1f2937" stroke-width="4.6" stroke-linejoin="round" opacity=".45"/><path d="${d}" fill="none" stroke="${c}" stroke-width="3.2" stroke-linejoin="round"/>${f?`<path d="${d}" fill="none" stroke="${f}" stroke-width="2" stroke-dasharray="3 5" class="flow" style="animation-duration:.8s"/>`:''}`;};
  let s=TB_DEFS+`<g transform="translate(${TBOX} ${TBOY})"><rect x="0" y="0" width="${pw}" height="${ph}" rx="12" fill="#7d8695" stroke="#4b5563" stroke-width="2"/><rect x="9" y="9" width="${pw-18}" height="${ph-18}" rx="7" fill="url(#tgP)" stroke="#a8a290"/>`;
  /* barras de fase */
  const main=st.devs.find(d=>d.k==='main'),nb=Math.min(L,3),bx=[...Array(nb).keys()].map(i=>mid+(i-(nb-1)/2)*9);
  bx.forEach((x,i)=>{s+=`<rect x="${x-3}" y="${TBEY-22}" width="6" height="${yb-TBEY+26}" rx="2" fill="#b45309" stroke="#78350f" stroke-width=".7"/><rect x="${x-3}" y="${TBEY-22}" width="6" height="8" fill="${fc(i)}"/>`;});
  if(main){const st0=o.state?o.state(main):{},w=tbMods(main)*TBM-3,np=L>2?4:w>TBM?2:1,xs=np>1?[...Array(np).keys()].map(i=>mid-w/2+w*(i+.5)/np):[mid];
    xs.forEach((x,i)=>{const fase=i<nb;s+=cable([[x,-16],[x,30]],fase?fc(i):neu,st0.fl?'#38bdf8':'');if(fase)s+=cable([[x,152],[x,158+i*4],[bx[i],158+i*4],[bx[i],TBEY-20]],fc(i),st0.fl?'#38bdf8':'');});
    s+=tbDevSVG(main,mid-w/2,30,{...st0,sel:o.sel===main.id,noTop:true,tag:undefined})+`<text x="${mid+w/2+10}" y="80" font-size="11" font-weight="800" fill="#0f172a">QG · totalizador</text>`;}
  /* barras de neutro (izquierda) y tierra (derecha) */
  const barra=(x,c,t,txt)=>{s+=`<rect x="${x}" y="${TBEY}" width="16" height="${yb-TBEY}" rx="3" fill="${c}" stroke="#334155"/>`;for(let y=TBEY+10;y<yb-6;y+=14)s+=`<circle cx="${x+8}" cy="${y}" r="3.4" fill="url(#tgS)" stroke="#5b6471" stroke-width=".6"/>`;s+=`<text x="${x+8}" y="${TBEY-6}" text-anchor="middle" font-size="10" font-weight="800" fill="#0f172a">${t}</text>`+cable([[x+8,yb],[x+8,ph+30]],txt,'');};
  barra(22,'#f1f5f9','N',neu);barra(pw-38,tie,'TIERRA',tie);
  /* espacios */
  const usados=[{},{}];S_.pos.forEach(p=>{for(let i=0;i<p.n;i++)usados[p.c][p.r+i]=1;});
  for(let r=0;r<S_.filas;r++)[0,1].forEach(c=>{const y=TBEY+r*TBEH,x=c?mid+18:mid-188;
    if(!usados[c][r])s+=`<rect x="${x}" y="${y+2}" width="170" height="${TBEH-6}" rx="4" fill="none" stroke="#a8a290" stroke-dasharray="3 4"/>`;
    s+=`<text x="${c?x+178:x-8}" y="${y+14}" text-anchor="${c?'start':'end'}" font-size="8" fill="#7b7565">${r*2+c+1}</text>`;});
  const lane=[0,0];
  S_.pos.forEach(p=>{const d=p.d,st0=o.state?o.state(d):{},y=TBEY+p.r*TBEH+2,h=p.n*TBEH-6,x=p.c?mid+18:mid-188,ext=p.c?x+170:x,dir=p.c?1:-1,sel=o.sel===d.id;
    let g=`<g data-d="${d.id}" class="tbd${st0.cls?' '+st0.cls:''}">`;
    for(let i=0;i<p.n;i++){const yy=TBEY+(p.r+i)*TBEH+TBEH/2-1,k=(p.r+i)%nb;g+=`<rect x="${p.c?bx[k]:x+170}" y="${yy-3}" width="${p.c?x-bx[k]:bx[k]-(x+170)}" height="6" fill="${fc(p.r+i)}" stroke="#1f2937" stroke-width=".4"/>`;}
    g+=`<rect x="${x}" y="${y}" width="170" height="${h}" rx="5" fill="#1f2937" stroke="#0b1220" stroke-width="1.2"/>`;
    const my=y+h/2,pos=st0.pos||'on';
    if(d.k==='spd')g+=`<rect x="${x+40}" y="${my-12}" width="90" height="24" rx="3" fill="#b8860b"/><text x="${x+85}" y="${my+4}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">SPD · clase II</text>`;
    else{const kx=p.c?x+22:x+96,on=pos==='on';
      g+=`<rect x="${kx}" y="${my-11}" width="52" height="22" rx="3" fill="#05080f"/><rect x="${kx+((p.c?!on:on)?28:2)}" y="${my-9}" width="22" height="18" rx="2" fill="${pos==='trip'?'#ef4444':'#9aa3b0'}"/>`;
      g+=`<text x="${p.c?x+140:x+30}" y="${my-1}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${d.c}${d.in}</text><text x="${p.c?x+140:x+30}" y="${my+11}" text-anchor="middle" font-size="8" fill="#cbd5e1">${d.p}P · ${String(d.ka).replace('.',',')} kA</text>`;
      if(d.gf)g+=`<circle cx="${p.c?x+92:x+78}" cy="${my-5}" r="6" fill="#f2b705"/><text x="${p.c?x+92:x+78}" y="${my-2}" text-anchor="middle" font-size="7.5" font-weight="800" fill="#3a2a00">T</text><text x="${p.c?x+92:x+78}" y="${my+11}" text-anchor="middle" font-size="7.5" font-weight="800" fill="#f2b705">GFCI</text>`;}
    g+=`<circle cx="${p.c?x+162:x+8}" cy="${my}" r="4.4" fill="url(#tgS)" stroke="#5b6471" stroke-width=".7"/>`;
    if(st0.led)g+=`<circle cx="${p.c?x+162:x+8}" cy="${y+7}" r="3" fill="${st0.led}"/>`;
    if(sel)g+=`<rect x="${x-4}" y="${y-3}" width="178" height="${h+6}" rx="7" fill="none" stroke="#2563eb" stroke-width="2.4" stroke-dasharray="6 4"/>`;
    s+=g+'</g>';
    /* etiqueta y salidas */
    const q=lane[p.c]++,nx=p.c?pw-46-q%12*5:46+q%12*5;
    s+=`<rect x="${p.c?x+172:x-34}" y="${my-7}" width="30" height="14" rx="3" fill="#fff" stroke="#9aa3b0" stroke-width=".7"/><text x="${p.c?x+187:x-19}" y="${my+3.5}" text-anchor="middle" font-size="9" font-weight="800" fill="#0f172a">${tagOf[d.id]}</text>`;
    if(d.k==='mcb'){const fl=st0.fl?(st0.fl==='bad'?'#ef4444':st0.fl==='hot'?'#f59e0b':st0.fl==='spark'?'#fde047':'#38bdf8'):'';
      for(let i=0;i<p.n;i++){const yy=TBEY+(p.r+i)*TBEH+TBEH/2+8+i,lx=nx+dir*i*2;
        s+=cable([[ext-dir*8,p.n>1?yy-8:my],[ext,p.n>1?yy:my+10],[lx,p.n>1?yy:my+10],[lx,ph+30]],fc(p.r+i),fl);}}});
  s+=`<text x="${mid}" y="${ph+44}" text-anchor="middle" font-size="10" font-weight="700" fill="#64748b">↓ a cada circuito: fase, neutro (barra N) y tierra${st.devs.some(d=>d.gf)?' · en los GFCI, el neutro del circuito va al breaker':''}</text>`;
  s+=tbDirSVG(st,pw,ph+56,tagOf)+'</g>';
  const pf='g'+(++tbUid)+'_';return s.replace(/(id="|url\(#)tg/g,'$1'+pf);}
