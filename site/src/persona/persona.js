// Persona do Gustavo: o avatar dele redesenhado em vetor (camadas em persona-art.js) com um rig de expressões.
// Partes estáticas (cabelo, rosto, orelhas, nariz, sobrancelhas, delineado) ficam num sprite único e cada
// instância usa <use>. Olhos, boca (paramétrica), blush e efeitos são da instância, para poderem reagir.
import { gsap } from 'gsap';
import { ART, EYE_OPEN, SKIN } from './persona-art.js';

const INK = '#120a10';
const PLUM = '#5e0b16';
const SCLERA = '#f4ece7';
const SHADE = '#c9aca6';
const SILVER = '#d8d5de';
const SILVER_D = '#8d8698';
const SPARK = 'M0-50C2-14 14-2 50 0 14 2 2 14 0 50-2 14-14 2-50 0-14-2-2-14 0-50Z';

const EYES = {
  l: { cx: 275, cy: 402, r: 26.5, pivot: [266, 430], closed: 'M213 401C228 424 254 438 282 439C298 439 311 435 319 430', happy: 'M220 428Q266 386 318 426' },
  r: { cx: 448, cy: 397, r: 27, pivot: [446, 428], closed: 'M499 395C490 418 466 435 440 437C422 438 404 433 394 428', happy: 'M396 426Q446 384 494 420' },
};
const BROW_PIVOT = { l: [270, 371], r: [443, 366] };

/* ---------- boca paramétrica ---------- */
const MOUTH0 = { x: 0, y: 549, w: 60, smile: 0, tiltL: 0, tiltR: 0, open: 0, up: 21, low: 27, teeth: 0 };
export const MOUTHS = {
  neutral: {},
  smile: { w: 64, smile: 8, up: 15, low: 20 },
  smallSmile: { w: 56, smile: 5, up: 18, low: 23 },
  grin: { w: 62, smile: 9, open: 6, up: 14, low: 18, teeth: 1 },
  laugh: { w: 62, smile: 10, open: 9, up: 13, low: 16, teeth: 1 },
  o: { w: 22, smile: -1, open: 12, up: 13, low: 15 },
  flat: { w: 54, smile: -2, up: 14, low: 17 },
  sad: { w: 50, smile: -8, up: 16, low: 21 },
  smirk: { w: 60, smile: 2, tiltR: 10, up: 17, low: 22 },
  yawn: { w: 30, smile: -1, open: 40, up: 10, low: 12 },
};
const mouthOf = (name) => ({ ...MOUTH0, ...MOUTHS[name] });

const f = (n) => Math.round(n * 10) / 10;
// curva A -> M -> B com tangente horizontal em M (k controla o quanto a curva "abre" nos cantos)
const via = (A, M, B, k = 0.75) =>
  `C${f(A[0] + (M[0] - A[0]) * 0.4)} ${f(A[1] + (M[1] - A[1]) * k)} ${f(M[0] - (M[0] - A[0]) * 0.45)} ${f(M[1])} ${f(M[0])} ${f(M[1])}` +
  `C${f(M[0] + (B[0] - M[0]) * 0.45)} ${f(M[1])} ${f(B[0] - (B[0] - M[0]) * 0.4)} ${f(B[1] + (M[1] - B[1]) * k)} ${f(B[0])} ${f(B[1])}`;
export function mouthPaths(p) {
  const cx = 357 + p.x, cy = p.y;
  const L = [cx - p.w, cy - 2 - p.smile - p.tiltL], R = [cx + p.w, cy - 2 - p.smile - p.tiltR];
  const T = [cx, cy - p.open * 0.25], Bm = [cx, cy + p.open * 0.75];
  const pk = Math.min(16, p.w * 0.3), top = cy - p.up - (p.tiltL + p.tiltR) * 0.2;
  const pL = [cx - pk, top], pR = [cx + pk, top], dip = [cx, top + 3.5];
  const upTop = `M${f(L[0])} ${f(L[1])}C${f(L[0] + 14)} ${f(L[1] - p.up * 0.25)} ${f(pL[0] - 16)} ${f(pL[1] + 0.5)} ${f(pL[0])} ${f(pL[1])}` +
    `C${f(pL[0] + 7)} ${f(pL[1] - 0.5)} ${f(dip[0] - 5)} ${f(dip[1] - 1)} ${f(dip[0])} ${f(dip[1])}` +
    `C${f(dip[0] + 5)} ${f(dip[1] - 1)} ${f(pR[0] - 7)} ${f(pR[1] - 0.5)} ${f(pR[0])} ${f(pR[1])}` +
    `C${f(pR[0] + 16)} ${f(pR[1] + 0.5)} ${f(R[0] - 14)} ${f(R[1] - p.up * 0.25)} ${f(R[0])} ${f(R[1])}`;
  const LB = [cx, Bm[1] + p.low];
  const teethH = Math.min(p.open * 0.4, 8) * p.teeth;
  const tw = p.w * 0.42, th = p.open * 0.38;
  const ringX = cx + p.w * 0.56, ringT = cy + p.open * 0.75 - 1 - p.smile * 0.4, ringB = ringT + p.low * 0.95 + 1, ringR = (ringB - ringT) / 2 + 0.5;
  return {
    up: upTop + via(R, T, L) + 'Z',
    low: `M${f(L[0])} ${f(L[1])}` + via(L, Bm, R) + via(R, LB, L, 0.9) + 'Z',
    inner: `M${f(L[0])} ${f(L[1])}` + via(L, T, R) + via(R, Bm, L) + 'Z',
    teeth: `M${f(L[0])} ${f(L[1])}` + via(L, T, R) + via(R, [cx, T[1] + teethH], L) + 'Z',
    tongue: `M${f(cx - tw)} ${f(Bm[1] + 1)}A${f(tw)} ${f(Math.max(0.1, th))} 0 0 1 ${f(cx + tw)} ${f(Bm[1] + 1)}Z`,
    line: `M${f(L[0])} ${f(L[1])}` + via(L, [cx, cy + 1.5], R),
    hi: `M${f(cx - p.w * 0.42)} ${f(Bm[1] + p.low * 0.42)}A${f(p.w * 0.3)} ${f(p.low * 0.16)} 0 1 0 ${f(cx + p.w * 0.12)} ${f(Bm[1] + p.low * 0.42)}A${f(p.w * 0.3)} ${f(p.low * 0.16)} 0 1 0 ${f(cx - p.w * 0.42)} ${f(Bm[1] + p.low * 0.42)}Z`,
    ring: `M${f(ringX - 3)} ${f(ringT)}A${f(ringR)} ${f(ringR)} 0 0 1 ${f(ringX - 3)} ${f(ringB)}`,
    lineOpacity: Math.max(0, 1 - p.open / 5),
  };
}

const spiral = (cx, cy, r = 19, turns = 2.6) => {
  let d = '';
  for (let a = 0; a <= turns * Math.PI * 2; a += 0.25) {
    const rr = (r * a) / (turns * Math.PI * 2);
    d += `${d ? 'L' : 'M'}${f(cx + Math.cos(a) * rr)} ${f(cy + Math.sin(a) * rr)}`;
  }
  return d;
};

/* ---------- markup ---------- */
// sprite com as camadas traçadas (uma vez por página). Pele = contorno vetorial + sombreado suave recortado nele.
const skinImg = (clip) => `<image href="${SKIN.src}" width="700" height="660" clip-path="url(#${clip})"/>`;
export const spriteMarkup = () => `<svg id="pa-sprite" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
<clipPath id="pa-cf"><path d="${ART.face}"/></clipPath><clipPath id="pa-cel"><path d="${ART.earL}"/></clipPath><clipPath id="pa-cer"><path d="${ART.earR}"/></clipPath>
<clipPath id="pa-cj"><path d="${ART.jaw}"/></clipPath><linearGradient id="pa-lowg" x1="0" y1="0" x2="0" y2="660" gradientUnits="userSpaceOnUse"><stop offset=".72" stop-color="#fff" stop-opacity="0"/><stop offset=".77" stop-color="#fff"/></linearGradient><mask id="pa-low" maskUnits="userSpaceOnUse" x="0" y="0" width="700" height="660"><rect width="700" height="660" fill="url(#pa-lowg)"/></mask>
<g id="pa-hair">${ART.hair.map((t) => `<path fill="${t.fill}" d="${t.d}"/>`).join('')}</g>
<g id="pa-face"><path fill="${SKIN.base}" d="${ART.face}"/>${skinImg('pa-cf')}</g>
<g id="pa-jaw" mask="url(#pa-low)"><path fill="${SKIN.base}" d="${ART.jaw}"/>${skinImg('pa-cj')}</g>
<g id="pa-earL"><path fill="${SKIN.base}" d="${ART.earL}"/>${skinImg('pa-cel')}</g>
<g id="pa-earR"><path fill="${SKIN.base}" d="${ART.earR}"/>${skinImg('pa-cer')}</g>
<image id="pa-nose" href="${SKIN.nose.src}" x="${SKIN.nose.x}" y="${SKIN.nose.y}" width="${SKIN.nose.w}" height="${SKIN.nose.h}"/>
<path id="pa-browL" d="${ART.browL}"/><path id="pa-browR" d="${ART.browR}"/>
<path id="pa-linerL" d="${ART.linerL}"/><path id="pa-linerR" d="${ART.linerR}"/>
<path id="pa-eyeL" d="${EYE_OPEN.l}"/><path id="pa-eyeR" d="${EYE_OPEN.r}"/>
</defs></svg>`;

export function mountSprite() {
  if (!document.getElementById('pa-sprite')) document.body.insertAdjacentHTML('afterbegin', spriteMarkup());
}

let uid = 0;
// label: texto alternativo; sem label o SVG é decorativo (o contêiner já se descreve)
export function personaMarkup({ label } = {}) {
  const id = `ps${++uid}`;
  const m = mouthPaths(mouthOf('neutral'));
  const eye = (k) => {
    const K = k.toUpperCase(), e = EYES[k];
    return `<g class="p-eye" data-eye="${k}">
      <g class="p-open">
        <use href="#pa-liner${K}" fill="${INK}"/>
        <g clip-path="url(#${id}-e${k})">
          <use href="#pa-eye${K}" fill="${SHADE}"/>
          <use href="#pa-eye${K}" fill="${SCLERA}" transform="translate(1 6)"/>
          <g class="p-iris"><g class="p-pupil"><circle cx="${e.cx}" cy="${e.cy}" r="${e.r}" fill="${INK}"/><path class="p-glint" d="${SPARK}" fill="#fff" transform="translate(${e.cx + 9} ${e.cy + 4}) scale(.13)" opacity="0"/></g></g>
          <path class="p-spiral" d="${spiral(e.cx - 4, e.cy + 16)}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round" opacity="0"/>
        </g>
      </g>
      <path class="p-closed" d="${e.closed}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" opacity="0"/>
      <path class="p-happy" d="${e.happy}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" opacity="0"/>
    </g>`;
  };
  const blush = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="38" ry="17" fill="#e0283a" opacity=".3"/>`;
  return `<svg class="persona" viewBox="0 0 700 660" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"'}>
  <defs>
    <clipPath id="${id}-el"><use href="#pa-eyeL"/></clipPath>
    <clipPath id="${id}-er"><use href="#pa-eyeR"/></clipPath>
    <clipPath id="${id}-m"><path class="p-m-clip" d="${m.inner}"/></clipPath>
  </defs>
  <g class="p-root">
    <g class="p-head">
      <use class="p-earL" href="#pa-earL"/><use class="p-earR" href="#pa-earR"/>
      <use class="p-face" href="#pa-face"/>
      <use class="p-hair" href="#pa-hair"/>
      <use class="p-jaw" href="#pa-jaw"/>
      <g class="p-blush" opacity="0">${blush(250, 478)}${blush(468, 474)}</g>
      <g class="p-feat">
        ${eye('l')}${eye('r')}
        <g class="p-brow" data-brow="l"><use href="#pa-browL" fill="${INK}"/></g>
        <g class="p-brow" data-brow="r"><use href="#pa-browR" fill="${INK}"/>
          <path d="M459.5 346Q471 356 466 366" fill="none" stroke="${SILVER}" stroke-width="2.6"/>
          <circle cx="459.3" cy="343.6" r="4.4" fill="${SILVER}"/><circle cx="466" cy="368.3" r="4.8" fill="${SILVER}"/>
          <circle cx="458" cy="342.2" r="1.4" fill="#fff"/><circle cx="464.6" cy="366.8" r="1.5" fill="#fff"/>
        </g>
        <g class="p-nose">
          <use href="#pa-nose"/>
          <ellipse cx="356.7" cy="476.8" rx="3.6" ry="2.6" fill="#f0a39d"/>
          <path d="M345.5 496.5A11.5 11.5 0 1 0 368 496.5" fill="none" stroke="${SILVER_D}" stroke-width="3.6" transform="translate(0 1.2)" opacity=".6"/>
          <path d="M345.5 496.5A11.5 11.5 0 1 0 368 496.5" fill="none" stroke="${SILVER}" stroke-width="3.4"/>
        </g>
        <g class="p-mouth">
          <path class="p-m-in" d="${m.inner}" fill="#3d1216"/>
          <g clip-path="url(#${id}-m)"><path class="p-m-tongue" d="${m.tongue}" fill="#b4606a"/><path class="p-m-teeth" d="${m.teeth}" fill="#f7eee9"/></g>
          <path class="p-m-up" d="${m.up}" fill="#c0817b"/>
          <path class="p-m-low" d="${m.low}" fill="#d69b92"/>
          <path class="p-m-hi" d="${m.hi}" fill="#f6d6cc" opacity=".35"/>
          <path class="p-m-line" d="${m.line}" fill="none" stroke="#5a2024" stroke-width="2.4" stroke-linecap="round"/>
          <path class="p-m-ring" d="${m.ring}" fill="none" stroke="${SILVER}" stroke-width="3.2" stroke-linecap="round"/>
        </g>
        <circle cx="495.3" cy="456.8" r="5.4" fill="${SILVER}"/><circle cx="493.6" cy="455" r="1.8" fill="#fff"/>
      </g>
      <g class="p-fx">
        <g class="p-vein" opacity="0" transform="translate(522 232)" stroke="#ff3b4a" stroke-width="5" stroke-linecap="round" fill="none">
          <path d="M-14-4Q-6-6-4-14"/><path d="M4-14Q6-6 14-4"/><path d="M14 4Q6 6 4 14"/><path d="M-4 14Q-6 6-14 4"/>
        </g>
        <g class="p-sweat" opacity="0" transform="translate(540 330)"><path d="M0-18C6-6 11 2 11 8A11 11 0 0 1-11 8C-11 2-6-6 0-18Z" fill="#f4ece7" stroke="${PLUM}" stroke-width="2.5"/><path d="M-4 6A4 4 0 0 0 0 11" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g>
        <g class="p-bang" opacity="0" transform="translate(585 210)" fill="${PLUM}"><path d="M-6-44L6-44 3 0-3 0Z"/><circle cy="13" r="6.5"/></g>
        <g class="p-zs" fill="${PLUM}" font-family="UnifrakturMaguntia, serif" font-size="46">
          <text class="p-z" x="548" y="236" opacity="0">z</text><text class="p-z" x="548" y="236" opacity="0">z</text><text class="p-z" x="548" y="236" opacity="0">z</text>
        </g>
        <g class="p-stars" opacity="0">${[0, 1, 2].map(() => `<path class="p-star" d="${SPARK}" fill="${PLUM}" transform="translate(357 96) scale(.3)"/>`).join('')}</g>
        <g class="p-sparkles" opacity="0"><path d="${SPARK}" fill="${PLUM}" transform="translate(548 372) scale(.42)"/><path d="${SPARK}" fill="${PLUM}" transform="translate(586 418) scale(.22)"/></g>
      </g>
    </g>
  </g>
</svg>`;
}

/* ---------- expressões ---------- */
// brow: [dy, inclinação] (inclinação > 0 levanta a ponta de dentro); eye: abertura (scaleY); size: escala do olho
const FACES = {
  neutral: { brow: [-2, 4], mouth: 'neutral' },
  smile: { brow: [-4, 6], eye: 0.9, mouth: 'smile', blush: 0.25 },
  shy: { brow: [-3, 7], eye: 0.88, mouth: 'smirk', blush: 0.8, look: [-9, 4] },
  happy: { brow: [-6, 6], happy: 1, mouth: 'smile', blush: 0.35 },
  laugh: { brow: [-8, 8], happy: 1, mouth: 'laugh', blush: 0.45 },
  surprised: { brow: [-14, 8], size: 1.08, iris: 0.7, mouth: 'o' },
  interested: { brow: [-6, 8], size: 1.04, glint: 1, mouth: 'smile' },
  annoyed: { brow: [4, -6], browR: [-10, -2], eye: 0.62, look: [3, -9], mouth: 'flat' },
  sleepy: { brow: [-2, 5], eye: 0.4, mouth: 'flat' },
  asleep: { brow: [-4, 6], closed: 1, mouth: 'neutral', zs: 1 },
  yawn: { brow: [-12, 14], closed: 1, mouth: 'yawn' },
  sad: { brow: [-8, 24], eye: 0.92, iris: 0.9, mouth: 'sad' },
  dizzy: { brow: [-8, 16], eye: 0.6, cross: 1, mouth: 'sad', stars: 1 },
  smirk: { brow: [-2, 2], browR: [-12, -4], eye: 0.92, mouth: 'smirk' },
};
export const FACE_NAMES = Object.keys(FACES);

export function createPersona(svg, { interactive = true } = {}) {
  const $ = (s) => svg.querySelector(s), $$ = (s) => [...svg.querySelectorAll(s)];
  const P = {
    root: $('.p-root'), head: $('.p-head'), feat: $('.p-feat'), nose: $('.p-nose'), hair: $('.p-hair'), face: $('.p-face'), jaw: $('.p-jaw'),
    earL: $('.p-earL'), earR: $('.p-earR'), blush: $('.p-blush'),
    eye: { l: $('[data-eye=l]'), r: $('[data-eye=r]') }, brow: { l: $('[data-brow=l]'), r: $('[data-brow=r]') },
    mouth: Object.fromEntries(['in', 'tongue', 'teeth', 'up', 'low', 'hi', 'line', 'ring', 'clip'].map((k) => [k, $(`.p-m-${k}`)])),
  };
  const part = (k, sel) => P.eye[k].querySelector(sel);
  const mouth = mouthOf('neutral');
  const drawMouth = () => {
    const d = mouthPaths(mouth);
    P.mouth.in.setAttribute('d', d.inner); P.mouth.clip.setAttribute('d', d.inner);
    P.mouth.tongue.setAttribute('d', d.tongue); P.mouth.teeth.setAttribute('d', d.teeth);
    P.mouth.up.setAttribute('d', d.up); P.mouth.low.setAttribute('d', d.low); P.mouth.hi.setAttribute('d', d.hi);
    P.mouth.line.setAttribute('d', d.line); P.mouth.line.style.opacity = d.lineOpacity; P.mouth.ring.setAttribute('d', d.ring);
  };
  let current = 'neutral', base = 'neutral', busy = 0, talking = null;

  const zLoop = gsap.timeline({ repeat: -1, paused: true });
  $$('.p-z').forEach((z, i) => zLoop
    .fromTo(z, { x: 0, y: 0, opacity: 0, scale: 0.5, transformOrigin: '50% 50%' }, { x: 40 + i * 6, y: -90, opacity: 1, scale: 1.1, duration: 1.8, ease: 'sine.out' }, i * 0.6)
    .to(z, { opacity: 0, duration: 0.5 }, i * 0.6 + 1.3));
  const starLoop = gsap.timeline({ repeat: -1, paused: true });
  $$('.p-star').forEach((s, i) => {
    const o = { a: (i / 3) * Math.PI * 2 };
    starLoop.to(o, { a: o.a + Math.PI * 2, duration: 1.4, ease: 'none', onUpdate: () => s.setAttribute('transform', `translate(${f(357 + Math.cos(o.a) * 150)} ${f(110 + Math.sin(o.a) * 34)}) scale(.3)`) }, 0);
  });

  function setFace(name, dur = 0.35) {
    const F = FACES[name] || FACES.neutral;
    current = name;
    const ease = 'power3.out';
    ['l', 'r'].forEach((k) => {
      const [dy, tilt] = (k === 'r' && F.browR) || F.brow;
      gsap.to(P.brow[k], { y: dy, rotation: k === 'l' ? -tilt : tilt, svgOrigin: BROW_PIVOT[k].join(' '), duration: dur, ease });
      gsap.to(part(k, '.p-open'), { scaleY: (F.eye ?? 1) * (F.size ?? 1), scaleX: F.size ?? 1, autoAlpha: F.happy || F.closed ? 0 : 1, svgOrigin: EYES[k].pivot.join(' '), duration: dur, ease });
      // pupila menor desce para o meio da abertura (senão some sob o delineado)
      gsap.to(part(k, '.p-pupil'), { scale: F.spiral ? 0 : F.iris ?? 1, x: (F.look?.[0] ?? 0) + (F.cross ? (k === 'l' ? 9 : -9) : 0), y: (1 - (F.iris ?? 1)) * 26 + (F.look?.[1] ?? 0), svgOrigin: `${EYES[k].cx} ${EYES[k].cy}`, duration: dur, ease });
      gsap.to(part(k, '.p-glint'), { opacity: F.glint ? 1 : 0, duration: dur });
      gsap.to(part(k, '.p-spiral'), { opacity: F.spiral ? 1 : 0, duration: dur });
      gsap.to(part(k, '.p-happy'), { opacity: F.happy ? 1 : 0, duration: dur * 0.6 });
      gsap.to(part(k, '.p-closed'), { opacity: F.closed ? 1 : 0, duration: dur * 0.6 });
    });
    if (!talking) gsap.to(mouth, { ...mouthOf(F.mouth), duration: dur * 1.1, ease: 'power2.out', onUpdate: drawMouth, overwrite: 'auto' });
    gsap.to(P.blush, { opacity: F.blush ?? 0, duration: dur * 1.4 });
    const fx = (sel, on) => gsap.to($(sel), { opacity: on ? 1 : 0, duration: dur });
    fx('.p-vein', F.vein); fx('.p-sweat', F.sweat); fx('.p-bang', F.bang); fx('.p-stars', F.stars);
    if (F.vein) gsap.fromTo($('.p-vein'), { scale: 0.6, svgOrigin: '0 0' }, { scale: 1.1, duration: 0.25, yoyo: true, repeat: 3 });
    if (F.bang) gsap.fromTo($('.p-bang'), { y: 12, scale: 0.6 }, { y: 0, scale: 1, duration: 0.3, ease: 'back.out(3)' });
    if (F.zs) zLoop.play(0); else { zLoop.pause(); gsap.to($$('.p-z'), { opacity: 0, duration: 0.2 }); }
    if (F.stars) starLoop.play(); else starLoop.pause();
    if (F.spiral) $$('.p-spiral').forEach((s, i) => gsap.fromTo(s, { rotation: 0 }, { rotation: 720, svgOrigin: `${EYES['lr'[i]].cx - 4} ${EYES['lr'[i]].cy + 16}`, duration: 2, ease: 'none' }));
    return api;
  }

  function blink(which = 'both') {
    if (FACES[current].happy || FACES[current].closed) return;
    (which === 'both' ? ['l', 'r'] : [which]).forEach((k) => {
      const open = part(k, '.p-open'), sy = gsap.getProperty(open, 'scaleY');
      gsap.timeline()
        .to(open, { scaleY: 0.06, svgOrigin: EYES[k].pivot.join(' '), duration: 0.07, ease: 'power2.in' })
        .to(open, { scaleY: sy, duration: 0.11, ease: 'power2.out' }, '+=0.04');
    });
  }

  // olhar + virar a cabeça (paralaxe entre camadas dá a ilusão de 3D)
  // expo.out com tempos escalonados: olhos chegam primeiro, rosto depois, cabelo por último (follow-through)
  const qt = (el, prop, d = 0.7) => gsap.quickTo(el, prop, { duration: d, ease: 'expo.out' });
  gsap.set(P.head, { svgOrigin: '357 600' });
  gsap.set(P.hair, { svgOrigin: '357 120' });
  const mv = {
    irisLx: qt(part('l', '.p-iris'), 'x', 0.45), irisLy: qt(part('l', '.p-iris'), 'y', 0.45),
    irisRx: qt(part('r', '.p-iris'), 'x', 0.45), irisRy: qt(part('r', '.p-iris'), 'y', 0.45),
    featX: qt(P.feat, 'x'), featY: qt(P.feat, 'y'), noseX: qt(P.nose, 'x', 0.8), faceX: qt([P.face, P.jaw], 'x', 0.9),
    earLx: qt(P.earL, 'x', 0.9), earRx: qt(P.earR, 'x', 0.9),
    hairX: qt(P.hair, 'x', 1.2), hairY: qt(P.hair, 'y', 1.2), hairR: qt(P.hair, 'rotation', 1.5),
    headR: qt(P.head, 'rotation', 1.1),
  };
  let lastLook = 0, gaze = 0, lastBlink = 0;
  function lookAt(dx, dy, auto = false) {
    if (!auto) lastLook = performance.now();
    dx = gsap.utils.clamp(-1, 1, dx); dy = gsap.utils.clamp(-1, 1, dy);
    // olhar que pula de um lado ao outro vem com uma piscada (sacada), como gente faz
    if (Math.abs(dx - gaze) > 0.9 && performance.now() - lastBlink > 700) { lastBlink = performance.now(); blink(); }
    gaze = dx;
    // a íris anda o bastante para se ver de longe para onde ele olha (o olho tem ~60 de largura)
    mv.irisLx(dx * 17); mv.irisRx(dx * 17); mv.irisLy(dy * 9); mv.irisRy(dy * 9);
    mv.featX(dx * 7); mv.featY(dy * 5); mv.noseX(dx * 3); mv.faceX(dx * 1.5);
    mv.earLx(-dx * 5 + Math.min(0, dx) * 4); mv.earRx(-dx * 5 + Math.max(0, dx) * 4);
    mv.hairX(dx * 3); mv.hairY(dy * 2); mv.hairR(dx * 1.2); mv.headR(dx * 2.5);
  }

  // fala: a boca abre e fecha em sílabas aleatórias enquanto o texto digita
  function talk(on) {
    if (talking) { talking.kill(); talking = null; }
    if (!on) { gsap.to(mouth, { ...mouthOf(FACES[current].mouth), duration: 0.18, onUpdate: drawMouth }); return; }
    const step = () => {
      talking = gsap.to(mouth, { open: gsap.utils.random(3, 13), w: gsap.utils.random(46, 58), smile: gsap.utils.random(1, 5), up: 15, low: 19, teeth: 0.6, duration: gsap.utils.random(0.07, 0.13), ease: 'sine.inOut', onUpdate: drawMouth, onComplete: step });
    };
    step();
  }

  // reações com tempo: voltam sozinhas para a expressão de base
  function react(name, hold = 1.4) {
    busy++;
    const tl = gsap.timeline({ onComplete: () => { if (--busy === 0) setFace(base); } });
    // pulo no próprio <svg> (o compositor move a camada, sem repintar o desenho) com amassadinho na volta
    const jump = (h) => gsap.timeline()
      .to(svg, { yPercent: -h / 6.6, scaleY: 1.04, scaleX: 0.97, transformOrigin: '50% 100%', duration: 0.2, ease: 'power2.out' })
      .to(svg, { yPercent: 0, scaleY: 0.96, scaleX: 1.03, duration: 0.18, ease: 'power2.in' })
      .to(svg, { scaleY: 1, scaleX: 1, duration: 0.5, ease: 'expo.out' });
    const shake = (deg, n) => gsap.fromTo(P.head, { rotation: -deg }, { rotation: deg, duration: 0.1, yoyo: true, repeat: n * 2 - 1, ease: 'sine.inOut', onComplete: () => gsap.to(P.head, { rotation: 0, duration: 0.2 }) });
    if (name === 'poke') {
      tl.call(() => setFace('surprised', 0.12)).add(jump(18), 0)
        .call(() => setFace('laugh', 0.25), [], 0.45).add(shake(3, 3), 0.5).to({}, { duration: hold });
    } else if (name === 'annoyed') {
      tl.call(() => setFace('annoyed', 0.2)).add(shake(1.5, 2), 0).to({}, { duration: hold + 0.6 });
    } else if (name === 'dizzy') {
      tl.call(() => setFace('dizzy', 0.25)).fromTo(P.head, { rotation: -7 }, { rotation: 7, duration: 0.35, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 0).to(P.head, { rotation: 0, duration: 0.3 });
    } else if (name === 'wink') {
      tl.call(() => setFace('smirk', 0.2))
        .to(part('r', '.p-open'), { scaleY: 0.06, svgOrigin: EYES.r.pivot.join(' '), duration: 0.09 }, 0.05)
        .to($('.p-sparkles'), { opacity: 1, duration: 0.15 }, 0.1)
        .fromTo($$('.p-sparkles path'), { scale: 0.1, transformOrigin: '50% 50%' }, { scale: 1, rotation: 90, duration: 0.5, ease: 'back.out(2)' }, 0.1)
        .to(part('r', '.p-open'), { scaleY: FACES.smirk.eye, duration: 0.14 }, 0.5)
        .to($('.p-sparkles'), { opacity: 0, duration: 0.3 }, hold);
    } else if (name === 'yawn') {
      tl.call(() => setFace('yawn', 0.6)).to(P.head, { rotation: -3, duration: 0.8, ease: 'sine.inOut' }, 0).to(P.head, { rotation: 0, duration: 0.6 }, 1.4).to({}, { duration: 0.3 });
    } else {
      tl.call(() => setFace(name, 0.3)).to({}, { duration: hold });
    }
    return tl;
  }

  const api = {
    svg, setFace, blink, lookAt, talk, react, drawMouth,
    get face() { return current; },
    get base() { return base; },
    setBase(name) { base = name; if (!busy) setFace(name); },
    get busy() { return busy > 0; },
    pause() {}, resume() {},
  };
  if (!interactive) return api;

  // vida própria. A respiração mexe o elemento <svg> (camada no compositor, sem repintar o desenho de ~60 KB);
  // nada contínuo roda dentro do SVG, só piscadas e olhadinhas, que repintam pouco e por pouco tempo.
  const idle = [gsap.to(svg, { scaleY: 1.012, transformOrigin: '50% 100%', duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' })];
  let blinker, glancer;
  const blinkLoop = () => {
    if (!FACES[current].closed) { blink(); if (Math.random() < 0.22) gsap.delayedCall(0.22, blink); }
    blinker = gsap.delayedCall(gsap.utils.random(2.2, 5), blinkLoop);
  };
  // sem cursor por perto, ele olha em volta sozinho (sacadas curtas), como alguém pensando
  const glanceLoop = () => {
    if (performance.now() - lastLook > 2500 && !busy && !FACES[current].closed) lookAt(gsap.utils.random(-0.7, 0.7), gsap.utils.random(-0.4, 0.4), true);
    glancer = gsap.delayedCall(gsap.utils.random(1.4, 3.2), glanceLoop);
  };
  blinker = gsap.delayedCall(1.5, blinkLoop);
  glancer = gsap.delayedCall(3, glanceLoop);
  api.pause = () => { idle.forEach((t) => t.pause()); blinker.pause(); glancer.pause(); };
  api.resume = () => { idle.forEach((t) => t.resume()); blinker.resume(); glancer.resume(); };
  return api;
}
