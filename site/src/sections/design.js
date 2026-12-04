// Designs: página das pranchas de marca (Brand Project), um <dialog> em tela cheia que abre só pelo menu
// (ou por /#designs). Não entra na rolagem do site. Cada prancha sai de src/designs.js.
import { gsap } from 'gsap';
import { $, $$ } from '../core/dom.js';
import { reduced, lenis } from '../core/motion.js';
import { t } from '../core/i18n.js';
import { personaMarkup, createPersona } from '../persona/persona.js';
import { DESIGNS } from '../designs.js';

const markGt = () => `
  <figure class="bp__tile bp__tile--mark"><figcaption>${t('marca', 'mark')}</figcaption>
    <div class="bp__mark"><svg class="bp__orbit" viewBox="-120 -40 240 80" aria-hidden="true"><ellipse rx="112" ry="26" transform="rotate(-10)"/></svg><span aria-hidden="true">gt</span></div></figure>
  <figure class="bp__tile bp__tile--inv"><figcaption>${t('marca no carmim', 'mark on carmine')}</figcaption>
    <div class="bp__mark bp__mark--inv"><span aria-hidden="true">gt</span></div></figure>`;
const markImg = (d) => `
  <figure class="bp__tile bp__tile--mark bp__tile--wide"><figcaption>${t('marca', 'mark')}</figcaption>
    <div class="bp__mark"><img src="${d.mark}" alt="${t('Marca de', 'Mark of')} ${d.name}"></div></figure>`;

function board(d) {
  return `
    <header class="board__head">
      <h3 class="board__name" tabindex="-1">${d.name}</h3>
      <p class="board__meta">${d.kind}, ${d.year}</p>
      <p class="board__lead">${d.lead}</p>
    </header>
    <div class="bp${d.faces ? '' : ' bp--nofaces'}">
      ${d.mark === 'gt' ? markGt() : markImg(d)}
      <figure class="bp__tile bp__tile--pal"><figcaption>${t('paleta', 'palette')}</figcaption>
        <ul class="bp__pal">${d.palette.map(([name, hex, css]) => `<li style="--c:${css || hex}"><b>${name}</b> ${hex}</li>`).join('')}</ul></figure>
      <figure class="bp__tile bp__tile--type"><figcaption>${t('tipografia', 'type')}</figcaption>
        <div class="bp__type">${d.type.map(([fam, use, style]) => `<p><span class="bp__aa${style === 'goth' ? ' bp__aa--goth' : ''}" aria-hidden="true">Aa</span>${fam} <small>${use}</small></p>`).join('')}</div></figure>
      ${d.faces ? `<figure class="bp__tile bp__tile--per"><figcaption>${t(`persona, ${d.faces.length} caras do rig`, `persona, ${d.faces.length} faces of the rig`)}</figcaption><div class="bp__per" data-faces></div></figure>` : ''}
      ${d.posters.map(([src, line], i) => `<figure class="bp__tile bp__tile--p${i + 1}"><figcaption>${t('cartaz', 'poster')}</figcaption>
        <div class="bp__poster"><img src="${src}" alt="" loading="lazy"><p>${line}</p><span aria-hidden="true">gt</span></div></figure>`).join('')}
    </div>`;
}

// persona parada (é uma prancha): uma cara por expressão do rig; o hover sorri
function mountFaces(box, faces) {
  box.innerHTML = faces.map(() => '<span class="bp__face"></span>').join('');
  [...box.children].forEach((el, i) => {
    el.innerHTML = personaMarkup();
    const p = createPersona($('.persona', el), { interactive: false });
    p.pause();
    p.setFace(faces[i], 0);
    if (reduced) return;
    el.addEventListener('pointerenter', () => p.setFace('happy', 0.25));
    el.addEventListener('pointerleave', () => p.setFace(faces[i], 0.3));
  });
}

export function initDesign() {
  const dlg = $('#designs'), index = $('[data-designs-index]', dlg), host = $('[data-designs-board]', dlg);
  let at = -1;

  const show = (i, focus) => {
    if (i === at) return;
    at = i;
    const d = DESIGNS[i];
    host.innerHTML = board(d);
    const faces = $('[data-faces]', host);
    if (faces) mountFaces(faces, d.faces);
    $$('button', index).forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
    if (focus) $('.board__name', host).focus({ preventScroll: true });
    dlg.scrollTop = 0;
    if (!reduced) gsap.from($$('.bp__tile', host), { autoAlpha: 0, y: 24, duration: 0.7, stagger: 0.05, ease: 'expo.out', delay: 0.15 });
  };

  // índice em texto (nome, tipo, ano): com uma prancha só ele já mostra onde as próximas vão entrar
  index.innerHTML = `<ol>${DESIGNS.map((d, i) => `<li><button type="button" data-board="${i}"><span>${d.name}</span><small>${d.kind}, ${d.year}</small></button></li>`).join('')}</ol>`;
  $$('[data-board]', index).forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.board), true)));

  const open = () => {
    if (dlg.open) return;
    show(at < 0 ? 0 : at);
    dlg.showModal();
    lenis?.stop();
    history.replaceState(null, '', '#designs');
    if (!reduced) gsap.fromTo(dlg, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.out' });
  };
  dlg.addEventListener('close', () => { lenis?.start(); history.replaceState(null, '', location.pathname + location.search); });

  // o menu pede a página por evento (sections/menu.js); link direto /#designs também abre
  document.addEventListener('designs:open', open);
  if (location.hash === '#designs') setTimeout(open, 400);
}
