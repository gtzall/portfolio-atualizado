// Menu: a navegação do site. Um <dialog> carmim que abre em círculo a partir do botão da barra (ou com a tecla M).
// Os links marcam a seção atual.
// Uma persona grande mora nele: olha para o cursor e faz uma cara para cada link.
// Nada trava: o link começa a rolar a página enquanto o menu fecha, e o idioma troca atrás de uma cortina.
import { gsap } from 'gsap';
import { $, $$ } from '../core/dom.js';
import { reduced, lenis } from '../core/motion.js';
import { lang, setLang } from '../core/i18n.js';
import { personaMarkup, createPersona } from '../persona/persona.js';

export function initMenu() {
  const dlg = $('#menu'), btn = $('[data-menu-open]'), ava = $('[data-menu-ava]');

  // idioma: o da barra desce a cortina; o do menu troca na hora (a cortina é carmim como o menu, a troca não aparece)
  $$('[data-lang]').forEach((b) => {
    const inMenu = Boolean(b.closest('.menu__lang'));
    if (inMenu) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    b.addEventListener('click', () => {
      if (b.dataset.lang === lang) return;
      setLang(b.dataset.lang, { instant: inMenu });
    });
  });

  // cada palavra vira letras que rolam no hover (a cópia de baixo sobe); o leitor de tela lê a palavra inteira
  $$('.menu__word', dlg).forEach((w) => {
    const word = w.textContent.trim();
    w.setAttribute('aria-hidden', 'true');
    w.insertAdjacentHTML('beforebegin', `<span class="sr-only">${word}</span>`);
    w.innerHTML = [...word].map((c, i) => `<span class="l" style="--i:${i}" data-l="${c}">${c}</span>`).join('');
  });

  ava.innerHTML = personaMarkup();
  const persona = createPersona($('.persona', ava), { interactive: !reduced });
  persona.pause();
  const words = $$('.menu__word', dlg), notes = $$('.menu__link small', dlg);

  // o círculo nasce no centro do botão e cresce até cobrir o canto mais distante da tela
  const circle = (full) => {
    const b = btn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    return `circle(${full ? Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) : 0}px at ${x}px ${y}px)`;
  };
  const look = (e) => {
    const r = persona.svg.getBoundingClientRect();
    persona.lookAt((e.clientX - (r.left + r.width * 0.51)) / Math.max(160, innerWidth * 0.3), (e.clientY - (r.top + r.height * 0.61)) / Math.max(160, innerHeight * 0.32));
  };

  let tl = null, closing = false;
  const open = () => {
    if (dlg.open) return;
    btn.setAttribute('aria-expanded', 'true');
    dlg.showModal();
    lenis?.stop();
    if (reduced) return;
    persona.resume();
    addEventListener('pointermove', look, { passive: true });
    tl?.kill();
    tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo(dlg, { clipPath: circle(false) }, { clipPath: circle(true), duration: 0.75, ease: 'expo.inOut' })
      .fromTo(words, { yPercent: 110 }, { yPercent: 0, duration: 0.8, stagger: 0.06 }, 0.22)
      .fromTo(notes, { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: 0.5, stagger: 0.06 }, 0.4)
      .fromTo(ava, { yPercent: 30, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.9, ease: 'back.out(1.4)' }, 0.3)
      .call(() => persona.react('surprised', 0.4), [], 0.45)
      .fromTo('.menu__foot', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 0.5);
  };

  // fechar devolve o círculo ao botão; com um link, a página já começa a rolar por baixo (o menu não espera)
  const close = (hash) => {
    if (closing || !dlg.open) return;
    if (hash) {
      lenis?.start();
      if (lenis) lenis.scrollTo(hash, { duration: 1.3 }); else $(hash).scrollIntoView();
    }
    if (reduced) { dlg.close(); return; }
    closing = true;
    dlg.classList.add('is-closing'); // sem clique duplo durante a saída
    tl?.kill();
    gsap.to(dlg, {
      clipPath: circle(false), duration: 0.5, ease: 'expo.in',
      onComplete: () => { closing = false; dlg.classList.remove('is-closing'); dlg.close(); },
    });
  };
  dlg.addEventListener('close', () => {
    btn.setAttribute('aria-expanded', 'false');
    removeEventListener('pointermove', look);
    persona.pause();
    persona.setFace('neutral', 0);
    if (!$('dialog[open]')) lenis?.start(); // estudo de caso ou Designs abertos seguram a rolagem
  });

  btn.addEventListener('click', open);
  $('[data-menu-close]', dlg).addEventListener('click', () => close());
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); }); // Esc também anima
  // atalho M: abre e fecha (fora de campos de texto e sem outro diálogo aberto)
  addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'm' || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.target.closest('input, textarea, [contenteditable]') || $('#case').open || $('#designs').open) return;
    if (dlg.open) close(); else open();
  });

  $$('.menu__link', dlg).forEach((a) => {
    // data-panel: a seção não está na rolagem (Designs); o menu fecha e a página abre por cima
    a.addEventListener('click', (e) => {
      e.preventDefault();
      if (!a.hasAttribute('data-panel')) { close(a.hash); return; }
      close();
      document.dispatchEvent(new CustomEvent('designs:open'));
    });
    const face = () => !persona.busy && persona.setFace(a.dataset.face);
    a.addEventListener('pointerenter', face);
    a.addEventListener('focus', face);
  });
  $('.menu__links', dlg).addEventListener('pointerleave', () => !persona.busy && persona.setFace('neutral'));
  persona.svg.addEventListener('click', () => persona.react('poke'));
}

