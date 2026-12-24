import { fbm, hash, sat } from "./eve";

type Look = { tone: [number, number, number]; seed: number; k?: number; creases?: { x: number; y: number; a: number }[]; rough?: number; grime?: number; worn?: number };

/** One sort of old paper for everything on this page that's made of it: fibres, flecks, and grubby where it's been held. */
export function paper(w: number, h: number, { tone, seed, k = 2, creases = [], rough = 1, grime = 1, worn = 1 }: Look) {
  const el = document.createElement("canvas");
  [el.width, el.height] = [Math.round(w * k), Math.round(h * k)];
  const g = el.getContext("2d")!;
  const px = g.createImageData(el.width, el.height);
  const d = px.data;
  for (let y = 0, i = 0; y < el.height; y++)
    for (let x = 0; x < el.width; x++, i += 4) {
      const [u, v] = [x / k, y / k];
      const e = Math.min(u, w - u, v, h - v);
      const fibre = ((fbm(u / 4.2, v / 0.9 + seed) - 0.5) * 0.07 + (fbm(u / 1.1 + seed, v / 5) - 0.5) * 0.05 + (hash(x + seed, y) - 0.5) * 0.028) * rough;
      const fleck = hash(x + seed * 31, y + 7) > 0.9978 ? -0.13 : 0;
      const mottle = (fbm(u / 46 + seed, v / 34) - 0.5) * 0.12;
      // Both of these run out before you get far in, and they're half the work.
      const edge = e > 6.5 ? 0 : sat(1 - (e + fbm(u / 6, v / 6 + seed) * 6 - 2) / 4.5) * worn;
      const dirt = e > 32 ? 0 : sat(1 - (e + fbm(u / 21 + 5, v / 17 + seed) * 26) / 32) * 0.17 * grime;
      let fold = 0;
      for (const l of creases) {
        const q0 = (v - l.y) * Math.cos(l.a) - (u - l.x) * Math.sin(l.a);
        if (Math.abs(q0) > 9.6) continue;
        const q = q0 + (fbm(u / 9, v / 9) - 0.5) * 1.1;
        if (Math.abs(q) > 9) continue;
        const rubbed = 0.6 + fbm(u / 14 + 3, v / 14) * 0.9;
        fold += (Math.exp(-((q / 0.5) ** 2)) * 0.15 - Math.exp(-(((q - 1.2) / 0.9) ** 2)) * 0.14 + Math.exp(-(((q + 3) / 3.4) ** 2)) * 0.03 - Math.exp(-(((q - 4) / 4) ** 2)) * 0.05) * rubbed;
      }
      const l = 0.96 + fibre + fleck + mottle - dirt + fold;
      d[i] = tone[0] * sat(l + edge * 0.04);
      d[i + 1] = tone[1] * sat(l - dirt * 0.25 + edge * 0.05);
      d[i + 2] = tone[2] * sat(l - dirt * 0.8 + edge * 0.12);
      d[i + 3] = 255;
    }
  g.putImageData(px, 0, 0);
  return el;
}

/** Prints a layer, then takes some of it off again: ink never lands evenly, and gets handled. */
export function pressed(c: CanvasRenderingContext2D, w: number, h: number, wear: number, seed: number, draw: (g: CanvasRenderingContext2D) => void, alpha = 1) {
  const k = 3;
  const el = document.createElement("canvas");
  [el.width, el.height] = [Math.round(w * k), Math.round(h * k)];
  const g = el.getContext("2d", { willReadFrequently: true })!;
  g.scale(k, k);
  draw(g);
  const px = g.getImageData(0, 0, el.width, el.height);
  for (let i = 3; i < px.data.length; i += 4) {
    if (!px.data[i]) continue;
    const n = i >> 2;
    const [x, y] = [(n % el.width) / k, Math.floor(n / el.width) / k];
    px.data[i] *= sat(1.12 - sat(fbm(x / 1.1 + seed, y / 1.1) * 1.7 - 0.5) * wear - sat(fbm(x / 13, y / 13 + seed) * 2.2 - 0.95) * wear);
  }
  g.putImageData(px, 0, 0);
  c.save();
  c.globalCompositeOperation = "multiply";
  c.globalAlpha = alpha;
  c.drawImage(el, 0, 0, w, h);
  c.restore();
}

/** Yellowed at the edges, and there's a bubble in it. */
export function sellotape(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, a: number, seed: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  const p = new Path2D();
  const teeth = 9;
  for (let i = 0; i <= teeth; i++) p.lineTo(-w / 2 + (i % 2 ? 1.3 : 0), -h / 2 + (i / teeth) * h);
  for (let i = teeth; i >= 0; i--) p.lineTo(w / 2 - (i % 2 ? 1.3 : 0), -h / 2 + (i / teeth) * h);
  p.closePath();
  c.shadowColor = "rgb(0 0 0 / 0.4)";
  c.shadowBlur = 4;
  c.shadowOffsetY = 2;
  c.fillStyle = "rgb(222 192 124 / 0.5)";
  c.fill(p);
  c.shadowColor = "transparent";
  c.clip(p);
  const g = c.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, "rgb(255 246 214 / 0.42)");
  g.addColorStop(0.18, "rgb(255 246 214 / 0.06)");
  g.addColorStop(0.8, "rgb(140 96 30 / 0.05)");
  g.addColorStop(1, "rgb(140 96 30 / 0.3)");
  c.fillStyle = g;
  c.fillRect(-w / 2, -h / 2, w, h);
  c.strokeStyle = "rgb(255 250 230 / 0.28)";
  c.lineWidth = 0.7;
  for (let i = 0; i < 4; i++) {
    const at = -w / 2 + hash(i, seed) * w;
    c.beginPath();
    c.moveTo(at, -h / 2);
    c.quadraticCurveTo(at + 5, 0, at + 1 + hash(i, seed + 2) * 7, h / 2);
    c.stroke();
  }
  c.restore();
}
