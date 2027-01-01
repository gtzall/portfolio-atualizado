// O mosaico das aplicações: a marca em uso num quadro só. As peças são as mesmas em todas (arte, ícone, aba do navegador,
// cartaz, letra com paleta e link compartilhado); a arte, o recorte e a montagem mudam de uma marca para outra.
import { t } from '../core/i18n.js';

const pic = (name, cls = '') => `<img class="${cls}" src="/img/brands/${name}.webp" alt="" loading="lazy">`;
const photo = (src, cls = '') => `<img class="${cls}" src="/img/${src}.webp" alt="" loading="lazy">`;

// borda de papel rasgado: pontos sorteados sempre iguais (semente fixa), para a peça não mudar a cada visita
function torn(seed, step = 4, depth = 2.6) {
  let s = seed;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pts = [];
  for (let i = 0; i < 100; i += step) pts.push([i, r() * depth]);
  for (let i = 0; i < 100; i += step) pts.push([100 - r() * depth, i]);
  for (let i = 100; i > 0; i -= step) pts.push([i, 100 - r() * depth]);
  for (let i = 100; i > 0; i -= step) pts.push([r() * depth, i]);
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(',')})`;
}
export const scrap = (src, seed, cls) => `<span class="mz-scrap ${cls}"><i style="clip-path:${torn(seed + 5, 3, 3.4)}"></i><b style="clip-path:${torn(seed)}">${photo(src)}</b></span>`;

// picote de selo: meias-luas iguais nos quatro lados de um retângulo 4 por 5
const stampEdge = (() => {
  const pts = [], nx = 9, ny = 11, r = 30 / nx, bite = (at) => { for (let k = 0; k <= 6; k++) { const a = (k / 6) * Math.PI; pts.push(at(-Math.cos(a) * r, Math.sin(a) * r)); } };
  const mid = (i, n) => ((i + 0.5) * 100) / n;
  for (let i = 0; i < nx; i++) bite((u, v) => [mid(i, nx) + u, v * 0.8]);
  for (let i = 0; i < ny; i++) bite((u, v) => [100 - v, mid(i, ny) + u * 0.8]);
  for (let i = nx - 1; i >= 0; i--) bite((u, v) => [mid(i, nx) - u, 100 - v * 0.8]);
  for (let i = ny - 1; i >= 0; i--) bite((u, v) => [v, mid(i, ny) - u * 0.8]);
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')})`;
})();

// a arte de cada marca, com o recorte que é só dela
const ART = {
  // papel rasgado, como as colagens
  portfolio: () => `${scrap('rose-bg', 11, 'a')}${scrap('hero-bg-960', 23, 'b')}${scrap('glasses-bg', 47, 'c')}`,
  // adesivos recortados no contorno
  quizmaster: () => ['gotica', 'nerd', 'bruxa', 'tita', 'caramelo', 'estilosa'].map((n, i) => pic(`turma-${n}`, `mz-stick s${i}`)).join(''),
  // selos picotados, um por peça, na cor que a peça pinta
  garimpario: () => [['camisa-vermelha', '#B1222D'], ['camisa-verde', '#5BA383'], ['polo-roxa', '#623365'], ['calca-jeans', '#BDE4F4']]
    .map(([n, bg], i) => `<span class="mz-stamp p${i}"><b style="clip-path:${stampEdge}"><i style="background:${bg}">${pic(`peca-${n}`)}</i></b></span>`).join(''),
  // corte reto: o carro atravessa as faixas da própria paleta
  martins: () => `<i class="mz-lane"></i><i class="mz-lane"></i><i class="mz-lane"></i>${pic('carro-freemont-2012', 'mz-car')}`,
};

const tab = (icon, d) => `<svg class="mz-tab" viewBox="0 0 600 330" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
  <rect width="600" height="330" fill="var(--t1)"/><path d="M0 190H330q34 0 34-34V96q0-36 36-36H600V330H0Z" fill="var(--t2)"/>
  ${d.palette.slice(0, 3).map(([, hex], i) => `<circle cx="${92 + i * 82}" cy="112" r="27" fill="${hex}" stroke="var(--t3)" stroke-opacity=".35" stroke-width="2"/>`).join('')}
  <g fill="none" stroke="var(--t3)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M146 262H92l24-25M92 262l24 25"/><path d="M196 262h54l-24-25M250 262l-24 25" opacity=".4"/><path d="M304 264l30-28 30 28M314 257v32h40v-32"/></g>
  <rect x="412" y="226" width="260" height="72" rx="36" fill="var(--t3)" fill-opacity=".12"/>
  <foreignObject x="424" y="84" width="82" height="82"><div class="mz-fav">${icon}</div></foreignObject></svg>`;

// d: a marca; mark e appIcon vêm de design.js
export function mosaic(d, mark, appIcon) {
  const [cbg, cfg] = d.cover, [s0, s1, s2] = d.surfaces, title = d.type[0], text = d.type[d.body ?? d.type.length - 1];
  const fam = (css) => css.replace(/"/g, "'"), weight = /Fenda|Caprasimo|Unifraktur/.test(title[0]) ? 400 : 800;
  const art = ART[d.id]?.(), share = d.share || d.palette.map(() => 1);
  const [a, b = a, c = b] = d.screens;
  return `<div class="mz" data-brand="${d.id}" role="img" aria-label="${t(`${d.name} em uso: arte, ícone, aba do navegador, cartaz, letra, cores e link compartilhado.`, `${d.name} in use: artwork, icon, browser tab, poster, type, colours and shared link.`)}">
    <div class="mz__t mz--art" style="--i:0;background:${s1[0]};color:${s1[1] || '#fff'};--eye:${s1[0]}">${art || `<span class="mz-wall">${[[a, c], [b, a], [c, b]].map((col) => `<span>${col.map((x) => photo(x)).join('')}</span>`).join('')}</span>`}</div>
    <div class="mz__t mz--icon" style="--i:1;background:${d.plate || cbg}">${appIcon(d)}</div>
    <div class="mz__t mz--tab" style="--i:2;--t1:${s2[0]};--t2:${cbg};--t3:${cfg}">${tab(appIcon(d), d)}</div>
    <div class="mz__t mz--post" style="--i:3;background:${s2[0]};color:${s2[1] || cfg};--eye:${s2[0]}"><p style="font-family:${fam(title[1])};font-weight:${weight}">${d.concept}</p>${mark(d, s2[1] || cfg)}</div>
    <div class="mz__t mz--shot" style="--i:4">${photo(d.hero || b)}</div>
    <div class="mz__t mz--type" style="--i:5;background:${s0[0]};color:${s0[1] || cfg}"><b style="font-family:${fam(title[1])};font-weight:${weight}">Aa</b>
      <span class="mz-bars">${d.palette.map(([, hex], i) => `<i style="--w:${share[i]};--d:${i};background:${hex}"></i>`).join('')}</span></div>
    <div class="mz__t mz--link" style="--i:6"><div>${photo(a)}<p style="font-family:${fam(text[1])}"><small>${d.site}</small><b>${d.name}</b><span>${d.line}</span></p></div></div>
  </div>`;
}
