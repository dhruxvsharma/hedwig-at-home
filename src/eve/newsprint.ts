import { fbm, hash, rnd, sat } from "./eve";
import { sheet, TAU, type C } from "./light";

/* Yesterday's paper. It's been folded, read on a bus, stood on, and had a cup of tea on it. */

const PAD = 34;

export function paintNews(c: C, W: number, H: number) {
  const k = c.canvas.width / W;
  const [w, h] = [W - PAD * 2, H - PAD * 2];
  c.translate(PAD, PAD);
  /** Guillotined at the sides, and pinked along the top and bottom where it came off the roll. */
  const cut = (dx: number, dy: number, a: number, seed: number) => {
    const p = new Path2D();
    const at = (x: number, y: number) => p.lineTo(dx + x * Math.cos(a) - y * Math.sin(a), dy + x * Math.sin(a) + y * Math.cos(a));
    const soft = (n: number, s: number) => (fbm(n / 60, s + seed) - 0.5) * 3 + (hash(Math.floor(n), s + seed) - 0.5) * 0.5;
    const pink = (x: number, s: number) => Math.abs(((x / 3.4) % 1) - 0.5) * 3 + soft(x, s);
    for (let x = 0; x <= w; x += 0.85) at(x, pink(x, 1));
    // A nick out of the side, where somebody turned over in a hurry.
    for (let y = 0; y <= h; y += 2) at(w + soft(y, 2) - Math.max(0, 7 - Math.abs(y - h * 0.31) * 1.3) * (0.7 + hash(y, seed) * 0.4), y);
    for (let x = w; x >= 0; x -= 0.85) at(x, h - pink(x, 3));
    for (let y = h; y >= 0; y -= 2) at(soft(y, 4), y);
    p.closePath();
    return p;
  };
  // The pages behind it. It's a whole newspaper, not a sheet of it.
  for (const [dx, dy, a, tone] of [[5, 7, 0.009, "#a88f60"], [-2.5, 4.5, -0.0055, "#b89d6b"], [2, 2.2, 0.002, "#c4aa77"]] as const) {
    c.save();
    c.shadowColor = `rgb(0 0 0 / ${dx === 5 ? 0.62 : 0.4})`;
    c.shadowBlur = (dx === 5 ? 34 : 4) * k;
    c.shadowOffsetY = (dx === 5 ? 18 : 1.6) * k;
    c.fillStyle = tone;
    c.fill(cut(dx, dy, a, dx + 9));
    c.restore();
  }
  const front = cut(0, 0, 0, 3);
  c.save();
  c.shadowColor = "rgb(0 0 0 / 0.45)";
  c.shadowBlur = 4 * k;
  c.shadowOffsetY = 1.5 * k;
  c.fillStyle = "#dccba2";
  c.fill(front);
  c.restore();
  c.save();
  c.clip(front);
  // The big, slow things are worked out small. Every flat bit between two creases faces its own way.
  const S = 2.5;
  const [sw, sh] = [Math.ceil(w / S), Math.ceil(h / S)];
  const slow = sheet(sw, sh);
  const sc = slow.getContext("2d")!;
  const px = sc.createImageData(sw, sh);
  const r = rnd(41);
  const bits = Array.from({ length: 58 }, () => ({ x: r() * w, y: r() * h, a: r() * TAU, s: r() }));
  const [fx, fy] = [w * 0.5, h * 0.505];
  const bend = (u: number, v: number, t: number) => {
    let [d1, d2] = [1e9, 1e9];
    let [b1, b2] = [bits[0], bits[0]];
    const [qx, qy] = [u + (fbm(u / 40, v / 40) - 0.5) * 60, v + (fbm(u / 40 + 9, v / 40) - 0.5) * 60];
    for (const b of bits) {
      const d = (qx - b.x) ** 2 + (qy - b.y) ** 2;
      if (d < d1) [d2, b2, d1, b1] = [d1, b1, d, b];
      else if (d < d2) [d2, b2] = [d, b];
    }
    const [e1, e2] = [Math.sqrt(d1), Math.sqrt(d2)];
    const tilt = Math.cos(b1.a + 2.2) * (0.35 + b1.s) * sat(e1 / 60);
    const ridge = Math.exp(-(((e2 - e1) / 3.4) ** 2)) * (0.3 + sat(fbm(u / 50 + 3, v / 50) * 3 - 1)) * Math.sign(Math.cos(Math.atan2(b2.y - b1.y, b2.x - b1.x) - 0.7));
    return (tilt * 0.045 + ridge * 0.055) * t;
  };
  const [tx, ty, tr] = [w * 0.86, h * 0.885, 47];
  for (let y = 0, i = 0; y < sh; y++)
    for (let x = 0; x < sw; x++, i += 4) {
      const [u, v] = [x * S, y * S];
      const e = Math.min(u, w - u, v, h - v);
      const cloud = fbm(u / 130 + 2, v / 110) - 0.5;
      // It goes brown from the outside in. That's the acid.
      const old = sat(1 - (e + (fbm(u / 40, v / 40 + 7) - 0.5) * 60) / 74) ** 1.7;
      const crisp = sat(1 - (e + (fbm(u / 9, v / 9) - 0.5) * 7) / 9) * 0.5;
      const each = (u < fx ? 1 : -1) * Math.exp(-Math.abs(u - fx) / 70) * 0.045 + (v < fy ? 1 : -1.2) * Math.exp(-Math.abs(v - fy) / 60) * 0.06;
      const l = 0.965 + cloud * 0.07 + bend(u, v, 1) + each - old * 0.15 - crisp * 0.12;
      // Tea. It dries from the outside, so that's where all the colour goes.
      const q = Math.hypot(u - tx, v - ty) + (fbm(u / 18, v / 18 + 3) - 0.5) * 5;
      const gap = sat((fbm(Math.atan2(v - ty, u - tx) * 1.3 + 9, 2) - 0.28) * 4);
      const tea = (Math.exp(-(((q - tr) / 1.9) ** 2)) * 0.3 + Math.exp(-(((q - tr + 5) / 5) ** 2)) * 0.07) * gap + (q < tr ? 0.022 : 0);
      px.data[i] = 226 * sat(l - tea * 0.55);
      px.data[i + 1] = 209 * sat(l - old * 0.06 - crisp * 0.05 - tea * 0.95);
      px.data[i + 2] = 168 * sat(l - old * 0.2 - crisp * 0.12 - tea * 1.5);
      px.data[i + 3] = 255;
    }
  sc.putImageData(px, 0, 0);
  c.imageSmoothingQuality = "high";
  c.drawImage(slow, 0, 0, sw * S, sh * S);
  // The fast things are one small square, over and over: fibres, and bits of the last newspaper.
  const N = 420;
  const fine = sheet(N, N);
  const fg = fine.getContext("2d")!;
  const fp = fg.createImageData(N, N);
  for (let y = 0, i = 0; y < N; y++)
    for (let x = 0; x < N; x++, i += 4) {
      const n = (fbm(x / 9, y / 1.7) - 0.5) * 0.5 + (fbm(x / 1.8, y / 7 + 40) - 0.5) * 0.34 + (hash(x, y) - 0.5) * 0.3;
      const speck = hash(x + 900, y) > 0.9988 ? 0.5 : 0;
      const dark = n < 0 || speck;
      const a = speck || Math.min(0.2, Math.abs(n) * 0.4);
      fp.data[i] = dark ? 66 : 255;
      fp.data[i + 1] = dark ? 42 : 246;
      fp.data[i + 2] = dark ? 20 : 220;
      fp.data[i + 3] = a * 255;
    }
  fg.putImageData(fp, 0, 0);
  for (let i = 0; i < 46; i++) {
    // The odd long hair in the pulp.
    fg.strokeStyle = i % 3 ? "rgb(92 60 26 / 0.3)" : "rgb(255 248 224 / 0.45)";
    fg.lineWidth = 0.6 + r() * 0.7;
    const [x, y, a, l] = [r() * N, r() * N, r() * TAU, 6 + r() * 22];
    fg.beginPath();
    fg.moveTo(x, y);
    fg.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.9) * l * 1.5, y + Math.sin(a + 0.9) * l * 1.5);
    fg.stroke();
  }
  c.save();
  c.setTransform(1, 0, 0, 1, PAD * k, PAD * k);
  c.fillStyle = c.createPattern(fine, "repeat")!;
  c.fillRect(0, 0, w * k, h * k);
  c.restore();
  // Page two, backwards, coming through where the ink was heavy.
  c.save();
  c.translate(w, 0);
  c.scale(-1, 1);
  c.fillStyle = "rgb(66 44 26 / 0.075)";
  c.font = '50px "Fell SC"';
  c.fillText("Kettle", w * 0.56, h * 0.36);
  c.fillText("Denies All", w * 0.56, h * 0.36 + 46);
  c.font = '15px "Fell"';
  const words = "the kettle said on Tuesday that it had been nowhere near the owl at the time and would be saying nothing further without a biscuit";
  for (let i = 0; i < 24; i++) c.fillText(words.slice((i * 17) % 60, ((i * 17) % 60) + 42), 26 + (i % 2) * (w * 0.5), h * 0.52 + Math.floor(i / 2) * 19);
  c.fillRect(30, 130, w * 0.42, h * 0.3);
  c.restore();
  // Folded in four, for posting. The ink's come off along the folds, and so has some of the paper.
  for (const down of [true, false]) {
    const [long, at] = down ? [h, fx] : [w, fy];
    for (let s = 0; s < long; s += 2) {
      const n = fbm(s / 24, down ? 3 : 8);
      const j = at + (fbm(s / 70, down ? 5 : 1) - 0.5) * 3;
      const put = (o: number, t: number, colour: string) => {
        c.fillStyle = colour;
        if (down) c.fillRect(j + o, s, t, 2.2);
        else c.fillRect(s, j + o, 2.2, t);
      };
      put(-0.4, 1, `rgb(70 44 18 / ${0.18 + n * 0.3})`);
      put(0.6, 1.3, `rgb(255 249 230 / ${0.2 + n * 0.5})`);
      if (n > 0.6) put(-1.4 - hash(s, 1) * 1.5, 3 + hash(s, 2) * 3, `rgb(244 232 202 / ${(n - 0.6) * 2.2})`);
    }
  }
  // And where the two folds cross, it's gone through.
  c.fillStyle = "rgb(58 40 20 / 0.72)";
  c.beginPath();
  for (let i = 0; i < 11; i++) c.lineTo(fx + 0.5 + Math.cos((i / 11) * TAU) * (1.6 + hash(i, 4) * 1.9), fy + 0.4 + Math.sin((i / 11) * TAU) * (1.1 + hash(i, 8) * 1.5));
  c.fill();
  c.restore();
}

let blotch = "";
/** What the ink didn't reach. Laid over the type as a mask, so every letter's a bit different. */
export const inkMask = () => {
  if (blotch) return blotch;
  const N = 512;
  const el = sheet(N, N);
  const g = el.getContext("2d")!;
  const px = g.createImageData(N, N);
  for (let y = 0, i = 0; y < N; y++)
    for (let x = 0; x < N; x++, i += 4) {
      const bare = sat(fbm(x / 2.1, y / 2.1) * 3.1 - 1.98) * 0.75 + sat(fbm(x / 64, y / 64 + 5) * 2.4 - 1.15) * 0.34;
      px.data[i + 3] = 255 * sat(0.97 - bare);
    }
  g.putImageData(px, 0, 0);
  return (blotch = `url(${el.toDataURL()})`);
};
