/* Siglas y palabras técnicas: se tocan y se explican ahí mismo. La lista (window.GLOSAS) la pone cada curso. */
(() => {
  const G = window.GLOSAS || [];
  if (!G.length) return;
  const main = document.querySelector('main');
  if (!main) return;
  const letra = '0-9A-Za-zÁÉÍÓÚÑáéíóúñ';
  const todo = new RegExp('(?<![' + letra + '.,#/_-])(?:' + G.map(g => '(' + g[0] + ')').join('|') + ')(?![' + letra + '_]|[-.,]\\d)', 'g');
  /* dentro de estos no se marca: se dañaría un botón, un enlace, un dibujo o el simulador */
  const NO = 'pre,.plc-barra,.plc-rejilla,a,button,label,legend,select,option,textarea,input,h1,h2,h3,h4,summary,svg,.libre,.lienzo,.consola,.mesa,.paleta,.herramientas,.puertos,.sigla,.sigla-ex';
  const vigia = new MutationObserver(() => marcar());
  const marcar = () => {
    vigia.disconnect();
    let vistas = new Set();
    const w = document.createTreeWalker(main, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT), textos = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      /* cada tema (título) vuelve a marcar la primera vez que aparece */
      if (n.nodeType === 1) { if (n.tagName === 'H2') vistas = new Set(); if (n.classList.contains('sigla')) vistas.add(+n.dataset.g); continue; }
      if (!n.parentElement.closest(NO)) textos.push([n, vistas]);
    }
    for (const [n, ya] of textos) {
      const s = n.nodeValue, partes = []; let desde = 0;
      for (const m of s.matchAll(todo)) {
        const i = m.slice(1).findIndex(x => x !== undefined);
        if (ya.has(i)) continue;
        ya.add(i);
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'sigla'; b.dataset.g = i; b.textContent = m[0]; b.setAttribute('aria-expanded', 'false');
        partes.push(s.slice(desde, m.index), b); desde = m.index + m[0].length;
      }
      if (partes.length) n.replaceWith(...partes, s.slice(desde));
    }
    vigia.observe(main, { childList:true, subtree:true });
  };
  main.addEventListener('click', ev => {
    const b = ev.target.closest('.sigla');
    if (!b) return;
    ev.preventDefault();
    if (b.nextElementSibling && b.nextElementSibling.classList.contains('sigla-ex')) { b.nextElementSibling.remove(); b.setAttribute('aria-expanded', 'false'); return; }
    const ex = document.createElement('span');
    ex.className = 'sigla-ex'; ex.setAttribute('role', 'note');
    ex.textContent = b.textContent + ': ' + G[+b.dataset.g][1];
    b.after(ex); b.setAttribute('aria-expanded', 'true');
  });
  marcar();
})();
