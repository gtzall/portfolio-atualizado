// Ferramentas: monta as prateleiras a partir de src/stack.js; as ferramentas caem nelas quando elas aparecem.
import { gsap } from 'gsap';
import { $, $$ } from '../core/dom.js';
import { reduced } from '../core/motion.js';
import { LAYERS } from '../stack.js';
import { t } from '../core/i18n.js';

const plural = (n) => (n === 1 ? t('1 repositório', '1 repository') : `${n} ${t('repositórios', 'repositories')}`);

export function initStack() {
  $('[data-shelves]').innerHTML = LAYERS.map((l) => `<div class="shelf">
    <h3 class="shelf__name">${l.name}</h3>
    <ul class="shelf__tools">${l.tools.map((tool) => `<li class="tool" tabindex="0">
      <span class="tool__sym" aria-hidden="true">${tool.sym}</span>
      <span class="tool__name">${tool.name}</span>
      <span class="tool__dots" aria-hidden="true">${'<i></i>'.repeat(tool.where.length)}</span>
      <span class="tool__where">${tool.note ? `${tool.note}. ` : ''}${t('Em', 'In')} ${tool.all ?? `${plural(tool.where.length)}: ${tool.where.join(', ')}`}.</span>
    </li>`).join('')}</ul>
  </div>`).join('');

  if (!reduced) shelvesIn();
}

/* ---------- As ferramentas caem nas prateleiras ---------- */
function shelvesIn() {
  $$('.shelf').forEach((shelf) => {
    gsap.timeline({ scrollTrigger: { trigger: shelf, start: 'top 82%' }, defaults: { ease: 'expo.out' } })
      .from(shelf, { '--line': 0, duration: 1.1 }, 0)
      .from($('.shelf__name', shelf), { clipPath: 'inset(0 100% 0 0)', duration: 0.9, ease: 'power2.inOut' }, 0)
      .from($$('.tool', shelf), {
        y: -70, rotation: () => gsap.utils.random(-14, 14), autoAlpha: 0,
        duration: 0.9, ease: 'back.out(1.5)', stagger: 0.05,
      }, 0.15)
      .from($$('.tool__dots i', shelf), { scale: 0, duration: 0.3, stagger: 0.012, ease: 'back.out(3)' }, 0.5);
  });
}
