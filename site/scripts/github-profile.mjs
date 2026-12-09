// Gera as imagens animadas do README do perfil no GitHub (github.com/gtzall).
// SVG com CSS: o GitHub mostra como <img>, então fontes e imagens vão embutidas (data URI) e nada é clicável por dentro.
// Uso: node scripts/github-profile.mjs <pasta de saída> <pasta com cinzel-decorative-latin-700-normal.woff2>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import sharp from 'sharp';

const OUT = process.argv[2];
const CINZEL_DIR = process.argv[3];
if (!OUT || !CINZEL_DIR) throw new Error('uso: node scripts/github-profile.mjs <saída> <pasta da Cinzel Decorative>');
fs.mkdirSync(OUT, { recursive: true });
const require = createRequire(import.meta.url);
const root = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const pub = (p) => path.join(root, '..', 'public', p);

// paleta do portfólio
const C = { ink: '#0b0203', ink2: '#160406', line: '#3a1015', red: '#d7192d', redHi: '#ff3346', deep: '#7a0b17', cream: '#efe4d6', muted: '#b89c94' };

const b64 = (file) => fs.readFileSync(file).toString('base64');
const font = (family, file, weight = '400') => `@font-face{font-family:'${family}';src:url(data:font/woff2;base64,${b64(file)}) format('woff2');font-weight:${weight};}`;
const fontFile = (pkg, file) => path.join(path.dirname(require.resolve(`${pkg}/package.json`)), 'files', file);
const F = {
  goth: () => font('Goth', fontFile('@fontsource/unifrakturmaguntia', 'unifrakturmaguntia-latin-400-normal.woff2')),
  sans: () => font('Sans', fontFile('@fontsource-variable/hanken-grotesk', 'hanken-grotesk-latin-wght-normal.woff2'), '100 900'),
  mono: () => font('Mono', fontFile('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff2')) + font('Mono', fontFile('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-600-normal.woff2'), '600'),
  cinzel: () => font('Cinzel', path.join(CINZEL_DIR, 'cinzel-decorative-latin-700-normal.woff2'), '700'),
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const write = (name, svg) => { fs.writeFileSync(path.join(OUT, name), svg); console.log(name, Math.round(svg.length / 1024), 'KB'); };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// papel de parede: o vitral do site em duotom (tinta, carmim, creme nas luzes), com blur leve para sumir a retícula
async function wallpaper(file, w, h, { position = 'centre', dark = 1 } = {}) {
  const { data, info } = await sharp(pub(file)).resize(w, h, { fit: 'cover', position }).blur(1.6).greyscale().raw().toBuffer({ resolveWithObject: true });
  const [k, r, c] = [hex(C.ink), hex(C.red), hex(C.cream)];
  const out = Buffer.alloc(info.width * info.height * 3);
  for (let i = 0; i < info.width * info.height; i++) {
    const t = Math.pow(data[i * info.channels] / 255, 1.35) * dark;
    const [a, b, u] = t < 0.72 ? [k, r, t / 0.72] : [r, c, (t - 0.72) / 0.28 * 0.55];
    for (let j = 0; j < 3; j++) out[i * 3 + j] = Math.round(a[j] + (b[j] - a[j]) * u);
  }
  const jpg = await sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } }).jpeg({ quality: 72, mozjpeg: true }).toBuffer();
  return `data:image/jpeg;base64,${jpg.toString('base64')}`;
}

/* ---------- filigrana desenhada aqui: volutas em espiral, folhas e um losango ---------- */
const P = (pts) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');
// espiral que começa em (x, y) seguindo para a direita e enrola para dentro (dir 1 enrola para cima, -1 para baixo)
function spiral(x, y, r0, turns = 1.6, dir = 1) {
  const cy = y - dir * r0, pts = [];
  for (let i = 0; i <= 90; i++) {
    const t = i / 90, r = r0 * (1 - 0.82 * t), a = Math.PI / 2 * dir - dir * t * turns * Math.PI * 2;
    pts.push([x + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}
const leaf = (x, y, rot, s = 1) => `<path transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${s})" d="M0 0Q7-9 0-20Q-7-9 0 0Z"/>`;
// meia filigrana horizontal (lado direito), de largura w; espelhada forma a peça inteira
function scrollHalf(w, s = 1) {
  const stem = [];
  for (let x = 22; x <= w - 30 * s; x += 2) stem.push([x, -7 * s * Math.sin((x - 22) / (34 * s)) * (1 - x / w * 0.6)]);
  const [ex, ey] = stem[stem.length - 1];
  const tip = spiral(ex, ey, 15 * s, 1.7, 1);
  const curls = [0.32, 0.62].map((f, i) => {
    const [x, y] = stem[Math.floor(stem.length * f)];
    return P(spiral(x, y, 9 * s, 1.4, i % 2 ? 1 : -1));
  });
  const leaves = [0.18, 0.46, 0.78].map((f, i) => {
    const [x, y] = stem[Math.floor(stem.length * f)];
    return leaf(x, y, i % 2 ? 140 : 40, 0.7 * s);
  });
  return `<path d="${P(stem.concat(tip))}"/>${curls.map((d) => `<path d="${d}"/>`).join('')}<g class="lf">${leaves.join('')}</g>`;
}
const scroll = (cx, cy, w, s = 1, cls = '') => `<g class="fil ${cls}" transform="translate(${cx} ${cy})">
  <g>${scrollHalf(w, s)}</g><g transform="scale(-1 1)">${scrollHalf(w, s)}</g>
  <path class="gem" d="M0-9L9 0 0 9-9 0Z"/></g>`;
// canto: régua em L com uma voluta em cada ponta e um losango
const cornerPiece = (s = 1) => `<path d="M0 ${80 * s}V0H${80 * s}"/>
  <path d="${P(spiral(80 * s, 0, 11 * s, 1.5, -1))}"/>
  <path d="${P(spiral(80 * s, 0, 11 * s, 1.5, -1).map(([x, y]) => [y, x]))}"/>
  <path d="M${10 * s} ${10 * s}H${44 * s}M${10 * s} ${10 * s}V${44 * s}"/>
  <path class="gem" d="M${10 * s} ${2 * s}L${18 * s} ${10 * s} ${10 * s} ${18 * s} ${2 * s} ${10 * s}Z"/>`;
// só os cantos de cima: embaixo ficam as janelas
const corners = (w, inset, s) => [[inset, inset, 1, 1], [w - inset, inset, -1, 1]]
  .map(([x, y, sx, sy]) => `<g class="fil cn" transform="translate(${x} ${y}) scale(${sx} ${sy})">${cornerPiece(s)}</g>`).join('');

const star = (x, y, s, style = '') => `<path class="tw" style="${style}" transform="translate(${x} ${y}) scale(${s})" d="M0-10L1.6-1.6 10 0 1.6 1.6 0 10-1.6 1.6-10 0-1.6-1.6Z"/>`;

const baseCss = `
.fil{fill:none;stroke:${C.cream};stroke-width:1.3;stroke-linecap:round;stroke-linejoin:round}
.fil .lf path{fill:${C.cream};stroke:none;opacity:.85}.fil .gem{fill:${C.red};stroke:${C.cream};stroke-width:1}
.glass{fill:${C.ink};fill-opacity:.5;stroke:${C.cream};stroke-opacity:.16}
.bar{fill:${C.cream};fill-opacity:.06}
.tw{fill:${C.cream};transform-box:fill-box;transform-origin:center;animation:tw 3.4s ease-in-out infinite}
@keyframes tw{0%,100%{opacity:.15;transform:scale(.5)}50%{opacity:1;transform:scale(1)}}
`;
// janela de vidro: a parte do papel de parede atrás dela, desfocada, mais uma película escura
const glassDefs = (id, rects) => `<clipPath id="${id}">${rects.map(([x, y, w, h, r = 14]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`).join('')}</clipPath>`;
const glassLayer = (id, wallId) => `<g clip-path="url(#${id})"><use href="#${wallId}" filter="url(#frost)"/></g>`;
const frost = `<filter id="frost" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="16"/></filter>`;
const titlebar = (x, y, w, title) => `<rect class="bar" x="${x}" y="${y}" width="${w}" height="30" rx="14"/>
  <circle cx="${x + 20}" cy="${y + 15}" r="5" fill="${C.red}"/><circle cx="${x + 37}" cy="${y + 15}" r="5" fill="${C.cream}" fill-opacity=".35"/><circle cx="${x + 54}" cy="${y + 15}" r="5" fill="${C.cream}" fill-opacity=".15"/>
  <text x="${x + w / 2}" y="${y + 20}" text-anchor="middle" font-family="Mono" font-size="13" fill="${C.muted}">${esc(title)}</text>`;

/* ---------- banner ---------- */
async function banner() {
  const W = 1280, H = 640;
  const wall = await wallpaper('img/rose-bg.webp', W, H, { position: 'east' });
  const ws = ['I', 'II', 'III', 'IV', 'V'].map((n, i) => `<text class="ws" x="${120 + i * 34}" y="45" text-anchor="middle" style="animation-delay:${(i * 2).toFixed(1)}s">${n}</text>`).join('');
  const cava = Array.from({ length: 30 }, (_, i) => `<rect class="cv" x="${904 + i * 11}" y="${596 - (34 + ((i * 13) % 31))}" width="7" height="${34 + ((i * 13) % 31)}" rx="2" style="animation-duration:${(0.9 + ((i * 7) % 5) * 0.17).toFixed(2)}s;animation-delay:-${((i * 0.29) % 1.2).toFixed(2)}s"/>`).join('');
  const stars = [[300, 150, 1.1], [990, 120, 0.9], [210, 400, 0.8], [1080, 420, 1.2], [640, 120, 0.7], [470, 560, 0.6], [820, 560, 0.7]]
    .map(([x, y, s], i) => star(x, y, s, `animation-delay:-${(i * 0.6).toFixed(1)}s`)).join('');
  const panes = [[20, 20, W - 40, 40, 12], [40, 494, 380, 120], [860, 494, 380, 120]];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Gustavo Almeida, Desenvolvedor Full Stack">
<style>
${F.goth()}${F.sans()}${F.mono()}${F.cinzel()}${baseCss}
.kb{animation:kb 24s ease-in-out infinite alternate;transform-origin:70% 50%}
.fil path{stroke-dasharray:900;stroke-dashoffset:900;animation:draw 2.4s .2s cubic-bezier(.6,0,.2,1) forwards}
.fil .lf path,.fil .gem{stroke-dasharray:none;stroke-dashoffset:0;opacity:0;animation:fade .6s 1.8s forwards}
.cn path{animation-delay:.6s}
.name{opacity:0;animation:name 1.6s .5s cubic-bezier(.2,.8,.2,1) forwards}
.up{opacity:0;animation:fade 1s forwards}
.ws{font-family:Cinzel;font-weight:700;font-size:14px;fill:${C.muted};animation:ws 10s steps(1) infinite}
.cv{fill:${C.red};transform-box:fill-box;transform-origin:50% 100%;animation:cv 1s ease-in-out infinite alternate}
.cv:nth-child(3n){fill:${C.redHi}}
.typed{clip-path:inset(0 100% 0 0);animation:type 1.4s 1.2s steps(16) forwards}
.out{opacity:0;animation:fade .01s 2.8s forwards}
.caret{animation:blink 1s steps(1) infinite}
.dot{animation:blink 2s ease-in-out infinite}
@keyframes kb{to{transform:scale(1.07) translate(-14px,6px)}}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes fade{to{opacity:1}}
@keyframes name{from{opacity:0;filter:blur(6px)}to{opacity:1;filter:blur(0)}}
@keyframes ws{0%{fill:${C.cream}}20%{fill:${C.muted}}}
@keyframes cv{from{transform:scaleY(.12)}to{transform:scaleY(1)}}
@keyframes type{to{clip-path:inset(0 0 0 0)}}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.name,.up,.out,.fil .lf path,.fil .gem{opacity:1}.fil path{stroke-dashoffset:0}.typed{clip-path:none}}
</style>
<defs>
  <image id="wall" href="${wall}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>
  ${frost}${glassDefs('panes', panes)}
  <radialGradient id="vig" cx="50%" cy="48%" r="70%"><stop offset=".35" stop-color="${C.ink}" stop-opacity=".25"/><stop offset="1" stop-color="${C.ink}" stop-opacity=".92"/></radialGradient>
  <linearGradient id="left" x1="0" x2="1"><stop offset="0" stop-color="${C.ink}" stop-opacity=".9"/><stop offset=".55" stop-color="${C.ink}" stop-opacity=".35"/><stop offset="1" stop-color="${C.ink}" stop-opacity="0"/></linearGradient>
  <filter id="glow" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="10" result="b"/><feFlood flood-color="${C.red}" flood-opacity=".55"/><feComposite in2="b" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>
<g class="kb"><use href="#wall"/>${glassLayer('panes', 'wall')}</g>
<rect width="${W}" height="${H}" fill="url(#left)"/>
<rect width="${W}" height="${H}" fill="url(#vig)"/>
${panes.map(([x, y, w, h, r = 14]) => `<rect class="glass" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`).join('')}
<g class="up" style="animation-delay:.1s">
  <text x="44" y="47" font-family="Goth" font-size="26" fill="${C.redHi}">G</text>${ws}
  <text x="${W / 2}" y="45" text-anchor="middle" font-family="Mono" font-size="14" fill="${C.muted}">~/gtzall</text>
  <circle class="dot" cx="${W - 196}" cy="40" r="4" fill="#3ccf6e"/>
  <text x="${W - 184}" y="45" font-family="Sans" font-weight="600" font-size="14" fill="${C.cream}">aberto a estágio</text>
</g>
<g>${stars}</g>
${corners(W, 84, 1)}
${scroll(W / 2, 196, 250, 1)}
<g class="name" filter="url(#glow)"><text x="${W / 2}" y="330" text-anchor="middle" font-family="Goth" font-size="118" fill="${C.cream}">Gustavo Almeida</text></g>
${scroll(W / 2, 372, 170, 0.75)}
<g class="up" style="animation-delay:1.6s">
  <text x="${W / 2}" y="428" text-anchor="middle" font-family="Cinzel" font-weight="700" font-size="25" letter-spacing="1" fill="${C.cream}">Desenvolvedor Full Stack</text>
  <text x="${W / 2}" y="458" text-anchor="middle" font-family="Sans" font-weight="500" font-size="17" fill="${C.muted}">Análise e Desenvolvimento de Sistemas na FIAP, São Paulo</text>
</g>
<g class="up" style="animation-delay:.9s">
  ${titlebar(40, 494, 380, 'zsh')}
  <text class="typed" x="62" y="560" font-family="Mono" font-size="16"><tspan fill="${C.red}">❯ </tspan><tspan fill="${C.cream}">cat foco.txt</tspan></text>
  <text class="out" x="62" y="590" font-family="Mono" font-size="15" fill="${C.muted}">front, back e dados, de ponta a ponta<tspan class="caret" fill="${C.cream}"> _</tspan></text>
</g>
<g class="up" style="animation-delay:1.1s">
  ${titlebar(860, 494, 380, 'cava')}
  <g>${cava}</g>
</g>
</svg>`;
  write('banner.svg', svg);
}

/* ---------- terminal: neofetch com a rosácea do vitral em ASCII ---------- */
async function terminal() {
  const W = 1280, H = 540, cols = 40, rows = 21;
  const wall = await wallpaper('img/rose-bg.webp', W, H, { position: 'east', dark: 0.8 });
  // recorte quadrado da rosácea, convertido em caracteres pela luz
  const meta = await sharp(pub('img/rose-bg.webp')).metadata();
  const side = Math.round(meta.height * 0.7);
  const { data } = await sharp(pub('img/rose-bg.webp'))
    .extract({ left: Math.round(meta.width * 0.705 - side / 2), top: Math.max(0, Math.round(meta.height * 0.36 - side / 2)), width: side, height: side })
    .resize(cols, rows, { fit: 'fill' }).greyscale().normalise().raw().toBuffer({ resolveWithObject: true });
  const ramp = ' .:-=+*#%@';
  const ascii = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => {
    const dx = (c - cols / 2 + 0.5) / (cols / 2), dy = (r - rows / 2 + 0.5) / (rows / 2);
    if (dx * dx + dy * dy > 1) return ' ';
    return ramp[Math.min(9, Math.floor(Math.pow(data[r * cols + c] / 255, 0.9) * 10))];
  }).join(''));
  const info = [
    ['gustavo', '@gtzall', 'head'],
    ['', '', 'rule'],
    ['cargo', 'Desenvolvedor Full Stack'],
    ['curso', 'Análise e Desenvolvimento de Sistemas, FIAP'],
    ['local', 'Guarulhos, SP'],
    ['front', 'TypeScript, React, Next.js, Tailwind'],
    ['back', 'Node.js, Python, Java'],
    ['dados', 'PostgreSQL, Supabase, SQLite'],
    ['entrega', 'Git, Docker, Vercel, Railway'],
    ['idiomas', 'Português, inglês básico a intermediário'],
    ['procura', 'Estágio presencial, híbrido ou remoto'],
  ];
  const x0 = 600, y0 = 150, lh = 29;
  const lines = info.map(([k, v, kind], i) => {
    const y = y0 + i * lh, d = 1.7 + i * 0.2;
    const txt = kind === 'head' ? `<tspan fill="${C.redHi}" font-weight="600">${k}</tspan><tspan fill="${C.cream}">${v}</tspan>`
      : kind === 'rule' ? `<tspan fill="${C.red}" fill-opacity=".6">──────────────</tspan>`
        : `<tspan fill="${C.red}" font-weight="600">${k.padEnd(9, ' ')}</tspan><tspan fill="${C.cream}">${esc(v)}</tspan>`;
    return `<text class="ln" x="${x0}" y="${y}" xml:space="preserve" style="animation-delay:${d.toFixed(2)}s">${txt}</text>`;
  }).join('');
  const sw = [C.ink, C.deep, C.red, C.redHi, C.muted, C.cream].map((c, i) => `<rect x="${x0 + i * 36}" y="${y0 + info.length * lh + 2}" width="32" height="14" rx="3" fill="${c}" stroke="${C.cream}" stroke-opacity=".2"/>`).join('');
  const art = ascii.map((l, i) => `<text x="96" y="${132 + i * 17}" xml:space="preserve">${esc(l)}</text>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Resumo: Desenvolvedor Full Stack, ADS na FIAP, Guarulhos SP, TypeScript, React, Next.js, Node.js, PostgreSQL">
<style>
${F.mono()}${baseCss}
text{font-family:Mono;font-size:17px}
.art text{font-size:16px;fill:${C.red};letter-spacing:1.2px}
.art{opacity:0;animation:in 1.4s .6s steps(7) forwards}
.cmd{clip-path:inset(0 100% 0 0);animation:type .9s .2s steps(10) forwards}
.ln{opacity:0;animation:in .01s forwards}
.sw{opacity:0;animation:in .01s 4s forwards}
.caret{animation:caret 1s steps(1) infinite}
.glow{animation:glow 4s ease-in-out infinite}
@keyframes type{to{clip-path:inset(0 0 0 0)}}
@keyframes in{to{opacity:1}}
@keyframes caret{50%{opacity:0}}
@keyframes glow{50%{opacity:.55}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.art,.ln,.sw{opacity:1}.cmd{clip-path:none}}
</style>
<defs><image id="wall" href="${wall}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>${frost}${glassDefs('win', [[24, 24, W - 48, H - 48, 16]])}<clipPath id="all"><rect width="${W}" height="${H}" rx="18"/></clipPath></defs>
<g clip-path="url(#all)">
<use href="#wall"/>
<rect width="${W}" height="${H}" fill="${C.ink}" fill-opacity=".35"/>
${glassLayer('win', 'wall')}
<rect class="glass" x="24" y="24" width="${W - 48}" height="${H - 48}" rx="16" style="fill-opacity:.62"/>
${titlebar(24, 24, W - 48, 'gustavo@gtzall: ~')}
<text class="cmd" x="64" y="96"><tspan fill="${C.red}">❯ </tspan><tspan fill="${C.cream}">neofetch</tspan></text>
<g class="art"><g class="glow">${art}</g></g>
${lines}
<g class="sw">${sw}</g>
<text x="64" y="${H - 56}"><tspan fill="${C.red}">❯</tspan><tspan class="caret" fill="${C.cream}"> _</tspan></text>
</g>
</svg>`;
  write('terminal.svg', svg);
}

/* ---------- cartões de projeto: vidro sobre o vitral, capitular gótica, nome, frase e stack ---------- */
const PROJECTS = [
  ['garimpario', 'Garimpário', 'Brechó online com carrinho, área do cliente e painel de produtos.', 'React, TypeScript, Supabase, PostgreSQL'],
  ['quizmaster', 'QuizMaster', 'Quizzes para estudar, com modo estudos, estatísticas e conquistas.', 'Next.js, React, TypeScript, PWA'],
  ['toxicologico', 'GuaruToxi', 'Site de exames toxicológicos em Guarulhos, com calculadora de preço.', 'Next.js, TypeScript, Tailwind'],
  ['martins-motors', 'Martins Motors', 'Loja de veículos com catálogo, financiamento e painel administrativo.', 'React, React Router, Tailwind'],
  ['conecta-campus', 'Conecta Campus', 'Guia estudantil da FIAP Paulista em quatro páginas.', 'HTML, CSS, GitHub Pages'],
  ['portfolio', 'Portfólio', 'Avatar com rig de expressões, projetos e manual de marca.', 'JavaScript, Vite, GSAP'],
];
async function cards() {
  const W = 620, H = 300;
  const fonts = F.goth() + F.sans() + F.mono() + F.cinzel();
  const positions = ['east', 'northeast', 'southeast', 'centre', 'north', 'south'];
  for (const [i, [slug, name, line, stack]] of PROJECTS.entries()) {
    const wall = await wallpaper('img/rose-bg.webp', W, H, { position: positions[i], dark: 0.85 });
    const out = [''];
    line.split(' ').forEach((w) => { const next = `${out[out.length - 1]} ${w}`.trim(); if (next.length > 44) out.push(w); else out[out.length - 1] = next; });
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(name)}: ${esc(line)}">
<style>
${fonts}${baseCss}
.kb{animation:kb 18s ease-in-out infinite alternate}
.cap{animation:cap 6s ease-in-out infinite}
.scan{animation:scan 7s ${(i * 0.9).toFixed(1)}s ease-in-out infinite;transform:translateX(-260px)}
@keyframes kb{to{transform:scale(1.08)}}
@keyframes cap{50%{opacity:.5}}
@keyframes scan{0%{transform:translateX(-260px)}35%,100%{transform:translateX(${W + 260}px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs><image id="wall" href="${wall}" width="${W}" height="${H}"/>${frost}${glassDefs('g', [[14, 14, W - 28, H - 28, 14]])}<clipPath id="c"><rect width="${W}" height="${H}" rx="16"/></clipPath>
<linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="fade" x1="0" x2="1"><stop offset="0" stop-color="${C.ink}" stop-opacity=".75"/><stop offset="1" stop-color="${C.ink}" stop-opacity=".15"/></linearGradient></defs>
<g clip-path="url(#c)">
<g class="kb"><use href="#wall"/>${glassLayer('g', 'wall')}</g>
<rect class="glass" x="14" y="14" width="${W - 28}" height="${H - 28}" rx="14"/>
<rect x="14" y="14" width="${W - 28}" height="${H - 28}" rx="14" fill="url(#fade)"/>
<text class="cap" x="${W - 40}" y="${H - 40}" text-anchor="end" font-family="Goth" font-size="230" fill="${C.red}" fill-opacity=".38">${esc(name[0])}</text>
<text x="40" y="54" font-family="Mono" font-size="13" fill="${C.muted}">~/projetos/${slug}</text>
<g fill="${C.red}">${star(W - 44, 48, 0.8)}</g>
<text x="40" y="118" font-family="Cinzel" font-weight="700" font-size="36" fill="${C.cream}">${esc(name)}</text>
<g class="fil" transform="translate(40 138)"><path d="M0 0H70"/><path class="gem" d="M74 0l5-5 5 5-5 5z"/></g>
${out.map((l, k) => `<text x="40" y="${178 + k * 26}" font-family="Sans" font-weight="500" font-size="19" fill="${C.cream}" fill-opacity=".9">${esc(l)}</text>`).join('')}
<text x="40" y="${H - 42}" font-family="Mono" font-size="14" fill="${C.redHi}">${esc(stack)}</text>
<g transform="skewX(-18)"><rect class="scan" x="0" y="0" width="140" height="${H}" fill="url(#sh)"/></g>
</g>
</svg>`;
    write(`card-${slug}.svg`, svg);
  }
}

/* ---------- divisor: filigrana inteira ---------- */
function divider() {
  const W = 1280, H = 70;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
<style>${baseCss}
.fil{stroke:${C.red}}.fil .lf path{fill:${C.red}}.fil .gem{stroke:${C.red};fill:#0d1117}
.fil path{stroke-dasharray:900;stroke-dashoffset:900;animation:d 2s forwards}.fil .lf path,.fil .gem{stroke-dasharray:none;stroke-dashoffset:0}
.r{stroke-dasharray:320;stroke-dashoffset:320;animation:d 1.6s .8s forwards}
@keyframes d{to{stroke-dashoffset:0}}@media (prefers-reduced-motion:reduce){*{animation:none!important}.fil path,.r{stroke-dashoffset:0}}</style>
<g fill="none" stroke="${C.red}" stroke-opacity=".5" stroke-width="1"><path class="r" d="M380 35H60"/><path class="r" d="M900 35H1220"/></g>
${scroll(W / 2, 35, 230, 0.9)}
</svg>`;
  write('divider.svg', svg);
}

await banner();
await terminal();
await cards();
divider();
