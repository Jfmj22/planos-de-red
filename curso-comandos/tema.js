/* Botón de modo claro u oscuro. Sin elección guardada, sigue al equipo. */
(() => {
const CLAVE = 'academia-tema', raiz = document.documentElement, sistema = matchMedia('(prefers-color-scheme: dark)');
let elegido = null;
try { elegido = localStorage.getItem(CLAVE); } catch (e) {}
const boton = document.getElementById('tema');
const oscuro = () => elegido ? elegido === 'dark' : sistema.matches;
const pintar = () => {
  if (elegido) raiz.dataset.theme = elegido;
  const texto = oscuro() ? 'Modo claro' : 'Modo oscuro';
  boton.innerHTML = (oscuro() ? '☀️' : '🌙') + '<span class="largo"> ' + texto + '</span>';
  boton.title = texto; boton.setAttribute('aria-label', texto);
};
boton.onclick = () => {
  elegido = oscuro() ? 'light' : 'dark';
  try { localStorage.setItem(CLAVE, elegido); } catch (e) {}
  pintar();
};
sistema.addEventListener('change', pintar);
pintar();
})();

/* Aviso en módulos y laboratorios que nombran puertos: en el simulador se llaman distinto */
(() => {
const main = document.querySelector('main'), PUERTO = /\b(fa\d\/\d+|g\d\/\d+|ether\d+)/i;
const poner = () => {
  if (!/^#(m-|guias)/.test(location.hash) || main.querySelector('.nota-puertos') || !PUERTO.test(main.textContent)) return;
  const titulo = main.querySelector('h1');
  if (titulo) titulo.insertAdjacentHTML('afterend', `<div class="nota-puertos simple"><p><b>🔌 Ojo con los nombres de puerto.</b> Cambian según el equipo: los que ves aquí son de ejemplo de equipos reales. <b>Si lo haces en el simulador de la academia</b>, usa estos:</p>
  <ul><li><b>Cisco:</b> switch <code>g0/1</code> a <code>g0/8</code> (no tiene <code>fa</code>); router <code>g0/0</code> a <code>g0/3</code>.</li><li><b>Huawei:</b> switch <code>g0/0/1</code> a <code>g0/0/8</code>; router <code>g0/0/0</code> a <code>g0/0/3</code>.</li><li><b>MikroTik:</b> switch <code>ether1</code> a <code>ether8</code>; router <code>ether1</code> a <code>ether5</code>.</li></ul>
  <p>Escribe siempre el puerto <b>donde quedó tu cable</b>: se lee en el mapa. Ejemplo: si aquí dice <code>g0/24</code> y tu cable quedó en <code>g0/3</code>, escribe <code>g0/3</code>.</p></div>`);
};
new MutationObserver(poner).observe(main, { childList:true, subtree:true });
poner();
})();

/* Libreta de cálculos: flota sobre los laboratorios y el simulador, aparte de la consola */
(() => {
const CLAVE = 'academia-libreta', caja = document.createElement('div');
caja.id = 'libreta';
caja.innerHTML = '<div id="lib-panel" hidden><p><b>Libreta de cálculos</b><button type="button" id="lib-cerrar">Cerrar</button></p><textarea id="lib-texto" rows="6" aria-label="Libreta de cálculos" placeholder="Anota aquí tus cuentas: IP, máscaras, saltos de subred…"></textarea></div><button type="button" id="lib-abrir" class="btn">📝 Libreta</button>';
document.body.append(caja);
const propio = (window.CURSOS || [])[0]; if (propio && propio.libreta) caja.querySelector('textarea').placeholder = propio.libreta;
const $ = s => caja.querySelector(s), panel = $('#lib-panel'), texto = $('#lib-texto'), abrir = $('#lib-abrir');
try { texto.value = localStorage.getItem(CLAVE) || ''; } catch (e) {}
texto.oninput = () => { try { localStorage.setItem(CLAVE, texto.value); } catch (e) {} };
const ver = si => { panel.hidden = !si; abrir.hidden = si; };
abrir.onclick = () => ver(true);
$('#lib-cerrar').onclick = () => ver(false);
/* solo aparece donde se practica */
const donde = () => { const si = /^#(guias|simulador)/.test(location.hash); caja.hidden = !si; document.body.classList.toggle('con-libreta', si); };
addEventListener('hashchange', donde);
donde();
})();
