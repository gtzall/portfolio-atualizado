// Títulos de seção com revelação magnética: um círculo segue o cursor e mostra a palavra de data-alt.
// Só com mouse e movimento completo.
import { gsap } from 'gsap';
import { $, $$ } from '../core/dom.js';
import { reduced, finePointer } from '../core/motion.js';

/* ---------- Títulos com revelação magnética (padrão "Morphing Cursor" do 21st.dev) ---------- */
// um círculo carmim segue o cursor dentro do título e mostra outra palavra por baixo dele
export function initRevealTitles() {
  if (reduced || !finePointer) return;
  $$('.sect-title[data-alt]').forEach((t) => {
    t.insertAdjacentHTML('beforeend', `<span class="reveal" aria-hidden="true"><span class="reveal__in">${t.dataset.alt}</span></span>`);
    const dot = $('.reveal', t), inner = $('.reveal__in', t);
    const q = (el, p) => gsap.quickTo(el, p, { duration: 0.6, ease: 'expo.out' });
    const dx = q(dot, 'x'), dy = q(dot, 'y'), ix = q(inner, 'x'), iy = q(inner, 'y');
    const move = (e, snap) => {
      const r = t.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (snap) { gsap.set(dot, { x, y }); gsap.set(inner, { x: -x, y: -y }); }
      dx(x); dy(y); ix(-x); iy(-y);
    };
    t.addEventListener('pointerenter', (e) => { move(e, true); gsap.to(dot, { scale: 1, duration: 0.6, ease: 'expo.out' }); });
    t.addEventListener('pointermove', (e) => move(e));
    t.addEventListener('pointerleave', () => gsap.to(dot, { scale: 0, duration: 0.5, ease: 'expo.out' }));
  });
}
