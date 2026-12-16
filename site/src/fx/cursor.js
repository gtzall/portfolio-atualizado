// Cursor mínimo: um ponto creme que segue o mouse com um leve atraso e vira anel sobre o que se pode clicar.
// Só com mouse e movimento completo; no toque e no modo reduzido o cursor do sistema continua.
import { gsap } from 'gsap';
import { reduced, finePointer } from '../core/motion.js';

const HOT = 'a, button, [role="button"], .tool, .persona, label, summary';

export function initCursor() {
  if (reduced || !finePointer) return;
  const dot = document.createElement('div');
  dot.className = 'cursor';
  dot.setAttribute('aria-hidden', 'true');
  document.body.append(dot);
  document.documentElement.classList.add('has-cursor');
  // com uma janela aberta volta o cursor do sistema. Uma classe no html, e não :has(dialog[open]) no CSS:
  // o :has fazia o navegador recalcular a página inteira a cada elemento montado dentro da janela (5 s nos Designs)
  const html = document.documentElement;
  const sync = () => html.classList.toggle('dlg-open', Boolean(document.querySelector('dialog[open]')));
  new MutationObserver(sync).observe(document.body, { subtree: true, attributeFilter: ['open'] });
  const x = gsap.quickTo(dot, 'x', { duration: 0.18, ease: 'power3.out' });
  const y = gsap.quickTo(dot, 'y', { duration: 0.18, ease: 'power3.out' });
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x(e.clientX); y(e.clientY);
    dot.classList.add('is-on');
    dot.classList.toggle('is-hot', Boolean(e.target.closest?.(HOT)));
  }, { passive: true });
  addEventListener('pointerdown', () => dot.classList.add('is-down'));
  addEventListener('pointerup', () => dot.classList.remove('is-down'));
  document.documentElement.addEventListener('pointerleave', () => dot.classList.remove('is-on'));
}
