import { sat } from "./eve";

export type C = CanvasRenderingContext2D;
export type Spot = { x: number; y: number };
export type Box = { x: number; y: number; w: number; h: number };
export type Stage = { c: C; w: number; h: number; page: Box; book: Box; ink: Spot[]; burn: HTMLCanvasElement; leaf: HTMLCanvasElement; letters: { ch: string; x: number; y: number }[] };
export type Act = (t: number, dt: number) => boolean;

export const TAU = Math.PI * 2;
export const ease = (t: number) => t * t * (3 - 2 * t);
export const out = (t: number) => 1 - (1 - sat(t)) ** 3;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const glow = (c: C, x: number, y: number, r: number, rgb: string, a: number, core = 0) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgb(${rgb} / ${a})`);
  if (core) g.addColorStop(core, `rgb(${rgb} / ${a * 0.4})`);
  g.addColorStop(0.5, `rgb(${rgb} / ${a * 0.13})`);
  g.addColorStop(1, `rgb(${rgb} / 0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
};
/** The room goes down a bit, so there's something for it to be a light in. */
export const dim = (c: C, x: number, y: number, a: number, tint: string, near = 46, floor = 0) => {
  const g = c.createRadialGradient(x, y, near, x, y, 640);
  g.addColorStop(0, `rgb(${tint} / ${a * floor})`);
  g.addColorStop(0.16, `rgb(${tint} / ${a * Math.max(0.42, floor)})`);
  g.addColorStop(0.42, `rgb(${tint} / ${a})`);
  g.addColorStop(0.6, `rgb(${tint} / ${a * 0.8})`);
  g.addColorStop(1, `rgb(${tint} / 0)`);
  c.fillStyle = g;
  c.fillRect(x - 640, y - 640, 1280, 1280);
};
/** A line that goes smoothly through a list of places. */
export const through = (pts: number[][], f: number) => {
  const q = Math.max(0, Math.min(pts.length - 1, f));
  const i = Math.min(pts.length - 2, Math.floor(q));
  const s = q - i;
  const [a, b, d, e] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
  return b.map((_, n) => 0.5 * (2 * b[n] + (d[n] - a[n]) * s + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * s * s + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * s ** 3));
};
export const sheet = (w: number, h: number) => {
  const el = document.createElement("canvas");
  [el.width, el.height] = [Math.max(1, Math.round(w)), Math.max(1, Math.round(h))];
  return el;
};
