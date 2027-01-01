// Designs: página das pranchas de marca (Brand Project), um <dialog> em tela cheia que abre só pelo menu
// (ou por /#designs). Não entra na rolagem do site. Cada prancha sai de src/designs.js.
import { gsap } from 'gsap';
import { $, $$ } from '../core/dom.js';
import { reduced, lenis } from '../core/motion.js';
import { t } from '../core/i18n.js';
import { personaMarkup, createPersona } from '../persona/persona.js';
import { DESIGNS } from '../designs.js';
import { SCENES, wireScenes } from './scenes.js';
import { mosaic } from './mosaic.js';

// fontes dos outros projetos: só carregam quando a prancha deles abre (o site não paga por elas)
const FONTS = {
  '"Inter Variable"': () => import('@fontsource-variable/inter'),
  '"Inter Tight Variable"': () => import('@fontsource-variable/inter-tight'),
  '"JetBrains Mono Variable"': () => import('@fontsource-variable/jetbrains-mono'),
  '"Caprasimo"': () => import('@fontsource/caprasimo'),
  '"Literata Variable"': () => import('@fontsource-variable/literata'),
  '"Courier Prime"': () => import('@fontsource/courier-prime'),
  '"Gabarito Variable"': () => import('@fontsource-variable/gabarito'),
  '"Figtree Variable"': () => import('@fontsource-variable/figtree'),
  '"Host Grotesk Variable"': () => import('@fontsource-variable/host-grotesk'),
  '"Fenda"': () => import('../styles/fenda.css'),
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
  if (m.svg) return `<span class="bm bm--svg" style="color:${color}">${m.svg}</span>`;
  const paint = m.grad ? `background:${m.grad};-webkit-background-clip:text;background-clip:text;color:transparent` : `color:${color}`;
  const word = m.word ? `<b style="font-family:${q(m.font)};font-weight:${m.weight};${paint}">${m.word}</b>` : '';
  return `<span class="bm">${m.img ? `<img src="${m.img}" alt="">` : ''}${word}</span>`;
}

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

// ícone de aplicativo: o ícone do projeto, a gt, ou a inicial no desenho da marca
function appIcon(d) {
  const [bg, fg] = d.surfaces[1], m = d.mark;
  const paint = m.grad ? `background:${m.grad};-webkit-background-clip:text;background-clip:text;color:transparent` : `color:${fg || '#fff'}`;
  const inner = m.gt ? `<b class="bk-app__gt" style="color:${fg}">gt</b>`
    : m.appImg ? `<img class="full" src="${m.appImg}" alt="">`
    : m.icon ? `<span class="bk-app__svg" style="color:${fg};--eye:${bg}">${m.icon}</span>`
    : m.img ? `<img src="${m.img}" alt="">`
      : `<b style="font-family:${q(m.font)};font-weight:${m.weight};${paint}">${m.word[0]}</b>`;
  return `<div class="bk-app" style="background:${bg}">${inner}</div>`;
}

// A apresentação de cada marca: sete telas, uma ideia por tela, como uma identidade mostrada a um cliente.
// 1 a marca surge (cada projeto com a própria luz: d.intro), 2 o conceito numa palavra, 3 a construção,
// 4 a cor, 5 a tipografia, 6 as aplicações, 7 o fechamento com a passagem para o próximo projeto.
function board(d, next) {
  const [cbg, cfg] = d.cover, [pbg, pfg] = d.page;
  const ink = d.surfaces[0][1] || pfg;
  const title = d.type[0], text = d.type[d.body ?? d.type.length - 1], sub = d.type[d.sub ?? 0], scenes = SCENES[d.id], own = scenes?.own && scenes;
  const misuse = [
    [t('Não distorcer', 'Do not stretch'), 'scale:1.45 .8'],
    [t('Não girar', 'Do not rotate'), 'rotate:-16deg'],
    [t('Não trocar a cor', 'Do not recolour'), d.recolor || 'filter:hue-rotate(140deg) saturate(1.6)'],
    [t('Não aplicar efeitos', 'Do not add effects'), 'filter:drop-shadow(4px 6px 0 rgb(0 0 0 / .45)) blur(.6px)'],
  ];
  const page = `background:${pbg};color:${pfg}`;
  const scene = (n, label, body, style = page) => `<section class="sc sc--${n}" aria-label="${label}" style="${style}">${body}</section>`;
  return `
    <h3 class="board__name sr-only" tabindex="-1">${d.name}</h3>
    <article class="bk" data-intro="${d.intro}" style="--pg:${pbg};--pi:${pfg};--ac:${d.accent};--cb:${cbg};--cf:${cfg};--eye:${pbg}${own ? `;--hf:${q(title[1])};--tf:${q(text[1])}` : ''}${d.no ? `;--no:${d.no}` : ''}" data-own="${own ? d.id : ''}">

      ${scene('mark', t('Marca', 'Logo'), `
        <div class="sc-mark__light" aria-hidden="true"></div>${scenes ? scenes.opening(d) : ''}
        <div class="sc-mark__brand">${mark(d, d.markColor || cfg, true)}</div>
        <p class="sc-mark__meta">${d.kind}, ${d.year}</p>`, `background:${cbg};color:${cfg};--eye:${cbg}`)}

      ${scene('idea', t('Conceito', 'Concept'), `
        ${d.id === 'quizmaster' ? `<div class="sc-idea__art" aria-hidden="true">${d.mark.icon}</div>` : ''}<p class="sc-idea__word" style="font-family:${q(title[1])}">${d.concept}</p>
        <p class="sc-idea__lead">${d.lead}</p>`)}

      ${own ? scene('own', t('Só desta marca', 'Only in this brand'), own.own(d)) : ''}

      ${scenes?.signature ? scene('sign', t('Assinatura', 'Signature'), scenes.signature(), 'background:#2A0509;color:#EFE4D6') : ''}

      ${scene('build', t('Construção', 'Construction'), `
        <h4 class="sc__h">${t('Construção', 'Construction')}</h4>
        <div class="sc-build__stage">
          <svg class="sc-build__lines" aria-hidden="true"></svg>
          <span class="bk-clear" data-measure>${mark(d, ink, Boolean(d.mark.gt))}</span>
        </div>
        <p class="sc__note">${t('A marca em cor cheia e a área de proteção em volta. Nada entra nesse espaço.', 'The logo in full colour and its clear space. Nothing goes inside that space.')}</p>
        <div class="bk-logo__sizes">${[44, 30, 18].map((h) => `<div><span class="bk-size" style="font-size:${h}px">${mark(d, ink)}</span><small>${h} px</small></div>`).join('')}</div>
        <ul class="bk-dont" aria-label="${t('Usos incorretos', 'Incorrect use')}">${misuse.map(([label, css]) => `<li><div><span style="${css}">${mark(d, ink)}</span></div><p>${label}</p></li>`).join('')}</ul>`)}

      ${scene('color', t('Cor', 'Colour'), `
        <h4 class="sc__h">${t('Cor', 'Colour')}</h4>
        <p class="sc__note">${t('Tiradas do código do projeto, com o contraste medido contra branco e preto.', 'Taken from the project\'s code, with contrast measured against white and black.')}</p>
        <ul class="bk-pal" data-n="${d.palette.length}" style="--n:${d.palette.length}">${d.palette.map(([name, hex, css], i) => {
          const c = rgb(hex), on = ratio(c, WHITE) >= ratio(c, BLACK) ? '#fff' : '#111';
          return `<li style="--i:${i};background:${css || hex};color:${on}"><b>${name}</b>
            <dl><div><dt>HEX</dt><dd>${hex}</dd></div><div><dt>RGB</dt><dd>${c.join(' ')}</dd></div></dl>
            <ul class="bk-pal__ct">${contrast(t('Branco', 'White'), c, WHITE)}${contrast(t('Preto', 'Black'), c, BLACK)}</ul></li>`;
        }).join('')}</ul>`)}

      ${scene('type', t('Tipografia', 'Typography'), `
        <h4 class="sc__h">${t('Tipografia', 'Typography')}</h4>
        <div class="bk-fam">${d.type.map(([fam, css, use], i) => `<div class="bk-fam__it" style="--i:${i};font-family:${q(css)}">
          <span class="bk-fam__aa" aria-hidden="true">Aa</span>
          <p class="bk-fam__name"><b>${fam}</b><small>${use}</small></p>
          <p class="bk-fam__abc" aria-hidden="true">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789</p></div>`).join('')}</div>
        <ol class="bk-scale">
          <li><small>${t('Título', 'Title')}, ${title[0]}</small><p style="font-family:${q(title[1])};font-size:clamp(2.2rem,4.4vw,3.6rem);font-weight:700;line-height:1">${d.name}</p></li>
          <li><small>${t('Subtítulo', 'Subtitle')}, ${sub[0]}</small><p style="font-family:${q(sub[1])};font-size:clamp(1.3rem,2vw,1.7rem);font-weight:600;line-height:1.2">${d.line}</p></li>
          <li><small>${t('Texto', 'Body')}, ${text[0]}</small><p style="font-family:${q(text[1])};font-size:1rem;line-height:1.55;max-width:62ch">${d.lead}</p></li>
        </ol>`)}

      ${scene('apps', t('Aplicações', 'Applications'), `
        <h4 class="sc__h">${t('Aplicações', 'Applications')}</h4>
        ${mosaic(d, mark, appIcon)}
        ${d.faces ? `<div class="sc-apps__extra"><p class="sc__note">${t(`${d.faces.length} caras do rig de expressões. Passe o mouse para ela sorrir.`, `${d.faces.length} faces of the expression rig. Hover to make it smile.`)}</p><div class="bp__per" data-faces></div></div>` : ''}
        ${d.posters ? `<div class="bk-posters">${d.posters.map(([src, line]) => `<div class="bp__poster"><img src="${src}" alt="" loading="lazy"><p>${line}</p><span aria-hidden="true">gt</span></div>`).join('')}</div>` : ''}`)}

      ${scene('end', t('Fechamento', 'Closing'), `
        <div class="sc-end__brand" style="--eye:${cbg}">${mark(d, d.markColor || cfg)}</div>
        <p class="sc-end__line">${d.line}</p>
        <button type="button" class="sc-end__next" data-next="${next.i}" style="--nb:${next.d.cover[0]};--nf:${next.d.cover[1]}">
          <small>${t('Próximo projeto', 'Next project')}</small><span>${next.d.name}</span>
        </button>`, `background:${cbg};color:${cfg}`)}
    </article>`;
}

// a construção: linhas medidas na marca de verdade (caixa, meio, área de proteção e o círculo que a contém)
function drawConstruction(host) {
  const stage = $('.sc-build__stage', host), svg = $('.sc-build__lines', host), box = $('[data-measure]', host);
  if (!stage || !svg || !box) return;
  const s = stage.getBoundingClientRect(), b = box.getBoundingClientRect(), m = (box.firstElementChild || box).getBoundingClientRect();
  const x = (v) => (v - s.left).toFixed(1), y = (v) => (v - s.top).toFixed(1);
  const cx = (m.left + m.right) / 2, cy = (m.top + m.bottom) / 2;
  const lines = [
    [0, y(m.top), s.width, y(m.top)], [0, y(cy), s.width, y(cy)], [0, y(m.bottom), s.width, y(m.bottom)],
    [x(m.left), 0, x(m.left), s.height], [x(cx), 0, x(cx), s.height], [x(m.right), 0, x(m.right), s.height],
  ];
  svg.setAttribute('viewBox', `0 0 ${s.width.toFixed(1)} ${s.height.toFixed(1)}`);
  svg.innerHTML = lines.map(([a, c, e, f], i) => `<line x1="${a}" y1="${c}" x2="${e}" y2="${f}" pathLength="1" style="--i:${i}"/>`).join('')
    + `<rect class="clear" x="${x(b.left)}" y="${y(b.top)}" width="${b.width.toFixed(1)}" height="${b.height.toFixed(1)}" pathLength="1"/>`
    + `<circle class="ring" cx="${x(cx)}" cy="${y(cy)}" r="${(Math.min(m.width, m.height) / 2).toFixed(1)}" pathLength="1"/>`;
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
  let at = -1, io, ro, sign;

  // cada tela ganha .in quando entra na janela; a animação de cada uma é só CSS (design.css), sem laço rodando
  const watch = () => {
    io?.disconnect();
    io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
      { root: dlg, rootMargin: '0px 0px -22% 0px' }); // pela borda e não por fração: telas mais altas que a janela também entram
    $$('.sc', host).forEach((s) => (reduced ? s.classList.add('in') : io.observe(s)));
  };

  const show = (i, focus) => {
    if (i === at) return;
    at = i;
    const d = DESIGNS[i], n = (i + 1) % DESIGNS.length;
    host.innerHTML = board(d, { i: n, d: DESIGNS[n] });
    wireScenes(d, host, ratio, rgb, num);
    sign?.();
    sign = null;
    const stage3d = $('[data-chrome]', host);
    // o 3D pesa: só vem num computador que aceita movimento e WebGL, e só quando a prancha abre
    if (stage3d && !reduced && matchMedia('(hover: hover) and (min-width: 900px)').matches) {
      import('../fx/chrome.js').then(({ mountChrome }) => {
        if (!dlg.open || !stage3d.isConnected) return;
        sign = mountChrome(stage3d);
        stage3d.classList.add('live');
      }).catch(() => {}); // sem WebGL fica a imagem parada
    }
    // a persona (três rigs) só é montada quando a tela de aplicações chega perto: abrir a página fica leve
    const faces = $('[data-faces]', host);
    if (faces) {
      const fo = new IntersectionObserver(([e]) => { if (e.isIntersecting) { fo.disconnect(); mountFaces(faces, d.faces); } }, { root: dlg, rootMargin: '600px 0px' });
      fo.observe(faces);
    }
    $$('button', index).forEach((b, j) => b.setAttribute('aria-current', String(j === i)));
    dlg.scrollTop = 0;
    // a abertura só começa com as letras e as peças prontas, para nada trocar de forma no meio; no máximo 2,5 s de espera
    const letters = loadFonts(d).then(() => Promise.all([...new Set(d.type.map((x) => x[1]))].filter((x) => FONTS[x]).map((x) => document.fonts.load(`1em ${x}`))));
    const pieces = $$('.sc--mark img', host).map((im) => im.decode().catch(() => {}));
    Promise.race([Promise.all([letters, ...pieces]), new Promise((ok) => setTimeout(ok, 2500))]).then(() => { if (at === i) watch(); });
    // as linhas da construção são medidas na marca já com a fonte do projeto, e refeitas se a janela mudar
    loadFonts(d).then(() => document.fonts.ready).then(() => drawConstruction(host));
    ro?.disconnect();
    ro = new ResizeObserver(() => drawConstruction(host));
    const stage = $('.sc-build__stage', host);
    if (stage) ro.observe(stage);
    $('[data-next]', host)?.addEventListener('click', (e) => go(n, e.currentTarget));
    if (focus) $('.board__name', host).focus({ preventScroll: true });
  };

  // passagem contínua: a cor de capa do próximo projeto cresce a partir do botão até cobrir a tela,
  // a apresentação troca por baixo e a nova capa já está no lugar quando o círculo some
  const go = (i, from) => {
    if (reduced || !from) { show(i, true); return; }
    const r = from.getBoundingClientRect(), d = DESIGNS[i];
    const veil = document.createElement('div');
    veil.className = 'sc-veil';
    veil.style.background = d.cover[0];
    dlg.append(veil);
    const at0 = `circle(0px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)`;
    const at1 = `circle(150% at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)`;
    gsap.fromTo(veil, { clipPath: at0 }, {
      clipPath: at1, duration: 0.9, ease: 'expo.inOut',
      onComplete: () => { show(i, true); gsap.to(veil, { opacity: 0, duration: 0.5, delay: 0.15, onComplete: () => veil.remove() }); },
    });
  };

  // índice em texto: nome, tipo e ano de cada prancha
  index.innerHTML = `<ol>${DESIGNS.map((d, i) => `<li><button type="button" data-board="${i}"><span>${d.name}</span><small>${d.kind}, ${d.year}</small></button></li>`).join('')}</ol>`;
  $$('[data-board]', index).forEach((b) => b.addEventListener('click', () => (at < 0 ? show : go)(Number(b.dataset.board), b)));

  const open = () => {
    if (dlg.open) return;
    const last = Math.max(0, at);
    at = -1; // remonta a prancha: as entradas tocam de novo e o 3D, desligado ao fechar, volta
    dlg.showModal();
    show(last);
    lenis?.stop();
    history.replaceState(null, '', '#designs');
    if (!reduced) gsap.fromTo(dlg, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'expo.out' });
  };
  dlg.addEventListener('close', () => { sign?.(); sign = null; lenis?.start(); history.replaceState(null, '', location.pathname + location.search); });

  // o menu pede a página por evento (sections/menu.js); link direto /#designs também abre
  document.addEventListener('designs:open', open);
  if (location.hash === '#designs') setTimeout(open, 400);
}
