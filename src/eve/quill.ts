import { fbm, hash, rnd, sat } from "./eve";

type C = CanvasRenderingContext2D;

/** A primary off a snowy owl, cut for writing. It's worked out a barb at a time, because that's what a feather is. */
export function paintQuill(c: C, w: number, h: number) {
  const k = c.canvas.width / w;
  const [W, H] = [c.canvas.width, c.canvas.height];
  const [x0, x1] = [12, w - 20];
  const long = x1 - x0;
  // The shaft: straight where you hold it, and then it bends away from you.
  const f = (x: number) => {
    const u = (x - x0) / long;
    return h * 0.8 - u * h * 0.16 - Math.sin(sat(u) * Math.PI * 0.94) * h * 0.24 - (u > 0.6 ? (u - 0.6) ** 2 * h * 0.34 : 0);
  };
  const df = (x: number) => (f(x + 0.5) - f(x - 0.5)) / 1;
  const from = x0 + long * 0.255;
  const vane = x1 - from;
  const [NARROW, BROAD] = [h * 0.088, h * 0.205];
  const wide = (t: number, side: number) => {
    if (t <= 0 || t >= 1.02) return 0;
    const open = sat(t / 0.2) ** 0.62;
    const shut = sat((1.02 - t) / 0.62) ** 0.56;
    return (side < 0 ? NARROW * (0.72 + 0.4 * t) : BROAD) * open * shut;
  };
  // Where it's come unzipped: you can put these back with your fingers, and nobody has.
  const splits = [
    [0.17, 1, 2.2],
    [0.335, 1, 3.6],
    [0.52, -1, 2],
    [0.6, 1, 2.4],
    [0.79, 1, 3],
    [0.86, -1, 1.6],
  ];
  const px = c.createImageData(W, H);
  const d = px.data;
  for (let y = 0, i = 0; y < H; y++)
    for (let x = 0; x < W; x++, i += 4) {
      const [u, v] = [x / k, y / k];
      let s = u;
      for (let n = 0; n < 3; n++) {
        const m = df(s);
        s = s + ((u - s) + (v - f(s)) * m) / (1 + m * m);
      }
      const m = df(s);
      const sgn = v - f(s) > 0 ? 1 : -1;
      const off = Math.hypot(u - s, v - f(s));
      if (off > BROAD * 1.6 || s < from - 30) continue;
      // Every barb leaves the shaft leaning forward, and curls forward a bit more.
      const lean = 1.32 + ((s - from) / vane) * 1.15 - (sgn < 0 ? 0 : 0.16);
      const curl = (off * off) / (sgn < 0 ? 46 : 92);
      const b = s - off * lean - curl;
      const t = (b - from) / vane;
      const full = wide(t, sgn);
      if (full <= 0) continue;
      const each = fbm(b * 1.35 + (sgn > 0 ? 400 : 0), off * 0.035);
      const tuft = fbm(b * 0.23 + (sgn > 0 ? 90 : 0), 3);
      const reach = full * (0.9 + each * 0.13 + (tuft - 0.5) * 0.12);
      const q = off / reach;
      if (q > 1.12) continue;
      let gap = 0;
      let lip = 0;
      for (const [at, on, open] of splits) {
        if (on !== sgn) continue;
        const e = Math.abs(b - (from + at * vane) + (each - 0.5) * 0.7) - open * sat((q - 0.2) / 0.8) ** 1.25;
        gap = Math.max(gap, sat(0.55 - e * 1.6));
        lip = Math.max(lip, sat(1 - e / 2.2) * sat((q - 0.2) * 2));
      }
      const loose = sat((q - 0.84) / 0.2);
      const cover = sat((1.02 - q) * reach * 0.8) * (1 - gap) * (1 - loose * sat((0.56 - each) * 7));
      if (cover < 0.01) continue;
      // Fine lines along the barbs, finer ones across them, and it's a curved thing, so one side's in its own shade.
      const strand = (each - 0.5) * 0.34 + Math.sin(b * 4.1 + (tuft - 0.5) * 9) * 0.035;
      const hook = (hash(Math.floor(b * 3), Math.floor(off * 2.4)) - 0.5) * 0.035;
      const cup = sgn < 0 ? 0.03 + q * 0.06 : 0.02 - Math.sin(q * Math.PI * 0.9) * 0.1 - q * 0.05;
      const root = -Math.exp(-(((off - 1.2) / 1.7) ** 2)) * 0.2;
      const l = 0.93 + strand + hook + cup + root - lip * 0.12 - (1 - sat(t * 4)) * 0.05;
      // Bars. They were darker on the bird.
      const wave = Math.sin(t * 27 + (fbm(b / 13, off / 9 + sgn) - 0.5) * 3.4 + q * 0.7 + (sgn < 0 ? 0.9 : 0));
      const bar = sat(wave * 1.9 - 0.85) * sat((q - 0.05) * 3) * sat(1.35 - q * 0.75) * sat((t - 0.13) * 8) * sat((0.97 - t) * 7) * (0.5 + tuft * 0.6);
      const mix = (white: number, brown: number) => white + (brown - white) * bar * 0.78;
      d[i] = mix(246, 128) * sat(l);
      d[i + 1] = mix(239, 98) * sat(l * 0.995);
      d[i + 2] = mix(224, 70) * sat(l * 0.97);
      // Thin enough at the edge to see the table through.
      d[i + 3] = 255 * cover * (0.985 - sat((q - 0.55) * 1.3) * 0.2);
    }
  const el = document.createElement("canvas");
  [el.width, el.height] = [W, H];
  el.getContext("2d")!.putImageData(px, 0, 0);
  c.lineCap = "round";
  const r = rnd(5);
  // Down, where it stops being a feather and starts being a pen. It goes on under the vane.
  const fluff = (n: number, spread: number, a0: number) => {
    for (let i = 0; i < n; i++) {
      const s = from - 7 + r() * spread;
      const side = r() > 0.42 ? 1 : -1;
      const a = Math.atan(df(s)) + side * (0.5 + r() * 1.25);
      const len = (7 + r() * 12) * (side < 0 ? 0.7 : 1);
      const bend = (r() - 0.5) * 1.8 - side * 0.7;
      const [px0, py0] = [s, f(s)];
      const [mx, my] = [px0 + Math.cos(a) * len * 0.55, py0 + Math.sin(a) * len * 0.55];
      const [ex, ey] = [mx + Math.cos(a + bend) * len * 0.6, my + Math.sin(a + bend) * len * 0.6];
      const tone = 212 + r() * 40;
      c.strokeStyle = `rgb(${tone} ${tone * 0.97} ${tone * 0.9} / ${a0 * (0.4 + r() * 0.6)})`;
      c.lineWidth = 0.32 + r() * 0.3;
      c.beginPath();
      c.moveTo(px0, py0);
      c.quadraticCurveTo(mx, my, ex, ey);
      c.stroke();
    }
  };
  fluff(260, 34, 0.42);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(el, 0, 0);
  c.restore();
  fluff(90, 22, 0.5);
  // The shaft. Horn at the bottom, and you can nearly see through it, and ivory after that.
  const steps = 260;
  for (const layer of [0, 1, 2, 3])
    for (let i = 0; i < steps; i++) {
      const u = i / steps;
      const [a, b] = [x0 + 13 + u * (long - 15), x0 + 13 + ((i + 1.4) / steps) * (long - 15)];
      const bare = sat((0.3 - u) / 0.1);
      const thick = (3.9 * (1 - u) ** 0.85 + 0.45) * (1 + bare * 0.12);
      const m = df(a);
      const n = Math.hypot(1, m);
      const [nx, ny] = [m / n, -1 / n];
      const inked = sat((0.13 - u) / 0.08);
      const [colour, size, up] = [
        [`rgb(${92 - inked * 50} ${66 - inked * 40} ${38 - inked * 8})`, 1, -0.02],
        [`rgb(${228 - bare * 26 - inked * 130} ${206 - bare * 48 - inked * 118} ${164 - bare * 66 - inked * 40})`, 0.76, 0.05],
        [`rgb(${248 - inked * 130} ${236 - bare * 26 - inked * 130} ${206 - bare * 50 - inked * 70} / 0.9)`, 0.34, 0.17],
        [`rgb(255 252 240 / ${0.75 - inked * 0.3})`, 0.12, 0.24],
      ][layer] as [string, number, number];
      c.strokeStyle = colour;
      c.lineWidth = thick * size;
      c.beginPath();
      c.moveTo(a + nx * thick * up, f(a) + ny * thick * up);
      c.lineTo(b + nx * thick * up, f(b) + ny * thick * up);
      c.stroke();
    }
  // The cut: a scoop out of the underside, two shoulders, and a slit. It's still wet.
  c.save();
  c.translate(x0 + 15, f(x0 + 15));
  c.rotate(Math.atan(df(x0 + 15)));
  const nib = new Path2D("M8 -2.2 L0 -2 C-5 -1.6 -9 -0.4 -15.4 1.5 L-15.2 2.2 C-10.6 2.3 -7.6 1.8 -4.6 0.6 C-1.6 1.4 2 2.2 8 2.3 Z");
  const horn = c.createLinearGradient(8, 0, -15, 2);
  horn.addColorStop(0, "#8d6f45");
  horn.addColorStop(0.45, "#4b3a3a");
  horn.addColorStop(1, "#141020");
  c.fillStyle = horn;
  c.fill(nib);
  c.fillStyle = "rgb(20 14 34 / 0.85)";
  c.fill(new Path2D("M7 1.9 C2 1.6 -1.6 0.9 -4.4 0.2 C-7.4 1 -10 1.6 -12.4 1.9 C-9 0.4 -5 -0.7 -1 -0.8 C2 -0.5 5 0.6 7 1.9 Z"));
  c.strokeStyle = "rgb(0 0 0 / 0.8)";
  c.lineWidth = 0.35;
  c.stroke(new Path2D("M-14.6 1.7 L-6.6 0"));
  c.strokeStyle = "rgb(190 200 255 / 0.7)";
  c.lineWidth = 0.55;
  c.stroke(new Path2D("M-12.4 0.7 C-9 -0.4 -6 -1.1 -2 -1.4"));
  c.restore();
}
