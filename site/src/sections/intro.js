// Abertura em colagem, sem nome: sobre a tinta escura, recortes das fotos dele (cinza × carmim, borda rasgada)
// são colados um a um, com fita e um papel com a estrela; a persona entra por cima como adesivo recortado,
// acorda, olha para os lados e sorri de canto. Aí a colagem se desfaz, a tinta rasga ao meio e o hero aparece
// com a persona já no lugar. Uma vez por sessão (o <head> decide e marca .is-intro); clique, tecla ou toque acelera.
import { gsap } from 'gsap';
import { $, $$ } from '../core/dom.js';
import { reduced, lenis } from '../core/motion.js';
import { personaMarkup, createPersona } from '../persona/persona.js';
import { heroPersona } from '../persona/instances.js';

// onde cada recorte cai: [esquerda, topo, largura, altura] em % da tela e a inclinação final
const LAYOUT = {
  wide: [[-2, 2, 34, 54, -6], [62, -3, 38, 50, 5], [27, 38, 30, 58, 3], [66, 48, 36, 54, -4], [-4, 57, 33, 48, 7], [37, -6, 27, 44, -9]],
  tall: [[-8, -2, 62, 34, -5], [44, 5, 62, 30, 6], [12, 29, 70, 30, 3], [-10, 55, 64, 30, -6], [46, 61, 62, 32, 5], [6, 80, 72, 26, -3]],
};

// borda de papel rasgado: cada lado vira uma linha de pontos com um pouco de ruído
function torn(j = 2.4, n = 10) {
  const r = () => Math.random() * j, pts = [];
  for (let i = 0; i <= n; i++) pts.push(`${(i / n) * 100}% ${r()}%`);
  for (let i = 1; i <= n; i++) pts.push(`${100 - r()}% ${(i / n) * 100}%`);
  for (let i = n - 1; i >= 0; i--) pts.push(`${(i / n) * 100}% ${100 - r()}%`);
  for (let i = n - 1; i > 0; i--) pts.push(`${r()}% ${(i / n) * 100}%`);
  return `polygon(${pts.join(',')})`;
}

// o rasgo do meio: os mesmos pontos fecham a metade de cima e a de baixo, sem fresta
function split(n = 14) {
  const edge = Array.from({ length: n + 1 }, (_, i) => [(i / n) * 100, 50 + (Math.random() - 0.5) * 9]);
  const line = edge.map(([x, y]) => `${x}% ${y}%`);
  return [
    `polygon(0 0, 100% 0, ${[...line].reverse().join(',')})`,
    `polygon(${line.join(',')}, 100% 100%, 0 100%)`,
  ];
}

const STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0C52 38 62 48 100 50 62 52 52 62 50 100 48 62 38 52 0 50 38 48 48 38 50 0Z"/></svg>';

// reveal = revealHero (sections/hero.js): a persona do hero já está no lugar; órbita e diálogo entram por último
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

  const layout = innerWidth < innerHeight ? LAYOUT.tall : LAYOUT.wide;
  const [top, bottom] = split();
  el.innerHTML = `<i class="intro__half" style="clip-path:${top}"></i><i class="intro__half" style="clip-path:${bottom}"></i>`
    + layout.map(([l, tp, w, h], i) => `<div class="intro__p" style="left:${l}%;top:${tp}%;width:${w}%;height:${h}%;clip-path:${torn()};background-image:url(/img/intro-${i + 1}.webp)"></div>`).join('')
    + '<span class="intro__tape" style="left:6%;top:4%"></span><span class="intro__tape" style="left:71%;top:2%;rotate:12deg"></span>'
    + `<div class="intro__paper" style="clip-path:${torn(4, 6)}">${STAR}</div>`
    + `<div class="intro__ava">${personaMarkup()}</div>`;

  // a persona da abertura fica exatamente onde está a do hero: quando a colagem sai, não há salto
  const ava = $('.intro__ava', el), r = $('[data-hero-ava]').getBoundingClientRect();
  Object.assign(ava.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px` });
  const p = createPersona($('.persona', ava), { interactive: false });
  p.setFace('sleepy', 0);
  heroPersona.setFace('smirk', 0);
  lenis?.stop();

  const pieces = $$('.intro__p', el), halves = $$('.intro__half', el), tapes = $$('.intro__tape', el), paper = $('.intro__paper', el);
  pieces.forEach((pc, i) => gsap.set(pc, { rotation: layout[i][4] }));
  gsap.set(ava, { rotation: -3 });
  // cada recorte sai voando para longe do centro da tela, sempre até fora dela (o do meio também)
  const away = (pc) => {
    const b = pc.getBoundingClientRect();
    let dx = b.left + b.width / 2 - innerWidth / 2, dy = b.top + b.height / 2 - innerHeight / 2;
    const len = Math.hypot(dx, dy);
    if (len < 40) { dx = 0; dy = 1; } else { dx /= len; dy /= len; }
    const far = Math.max(innerWidth, innerHeight) * 1.2;
    return [dx * far, dy * far];
  };

  const events = ['pointerdown', 'keydown', 'touchstart'];
  const skip = () => tl.timeScale(5);
  const tl = gsap.timeline({
    paused: true,
    onComplete: () => {
      events.forEach((e) => removeEventListener(e, skip));
      el.remove();
      lenis?.start();
    },
  })
    // colando: cada recorte bate na mesa de cima, girando e encolhendo até o lugar
    .from(pieces, { scale: 1.45, autoAlpha: 0, rotation: (i) => layout[i][4] + (i % 2 ? 18 : -18), duration: 0.34, ease: 'expo.out', stagger: 0.085 }, 0)
    .from(tapes, { scaleX: 0, autoAlpha: 0, duration: 0.18, ease: 'power2.out', stagger: 0.06 }, 0.42)
    .from(paper, { y: 60, rotation: -24, autoAlpha: 0, duration: 0.4, ease: 'back.out(2)' }, 0.5)
    .from(ava, { scale: 0.5, rotation: -14, autoAlpha: 0, duration: 0.5, ease: 'back.out(1.7)' }, 0.68)
    .call(() => p.setFace('neutral', 0.25), [], 0.95)
    .call(() => p.lookAt(-0.9, 0), [], 1.3)
    .call(() => p.lookAt(0.9, 0), [], 1.5)
    .call(() => { p.lookAt(0, 0); p.setFace('smirk', 0.3); }, [], 1.7)
    .call(() => reveal({ ava: false, delay: 0.6 }), [], 1.85)
    // descolando: os recortes voam, a tinta rasga ao meio e o adesivo perde a borda, virando a persona do hero
    .to([...pieces, paper, ...tapes], {
      x: (i, t) => away(t)[0], y: (i, t) => away(t)[1], rotation: (i) => `+=${i % 2 ? 28 : -28}`,
      duration: 0.6, ease: 'power3.in', stagger: { each: 0.025, from: 'center' },
    }, 1.85)
    .to(halves[0], { yPercent: -100, duration: 0.8, ease: 'power3.inOut' }, 2.0)
    .to(halves[1], { yPercent: 100, duration: 0.8, ease: 'power3.inOut' }, 2.0)
    .to(ava, { rotation: 0, '--o': 0, duration: 0.45, ease: 'power2.out' }, 2.0)
    .to(ava, { autoAlpha: 0, duration: 0.15 }, 2.85);
  events.forEach((e) => addEventListener(e, skip, { once: true, passive: true }));

  // os recortes são leves (≈160 KB juntos); espera eles decodificarem, mas nunca mais que 700 ms
  const ready = Promise.all(pieces.map((_, i) => { const im = new Image(); im.src = `/img/intro-${i + 1}.webp`; return im.decode().catch(() => {}); }));
  Promise.race([ready, new Promise((ok) => setTimeout(ok, 700))]).then(() => tl.play());
}
