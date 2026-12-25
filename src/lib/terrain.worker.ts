/// <reference lib="webworker" />
export {};
declare const self: DedicatedWorkerGlobalScope;

// Orthographic relief, sampled along sight lines from foreground to horizon.
// Points hidden by nearer ridges are discarded before sending the mesh to the GPU.
const { sin, cos, exp, abs, min, max, floor } = Math;
const clamp = (n: number) => max(0, min(n, 1));
function ease(x: number) {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
}

function generate(seed: number) {
  let state = seed;
  function random() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const grid = Float32Array.from({ length: 65536 }, () => random() * 2 - 1);
  function noise(x: number, y: number) {
    const i = floor(x);
    const j = floor(y);
    const a = ease(x - i);
    const b = ease(y - j);
    const k = (i + 256 * j) & 65535;
    return (
      (1 - b) * (grid[k] * (1 - a) + grid[(k + 1) & 65535] * a) +
      b * (grid[(k + 256) & 65535] * (1 - a) + grid[(k + 257) & 65535] * a)
    );
  }
  const cx = 0.79 + 0.085 * (random() - 0.5);
  function height(x: number, z: number) {
    const side = ease((x - 0.18) / 0.69);
    const nx = x + 0.042 * noise(x * 6, z * 4) + 0.035 * sin(z * 9 + x * 5);
    const dz = (z - 0.3 - 0.079 * sin(14 * x)) * 0.82;
    const dx = nx - cx;
    const crag = exp(-5.7 * Math.sqrt(dx * dx + dz * dz * 0.38));
    const front = exp(-((z - 0.69 - 0.082 * cos(x * 11)) ** 2) * 45);
    let f = 0;
    let u = nx * 10,
      v = z * 4;
    let weight = 0.105;
    for (let i = 0; i < 7; i++) {
      f += (0.385 - abs(noise(u, v))) * weight;
      const next = u * 1.92 + v * 0.74;
      v = -u * 0.74 + v * 1.92;
      u = next;
      weight *= 0.53;
    }
    const mound = crag * 0.49 + front * (0.06 + 0.105 * side) + f * (0.6 + side);
    const foreground = ease((z - 0.72) * 3.3);
    const base = 0.868 + z * 0.46 - side * 0.26 - mound - 0.05 * noise(x * 8 + 19, z * 4 + 12);
    return base + foreground * (0.16 - 0.095 * sin(x * 17 + z * 3));
  }
  const points: number[] = [];
  for (let i = 0; i < 1050; i++) {
    const x = i / 980 - 0.035;
    let line = 1.1;
    for (let j = 690; j >= 0; j--) {
      const z = j / 570;
      const y = height(x, z);
      if (y > line || y > 1.05) continue;
      line = y;
      const light = (height(x + 0.001, z) - y) * 330;
      const shade = clamp(0.56 + light * 0.6);
      const slope = ease((x - 0.32) / 0.29);
      const fade = ease((y - 0.69 + 0.66 * slope) / 0.105) * (1 - ease((y - 0.81 - 0.13 * slope) / 0.14));
      if (fade < 0.01) continue;
      const r = random();
      const size = 0.85 + 1.4 * shade + 0.65 * r + 0.53 * z;
      const alpha = (0.21 + 0.7 * shade + 0.23 * random()) * fade * min(1, 0.28 + z * 2.6);
      const drift = random() ** 15;
      points.push(
        x + (random() - 0.5) * (0.00028 + 0.008 * drift),
        y + (random() - 0.5) * (0.00051 + 0.055 * drift),
        z,
        size,
        alpha,
      );
    }
  }
  return new Float32Array(points);
}

self.onmessage = ({ data }: MessageEvent<number>) => {
  const points = generate(data);
  self.postMessage(points, [points.buffer]);
};
