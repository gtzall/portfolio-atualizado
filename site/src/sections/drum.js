// Tambor: as telas dos projetos coladas por dentro de um cilindro que gira para cima com o scroll.
// Cada tela é cortada em tiras horizontais (é o que faz a curva em CSS 3D puro); clicar abre o estudo de caso.
// É só imagem: a lista de projetos logo abaixo tem o mesmo conteúdo para teclado e leitor de tela.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $ } from '../core/dom.js';
import { reduced, finePointer } from '../core/motion.js';
import { PROJECTS } from '../projects.js';

const ARC = 44; // graus que cada tela ocupa no cilindro
const GAP = 1.5;
const TONES = ['red', 'cream', 'ink'];

export function initDrum() {
  const root = $('.drum');
  if (reduced) return; // sem movimento a seção não aparece (CSS)
  const stage = $('.drum__stage', root), ring = $('.drum__ring', root);

  const screens = PROJECTS.flatMap((p, i) => [
    { id: p.id, name: p.name, tone: TONES[i % TONES.length] },
    { id: p.id, src: `/img/${p.cover}-${p.widths.at(-1)}.webp` },
    ...p.shots.map(([n]) => ({ id: p.id, src: `/img/${n}.webp` })),
  ]);
  const step = ARC + GAP, last = (screens.length - 1) * step;
  let panels = [], turn = 0, tilt = 0;

  const paint = () => {
    ring.style.transform = `translateZ(var(--r)) rotateY(${tilt}deg) rotateX(${-turn}deg)`;
    // só as telas de frente ficam no DOM visível: as outras não custam nada
    panels.forEach((el, i) => { el.hidden = Math.abs(i * step - turn) > 92; });
  };

  const build = () => {
    const w = Math.min(innerWidth * (innerWidth < 760 ? 0.9 : 0.66), innerHeight * 1.15);
    const h = w * 0.625, r = h / (ARC * Math.PI / 180), n = innerWidth < 760 ? 7 : 11;
    const sh = h / n;
    stage.style.setProperty('--r', `${r}px`);
    stage.style.perspective = `${r * 1.35}px`;
    ring.replaceChildren(...screens.map((s, i) => {
      const panel = document.createElement('div');
      panel.className = `drum__panel${s.tone ? ` is-${s.tone}` : ''}`;
      panel.dataset.caseOpen = s.id;
      for (let k = 0; k < n; k++) {
        const strip = document.createElement('div');
        strip.className = 'drum__strip';
        const a = i * step + ((k + 0.5) / n - 0.5) * ARC;
        // 1px a mais de altura cobre a emenda entre uma tira e outra
        strip.style.cssText = `width:${w}px;height:${sh + 1}px;margin:${-sh / 2}px ${-w / 2}px;transform:rotateX(${a}deg) translateZ(${-r}px)`;
        if (s.src) {
          strip.style.backgroundImage = `url(${s.src})`;
          strip.style.backgroundSize = `${w}px auto`;
          strip.style.backgroundPosition = `0 ${-k * sh}px`;
        } else {
          const word = document.createElement('span');
          word.textContent = s.name;
          word.style.cssText = `top:${-k * sh}px;height:${h}px;font-size:${Math.min(w * 1.45 / s.name.length, h * 0.6)}px`;
          strip.append(word);
        }
        panel.append(strip);
      }
      return panel;
    }));
    panels = [...ring.children];
    paint();
  };

  // as telas só são montadas (e baixadas) quando a seção chega perto
  let built = false, width = innerWidth;
  new IntersectionObserver((es, io) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect(); built = true; build();
  }, { rootMargin: '120% 0px' }).observe(root);
  // no celular a barra do navegador muda só a altura: não vale remontar por isso
  addEventListener('resize', () => { if (built && innerWidth !== width) { width = innerWidth; build(); } });

  const state = { p: 0 };
  gsap.to(state, {
    p: 1, ease: 'none',
    onUpdate: () => { turn = -step * 0.9 + state.p * (last + step * 1.8); paint(); },
    scrollTrigger: { trigger: root, start: 'top 60%', end: 'bottom 60%', scrub: 0.8 },
  });
  if (finePointer) {
    const lean = { y: 0 };
    const to = gsap.quickTo(lean, 'y', { duration: 0.9, ease: 'power3.out', onUpdate: () => { tilt = lean.y; paint(); } });
    stage.addEventListener('pointermove', (e) => to((e.clientX / innerWidth - 0.5) * -9));
    stage.addEventListener('pointerleave', () => to(0));
  }
  ScrollTrigger.addEventListener('refreshInit', () => { if (built) paint(); });
}
