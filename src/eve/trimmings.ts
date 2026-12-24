import { fbm, hash, rnd, sat } from "./eve";

/* What's hung on the lights besides the lights. All of it home-made, or at least home-bought. */

type C = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
export const TW = 44;
export const TH = 62;
/** Everything hangs from here: the middle, just over the wire. */
export const HOOK = 8;

const sprite = (draw: (c: C) => void) => {
  const el = document.createElement("canvas");
  [el.width, el.height] = [TW * 4, TH * 4];
  const c = el.getContext("2d")!;
  c.scale(4, 4);
  c.translate(TW / 2, HOOK);
  c.lineCap = c.lineJoin = "round";
  draw(c);
  return el;
};

/** A bit of thread over the wire, and down to whatever it's holding. */
const thread = (c: C, to: number, colour = "#cdb488") => {
  c.lineWidth = 0.55;
  c.strokeStyle = "rgb(0 0 0 / 0.5)";
  c.stroke(new Path2D(`M0.5 -2.2 C2.7 -1.8 2.3 2 0.5 ${to}`));
  c.strokeStyle = colour;
  c.stroke(new Path2D(`M0 -2.5 C2.4 -2.2 2 1.6 0 ${to} M0 -2.5 C-2.4 -2.2 -2 1.6 0 ${to}`));
};

/** Blown glass, thin as anything. It's got the lights in it, and the dark. */
const bauble = (deep: string, mid: string, hot: string, trim: string, kind: number) =>
  sprite((c) => {
    const [y, r] = [18.2, 9.4];
    thread(c, 6);
    const cap = c.createLinearGradient(-2.6, 0, 2.6, 0);
    cap.addColorStop(0, "#5b3c12");
    cap.addColorStop(0.35, "#f6db97");
    cap.addColorStop(0.6, "#b0803a");
    cap.addColorStop(1, "#4a2f0c");
    c.fillStyle = cap;
    c.beginPath();
    c.roundRect(-2.4, 6.2, 4.8, 3.6, 0.7);
    c.fill();
    c.strokeStyle = "rgb(60 34 6 / 0.7)";
    c.lineWidth = 0.35;
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.moveTo(i * 0.9, 6.6);
      c.lineTo(i * 0.9, 9.6);
      c.stroke();
    }
    const ball = new Path2D();
    ball.arc(0, y, r, 0, TAU);
    const g = c.createRadialGradient(-2.6, y - 3.4, 0.6, 0, y, r);
    g.addColorStop(0, hot);
    g.addColorStop(0.42, mid);
    g.addColorStop(0.86, deep);
    g.addColorStop(1, mid);
    c.fillStyle = g;
    c.fill(ball);
    c.save();
    c.clip(ball);
    // Painted on by somebody with a very small brush.
    c.strokeStyle = trim;
    c.fillStyle = trim;
    c.lineWidth = 0.5;
    c.globalAlpha = 0.85;
    const lat = (o: number) => {
      const half = Math.sqrt(Math.max(0, r * r - o * o));
      c.beginPath();
      c.ellipse(0, y + o, half, half * 0.2, 0, 0, Math.PI);
      c.stroke();
    };
    if (kind === 0) {
      lat(-2.7);
      lat(2.9);
      for (let i = -3; i <= 3; i++) {
        const a = i * 0.42;
        const x = Math.sin(a) * r;
        const s = Math.cos(a);
        c.save();
        c.translate(x, y + 0.1 + s * 1.9);
        c.scale(s, 1);
        c.beginPath();
        for (let n = 0; n < 8; n++) c.lineTo(Math.cos((n / 8) * TAU) * (n % 2 ? 0.55 : 1.9), Math.sin((n / 8) * TAU) * (n % 2 ? 0.55 : 1.9));
        c.fill();
        c.restore();
      }
    } else {
      for (let i = -4; i <= 4; i++) {
        c.beginPath();
        c.ellipse(0, y, Math.abs(Math.sin(i * 0.36)) * r, r, 0, i < 0 ? Math.PI / 2 : -Math.PI / 2, i < 0 ? Math.PI * 1.5 : Math.PI / 2);
        c.stroke();
      }
      c.beginPath();
      for (let i = 0; i <= 40; i++) c.lineTo(-r + (i / 40) * r * 2, y + 1.6 * Math.sqrt(sat(1 - ((i / 40) * 2 - 1) ** 2)) + Math.sin(i * 1.26) * 0.9);
      c.stroke();
    }
    c.globalAlpha = 1;
    // Dark round the back, a warm lip of light coming through the bottom.
    const back = c.createRadialGradient(-1.6, y - 2.6, r * 0.5, 0, y, r * 1.04);
    back.addColorStop(0, "transparent");
    back.addColorStop(1, "rgb(10 2 4 / 0.62)");
    c.fillStyle = back;
    c.fill(ball);
    c.strokeStyle = "rgb(255 196 120 / 0.55)";
    c.lineWidth = 0.9;
    c.filter = "blur(1.6px)";
    c.beginPath();
    c.arc(0, y, r - 1.2, 0.5, 2.2);
    c.stroke();
    c.filter = "none";
    // Two of its neighbours.
    for (const [x, yy, s, a] of [[-4.3, -3.9, 1, 0.95], [4.7, -2.9, 0.62, 0.7]]) {
      const l = c.createRadialGradient(x, y + yy, 0, x, y + yy, 2.6 * s);
      l.addColorStop(0, `rgb(255 250 232 / ${a})`);
      l.addColorStop(0.34, `rgb(255 214 150 / ${a * 0.6})`);
      l.addColorStop(1, "transparent");
      c.fillStyle = l;
      c.fillRect(x - 3, y + yy - 3, 6, 6);
    }
    c.restore();
  });

/** Straw, soaked, flattened and tied in the middle. */
const star = () =>
  sprite((c) => {
    thread(c, 7, "#a63a35");
    c.translate(0, 18);
    for (let layer = 0; layer < 2; layer++)
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI + layer * 0.196;
        const long = layer ? 8.2 : 11.2 - (i % 2) * 1.7;
        c.save();
        c.rotate(a);
        const g = c.createLinearGradient(0, -0.9, 0, 0.9);
        const l = 0.8 + 0.2 * Math.cos(a * 2 + 1);
        g.addColorStop(0, `rgb(${250 * l} ${220 * l} ${146 * l})`);
        g.addColorStop(0.5, `rgb(${222 * l} ${176 * l} ${92 * l})`);
        g.addColorStop(1, `rgb(${134 * l} ${92 * l} ${36 * l})`);
        c.shadowColor = "rgb(30 12 0 / 0.6)";
        c.shadowBlur = 2;
        c.shadowOffsetY = 2;
        c.fillStyle = g;
        c.fill(new Path2D(`M${-long} -0.75 L${-long + 1.3} 0 L${-long} 0.75 L0 0.62 L${long} 0.75 L${long - 1.3} 0 L${long} -0.75 L0 -0.62 Z`));
        c.shadowColor = "transparent";
        c.strokeStyle = "rgb(110 70 20 / 0.5)";
        c.lineWidth = 0.18;
        c.stroke(new Path2D(`M${-long + 1} 0.1 L${long - 1} 0.1`));
        c.restore();
      }
    c.strokeStyle = "#a8322f";
    c.lineWidth = 0.6;
    for (let i = 0; i < 8; i++) {
      const [a, b] = [(i / 8) * TAU, ((i + 1) / 8) * TAU];
      c.beginPath();
      c.moveTo(Math.cos(a) * 3.1, Math.sin(a) * 3.1);
      c.lineTo(Math.cos(b) * 3.7, Math.sin(b) * 3.7);
      c.stroke();
    }
  });

/** Stitches, over whatever's been cut out already. */
const knit = (c: C, x0: number, y0: number, x1: number, y1: number, size: number, dark: string, lit: string) => {
  c.lineWidth = size * 0.3;
  for (let y = y0; y < y1; y += size * 0.82)
    for (let x = x0; x < x1; x += size) {
      c.strokeStyle = dark;
      c.stroke(new Path2D(`M${x} ${y} l${size * 0.5} ${size * 0.8} l${size * 0.5} ${-size * 0.8}`));
      c.strokeStyle = lit;
      c.stroke(new Path2D(`M${x + 0.12} ${y - size * 0.34} l${size * 0.38} ${size * 0.62}`));
    }
};
const peg = (c: C, x: number, y: number, a = 0) => {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.fillStyle = "#6b4a26";
  c.fillRect(-0.9, -2.6, 2, 6.4);
  c.fillStyle = "#d2a567";
  c.fillRect(-1.05, -2.8, 0.95, 6.4);
  c.fillStyle = "#f0cd92";
  c.fillRect(-1.05, -2.8, 0.35, 6.4);
  c.fillStyle = "#8d8f94";
  c.fillRect(-1.3, -0.3, 2.5, 0.7);
  c.restore();
};

/** Somebody's mum has been busy. Everybody gets one. */
const jumper = (pegged = true) =>
  sprite((c) => {
    const body = new Path2D("M-4.2 1.4 C-2.4 3 2.4 3 4.2 1.4 C6.4 1.6 8.2 2.6 9.6 4.4 C12 8 14.2 13 15.6 17.6 L11.4 19.4 C10.2 15.8 9 12.8 7.8 10.8 C8 16 8 21 8.2 25 C3 26.2 -3 26.2 -8.2 25 C-8 21 -8 16 -7.8 10.8 C-9 12.8 -10.2 15.8 -11.4 19.4 L-15.6 17.6 C-14.2 13 -12 8 -9.6 4.4 C-8.2 2.6 -6.4 1.6 -4.2 1.4 Z");
    c.save();
    c.shadowColor = "rgb(0 0 0 / 0.55)";
    c.shadowBlur = 5;
    c.shadowOffsetY = 5;
    c.fillStyle = "#7c1f26";
    c.fill(body);
    c.restore();
    c.save();
    c.clip(body);
    const g = c.createLinearGradient(-14, 2, 12, 26);
    g.addColorStop(0, "#b03a3c");
    g.addColorStop(0.5, "#8e262c");
    g.addColorStop(1, "#5a1219");
    c.fillStyle = g;
    c.fillRect(-18, 0, 36, 30);
    knit(c, -17, 1, 17, 27, 1.5, "rgb(60 6 12 / 0.55)", "rgb(255 170 150 / 0.2)");
    // Where the sleeves fold over.
    c.strokeStyle = "rgb(40 2 8 / 0.6)";
    c.lineWidth = 1.4;
    c.filter = "blur(1.4px)";
    c.stroke(new Path2D("M-8.2 9 C-7.6 14 -7.9 20 -8.2 25 M8.2 9 C7.6 14 7.9 20 8.2 25"));
    c.filter = "none";
    // Ribbing.
    c.strokeStyle = "rgb(50 4 10 / 0.6)";
    c.lineWidth = 0.4;
    for (let x = -8; x <= 8; x += 1.1) c.stroke(new Path2D(`M${x} 22.8 v3.4`));
    c.strokeStyle = "rgb(255 180 160 / 0.22)";
    for (let x = -7.6; x <= 8; x += 1.1) c.stroke(new Path2D(`M${x} 22.8 v3.4`));
    c.restore();
    // The letter's knitted too. You can see the stitches in it.
    const m = document.createElement("canvas");
    [m.width, m.height] = [44, 44];
    const mc = m.getContext("2d")!;
    mc.fillStyle = "#e6b455";
    for (const [x, y, w, h] of [[12, 10, 5, 24], [27, 10, 5, 24], [16, 20, 12, 5]]) mc.fillRect(x, y, w, h);
    c.save();
    c.shadowColor = "rgb(40 4 8 / 0.7)";
    c.shadowBlur = 1.5;
    c.shadowOffsetY = 1.5;
    c.drawImage(m, -5.5, 6.4, 11, 11);
    c.restore();
    c.save();
    c.beginPath();
    for (const [x, y, w, h] of [[-2.5, 8.9, 1.25, 6], [1.25, 8.9, 1.25, 6], [-1.5, 11.4, 3, 1.25]]) c.rect(x, y, w, h);
    c.clip();
    knit(c, -3, 8.6, 3, 15.4, 0.9, "rgb(120 74 10 / 0.7)", "rgb(255 240 190 / 0.6)");
    c.restore();
    c.fillStyle = "#3d0a10";
    c.fill(new Path2D("M-4.2 1.4 C-2.4 3 2.4 3 4.2 1.4 C2.4 0.8 -2.4 0.8 -4.2 1.4 Z"));
    c.strokeStyle = "#c04a48";
    c.lineWidth = 0.75;
    c.stroke(new Path2D("M-4.2 1.4 C-2.4 3.4 2.4 3.4 4.2 1.4"));
    if (pegged) peg(c, -6.6, 0.6, -0.12);
    if (pegged) peg(c, 6.8, 0.6, 0.1);
  });

/** One. There's never been a pair. */
const sock = (pegged = true) =>
  sprite((c) => {
    const shape = new Path2D("M-4.4 1.6 L4.4 1.6 C4.2 7 4.2 11 4.6 15.4 C5.6 18.4 9.6 20 12.2 22.6 C14.2 25.2 11.6 28.6 7.6 28 C2 27.4 -3.4 24.4 -4.6 19.6 C-5.4 14 -4.6 7 -4.4 1.6 Z");
    c.save();
    c.shadowColor = "rgb(0 0 0 / 0.55)";
    c.shadowBlur = 5;
    c.shadowOffsetY = 5;
    c.fillStyle = "#c18a2c";
    c.fill(shape);
    c.restore();
    c.save();
    c.clip(shape);
    ["#d09a3a", "#2f5a4b"].forEach((colour, n) => {
      c.fillStyle = colour;
      for (let i = n; i < 9; i += 2) c.fillRect(-9, 4 + i * 2.7, 26, 2.8);
    });
    c.fillStyle = "#a8393a";
    c.fillRect(-9, 0, 26, 4.4);
    c.fill(new Path2D("M8.4 18 C6.2 21 6.4 26 8.6 30 L18 30 L16 18 Z"));
    c.beginPath();
    c.ellipse(-3.8, 22.8, 5, 4.6, 0.5, 0, TAU);
    c.fill();
    knit(c, -8, 4.6, 15, 30, 1.35, "rgb(20 8 0 / 0.42)", "rgb(255 236 190 / 0.24)");
    c.lineWidth = 0.4;
    c.strokeStyle = "rgb(50 4 6 / 0.55)";
    for (let x = -4.4; x < 5; x += 1) c.stroke(new Path2D(`M${x} 1.6 v2.8`));
    const g = c.createLinearGradient(-5, 0, 7, 0);
    g.addColorStop(0, "rgb(20 4 0 / 0.42)");
    g.addColorStop(0.36, "rgb(255 220 170 / 0.14)");
    g.addColorStop(1, "rgb(20 4 0 / 0.38)");
    c.fillStyle = g;
    c.fillRect(-9, 0, 26, 30);
    c.restore();
    if (pegged) peg(c, 0, 0.4, 0.05);
  });

/** Overbaked slightly. The eyes slid. */
const biscuit = () =>
  sprite((c) => {
    thread(c, 7.4, "#a63a35");
    const owl = new Path2D("M-7.6 6.6 C-6 8 -3 8.4 0 8.2 C3 8.4 6 8 7.6 6.6 C8 9 8 10.6 8.2 12.4 C10.4 17 10 24 6.4 27.4 C3 29.8 -3 29.8 -6.4 27.4 C-10 24 -10.4 17 -8.2 12.4 C-8 10.6 -8 9 -7.6 6.6 Z");
    c.save();
    c.shadowColor = "rgb(0 0 0 / 0.55)";
    c.shadowBlur = 5;
    c.shadowOffsetY = 4;
    c.fillStyle = "#6e3c17";
    c.translate(0.4, 0.7);
    c.fill(owl);
    c.restore();
    const g = c.createRadialGradient(-2, 13, 1, 0, 18, 13);
    g.addColorStop(0, "#d89a55");
    g.addColorStop(0.65, "#b97334");
    g.addColorStop(1, "#8a4c1e");
    c.fillStyle = g;
    c.fill(owl);
    c.save();
    c.clip(owl);
    for (let i = 0; i < 90; i++) {
      c.fillStyle = hash(i, 3) > 0.5 ? "rgb(90 44 12 / 0.35)" : "rgb(255 214 150 / 0.24)";
      c.beginPath();
      c.arc((hash(i, 1) - 0.5) * 21, 6 + hash(i, 2) * 24, 0.25 + hash(i, 4) * 0.35, 0, TAU);
      c.fill();
    }
    c.restore();
    // Icing. It stands up a bit, so each line's got a shadow.
    const ice = (d: string, w = 0.85) => {
      const p = new Path2D(d);
      c.save();
      c.translate(0.2, 0.5);
      c.strokeStyle = "rgb(70 28 4 / 0.55)";
      c.lineWidth = w;
      c.stroke(p);
      c.restore();
      c.strokeStyle = "#fbf1df";
      c.lineWidth = w;
      c.stroke(p);
    };
    ice("M-3.4 10.9 a2.7 2.7 0 1 0 0.01 0 M3.5 11.1 a2.7 2.7 0 1 0 0.01 0");
    ice("M-7.4 17.6 C-8.2 21 -7.4 24.4 -5.2 26.4 M7.4 17.6 C8.2 21 7.4 24.4 5.2 26.4", 0.8);
    ice("M-3.4 20 q1.1 1.5 2.2 0 q1.1 1.5 2.2 0 q1.1 1.5 2.2 0 M-2.3 23 q1.1 1.5 2.2 0 q1.1 1.5 2.2 0", 0.7);
    c.fillStyle = "#2a1206";
    for (const [x, y] of [[-2.9, 13.7], [3.1, 14.4]]) {
      c.beginPath();
      c.arc(x, y, 1.15, 0, TAU);
      c.fill();
    }
    c.fillStyle = "#c23a34";
    c.fill(new Path2D("M-1 16 L1.1 16 L0 18.2 Z"));
  });

const needles = (c: C, x0: number, y0: number, x1: number, y1: number, long: number, seed: number) => {
  const r = rnd(seed);
  const a = Math.atan2(y1 - y0, x1 - x0);
  const n = Math.hypot(x1 - x0, y1 - y0) * 4.4;
  c.strokeStyle = "#4d3520";
  c.lineWidth = 0.7;
  c.beginPath();
  c.moveTo(x0, y0);
  c.lineTo(x1, y1);
  c.stroke();
  for (let i = 0; i < n; i++) {
    const u = i / n;
    const side = i % 2 ? 1 : -1;
    const [x, y] = [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u];
    const b = a + side * (0.95 - u * 0.4 + (r() - 0.5) * 0.4);
    const l = long * (1 - u * 0.45) * (0.8 + r() * 0.35);
    c.strokeStyle = ["#1c3527", "#2c5239", "#42704a", "#6c9762"][Math.floor(r() * 3.6)];
    c.lineWidth = 0.5;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + Math.cos(b) * l * 0.5, y + Math.sin(b) * l * 0.5, x + Math.cos(b + side * -0.16) * l, y + Math.sin(b + side * -0.16) * l + l * 0.1);
    c.stroke();
  }
};
const berry = (c: C, x: number, y: number, r: number, tones: [string, string, string]) => {
  c.fillStyle = "rgb(10 4 2 / 0.5)";
  c.beginPath();
  c.arc(x + 0.3, y + 0.7, r, 0, TAU);
  c.fill();
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, 0, x, y, r);
  g.addColorStop(0, tones[0]);
  g.addColorStop(0.35, tones[1]);
  g.addColorStop(1, tones[2]);
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
};
const holly = (c: C, x: number, y: number, a: number, s: number) => {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s, s);
  const leaf = new Path2D("M0 0 C1.6 -1 2.4 -2.4 3 -3.7 C4 -2.6 5.2 -2.4 6.8 -3.8 C7.4 -2.4 8.8 -2 10.4 -2.8 C10.8 -1.4 12 -0.5 14 0 C12 0.6 10.8 1.6 10.4 3 C8.8 2.2 7.4 2.6 6.8 4 C5.2 2.7 4 2.8 3 3.9 C2.4 2.4 1.6 1 0 0 Z");
  c.save();
  c.shadowColor = "rgb(0 0 0 / 0.5)";
  c.shadowBlur = 3;
  c.shadowOffsetY = 3;
  const g = c.createLinearGradient(0, -4, 0, 4);
  g.addColorStop(0, "#5f9560");
  g.addColorStop(0.48, "#2f6440");
  g.addColorStop(0.52, "#1f4a30");
  g.addColorStop(1, "#122f20");
  c.fillStyle = g;
  c.fill(leaf);
  c.restore();
  c.strokeStyle = "rgb(190 220 160 / 0.55)";
  c.lineWidth = 0.35;
  c.stroke(new Path2D("M0.6 0 L13 0 M3.6 0 L5.4 -2 M6.6 0 L8.4 -2 M3.6 0 L5.4 2 M6.6 0 L8.4 2"));
  c.strokeStyle = "rgb(230 250 210 / 0.35)";
  c.lineWidth = 0.6;
  c.stroke(new Path2D("M3.4 -2 C5 -1.4 7 -1.7 8.8 -1.6"));
  c.restore();
};
const RED: [string, string, string] = ["#ffc2a8", "#cf3430", "#6b0c14"];

const sprig = () =>
  sprite((c) => {
    thread(c, 5, "#a63a35");
    needles(c, 0, 5, -8, 21, 6.4, 3);
    needles(c, 0, 5, 7.6, 21, 6.4, 8);
    needles(c, 0, 5, 0.4, 25, 6.8, 5);
    holly(c, -0.6, 6.6, 2.35, 0.86);
    holly(c, 0.6, 6.6, 0.74, 0.86);
    berry(c, -1.9, 8.2, 1.75, RED);
    berry(c, 1.8, 8.6, 1.65, RED);
    berry(c, 0, 10.8, 1.75, RED);
  });

/** You're meant to stand under it. Not everybody would: it's often infested. */
const mistletoe = () =>
  sprite((c) => {
    c.strokeStyle = "#6f7f4c";
    c.lineWidth = 0.9;
    c.stroke(new Path2D("M0 1 V8 M0 8 C-2 11 -5 13 -7 16.5 M0 8 C2 11 5 13 7 16.5 M0 8 V17"));
    const leaf = (x: number, y: number, a: number, s: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.scale(s, s);
      c.shadowColor = "rgb(0 0 0 / 0.45)";
      c.shadowBlur = 2.5;
      c.shadowOffsetY = 2.5;
      const g = c.createLinearGradient(0, -2.4, 0, 2.4);
      g.addColorStop(0, "#c3cf8e");
      g.addColorStop(0.5, "#86995a");
      g.addColorStop(1, "#556a3a");
      c.fillStyle = g;
      c.fill(new Path2D("M0 0 C2 -2.7 8 -3.4 11.4 -1.2 C12.6 0 12 1.4 10.8 1.8 C7 2.9 2.4 2 0 0 Z"));
      c.shadowColor = "transparent";
      c.strokeStyle = "rgb(60 74 30 / 0.5)";
      c.lineWidth = 0.3;
      c.stroke(new Path2D("M0.6 0 C4 -0.8 8 -0.8 11 0"));
      c.restore();
    };
    for (const [x, y, a, s] of [[0, 7, 2.75, 0.8], [0, 7, 0.4, 0.8], [-6.6, 16, 2.4, 0.82], [-6.6, 16, 1.35, 0.86], [6.6, 16, 0.75, 0.82], [6.6, 16, 1.8, 0.86], [0, 16.6, 1.15, 0.9], [0, 16.6, 2, 0.9]]) leaf(x, y, a, s);
    const pearl: [string, string, string] = ["#ffffff", "#f0ecd6", "#a9a27c"];
    for (const [x, y, r] of [[-1.5, 9.4, 1.6], [1.6, 9.8, 1.5], [-6.9, 16.6, 1.6], [-4.9, 17.9, 1.35], [6.9, 16.6, 1.6], [5.1, 18, 1.35], [0.1, 17.6, 1.7]]) berry(c, x, y, r, pearl);
    bow(c, 0, 2.6, 0.55);
  });

/** Silk, tied by someone who's good at it. */
export function bow(c: C, x: number, y: number, s: number) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  const side = (m: number) => {
    c.save();
    c.scale(m, 1);
    c.shadowColor = "rgb(0 0 0 / 0.5)";
    c.shadowBlur = 5;
    c.shadowOffsetY = 5;
    const tail = c.createLinearGradient(0, 2, 8, 20);
    tail.addColorStop(0, "#6e1218");
    tail.addColorStop(0.4, m > 0 ? "#b32c30" : "#c4383a");
    tail.addColorStop(1, "#7a161d");
    c.fillStyle = tail;
    c.fill(new Path2D("M0.4 1.4 C2.8 6 3 12 6.4 19.6 L8.6 17.4 L11.4 18.8 C7.8 12 6.6 6 3.4 0.8 Z"));
    const inside = c.createLinearGradient(1, 0, 12, 0);
    inside.addColorStop(0, "#3c060c");
    inside.addColorStop(1, "#8a1d23");
    c.fillStyle = inside;
    c.fill(new Path2D("M1 -0.4 C5 -7 12.6 -8.6 14 -4.6 C15 -1 8 2.8 1 1.4 Z"));
    c.shadowColor = "transparent";
    const over = c.createLinearGradient(2, -6, 9, 4);
    over.addColorStop(0, "#e2605a");
    over.addColorStop(0.35, "#bd2f34");
    over.addColorStop(1, "#6e1118");
    c.fillStyle = over;
    c.fill(new Path2D("M1 -0.6 C4.4 -5.6 9.6 -7.6 13.2 -5.8 C10.4 -4.6 9.8 -2 11 0.6 C8 2.4 4.2 2.2 1 1.6 Z"));
    c.strokeStyle = "rgb(255 190 170 / 0.4)";
    c.lineWidth = 0.4;
    c.stroke(new Path2D("M3 -2 C5.6 -4.6 8.6 -5.6 11.4 -5.4 M2.6 0.2 C5 -1.2 7.4 -1.8 9.4 -1.6"));
    c.restore();
  };
  side(-1);
  side(1);
  const k = c.createLinearGradient(-2, -2, 2, 3);
  k.addColorStop(0, "#e76a62");
  k.addColorStop(0.5, "#b32b30");
  k.addColorStop(1, "#5e0d13");
  c.fillStyle = k;
  c.beginPath();
  c.roundRect(-2.2, -2, 4.4, 4.6, 1.8);
  c.fill();
  c.restore();
}

const cone = () =>
  sprite((c) => {
    thread(c, 5, "#a63a35");
    needles(c, 0, 6, -6, 12, 4.6, 21);
    needles(c, 0, 6, 6, 12, 4.6, 27);
    for (let row = 0; row < 8; row++) {
      const y = 25.4 - row * 2.35;
      const half = 7 * Math.sin(Math.min(1, (row + 0.7) / 5.6) * Math.PI * 0.6) * (row > 5 ? 0.84 : 1);
      const n = row < 1 ? 2 : row < 2 ? 3 : row > 6 ? 4 : 5;
      for (let i = 0; i < n; i++) {
        const u = ((i + (row % 2 ? 0.5 : 0)) / (n - 0.5)) * 2 - 1;
        if (Math.abs(u) > 1.02) continue;
        const x = Math.sin(u * 1.35) * half;
        const s = 0.72 + 0.28 * Math.cos(u * 1.4);
        c.save();
        c.translate(x, y);
        c.rotate(u * 0.5);
        const g = c.createLinearGradient(0, -2.4, 0, 2);
        g.addColorStop(0, "#3a2112");
        g.addColorStop(0.6, "#7d5230");
        g.addColorStop(1, "#c99a62");
        c.fillStyle = g;
        c.shadowColor = "rgb(20 8 0 / 0.8)";
        c.shadowBlur = 2.4;
        c.shadowOffsetY = 1.6;
        c.beginPath();
        c.moveTo(0, -3);
        c.bezierCurveTo(2.6 * s, -2.4, 2.8 * s, 0.6, 0.4, 1.8);
        c.bezierCurveTo(-2.8 * s, 0.6, -2.6 * s, -2.4, 0, -3);
        c.fill();
        c.restore();
      }
    }
  });

const cane = () =>
  sprite((c) => {
    const line = new Path2D("M3.4 27 V7.4 C3.4 1.4 -6 1.4 -6 7.4 V10");
    c.save();
    c.translate(1.2, -2.4);
    c.rotate(0.06);
    c.shadowColor = "rgb(0 0 0 / 0.55)";
    c.shadowBlur = 4;
    c.shadowOffsetY = 4;
    c.strokeStyle = "#f6ead6";
    c.lineWidth = 4.2;
    c.stroke(line);
    c.shadowColor = "transparent";
    c.strokeStyle = "#b52a2f";
    c.lineCap = "butt";
    for (let i = 0; i < 13; i++) {
      const s = i * 2.9 + 1;
      const q = s < 19 ? { x: 3.4, y: 27 - s, a: 0 } : s < 34 ? ((a) => ({ x: -1.3 + Math.cos(a) * 4.7, y: 7.2 - Math.sin(a) * 4.4, a: -a }))(((s - 19) / 15) * Math.PI) : { x: -6, y: 7.4 + s - 34, a: Math.PI };
      c.save();
      c.translate(q.x, q.y);
      c.rotate(q.a);
      c.lineWidth = i % 2 ? 0.55 : 1.35;
      c.beginPath();
      c.moveTo(-2.1, 1);
      c.quadraticCurveTo(0, 0.5, 2.1, -1.1);
      c.stroke();
      c.restore();
    }
    c.lineCap = "round";
    c.strokeStyle = "rgb(60 10 10 / 0.3)";
    c.lineWidth = 1.2;
    c.stroke(new Path2D("M4.9 27 V7.4 C4.9 -0.4 -7.4 -0.4 -7.4 7.4"));
    c.strokeStyle = "rgb(255 255 255 / 0.75)";
    c.lineWidth = 0.7;
    c.stroke(new Path2D("M2.4 26 V7.6 C2.4 3 -4.8 2.8 -5 7"));
    c.restore();
  });

/** Snow, for sitting on top of a bulb holder. */
export const caps = () =>
  [0, 1, 2, 3].map((n) =>
    sprite((c) => {
      const p = new Path2D();
      const half = 4.7 + hash(n, 5) * 0.9;
      const top = (u: number) => -(1.5 + fbm(n * 7 + u * 1.9, 3) * 3.6) * Math.sqrt(sat(1 - u * u));
      for (let i = 0; i <= 24; i++) p.lineTo(-half + (i / 24) * half * 2, top((i / 24) * 2 - 1));
      for (let i = 24; i >= 0; i--) p.lineTo(-half + (i / 24) * half * 2, 0.4 + fbm(n * 5 + i / 5, 9) * 2.6 * Math.sqrt(sat(1 - ((i / 24) * 2 - 1) ** 2)));
      const g = c.createLinearGradient(-3, -4, 2.4, 2.4);
      g.addColorStop(0, "#fbfaf8");
      g.addColorStop(0.5, "#dfe0ea");
      g.addColorStop(0.82, "#a4a9c4");
      g.addColorStop(1, "#d9b48e");
      c.fillStyle = g;
      c.fill(p);
    }),
  );

/** A spray of fir and a bow, for hiding a nail with. */
export const swag = (flip: number) => {
  const el = document.createElement("canvas");
  [el.width, el.height] = [96 * 3, 84 * 3];
  const c = el.getContext("2d")!;
  c.scale(3, 3);
  c.translate(48, 26);
  c.scale(flip, 1);
  c.lineCap = "round";
  c.shadowColor = "rgb(0 0 0 / 0.5)";
  c.shadowBlur = 8;
  c.shadowOffsetY = 8;
  for (const [x, y, l, s] of [[-31, 5, 9, 41], [-24, 19, 9, 47], [27, -3, 8, 43], [30, 13, 9, 53], [12, 27, 9, 59], [-7, 31, 9, 61]]) needles(c, 0, 0, x, y, l, s);
  c.shadowColor = "transparent";
  holly(c, -2, 2, 2.75, 1.15);
  holly(c, 2, 1, 0.42, 1.15);
  holly(c, 0, 3, 1.75, 1.05);
  for (const [x, y, r] of [[-5, 6, 2.2], [-1.2, 8.6, 2.3], [3.4, 6.6, 2.1]]) berry(c, x, y, r, RED);
  c.scale(flip, 1);
  bow(c, 0, 0, 1.12);
  // It's been out in the weather.
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = "rgb(238 238 246 / 0.92)";
  for (let i = 0; i < 70; i++) {
    const [a, d] = [hash(i, 31) * TAU, 7 + hash(i, 32) * 24];
    const y = Math.sin(a) * d * 0.55 + (hash(i, 33) - 0.7) * 10;
    c.globalAlpha = 0.35 + hash(i, 34) * 0.6;
    c.beginPath();
    c.ellipse(Math.cos(a) * d, y, 0.5 + hash(i, 35) * 1.3, 0.4 + hash(i, 36) * 0.6, 0, 0, TAU);
    c.fill();
  }
  return el;
};

export type Trim = "red" | "green" | "gold" | "star" | "jumper" | "sock" | "biscuit" | "sprig" | "mistletoe" | "cone" | "cane";
export const trims = (): Record<Trim, HTMLCanvasElement> => ({
  red: bauble("#4a0610", "#a51d28", "#f0705c", "#f0cf86", 0),
  green: bauble("#07251b", "#1b5a42", "#69b28c", "#f0dba6", 1),
  gold: bauble("#5a3408", "#bb8230", "#ffe2a0", "#7c1f1c", 0),
  star: star(),
  jumper: jumper(),
  sock: sock(),
  biscuit: biscuit(),
  sprig: sprig(),
  mistletoe: mistletoe(),
  cone: cone(),
  cane: cane(),
});
/** The ones that come out of the parcel, and nobody's pegged those out yet. */
export const presents = () => ({ jumper: jumper(false), sock: sock(false), biscuit: biscuit(), cane: cane() });
