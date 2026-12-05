// Designs: página das pranchas de marca (Brand Project), um <dialog> em tela cheia que abre só pelo menu
// (ou por /#designs). Não entra na rolagem do site. Cada prancha sai de src/designs.js.
import { gsap } from 'gsap';
import { $, $$ } from '../core/dom.js';
import { reduced, lenis } from '../core/motion.js';
import { t } from '../core/i18n.js';
import { personaMarkup, createPersona } from '../persona/persona.js';
import { DESIGNS } from '../designs.js';

// fontes dos outros projetos: só carregam quando a prancha deles abre (o site não paga por elas)
const FONTS = {
  '"Inter Variable"': () => import('@fontsource-variable/inter'),
  '"Inter Tight Variable"': () => import('@fontsource-variable/inter-tight'),
  '"JetBrains Mono Variable"': () => import('@fontsource-variable/jetbrains-mono'),
  '"Playfair Display Variable"': () => import('@fontsource-variable/playfair-display'),
  '"Space Grotesk Variable"': () => import('@fontsource-variable/space-grotesk'),
  '"Roboto Variable"': () => import('@fontsource-variable/roboto'),
};
const loadFonts = (d) => Promise.all([...new Set([d.mark.font, ...d.type.map((x) => x[1])])].map((k) => FONTS[k]?.()));

// nomes de fonte com aspas duplas quebram o atributo style: viram aspas simples ao entrar no HTML
const q = (css) => String(css).replace(/"/g, "'");

const orbit = '<svg class="bm__orbit" viewBox="-120 -40 240 80" aria-hidden="true"><ellipse rx="112" ry="26" transform="rotate(-10)"/></svg>';

// a marca: a gt deste portfólio, ou o ícone e o nome na fonte (e no gradiente) do próprio projeto
function mark(d, color, withOrbit = false) {
  const m = d.mark;
  if (m.gt) return `<span class="bm bm--gt" style="color:${color}">${withOrbit ? orbit : ''}<b>gt</b></span>`;
  const paint = m.grad ? `background:${m.grad};-webkit-background-clip:text;background-clip:text;color:transparent` : `color:${color}`;
  const word = m.word ? `<b style="font-family:${q(m.font)};font-weight:${m.weight};${paint}">${m.word}</b>` : '';
  return `<span class="bm">${m.img ? `<img src="${m.img}" alt="">` : ''}${word}</span>`;
}

// tela real do projeto numa janela de navegador
const shot = (name) => `<div class="bp__win"><i aria-hidden="true"><b></b><b></b><b></b></i><img src="/img/${name}.webp" alt="" loading="lazy"></div>`;

function board(d) {
  const [cbg, cfg] = d.cover;
  return `
    <header class="board__head">
      <h3 class="board__name" tabindex="-1">${d.name}</h3>
      <p class="board__meta">${d.kind}, ${d.year}</p>
      <p class="board__lead">${d.lead}</p>
    </header>
    <div class="bp">
      <figure class="bp__tile bp__tile--cover"><figcaption>${t('capa', 'cover')}</figcaption>
        <div class="bp__cover" style="background:${cbg};color:${cfg}">
          <div class="bp__brand">${mark(d, cfg, true)}<p>${d.line}</p></div>
          ${shot(d.screens[0])}
        </div></figure>
      <figure class="bp__tile bp__tile--pal"><figcaption>${t('paleta', 'palette')}</figcaption>
        <ul class="bp__pal">${d.palette.map(([name, hex, css]) => `<li style="--c:${css || hex}"><b>${name}</b>${hex}</li>`).join('')}</ul></figure>
      <figure class="bp__tile bp__tile--type"><figcaption>${t('tipografia', 'type')}</figcaption>
        <div class="bp__type">${d.type.map(([fam, css, use]) => `<div class="bp__spec" style="font-family:${q(css)}">
          <span class="bp__aa" aria-hidden="true">Aa</span><p><b>${fam}</b><small>${use}</small></p>
          <span class="bp__abc" aria-hidden="true">ABCDEFGHIJ abcdefghij 0123456789</span></div>`).join('')}</div></figure>
      <figure class="bp__tile bp__tile--screens"><figcaption>${t('telas', 'screens')}</figcaption>
        <div class="bp__screens" data-n="${d.screens.length}">${d.screens.map(shot).join('')}</div></figure>
      <figure class="bp__tile bp__tile--marks${d.faces ? ' is-half' : ''}"><figcaption>${t('marca em três fundos', 'mark on three backgrounds')}</figcaption>
        <div class="bp__marks">${d.surfaces.map(([bg, fg]) => `<div style="background:${bg}">${mark(d, fg)}</div>`).join('')}</div></figure>
      ${d.faces ? `<figure class="bp__tile bp__tile--per"><figcaption>${t(`persona, ${d.faces.length} caras do rig`, `persona, ${d.faces.length} faces of the rig`)}</figcaption><div class="bp__per" data-faces></div></figure>` : ''}
      ${(d.posters || []).map(([src, line]) => `<figure class="bp__tile bp__tile--poster"><figcaption>${t('cartaz', 'poster')}</figcaption>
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
    loadFonts(d);
    const faces = $('[data-faces]', host);
    if (faces) mountFaces(faces, d.faces);
    $$('button', index).forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
    if (focus) $('.board__name', host).focus({ preventScroll: true });
    dlg.scrollTop = 0;
    // a prancha entra de uma vez, numa cortina só
    if (!reduced) gsap.fromTo($('.bp', host), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut', delay: 0.1, clearProps: 'clipPath' });
  };

  // índice em texto: nome, tipo e ano de cada prancha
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
