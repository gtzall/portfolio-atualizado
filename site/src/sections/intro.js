// Abertura direto da persona, sem nome: no carmim ela abre os olhos, olha para os lados, sorri de canto
// e a grade de blocos vira em ondas a partir do rosto, mostrando o hero por baixo com a persona já no lugar.
// Uma vez por sessão (o <head> decide e marca .is-intro); clique, tecla ou toque acelera até o fim.
import { gsap } from 'gsap';
import { $ } from '../core/dom.js';
import { reduced, lenis } from '../core/motion.js';
import { personaMarkup, createPersona } from '../persona/persona.js';
import { heroPersona } from '../persona/instances.js';

// reveal = revealHero (sections/hero.js): com a abertura, a persona já está no lugar e só órbita e diálogo entram, por último
export function playIntro(reveal) {
  const root = document.documentElement, el = $('[data-intro]');
  if (!root.classList.contains('is-intro') || scrollY > 10) { root.classList.remove('is-intro'); el.remove(); reveal(); return; }
  try { sessionStorage.setItem('intro-seen', '1'); } catch {}
  el.classList.add('is-on'); // daqui em diante o JS segura a cortina, não o tempo-limite do <head>
  root.classList.remove('is-intro');

  if (reduced) {
    reveal();
    gsap.to(el, { autoAlpha: 0, duration: 0.3, onComplete: () => el.remove() });
    return;
  }

  // grade: blocos mais altos que largos no celular, como a tela
  const [cols, rows] = matchMedia('(max-width: 700px)').matches ? [6, 10] : [12, 8];
  el.style.setProperty('--cols', cols); el.style.setProperty('--rows', rows);
  el.insertAdjacentHTML('beforeend', '<i></i>'.repeat(cols * rows) + `<div class="intro__ava">${personaMarkup()}</div>`);
  el.classList.add('is-split');

  // a persona da abertura fica exatamente onde está a do hero: quando os blocos saem, não há salto
  const ava = $('.intro__ava', el), r = $('[data-hero-ava]').getBoundingClientRect();
  Object.assign(ava.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px` });
  const p = createPersona($('.persona', ava), { interactive: false });
  p.setFace('sleepy', 0);
  heroPersona.setFace('smirk', 0);

  // ondas a partir do rosto (centro da persona em proporção da tela)
  const from = [(r.left + r.width / 2) / innerWidth, (r.top + r.height * 0.4) / innerHeight];
  lenis?.stop();

  const events = ['pointerdown', 'keydown', 'touchstart'];
  const skip = () => tl.timeScale(5);
  const tl = gsap.timeline({
    onComplete: () => {
      events.forEach((e) => removeEventListener(e, skip));
      el.remove();
      lenis?.start();
    },
  })
    .call(() => p.setFace('neutral', 0.25), [], 0.2)
    .call(() => p.lookAt(-0.9, 0), [], 0.7)
    .call(() => p.lookAt(0.9, 0), [], 0.9)
    .call(() => { p.lookAt(0, 0); p.setFace('smirk', 0.3); }, [], 1.05)
    // esconde órbita e diálogo ainda sob os blocos; eles entram quando a grade já abriu
    .call(() => reveal({ ava: false, delay: 0.7 }), [], 1.1)
    .to(el.querySelectorAll(':scope > i'), {
      // de lado (90°) o bloco some sozinho; sem fade, a grade não vira um véu translúcido
      rotationX: -90, transformPerspective: 700, transformOrigin: '50% 100%', duration: 0.45, ease: 'power2.in',
      stagger: { grid: [rows, cols], from, amount: 0.5 },
    }, 1.1)
    .to(ava, { autoAlpha: 0, duration: 0.15 }, 1.85);
  events.forEach((e) => addEventListener(e, skip, { once: true, passive: true }));
}
