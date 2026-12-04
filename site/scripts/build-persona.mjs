// Vetoriza o avatar do Gustavo (assets-src/avatar/comp.png) em camadas separadas para o rig animado.
// Saída: src/persona/persona-art.js (paths SVG por camada, no sistema 700×660 do recorte).
// Cabelo, rosto, orelhas, nariz, sobrancelhas e delineado vêm do traçado do desenho;
// olhos (abertura/íris), boca e piercings são desenhados à mão em src/persona/persona.js para poderem mudar de expressão.
import sharp from 'sharp';
import ImageTracer from 'imagetracerjs';
import { writeFile } from 'node:fs/promises';
import { tone, toHex } from './_tone.mjs';

const SRC = '../assets-src/avatar/comp.png';
const CROP = { left: 60, top: 40, width: 700, height: 660 };
const BG = [0xee, 0xdf, 0xcf];
const DEBUG = process.argv.includes('--debug');

const { data, info } = await sharp(SRC).extract(CROP).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;
const R = (i) => data[i * 3], G = (i) => data[i * 3 + 1], B = (i) => data[i * 3 + 2];
const lum = Float32Array.from({ length: N }, (_, i) => 0.299 * R(i) + 0.587 * G(i) + 0.114 * B(i));
const X = (i) => i % W, Y = (i) => (i / W) | 0;

/* ---------- utilitários de máscara ---------- */
const morph = (src, r, op) => {
  const pick = op === 'min' ? Math.min : Math.max;
  const tmp = new Uint8Array(N), out = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let v = op === 'min' ? 1 : 0;
    for (let k = -r; k <= r; k++) v = pick(v, src[y * W + Math.min(W - 1, Math.max(0, x + k))]);
    tmp[y * W + x] = v;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let v = op === 'min' ? 1 : 0;
    for (let k = -r; k <= r; k++) v = pick(v, tmp[Math.min(H - 1, Math.max(0, y + k)) * W + x]);
    out[y * W + x] = v;
  }
  return out;
};
const dilate = (m, r) => morph(m, r, 'max');
const erode = (m, r) => morph(m, r, 'min');
const and = (...ms) => ms[0].map((v, i) => (ms.every((m) => m[i]) ? 1 : 0));
const or = (...ms) => ms[0].map((v, i) => (ms.some((m) => m[i]) ? 1 : 0));
const not = (m) => m.map((v) => 1 - v);
const where = (fn) => Uint8Array.from({ length: N }, (_, i) => (fn(i) ? 1 : 0));
const box = (x0, y0, x1, y1) => where((i) => X(i) >= x0 && X(i) <= x1 && Y(i) >= y0 && Y(i) <= y1);
const components = (m) => {
  const label = new Int32Array(N), comps = [];
  for (let s = 0; s < N; s++) {
    if (!m[s] || label[s]) continue;
    const c = { id: comps.length + 1, px: [] };
    const st = [s];
    while (st.length) {
      const i = st.pop();
      if (label[i] || !m[i]) continue;
      label[i] = c.id; c.px.push(i);
      const x = X(i), y = Y(i);
      if (x > 0) st.push(i - 1); if (x < W - 1) st.push(i + 1);
      if (y > 0) st.push(i - W); if (y < H - 1) st.push(i + W);
    }
    comps.push(c);
  }
  return comps;
};
const fromPx = (px) => { const m = new Uint8Array(N); px.forEach((i) => (m[i] = 1)); return m; };
const count = (m) => m.reduce((a, v) => a + v, 0);

/* ---------- 1. silhueta (mesma lógica do recorte anterior: creme por flood fill da borda) ---------- */
const dist = Float32Array.from({ length: N }, (_, i) => Math.hypot(R(i) - BG[0], G(i) - BG[1], B(i) - BG[2]));
const er = erode(where((i) => dist[i] > 46), 5);
const biggest = components(er).sort((a, b) => b.px.length - a.px.length)[0];
const keep = dilate(fromPx(biggest.px), 8);
const ext = new Uint8Array(N);
const stack = [];
for (let x = 0; x < W; x++) stack.push(x, x + (H - 1) * W);
for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
while (stack.length) {
  const i = stack.pop();
  if (ext[i] || (dist[i] > 46 && keep[i])) continue;
  ext[i] = 1;
  const x = X(i), y = Y(i);
  if (x > 0) stack.push(i - 1); if (x < W - 1) stack.push(i + 1);
  if (y > 0) stack.push(i - W); if (y < H - 1) stack.push(i + W);
}
const fg = not(ext);

/* ---------- 2. classes de pixel ---------- */
const sat = (i) => Math.max(R(i), G(i), B(i)) - Math.min(R(i), G(i), B(i));
const dark = and(fg, where((i) => lum[i] < 58));
const silver = and(fg, where((i) => sat(i) < 40 && lum[i] > 120));
// aberturas dos olhos (mesmos contornos usados no rig), rasterizadas
export const EYE_OPEN = {
  l: 'M211.5 395.5C225 398 238 400.5 250 403L300 420C308 423.5 314 426.5 320 429.4 312 433 304 436 295 438 285 440 272 440 262 438.5 250 435.5 238 429 228 420 220 412 214 404 211.5 395.5Z',
  r: 'M392.5 428C400 424 410 418 421 414L476 396C484 394.5 491 393.5 500.5 393 500 400 498 408 494 416 489 423 480 429 471 432.5 464 435 452 437.5 440 437.5 430 437 418 436 410 433 402 431 396 429.5 392.5 428Z',
};
const raster = async (d) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><path d="${d}" fill="#000"/></svg>`;
  const px = await sharp(Buffer.from(svg)).flatten({ background: '#fff' }).greyscale().raw().toBuffer();
  return Uint8Array.from(px, (v) => (v < 128 ? 1 : 0));
};
const eyeL = await raster(EYE_OPEN.l), eyeR = await raster(EYE_OPEN.r);
const eyes = or(eyeL, eyeR);
const eyesNear = dilate(eyes, 5);

// traços escuros dentro da zona do rosto = sobrancelhas + delineado; o resto escuro = cabelo
const ZONE = box(196, 333, 515, 452);
const MOUTH = box(288, 518, 428, 584);
const NOSE = box(316, 436, 400, 514);
const feats = { browL: [], browR: [], linerL: [], linerR: [] };
const hairPx = [];
for (const c of components(dark)) {
  const inZone = c.px.filter((i) => ZONE[i]).length / c.px.length;
  if (inZone > 0.9) {
    const touchesEye = c.px.some((i) => eyesNear[i]);
    const cx = c.px.reduce((a, i) => a + X(i), 0) / c.px.length;
    const side = cx < 357 ? 'L' : 'R';
    for (const i of c.px) feats[(touchesEye ? "liner" : "brow") + side].push(i);
  } else if (!c.px.every((i) => MOUTH[i] || NOSE[i] || eyes[i])) for (const i of c.px) hairPx.push(i);
}
// a sobrancelha esquerda encosta num fio de cabelo: recorta por um polígono em volta dela
const browPolyL = await raster('M212 346L330 374 330 400 212 362Z');
const brow = { L: or(fromPx(feats.browL), and(dark, browPolyL)), R: fromPx(feats.browR) };
const hair = and(fromPx(hairPx), not(brow.L));
const liner = { L: and(fromPx(feats.linerL), not(eyeL)), R: and(fromPx(feats.linerR), not(eyeR)) };

const largest = (m) => fromPx(components(m).sort((p, q) => q.px.length - p.px.length)[0].px);
const fillHoles = (m) => {
  const out = new Uint8Array(N).fill(1), st = [];
  for (let x = 0; x < W; x++) st.push(x, x + (H - 1) * W);
  for (let y = 0; y < H; y++) st.push(y * W, y * W + W - 1);
  while (st.length) {
    const i = st.pop();
    if (!out[i] || m[i]) continue;
    out[i] = 0;
    const x = X(i), y = Y(i);
    if (x > 0) st.push(i - 1); if (x < W - 1) st.push(i + 1);
    if (y > 0) st.push(i - W); if (y < H - 1) st.push(i + W);
  }
  return out;
};

const skin = and(fg, not(dark), not(silver), not(eyes));
const lips = and(skin, MOUTH, where((i) => lum[i] < 132));
const ears = { L: largest(and(skin, where((i) => X(i) < 199 && Y(i) > 360))), R: largest(and(skin, where((i) => X(i) > 517 && Y(i) > 360))) };
const face = and(skin, not(ears.L), not(ears.R));

if (DEBUG) {
  console.table(Object.fromEntries(Object.entries({ fg, dark, hair, silver, eyes, skin, lips, face, earL: ears.L, earR: ears.R, browL: brow.L, browR: brow.R, linerL: liner.L, linerR: liner.R }).map(([k, m]) => [k, count(m)])));
  const vis = Buffer.alloc(N * 3);
  const paint = (m, c) => m.forEach((v, i) => v && c.forEach((cv, k) => (vis[i * 3 + k] = cv)));
  paint(fg, [255, 255, 255]); paint(face, [240, 150, 190]); paint(ears.L, [120, 200, 120]); paint(ears.R, [120, 200, 120]);
  paint(lips, [160, 40, 90]); paint(hair, [40, 40, 40]); paint(brow.L, [255, 0, 0]); paint(brow.R, [255, 120, 0]);
  paint(silver, [150, 150, 150]); paint(liner.L, [0, 0, 255]); paint(liner.R, [0, 160, 255]); paint(eyes, [220, 220, 0]);
  await sharp(vis, { raw: { width: W, height: H, channels: 3 } }).png().toFile(process.argv[process.argv.indexOf('--debug') + 1]);
}

/* ---------- 3. camadas com extensão por baixo do cabelo (para o rig poder mexer sem abrir buraco) ---------- */
const headInner = fillHoles(largest(or(face, eyes, liner.L, liner.R, brow.L, brow.R, lips, and(silver, box(196, 330, 520, 600)))));
const faceExt = or(headInner, and(dilate(headInner, 14), hair));
const earExt = { L: or(ears.L, and(dilate(ears.L, 10), or(hair, headInner))), R: or(ears.R, and(dilate(ears.R, 10), or(hair, headInner))) };

// média ponderada só pelos pixels válidos (não deixa o escuro do cabelo/olhos vazar para a pele)
const boxBlur = (v, r) => {
  const tmp = new Float32Array(N), out = new Float32Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let k = -r; k <= r; k++) s += v[y * W + Math.min(W - 1, Math.max(0, x + k))]; tmp[y * W + x] = s; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let k = -r; k <= r; k++) s += tmp[Math.min(H - 1, Math.max(0, y + k)) * W + x]; out[y * W + x] = s / (2 * r + 1) ** 2; }
  return out;
};
const normBlur = (vals, mask, r, passes) => {
  let num = Float32Array.from(mask, (m, i) => m * vals[i]), den = Float32Array.from(mask);
  for (let p = 0; p < passes; p++) { num = boxBlur(num, r); den = boxBlur(den, r); }
  return { v: Float32Array.from(num, (n, i) => (den[i] > 1e-4 ? n / den[i] : NaN)), den };
};
// preenche buracos (olhos, boca, nariz) com a pele em volta: escala fina onde há dado, grossa onde não há
const inpaint = (vals, mask) => {
  const fine = normBlur(vals, mask, 1, 2), mid = normBlur(vals, mask, 8, 3), wide = normBlur(vals, mask, 30, 2);
  return Float32Array.from(vals, (_, i) => {
    const w = Math.min(1, fine.den[i] / 0.5);
    const far = mid.den[i] > 0.02 ? mid.v[i] : wide.v[i];
    return w > 0 ? w * fine.v[i] + (1 - w) * far : far;
  });
};

const hairNb = normBlur(lum, hair, 1, 2).v;
const noseDark = and(skin, NOSE, where((i) => lum[i] < 122));
// em volta de olhos e sobrancelhas a pele é refeita: sem sombra-fantasma quando eles se mexem
const skinSample = and(or(face, ears.L, ears.R), not(lips), not(noseDark), not(dilate(silver, 2)), not(dilate(or(eyes, fromPx(feats.linerL), fromPx(feats.linerR), brow.L, brow.R), 5)));
const chan = [R, G, B].map((get) => inpaint(Float32Array.from({ length: N }, (_, i) => get(i)), skinSample));
const skinLum = Float32Array.from({ length: N }, (_, i) => 0.299 * chan[0][i] + 0.587 * chan[1][i] + 0.114 * chan[2][i]);

/* ---------- 4. texturas suaves (sombreado da pele e nariz) ---------- */
const OUT = 'public/img';
const skinArea = dilate(or(faceExt, earExt.L, earExt.R), 2);
const skinPx = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  const t = tone(chan[0][i] || 0, chan[1][i] || 0, chan[2][i] || 0); // rosa do desenho -> pele do site (scripts/_tone.mjs)
  for (let c = 0; c < 3; c++) skinPx[i * 4 + c] = t[c];
  skinPx[i * 4 + 3] = skinArea[i] ? 255 : 0;
}
await sharp(skinPx, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 82, alphaQuality: 60 }).toFile(`${OUT}/persona-skin.webp`);

// nariz: só o que é mais escuro que a pele em volta, com alfa suave (anda junto com os traços ao virar a cabeça)
const NB = { x: 312, y: 432, w: 94, h: 88 };
const silverNear = dilate(silver, 2);
const noseChan = [R, G, B].map((get) => inpaint(Float32Array.from({ length: N }, (_, i) => get(i)), and(skin, not(dilate(silver, 2)))));
const nosePx = Buffer.alloc(NB.w * NB.h * 4);
for (let y = 0; y < NB.h; y++) for (let x = 0; x < NB.w; x++) {
  const i = (NB.y + y) * W + NB.x + x, o = (y * NB.w + x) * 4;
  const px = (c) => (silverNear[i] ? noseChan[c][i] : [R, G, B][c](i)); // argola some, nariz continua por baixo dela
  const l = 0.299 * px(0) + 0.587 * px(1) + 0.114 * px(2);
  const a = fg[i] && !eyes[i] ? Math.max(0, Math.min(1, (skinLum[i] - l - 6) / 30)) : 0;
  nosePx[o + 3] = Math.round(a * 255);
  const t = tone(...[0, 1, 2].map((c) => {
    const orig = px(c), under = chan[c][i];
    return a > 0.02 ? Math.max(0, Math.min(255, Math.round((orig - (1 - a) * under) / a))) : 0;
  }));
  for (let c = 0; c < 3; c++) nosePx[o + c] = a > 0.02 ? t[c] : 0;
}
await sharp(nosePx, { raw: { width: NB.w, height: NB.h, channels: 4 } }).webp({ quality: 85, alphaQuality: 90 }).toFile(`${OUT}/persona-nose.webp`);

/* ---------- 5. vetorização dos contornos ---------- */
const UP = 2;
async function trace(mask, omit = 24, soft = 1.3) {
  const raw = Buffer.from(mask.map((v) => (v ? 0 : 255)));
  const big = await sharp(raw, { raw: { width: W, height: H, channels: 1 } }).resize(W * UP, H * UP, { kernel: 'cubic' }).blur(soft).threshold(128).extractChannel(0).raw().toBuffer();
  const rgba = new Uint8ClampedArray(big.length * 4);
  for (let i = 0; i < big.length; i++) { rgba[i * 4] = rgba[i * 4 + 1] = rgba[i * 4 + 2] = big[i]; rgba[i * 4 + 3] = 255; }
  const opts = { ltres: 1, qtres: 1, pathomit: omit, colorsampling: 0, numberofcolors: 2, mincolorratio: 0, colorquantcycles: 1, blurradius: 0, scale: 1 / UP, roundcoords: 1, linefilter: true, pal: [{ r: 0, g: 0, b: 0, a: 255 }, { r: 255, g: 255, b: 255, a: 255 }] };
  const td = ImageTracer.imagedataToTracedata({ width: W * UP, height: H * UP, data: rgba }, opts);
  return td.layers[0].map((p, k) => (p.isholepath ? '' : (ImageTracer.svgpathstring(td, 0, k, opts).match(/ d="([^"]+)"/) || [])[1] || '')).join('').replace(/ Z/g, 'Z').replace(/ ([A-Z])/g, '$1').trim();
}
const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const hex = (m) => {
  let r = 0, g = 0, b = 0, n = 0;
  m.forEach((v, i) => { if (v) { r += R(i); g += G(i); b += B(i); n++; } });
  return '#' + [r, g, b].map((c) => Math.round(c / Math.max(1, n)).toString(16).padStart(2, '0')).join('');
};
// cabelo em 3 tons (base + fios de brilho); a cor de cada faixa é a média dos pixels originais dela
const hairBands = [hair, and(hair, where((i) => hairNb[i] >= 19)), and(hair, where((i) => hairNb[i] >= 29))];
const hairT = await Promise.all(hairBands.map(async (m, k) => ({ fill: hex(and(m, ...hairBands.slice(k + 1).map(not))), d: await trace(m) })));

// pixels abaixo do meio da abertura do olho, na mesma coluna
const belowEye = (eye) => {
  const mid = new Float32Array(W).fill(Infinity);
  for (let x = 0; x < W; x++) { let y0 = -1, y1 = -1; for (let y = 0; y < H; y++) if (eye[y * W + x]) { if (y0 < 0) y0 = y; y1 = y; } if (y0 >= 0) mid[x] = (y0 + y1) / 2; }
  return where((i) => Y(i) > mid[X(i)]);
};
const ART = {
  hair: hairT,
  face: await trace(faceExt),
  earL: await trace(earExt.L),
  earR: await trace(earExt.R),
  browL: await trace(brow.L),
  browR: await trace(brow.R),
  // contorno do queixo bem suavizado: no desenho o rosto passa na frente do cabelo da nuca
  jaw: await trace(headInner, 24, 6),
  // delineado inteiro (com a íris); a abertura do olho é desenhada por cima. Sem os fiapos abaixo do olho.
  linerL: await trace(and(fromPx(feats.linerL), not(belowEye(eyeL))), 8),
  linerR: await trace(and(fromPx(feats.linerR), not(belowEye(eyeR))), 8),
};
const SKIN = { base: toHex(tone(...rgb(hex(skinSample)))), src: '/img/persona-skin.webp', nose: { src: '/img/persona-nose.webp', ...NB } };
const js = `// Gerado por scripts/build-persona.mjs a partir de assets-src/avatar/comp.png. Não editar à mão.
// Contornos do avatar em vetor (sistema 700×660); sombreado da pele em public/img/persona-*.webp.
export const EYE_OPEN = ${JSON.stringify(EYE_OPEN)};
export const SKIN = ${JSON.stringify(SKIN)};
export const ART = ${JSON.stringify(ART)};
`;
await writeFile('src/persona/persona-art.js', js);
console.log('persona-art.js', (js.length / 1024).toFixed(1) + ' KB', Object.fromEntries(Object.entries(ART).map(([k, v]) => [k, Array.isArray(v) ? v.map((l) => l.fill + ':' + l.d.length).join(' ') : v.length])));
