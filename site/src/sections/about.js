// Sobre: título, ficha e texto entram em sequência quando a mesa aparece.
// Sem movimento completo tudo já está no lugar.
import { gsap } from 'gsap';
import { reduced } from '../core/motion.js';

/* ---------- Sobre: a ficha cai na mesa ---------- */
export function initAbout() {
  if (reduced) return;
  const st = { trigger: '.about', start: 'top 70%' };
  const tl = gsap.timeline({ scrollTrigger: st, defaults: { ease: 'expo.out' } });
  tl.from('.about__title', { clipPath: 'inset(0 100% 0 0)', duration: 1.4, ease: 'power2.inOut' })
    .from('.idcard', { y: -120, rotation: 14, autoAlpha: 0, duration: 1.1 }, 0.2)
    .from('.about__text', { autoAlpha: 0, duration: 0.9 }, 0.4);
}
