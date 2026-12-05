// Contato: copia o e-mail (avisa as personas com o evento persona:copied), anima o título e pisca o olho.
// O olho só se mexe com a seção na tela: a íris segue o mouse (no toque, passeia sozinha) e ele pisca.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$ } from '../core/dom.js';
import { reduced, finePointer } from '../core/motion.js';
import { t } from '../core/i18n.js';

/* ---------- Contato ---------- */
export function initContact() {
  const status = $('.contact__status');
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      status.textContent = t('e-mail copiado.', 'email copied.');
      document.dispatchEvent(new CustomEvent('persona:copied'));
    } catch {
      status.textContent = t('não deu para copiar. selecione o endereço acima.', 'could not copy. select the address above.');
    }
  }));
  if (reduced) return;
  gsap.from('.contact__title', {
    clipPath: 'inset(0 100% 0 0)',
    duration: 1.6,
    ease: 'power2.inOut',
    scrollTrigger: { trigger: '.contact', start: 'top 70%' },
  });
  // o olho da marca: pisca (às vezes duas vezes) e a íris olha em volta; só roda com a seção na tela
  const eye = $('.contact__eye'), iris = $('.contact__eye .iris');
  const blinkEye = gsap.timeline({ repeat: -1, repeatDelay: 2.4, paused: true })
    .to('.contact__eye .lid', { scaleY: 0.06, duration: 0.14, ease: 'power2.in', yoyo: true, repeat: 1 })
    .to('.contact__eye .lid', { scaleY: 0.06, duration: 0.12, ease: 'power2.in', yoyo: true, repeat: 1 }, '+=3.1');
  const ix = gsap.quickTo(iris, 'x', { duration: 0.5, ease: 'power3.out' });
  const iy = gsap.quickTo(iris, 'y', { duration: 0.5, ease: 'power3.out' });
  // limite da íris dentro da amêndoa, em unidades do viewBox (96 × 48)
  const look = (dx, dy) => { ix(gsap.utils.clamp(-1, 1, dx) * 24); iy(gsap.utils.clamp(-1, 1, dy) * 8); };
  let idle;
  const onMove = (e) => {
    // o mouse manda; parado por 2,5 s, ela volta a passear
    wander.pause(); clearTimeout(idle); idle = setTimeout(() => wander.play(), 2500);
    const r = eye.getBoundingClientRect();
    look((e.clientX - (r.left + r.width / 2)) / (innerWidth / 2), (e.clientY - (r.top + r.height / 2)) / (innerHeight / 2));
  };
  // sem mouse (ou com ele parado) ela passeia entre pontos ao acaso
  const wander = gsap.timeline({ repeat: -1, paused: true });
  for (let i = 0; i < 6; i++) wander.call(() => look(gsap.utils.random(-1, 1), gsap.utils.random(-1, 1)), [], i * 1.4);
  ScrollTrigger.create({
    trigger: '.contact',
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (s) => {
      if (s.isActive) { blinkEye.play(); wander.play(); } else { blinkEye.pause(); wander.pause(); clearTimeout(idle); }
      if (finePointer) { if (s.isActive) addEventListener('pointermove', onMove, { passive: true }); else removeEventListener('pointermove', onMove); }
    },
  });
}
