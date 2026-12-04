// Capa do projeto "Este portfólio": a persona no palco carmim, renderizada do mesmo SVG do site.
// Saída: public/img/portfolio-capa-{400,640,1280}.webp (usada em src/projects.js). Uso: node scripts/build-cover.mjs
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';
import { spriteMarkup, personaMarkup } from '../src/persona/persona.js';
import { SKIN } from '../src/persona/persona-art.js';

const W = 1280, H = 800;
// o librsvg não lê webp de URL: as texturas da pele entram como PNG embutido
const inline = async (src) => `data:image/png;base64,${(await sharp(await readFile(`public${src}`)).png().toBuffer()).toString('base64')}`;
const sprite = spriteMarkup()
  .replaceAll(SKIN.src, await inline(SKIN.src))
  .replace(SKIN.nose.src, await inline(SKIN.nose.src));

const SPARK = 'M0-50C2-14 14-2 50 0 14 2 2 14 0 50-2 14-14 2-50 0-14-2-2-14 0-50Z';
const STAR = 'M0-98L16-26 62-54 30-14 98 0 30 14 62 54 16 26 0 98-16 26-62 54-30 14-98 0-30-14-62-54-16-26Z';
const size = 640, px = (W - size) / 2, py = (H - size * 660 / 700) / 2 + 10;
const persona = personaMarkup().replace('<svg ', `<svg x="${px}" y="${py}" width="${size}" height="${size * 660 / 700}" `);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="4.2" fill="#9a0f1f" opacity=".45"/></pattern>
    <pattern id="grid" width="${W / 6}" height="${H / 4}" patternUnits="userSpaceOnUse"><path d="M0 0H${W / 6}M0 0V${H / 4}" stroke="#240509" stroke-width="2" opacity=".22"/></pattern>
    <radialGradient id="vig"><stop offset=".55" stop-color="#240509" stop-opacity="0"/><stop offset="1" stop-color="#240509" stop-opacity=".5"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="#d7192d"/>
  <rect width="${W}" height="${H}" fill="url(#dots)"/>
  <rect width="${W}" height="${H}" fill="url(#grid)"/>
  <path d="${STAR}" fill="#5e0b16" opacity=".5" transform="translate(${W / 2} ${H / 2 - 10}) scale(3.6)"/>
  <path d="${SPARK}" fill="#5e0b16" transform="translate(120 130) scale(1.1)"/>
  <path d="${SPARK}" fill="#5e0b16" transform="translate(1140 600) scale(.7)"/>
  <rect width="${W}" height="${H}" fill="url(#vig)"/>
  ${sprite}
  ${persona}
</svg>`;

for (const w of [400, 640, 1280]) {
  await sharp(Buffer.from(svg), { density: 72 * (w / W) * 2 }).resize(w, Math.round((w * H) / W)).webp({ quality: 80 }).toFile(`public/img/portfolio-capa-${w}.webp`);
}
console.log('capa ok');
