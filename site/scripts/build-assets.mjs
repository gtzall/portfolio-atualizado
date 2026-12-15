// Gera os assets otimizados do site a partir de ../assets-src e ../prototype/assets.
// Uso: npm run assets
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const out = path.resolve(here, '..', 'public', 'img');
await mkdir(out, { recursive: true });

const src = (p) => path.join(root, p);
const webp = { quality: 78, effort: 5 };
// fundos grandes saem também em AVIF (o CSS e o <picture> pedem AVIF e caem no WebP onde não houver)
const both = async (img, name, webpOpts, avifQ) => {
  await img.clone().webp(webpOpts).toFile(path.join(out, `${name}.webp`));
  await img.clone().avif({ quality: avifQ, effort: 6 }).toFile(path.join(out, `${name}.avif`));
};

// Camadas de colagem (referências enviadas pelo Gustavo). Licença a confirmar antes de publicar.
// Só sai o que o site usa: manifesto (lights, ruins, medusa) e projetos (flowers).
const layers = {
  lights: 'assets-src/refs/24.webp',
  flowers: 'assets-src/refs/3.png',
  ruins: 'assets-src/refs/29.webp',
  medusa: 'assets-src/refs/30.webp',
};
// fundo de tela cheia: um arquivo por foto, no tamanho real da fonte (até 1600) e mais comprimido;
// o escurecimento por cima esconde a compressão
for (const [name, file] of Object.entries(layers)) {
  // blur leve antes de comprimir: o grão da foto não comprime e some sob o escurecimento de qualquer jeito
  await both(sharp(src(file)).resize({ width: 1600, withoutEnlargement: true }).blur(0.9), `${name}-bg`, { quality: 58, effort: 6 }, 44);
}
// palco do hero: a cena do hero (assets-src/cenas/hero.png) quando existir;
// até lá, a colagem 23 (rosas e azulejo), a única peça dele que o site ainda não usava
const heroSrc = existsSync(src('assets-src/cenas/hero.png')) ? 'assets-src/cenas/hero.png' : 'assets-src/refs/23.webp';
// já sai em cinza (o palco multiplica pelo carmim), com blur leve que o duotom esconde. A fonte tem 960 px:
// 960 é o teto (uma de 1920 seria a mesma imagem) e o celular baixa a de 640
for (const w of [640, 960]) {
  await both(sharp(src(heroSrc)).resize({ width: w, withoutEnlargement: true }).grayscale().blur(0.6), `hero-bg-${w}`, { quality: 56, effort: 6 }, 42);
}
// faixa de Ferramentas (27, óculos com código): na largura da fonte (903), sem blur e menos comprimida;
// no PC ela aparece num painel do tamanho dela (stack.css), então o detalhe importa
await both(sharp(src('assets-src/refs/27.webp')).grayscale(), 'glasses-bg', { quality: 74, effort: 6 }, 56);
// 404 (25, nuvens): fundo, mesmo tratamento das camadas acima
for (const [name, file] of Object.entries({ clouds: 'assets-src/refs/25.webp' })) {
  await both(sharp(src(file)).resize({ width: 1600, withoutEnlargement: true }).blur(0.6), `${name}-bg`, { quality: 62, effort: 6 }, 46);
}
// recortes da abertura (sections/intro.js): seis peças dele que o site usa, pequenas e já em cinza (a intro multiplica pelo carmim)
const introSrc = ['assets-src/refs/30.webp', 'assets-src/refs/23.webp', 'assets-src/refs/24.webp', 'assets-src/refs/29.webp', 'assets-src/refs/27.webp', 'assets-src/refs/3.png'];
for (const [i, file] of introSrc.entries()) {
  await sharp(src(file)).resize({ width: 560, withoutEnlargement: true }).grayscale().webp({ quality: 58, effort: 6 }).toFile(path.join(out, `intro-${i + 1}.webp`));
}
// mancha de tinta do sobre (about.css): textura em multiply, não fundo de tela cheia, então só a de 960
await both(sharp(src('assets-src/refs/11.webp')).resize({ width: 960, withoutEnlargement: true }), 'ink-960', webp, 58);

// Rosácea do contato; a faixa de baixo sai no recorte
await both(sharp(src('assets-src/cenas/rose.png')).extract({ left: 0, top: 0, width: 2752, height: 1360 }).resize({ width: 1600 }).blur(0.6), 'rose-bg', { quality: 62, effort: 6 }, 46);

// Capturas reais do SADEC
for (const name of ['inicio', 'central', 'rastreamento']) {
  const ext = name === 'inicio' ? 'webp' : 'png';
  // 400: cartão da órbita do hero (até 196 px de largura em 2x)
  for (const w of name === 'inicio' ? [400, 640, 1280] : [640, 1280]) {
    await sharp(src(`prototype/assets/${name}.${ext}`)).resize({ width: w }).webp(webp).toFile(path.join(out, `sadec-${name}-${w}.webp`));
  }
}

// Projetos do GitHub. QuizMaster e Garimpário: capturas provisórias de 800 px dos sites publicados
// (trocar por prints em alta). Conecta Campus: prints do próprio repositório, recortados no topo.
const shots = {
  'quizmaster-inicio': ['assets-src/projetos/quizmaster-inicio.jpg', [400, 800]],
  'garimpario-inicio': ['assets-src/projetos/garimpario-inicio.jpg', [400, 800]],
  'conecta-inicio': ['assets-src/projetos/conecta-inicio.png', [400, 640, 1280]],
  'conecta-locais': ['assets-src/projetos/conecta-locais.png', [640, 1280]],
  'conecta-detalhes': ['assets-src/projetos/conecta-detalhes.png', [640, 1280]],
};
for (const [name, [file, widths]] of Object.entries(shots)) {
  // recorte 16:10 do topo, na largura da fonte (as capturas provisórias têm 800 px, as do repositório 1280)
  const { width: sw } = await sharp(src(file)).metadata();
  const cw = Math.min(sw, 1280);
  for (const w of widths) {
    await sharp(src(file)).extract({ left: 0, top: 0, width: cw, height: Math.round(cw * 0.625) })
      .resize({ width: w }).webp(webp).toFile(path.join(out, `${name}-${w}.webp`));
  }
}

// O retrato real não é usado: o Gustavo aparece só pelo avatar (scripts/build-persona.mjs).
// avatar-700.webp (scripts/build-avatar.mjs) só serve ao persona-lab.html, para comparar com o desenho original.

console.log('assets ok ->', out);
