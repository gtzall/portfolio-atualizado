// Persona viajante: o companheiro sai do hero e voa para uma pose em cada seção.
// Sem movimento completo ele fica parado no canto (CSS) e este módulo não faz nada.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$ } from '../core/dom.js';
import { reduced, lenis } from '../core/motion.js';

/* ---------- Persona viajante: sai do hero e acompanha a leitura, mudando de lugar por seção ---------- */
// Cada seção tem uma "pose" (posição, escala, inclinação, lado do balão). A troca é um voo com expo.out
// e um amassadinho ao pousar. Cada pose cabe inteira na tela e fica em área livre; o scroll a faz inclinar.
export function initTravel() {
  const el = $('[data-buddy]');
  if (reduced) return; // estático no canto (CSS) quando a pessoa pediu menos movimento
  const W = () => el.offsetWidth, vw = () => innerWidth, vh = () => innerHeight, small = () => innerWidth < 760;
  // prévia dos saves (desktop): painel fixo à direita; a persona senta em cima dele
  const preview = () => { const pw = Math.min(vw() * 0.3, 420); return { pw, ph: pw * 0.625 }; };
  const POSES = {
    '.manifesto': () => (small()
      ? { x: vw() - W() * 0.8 - 12, y: vh() - W() * 0.8 - 20, s: 0.8, r: -4, left: false }
      : { x: vw() * 0.05, y: vh() - W() * 1.3 - 28, s: 1.3, r: 8, left: true }),
    '#projetos': () => {
      if (small()) return { x: vw() - W() * 0.75 - 12, y: vh() - W() * 0.75 - 84, s: 0.75, r: -4, left: false };
      const { pw, ph } = preview();
      return { x: vw() * 0.96 - pw / 2 - W() / 2, y: vh() / 2 - ph / 2 - W() * 0.8, s: 1, r: -5, left: false };
    },
    '#sobre': () => ({ hide: true }),
    '#contato': () => (small()
      ? { x: vw() - W() * 0.9 - 12, y: 84, s: 0.9, r: -6, left: false }
      : { x: vw() * 0.72, y: Math.max(96, vh() * 0.12), s: 1.3, r: -5, left: false }),
  };
  // nada sai da tela nem fica sob a nav: limita a pose ao retângulo útil, já contando a escala
  const fit = (p) => ({ ...p, x: gsap.utils.clamp(12, vw() - W() * p.s - 12, p.x), y: gsap.utils.clamp(84, vh() - W() * p.s - 16, p.y) });
  const btn = $('.buddy__btn', el);
  let pose = '.manifesto', first = true, on = el.classList.contains('is-on');
  const ava = $('.buddy__ava', el);
  const fly = (name) => {
    pose = name;
    const raw = POSES[name]();
    gsap.to(btn, { autoAlpha: raw.hide ? 0 : 1, scale: raw.hide ? 0.6 : 1, duration: 0.5, ease: 'expo.out', overwrite: 'auto' });
    // escondido não precisa respirar nem piscar: reactions.js pausa a persona
    document.dispatchEvent(new CustomEvent('buddy:away', { detail: { away: Boolean(raw.hide) } }));
    if (raw.hide) return;
    const p = fit(raw);
    el.classList.toggle('is-left', p.left);
    if (first) {
      // primeira aparição: decola de onde está a persona grande do hero
      first = false;
      const r = $('.hero__ava .persona').getBoundingClientRect();
      gsap.fromTo(el, { x: r.left + r.width / 2 - W() / 2, y: r.top + r.height / 2 - W() / 2, scale: r.width / W(), rotation: 0 },
        { x: p.x, y: p.y, scale: p.s, rotation: p.r, duration: 1.3, ease: 'expo.inOut' });
    } else {
      gsap.to(el, { x: p.x, y: p.y, scale: p.s, rotation: p.r, duration: 1.1, ease: 'expo.out', overwrite: 'auto' });
    }
    // amassadinho ao pousar (no wrapper interno, para não brigar com o voo)
    gsap.timeline().to(ava, { scaleY: 0.92, scaleX: 1.06, duration: 0.18, ease: 'power2.in', delay: 0.55 })
      .to(ava, { scaleY: 1, scaleX: 1, duration: 0.7, ease: 'expo.out' });
  };
  Object.keys(POSES).forEach((sel) => ScrollTrigger.create({
    trigger: sel,
    start: 'top 60%',
    end: 'bottom 60%',
    onToggle: (s) => { if (s.isActive && on) fly(sel); },
  }));
  // quando entra (hero saiu), voa para a pose da seção atual; ao voltar ao hero, a próxima entrada decola dele de novo
  document.addEventListener('buddy:toggle', (e) => {
    on = e.detail.on;
    if (on) fly(pose); else first = true;
  });
  // redimensionar dispara dezenas de eventos: só recalcula a pose quando a janela para de mexer
  let resizeT;
  addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => on && fly(pose), 150);
  });
  // o scroll inclina e estica de leve (velocidade do Lenis), voltando sozinho
  const lean = gsap.quickTo(ava, 'rotation', { duration: 0.8, ease: 'expo.out' });
  const lift = gsap.quickTo(ava, 'yPercent', { duration: 0.9, ease: 'expo.out' });
  lenis?.on('scroll', (e) => {
    const v = gsap.utils.clamp(-1, 1, e.velocity / 40);
    lean(v * -10);
    lift(v * -12);
  });
}
