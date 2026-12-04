// Contato: copia o e-mail (avisa as personas com o evento persona:copied), anima o título e pisca o olho.
// O olho só pisca com a seção na tela.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$ } from '../core/dom.js';
import { reduced } from '../core/motion.js';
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
  // o olho da marca pisca de vez em quando; só roda com a seção na tela
  const blinkEye = gsap.timeline({ repeat: -1, repeatDelay: 2.6, paused: true })
    .to('.contact__eye .lid', { scaleY: 0.06, duration: 0.08, yoyo: true, repeat: 1 });
  ScrollTrigger.create({
    trigger: '.contact',
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (s) => (s.isActive ? blinkEye.play() : blinkEye.pause()),
  });
}
