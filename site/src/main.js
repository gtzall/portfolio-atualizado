// Boot do site: liga cada módulo na ordem certa. Cada módulo cuida das próprias guardas
// (movimento reduzido, ponteiro fino, pausa fora da tela); aqui só se decide o quando.
import './styles.css';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { applyLang, finishSwap } from './core/i18n.js';
import { initMotion, lenis } from './core/motion.js';
import { initPersonas } from './persona/instances.js';
import { initPersonaReactions } from './persona/reactions.js';
import { initTravel } from './persona/travel.js';
import { mountHeroArt, initHero, revealHero } from './sections/hero.js';
import { playIntro } from './sections/intro.js';
import { initNav } from './sections/nav.js';
import { initMenu } from './sections/menu.js';
import { initManifesto } from './sections/manifesto.js';
import { initDrum } from './sections/drum.js';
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
initPersonas();
mountHeroArt();

// fotos de fundo em CSS só baixam quando a seção chega a uma tela de distância (.is-near nos estilos)
const near = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('is-near'); near.unobserve(e.target); }
}), { rootMargin: '100% 0px' });
document.querySelectorAll('main > section').forEach((s) => near.observe(s));

/* ---------- Boot ---------- */
// a mesma ordem de sempre, mas com uma pausa entre os módulos: o navegador pinta e responde no meio,
// em vez de uma tarefa longa só (a abertura cobre a tela enquanto isso)
const pause = () => new Promise((r) => setTimeout(r));
document.fonts.ready.then(async () => {
  for (const init of [initHero, initNav, initMenu, initManifesto, initDrum, initWork, initStack, initDesign, initAbout, initContact,
    initPersonaReactions, initTravel, initSweep, initMagnetic, initRevealTitles, initCursor]) { init(); await pause(); }
  playIntro(revealHero);
  await pause(); // a abertura monta a folha (muitos elementos); medir os gatilhos fica para a tarefa seguinte
  ScrollTrigger.refresh();
  finishSwap(lenis); // veio de uma troca de idioma: volta ao mesmo ponto e levanta a cortina
});
