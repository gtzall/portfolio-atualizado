// Botões magnéticos: chips, escolhas do hero, links da nav, companheiro e filtros seguem o cursor de leve.
// Só com mouse e movimento completo.
import { gsap } from 'gsap';
import { $$ } from '../core/dom.js';
import { reduced, finePointer } from '../core/motion.js';

/* ---------- Botões magnéticos (só mouse): puxam o elemento na direção do cursor ---------- */
export function initMagnetic() {
  if (reduced || !finePointer) return;
  $$('.chip, .vn__choice, .pill__menu, .buddy__btn, .dock__filters button').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
    const y = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.3);
      y((e.clientY - r.top - r.height / 2) * 0.4);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}
