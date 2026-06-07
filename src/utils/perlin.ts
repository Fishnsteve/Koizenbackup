// utils/perlin.ts
let perm = new Uint8Array(512);
let grad3 = [
  [1, 1], [-1, 1], [1, -1], [-1, -1],
  [1, 0], [-1, 0], [0, 1], [0, -1]
];

function fade(t: number) {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number) {
  return a + t * (b - a);
}

function grad(hash: number, x: number, y: number) {
  const g = grad3[hash % 8];
  return g[0] * x + g[1] * y;
}

export function perlin2D(x: number, y: number) {
  const X = Math.floor(x) & 255;
  const Y = Math.floor(y) & 255;

  const xf = x - Math.floor(x);
  const yf = y - Math.floor(y);

  const topRight = perm[X + 1 + perm[Y + 1]];
  const topLeft = perm[X + perm[Y + 1]];
  const bottomRight = perm[X + 1 + perm[Y]];
  const bottomLeft = perm[X + perm[Y]];

  const u = fade(xf);
  const v = fade(yf);

  const x1 = lerp(grad(bottomLeft, xf, yf), grad(bottomRight, xf - 1, yf), u);
  const x2 = lerp(grad(topLeft, xf, yf - 1), grad(topRight, xf - 1, yf - 1), u);
  return lerp(x1, x2, v);
}

export function initNoise() {
  for (let i = 0; i < 256; i++) perm[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  for (let i = 0; i < 256; i++) perm[i + 256] = perm[i];
}