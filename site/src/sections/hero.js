// Hero: foto autoral em duotom carmim, a faixa vermelha das colagens dele, a persona no centro e três projetos em órbita.
// A persona acompanha o scroll com o olhar e comemora o projeto clicado.
// A órbita gira sozinha, freia quando um projeto recebe o cursor ou o foco, acelera com o scroll e gira no arrasto
// (mouse ou dedo). "pausar" para tudo o que se mexe sozinho no palco, a persona inclusive. revealHero() é idempotente.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$ } from '../core/dom.js';
import { reduced, finePointer, lenis } from '../core/motion.js';
import { heroPersona } from '../persona/instances.js';
import { PROJECTS } from '../projects.js';
import { t } from '../core/i18n.js';

let heroDone = false; // a entrada já rodou?
let heroOn = true; // hero visível? (órbita, luz e vida própria só trabalham com ele na tela)
let paused = false; // botão "pausar": a vida própria do palco para inteira (WCAG 2.2.2)
let loops = [];
// spread: 0 = cartões juntos no centro (antes da entrada), 1 = órbita aberta; alpha: os cartões aparecem com ela
const orbit = { spread: reduced ? 1 : 0, alpha: reduced ? 1 : 0 };
// três projetos no ar giram no palco (com cinco, a órbita cobria o rosto no celular); a lista completa fica em Projetos
const FEATURED = PROJECTS.filter((p) => p.live).slice(0, 3);

/* ---------- Montagem: cartões da órbita ---------- */
export function mountHeroArt() {
  // cada projeto vira um cartão de papel; o clique abre o estudo de caso (sections/work.js escuta data-case-open)
  $('[data-orbit]').innerHTML = FEATURED.map((p, i) => `<li>
    <button class="ocard" type="button" data-case-open="${p.id}" aria-haspopup="dialog" aria-label="${t('Abrir o projeto', 'Open the project')} ${p.name}" style="--r:${(i % 2 ? 1 : -1) * (3 + i)}deg">
      <img src="/img/${p.cover}${p.widths ? `-${p.widths[0]}` : ''}.webp" alt="" width="320" height="200" decoding="async">
      <span class="ocard__name" aria-hidden="true">${p.name}</span>
    </button>
  </li>`).join('');
}

export function initHero() {
  heroAmbient();
  pointerFx();
  heroPhoto();
  heroOrbit();
  pauseSwitch();
}

/* ---------- Hero: entrada (sem intro: a persona já está lá, o resto do palco chega em volta dela) ---------- */
// ava: false quando a abertura (sections/intro.js) já deixou a persona no lugar
export function revealHero({ ava = true, delay = 0 } = {}) {
  if (heroDone) return;
  heroDone = true;
  if (reduced) return;
  // a fala de abertura já está escrita no HTML: quem chega lê na hora quem é e o que faz
  const tl = gsap.timeline({ delay, defaults: { ease: 'expo.out' } });
  if (ava) tl.from('.hero__ava', { y: 40, autoAlpha: 0, duration: 1.1 }, 0);
  tl.to(orbit, { spread: 1, duration: 1.6 }, 0.1)
    .to(orbit, { alpha: 1, duration: 0.7, ease: 'power2.out' }, 0.1)
    .from('.orbit__path', { autoAlpha: 0, duration: 1 }, 0.4)
    .from('.stage__ctrl', { y: -16, autoAlpha: 0, duration: 0.8 }, 0.5)
    .from('.vn', { y: 24, autoAlpha: 0, duration: 0.9 }, 0.4)
    .call(() => heroPersona.react('smile', 1.2), [], 0.7);
}

// a fala digita letra por letra com a boca acompanhando; uma fala nova interrompe a anterior
let typing = 0;
function typeVN(text) {
  const line = $('.vn__line');
  const full = text;
  clearTimeout(typing);
  if (reduced) { line.textContent = full; line.classList.add('is-done'); return; }
  line.classList.remove('is-done');
  line.textContent = '';
  let i = 0;
  heroPersona.talk(true);
  const step = () => {
    line.textContent = full.slice(0, ++i);
    if (i < full.length) typing = setTimeout(step, 28);
    else { heroPersona.talk(false); line.classList.add('is-done'); } // o cursor para de piscar quando a fala acaba
  };
  step();
}

/* ---------- Hero: vida própria (pausa fora da tela) ---------- */
function heroAmbient() {
  if (reduced) return;
  loops = [gsap.to('.hero__ava .persona', { y: -8, duration: 2.8, yoyo: true, repeat: -1, ease: 'sine.inOut' })];
  ScrollTrigger.create({
    trigger: '.hero',
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (s) => {
      heroOn = s.isActive;
      loops.forEach((l) => (s.isActive && !paused ? l.play() : l.pause()));
    },
  });
  // descendo a página, a persona acompanha com o olhar quem está indo embora
  ScrollTrigger.create({
    trigger: '.hero',
    start: 'top top',
    end: 'bottom top',
    onUpdate: (s) => { if (s.progress > 0.04 && !heroPersona.busy) heroPersona.lookAt(0, s.progress * 0.5, true); },
    onLeave: () => heroPersona.lookAt(0, 0, true),
    onLeaveBack: () => heroPersona.lookAt(0, 0, true),
  });
}

/* ---------- Vidro e inclinação pelo ponteiro ---------- */
function pointerFx() {
  const glass = $$('.glass');
  if (reduced || !finePointer) return;
  const ava = $('.hero__ava .persona');
  const tiltY = gsap.quickTo(ava, 'rotationY', { duration: 1, ease: 'expo.out' });
  const tiltX = gsap.quickTo(ava, 'rotationX', { duration: 1, ease: 'expo.out' });
  let frame = 0, last;
  addEventListener('pointermove', (e) => {
    last = e;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const { clientX: x, clientY: y } = last;
      const rects = glass.map((g) => g.getBoundingClientRect());
      glass.forEach((g, i) => {
        g.style.setProperty('--gx', `${x - rects[i].left}px`);
        g.style.setProperty('--gy', `${y - rects[i].top}px`);
      });
      if (!heroOn) return;
      const nx = x / innerWidth - 0.5, ny = y / innerHeight - 0.5;
      tiltY(nx * 16); tiltX(-ny * 10);
      orbit.tiltTo = -9 + nx * 8; // o plano da órbita acompanha o cursor
      orbit.lean = ny;
      orbit.dirty = true;
    });
  }, { passive: true });
}

/* ---------- Órbita: os projetos giram em volta da persona, em profundidade ---------- */
const TAU = Math.PI * 2;
const BASE = 0.16; // rad/s: uma volta a cada ~40 s

function heroOrbit() {
  const stage = $('.stage'), ava = $('.hero__ava');
  const items = $$('.orbit li'), n = items.length;
  const path = $('.orbit__path ellipse');
  Object.assign(orbit, { a: -Math.PI / 2, v: BASE, tilt: -9, tiltTo: -9, lean: 0, hot: -1 });
  if (!finePointer) orbit.tilt = orbit.tiltTo = -4; // sem cursor para inclinar, o anel fica quase reto
  let geo;
  const measure = () => {
    const s = stage.getBoundingClientRect(), a = ava.getBoundingClientRect(), card = items[0].offsetWidth;
    const v = $('.vn').getBoundingClientRect();
    const small = s.width < 900;
    const cx = a.left - s.left + a.width / 2;
    geo = {
      cw: card, ch: items[0].offsetHeight,
      face: { w: a.width, top: a.top - s.top, h: a.height },
      vn: { l: v.left - s.left, r: v.right - s.left, t: v.top - s.top, b: v.bottom - s.top },
      cx,
      // desktop: anel em volta da cabeça, a metade da frente abaixo do queixo.
      // tela estreita: não cabe em volta, então vira um carrossel em anel logo abaixo do rosto
      cy: a.top - s.top + a.height * (small ? 1.02 : 0.62),
      // o cartão mais aberto nunca sai do palco
      rx: Math.max(0, Math.min(small ? s.width : a.width * 0.95, Math.min(cx, s.width - cx) - card / 2 - (small ? 4 : 12))),
      ry: a.height * (small ? 0.32 : 0.3),
    };
  };

  const place = () => {
    const { cx, cy, rx, ry } = geo, k = orbit.spread;
    const t = (orbit.tilt * Math.PI) / 180, cos = Math.cos(t), sin = Math.sin(t);
    const RY = ry * (1 + orbit.lean * 0.35);
    const { cw, ch, face, vn } = geo;
    items.forEach((li, i) => {
      const th = orbit.a + (i * TAU) / n, hot = orbit.hot === i;
      const x = rx * k * Math.cos(th), y = RY * k * Math.sin(th);
      const X = cx + x * cos - y * sin, Y = cy + x * sin + y * cos;
      const depth = Math.sin(th); // > 0: metade de baixo, passa na frente da persona
      // o cartão em destaque fica inteiro e na frente, onde quer que a órbita tenha parado
      const s = hot ? 1.14 : 0.68 + 0.32 * (depth + 1) / 2;
      const hw = (cw * s) / 2, hh = (ch * s) / 2;
      // na frente, mas em cima da boca? passa por trás da cabeça
      const overFace = Math.abs(X - cx) < face.w * 0.3 && Y - hh < face.top + face.h * 0.9;
      // embaixo da caixa de diálogo: quase some e não pega clique (o projeto volta na próxima volta)
      const under = !hot && X + hw > vn.l && X - hw < vn.r && Y + hh > vn.t && Y - hh < vn.b;
      li.style.transform = `translate3d(${X}px, ${Y}px, 0) translate(-50%, -50%) scale(${s})`;
      li.style.zIndex = hot ? 8 : depth > -0.1 && !overFace ? 7 : 3;
      li.style.opacity = (hot ? 1 : (0.55 + 0.45 * (depth + 1) / 2) * (under ? 0.2 : 1)) * orbit.alpha;
      li.style.visibility = orbit.alpha ? '' : 'hidden'; // invisível também não recebe clique nem foco
      li.classList.toggle('is-under', under);
    });
    path.setAttribute('cx', cx); path.setAttribute('cy', cy);
    path.setAttribute('rx', rx * k); path.setAttribute('ry', RY * k);
    path.setAttribute('transform', `rotate(${orbit.tilt} ${cx} ${cy})`);
  };
  measure();
  new ResizeObserver(() => { measure(); place(); }).observe(stage);
  addEventListener('resize', () => { measure(); orbit.dirty = true; }, { passive: true });

  // projeto em destaque: a órbita freia e a persona se interessa (o olhar já segue o cursor; no teclado, olha para o cartão)
  // sem projeto em destaque por um tempo, a fala volta para a apresentação
  let captioned = -1, back = 0;
  const intro = $('.vn__line').textContent;
  const focusCard = (i, fromKeys) => {
    orbit.hot = i;
    orbit.dirty = true;
    if (!heroPersona.busy) heroPersona.setFace(i < 0 ? heroPersona.base : 'interested');
    clearTimeout(back);
    if (i >= 0 && i !== captioned) {
      captioned = i;
      typeVN(`${FEATURED[i].name}: ${FEATURED[i].line}`);
    }
    if (i < 0 && captioned >= 0) back = setTimeout(() => { captioned = -1; typeVN(intro); }, 3000);
    if (i >= 0 && fromKeys) {
      // o foco do teclado nunca fica escondido atrás da fala: a órbita leva o cartão para a direita do rosto (menor caminho)
      const d = ((((-0.35 - (i * TAU) / n - orbit.a) % TAU) + TAU * 1.5) % TAU) - TAU / 2;
      // quando o cartão chega: a persona olha para ele
      const arrive = () => {
        if (orbit.hot !== i) return;
        const r = items[i].getBoundingClientRect(), a = ava.getBoundingClientRect();
        heroPersona.lookAt((r.left + r.width / 2 - (a.left + a.width / 2)) / (a.width * 0.6), (r.top - a.top - a.height * 0.5) / a.height);
      };
      // overwrite 'auto': só disputa o ângulo, a entrada (spread, alpha) continua
      gsap.to(orbit, {
        a: orbit.a + d, duration: reduced ? 0 : 0.7, ease: 'expo.out', overwrite: 'auto',
        onUpdate: () => { orbit.dirty = true; if (reduced) place(); },
        onComplete: arrive,
      });
    }
    if (reduced) place();
  };
  items.forEach((li, i) => {
    li.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && focusCard(i));
    li.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && focusCard(-1));
    li.addEventListener('focusin', () => focusCard(i, true));
    li.addEventListener('focusout', () => focusCard(-1));
    li.addEventListener('click', () => heroPersona.react('happy'));
  });

  if (reduced) { place(); return; }

  // arrasto: mouse ou dedo giram a órbita; soltou, ela desacelera até a velocidade de base
  let drag = null, dragged = false;
  stage.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('.vn, .stage__ctrl')) return;
    drag = { x: e.clientX, t: performance.now() };
    dragged = false;
  });
  addEventListener('pointermove', (e) => {
    if (!drag) return;
    const now = performance.now(), dx = e.clientX - drag.x, dt = Math.max(1, now - drag.t) / 1000;
    if (Math.abs(dx) < 1) return;
    orbit.a += dx / geo.rx;
    orbit.v = gsap.utils.clamp(-6, 6, dx / geo.rx / dt);
    drag.x = e.clientX; drag.t = now;
    if (Math.abs(orbit.v) > 0.6) dragged = true;
  }, { passive: true });
  const release = () => { drag = null; };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  // um arrasto não vira clique no cartão que estava embaixo do dedo
  stage.addEventListener('click', (e) => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);

  // o scroll dá um empurrão na órbita
  lenis?.on('scroll', (e) => { if (heroOn && !drag) orbit.v += gsap.utils.clamp(-40, 40, e.velocity) * 0.004; });

  gsap.ticker.add((_, ms) => {
    if (!heroOn) return;
    const dt = Math.min(ms, 50) / 1000;
    if (!drag) {
      orbit.v += ((orbit.hot >= 0 || paused ? 0 : BASE) - orbit.v) * Math.min(1, dt * (paused ? 6 : 2.2));
      orbit.a += orbit.v * dt;
    }
    orbit.tilt += (orbit.tiltTo - orbit.tilt) * Math.min(1, dt * 3);
    const still = Math.abs(orbit.v) < 1e-3 && Math.abs(orbit.tiltTo - orbit.tilt) < 0.01 && orbit.spread === 1 && orbit.alpha === 1;
    if (still && !orbit.dirty && !drag) return;
    orbit.dirty = false;
    place();
  });
}

/* ---------- Pausar: tudo o que se mexe sozinho no palco para (WCAG 2.2.2) ---------- */
// órbita, flutuação, a vida própria da persona (respiração, piscadas, olhadas)
// e o brilho que varre os botões. A persona avisa reactions.js pelo evento, para não ser religada ao rolar.
function pauseSwitch() {
  const pause = $('[data-pause]');
  pause.addEventListener('click', () => {
    paused = !paused;
    pause.textContent = paused ? t('continuar', 'resume') : t('pausar', 'pause');
    pause.classList.toggle('is-paused', paused);
    document.documentElement.classList.toggle('fx-paused', paused);
    loops.forEach((l) => (paused || !heroOn ? l.pause() : l.play()));
    document.dispatchEvent(new CustomEvent('hero:pause', { detail: { paused } }));
  });
}

/* ---------- Foto do palco: parallax leve (cursor no desktop, scroll no celular); a foto em si não pulsa nem gira ---------- */
function heroPhoto() {
  if (reduced) return;
  const img = $('.stage__photo img');
  if (finePointer) {
    const px = gsap.quickTo(img, 'xPercent', { duration: 1.6, ease: 'expo.out' });
    const py = gsap.quickTo(img, 'yPercent', { duration: 1.6, ease: 'expo.out' });
    addEventListener('pointermove', (e) => {
      if (!heroOn) return;
      px((e.clientX / innerWidth - 0.5) * -2.4);
      py((e.clientY / innerHeight - 0.5) * -2.4);
    }, { passive: true });
  } else {
    gsap.to(img, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
}
