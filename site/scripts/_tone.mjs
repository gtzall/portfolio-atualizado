// Pele da persona: o desenho original é rosa; o site é carmim, então a pele vira porcelana com sombra vermelha.
// Mapeia pela luminância do pixel original: o sombreado do Gustavo continua, só a cor muda.
// Usado por build-persona.mjs. Rodar este arquivo sozinho faz o self-check.
const RAMP = [
  [30, '#3d0a10'],
  [80, '#b3585c'],
  [112, '#dfaba1'],
  [134, '#ecc9bd'],
  [160, '#f7e4da'],
  [200, '#fff6f0'],
];
const rgb = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const STOPS = RAMP.map(([l, h]) => [l, rgb(h)]);

export function tone(r, g, b) {
  const l = 0.299 * r + 0.587 * g + 0.114 * b;
  if (l <= STOPS[0][0]) return STOPS[0][1];
  for (let k = 1; k < STOPS.length; k++) {
    const [l1, c1] = STOPS[k];
    if (l <= l1) {
      const [l0, c0] = STOPS[k - 1], t = (l - l0) / (l1 - l0);
      return c0.map((c, j) => Math.round(c + (c1[j] - c) * t));
    }
  }
  return STOPS.at(-1)[1];
}

export const toHex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');

if (process.argv[1]?.endsWith('_tone.mjs')) {
  const assert = (await import('node:assert')).strict;
  assert.deepEqual(tone(0, 0, 0), rgb('#3d0a10'));
  assert.deepEqual(tone(255, 255, 255), rgb('#fff6f0'));
  let prev = -1;
  for (let v = 0; v <= 255; v += 5) {
    const c = tone(v, v, v), l = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
    assert.ok(l >= prev, 'rampa precisa clarear junto com a luminância');
    prev = l;
  }
  console.log('tone ok, base rosa ->', toHex(tone(0xd8, 0x59, 0x93)));
}
