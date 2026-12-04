// dev: renderiza a persona (neutra) ao lado do original para comparação. node scripts/_render.mjs out.png x y w h scale
import sharp from 'sharp';
import { spriteMarkup, personaMarkup } from '../src/persona/persona.js';
const [, , out, x = 0, y = 0, w = 700, h = 660, s = 1] = process.argv;
const sprite = spriteMarkup().replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
let svg = personaMarkup().replace('<svg class="persona" viewBox="0 0 700 660"', `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${700 * s}" height="${660 * s}" viewBox="0 0 700 660"`).replace('<defs>', sprite + '<defs>').replace(/ href="/g, ' xlink:href="');
// librsvg não lê webp/caminhos do Vite: troca por PNG embutido
for (const m of [...new Set(svg.match(/\/img\/[\w-]+\.webp/g))]) svg = svg.replaceAll(m, "data:image/png;base64," + (await sharp("public" + m).png().toBuffer()).toString("base64"));
const vec = await sharp(Buffer.from(svg)).flatten({ background: '#eedfcf' }).extract({ left: Math.round(x * s), top: Math.round(y * s), width: Math.round(w * s), height: Math.round(h * s) }).png().toBuffer();
const ref = await sharp('../assets-src/avatar/comp.png').extract({ left: 60 + +x, top: 40 + +y, width: +w, height: +h }).resize(Math.round(w * s), Math.round(h * s)).png().toBuffer();
await sharp({ create: { width: Math.round(w * s) * 2 + 10, height: Math.round(h * s), channels: 3, background: '#fff' } }).composite([{ input: vec, left: 0, top: 0 }, { input: ref, left: Math.round(w * s) + 10, top: 0 }]).png().toFile(out);
