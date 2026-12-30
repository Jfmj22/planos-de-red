/* mini curso: lo mínimo que esperan las lecciones y el simulador del tablero, sin proyectos */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const num=(v,d)=>{v=Number(v);return Number.isFinite(v)?v:d;};
const str=(v,d,n)=>typeof v==='string'?v.slice(0,n):d;
const S={kind:'tablero',mando:[],devs:[],sup:{v:220,legs:3,temp:30,norma:'ntc'}},curId='curso';
const toast=()=>{},commit=()=>{};
function cursoInicia(){
  const ruta=()=>{const sim=location.hash==='#p-curso-m'&&!!mdDemo;
    $('#vMando').hidden=!sim;$('#vAprende').hidden=sim;
    if(sim)mdRender();else{mdDemo=null;mdReinicia();apRender();}
    scrollTo(0,0);};
  addEventListener('hashchange',ruta);
  $('#mdBody').addEventListener('click',e=>{if(e.target.closest('#mdSalir'))location.hash='#p-curso-a';});
  ruta();
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});}
