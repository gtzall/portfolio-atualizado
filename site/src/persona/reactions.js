// Reações das personas ao que a pessoa faz na página (cursor, cliques, scroll, ócio, aba) e o balão de fala.
// Também pausa cada persona quando ela sai da tela.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$ } from '../core/dom.js';
import { reduced, lenis } from '../core/motion.js';
import { t } from '../core/i18n.js';
import { heroPersona as hero, aboutPersona as aboutP, buddyPersona as buddy } from './instances.js';

const LINES = t({
  poke: ['ei!', 'isso faz cócegas', 'oi, oi'],
  annoyed: ['tá, já entendi', 'para de me cutucar'],
  dizzy: ['calma, devagar…', 'tô tonto'],
  wake: ['hm? tô acordado!', 'não dormi não'],
  back: ['ei, voltou!'],
  card: ['esse aqui?', 'abre esse save', 'olha esse'],
  me: 'esse sou eu!',
  sections: {
    '.manifesto': 'é nisso que eu acredito',
    '#projetos': 'escolhe um save',
    '#ferramentas': 'é com isso que eu construo',
    '#contato': 'bora conversar?',
  },
  copied: ['copiado! me chama lá'],
  away: 'ei, volta aqui ✦',
}, {
  poke: ['hey!', 'that tickles', 'hi, hi'],
  annoyed: ['okay, I get it', 'stop poking me'],
  dizzy: ['easy, slow down…', 'so dizzy'],
  wake: ['hm? I\'m awake!', 'I wasn\'t sleeping'],
  back: ['hey, you\'re back!'],
  card: ['this one?', 'open this save', 'look at this one'],
  me: 'that\'s me!',
  sections: {
    '.manifesto': 'this is what I believe',
    '#projetos': 'pick a save',
    '#ferramentas': 'this is what I build with',
    '#contato': 'shall we talk?',
  },
  copied: ['copied! message me'],
  away: 'hey, come back ✦',
});
const pick = (a) => a[Math.floor(Math.random() * a.length)];

// balão de fala do companheiro (decorativo: o status de verdade continua nos elementos da página)
function sayer() {
  const el = $('.buddy__say');
  let t, talkT;
  return (text, important = false) => {
    if (!important && innerWidth < 560) return;
    el.textContent = text;
    el.classList.add('is-on');
    clearTimeout(t);
    if (!reduced) { buddy.talk(true); clearTimeout(talkT); talkT = setTimeout(() => buddy.talk(false), Math.min(1800, 300 + text.length * 55)); }
    t = setTimeout(() => el.classList.toggle('is-on', false), 2400);
  };
}

/* ---------- Persona: reações ao que a pessoa faz na página ---------- */
export function initPersonaReactions() {
  const say = sayer();
  const buddyBtn = $('[data-buddy] button');
  if (reduced) {
    buddyBtn.addEventListener('click', () => say(pick(LINES.poke)));
    return;
  }
  const all = [hero, aboutP, buddy];
  const visible = new Set();
  // o companheiro é fixo e o IntersectionObserver o vê sempre; ele só vive quando a nav o liga (buddy:toggle)
  // e a viagem não o escondeu (buddy:away, na seção sobre)
  // e a persona do hero para de vez quando a pessoa aperta "pausar" (hero:pause), mesmo voltando à tela
  let buddyOn = $('[data-buddy]').classList.contains('is-on'), buddyAway = false, heroPaused = false;
  const live = (p) => visible.has(p) && (p !== buddy || (buddyOn && !buddyAway)) && !(p === hero && heroPaused);
  const sync = (p) => (live(p) ? p.resume() : p.pause());
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const p = all.find((q) => q.svg === e.target);
    if (e.isIntersecting) visible.add(p); else visible.delete(p);
    sync(p);
  }));
  all.forEach((p) => io.observe(p.svg));
  document.addEventListener('buddy:toggle', (e) => { buddyOn = e.detail.on; sync(buddy); });
  document.addEventListener('buddy:away', (e) => { buddyAway = e.detail.away; sync(buddy); });
  document.addEventListener('hero:pause', (e) => { heroPaused = e.detail.paused; sync(hero); });
  const seen = () => all.filter(live);
  // o olhar acompanha o cursor mesmo com o palco pausado (só responde à pessoa, não se mexe sozinho)
  const watching = () => all.filter((p) => visible.has(p) && (p !== buddy || (buddyOn && !buddyAway)));

  // olhar: segue o cursor (sem timidez: o Gustavo não quer o rosto corando no hover)
  let frame = 0, last;
  addEventListener('pointermove', (e) => {
    last = e;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      watching().forEach((p) => {
        if (p.holdUntil > performance.now()) return;
        const r = p.svg.getBoundingClientRect();
        // centro entre os olhos (não do desenho todo): o olhar mira o cursor de verdade
        const cx = r.left + r.width * 0.51, cy = r.top + r.height * 0.61;
        p.lookAt((last.clientX - cx) / Math.max(160, innerWidth * 0.3), gsap.utils.clamp(-0.6, 0.6, (last.clientY - cy) / Math.max(200, innerHeight * 0.5)));
      });
    });
  }, { passive: true });

  // cutucar: 1 clique ri, vários seguidos irritam
  const poke = (p) => {
    const now = performance.now();
    p.pokes = (p.pokes || []).filter((t) => now - t < 2200).concat(now);
    const annoyed = p.pokes.length >= 3;
    if (annoyed) p.pokes = [];
    p.react(annoyed ? 'annoyed' : 'poke');
    if (p === buddy) say(pick(annoyed ? LINES.annoyed : LINES.poke));
  };
  [hero, aboutP].forEach((p) => p.svg.addEventListener('click', () => poke(p)));
  buddyBtn.addEventListener('click', () => poke(buddy));

  // scroll muito rápido: tontura
  let lastDizzy = 0, navJump = 0;
  document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"], .vn__choice')) navJump = performance.now(); });
  lenis?.on('scroll', (e) => {
    const now = performance.now();
    if (Math.abs(e.velocity) < 110 || now - lastDizzy < 6000 || now - navJump < 1800) return;
    lastDizzy = now;
    seen().forEach((p) => p.react('dizzy'));
    if (live(buddy)) say(pick(LINES.dizzy));
  });

  // parado: boceja, cochila, dorme; qualquer movimento acorda (assustado)
  let idleT, sleepT, asleep = false;
  const wake = () => {
    clearTimeout(idleT); clearTimeout(sleepT);
    if (asleep) {
      asleep = false;
      all.forEach((p) => p.setBase('neutral'));
      seen().forEach((p) => p.react('surprised', 0.5));
      if (live(buddy)) say(pick(LINES.wake));
    }
    idleT = setTimeout(() => {
      asleep = true;
      seen().forEach((p) => p.react('yawn'));
      setTimeout(() => asleep && all.forEach((p) => p.setBase('sleepy')), 2200);
      sleepT = setTimeout(() => asleep && all.forEach((p) => p.setBase('asleep')), 7000);
    }, 45000);
  };
  ['pointermove', 'keydown', 'wheel', 'touchstart'].forEach((t) => addEventListener(t, wake, { passive: true }));
  wake();

  // voltou para a aba
  const title = document.title;
  document.addEventListener('visibilitychange', () => {
    document.title = document.hidden ? LINES.away : title;
    if (document.hidden) return;
    seen().forEach((p) => p.react('happy', 1.2));
    if (live(buddy)) say(pick(LINES.back));
  });

  // projetos: o companheiro se interessa pelo card sob o cursor
  $$('.slot').forEach((slot) => {
    slot.addEventListener('pointerenter', () => {
      if (buddy.busy) return;
      buddy.setFace('interested');
      if (slot.dataset.id === 'portfolio') { buddy.holdUntil = performance.now() + 1800; buddy.lookAt(0, 1); }
      say(slot.dataset.id === 'portfolio' ? LINES.me : pick(LINES.card));
    });
    slot.addEventListener('pointerleave', () => { buddy.holdUntil = 0; if (!buddy.busy) buddy.setFace(buddy.base); });
  });
  // narração: o companheiro comenta cada seção na primeira vez que ela aparece
  Object.entries(LINES.sections).forEach(([sel, line]) => ScrollTrigger.create({
    trigger: sel,
    start: 'top 55%',
    once: true,
    onEnter: () => { if (live(buddy)) { buddy.react('smile', 1); say(line, true); } },
  }));
  // diálogo do hero: passar nas escolhas faz ele sorrir
  $$('.vn__choice').forEach((a) => {
    a.addEventListener('pointerenter', () => !hero.busy && hero.setFace('smile'));
    a.addEventListener('pointerleave', () => !hero.busy && hero.setFace(hero.base));
  });
  document.addEventListener('persona:copied', () => { buddy.react('wink'); aboutP.react('happy'); say(pick(LINES.copied)); });
}
