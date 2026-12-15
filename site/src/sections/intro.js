// Abertura, sem nome, na linguagem das colagens dele: uma grade creme se desenha sobre a tinta, as células
// imprimem (fotos em cinza × carmim, xerox em papel, carmim chapado, a estrela) e uma barra de scanner passa.
// A persona bate na folha como adesivo e um bloco de código a comanda linha por linha: wake, look, smirk.
// No fim a folha rasga ao meio, as metades saem e o adesivo perde a borda, virando a persona do hero.
// Roda a cada carregamento pelo topo (o <head> marca .is-intro); clique, tecla ou toque acelera.
// Com movimento reduzido ela também aparece, só que montada por esmaecimento, sem nada se deslocar.
import { gsap } from 'gsap';
import { $, $$ } from '../core/dom.js';
import { reduced, lenis } from '../core/motion.js';
import { personaMarkup, createPersona } from '../persona/persona.js';
import { heroPersona } from '../persona/instances.js';

// células da folha: [coluna, linha, largura, altura, tipo, n]. A persona fica no centro (como no hero),
// então o código que a comanda (code 1) mora longe dela: embaixo no celular, à esquerda no desktop.
const SHEETS = {
  wide: { cols: 8, rows: 5, cells: [
    [1, 1, 2, 3, 'img', 1], [3, 1, 1, 1, 'red'], [4, 1, 2, 2, 'img', 2], [6, 1, 2, 1, 'code', 0], [8, 1, 1, 2, 'xer', 3],
    [3, 2, 1, 1, 'star'], [6, 2, 2, 2, 'img', 4], [3, 3, 1, 1, 'deep'], [4, 3, 2, 3, 'img', 5], [8, 3, 1, 1, 'red'],
    [1, 4, 2, 1, 'code', 1], [6, 4, 3, 2, 'xer', 6], [1, 5, 1, 1, 'deep'], [3, 5, 1, 1, 'red'],
  ] },
  tall: { cols: 4, rows: 8, cells: [
    [1, 1, 2, 2, 'img', 1], [3, 1, 2, 1, 'code', 0], [3, 2, 1, 1, 'red'], [4, 2, 1, 3, 'xer', 2], [1, 3, 1, 1, 'star'],
    [2, 3, 2, 3, 'img', 3], [1, 4, 1, 2, 'deep'], [4, 5, 1, 1, 'red'], [1, 6, 2, 2, 'img', 4], [3, 6, 2, 1, 'code', 1],
    [3, 7, 1, 2, 'img', 5], [4, 7, 1, 1, 'deep'], [1, 8, 2, 1, 'xer', 6],
  ] },
};

// o primeiro bloco se escreve sozinho; o segundo ganha uma linha a cada coisa que a persona faz
const CODE0 = '// colagem.js\nconst p = new Persona()';
const DRIVE = [['p.wake()', 1.75], ['p.look(-1)', 2.0], ['p.look(1)', 2.22], ['p.smirk()', 2.44]];

const STAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 0C52 38 62 48 100 50 62 52 52 62 50 100 48 62 38 52 0 50 38 48 48 38 50 0Z"/></svg>';

// o rasgo: uma linha vertical irregular perto do meio. As duas metades usam os mesmos pontos; a da esquerda
// passa 1px do rasgo, senão o antisserrilhado deixa uma emenda clara antes da folha abrir
function tear(n = 16) {
  const xs = Array.from({ length: n + 1 }, () => 50 + (Math.random() - 0.5) * 10);
  const line = (pad) => xs.map((x, i) => `calc(${x}% + ${pad}px) ${(i / n) * 100}%`).join(',');
  return [`polygon(0 0, ${line(1)}, 0 100%)`, `polygon(${line(0)}, 100% 100%, 100% 0)`];
}

function sheet({ cols, rows, cells }) {
  const lines = Array.from({ length: cols - 1 }, (_, i) => `<i class="intro__vl" style="left:${((i + 1) / cols) * 100}%"></i>`).join('')
    + Array.from({ length: rows - 1 }, (_, i) => `<i class="intro__hl" style="top:${((i + 1) / rows) * 100}%"></i>`).join('');
  const body = cells.map(([c, r, w, h, type, n]) => {
    const area = `grid-area:${r}/${c}/span ${h}/span ${w}`;
    if (type === 'img' || type === 'xer') return `<div class="intro__c intro__c--${type}" style="${area};background-image:url(/img/intro-${n}.webp)"></div>`;
    if (type === 'code') return `<div class="intro__c intro__c--code" style="${area}"><pre data-code="${n}"></pre></div>`;
    if (type === 'star') return `<div class="intro__c intro__c--star" style="${area}">${STAR}</div>`;
    return `<div class="intro__c intro__c--${type}" style="${area}"></div>`;
  }).join('');
  return `<div class="intro__sheet" style="--cols:${cols};--rows:${rows}">${body}${lines}</div>`;
}

// reveal = revealHero (sections/hero.js): a persona do hero já está no lugar; órbita e diálogo entram por último
export function playIntro(reveal) {
  const root = document.documentElement, el = $('[data-intro]');
  if (!root.classList.contains('is-intro') || scrollY > 10) { root.classList.remove('is-intro'); el.remove(); reveal(); return; }
  el.classList.add('is-on'); // daqui em diante o JS segura a cortina, não o tempo-limite do <head>
  root.classList.remove('is-intro');
  // o Lenis parado também marca o <html>: as duas trocas de classe juntas custam um recálculo de estilo só, não dois
  lenis?.stop();

  const spec = innerWidth < innerHeight ? SHEETS.tall : SHEETS.wide;
  const [left, right] = tear();
  // a folha existe duas vezes, uma em cada metade; antes do rasgo as duas juntas parecem uma só.
  // Atrás de cada metade, uma tira creme com o mesmo recorte faz a fibra branca do papel rasgado.
  const half = (clip, side) => `<div class="intro__half intro__half--${side}"><i class="intro__fiber" style="clip-path:${clip}"></i><div class="intro__clip" style="clip-path:${clip}">${sheet(spec)}</div></div>`;
  el.innerHTML = half(left, 'l') + half(right, 'r') + '<i class="intro__scan"></i>' + `<div class="intro__ava">${personaMarkup()}</div>`;
  // a folha fica invisível sob a tinta até a linha do tempo dela existir (tarefa seguinte): sem quadro com a folha pronta
  const parts = [...el.children];
  parts.forEach((c) => { c.style.visibility = 'hidden'; });

  // a persona da abertura fica exatamente onde está a do hero: quando a folha sai, não há salto.
  // Mede de novo logo antes de ela entrar: no modo reduzido a transição de 1ms (base.css) ainda corre no primeiro quadro
  const ava = $('.intro__ava', el);
  const place = () => { const r = $('[data-hero-ava]').getBoundingClientRect(); Object.assign(ava.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px` }); };
  place();
  const p = createPersona($('.persona', ava), { interactive: false });
  p.setFace('sleepy', 0);
  heroPersona.setFace('smirk', 0);
  // montar a folha e montar a linha do tempo dela em tarefas separadas: cada metade recalcula o estilo de mil elementos
  setTimeout(() => {
    parts.forEach((c) => { c.style.visibility = ''; });

    const n = spec.cells.length;
    const cells = $$('.intro__c', el), vl = $$('.intro__vl', el), hl = $$('.intro__hl', el);
    const halves = $$('.intro__half', el), fibers = $$('.intro__fiber', el), scan = $('.intro__scan', el);
    const code0 = $$('[data-code="0"]', el), code1 = $$('[data-code="1"]', el);
    const write = (els, text) => els.forEach((e) => { e.textContent = text; });
    // mesma ordem de impressão nas duas cópias da folha, senão a célula que cruza o rasgo imprime em dois tempos
    const order = gsap.utils.shuffle([...Array(n).keys()]);
    const at = (i) => order[i % n] * (reduced ? 0.04 : 0.055);

    let driven = '// cena.js';
    write(code1, driven);
    const drive = (line, act) => () => { driven += `\n${line}`; write(code1, driven); act(); };
    const acts = [
      () => p.setFace('neutral', 0.25),
      () => p.lookAt(-0.9, 0),
      () => p.lookAt(0.9, 0),
      () => { p.lookAt(0, 0); p.setFace('smirk', 0.3); },
    ];

    const events = ['pointerdown', 'keydown', 'touchstart'];
    const skip = () => tl.timeScale(5);
    const done = () => { events.forEach((e) => removeEventListener(e, skip)); el.remove(); lenis?.start(); };
    const tl = gsap.timeline({ paused: true, onComplete: done });
    const typed = { k: 0 };

    if (reduced) {
      // sem deslocamento: grade, células e adesivo aparecem por esmaecimento, a folha inteira some no fim
      gsap.set(fibers, { autoAlpha: 0 });
      tl.from([...vl, ...hl], { autoAlpha: 0, duration: 0.4 }, 0)
        .from(cells, { autoAlpha: 0, duration: 0.3, stagger: at }, 0.2)
        .call(() => write(code0, CODE0), [], 0.4)
        .call(place, [], 0.85)
        .from(ava, { autoAlpha: 0, duration: 0.4 }, 0.9);
      DRIVE.forEach(([line, t], i) => tl.call(drive(line, acts[i]), [], t - 0.2));
      tl.call(() => reveal(), [], 2.6)
        .to(el, { autoAlpha: 0, duration: 0.5 }, 2.6);
    } else {
      gsap.set(ava, { rotation: -3 });
      tl
        // a grade se desenha: linhas de corte creme atravessando a tinta
        .from(hl, { scaleX: 0, duration: 0.55, ease: 'expo.inOut', stagger: (i) => (i % (spec.rows - 1)) * 0.05 }, 0)
        .from(vl, { scaleY: 0, duration: 0.55, ease: 'expo.inOut', stagger: (i) => (i % (spec.cols - 1)) * 0.04 }, 0.08)
        // as células imprimem de cima para baixo, em degraus, como uma copiadora
        .from(cells, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.32, ease: 'steps(6)', stagger: at }, 0.38)
        .to(typed, { k: CODE0.length, duration: 0.6, ease: 'none', onUpdate: () => write(code0, CODE0.slice(0, Math.round(typed.k))) }, 0.6)
        // a luz do scanner passa uma vez por cima de tudo
        .fromTo(scan, { yPercent: -100, autoAlpha: 1 }, { yPercent: 900, duration: 0.7, ease: 'power1.inOut' }, 0.9)
        .set(scan, { autoAlpha: 0 }, 1.6)
        // a estrela é carimbada
        .from($$('.intro__c--star svg', el), { scale: 2.4, rotation: -40, autoAlpha: 0, duration: 0.3, ease: 'expo.out' }, 1.25)
        // o adesivo bate na folha, que treme com o tapa
        .call(place, [], 1.35)
        .from(ava, { scale: 1.5, rotation: -14, autoAlpha: 0, duration: 0.36, ease: 'expo.out' }, 1.4)
        .fromTo(halves, { x: 0 }, { x: 5, duration: 0.05, repeat: 3, yoyo: true, ease: 'none' }, 1.48);
      DRIVE.forEach(([line, t], i) => tl.call(drive(line, acts[i]), [], t));
      tl.call(() => reveal({ ava: false, delay: 0.5 }), [], 2.65)
        // o rasgo: as metades se soltam um pouco, depois saem cada uma para um lado
        .set(fibers, { autoAlpha: 1 }, 2.65)
        .set(el, { backgroundColor: 'transparent' }, 2.65)
        .to(halves[0], { xPercent: -3, rotation: -1.5, duration: 0.25, ease: 'power2.out' }, 2.65)
        .to(halves[1], { xPercent: 3, rotation: 1.5, duration: 0.25, ease: 'power2.out' }, 2.65)
        .to(halves[0], { xPercent: -110, rotation: -9, duration: 0.7, ease: 'power3.in' }, 2.9)
        .to(halves[1], { xPercent: 110, rotation: 9, duration: 0.7, ease: 'power3.in' }, 2.9)
        .to(ava, { rotation: 0, '--o': 0, duration: 0.45, ease: 'power2.out' }, 2.9)
        .to(ava, { autoAlpha: 0, duration: 0.15 }, 3.6);
    }
    events.forEach((e) => addEventListener(e, skip, { once: true, passive: true }));

    // as fotos são leves (≈160 KB juntas) e o <head> já pediu; espera decodificarem, mas nunca mais que 700 ms
    const ready = Promise.all([1, 2, 3, 4, 5, 6].map((i) => { const im = new Image(); im.src = `/img/intro-${i}.webp`; return im.decode().catch(() => {}); }));
    Promise.race([ready, new Promise((ok) => setTimeout(ok, 700))]).then(() => tl.play());
  });
}
