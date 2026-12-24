import { fbm, hash, sat } from "./eve";

/* Ink, going into paper and coming back out. It doesn't fade: it spreads along the fibres, goes thin, and the page has it. */

const K = 2;
const IN = 1150;
const OUT = 2100;

export function soak(el: HTMLCanvasElement, words: HTMLElement, way: "in" | "out") {
  const spans = [...words.querySelectorAll<HTMLElement>(way === "in" ? ".is-ink" : ".is-ink, .is-dry")];
  const [w, h] = [el.offsetWidth, el.offsetHeight];
  [el.width, el.height] = [w * K, h * K];
  const c = el.getContext("2d")!;
  if (!spans.length || !w) return () => {};
  const look = getComputedStyle(spans[0]);
  const flat = document.createElement("canvas");
  [flat.width, flat.height] = [el.width, el.height];
  const f = flat.getContext("2d", { willReadFrequently: true })!;
  f.scale(K, K);
  f.font = `${look.fontWeight} ${look.fontSize} ${look.fontFamily}`;
  f.fillStyle = "#000";
  const m = f.measureText("x");
  const line = parseFloat(look.lineHeight) || 34;
  const [up, down] = [m.fontBoundingBoxAscent, m.fontBoundingBoxDescent];
  const home = el.offsetParent;
  const drops = spans.map((s, i) => {
    let [x, y] = [s.offsetLeft, s.offsetTop];
    for (let p = s.offsetParent as HTMLElement | null; p && p !== home; p = p.offsetParent as HTMLElement | null) [x, y] = [x + p.offsetLeft, y + p.offsetTop];
    const inline = getComputedStyle(s).display === "inline";
    f.fillText(s.textContent ?? "", x, y + (inline ? up : (line - up - down) / 2 + up));
    return { x, y, w: s.offsetWidth, h: s.offsetHeight, at: way === "in" ? parseFloat(s.style.getPropertyValue("--at")) || 0 : i * 15 + hash(i, 4) * 130 };
  });
  const pad = 14;
  const x0 = Math.max(0, Math.floor((Math.min(...drops.map((d) => d.x)) - pad) * K));
  const y0 = Math.max(0, Math.floor((Math.min(...drops.map((d) => d.y)) - pad) * K));
  const x1 = Math.min(el.width, Math.ceil((Math.max(...drops.map((d) => d.x + d.w)) + pad) * K));
  const y1 = Math.min(el.height, Math.ceil((Math.max(...drops.map((d) => d.y + d.h)) + pad) * K));
  const [bw, bh] = [x1 - x0, y1 - y0];
  if (bw < 2 || bh < 2) return () => {};
  const layer = (blur: number) => {
    const g = document.createElement("canvas");
    [g.width, g.height] = [bw, bh];
    const q = g.getContext("2d", { willReadFrequently: true })!;
    if (blur) q.filter = `blur(${blur * K}px)`;
    q.drawImage(flat, -x0, -y0);
    return q.getImageData(0, 0, bw, bh).data;
  };
  const [core, near, wide] = [layer(0), layer(1.5), layer(4.6)];
  // Only the bits of page that ever get wet.
  type Cell = { o: number; a: number; b: number; d: number; n: number; at: number };
  const cells: Cell[] = [];
  for (let y = 0; y < bh; y++)
    for (let x = 0; x < bw; x++) {
      const o = (y * bw + x) * 4;
      if (wide[o + 3] < 5) continue;
      const [u, v] = [(x + x0) / K, (y + y0) / K];
      let best = 0;
      let gap = 1e9;
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        const q = Math.max(d.x - u, u - d.x - d.w, 0) + Math.max(d.y - v, v - d.y - d.h, 0) * 2;
        if (q < gap) [gap, best] = [q, i];
      }
      const d = drops[best];
      const across = way === "in" ? sat((u - d.x) / Math.max(4, d.w)) * 210 : 0;
      // Fibres run every way, but mostly along.
      const n = fbm(u / 2.6, v / 0.85) * 0.5 + fbm(u / 0.9 + 7, v / 2.4) * 0.3 + fbm(u / 8, v / 8 + 5) * 0.28;
      cells.push({ o, a: core[o + 3] / 255, b: near[o + 3] / 255, d: wide[o + 3] / 255, n: n / 1.08, at: d.at + across });
    }
  const shade = look.color.match(/[\d.]+/g)?.map(Number) ?? [36, 29, 73];
  const px = c.createImageData(bw, bh);
  const last = Math.max(...drops.map((d) => d.at)) + (way === "in" ? IN + 260 : OUT);
  let raf = 0;
  const t0 = performance.now();
  const frame = (now: number) => {
    const t = now - t0;
    for (const q of cells) {
      const p = (t - q.at) / (way === "in" ? IN : OUT);
      let ink = 0;
      let halo = 0;
      let age = 0;
      if (way === "in") {
        if (p > 0) {
          // It comes up through the paper: a stain first, and then a letter in the stain.
          ink = q.a * sat((p * 1.9 - (1 - q.n) * 0.8) * 2.6);
          halo = Math.sin(Math.PI * sat(p * 0.98) ** 0.6) * (q.b * 0.62 + q.d * sat(q.n * 2.6 - 1) * 0.75);
          age = sat(p * 1.1);
        }
      } else {
        const e = sat(p);
        ink = q.a * sat((1.18 - e * 2.3 + (q.n - 0.5) * 1.7) * 1.5);
        const run = sat(e * 3.4) * (1 - e) ** 0.9;
        halo = run * (q.b * 0.8 + q.d * sat(q.n * 3 - 1.15) * 1.5);
        age = 1 - sat(e * 2.4);
      }
      const all = sat(ink + halo * (1 - ink));
      const mix = ink / Math.max(0.001, ink + halo);
      // Thin ink isn't black. It's violet, and then it's hardly anything.
      const thin = way === "in" ? [84, 62, 158] : [92 + (1 - age) * 26, 72 + (1 - age) * 26, 150 - (1 - age) * 24];
      px.data[q.o] = thin[0] + (shade[0] - thin[0]) * mix * (0.35 + age * 0.65);
      px.data[q.o + 1] = thin[1] + (shade[1] - thin[1]) * mix * (0.35 + age * 0.65);
      px.data[q.o + 2] = thin[2] + (shade[2] - thin[2]) * mix * (0.35 + age * 0.65);
      px.data[q.o + 3] = all * 255;
    }
    c.putImageData(px, x0, y0);
    if (t < last) raf = requestAnimationFrame(frame);
    else if (way === "out") c.clearRect(0, 0, el.width, el.height);
  };
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    c.clearRect(0, 0, el.width, el.height);
  };
}
