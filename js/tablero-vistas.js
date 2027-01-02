/* ---------- otras formas de ver el plano: símbolos, equipos dibujados e isométrica (3D) ---------- */
const PL_VISTAS={color:'Colores',simbolos:'Símbolos',equipos:'Equipos',iso:'3D'};
const PL_NOM={toma:'Tomacorriente',luz:'Bombillo',int:'Interruptor',conm:'Conmutable',equipo:'Equipo fijo'};
const plZ=(C,p)=>p===C.tb?PL_HTAB:PL_T[p.t].h==null?C.alt:Math.min(C.alt,PL_T[p.t].h);
/* dibujo de un punto centrado en (x,y), según la vista */
function plIcono(t,x,y,c,vista){const g=b=>`<g transform="translate(${x} ${y})">${b}</g>`;
  if(vista==='simbolos'){const K='#0f172a',base=`<circle r="19" fill="#fff" stroke="${K}" stroke-width="4"/>`;
    return g(t==='toma'?base+`<path d="M-7 -12v24M7 -12v24M19 0h14" stroke="${K}" stroke-width="4" fill="none"/>`
      :t==='luz'?base+`<path d="M-13 -13L13 13M13 -13L-13 13" stroke="${K}" stroke-width="4"/>`
      :t==='equipo'?`<rect x="-19" y="-19" width="38" height="38" fill="#fff" stroke="${K}" stroke-width="4"/><text y="8" text-anchor="middle" font-size="22" font-weight="700" fill="${K}">E</text>`
      :`<circle r="9" fill="${K}"/><path d="M6 -6L26 -26l10 8" stroke="${K}" stroke-width="4" fill="none"/>${t==='conm'?`<path d="M-6 6L-26 26l-10 -8" stroke="${K}" stroke-width="4" fill="none"/>`:''}`);}
  if(vista==='equipos'||vista==='iso'){const placa=`<rect x="-19" y="-25" width="38" height="50" rx="6" fill="#f8fafc" stroke="${c}" stroke-width="4"/>`;
    return g(t==='toma'?placa+[-11,11].map(k=>`<rect x="-11" y="${k-8}" width="22" height="16" rx="5" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.5"/><path d="M-5 ${k-4}v6M5 ${k-4}v6" stroke="#0f172a" stroke-width="3"/><circle cy="${k+4}" r="2.2" fill="#0f172a"/>`).join('')
      :t==='luz'?`<circle r="36" fill="#fde047" opacity=".3"/><path d="M0 -24a18 18 0 0 1 10 33v5h-20v-5A18 18 0 0 1 0 -24z" fill="#fef08a" stroke="${c}" stroke-width="4"/><rect x="-9" y="14" width="18" height="12" rx="3" fill="#94a3b8"/>`
      :t==='equipo'?`<rect x="-24" y="-22" width="48" height="18" rx="8" fill="#e2e8f0" stroke="${c}" stroke-width="4"/><path d="M-14 4l-4 16M0 4v18M14 4l4 16" stroke="#0ea5e9" stroke-width="4" stroke-linecap="round"/>`
      :placa+`<rect x="-9" y="-15" width="18" height="30" rx="3" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/><path d="M-9 0h18" stroke="#64748b" stroke-width="2"/>${t==='conm'?'<text y="-2" text-anchor="middle" font-size="12" font-weight="700" fill="#0f172a">3</text>':''}`);}
  return g(`<circle r="21" fill="${t==='luz'?'#fef08a':'#fff'}" stroke="${c}" stroke-width="6"/><text y="8" text-anchor="middle" font-size="23" font-weight="700" fill="#0f172a">${PL_T[t].s}</text>`);}
/* vista 3D: se ve por dónde sube, corre y baja cada cable */
function plIso(st,o){const C=st.casa,R=plRutas(st),S3=100,cx=Math.cos(Math.PI/6),sy=.5,alto=C.alt+.2,base=f=>(f||0)*alto;
  const P=(x,y,z)=>[(x-y)*cx*S3,((x+y)*sy-z)*S3],pt=(...a)=>P(...a).map(v=>v.toFixed(1)).join(' ');
  const cuad=(x,y,w,h,z)=>`M${pt(x,y,z)}L${pt(x+w,y,z)}L${pt(x+w,y+h,z)}L${pt(x,y+h,z)}Z`;
  const col={};R.forEach(r=>{col[r.d.id]=r;});let s='';
  /* piso por piso, de abajo hacia arriba: placa, cuartos, cables y aparatos */
  for(let f=0;f<C.pisos;f++){const z0=base(f),z1=z0+C.alt;
    s+=`<path d="${cuad(0,0,C.w,C.h,z0)}" fill="#f1f5f9" fill-opacity="${f?.55:1}" stroke="#334155" stroke-width="4"/>`;
    for(const r of C.rooms.filter(r=>(r.f||0)===f)){const m=P(r.x+r.w/2,r.y+r.h/2,z0);
      s+=`<path d="${cuad(r.x,r.y,r.w,r.h,z0)}" fill="#fff" fill-opacity="${f?.4:1}" stroke="#64748b" stroke-width="5"/><path d="${cuad(r.x,r.y,r.w,r.h,z1)}" fill="none" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="8 8"/>`;
      s+=[[r.x,r.y],[r.x+r.w,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].map(([x,y])=>`<path d="M${pt(x,y,z0)}L${pt(x,y,z1)}" stroke="#cbd5e1" stroke-width="2"/>`).join('');
      s+=`<text x="${m[0]}" y="${m[1]}" text-anchor="middle" font-size="26" font-weight="700" fill="#94a3b8">${esc(r.n)}</text>`;}
    if(C.pisos>1){const m=P(0,C.h,z0);s+=`<text x="${m[0]-20}" y="${m[1]}" text-anchor="end" font-size="34" font-weight="700" fill="#0f172a">Piso ${f+1}</text>`;}
    for(const r of R){if(!r.n)continue;const op=o.solo&&o.solo!==r.d.id?.12:1;
      for(const t of r.tramos){const a=t.a,b=t.b;if(Math.max(a.f||0,b.f||0)!==f)continue;
        const za=base(a.f)+(t.bajo?0:C.alt),zb=base(b.f)+(t.bajo?0:C.alt);
        s+=`<path d="M${pt(a.x,a.y,base(a.f)+plZ(C,a))}L${pt(a.x,a.y,za)}L${pt(b.x,a.y,za)}L${pt(b.x,b.y,za)}L${pt(b.x,b.y,zb)}L${pt(b.x,b.y,base(b.f)+plZ(C,b))}" fill="none" stroke="${r.col}" stroke-width="5" stroke-linejoin="round" opacity="${op}"/>`;}}
    for(const p of C.pts.filter(p=>(p.f||0)===f).sort((a,b)=>a.x+a.y-b.x-b.y)){const r=col[p.c],c=r?r.col:'#94a3b8',[x,y]=P(p.x,p.y,z0+plZ(C,p)),op=o.solo&&o.solo!==p.c?.15:1;
      s+=`<g opacity="${op}">${plIcono(p.t,x.toFixed(1),y.toFixed(1),c,'iso')}<text x="${x}" y="${y+48}" text-anchor="middle" font-size="22" font-weight="700" fill="${c}" stroke="#fff" stroke-width="6" paint-order="stroke">${r?r.tag:'?'}</text></g>`;}
    if((C.tb.f||0)===f){const [x,y]=P(C.tb.x,C.tb.y,z0+PL_HTAB);s+=`<rect x="${x-34}" y="${y-30}" width="68" height="60" rx="6" fill="#0f172a" stroke="#fff" stroke-width="4"/><text x="${x}" y="${y+8}" text-anchor="middle" font-size="22" font-weight="700" fill="#fff">TAB</text>`;}}
  const x0=-C.h*cx*S3-(C.pisos>1?190:60),x1=C.w*cx*S3+60,y0=-(base(C.pisos-1)+C.alt)*S3-60,y1=(C.w+C.h)*sy*S3+70;
  return {s,vb:`${x0} ${y0} ${x1-x0} ${y1-y0}`};}
