// Boot do site: liga cada módulo na ordem certa. Cada módulo cuida das próprias guardas
// (movimento reduzido, ponteiro fino, pausa fora da tela); aqui só se decide o quando.
import './styles.css';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { applyLang, finishSwap } from './core/i18n.js';
import { initMotion, lenis } from './core/motion.js';
import { initClock } from './core/clock.js';
import { initPersonas } from './persona/instances.js';
import { initPersonaReactions } from './persona/reactions.js';
import { initTravel } from './persona/travel.js';
import { mountHeroArt, initHero, revealHero } from './sections/hero.js';
import { initNav } from './sections/nav.js';
import { initMenu } from './sections/menu.js';
import { initManifesto } from './sections/manifesto.js';
import { initWork } from './sections/work.js';
import { initStack } from './sections/stack.js';
import { initDesign } from './sections/design.js';
import { initAbout } from './sections/about.js';
import { initContact } from './sections/contact.js';
import { initSweep } from './fx/sweep.js';
import { initMagnetic } from './fx/magnetic.js';
import { initRevealTitles } from './fx/reveal-titles.js';
import { initCursor } from './fx/cursor.js';

// texto "Pendente: ..." é recado para o Gustavo: só aparece com ?draft na URL
if (new URLSearchParams(location.search).has('draft')) document.documentElement.classList.add('draft');

// antes das fontes: o que não mede texto (o idioma primeiro: os outros módulos leem o texto já traduzido)
applyLang();
initMotion();
initClock();
initPersonas();
mountHeroArt();

/* ---------- Boot ---------- */
document.fonts.ready.then(() => {
  initHero();
  initNav();
  initMenu();
  initManifesto();
  initWork();
  initStack();
  initDesign();
  initAbout();
  initContact();
  initPersonaReactions();
  initTravel();
  initSweep();
  initMagnetic();
  initRevealTitles();
  initCursor();
  revealHero();
  ScrollTrigger.refresh();
  finishSwap(lenis); // veio de uma troca de idioma: volta ao mesmo ponto e levanta a cortina
});
