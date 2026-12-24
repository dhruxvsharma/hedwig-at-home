import { hash, sat } from "./eve";
import { sheet, type C } from "./light";

/** What it's like to touch. */
export type Feel = { bump?: number; gloss?: number; sharp?: number; warm?: number; grain?: number; soft?: number; shade?: number };

/**
 * Draw the colours of a thing, then draw how far it sticks out, in white on black, and this lights it: from up and to the
 * left, with a bit of warm coming back up from underneath, the way everything else on this page is.
 */
export function relief(w: number, h: number, k: number, colour: (g: C) => void, height: (g: C) => void, { bump = 7, gloss = 0.16, sharp = 18, warm = 0.16, grain = 0.03, soft = 1, shade = 0.44 }: Feel = {}) {
  const [a, b] = [sheet(w * k, h * k), sheet(w * k, h * k)];
  const [ga, gb] = [a, b].map((s) => s.getContext("2d", { willReadFrequently: true })!);
  gb.fillStyle = "#000";
  gb.fillRect(0, 0, b.width, b.height);
  for (const g of [ga, gb]) {
    g.scale(k, k);
    g.lineCap = g.lineJoin = "round";
  }
  colour(ga);
  height(gb);
  const [W, H] = [a.width, a.height];
  const px = ga.getImageData(0, 0, W, H);
  const raw = gb.getImageData(0, 0, W, H).data;
  let z = new Float32Array(W * H);
  for (let i = 0; i < z.length; i++) z[i] = raw[i * 4] / 255;
  // Eight bits isn't many. Smoothed, or you'd see the steps.
  for (let n = 0; n < soft; n++) {
    const q = new Float32Array(W * H);
    for (let y = 1; y < H - 1; y++)
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        q[i] = (z[i] * 4 + (z[i - 1] + z[i + 1] + z[i - W] + z[i + W]) * 2 + z[i - W - 1] + z[i - W + 1] + z[i + W - 1] + z[i + W + 1]) / 16;
      }
    z = q;
  }
  const [lx, ly, lz] = [-0.5, -0.66, 0.56];
  const [hx, hy, hz] = [-0.283, -0.374, 0.883];
  const up = bump * k;
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (!px.data[i * 4 + 3]) continue;
      const [dx, dy] = [(z[i - 1] - z[i + 1]) * up, (z[i - W] - z[i + W]) * up];
      const n = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const lit = Math.max(0, (dx * lx + dy * ly + lz) * n);
      const back = Math.max(0, (dx * 0.3 + dy * 0.9 + 0.12) * n) * warm;
      const shine = Math.max(0, (dx * hx + dy * hy + hz) * n) ** sharp * gloss;
      const l = shade + lit * (1.5 - shade) * 0.93 + (hash(x, y) - 0.5) * grain * 2;
      const o = i * 4;
      px.data[o] = 255 * sat((px.data[o] / 255) * (l + back * 1.25) + shine);
      px.data[o + 1] = 255 * sat((px.data[o + 1] / 255) * (l + back * 0.72) + shine * 0.94);
      px.data[o + 2] = 255 * sat((px.data[o + 2] / 255) * (l + back * 0.4) + shine * 0.82);
    }
  ga.putImageData(px, 0, 0);
  return a;
}
/** A shape that swells up in the middle and comes down at the edges. `soft` is how far in the edge goes. */
export const pillow = (g: C, p: Path2D, soft: number, top = 235) => {
  const k = g.getTransform().a;
  g.save();
  g.clip(p);
  g.fillStyle = `rgb(${top} ${top} ${top})`;
  g.fill(p);
  g.strokeStyle = "#000";
  for (const [wide, blur, a] of [[1.5, 0.75, 0.6], [0.8, 0.36, 0.7], [0.3, 0.14, 0.7]]) {
    g.globalAlpha = a;
    g.filter = `blur(${(soft * blur * k).toFixed(2)}px)`;
    g.lineWidth = soft * wide;
    g.stroke(p);
  }
  g.restore();
};
