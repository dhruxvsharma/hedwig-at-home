import { fbm, hash, sat } from "./eve";
import { sheet } from "./light";

/* A wand, and something that can tell what you did with it. */

export type Charm = "leviosa" | "engorgio" | "riddikulus" | "alohomora";
export const SHAPES: { id: Charm; name: string; does: string; d: string }[] = [
  { id: "leviosa", name: "Wingardium Leviosa", does: "up it goes", d: "M8 20 C14 70 34 88 50 62 C60 45 66 30 76 12 C80 22 86 34 94 46" },
  { id: "engorgio", name: "Engorgio", does: "more of it", d: "M50 8 C76 8 92 26 92 50 C92 76 74 92 50 92 C26 92 8 74 8 50 C8 26 26 8 48 8" },
  { id: "riddikulus", name: "Riddikulus", does: "dress it up", d: "M12 16 L88 16 L14 84 L90 84" },
  { id: "alohomora", name: "Alohomora", does: "open it", d: "M82 22 C68 2 22 6 22 30 C22 54 80 46 80 72 C80 96 30 98 16 78" },
];

const N = 40;
type P = [number, number];
const even = (pts: P[]) => {
  const long = pts.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const step = long / (N - 1);
  const out: P[] = [pts[0]];
  let [need, last] = [step, pts[0]];
  for (let i = 1; i < pts.length; ) {
    const d = Math.hypot(pts[i][0] - last[0], pts[i][1] - last[1]);
    if (d >= need && d) {
      last = [last[0] + ((pts[i][0] - last[0]) * need) / d, last[1] + ((pts[i][1] - last[1]) * need) / d];
      out.push(last);
      need = step;
    } else {
      need -= d;
      last = pts[i++];
    }
  }
  while (out.length < N) out.push(pts[pts.length - 1]);
  return out.slice(0, N);
};
/** Middle to the middle, and all much the same size. Squashed ones are only half straightened out: a flat O's still an O. */
const settle = (pts: P[]) => {
  const p = even(pts);
  const [xs, ys] = [p.map((q) => q[0]), p.map((q) => q[1])];
  const [w, h] = [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
  const big = Math.max(w, h, 1);
  const [sx, sy] = [w, h].map((v) => big + (Math.max(v, big * 0.3) - big) * 0.7);
  const [mx, my] = [xs.reduce((a, b) => a + b, 0) / N, ys.reduce((a, b) => a + b, 0) / N];
  return p.map(([x, y]): P => [(x - mx) / sx, (y - my) / sy]);
};
export const trace = (d: string, n = 90): P[] => {
  const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
  el.setAttribute("d", d);
  const long = el.getTotalLength();
  return Array.from({ length: n }, (_, i) => {
    const p = el.getPointAtLength((i / (n - 1)) * long);
    return [p.x, p.y];
  });
};
let known: { id: Charm; pts: P[] }[] | null = null;
/** Which one it's nearest, and how near. It doesn't mind which end you start. */
export function read(pts: P[]): { id: Charm; off: number } | null {
  if (pts.length < 6) return null;
  known ??= SHAPES.map((s) => ({ id: s.id, pts: settle(trace(s.d)) }));
  const mine = settle(pts);
  let best: { id: Charm; off: number } | null = null;
  for (const { id, pts: k } of known)
    for (const back of [false, true])
      for (let turn = 0; turn < (id === "engorgio" ? N : 1); turn += 4)
        for (const lean of [-0.3, -0.15, 0, 0.15, 0.3]) {
          const [cs, sn] = [Math.cos(lean), Math.sin(lean)];
          let sum = 0;
          for (let i = 0; i < N; i++) {
            const m = mine[back ? N - 1 - i : i];
            const q = k[(i + turn) % N];
            sum += Math.hypot(m[0] * cs - m[1] * sn - q[0], m[0] * sn + m[1] * cs - q[1]);
          }
          const off = sum / N + Math.abs(lean) * 0.03;
          if (!best || off < best.off) best = { id, off };
        }
  return best;
}

const K = 4;
export const [LONG, FAT] = [206, 26];
/**
 * Hawthorn, ten and three quarter inches, a bit of give in it. The point's at the left. It was a twig once and it hasn't
 * forgotten: there are knuckles where the side shoots were, and somebody's cut an ivy stem round the grip.
 */
export function wand() {
  const el = sheet(LONG * K, FAT * K);
  const c = el.getContext("2d")!;
  const px = c.createImageData(el.width, el.height);
  const knots = [[26, 2.4, 0.7], [49, 3, 1], [74, 3.4, 1.25], [97, 3.2, 1.1]];
  const thick = (x: number) => {
    let r = 1.15 + (Math.min(x, 122) / 122) ** 0.9 * 2.35;
    for (const [at, wide, up] of knots) r += up * Math.exp(-(((x - at) / wide) ** 2));
    if (x > 122) r = 3.6;
    // A collar, a grip that fits a hand, and an end to stop it going up your sleeve.
    if (x > 122 && x < 133) r = 4 + 1.35 * Math.sin(((x - 122) / 11) * Math.PI) ** 0.6 + (Math.abs(x - 127.5) < 1.2 ? 0.7 : 0);
    if (x >= 133 && x < 187) r = 3.7 + 1.75 * Math.sin((((x - 133) / 54) ** 0.85) * Math.PI);
    if (x >= 187 && x < 191) r = 4.6;
    if (x >= 191) r = 6.3 * Math.sqrt(Math.max(0, 1 - ((x - 196.6) / 7) ** 2));
    return Math.max(0, r) + (x < 122 ? (fbm(x / 8, 2) - 0.5) * 0.8 : 0);
  };
  const bend = (x: number) => Math.sin((x / LONG) * 3.4 + 0.2) * 1.5 + Math.sin(x / 21) * 0.5 * (x < 122 ? 1 : 0);
  // How far out the wood is, at a place along it and round it.
  const out = (u: number, q: number) => {
    let h = (fbm(u / 17, q * 3.2 + Math.sin(u / 15) * 0.8) - 0.5) * 0.9;
    if (u < 122) for (const [at, , up] of knots) h -= Math.exp(-(((u - at - 1) / 1.4) ** 2) - ((q - 0.1) / 0.3) ** 2) * up * 1.1;
    if (u > 134 && u < 186) {
      const w = Math.abs(((((u - q * 6.4) / 13) % 1) + 1) % 1 - 0.5) * 13;
      h += 1.5 * Math.exp(-((w / 1.5) ** 2));
      // Leaves off the stem, one side and then the other.
      const v = (((u - q * 6.4 + 6.5) / 13) % 1) * 13 - 6.5;
      const leaf = Math.hypot((q - 0.15) * 4.4, v * 0.9) - 2.2;
      h += 0.8 * sat(-leaf * 0.9);
    }
    return h;
  };
  for (let y = 0, i = 0; y < el.height; y++)
    for (let x = 0; x < el.width; x++, i += 4) {
      const [u, v] = [(x + 0.5) / K, (y + 0.5) / K - FAT / 2 - bend((x + 0.5) / K)];
      const r = thick(u);
      const a = sat((r - Math.abs(v)) * K + 0.5) * sat(u * 2);
      if (!a) continue;
      const q = Math.asin(Math.max(-0.999, Math.min(0.999, v / r)));
      const brass = (u > 122 && u < 133) || (u >= 187 && u < 191);
      const h = brass ? 0 : out(u, q);
      const [du, dq] = brass ? [0, 0] : [(out(u + 0.3, q) - out(u - 0.3, q)) / 0.6, (out(u, q + 0.09) - out(u, q - 0.09)) / (0.18 * Math.max(1.4, r))];
      const slope = (thick(u + 0.3) - thick(u - 0.3)) / 0.6;
      let [nx, ny, nz] = [-slope - du * 0.75, Math.sin(q) - dq * 0.8 * Math.cos(q), Math.cos(q) + dq * 0.8 * Math.sin(q)];
      const l = Math.hypot(nx, ny, nz);
      [nx, ny, nz] = [nx / l, ny / l, nz / l];
      const lit = Math.max(0, nx * -0.3 + ny * -0.72 + nz * 0.62);
      const under = Math.max(0, ny * 0.8 + nz * 0.1) * 0.2;
      const shine = Math.max(0, nx * -0.17 + ny * -0.42 + nz * 0.89) ** (brass ? 34 : 22);
      let rgb: number[];
      if (brass) {
        const e = 0.16 + lit ** 1.3 * 1.05 + under * 1.2;
        rgb = [198 * e + 110 * shine, 146 * e + 104 * shine, 66 * e + 74 * shine].map((n) => n * (Math.abs(((u * 1.4) % 1) - 0.5) < 0.07 && u < 133 ? 0.62 : 1));
      } else {
        const grain = fbm(u / 26, q * 3 + Math.sin(u / 19)) - 0.5;
        // Darker where hands go, and nearly white at the tip.
        const tone = (u > 122 ? 0.6 : 1.12 - (u / 122) * 0.4) * (1 + grain * 0.75) * (1 + Math.min(0, h) * 0.34);
        const e = 0.17 + lit * 0.98;
        rgb = [156 * tone * e + 96 * under + 120 * shine * 0.5, 98 * tone * e + 46 * under + 104 * shine * 0.5, 56 * tone * e + 20 * under + 76 * shine * 0.5];
        // It's warm at the point, even when it isn't doing anything.
        const hot = sat(1 - u / 26) ** 2;
        rgb = [rgb[0] + 90 * hot, rgb[1] + 62 * hot, rgb[2] + 26 * hot];
      }
      px.data[i] = Math.min(255, rgb[0]);
      px.data[i + 1] = Math.min(255, rgb[1]);
      px.data[i + 2] = Math.min(255, rgb[2]);
      px.data[i + 3] = 255 * a;
    }
  c.putImageData(px, 0, 0);
  return el;
}
