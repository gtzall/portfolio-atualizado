// Manifesto: quebra as frases em palavras e as troca presas ao scroll, junto com as fotos de fundo.
// Sem movimento completo as frases ficam empilhadas e estáticas (CSS).
import { gsap } from 'gsap';
import { $$ } from '../core/dom.js';
import { reduced } from '../core/motion.js';

/* ---------- Manifesto: frases trocam presas ao scroll ---------- */
export function initManifesto() {
  if (reduced) return;
  const lines = $$('.manifesto__line');
  lines.forEach((l) => {
    // divide em palavras mantendo o <em>
    l.innerHTML = l.innerHTML.replace(/(<em>.*?<\/em>|[^\s<]+)/g, '<span class="w"><span>$1</span></span>');
  });
  gsap.set('.manifesto__line .w', { display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: '.08em' });
  gsap.set('.manifesto__line .w > span', { display: 'inline-block', yPercent: 110 });
  const tl = gsap.timeline({ scrollTrigger: { trigger: '.manifesto', start: 'top top', end: 'bottom bottom', scrub: 0.6 } });
  lines.forEach((l, i) => {
    const words = $$('.w > span', l);
    tl.to(words, { yPercent: 0, stagger: 0.12, duration: 0.6, ease: 'power3.out' });
    if (i > 0) tl.to(`.manifesto__bg [data-step="${i}"]`, { opacity: 1, duration: 0.6 }, '<');
    tl.fromTo(`.manifesto__bg [data-step="${i}"]`, { scale: 1.12 }, { scale: 1, duration: 1.4, ease: 'none' }, '<');
    if (i < lines.length - 1) {
      tl.to(words, { yPercent: -110, filter: 'blur(6px)', stagger: 0.06, duration: 0.5, ease: 'power3.in' }, '+=0.5');
    }
  });
}
