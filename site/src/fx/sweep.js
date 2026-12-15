// Brilho que varre os botões: escalona o atraso para os botões não brilharem todos juntos.
// A animação em si é CSS (components.css) e some no modo reduzido.
import { $$ } from '../core/dom.js';

export function initSweep() {
  const els = $$('.chip, .vn__choice');
  // brilho dos botões em sequência
  els.forEach((el, i) => el.style.setProperty('--sweep-delay', `${(i % 6) * 0.35}s`));
  // fora da tela o brilho para: ninguém o vê, e cada um custava um recálculo de estilo por quadro
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-still', !e.isIntersecting)));
  els.forEach((el) => io.observe(el));
}
