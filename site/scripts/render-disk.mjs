// Generate the two orbital prints offline. Only the resulting WebPs ship to browsers.
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Repeatable pigment grain keeps the two resolutions in register.
let seed = 423455;
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
  return (seed >>> 0) / 4294967296;
}
const { sin, cos, hypot, sqrt, abs, max, min, exp, atan2, floor } = Math;
const n = new Float32Array(65536).map(() => rand() * 2 - 1);
const mix = (x, y, t) => x + (y - x) * t;
function noise(u, v) {
  let x = floor(u),
    y = floor(v);
  u -= x;
  v -= y;
  const a = x + y * 257;
  return mix(
    mix(n[a & 65535], n[(a + 1) & 65535], u),
    mix(n[(a + 257) & 65535], n[(a + 258) & 65535], u),
    v,
  );
}
function clamp(x) {
  return max(0, min(1, x));
}
function g(x) {
  return exp(-x * x);
}
function blur(x, a, b) {
  let t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
// Stretch the noise in polar space to trace ink around the center.
function arc(r, t) {
  return (
    noise(r * 22, t * 3) * 0.43 +
    noise(r * 68, t * 4) * 0.33 +
    noise(r * 175, t * 8) * 0.3 +
    noise(r * 330, t * 11) * 0.21
  );
}
function ink(x, y) {
  let r = hypot(x, y),
    t = atan2(y, x) + 4;
  let edge = r + noise(x * 32, y * 32) * 0.0015;
  let rr = r - 0.91;
  let side = 0.65 - 0.35 * cos(t - 4.68);
  let R = arc(r, t);
  let center = 1.35 + 0.12 * R - 0.65 * g((r - 0.7) / 0.32) * side;
  let rim =
    1.4 * g(rr / 0.08) +
    0.64 * g((rr - 0.12) / 0.22) +
    0.46 * g((rr - 0.3) / 0.44) +
    0.12 * g((rr - 0.56) / 0.65);
  let halo = rim * (1 + R * 1.1) * side;
  let a = mix(center, halo, blur(edge, 0.778, 0.79));
  a *= 1 - 0.88 * g((rr + 0.075) / 0.052) - 0.09 * g((rr - 0.18) / 0.016);
  // A second, flattened disc cuts through the circular silhouette.
  let U = abs(x),
    w = 0.12;
  if (y > 0) a *= 1 - 0.38 * g((r - 0.665) / 0.046);
  let d = hypot(x, y / w),
    phi = atan2(y / w, x);
  let m = arc(d * 0.57, phi + 4);
  let dust = g((d - 2) / 1.57) * 0.56 * (0.82 - x * 0.11);
  let disc = (0.8 * g((d - 1.42) / 0.24) + 0.34 * g((d - 1.64) / 0.56) + dust) * (1 + m * 1.2);
  disc *= blur(d, 4.1, 2.4);

  let h = blur(y, -0.05, 0.08) * blur(d, 1.22, 1.32) * blur(d, 2.1, 1.85);
  if (y > 0) a += disc * blur(d, 1.9, 2.1) * 0.86;
  a = mix(a, disc, h);
  if (y < 0) a += disc * blur(U, 0.97, 1.27) * 0.73;
  let l = abs(y - 0.102 * sqrt(max(0.01, 1.55 ** 2 - x * x)));
  a *= 1 - 1.1 * g(l / 0.056) * blur(U, 1.71, 1.28);
  a += 0.3 * g((y + 0.03) / 0.36) * g(x / 2.5) * blur(U, 1.15, 1.74) * (1 + m);
  a += 0.48 * g((d - 2.37) / 0.012) + 0.23 * g((d - 2.86) / 0.012) + 0.71 * g((d - 3.2) / 0.01);
  a *= blur(U, 3.72, 3.16);
  const grains = rand() + rand() - 1 + noise(x * 125, y * 125) * 0.46 + noise(x * 77, y * 77) * 0.28;
  return clamp(a + min(1, a * 3.6) * grains * 0.76);
}
const W = 2400,
  H = 1350,
  buf = Buffer.alloc(W * H * 3);
const hue = [
  [255, 255, 255],
  [169, 207, 255],
  [43, 111, 255],
  [19, 70, 234],
  [11, 35, 147],
  [4, 13, 53],
];
for (let j = 0, k = 0; j < H; j++)
  for (let i = 0; i < W; i++) {
    let u = (i - W / 2) / 325,
      v = (j - H / 2) / 325;
    let theta = 0.397;
    let x = u * cos(theta) - v * sin(theta),
      y = u * sin(theta) + v * cos(theta);
    let tone = ink(x, y) * blur(abs(v), 2.045, 1.68) * 5;
    let a = min(4, floor(tone));
    for (let z = 0; z < 3; z++) buf[k++] = Math.round(mix(hue[a][z], hue[a + 1][z], tone - a));
  }
const input = Buffer.concat([Buffer.from('P6\n' + W + ' ' + H + '\n255\n'), buf]);
for (const width of [960, 1800]) {
  const target = fileURLToPath(new URL('../public/media/disk-' + width + '.webp', import.meta.url));
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-loglevel',
      'error',
      '-i',
      'pipe:0',
      '-vf',
      'scale=' + width + ':-1',
      '-c:v',
      'libwebp',
      '-quality',
      '76',
      target,
    ],
    { input },
  );
}
