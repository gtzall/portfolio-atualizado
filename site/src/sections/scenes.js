// Cenas que só existem na prancha de uma marca: a abertura e a tela própria de QuizMaster, Garimpário e Martins.
// As peças são as dos próprios projetos (personagens, roupas e carros), exportadas para /img/brands.
import { $, $$ } from '../core/dom.js';
import { t } from '../core/i18n.js';
import { scrap } from './mosaic.js';

const pic = (name, cls = '', style = '') => `<img class="${cls}" src="/img/brands/${name}.webp" alt="" style="${style}">`;

/* ---------- QuizMaster: faixas de prova cruzadas, com a turma espiando por trás ---------- */
const tape = (cls, words) => `<div class="qt ${cls}"><span>${`${words} `.repeat(4)}</span><span>${`${words} `.repeat(4)}</span></div>`;
const quizOpening = `<div class="qs" aria-hidden="true">
  ${tape('qt--lilac', 'ENEM ITA UERJ')}${tape('qt--green', 'FUVEST IME')}
  ${pic('turma-nerd', 'qc qc--nerd')}${pic('turma-bruxa', 'qc qc--bruxa')}${pic('turma-tita', 'qc qc--tita')}
  ${tape('qt--coral', 'UNICAMP PROVÃO ENCCEJA')}</div>`;
const CLASS = ['pombo', 'gotica', 'nerd', 'bruxa', 'caramelo', 'descolado', 'estilosa', 'chip'];
const quizOwn = () => `<h4 class="sc__h">${t('A turma', 'The class')}</h4>
  <p class="sc__note">${t('Alunos e bichos no mesmo desenho: cabeça grande, olho arregalado e uma mania só de cada um. Passe o mouse para chamar alguém.', 'Students and animals in one drawing style: big head, wide eyes and one quirk each. Hover to call on someone.')}</p>
  <div class="qr">${CLASS.map((n, i) => `<span style="--i:${i}">${pic(`turma-${n}`)}</span>`).join('')}</div>`;

/* ---------- Garimpário: a arara, e a cor da peça que pinta a tela ---------- */
const hook = '<svg viewBox="0 0 60 34" aria-hidden="true"><path d="M30 20V13a6 6 0 1 0-6-6M30 20 4 32M30 20l26 12"/></svg>';
// fundo e tinta calculados pelo próprio site (src/lib/tint.ts do Garimpário)
const PIECES = [
  ['camisa-vermelha', t('Vermelha', 'Red'), '#B1222D', '#F6FAFC'],
  ['camisa-verde', t('Verde', 'Green'), '#5BA383', '#260A1C'],
  ['polo-roxa', t('Roxa', 'Purple'), '#623365', '#F6FAFC'],
  ['camiseta-laranja', t('Laranja', 'Orange'), '#E37931', '#260A1C'],
  ['calca-jeans', 'Jeans', '#BDE4F4', '#260A1C'],
];
const thriftOpening = `<div class="gr" aria-hidden="true">${PIECES.map(([n], i) => `<span style="--i:${i}">${hook}${pic(`peca-${n}`)}</span>`).join('')}</div>`;
const thriftOwn = () => `<div class="gc"><h4 class="sc__h">${t('A cor da peça', 'The colour of the piece')}</h4>
  <p class="sc__note">${t('Escolha uma peça: ela pinta a loja. A cor do texto é calculada junto, para nunca perder a leitura.', 'Pick a piece and it paints the shop. The text colour is computed with it, so it never stops being readable.')}</p>
  <p class="gc__word" aria-live="polite"></p>
  <div class="gc__rack">${PIECES.map(([n, label], i) => `<button type="button" data-piece="${i}" aria-pressed="false" aria-label="${label}">${hook}${pic(`peca-${n}`)}</button>`).join('')}</div>
  <p class="gc__data"></p></div>`;

/* ---------- Martins: a porta de aço sobe, e os carros aparecem na escala de verdade ---------- */
const shopOpening = (mm) => `<div class="mo" aria-hidden="true"><b>Martins</b>${pic('carro-corolla-2009')}<div class="mo__door"><span>${mm}</span></div></div>`;
// comprimentos reais usados em tools/build-cutouts.mjs do projeto, em milímetros
const CARS = [['fox-2012', 'Fox', 3823], ['corolla-2009', 'Corolla', 4540], ['freemont-2012', 'Freemont', 4888]];
const shopOwn = () => `<h4 class="sc__h">${t('Mesma escala', 'Same scale')}</h4>
  <p class="sc__note">${t('As fotos vêm de celular, cada uma de uma distância. O recorte tira o fundo e põe todos no mesmo chão, do tamanho que têm um ao lado do outro.', 'The photos come from phones, each from its own distance. The cutout drops the background and stands every car on one floor, at the size they really have side by side.')}</p>
  <ul class="mc">${CARS.map(([n, name, mm], i) => `<li style="--i:${i}">${pic(`carro-${n}`)}<i style="width:${((mm / 4888) * 86).toFixed(1)}%"></i><p><b>${name}</b><span>${t((mm / 1000).toFixed(2).replace('.', ','), (mm / 1000).toFixed(2))} m</span></p></li>`).join('')}</ul>`;

/* ---------- Este portfólio: o letreiro GTZ em cromo (fx/chrome.js); a imagem segura o lugar até o 3D chegar ---------- */
const gtzOpening = `<div class="gz" data-chrome aria-hidden="true"><picture><source media="(max-aspect-ratio: 1/1)" srcset="/img/gtz-alto.webp"><img src="/img/gtz-largo.webp" alt=""></picture></div>`;

// a assinatura: nome à mão sobre a gótica, com papéis rasgados presos por fita. As peças andam um pouco com o mouse.
const signature = () => `<h4 class="sr-only">${t('Assinatura em colagem', 'Collage signature')}</h4>
  <div class="gs" aria-hidden="true"><p class="gs__black">Gustavo<br>Almeida</p>
    ${scrap('ink-960', 31, 'gs-p gs-ink')}${scrap('rose-bg', 61, 'gs-p gs-left')}${scrap('glasses-bg', 83, 'gs-p gs-right')}
    <i class="gs-tape a"></i><i class="gs-tape b"></i>
    <p class="gs__name"><span>Gustavo</span></p></div>`;

export const SCENES = {
  portfolio: { opening: () => gtzOpening, signature },
  quizmaster: { opening: () => quizOpening, own: quizOwn },
  garimpario: { opening: () => thriftOpening, own: thriftOwn },
  martins: { opening: (d) => shopOpening(d.mark.svg), own: shopOwn },
};

// o que responde à pessoa: os olhos da marca seguem o mouse, e a peça escolhida pinta a tela
export function wireScenes(d, host, ratio, rgb, num) {
  if (d.id === 'quizmaster') {
    host.onpointermove = (e) => {
      $$('.eyes', host).forEach((el) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--lx', Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 9) / 260)).toFixed(2));
        el.style.setProperty('--ly', Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / 200)).toFixed(2));
      });
    };
  } else if (d.id === 'portfolio') {
    const gs = $('.gs', host);
    host.onpointermove = (e) => { gs.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3)); gs.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3)); };
  } else host.onpointermove = null;
  if (d.id !== 'garimpario') return;
  const box = $('.sc--own', host), buttons = $$('[data-piece]', box);
  const pick = (i) => {
    const [, label, bg, ink] = PIECES[i];
    box.style.background = bg;
    box.style.color = ink;
    box.style.setProperty('--ac', ink);
    $('.gc__word', box).textContent = `${label}.`;
    $('.gc__data', box).textContent = t(`Fundo ${bg}, texto ${ink}, contraste ${num(ratio(rgb(bg), rgb(ink)))}:1`, `Ground ${bg}, text ${ink}, contrast ${num(ratio(rgb(bg), rgb(ink)))}:1`);
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
  };
  buttons.forEach((b, i) => b.addEventListener('click', () => pick(i)));
  pick(1);
}
