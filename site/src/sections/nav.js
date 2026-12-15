// Navegação: barra de progresso, nav de vidro e desfoque da borda que entram depois do hero, tinta do vidro
// conforme o fundo e o link da seção ativa. O hero desfoca ao sair (só com movimento completo).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$ } from '../core/dom.js';
import { reduced } from '../core/motion.js';
import { t } from '../core/i18n.js';

export function initNav() {
  scrollFx();
  spy();
}

/* ---------- Scroll: hero desfoca ao sair, nav de vidro entra, barra de progresso ---------- */
function scrollFx() {
  const segs = $$('.progress i');
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (s) => segs.forEach((el, i) => el.classList.toggle('on', i === 0 || s.progress * segs.length > i)),
  });
  // celular: o companheiro fica de fora (cobria texto e o dock de filtros); a persona segue no hero, no design e no menu
  const phone = matchMedia('(max-width: 560px)');
  const on = (v) => {
    ['[data-pill]', '.edgeblur'].forEach((sel) => $(sel).classList.toggle('is-on', v));
    if (phone.matches) return;
    $('[data-buddy]').classList.toggle('is-on', v);
    // a classe é visual; quem precisa reagir (viagem, pausa do companheiro) escuta o evento
    document.dispatchEvent(new CustomEvent('buddy:toggle', { detail: { on: v } }));
  };
  ScrollTrigger.create({
    trigger: '.hero',
    start: matchMedia('(max-width: 900px)').matches ? 'bottom top' : 'bottom 35%',
    onEnter: () => on(true),
    onLeaveBack: () => on(false),
  });
  // no fim da página o desfoque sairia em cima do rodapé
  ScrollTrigger.create({
    trigger: '.foot',
    start: 'top bottom',
    onToggle: (s) => $('.edgeblur').classList.toggle('is-off', s.isActive),
  });
  // o vidro da nav troca de tinta conforme a seção que passa por baixo dela (data-tone="dark" no HTML).
  // Pergunta à página o que está sob a pílula em vez de guardar posições: o pin do manifesto e o filtro
  // dos projetos mudam a altura da página e deixariam gatilhos com posições velhas.
  // Um observador numa linha de 1 px logo abaixo da pílula: o navegador avisa quem cruza a linha, sem ler o layout no scroll.
  const pill = $('[data-pill]');
  const under = new Set();
  let io;
  const watch = () => {
    io?.disconnect(); under.clear();
    const y = Math.max(2, Math.round(pill.getBoundingClientRect().bottom + 2));
    io = new IntersectionObserver((es) => {
      es.forEach((e) => (e.isIntersecting ? under.add(e.target) : under.delete(e.target)));
      pill.classList.toggle('on-dark', [...under].at(-1)?.dataset.tone === 'dark');
    }, { rootMargin: `-${y}px 0px -${Math.max(0, innerHeight - y - 1)}px 0px` });
    $$('main > section').forEach((s) => io.observe(s));
  };
  addEventListener('resize', watch, { passive: true });
  watch();
  if (reduced) return;
  gsap.to('[data-hero-stage]', {
    scale: 0.94,
    yPercent: 8,
    autoAlpha: 0.35,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
  });
}

/* ---------- Onde a pessoa está: nome da seção na barra e link marcado no menu ---------- */
// o nome rola para cima ao trocar (o antigo sai, o novo entra por baixo)
function spy() {
  const here = $('[data-here]'), links = $$('.menu__link:not([data-panel])'); // Designs não está na rolagem
  const say = (text) => {
    if (here.textContent === text) return;
    if (reduced) { here.textContent = text; return; }
    gsap.timeline()
      .to(here, { yPercent: -110, duration: 0.22, ease: 'power2.in', overwrite: true })
      .call(() => { here.textContent = text; })
      .fromTo(here, { yPercent: 110 }, { yPercent: 0, duration: 0.45, ease: 'expo.out' });
  };
  const start = t('início', 'home');
  here.textContent = start;
  // a cada troca, vale a seção ativa de agora (no boot vários gatilhos ligam e desligam fora de ordem)
  const spots = [];
  const update = () => {
    const on = spots.find((s) => s.st.isActive);
    spots.forEach((s) => s.link && (s === on ? s.link.setAttribute('aria-current', 'location') : s.link.removeAttribute('aria-current')));
    if (on) say(on.word);
  };
  ['#inicio', ...links.map((a) => a.hash)].forEach((hash) => {
    const link = links.find((a) => a.hash === hash);
    const word = link ? $('.menu__word', link).textContent.trim() : start; // lido antes do menu dividir as letras
    spots.push({ link, word, st: ScrollTrigger.create({ trigger: hash, start: 'top 50%', end: 'bottom 50%', onToggle: update }) });
  });
  // o manifesto não está no menu, mas tem nome próprio na barra (senão ela seguia dizendo "início")
  spots.push({ word: t('manifesto', 'manifesto'), st: ScrollTrigger.create({ trigger: '.manifesto', start: 'top 50%', end: 'bottom 50%', onToggle: update }) });
  // recarregar no meio da página restaura o scroll no refresh, sem onToggle: confere de novo depois de cada refresh
  ScrollTrigger.addEventListener('refresh', update);
}
