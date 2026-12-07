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

// cor: RGB e contraste WCAG medidos a partir do hex (nada digitado à mão)
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (c) => {
  const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const WHITE = [255, 255, 255], BLACK = [0, 0, 0];
const grade = (r) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? t('AA grande', 'AA large') : t('só decorativo', 'decorative only'));
const num = (r) => t(r.toFixed(1).replace('.', ','), r.toFixed(1));
const contrast = (name, c, bg) => { const r = ratio(c, bg); return `<li><span>${name}</span><span>${num(r)}:1 ${grade(r)}</span></li>`; };

// cabeçalho de seção do manual: título à esquerda, o que a seção mostra embaixo
const sec = (title, note, body, cls = '') => `<section class="bk__sec ${cls}"><header class="bk__h"><h4>${title}</h4><p>${note}</p></header><div class="bk__body">${body}</div></section>`;

// ícone de aplicativo: o ícone do projeto, a gt, ou a inicial no desenho da marca
function appIcon(d) {
  const [bg, fg] = d.surfaces[1], m = d.mark;
  const paint = m.grad ? `background:${m.grad};-webkit-background-clip:text;background-clip:text;color:transparent` : `color:${fg || '#fff'}`;
  const inner = m.gt ? `<b class="bk-app__gt" style="color:${fg}">gt</b>`
    : m.img ? `<img src="${m.img}" alt="">`
      : `<b style="font-family:${q(m.font)};font-weight:${m.weight};${paint}">${m.word[0]}</b>`;
  return `<div class="bk-app" style="background:${bg}">${inner}</div>`;
}

function board(d) {
  const [cbg, cfg] = d.cover, [pbg, pfg] = d.page;
  const ink = d.surfaces[0][1] || pfg;
  const title = d.type[0], text = d.type[d.type.length - 1];
  const misuse = [
    [t('Não distorcer', 'Do not stretch'), 'scale:1.45 .8'],
    [t('Não girar', 'Do not rotate'), 'rotate:-16deg'],
    [t('Não trocar a cor', 'Do not recolour'), 'filter:hue-rotate(140deg) saturate(1.6)'],
    [t('Não aplicar efeitos', 'Do not add effects'), 'filter:drop-shadow(4px 6px 0 rgb(0 0 0 / .45)) blur(.6px)'],
  ];
  return `
    <header class="board__head">
      <h3 class="board__name" tabindex="-1">${d.name}</h3>
      <p class="board__meta">${d.kind}, ${d.year}</p>
      <p class="board__lead">${d.lead}</p>
    </header>
    <article class="bk" style="--pg:${pbg};--pi:${pfg};--ac:${d.accent}">
      <section class="bk__cover" style="background:${cbg};color:${cfg}">
        <div class="bk__cover-brand">${mark(d, cfg, true)}<p>${d.line}</p></div>
        <dl class="bk__cover-meta">
          <div><dt>${t('Projeto', 'Project')}</dt><dd>${d.name}</dd></div>
          <div><dt>${t('Tipo', 'Type')}</dt><dd>${d.kind}</dd></div>
          <div><dt>${t('Ano', 'Year')}</dt><dd>${d.year}</dd></div>
        </dl>
        ${shot(d.screens[0])}
      </section>

      ${sec(t('Marca', 'Logo'), t('A marca em cor cheia, com a área de proteção em volta. Nada entra nesse espaço.', 'The logo in full colour, with its clear space around it. Nothing goes inside that space.'), `
        <div class="bk-logo">
          <div class="bk-logo__stage"><span class="bk-clear">${mark(d, ink, Boolean(d.mark.gt))}</span></div>
          <div class="bk-logo__sizes">${[44, 30, 18].map((h) => `<div><span class="bk-size" style="font-size:${h}px">${mark(d, ink)}</span><small>${h} px</small></div>`).join('')}</div>
        </div>`)}

      ${sec(t('Versões', 'Versions'), t('A mesma marca no fundo claro, na cor da marca e no escuro.', 'The same logo on light, on the brand colour and on dark.'), `
        <div class="bk-vers">${d.surfaces.map(([bg, fg]) => `<div style="background:${bg}">${mark(d, fg)}</div>`).join('')}</div>`)}

      ${sec(t('Usos incorretos', 'Incorrect use'), t('O que nunca fazer com a marca.', 'What never to do with the logo.'), `
        <ul class="bk-dont">${misuse.map(([label, css]) => `<li><div><span style="${css}">${mark(d, ink)}</span></div><p>${label}</p></li>`).join('')}</ul>`)}

      ${sec(t('Cor', 'Colour'), t('Cores tiradas do código do projeto, com o contraste medido contra branco e preto.', 'Colours taken from the project\'s code, with contrast measured against white and black.'), `
        <ul class="bk-pal" data-n="${d.palette.length}"${d.palette.length % 3 === 2 ? " data-lead" : ""}>${d.palette.map(([name, hex, css]) => {
          const c = rgb(hex), on = ratio(c, WHITE) >= ratio(c, BLACK) ? '#fff' : '#111';
          return `<li><div class="bk-pal__chip" style="background:${css || hex};color:${on}"><b>${name}</b></div>
            <dl><div><dt>HEX</dt><dd>${hex}</dd></div><div><dt>RGB</dt><dd>${c.join(' ')}</dd></div></dl>
            <ul class="bk-pal__ct">${contrast(t('Branco', 'White'), c, WHITE)}${contrast(t('Preto', 'Black'), c, BLACK)}</ul></li>`;
        }).join('')}</ul>`)}

      ${sec(t('Tipografia', 'Typography'), t('As famílias do projeto no próprio desenho e a hierarquia de títulos e texto.', 'The project\'s typefaces in their own design, and the hierarchy of titles and text.'), `
        <div class="bk-fam">${d.type.map(([fam, css, use]) => `<div class="bk-fam__it" style="font-family:${q(css)}">
          <span class="bk-fam__aa" aria-hidden="true">Aa</span>
          <p class="bk-fam__name"><b>${fam}</b><small>${use}</small></p>
          <p class="bk-fam__abc" aria-hidden="true">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789</p></div>`).join('')}</div>
        <ol class="bk-scale">
          <li><small>${t('Título', 'Title')}, ${title[0]}</small><p style="font-family:${q(title[1])};font-size:clamp(2.2rem,4.4vw,3.6rem);font-weight:700;line-height:1">${d.name}</p></li>
          <li><small>${t('Subtítulo', 'Subtitle')}, ${title[0]}</small><p style="font-family:${q(title[1])};font-size:clamp(1.3rem,2vw,1.7rem);font-weight:600;line-height:1.2">${d.line}</p></li>
          <li><small>${t('Texto', 'Body')}, ${text[0]}</small><p style="font-family:${q(text[1])};font-size:1rem;line-height:1.55;max-width:62ch">${d.lead}</p></li>
        </ol>`)}

      ${sec(t('Aplicações', 'Applications'), t('Telas reais do projeto e a marca em peças de exemplo: post e ícone de aplicativo.', 'Real screens of the project and the logo on sample pieces: a post and an app icon.'), `
        <div class="bk-apps">
          <div class="bk-apps__screens" data-n="${d.screens.length}">${d.screens.map(shot).join('')}</div>
          <div class="bk-post" style="background:${d.surfaces[2][0]};color:${d.surfaces[2][1] || cfg}">${mark(d, d.surfaces[2][1] || cfg)}<p>${d.line}</p></div>
          <div class="bk-icons">${appIcon(d)}<small>${t('Ícone de aplicativo', 'App icon')}</small></div>
        </div>`)}

      ${d.faces ? sec(t('Persona', 'Persona'), t(`${d.faces.length} caras do rig de expressões. Passe o mouse para ela sorrir.`, `${d.faces.length} faces of the expression rig. Hover to make it smile.`), '<div class="bp__per" data-faces></div>') : ''}
      ${d.posters ? sec(t('Cartazes', 'Posters'), t('As fotos que o site usa, em cinza com carmim cheio.', 'The photos the site uses, in grey with full carmine.'), `
        <div class="bk-posters">${d.posters.map(([src, line]) => `<div class="bp__poster"><img src="${src}" alt="" loading="lazy"><p>${line}</p><span aria-hidden="true">gt</span></div>`).join('')}</div>`) : ''}
    </article>`;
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
    if (!reduced) gsap.fromTo($('.bk', host), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut', delay: 0.1, clearProps: 'clipPath' });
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
