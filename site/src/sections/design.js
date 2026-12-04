// Design: no quadro da persona do Brand Project, três expressões do rig lado a lado (paradas; o hover troca a cara).
import { $ } from '../core/dom.js';
import { reduced } from '../core/motion.js';
import { personaMarkup, createPersona } from '../persona/persona.js';

const FACES = ['neutral', 'smirk', 'surprised'];

export function initDesign() {
  const box = $('[data-design-faces]');
  box.innerHTML = FACES.map(() => '<span class="bp__face"></span>').join('');
  [...box.children].forEach((el, i) => {
    el.innerHTML = personaMarkup();
    const p = createPersona($('.persona', el), { interactive: false });
    p.pause(); // sem respiração nem piscada fora do hero: é uma prancha
    p.setFace(FACES[i], 0);
    if (reduced) return;
    el.addEventListener('pointerenter', () => p.setFace('happy', 0.25));
    el.addEventListener('pointerleave', () => p.setFace(FACES[i], 0.3));
  });
}
