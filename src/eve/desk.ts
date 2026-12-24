import { fbm, hash, sat } from "./eve";

type C = CanvasRenderingContext2D;

/** A table in the dark, as much of it as the lamp gets to. */
export function paintDesk(c: C, w: number, h: number) {
  const el = document.createElement("canvas");
  [el.width, el.height] = [w, h];
  const g = el.getContext("2d")!;
  const px = g.createImageData(w, h);
  const plank = h / 3.4;
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i += 4) {
      const n = Math.floor((y + 26) / plank);
      const v = (y + 26) / plank - n;
      const far = hash(n, 4) * 900;
      // The grain runs along it, and goes round the knots.
      const kx = (hash(n, 9) * 0.6 + 0.2) * w;
      const ky = (n + 0.5) * plank - 26;
      const knot = Math.exp(-(((x - kx) / 52) ** 2) - ((y - ky) / 17) ** 2);
      const wave = y + fbm((x + far) / 170, y / 40 + n * 3) * 34 + knot * 30;
      const ring = Math.sin(wave * 0.62 + fbm((x + far) / 60, wave / 9) * 3) * 0.5 + 0.5;
      const pore = fbm((x + far) / 26, y * 0.95) * 0.6 + hash(Math.floor(x / 7) + n * 50, y) * 0.16;
      const gap = Math.exp(-((((v < 0.5 ? v : 1 - v) * plank) / 1.1) ** 2));
      const lip = Math.exp(-(((v * plank - 2.6) / 1.1) ** 2)) * 0.07;
      const l = 0.23 + ring * 0.13 + (pore - 0.4) * 0.26 + (hash(n, 2) - 0.5) * 0.06 - knot * 0.1 - gap * 0.3 + lip;
      const d = Math.hypot((x - w * 0.47) / (w * 0.5), (y - h * 0.45) / (h * 0.52));
      const lamp = Math.max(0, 1 - d) ** 0.9;
      const a = sat(lamp * 1.75) ** 1.5;
      const lit = 0.32 + lamp * 1.1;
      px.data[i] = 255 * sat(l * 1.02 * lit);
      px.data[i + 1] = 255 * sat(l * 0.6 * lit);
      px.data[i + 2] = 255 * sat(l * 0.36 * lit);
      px.data[i + 3] = 255 * a;
    }
  g.putImageData(px, 0, 0);
  c.imageSmoothingQuality = "high";
  c.drawImage(el, 0, 0, w, h);
}

/** Silk, burgundy, and longer than the book it's for. */
export function paintRibbon(c: C, w: number, h: number) {
  const mid = (u: number) => w * 0.42 + Math.sin(u * 4.4 + 0.3) * w * 0.17;
  const n = Math.round(h * 1.6);
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const x = mid(u);
    const half = 5.4 - Math.abs(Math.cos(u * 4.4 + 0.3)) * 1;
    const g = c.createLinearGradient(x - half, 0, x + half, 0);
    const l = 0.72 + Math.sin(u * 9 + 1) * 0.3;
    const t = (r: number, gr: number, b: number) => `rgb(${r * l} ${gr * l} ${b * l})`;
    g.addColorStop(0, t(96, 16, 24));
    g.addColorStop(0.35, t(192, 52, 58));
    g.addColorStop(0.6, t(150, 30, 38));
    g.addColorStop(1, t(78, 10, 18));
    c.fillStyle = g;
    // Cut in a V, so it doesn't fray.
    const y = u * h;
    const notch = Math.max(0, (y - (h - 7)) / 7) * half;
    if (!notch) c.fillRect(x - half, y, half * 2, h / n + 0.6);
    else {
      c.fillRect(x - half, y, half - notch, h / n + 0.6);
      c.fillRect(x + notch, y, half - notch, h / n + 0.6);
    }
  }
}
