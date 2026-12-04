// Recorta o avatar do Gustavo do comp (assets-src/avatar/comp.png) com fundo transparente.
// Remove o creme por flood fill a partir da borda e descarta anel/estrelinhas por abertura morfológica.
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const SRC = '../assets-src/avatar/comp.png';
const OUT = 'public/img';
const CROP = { left: 60, top: 40, width: 700, height: 660 };
const BG = [0xee, 0xdf, 0xcf];

const { data, info } = await sharp(SRC).extract(CROP).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, N = W * H;
const dist = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const r = data[i * 3] - BG[0], g = data[i * 3 + 1] - BG[1], b = data[i * 3 + 2] - BG[2];
  dist[i] = Math.sqrt(r * r + g * g + b * b);
}

// min/max quadrado separável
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

// 1. erode -> maior componente -> dilata: some o anel fino e as estrelas soltas
const R = 5;
const nb = Uint8Array.from(dist, (v) => (v > 46 ? 1 : 0));
const er = morph(nb, R, 'min');
const label = new Int32Array(N);
let best = 0, bestSize = 0, cur = 0;
for (let s = 0; s < N; s++) {
  if (!er[s] || label[s]) continue;
  cur++; let size = 0; const st = [s];
  while (st.length) {
    const i = st.pop();
    if (label[i] || !er[i]) continue;
    label[i] = cur; size++;
    const x = i % W, y = (i / W) | 0;
    if (x > 0) st.push(i - 1); if (x < W - 1) st.push(i + 1);
    if (y > 0) st.push(i - W); if (y < H - 1) st.push(i + W);
  }
  if (size > bestSize) { bestSize = size; best = cur; }
}
const keep = morph(Uint8Array.from(label, (l) => (l === best ? 1 : 0)), R + 3, 'max');
// 2. exterior = fundo creme alcançável a partir da borda (o branco dos olhos fica dentro, não é alcançado)
const ext = new Uint8Array(N);
const stack = [];
for (let x = 0; x < W; x++) stack.push(x, x + (H - 1) * W);
for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
while (stack.length) {
  const i = stack.pop();
  if (ext[i] || (dist[i] > 46 && keep[i])) continue;
  ext[i] = 1;
  const x = i % W, y = (i / W) | 0;
  if (x > 0) stack.push(i - 1); if (x < W - 1) stack.push(i + 1);
  if (y > 0) stack.push(i - W); if (y < H - 1) stack.push(i + W);
}
const fg = ext.map((e) => 1 - e);

const inner = morph(fg, 2, 'min');

// 3. alfa suave na borda + remoção do creme misturado (decontaminação)
const out = Buffer.alloc(N * 4);
for (let i = 0; i < N; i++) {
  let a = 0;
  if (fg[i]) a = inner[i] ? 1 : Math.min(1, Math.max(0, (dist[i] - 14) / 40));
  out[i * 4 + 3] = Math.round(a * 255);
  for (let c = 0; c < 3; c++) {
    const v = a > 0.02 ? (data[i * 3 + c] - (1 - a) * BG[c]) / a : 0;
    out[i * 4 + c] = Math.max(0, Math.min(255, Math.round(v)));
  }
}

await mkdir(OUT, { recursive: true });
const img = sharp(out, { raw: { width: W, height: H, channels: 4 } });
await img.clone().webp({ quality: 88, alphaQuality: 90 }).toFile(`${OUT}/avatar-700.webp`);
await img.clone().resize(420).webp({ quality: 86, alphaQuality: 90 }).toFile(`${OUT}/avatar-420.webp`);
console.log('avatar', W, H, 'componente', bestSize);
