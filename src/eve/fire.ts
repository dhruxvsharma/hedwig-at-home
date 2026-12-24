import { fbm, sat } from "./eve";
import { glow, sheet, type Act, type Stage } from "./light";
import { hush } from "./store";

/* Incendio. The page goes. There's another one under it. There always is. */

const N = 256;
let drift: Float32Array | null = null;
/** Turbulence that joins up with itself, so it can be scrolled for ever. */
const swirl = () => {
  if (drift) return drift;
  let a = Float32Array.from({ length: N * N }, () => Math.random());
  for (let pass = 0; pass < 4; pass++) {
    const b = new Float32Array(N * N);
    const [dx, dy] = pass % 2 ? [0, 1] : [1, 0];
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        let s = 0;
        for (let k = -5; k <= 5; k++) s += a[((y + k * dy) & 255) * N + ((x + k * dx) & 255)];
        b[y * N + x] = s / 11;
      }
    a = b;
  }
  const [lo, hi] = a.reduce(([l, h], v) => [Math.min(l, v), Math.max(h, v)], [1, 0]);
  return (drift = a.map((v) => (v - lo) / (hi - lo)));
};

/** Cold to white hot. */
const RAMP = (() => {
  const stops = [
    [0, 60, 14, 6, 0],
    [0.16, 104, 22, 6, 0.1],
    [0.3, 178, 44, 8, 0.56],
    [0.46, 232, 92, 14, 0.86],
    [0.64, 255, 152, 34, 0.96],
    [0.82, 255, 214, 104, 1],
    [1, 255, 247, 214, 1],
  ];
  const t = new Uint8ClampedArray(256 * 4);
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    const n = Math.max(1, stops.findIndex((s) => s[0] >= v));
    const [a, b] = [stops[n - 1], stops[n]];
    const u = (v - a[0]) / (b[0] - a[0]);
    for (let k = 0; k < 4; k++) t[i * 4 + k] = (a[k + 1] + (b[k + 1] - a[k + 1]) * u) * (k === 3 ? 255 : 1);
  }
  return t;
})();

export const incendio = ({ c, page, ink, burn, leaf, letters }: Stage): Act => {
  const k = 1.5;
  const [pw, ph] = [burn.offsetWidth, burn.offsetHeight];
  const [w, h] = [Math.round(pw * k), Math.round(ph * k)];
  [burn.width, burn.height] = [w, h];
  const b = burn.getContext("2d", { willReadFrequently: true })!;
  b.drawImage(leaf, 0, 0, w, h);
  b.fillStyle = "#241d49";
  b.font = `500 ${25 * k}px Caveat`;
  for (const l of letters) b.fillText(l.ch, l.x * k, l.y * k);
  const old = b.getImageData(0, 0, w, h);
  const now = b.createImageData(w, h);
  // Where it catches: on the word itself.
  const word = ink[Math.floor(ink.length / 2)];
  const scale = page.w / pw;
  const [sx, sy] = [(word.x - page.x) / scale, (word.y - page.y) / scale];
  const far = new Float32Array(w * h);
  const seed = Math.random() * 60;
  let most = 0;
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i++) {
      const [u, v] = [x / k, y / k];
      far[i] = Math.hypot(u - sx, (v - sy) * (v < sy ? 1.35 : 0.86)) + (fbm(u / 44 + seed, v / 44) - 0.5) * 130 + (fbm(u / 11, v / 11 + seed) - 0.5) * 26 + (fbm(u / 3, v / 3) - 0.5) * 6;
      most = Math.max(most, far[i]);
    }
  // The fire itself: how hot it is, in every little square over the page and a good way above it.
  const G = 2.1;
  const [padX, padY] = [46, 150];
  const [gw, gh] = [Math.ceil((pw + padX * 2) / G), Math.ceil((ph + padY + 6) / G)];
  let [T, T2] = [new Float32Array(gw * gh), new Float32Array(gw * gh)];
  let [S, S2] = [new Float32Array(gw * gh), new Float32Array(gw * gh)];
  const flame = sheet(gw, gh);
  const fc = flame.getContext("2d")!;
  const fp = fc.createImageData(gw, gh);
  const smoke = sheet(gw, gh);
  const kc = smoke.getContext("2d")!;
  const kp = kc.createImageData(gw, gh);
  const M = swirl();
  const n = (x: number, y: number) => M[((y | 0) & 255) * N + ((x | 0) & 255)];

  type Bit = { x: number; y: number; vx: number; vy: number; age: number; life: number; s: number; flake: boolean; f: number };
  let bits: Bit[] = [];
  hush(700, 0.09, 1.2);
  let crackle = 0;
  return (t, dt) => {
    const R = -34 + sat(t / 3.3) ** 1.45 * (most + 60);
    const live = t < 3.5;
    if (live) {
      for (let i = 0, o = 0; i < far.length; i++, o += 4) {
        const d = far[i] - R; // How long this bit's got.
        if (d < 0) {
          // Gone, and there's a shadow on the next page from what hasn't.
          now.data[o] = 24;
          now.data[o + 1] = now.data[o + 2] = 10;
          now.data[o + 3] = d > -15 ? 105 * (1 + d / 15) ** 2 : 0;
          continue;
        }
        if (d > 64) {
          now.data[o] = old.data[o];
          now.data[o + 1] = old.data[o + 1];
          now.data[o + 2] = old.data[o + 2];
          now.data[o + 3] = 255;
          continue;
        }
        const [x, y] = [i % w, (i / w) | 0];
        const crack = n(x * 1.7, y * 1.7 + t * 9);
        const char = sat(1 - d / (9 + crack * 9)) ** 0.7;
        const brown = sat(1 - d / 62) ** 2;
        const rim = d < 2.6 ? 1 - d / 2.6 : 0;
        // It's still alight in the cracks, a little way back.
        const vein = sat((crack - 0.6) * 5) * char * sat(1 - d / 13) * (0.5 + 0.5 * n(x + t * 90, y));
        const hot = Math.max(rim * (0.7 + 0.3 * n(x * 2 + t * 160, y * 2)), vein * 0.85);
        const m = (1 - brown * 0.5) * (1 - char * 0.95);
        now.data[o] = old.data[o] * m + hot * 255;
        now.data[o + 1] = old.data[o + 1] * m * (1 - brown * 0.24) + hot * (96 + rim * 90);
        now.data[o + 2] = old.data[o + 2] * m * (1 - brown * 0.46) + hot * rim * 74;
        now.data[o + 3] = 255;
      }
      b.putImageData(now, 0, 0);
      for (let q = 0; q < 700; q++) {
        const i = (Math.random() * far.length) | 0;
        const d = far[i] - R;
        if (d < -3 || d > 2) continue;
        const [x, y] = [page.x + ((i % w) / k) * scale, page.y + (((i / w) | 0) / k) * scale];
        if (Math.random() < 0.14) bits.push({ x, y, vx: (Math.random() - 0.5) * 46, vy: -60 - Math.random() * 110, age: 0, life: 0.9 + Math.random() * 1.7, s: 0.5 + Math.random() ** 2 * 1.3, flake: false, f: Math.random() * 9 });
        else if (Math.random() < 0.007) bits.push({ x, y, vx: (Math.random() - 0.5) * 40, vy: -46 - Math.random() * 46, age: 0, life: 2 + Math.random() * 1.4, s: 1.6 + Math.random() ** 2 * 6.5, flake: true, f: Math.random() * 9 });
      }
      crackle -= dt;
      if (crackle < 0) {
        crackle = 0.05 + Math.random() * 0.16;
        hush(2200 + Math.random() * 2600, 0.05, 0.03);
      }
    } else b.clearRect(0, 0, w, h);

    // Every square takes what was just below it, a bit to one side, and a bit cooler.
    const f = Math.min(2, dt * 60);
    const [ox, oy, ox2, oy2] = [t * 11, t * 74, t * -23, t * 128];
    let sum = 0;
    for (let y = 0, i = 0; y < gh; y++)
      for (let x = 0; x < gw; x++, i++) {
        const [a, e] = [n(x * 1.4 + ox, y * 0.9 + oy), n(x * 3.1 + ox2, y * 2 + oy2)];
        const [ux, uy] = [((a - 0.5) * 3.4 + (e - 0.5) * 1.8) * f, (1.15 + a * 1.25) * f];
        const [px, py] = [Math.max(0, Math.min(gw - 1.01, x + ux)), Math.min(gh - 1.01, y + uy)];
        const [xi, yi] = [px | 0, py | 0];
        const [fx, fy] = [px - xi, py - yi];
        const j = yi * gw + xi;
        const [w00, w10, w01, w11] = [(1 - fx) * (1 - fy), fx * (1 - fy), (1 - fx) * fy, fx * fy];
        let v = T[j] * w00 + T[j + 1] * w10 + T[j + gw] * w01 + T[j + gw + 1] * w11;
        let s = S[j] * w00 + S[j + 1] * w10 + S[j + gw] * w01 + S[j + gw + 1] * w11;
        if (v > 0.12 && v < 0.34) s += 0.03 * f;
        s *= 1 - 0.021 * f;
        v = Math.max(0, v - (0.013 + e * 0.034) * f);
        if (live) {
          const [u, r] = [x * G - padX, y * G - padY];
          if (u > 0 && r > 0 && u < pw && r < ph) {
            const d = far[((r * k) | 0) * w + ((u * k) | 0)] - R;
            if (d > -7 && d < 3) v = Math.max(v, sat(0.5 + (n(x * 2.2 - t * 26, y * 2.2 + t * 60) - 0.36) * 1.9));
          }
        }
        T2[i] = v;
        S2[i] = s;
        sum += v;
        const q = ((v > 1 ? 1 : v) * 255) << 2 & 1020;
        const o = i << 2;
        fp.data[o] = RAMP[q];
        fp.data[o + 1] = RAMP[q + 1];
        fp.data[o + 2] = RAMP[q + 2];
        fp.data[o + 3] = RAMP[q + 3];
        kp.data[o] = 74;
        kp.data[o + 1] = 62;
        kp.data[o + 2] = 58;
        kp.data[o + 3] = Math.min(120, s * 150);
      }
    [T, T2, S, S2] = [T2, T, S2, S];
    fc.putImageData(fp, 0, 0);
    kc.putImageData(kp, 0, 0);
    const spot: [number, number, number, number] = [page.x - padX * scale, page.y - padY * scale, gw * G * scale, gh * G * scale];
    c.imageSmoothingQuality = "high";
    c.globalAlpha = 0.8 * sat((6 - t) / 1.4);
    c.drawImage(smoke, ...spot);
    c.globalAlpha = 1;
    c.drawImage(flame, ...spot);
    c.globalCompositeOperation = "lighter";
    const heat = sat(sum / 2600) * (0.88 + 0.12 * n(t * 210, 9));
    glow(c, page.x + page.w / 2, page.y + page.h * 0.42, 460, "255 112 34", 0.26 * heat);
    for (const p of bits) {
      p.age += dt;
      const life = 1 - p.age / p.life;
      if (life <= 0) continue;
      const push = (n(p.x * 0.7 + t * 30, p.y * 0.7) - 0.5) * 260;
      p.vx += (push - p.vx * 1.6) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.flake) {
        // A bit of page, black, with a bright edge, turning over.
        p.vy += (18 - p.vy) * dt * 0.6;
        c.globalCompositeOperation = "source-over";
        c.globalAlpha = sat(life * 3);
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.f + p.age * 1.6);
        c.scale(1, 0.25 + 0.75 * Math.abs(Math.cos(p.age * 3.4 + p.f)));
        c.beginPath();
        for (let i = 0; i < 7; i++) {
          const [a, r] = [(i / 7) * 6.283, p.s * (0.6 + 0.55 * n(i * 31 + p.f * 40, p.f * 90))];
          c.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.8);
        }
        c.closePath();
        c.fillStyle = "#1a1210";
        c.fill();
        c.strokeStyle = `rgb(255 ${120 + life * 70} 40 / ${sat(life * 2.4 - 1)})`;
        c.lineWidth = 0.9;
        c.stroke();
        c.restore();
        continue;
      }
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = sat(life * 2.2);
      const long = Math.hypot(p.vx, p.vy) * 0.022;
      const a = Math.atan2(p.vy, p.vx);
      c.strokeStyle = life > 0.6 ? "#ffd98a" : life > 0.3 ? "#ff8c30" : "#b8380e";
      c.lineCap = "round";
      c.lineWidth = p.s;
      c.beginPath();
      c.moveTo(p.x, p.y);
      c.lineTo(p.x - Math.cos(a) * long, p.y - Math.sin(a) * long);
      c.stroke();
    }
    c.globalAlpha = 1;
    bits = bits.filter((p) => p.age < p.life);
    return t < 6.2;
  };
};
