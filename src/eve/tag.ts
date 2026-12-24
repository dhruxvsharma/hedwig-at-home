import { cord, type Yarn } from "./cord";
import { fbm, hash, rnd, sat } from "./eve";

/* The evidence tag: buff card, a typed form, somebody's fountain pen, and a rubber stamp that was running out. */

type C = CanvasRenderingContext2D;
export const CARD = { w: 150, h: 214 };
const HOLE = { x: 75, y: 21 };

/** Card with the corners off, the way luggage labels are, and one of them bent. */
const cut = () => new Path2D("M37 2.5 Q40 0.6 43 0.6 L107 0.6 Q110 0.6 113 2.5 L145.4 25 Q149.4 28 149.4 32 L149.2 206 Q149.2 213 143 213.2 L7 213.4 Q0.8 213.4 0.8 207 L0.6 32 Q0.6 28 4.6 25 Z");

function stock(c: C, w: number, h: number, seed: number) {
  const k = 2;
  const el = document.createElement("canvas");
  [el.width, el.height] = [w * k, h * k];
  const g = el.getContext("2d")!;
  const px = g.createImageData(el.width, el.height);
  const r = rnd(seed);
  // Two creases: one where it was folded into a pocket, one where it was sat on.
  const lines = [{ x: 0, y: h * (0.58 + r() * 0.06), a: 0.035 }, { x: w * 0.8, y: h * 0.86, a: -0.82 }];
  for (let y = 0, i = 0; y < el.height; y++)
    for (let x = 0; x < el.width; x++, i += 4) {
      const [u, v] = [x / k, y / k];
      const e = Math.min(u, w - u, v, h - v, Math.max(0, (v * 1.5 + u - 42) / 1.8), Math.max(0, (v * 1.5 + (w - u) - 42) / 1.8));
      const fibre = (fbm(u / 0.9, v / 4.5 + seed) - 0.5) * 0.085 + (fbm(u / 6 + seed, v / 1.1) - 0.5) * 0.05;
      const fleck = hash(x + seed * 31, y) > 0.9972 ? -0.17 : 0;
      const mottle = (fbm(u / 34 + seed, v / 30) - 0.5) * 0.13;
      const worn = sat(1 - (e + fbm(u / 7, v / 7 + seed) * 7 - 2.4) / 5);
      const grubby = sat(1 - (e + fbm(u / 19 + 5, v / 19) * 22) / 30) * 0.16;
      let crease = 0;
      for (const l of lines) {
        const d = (v - l.y) * Math.cos(l.a) - (u - l.x) * Math.sin(l.a) + (fbm(u / 9, v / 9) - 0.5) * 1.2;
        if (l.a < -0.5 && u < w * 0.62) continue;
        crease += Math.exp(-((d / 0.55) ** 2)) * 0.16 - Math.exp(-(((d - 1.3) / 0.9) ** 2)) * 0.13;
      }
      // A cup was put down on it. Of course it was.
      const ring = Math.abs(Math.hypot(u - w * 0.88, v - h * 0.8) - 27);
      const tea = seed % 2 ? sat(1.15 - ring / 1.5) * (0.35 + fbm(u / 12, v / 12) * 0.8) * 0.15 + (Math.hypot(u - w * 0.88, v - h * 0.8) < 27 ? 0.022 : 0) : 0;
      const l = 0.95 + fibre + fleck + mottle - grubby + crease + worn * 0.07 - (v / h) * 0.05;
      px.data[i] = 226 * sat(l - tea * 0.5);
      px.data[i + 1] = 192 * sat(l - tea + worn * 0.05);
      px.data[i + 2] = 138 * sat(l - tea * 1.7 + worn * 0.16);
      px.data[i + 3] = 255;
    }
  g.putImageData(px, 0, 0);
  const card = cut();
  c.save();
  c.clip(card);
  c.drawImage(el, 0, 0, w, h);
  c.restore();
  // It's got some thickness to it.
  c.strokeStyle = "rgb(255 238 196 / 0.65)";
  c.lineWidth = 0.9;
  c.save();
  c.clip(card);
  c.translate(0.5, 0.7);
  c.stroke(card);
  c.translate(-1, -1.5);
  c.strokeStyle = "rgb(86 48 14 / 0.5)";
  c.stroke(card);
  c.restore();
  // The washer round the hole: red fibre, pressed on.
  const ringed = new Path2D();
  ringed.arc(HOLE.x, HOLE.y, 9.6, 0, 7);
  c.save();
  c.shadowColor = "rgb(60 26 4 / 0.6)";
  c.shadowBlur = 3;
  c.shadowOffsetY = 1.6;
  const red = c.createRadialGradient(HOLE.x - 3, HOLE.y - 4, 1, HOLE.x, HOLE.y, 10);
  red.addColorStop(0, "#c9654a");
  red.addColorStop(0.7, "#a5432f");
  red.addColorStop(1, "#7c2c1f");
  c.fillStyle = red;
  c.fill(ringed);
  c.restore();
  c.save();
  c.clip(ringed);
  for (let i = 0; i < 130; i++) {
    c.fillStyle = hash(i, 7 + seed) > 0.5 ? "rgb(60 12 4 / 0.3)" : "rgb(255 190 160 / 0.22)";
    c.fillRect(HOLE.x - 10 + hash(i, 1 + seed) * 20, HOLE.y - 10 + hash(i, 2 + seed) * 20, 0.8, 0.5);
  }
  c.restore();
  c.save();
  c.globalCompositeOperation = "destination-out";
  c.beginPath();
  c.arc(HOLE.x, HOLE.y, 4.3, 0, 7);
  c.fill();
  c.restore();
  c.strokeStyle = "rgb(50 14 6 / 0.75)";
  c.lineWidth = 0.9;
  c.beginPath();
  c.arc(HOLE.x, HOLE.y, 4.7, 0, 7);
  c.stroke();
}

/** Prints a layer, and wears bits of it off again. */
function printed(c: C, w: number, h: number, wear: number, seed: number, draw: (g: C) => void, alpha = 1) {
  const el = document.createElement("canvas");
  const k = 3;
  [el.width, el.height] = [w * k, h * k];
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

const PEN = "#262052";
const hand = (g: C, words: string, x: number, y: number, size: number, a = 0, weight = 600) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.font = `${weight} ${size}px "Caveat"`;
  g.fillText(words, 0, 0);
  g.restore();
};

/** An M for the Ministry, which it had to share. */
const crest = (g: C, x: number, y: number) => {
  g.save();
  g.translate(x, y);
  g.lineWidth = 0.7;
  g.beginPath();
  g.arc(0, 0, 8.4, 0, 7);
  g.stroke();
  g.beginPath();
  g.arc(0, 0, 7, 0, 7);
  g.lineWidth = 0.35;
  g.stroke();
  g.textAlign = "center";
  g.font = '11px "Bona"';
  g.fillText("M", 0, 3.9);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    g.beginPath();
    g.moveTo(Math.cos(a) * 7.2, Math.sin(a) * 7.2);
    g.lineTo(Math.cos(a) * 8.2, Math.sin(a) * 8.2);
    g.stroke();
  }
  g.restore();
};

export function paintFront(c: C, w: number, h: number) {
  stock(c, w, h, 3);
  printed(c, w, h, 0.5, 4, (g) => {
    g.fillStyle = g.strokeStyle = "#33200f";
    crest(g, 24, 50);
    g.textAlign = "left";
    g.font = '12.4px "Fell SC"';
    g.fillText("Misuse of Muggle", 37, 47);
    g.fillText("Artefacts Office", 37, 58.6);
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(12, 65);
    g.lineTo(w - 12, 65);
    g.stroke();
    g.lineWidth = 0.35;
    g.beginPath();
    g.moveTo(12, 67);
    g.lineTo(w - 12, 67);
    g.stroke();
    g.font = 'italic 10.6px "Fell"';
    ["Item", "Seized from", "Enchantment", "Does it bite", "Action taken"].forEach((label, i) => {
      const y = 82 + i * 19.5;
      g.fillText(label, 13, y);
      g.lineWidth = 0.4;
      g.setLineDash([0.8, 1.7]);
      g.beginPath();
      g.moveTo(13, y + 4.5);
      g.lineTo(w - 12, y + 4.5);
      g.stroke();
      g.setLineDash([]);
    });
    g.font = '9px "Bona"';
    g.letterSpacing = "0.6px";
    g.fillText("No. 4,712", 13, h - 12);
  });
  printed(c, w, h, 0.24, 9, (g) => {
    g.fillStyle = PEN;
    [["fairy lights", 40], ["a sofa", 68], ["none. (tested)", 72], ["only the plug", 68], ["we don’t ask", 70]].forEach(([words, x], i) => hand(g, words as string, x as number, 81.4 + i * 19.5 + (hash(i, 6) - 0.5), 15.4, -0.02 + (hash(i, 9) - 0.5) * 0.03));
  });
  printed(
    c,
    w,
    h,
    1.15,
    21,
    (g) => {
      g.translate(w - 47, h - 24);
      g.rotate(-0.15);
      g.strokeStyle = g.fillStyle = "#9c1f1c";
      g.lineWidth = 1.7;
      g.beginPath();
      g.roundRect(-35, -12.5, 70, 23, 2.4);
      g.stroke();
      g.lineWidth = 0.6;
      g.beginPath();
      g.roundRect(-32.4, -10, 64.8, 18, 1.2);
      g.stroke();
      g.textAlign = "center";
      g.font = '15px "Fell SC"';
      g.letterSpacing = "0.9px";
      g.fillText("Evidence", 0.6, 4.6);
    },
    0.86,
  );
}

/** He wasn't supposed to write on this side. There's a drawing. */
export function paintBack(c: C, w: number, h: number) {
  stock(c, w, h, 8);
  printed(c, w, h, 0.5, 14, (g) => {
    g.fillStyle = g.strokeStyle = "#33200f";
    g.textAlign = "center";
    g.font = '10.6px "Fell SC"';
    g.letterSpacing = "0.5px";
    g.fillText("Office use only", w / 2, 45);
    g.lineWidth = 0.4;
    g.beginPath();
    g.moveTo(14, 50);
    g.lineTo(w - 14, 50);
    g.stroke();
  });
  printed(c, w, h, 0.22, 17, (g) => {
    g.fillStyle = g.strokeStyle = PEN;
    g.lineCap = g.lineJoin = "round";
    // Fig. 1. He's quite good, actually.
    g.save();
    g.translate(75, 92);
    g.rotate(-0.03);
    g.lineWidth = 1.05;
    g.stroke(new Path2D("M-4 -19 C-4.4 -14 -4 -12 -4.4 -9.4 C-12 -7 -13.6 -1 -13.4 6 L-13.2 11 C-13 14 -11.6 14.8 -9 14.6 L9.4 14.8 C12 14.8 13.2 13.4 13.2 11 L13.4 5 C13.4 -2 11.6 -7.4 4.2 -9.4 C3.8 -12 4.2 -15 3.8 -19.4"));
    g.lineWidth = 0.7;
    g.stroke(new Path2D("M-4.2 -16.6 L3.8 -17 M-4.2 -14.2 L3.9 -14.5 M-4.3 -11.8 L4 -12 M-13.2 8 C-6 8.8 6 8.6 13.2 7.8"));
    g.stroke(new Path2D("M-7.6 14.8 L-7.8 25 C-7.6 27 -4.6 27 -4.4 25 L-4.6 14.8 M4.6 14.8 L4.4 25 C4.6 27 7.6 27 7.8 25 L7.6 14.8 M-0.3 -0.4 a2.5 2.5 0 1 0 0.01 0 M-1.9 3.4 L1.7 0.9"));
    g.lineWidth = 0.45;
    for (let i = 0; i < 9; i++) g.stroke(new Path2D(`M${12.4 - i * 0.2} ${-3 + i * 1.3} l${-3.8 - (i % 3)} ${2.4}`));
    // The cord, wandering off.
    g.lineWidth = 0.9;
    g.stroke(new Path2D("M-2 -19.4 C-2 -26 -12 -25 -20 -25.6 C-32 -26.4 -40 -22 -50 -26 M1.8 -19.6 C1.6 -30 -12 -28.4 -20 -29 C-32 -29.8 -41 -25.6 -50 -29.4"));
    // Arrows, with opinions.
    g.lineWidth = 0.7;
    g.stroke(new Path2D("M27 -8 C22 -8 18 -4 15.6 -0.4 M15.6 -0.4 L16.4 -4 M15.6 -0.4 L19 -2 M-27 22 C-22 24 -16 23 -10.4 21.6 M-10.4 21.6 L-13.6 19.6 M-10.4 21.6 L-13 24.4"));
    g.restore();
    hand(g, "the fuse", 102, 80, 12.6, -0.05);
    hand(g, "lives here?", 100, 90, 12.6, -0.05);
    hand(g, "prongs", 15, 111, 12.6, -0.08);
    hand(g, "(only 2!!)", 12, 121, 12.6, -0.08);
    hand(g, "My best one. Please give", 14, 144, 14, -0.022);
    hand(g, "it back. I was so close.", 13.5, 156.5, 14, -0.022);
    hand(g, "P.S. still nothing on the duck", 14, 175, 12.6, -0.022, 500);
    g.lineWidth = 0.6;
    g.stroke(new Path2D("M39 146.6 q6 1.6 13 -0.6"));
    hand(g, "A. Weaselby", 69, 200, 17, -0.075, 700);
    g.lineWidth = 0.8;
    g.stroke(new Path2D("M67 205 C85 201.6 107 199.6 128 199 C117 201.4 103 203.4 95 206"));
  });
}

const TWINE: readonly [Yarn, Yarn] = [
  ["#5e4320", "#b68f55", "#ecd09a"],
  ["#4c3516", "#a07b45", "#dcbc83"],
];
/** Tied round the flex, above the plug so it can't come off, and down both sides of it to the hole. */
export function paintTwine(c: C, w: number) {
  const mid = w / 2;
  const end = { x: mid, y: 100 };
  const run = (s: number, bow: number) =>
    Array.from({ length: 31 }, (_, i) => {
      const u = i / 30;
      return { x: mid + s * (2.6 + Math.sin(u ** 0.72 * Math.PI) * bow) * (1 - u ** 3 * 0.55), y: 13 + u * (end.y - 13) };
    });
  c.save();
  c.shadowColor = "rgb(0 0 0 / 0.6)";
  c.shadowBlur = 4;
  c.shadowOffsetY = 4;
  c.shadowOffsetX = 2;
  cord(c, run(-1, 15), 0.92, 4.6, TWINE);
  c.shadowColor = "transparent";
  cord(c, run(1, 14.4), 0.92, 4.6, TWINE, 1);
  c.restore();
  // Through the hole, and it's pulled the edge down a bit.
  c.fillStyle = "rgb(20 8 2 / 0.7)";
  c.beginPath();
  c.ellipse(mid, end.y + 1.4, 3, 1.6, 0, 0, 7);
  c.fill();
  // Three times round, one over the other, and the two ends left long.
  for (let i = 0; i < 4; i++) {
    const y = 6.6 + i * 2.15;
    cord(c, [{ x: mid - 3.4, y: y + 0.9 }, { x: mid - 1.6, y: y + 1.5 }, { x: mid + 1.2, y: y + 1 }, { x: mid + 3.4, y: y - 0.4 }], 0.95, 4.2, TWINE, i);
  }
  cord(c, [{ x: mid + 2.4, y: 7 }, { x: mid + 0.4, y: 9.6 }, { x: mid - 1.8, y: 13.6 }], 0.95, 4.2, TWINE);
  const tail = (d: number, long: number) => Array.from({ length: 14 }, (_, i) => ({ x: mid + d * (2.6 + i * 0.95 - (i / 13) ** 2 * 3), y: 8 + (i / 13) ** 1.5 * long + Math.sin(i * 0.5) * -1.6 }));
  cord(c, tail(1, 19), 0.86, 4.4, TWINE);
  cord(c, tail(-1, 13), 0.86, 4.4, TWINE, 1);
  c.strokeStyle = "#dcbc83";
  c.lineWidth = 0.35;
  for (const [t, d] of [[tail(1, 19)[13], 1], [tail(-1, 13)[13], -1]] as const)
    for (let i = 0; i < 6; i++) {
      c.beginPath();
      c.moveTo(t.x, t.y);
      c.lineTo(t.x + d * (hash(i, 2) * 2.6), t.y + 2 + hash(i, 5) * 2.4);
      c.stroke();
    }
}
