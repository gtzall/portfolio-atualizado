// Brilho que varre os botões: escalona o atraso para os botões não brilharem todos juntos.
// A animação em si é CSS (components.css) e some no modo reduzido.
import { $$ } from '../core/dom.js';

export function initSweep() {
  // brilho dos botões em sequência
  $$('.chip, .vn__choice').forEach((el, i) => el.style.setProperty('--sweep-delay', `${(i % 6) * 0.35}s`));
}
