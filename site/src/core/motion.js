// Preferência de movimento, tipo de ponteiro e scroll suave (Lenis ligado ao ticker do GSAP).
// Os outros módulos leem `reduced`, `finePointer` e `lenis` daqui; o botão do rodapé é ligado em initMotion().
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { $ } from './dom.js';
import { reduced, finePointer } from './prefs.js';

gsap.registerPlugin(ScrollTrigger);

// a regra mora em prefs.js (a 404 usa a mesma sem puxar o Lenis)
export { reduced, finePointer };

// só existe com movimento completo; null no modo reduzido
export let lenis = null;

export function initMotion() {
  // o <head> já marcou a classe; repetir aqui não custa e cobre quem chegar sem o script inline
  document.documentElement.classList.toggle('no-motion', reduced);
  const motionBtn = $('[data-motion-toggle]');
  // rótulo fixo: o estado vai só no aria-pressed, senão o leitor de tela anuncia uma ação trocada
  motionBtn.setAttribute('aria-pressed', String(reduced));
  motionBtn.addEventListener('click', () => {
    try {
      localStorage.setItem('motion', reduced ? 'full' : 'reduced');
    } catch {} // sem armazenamento a escolha não persiste, mas o botão não quebra
    location.reload(); // recomeçar limpo é mais seguro que desmontar cada animação
  });

  /* ---------- Scroll suave (só com movimento completo) ---------- */
  if (reduced) return;
  lenis = new Lenis({ anchors: true, lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
