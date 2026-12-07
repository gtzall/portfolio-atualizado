// Gera as imagens animadas do README do perfil no GitHub (github.com/gtzall).
// SVG com CSS: o GitHub mostra como <img>, então fontes e imagens vão embutidas (data URI) e nada é clicável por dentro.
// Uso: node scripts/github-profile.mjs <pasta de saída> <pasta com cinzel-decorative-latin-700-normal.woff2>
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import sharp from 'sharp';
import { spriteMarkup, personaMarkup } from '../src/persona/persona.js';

const OUT = process.argv[2];
const CINZEL_DIR = process.argv[3];
if (!OUT || !CINZEL_DIR) throw new Error('uso: node scripts/github-profile.mjs <saída> <pasta da Cinzel Decorative>');
fs.mkdirSync(OUT, { recursive: true });
const require = createRequire(import.meta.url);
const root = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const pub = (p) => path.join(root, '..', 'public', p);

// paleta do portfólio
const C = { ink: '#120406', ink2: '#1d0709', line: '#3a1015', red: '#d7192d', redHi: '#ff3346', deep: '#9a0f1f', cream: '#efe4d6', muted: '#b89c94' };

const b64 = (file) => fs.readFileSync(file).toString('base64');
const font = (family, file, weight = '400') => `@font-face{font-family:'${family}';src:url(data:font/woff2;base64,${b64(file)}) format('woff2');font-weight:${weight};}`;
const fontFile = (pkg, file) => path.join(path.dirname(require.resolve(`${pkg}/package.json`)), 'files', file);
const F = {
  goth: () => font('Goth', fontFile('@fontsource/unifrakturmaguntia', 'unifrakturmaguntia-latin-400-normal.woff2')),
  mark: () => font('Mark', fontFile('@fontsource-variable/grenze-gotisch', 'grenze-gotisch-latin-wght-normal.woff2'), '100 900'),
  sans: () => font('Sans', fontFile('@fontsource-variable/hanken-grotesk', 'hanken-grotesk-latin-wght-normal.woff2'), '100 900'),
  mono: () => font('Mono', fontFile('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff2')) + font('Mono', fontFile('@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-600-normal.woff2'), '600'),
  cinzel: () => font('Cinzel', path.join(CINZEL_DIR, 'cinzel-decorative-latin-700-normal.woff2'), '700'),
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const write = (name, svg) => { fs.writeFileSync(path.join(OUT, name), svg); console.log(name, Math.round(svg.length / 1024), 'KB'); };

// estrela de quatro pontas do site
const star = (x, y, s, cls = '') => `<path class="${cls}" transform="translate(${x} ${y}) scale(${s})" d="M0-10L1.6-1.6 10 0 1.6 1.6 0 10-1.6 1.6-10 0-1.6-1.6Z"/>`;

// ornamento de canto desenhado aqui (volutas simples), espelhado nos quatro cantos
const corner = `<g class="orn" fill="none" stroke="${C.cream}" stroke-width="1.6" stroke-linecap="round">
  <path d="M18 128C18 64 64 18 128 18"/><path d="M128 18c16 0 22 13 15 21c-6 6-16 4-15-4"/><path d="M18 128c0 16 13 22 21 15c6-6 4-16-4-15"/>
  <path d="M40 104C44 70 70 44 104 40"/><path d="M104 40c10-1 14 8 8 12"/><path d="M40 104c-1 10 8 14 12 8"/>
  <path d="M52 52l8-8 8 8-8 8z" fill="${C.red}" stroke="none"/></g>`;
const corners = (w, h, inset) => [[inset, inset, 1, 1], [w - inset, inset, -1, 1], [inset, h - inset, 1, -1], [w - inset, h - inset, -1, -1]]
  .map(([x, y, sx, sy]) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})">${corner}</g>`).join('');

/* ---------- persona: o rig do site, parado, com piscada e olhar em CSS ---------- */
function personaSvg() {
  const skin = `data:image/webp;base64,${b64(pub('img/persona-skin.webp'))}`;
  const nose = `data:image/webp;base64,${b64(pub('img/persona-nose.webp'))}`;
  let sprite = spriteMarkup().replace(/<svg[^>]*>|<\/svg>/g, '');
  // a pele aparece várias vezes: um <image> só nos defs, o resto vira <use>
  sprite = sprite.replace(/<image href="\/img\/persona-skin\.webp" width="700" height="660" clip-path="url\(#([\w-]+)\)"\/>/g, '<use href="#gh-skin" clip-path="url(#$1)"/>')
    .replace('href="/img/persona-nose.webp"', `href="${nose}"`);
  const body = personaMarkup().replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<defs><image id="gh-skin" href="${skin}" width="700" height="660"/></defs>${sprite}${body}`;
}

/* ---------- banner ---------- */
function banner() {
  const W = 1280, H = 640;
  const bars = Array.from({ length: 12 }, (_, i) => `<rect class="eq" x="${1080 + i * 9}" y="52" width="5" height="22" rx="1" style="animation-delay:-${((i * 0.37) % 1.3).toFixed(2)}s"/>`).join('');
  const ws = Array.from({ length: 5 }, (_, i) => `<rect class="ws" x="${132 + i * 20}" y="58" width="12" height="12" rx="3" style="animation-delay:${(i * 1.6).toFixed(1)}s"/>`).join('');
  const stars = [[372, 170, 1.4], [905, 150, 1.1], [330, 470, 0.9], [950, 455, 1.3], [470, 120, 0.7], [800, 520, 0.8]]
    .map(([x, y, s], i) => star(x, y, s, `tw tw${i % 3}`)).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Gustavo Almeida, Desenvolvedor Full Stack">
<style>
${F.goth()}${F.mark()}${F.sans()}${F.mono()}${F.cinzel()}
.frame{stroke-dasharray:4000;stroke-dashoffset:4000;animation:draw 2.2s cubic-bezier(.6,0,.2,1) forwards}
.orn{opacity:0;animation:fade .9s 1.2s forwards}
.rise{opacity:0;transform:translateY(18px);animation:rise 1s cubic-bezier(.2,.8,.2,1) forwards}
.d1{animation-delay:.3s}.d2{animation-delay:.6s}.d3{animation-delay:.9s}.d4{animation-delay:1.2s}
.float{animation:float 5s ease-in-out infinite}
.p-open{transform-box:view-box;animation:blink 4.6s infinite}
[data-eye="l"] .p-open{transform-origin:266px 430px}[data-eye="r"] .p-open{transform-origin:446px 428px}
.p-iris{animation:look 9s ease-in-out infinite}
.eq{fill:${C.red};transform-box:fill-box;transform-origin:50% 100%;animation:eq 1.3s ease-in-out infinite}
.ws{fill:none;stroke:${C.muted};stroke-width:1.4;animation:ws 8s steps(1) infinite}
.tw{fill:${C.cream};transform-box:fill-box;transform-origin:center;animation:tw 3.2s ease-in-out infinite}
.tw1{animation-delay:-1.1s}.tw2{animation-delay:-2.2s}
.dot{animation:pulse 2s ease-in-out infinite}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes fade{to{opacity:1}}
@keyframes rise{to{opacity:1;transform:none}}
@keyframes float{50%{transform:translateY(-8px)}}
@keyframes blink{0%,46%,50%,100%{transform:scaleY(1)}48%{transform:scaleY(.06)}}
@keyframes look{0%,18%,100%{transform:translate(0,0)}24%,40%{transform:translate(-14px,2px)}48%,64%{transform:translate(14px,2px)}72%,86%{transform:translate(0,6px)}}
@keyframes eq{0%,100%{transform:scaleY(.25)}50%{transform:scaleY(1)}}
@keyframes ws{0%{fill:${C.red};stroke:${C.red}}20%{fill:none;stroke:${C.muted}}}
@keyframes tw{0%,100%{opacity:.2;transform:scale(.6)}50%{opacity:1;transform:scale(1)}}
@keyframes pulse{50%{opacity:.25}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.rise,.orn{opacity:1;transform:none}.frame{stroke-dashoffset:0}}
</style>
<defs>
  <radialGradient id="glow" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="#3b0a10"/><stop offset="1" stop-color="${C.ink}"/></radialGradient>
  <linearGradient id="arch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.redHi}"/><stop offset=".55" stop-color="${C.red}"/><stop offset="1" stop-color="${C.deep}"/></linearGradient>
  <clipPath id="archclip"><path d="M440 548V300Q440 150 640 114Q840 150 840 300V548Z"/></clipPath>
</defs>
<rect width="${W}" height="${H}" fill="url(#glow)"/>
<g fill="none" stroke="${C.cream}" stroke-opacity=".7">
  <rect class="frame" x="22" y="22" width="${W - 44}" height="${H - 44}" stroke-width="1.6"/>
  <rect class="frame" x="30" y="30" width="${W - 60}" height="${H - 60}" stroke-width=".8"/>
</g>
${corners(W, H, 30)}
<g class="rise">
  <rect x="64" y="44" width="${W - 128}" height="40" rx="10" fill="${C.ink2}" stroke="${C.line}"/>
  <text x="84" y="72" font-family="Mark" font-weight="700" font-size="26" fill="${C.redHi}">gt</text>
  ${ws}
  <text x="${W / 2}" y="70" text-anchor="middle" font-family="Mono" font-size="15" fill="${C.muted}">~/gustavo  main</text>
  <circle class="dot" cx="${W - 372}" cy="64" r="4.5" fill="#3ccf6e"/>
  <text x="${W - 360}" y="69" font-family="Sans" font-weight="600" font-size="14" fill="${C.cream}">aberto a vagas</text>
  ${bars}
</g>
<g class="rise d1">
  <path d="M440 548V300Q440 150 640 114Q840 150 840 300V548Z" fill="url(#arch)"/>
  <path d="M424 548V298Q424 138 640 98Q856 138 856 298V548" fill="none" stroke="${C.cream}" stroke-opacity=".55" stroke-width="1.4"/>
  <g clip-path="url(#archclip)"><g class="float"><svg x="420" y="150" width="440" height="415" viewBox="0 0 700 660">${personaSvg()}</svg></g></g>
</g>
<g>${stars}</g>
<g class="rise d2">
  <text x="402" y="352" text-anchor="end" font-family="Goth" font-size="96" fill="${C.cream}">Gustavo</text>
  <text x="402" y="392" text-anchor="end" font-family="Sans" font-weight="500" font-size="18" fill="${C.muted}">ADS na FIAP</text>
</g>
<g class="rise d3">
  <text x="878" y="352" font-family="Goth" font-size="96" fill="${C.cream}">Almeida</text>
  <text x="878" y="392" font-family="Sans" font-weight="500" font-size="18" fill="${C.muted}">Guarulhos, SP</text>
</g>
<g class="rise d4">
  <path d="M470 576H560M720 576H810" stroke="${C.red}" stroke-width="1.4"/>
  <text x="${W / 2}" y="584" text-anchor="middle" font-family="Cinzel" font-weight="700" font-size="22" fill="${C.cream}">Desenvolvedor Full Stack</text>
</g>
</svg>`;
  write('banner.svg', svg);
}

/* ---------- terminal: neofetch com o avatar em ASCII ---------- */
async function terminal() {
  const W = 1280, H = 560, cols = 46, rows = 25;
  const { data } = await sharp(pub('img/avatar-700.webp')).resize(cols, rows, { fit: 'fill' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const ramp = ' .:-=+*#%@';
  // duas cores: pele em creme e densa, cabelo e traços em carmim e ralos; fora da silhueta fica vazio
  const cell = (i) => {
    const [r, g, b, al] = data.subarray(i * 4, i * 4 + 4);
    if (al < 110) return [' ', ''];
    const y = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return y > 0.42 ? [ramp[Math.min(9, 6 + Math.floor((y - 0.42) / 0.25 * 4))], 'k'] : [ramp[Math.min(5, 2 + Math.floor(y / 0.42 * 4))], 'h'];
  };
  const ascii = Array.from({ length: rows }, (_, r) => {
    const cells = Array.from({ length: cols }, (_, c) => cell(r * cols + c));
    // agrupa caracteres vizinhos da mesma cor num tspan
    return cells.reduce((out, [ch, k]) => { const last = out[out.length - 1]; if (last && last[1] === k) last[0] += ch; else out.push([ch, k]); return out; }, [])
      .map(([t, k]) => k ? `<tspan class="${k}">${esc(t)}</tspan>` : t).join('');
  });
  const info = [
    ['gustavo', '@gt', 'head'],
    ['------------', '', 'rule'],
    ['Cargo', 'Desenvolvedor Full Stack'],
    ['Curso', 'Análise e Desenvolvimento de Sistemas, FIAP'],
    ['Local', 'Guarulhos, SP'],
    ['Front', 'TypeScript, React, Next.js, Tailwind'],
    ['Back', 'Node.js, Python, Java'],
    ['Dados', 'PostgreSQL, Supabase, SQLite'],
    ['Entrega', 'Git, Docker, Vercel, Railway'],
    ['Idiomas', 'Português, inglês básico a intermediário'],
    ['Procura', 'Vaga presencial, híbrida ou remota'],
  ];
  const x0 = 620, y0 = 132, lh = 30;
  const lines = info.map(([k, v, kind], i) => {
    const y = y0 + i * lh, d = 1.6 + i * 0.22;
    const txt = kind === 'head' ? `<tspan fill="${C.redHi}" font-weight="600">${k}</tspan><tspan fill="${C.cream}">${v}</tspan>`
      : kind === 'rule' ? `<tspan fill="${C.line}">${k}</tspan>`
        : `<tspan fill="${C.red}" font-weight="600">${k}</tspan><tspan fill="${C.cream}">: ${esc(v)}</tspan>`;
    return `<text class="ln" x="${x0}" y="${y}" style="animation-delay:${d.toFixed(2)}s">${txt}</text>`;
  }).join('');
  const sw = [C.ink, C.deep, C.red, C.redHi, C.muted, C.cream].map((c, i) => `<rect x="${x0 + i * 34}" y="${y0 + info.length * lh + 6}" width="30" height="16" fill="${c}" stroke="${C.line}"/>`).join('');
  const art = ascii.map((l, i) => `<text x="72" y="${140 + i * 15.4}" xml:space="preserve">${l}</text>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Resumo: Desenvolvedor Full Stack, ADS na FIAP, Guarulhos SP, TypeScript, React, Next.js, Node.js, PostgreSQL">
<style>
${F.mono()}
text{font-family:Mono;font-size:17px}
.art text{font-size:14.2px;letter-spacing:.6px}.art .h{fill:${C.red}}.art .k{fill:${C.cream}}
.art{opacity:0;animation:in 1.2s .5s steps(8) forwards}
.cmd{clip-path:inset(0 100% 0 0);animation:type 1s .2s steps(14) forwards}
.ln{opacity:0;animation:in .01s forwards}
.sw{opacity:0;animation:in .01s 4.2s forwards}
.caret{animation:caret 1s steps(1) infinite}
@keyframes type{to{clip-path:inset(0 0 0 0)}}
@keyframes in{to{opacity:1}}
@keyframes caret{50%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.art,.ln,.sw{opacity:1}.cmd{clip-path:none}}
</style>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="14" fill="${C.ink}" stroke="${C.line}" stroke-width="2"/>
<path d="M1 54H${W - 1}" stroke="${C.line}"/>
<circle cx="32" cy="28" r="7" fill="${C.red}"/><circle cx="56" cy="28" r="7" fill="${C.deep}"/><circle cx="80" cy="28" r="7" fill="${C.line}"/>
<text x="${W / 2}" y="34" text-anchor="middle" fill="${C.muted}" style="font-size:15px">gustavo@gt: ~</text>
<text class="cmd" x="72" y="96"><tspan fill="${C.red}">&gt;</tspan><tspan fill="${C.cream}"> neofetch</tspan></text>
<g class="art">${art}</g>
${lines}
<g class="sw">${sw}</g>
<text x="72" y="${H - 34}"><tspan fill="${C.red}">&gt;</tspan><tspan class="caret" fill="${C.cream}"> _</tspan></text>
</svg>`;
  write('terminal.svg', svg);
}

/* ---------- cartões de projeto: janela com caminho, nome, frase e stack ---------- */
const PROJECTS = [
  ['garimpario', 'Garimpário', 'Brechó online com carrinho, área do cliente e painel de produtos.', 'React, TypeScript, Supabase, PostgreSQL'],
  ['quizmaster', 'QuizMaster', 'Quizzes para estudar, com modo estudos, estatísticas e conquistas.', 'Next.js, React, TypeScript, PWA'],
  ['toxicologico', 'GuaruToxi', 'Site de exames toxicológicos em Guarulhos, com calculadora de preço.', 'Next.js, TypeScript, Tailwind'],
  ['martins-motors', 'Martins Motors', 'Loja de veículos com catálogo, financiamento e painel administrativo.', 'React, React Router, Tailwind'],
  ['conecta-campus', 'Conecta Campus', 'Guia estudantil da FIAP Paulista em quatro páginas.', 'HTML, CSS, GitHub Pages'],
  ['portfolio', 'Portfólio', 'Avatar com rig de expressões, projetos e manual de marca.', 'JavaScript, Vite, GSAP'],
];
function cards() {
  const W = 620, H = 300;
  PROJECTS.forEach(([slug, name, line, stack], i) => {
    // quebra a frase em até duas linhas de ~46 caracteres
    const out = [''];
    line.split(' ').forEach((w) => { const next = `${out[out.length - 1]} ${w}`.trim(); if (next.length > 46) out.push(w); else out[out.length - 1] = next; });
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(name)}: ${esc(line)}">
<style>
${F.sans()}${F.mono()}${F.cinzel()}
.scan{animation:scan 6s ${(i * 0.8).toFixed(1)}s ease-in-out infinite;transform:translateX(-200px)}
.st{transform-box:fill-box;transform-origin:center;animation:spin 12s linear infinite}
@keyframes scan{0%{transform:translateX(-200px)}40%,100%{transform:translateX(${W + 200}px)}}
@keyframes spin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<defs><clipPath id="c"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12"/></clipPath>
<linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<g clip-path="url(#c)">
<rect width="${W}" height="${H}" fill="${C.ink}"/>
<rect width="${W}" height="44" fill="${C.ink2}"/>
<circle cx="24" cy="22" r="5.5" fill="${C.red}"/><circle cx="42" cy="22" r="5.5" fill="${C.deep}"/><circle cx="60" cy="22" r="5.5" fill="${C.line}"/>
<text x="84" y="27" font-family="Mono" font-size="13" fill="${C.muted}">~/projetos/${slug}</text>
<g fill="${C.red}">${star(W - 34, 22, 0.9, 'st')}</g>
<text x="32" y="112" font-family="Cinzel" font-weight="700" font-size="34" fill="${C.cream}">${esc(name)}</text>
<path d="M32 130H92" stroke="${C.red}" stroke-width="2"/>
${out.map((l, k) => `<text x="32" y="${168 + k * 26}" font-family="Sans" font-weight="500" font-size="19" fill="${C.cream}" fill-opacity=".86">${esc(l)}</text>`).join('')}
<text x="32" y="${H - 34}" font-family="Mono" font-size="14" fill="${C.red}">${esc(stack)}</text>
<g transform="skewX(-18)"><rect class="scan" x="0" y="0" width="120" height="${H}" fill="url(#sh)"/></g>
</g>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="12" fill="none" stroke="${C.line}" stroke-width="2"/>
</svg>`;
    write(`card-${slug}.svg`, svg);
  });
}

/* ---------- divisor ornamental ---------- */
function divider() {
  const W = 1280, H = 60;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">
<style>.l{stroke-dasharray:600;stroke-dashoffset:600;animation:d 1.6s forwards}.s{transform-box:fill-box;transform-origin:center;animation:t 3s ease-in-out infinite}
@keyframes d{to{stroke-dashoffset:0}}@keyframes t{50%{transform:rotate(45deg) scale(.8)}}@media (prefers-reduced-motion:reduce){*{animation:none!important}.l{stroke-dashoffset:0}}</style>
<g fill="none" stroke="${C.red}" stroke-width="1.6" stroke-linecap="round">
<path class="l" d="M610 30H260"/><path class="l" d="M670 30H1020"/>
<path d="M260 30c-14 0-18-12-10-17c6-4 13 1 10 7"/><path d="M1020 30c14 0 18-12 10-17c-6-4-13 1-10 7"/>
</g>
<g fill="${C.red}">${star(640, 30, 1.5, 's')}</g>
</svg>`;
  write('divider.svg', svg);
}

banner();
await terminal();
cards();
divider();
