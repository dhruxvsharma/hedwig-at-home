import { hash } from "./eve";
import { dim, glow, TAU, type Act, type Stage } from "./light";
import { hush, ping } from "./store";

/* Periculum: red sparks, for emergencies. Somebody's cousin sells the bigger boxes. */

type Star = { x: number; y: number; vx: number; vy: number; px: number; py: number; age: number; life: number; rgb: string; s: number; drag: number; fall: number; crackle: boolean; still: number };
type Rocket = { at: number; x: number; y: number; to: [number, number]; kind: "gold" | "red" | "ring" | "owl"; gone: boolean };

/** Dots along the outline of something, for spelling it out in the sky. */
const dots = (d: string, n: number) => {
  const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
  el.setAttribute("d", d);
  const long = el.getTotalLength();
  return Array.from({ length: n }, (_, i) => {
    const p = el.getPointAtLength((i / n) * long);
    return [p.x, p.y];
  });
};
const OWL = ["M-26 -28 C-22 -44 -30 -52 -30 -58 C-22 -52 -12 -50 0 -50 C12 -50 22 -52 30 -58 C30 -52 22 -44 26 -28 C38 0 34 44 0 50 C-34 44 -38 0 -26 -28", "M-13 -34 a10 10 0 1 0 0.1 0", "M13 -34 a10 10 0 1 0 0.1 0", "M-5 -12 L5 -12 L0 -3 Z", "M-26 -6 C-14 8 -14 26 -20 38", "M26 -6 C14 8 14 26 20 38"];

export const periculum = ({ c, page, book, ink }: Stage): Act => {
  const from = ink[Math.floor(ink.length / 2)];
  const [mx, my] = [book.x + book.w / 2, book.y];
  const wide = Math.min(1, book.w / 560);
  const all: Rocket[] = (
    [
      [0.15, -170, 40, "red"],
      [0.75, 150, 0, "gold"],
      [1.35, -60, -50, "ring"],
      [1.75, 215, 70, "red"],
      [2.15, -225, -10, "gold"],
      [3.05, 10, 40, "owl"],
    ] as const
  ).map(([at, x, y, kind]) => ({ at, x: from.x, y: from.y, to: [mx + x * wide, my + y - 55], kind, gone: false }));
  const stars: Star[] = [];
  const smoke: { x: number; y: number; r: number; age: number; rgb: string }[] = [];
  let lit = { x: mx, y: my, a: 0, rgb: "255 180 90" };
  const star = (x: number, y: number, vx: number, vy: number, rgb: string, life: number, more: Partial<Star> = {}) => stars.push({ x, y, px: x, py: y, vx, vy, age: 0, life, rgb, s: 1.5, drag: 1.7, fall: 62, crackle: false, still: 0, ...more });
  const burst = (r: Rocket) => {
    const [x, y] = r.to;
    ping(r.kind === "owl" ? 70 : 90 + Math.random() * 40, 0.11, 0.5, "triangle");
    hush(500, 0.13, 0.5);
    if (r.kind !== "red") hush(5200, 0.05, 0.7, 0.35);
    lit = { x, y, a: 1, rgb: r.kind === "red" ? "255 84 60" : r.kind === "ring" ? "120 230 170" : "255 194 104" };
    for (let i = 0; i < 6; i++) smoke.push({ x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 60, r: 34 + Math.random() * 40, age: 0, rgb: lit.rgb });
    if (r.kind === "owl") {
      // It takes a moment to work out what it is. Then it hangs there, looking pleased.
      OWL.forEach((d, part) => dots(d, [62, 17, 17, 9, 12, 12][part]).forEach(([dx, dy]) => star(x, y, dx * 5.1 * wide, dy * 5.1 * wide, part === 0 ? "255 206 120" : part < 3 ? "255 250 226" : part === 3 ? "255 110 70" : "255 176 84", 2.7 + Math.random() * 0.5, { drag: 3.1, fall: 8, still: 1.5, s: 1.9 })));
      return;
    }
    const n = r.kind === "gold" ? 88 : r.kind === "red" ? 74 : 60;
    for (let i = 0; i < n; i++) {
      // Even over a ball, so it's round from wherever you're sitting.
      const z = r.kind === "ring" ? 0 : 1 - (2 * (i + 0.5)) / n;
      const q = r.kind === "ring" ? (i / n) * TAU : i * 2.39996;
      const flat = Math.sqrt(1 - z * z);
      const v = (r.kind === "gold" ? 250 : r.kind === "ring" ? 285 : 225) * wide * (0.92 + Math.random() * 0.14);
      const [vx, vy] = r.kind === "ring" ? [Math.cos(q) * v, Math.sin(q) * v * 0.4 + Math.cos(q) * v * 0.22] : [Math.cos(q) * flat * v, Math.sin(q) * flat * v];
      if (r.kind === "gold") star(x, y, vx, vy, "255 200 104", 1.7 + Math.random() * 0.9, { fall: 92, drag: 1.5, crackle: i % 2 === 0 });
      else if (r.kind === "red") star(x, y, vx, vy, i % 5 ? "255 72 50" : "255 226 190", 1.1 + Math.random() * 0.5, { drag: 2.1 });
      else star(x, y, vx, vy, "124 236 176", 1.3 + Math.random() * 0.4, { drag: 1.9 });
    }
    if (r.kind === "ring") for (let i = 0; i < 34; i++) star(x, y, Math.cos(i * 2.4) * (40 + hash(i, 2) * 60), Math.sin(i * 2.4) * (40 + hash(i, 3) * 60), "255 246 220", 1 + Math.random() * 0.4, { crackle: true });
  };
  return (t, dt) => {
    lit.a = Math.max(0, lit.a - dt * 1.5);
    dim(c, mx, my + 40, 0.62 * Math.min(1, t * 3) * Math.min(1, Math.max(0, (6.2 - t) * 1.2)), "8 6 12", 60, 0.3);
    // Smoke, lit by whatever's going off in it.
    for (const s of smoke) {
      s.age += dt;
      const a = Math.max(0, 1 - s.age / 2.6);
      const r = s.r * (1 + s.age * 0.5);
      const g = c.createRadialGradient(s.x + s.age * 9, s.y - s.age * 6, 0, s.x + s.age * 9, s.y - s.age * 6, r);
      g.addColorStop(0, `rgb(${s.rgb} / ${0.055 * a + 0.05 * a * lit.a})`);
      g.addColorStop(1, `rgb(${s.rgb} / 0)`);
      c.fillStyle = g;
      c.fillRect(s.x - r * 2, s.y - r * 2, r * 4, r * 4);
    }
    c.globalCompositeOperation = "lighter";
    if (lit.a > 0) {
      glow(c, lit.x, lit.y, 420, lit.rgb, 0.4 * lit.a ** 2);
      glow(c, lit.x, lit.y, 60, "255 255 246", lit.a ** 6, 0.4);
      // It comes down on the page as well.
      glow(c, page.x + page.w * 0.4, page.y + 50, 330, lit.rgb, 0.2 * lit.a);
    }
    for (const r of all) {
      const u = (t - r.at) / 0.62;
      if (u < 0 || r.gone) continue;
      if (u >= 1) {
        r.gone = true;
        burst(r);
        continue;
      }
      if (u < dt * 2) hush(1800, 0.07, 0.6);
      const e = 1 - (1 - u) ** 1.8;
      const at = (q: number) => [r.x + (r.to[0] - r.x) * q + Math.sin(q * 15 + r.at * 9) * 5 * (1 - q), r.y + (r.to[1] - r.y) * q];
      const [x, y] = at(e);
      for (let i = 0; i < 2; i++) star(x, y, (Math.random() - 0.5) * 34, 60 + Math.random() * 50, "255 170 80", 0.25 + Math.random() * 0.4, { s: 0.9 });
      c.lineCap = "round";
      for (let i = 0; i < 9; i++) {
        const [p, q] = [at(Math.max(0, e - i * 0.014)), at(Math.max(0, e - (i + 1) * 0.014))];
        c.strokeStyle = `rgb(255 ${220 - i * 12} ${160 - i * 14} / ${1 - i / 9})`;
        c.lineWidth = 2.4 * (1 - i / 11);
        c.beginPath();
        c.moveTo(p[0], p[1]);
        c.lineTo(q[0], q[1]);
        c.stroke();
      }
      glow(c, x, y, 26, "255 190 100", 0.8, 0.2);
    }
    c.lineCap = "round";
    for (const s of stars) {
      s.age += dt;
      if (s.age > s.life) continue;
      const k = Math.exp(-s.drag * dt);
      [s.vx, s.vy] = [s.vx * k, s.vy * k + s.fall * (s.age > s.still ? 1 : 0) * dt * (s.still ? 5 : 1)];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      // The tail catches up with it, and then there isn't one.
      s.px += (s.x - s.px) * Math.min(1, dt * 9);
      s.py += (s.y - s.py) * Math.min(1, dt * 9);
      const u = s.age / s.life;
      const fade = u < 0.55 ? 1 : (1 - (u - 0.55) / 0.45) ** 1.3;
      const flick = s.crackle && u > 0.5 ? (Math.random() > 0.55 ? 1.5 : 0.1) : 0.86 + Math.random() * 0.2;
      const a = Math.min(1, fade * flick);
      c.strokeStyle = `rgb(${s.rgb} / ${a * 0.55})`;
      c.lineWidth = s.s;
      c.beginPath();
      c.moveTo(s.px, s.py);
      c.lineTo(s.x, s.y);
      c.stroke();
      c.fillStyle = `rgb(${u < 0.25 ? "255 252 240" : s.rgb} / ${a})`;
      c.beginPath();
      c.arc(s.x, s.y, s.s * (0.62 + fade * 0.4), 0, TAU);
      c.fill();
      if (s.s > 1.2) glow(c, s.x, s.y, 8, s.rgb, 0.34 * a);
    }
    for (let i = stars.length - 1; i >= 0; i--) if (stars[i].age > stars[i].life) stars.splice(i, 1);
    return t < 6.6;
  };
};
