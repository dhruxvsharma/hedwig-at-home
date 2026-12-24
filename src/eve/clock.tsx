import { useEffect, useRef } from "react";
import { fbm, hash, sat, useCanvas } from "./eve";
import { TAU, type C } from "./light";
import { pressed } from "./paper";
import { calm, loop, ping } from "./store";

/* The clock in the kitchen. Nobody in this house has ever used it to tell the time. */

export const PLACES = ["Home", "Making tea", "Travelling", "Lost", "On a call", "Mortal peril"];
export type Hand = { name: string; tint: string; place: number; long: number; off?: number };
const STEP = TAU / PLACES.length;
const RIM = 27;

const INK = "#3a2115";
const RED = "#8c2a22";
/** What goes on at each of them, engraved, about the size of a thumbnail. Drawn the right way up, wherever it is. */
const PICTURES: ((c: C) => void)[] = [
  // Home. It leans, and always has.
  (c) => {
    c.fillStyle = "rgb(150 88 44 / 0.3)";
    c.fill(new Path2D("M-9 11 L-8 0 L-10.4 -0.4 L-3.6 -8.4 L-3 -8 L-2.4 -11 L0.6 -10.4 L0.4 -8.6 L6.4 -4 L5 -3.4 L6.6 -2.6 L10.6 1.4 L8.6 1.8 L9 11 Z"));
    c.stroke(new Path2D("M-8.6 11 L-8 0 M9 11 L8.6 1.8 M-10.6 -0.2 L-3.6 -8.4 L6.4 -3.8 M4 -4.8 L10.8 1.6 M-2.6 -8 L-2.2 -11.4 L0.6 -10.8 L0.4 -7 M-12.6 11.2 H12.6 M-2 11 L-2 5 C-2 3 2 3 2 5 L2 11"));
    c.fillStyle = "#e9a93c";
    c.fillRect(-6.2, 2.4, 2.8, 3);
    c.fillRect(4, 3.6, 2.6, 2.8);
    c.fillRect(-1.6, -4, 2.6, 2.8);
    c.lineWidth *= 0.6;
    c.stroke(new Path2D("M-6.2 2.4 h2.8 v3 h-2.8 Z M4 3.6 h2.6 v2.8 h-2.6 Z M-1.6 -4 h2.6 v2.8 h-2.6 Z M-0.4 -12.4 C-2.4 -14 1.6 -15 -0.2 -17 M-8 8 h4 M5 9 h3.4 M-7.4 0.4 L-3.4 -4.6 M-5.4 0.4 L-2.6 -3 M2 -3.6 L5.4 -2.2 M7 0 L9 1.4"));
  },
  // Tea.
  (c) => {
    c.fillStyle = "rgb(47 99 84 / 0.32)";
    c.fill(new Path2D("M-9 -1 H7 C7 6 4 9.6 0.6 10 H-3 C-7 9.4 -9 6 -9 -1 Z"));
    c.stroke(new Path2D("M-9 -1 H7 C7 6 4 9.6 0.6 10 H-3 C-7 9.4 -9 6 -9 -1 Z M7 0.6 C12 -0.4 12.4 6 5.2 6.4 M-12 11.6 C-6 13.4 4 13.4 10 11.6"));
    c.lineWidth *= 0.6;
    c.stroke(new Path2D("M-4.6 -4 C-7 -6.6 -2.6 -8.4 -4.8 -11.6 M-0.6 -4 C-3 -7 1.6 -9 -0.8 -13 M3.4 -4 C1 -6.6 5.4 -8.4 3.2 -11.6 M-8.6 2 H7 M-8 4 H6.4 M-6.8 6 H2 M-5 8 H0"));
  },
  // Travelling. The car wasn't meant to do that.
  (c) => {
    c.fillStyle = "rgb(60 110 140 / 0.34)";
    c.fill(new Path2D("M-12 3 C-12 -0.6 -9 -1.4 -6.4 -1.6 L-3 -6.4 C-2 -7.4 4 -7.4 5 -6.4 L7.6 -1.6 C11 -1.4 12.4 0 12.4 3 Z"));
    c.stroke(new Path2D("M-12 3 C-12 -0.6 -9 -1.4 -6.4 -1.6 L-3 -6.4 C-2 -7.4 4 -7.4 5 -6.4 L7.6 -1.6 C11 -1.4 12.4 0 12.4 3 L9.6 3 M-12 3 H-9.4 M-3.8 3 H4 M-6.4 -1.6 H7.6 M0.8 -7 V3"));
    c.fillStyle = INK;
    for (const x of [-6.6, 6.8]) {
      c.beginPath();
      c.arc(x, 3.4, 2.8, 0, TAU);
      c.stroke();
      c.beginPath();
      c.arc(x, 3.4, 1, 0, TAU);
      c.fill();
    }
    c.lineWidth *= 0.6;
    c.stroke(new Path2D("M-13 9.4 C-12 6.6 -8 7 -7.4 8.6 C-5 6 -1 7 -1 9.4 C1.4 7.8 4.4 8.6 4.8 10.4 C7 9 10 10 10.4 11.6 M-10 12.4 H6 M-14.6 -1 H-18 M-15 2 H-20"));
  },
  // Lost. It's one of those two.
  (c) => {
    c.fillStyle = "rgb(150 88 44 / 0.3)";
    c.fill(new Path2D("M-1 -9 H9 L12 -6.4 L9 -3.8 H-1 Z M1 -1 H-9 L-12 1.6 L-9 4.2 H1 Z"));
    c.stroke(new Path2D("M-1 -9 H9 L12 -6.4 L9 -3.8 H-1 Z M1 -1 H-9 L-12 1.6 L-9 4.2 H1 Z M-1 -11.6 V11.6 M1 -11.6 V11.6 M-1 -11.6 L0 -13 L1 -11.6 M-7 12 C-4 10.4 4 10.4 8 12"));
    c.fillStyle = INK;
    c.font = '6px "Fell SC"';
    c.textAlign = "center";
    c.fillText("?", 5.6, -4.4);
    c.fillText("?", -5.4, 3.6);
  },
  // On a call.
  (c) => {
    c.fillStyle = "rgb(60 44 80 / 0.3)";
    c.fill(new Path2D("M-7 11 C-7 8 -3 7.4 -2 6 L-1.6 -3 H1.6 L2 6 C3 7.4 7 8 7 11 Z M-4.4 -9.6 C-1 -12 5 -11 5.4 -7 C5 -3.6 -1 -3 -4.4 -4.8 Z"));
    c.stroke(new Path2D("M-7 11 C-7 8 -3 7.4 -2 6 L-1.6 -3 M7 11 C7 8 3 7.4 2 6 L1.6 -3 M-7.4 11 H7.4 M-4.4 -9.6 C-1 -12 5 -11 5.4 -7 C5 -3.6 -1 -3 -4.4 -4.8 C-5.6 -6 -5.6 -8.4 -4.4 -9.6 Z M-2 -0.4 H-9 M-9.6 -3 C-11.6 -2 -11.6 3 -9.6 6 M-9.6 -3 C-7.8 -2.4 -7.8 5 -9.6 6 M-9 6.4 C-9 10 -8 11 -7 11"));
    c.lineWidth *= 0.6;
    c.stroke(new Path2D("M8.4 -10.4 C10 -8.4 10 -5.6 8.4 -3.6 M10.8 -12 C13.4 -8.8 13.4 -5.2 10.8 -2"));
  },
  // Mortal peril.
  (c) => {
    c.strokeStyle = RED;
    c.fillStyle = "rgb(140 42 34 / 0.2)";
    c.fill(new Path2D("M-8.4 -4 C-8.4 -14.4 8.4 -14.4 8.4 -4 C8.4 -1 6.4 0.4 5 1.4 L4.6 5 H-4.6 L-5 1.4 C-6.4 0.4 -8.4 -1 -8.4 -4 Z"));
    c.stroke(new Path2D("M-8.4 -4 C-8.4 -14.4 8.4 -14.4 8.4 -4 C8.4 -1 6.4 0.4 5 1.4 L4.6 5 H-4.6 L-5 1.4 C-6.4 0.4 -8.4 -1 -8.4 -4 Z M-1.6 5 V2.4 M1.6 5 V2.4 M-12 5 L-5.6 7.6 M12 5 L5.6 7.6 M-12 13 L11.6 5.4 M12 13 L-11.6 5.4"));
    c.fillStyle = RED;
    c.fill(new Path2D("M-6 -4 a2.4 2.8 0 1 0 4.8 0 a2.4 2.8 0 1 0 -4.8 0 M1.2 -4 a2.4 2.8 0 1 0 4.8 0 a2.4 2.8 0 1 0 -4.8 0 M0 -1.4 L1.2 1 H-1.2 Z"));
  },
];

function paintFace(c: C, w: number) {
  const el = c.canvas;
  const n = el.width;
  const K = n / w;
  const R = w / 2 - 5;
  const inner = R - RIM;
  const px = c.createImageData(n, n);
  const [lx, ly, lz] = [-0.44, -0.7, 0.56];
  // The turner's profile, from the wall inwards: a cushion, a quirk, a run of beads, a long hollow, and a brass bezel.
  const high = (d: number) => {
    if (d < 8) return Math.sqrt(sat(1 - ((d - 6.4) / 6.4) ** 2)) * 7;
    if (d < 9.4) return 5.4;
    if (d < 13.4) return 5.6 + Math.sqrt(sat(1 - ((d - 11.4) / 2) ** 2)) * 1.9;
    if (d < 14.6) return 5.2;
    if (d < 22) return 6.4 - Math.sin(((d - 14.6) / 7.4) * Math.PI) * 3.4;
    return 6 + Math.sqrt(sat(1 - ((d - 24.6) / 2.5) ** 2)) * 1.6;
  };
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const [X, Y] = [(x + 0.5) / K - w / 2, (y + 0.5) / K - w / 2];
      const q = Math.hypot(X, Y);
      const i = (y * n + x) * 4;
      const cover = sat((R - q) * K + 0.5);
      if (!cover) continue;
      const [nx, ny] = [X / q, Y / q];
      const d = R - q;
      let [r, g, b] = [0, 0, 0];
      if (d < RIM) {
        const slope = (high(d + 0.3) - high(d - 0.3)) / 0.6;
        const ang = Math.atan2(Y, X);
        // Every bead's a bead.
        const beads = d > 9.4 && d < 13.4;
        const around = beads ? -Math.cos(ang * 96) * 0.85 : 0;
        const [ax, ay] = [slope * nx - ny * around, slope * ny + nx * around];
        const l = Math.hypot(ax, ay, 1);
        const lit = sat((ax * lx + ay * ly + lz) / l);
        const back = sat((ax * 0.4 + ay * 0.86) / l) * 0.16;
        if (d > 22 && d < RIM) {
          const e = 0.2 + lit ** 1.5 * 1.06 + back + (fbm(X / 3, Y / 3) - 0.5) * 0.12;
          const sh = lit ** 26 * 0.85;
          [r, g, b] = [204 * e + 96 * sh, 152 * e + 90 * sh, 74 * e + 66 * sh];
        } else {
          // Turned, so the grain runs across it, not round it.
          const grain = fbm(X * 0.03 + fbm(X * 0.016, Y * 0.05) * 2.4, Y * 0.36);
          const figure = fbm(X * 0.02 + 7, Y * 0.02 + 3);
          const pore = fbm(X * 0.2, Y * 2.8) > 0.68 ? 0.8 : 1;
          const t = (0.5 + grain * 0.86 + (figure - 0.5) * 0.4) * pore;
          const e = 0.22 + lit * 0.92 + back;
          const sh = lit ** 22 * 0.5;
          [r, g, b] = [118 * t * e + 150 * sh, 63 * t * e + 112 * sh, 34 * t * e + 72 * sh];
        }
        const crease = Math.min(1, ...[8.7, 9.4, 13.6, 14.6, 22, 0].map((at) => 0.5 + Math.abs(d - at) * 0.42));
        r *= crease; g *= crease; b *= crease;
      } else {
        // Enamel on copper: cream, crazed very finely, and a bit brown where the damp's got in.
        const edge = q / inner;
        const age = fbm(X * 0.026 + 4, Y * 0.026 + 8);
        const craze = Math.abs(fbm(X * 0.09 + 30, Y * 0.09) - 0.5) < 0.006 ? 0.95 : 1;
        const fleck = fbm(X * 0.42, Y * 0.42) > 0.74 ? 0.94 : 1;
        let v = (1.0 - edge ** 6 * 0.17 - Math.max(0, age - 0.5) * 0.34) * craze * fleck + (hash(x, y) - 0.5) * 0.02;
        // A dish: it's a little lower in the middle.
        v *= 1 + (nx * lx + ny * ly) * -0.045 * edge;
        const shade = 1 - 0.56 * sat((Math.hypot(X + 4, Y + 7) - inner + 7) / 11);
        const at = ((Math.atan2(X, -Y) / STEP + 6.5) % 6) | 0;
        const wash = q > 40 && q < inner - 34 ? (at === 5 ? 1 : at % 2 ? 0.34 : 0) : 0;
        [r, g, b] = [(238 - wash * 6) * v * shade, (222 - wash * 22) * v * shade * (1 - edge ** 6 * 0.04), (186 - wash * 24) * v * shade * (1 - edge ** 5 * 0.12)];
      }
      px.data[i] = r;
      px.data[i + 1] = g;
      px.data[i + 2] = b;
      px.data[i + 3] = 255 * cover;
    }
  c.putImageData(px, 0, 0);
  pressed(c, w, w, 0.34, 7, (g) => {
    g.translate(w / 2, w / 2);
    g.lineCap = g.lineJoin = "round";
    g.strokeStyle = INK;
    const ring = (r: number, lw: number, a = 0.85) => {
      g.globalAlpha = a;
      g.lineWidth = lw;
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.stroke();
      g.globalAlpha = 1;
    };
    ring(inner - 5, 1.2);
    ring(inner - 7.6, 0.45);
    ring(inner - 30, 0.45);
    ring(inner - 32.2, 1);
    // A railway track, like any clock, though it isn't counting anything.
    for (let i = 0; i < 120; i++) {
      g.save();
      g.rotate((i / 120) * TAU);
      g.globalAlpha = 0.75;
      g.fillStyle = INK;
      g.fillRect(i % 10 ? -0.2 : -0.45, -(inner - 32.2), i % 10 ? 0.4 : 0.9, i % 10 ? 2.4 : 4);
      g.restore();
    }
    // The middle's engine turned: eighteen circles, all through the same point.
    g.globalAlpha = 0.34;
    g.lineWidth = 0.42;
    for (let i = 0; i < 30; i++) {
      g.beginPath();
      g.arc(Math.cos((i / 30) * TAU) * 10.4, Math.sin((i / 30) * TAU) * 10.4, 10.4, 0, TAU);
      g.stroke();
    }
    g.globalAlpha = 1;
    ring(22.6, 0.9, 0.7);
    ring(24.6, 0.4, 0.6);
    PLACES.forEach((word, i) => {
      // Fences between them.
      g.save();
      g.rotate(STEP * (i + 0.5));
      g.globalAlpha = 0.6;
      g.lineWidth = 0.5;
      g.setLineDash([0.3, 2.3]);
      g.beginPath();
      g.moveTo(0, -28);
      g.lineTo(0, -(inner - 38));
      g.stroke();
      g.setLineDash([]);
      g.globalAlpha = 1;
      g.translate(0, -(inner - 18.6));
      g.fillStyle = RED;
      g.beginPath();
      for (let k = 0; k < 16; k++) {
        const s = k % 2 ? 1.25 : k % 4 ? 2.6 : 5;
        g.lineTo(Math.sin((k / 16) * TAU) * s, -Math.cos((k / 16) * TAU) * s);
      }
      g.fill();
      g.restore();
      // The word, round the edge. The ones at the bottom are the other way up, so you can read them.
      const under = i > 1 && i < 5;
      g.fillStyle = i === 5 ? RED : INK;
      g.font = '18px "Fell SC"';
      g.textAlign = "center";
      const r = under ? inner - 12.8 : inner - 24;
      const gap = 0.5;
      const total = [...word].reduce((s, ch) => s + g.measureText(ch).width + gap, -gap);
      let along = -total / 2;
      for (const ch of word) {
        const cw = g.measureText(ch).width;
        g.save();
        g.rotate(STEP * i + ((along + cw / 2) / (r + (under ? -4 : 4))) * (under ? -1 : 1));
        g.translate(0, -r);
        if (under) g.rotate(Math.PI);
        g.fillText(ch, 0, 0);
        g.restore();
        along += cw + gap;
      }
      g.save();
      const far = inner - 51;
      g.translate(Math.sin(STEP * i) * far, -Math.cos(STEP * i) * far + (i === 0 ? 3 : 0));
      g.scale(1.06, 1.06);
      g.strokeStyle = INK;
      g.lineWidth = 0.85;
      PICTURES[i](g);
      g.restore();
    });
  });
}

/** Two flats and a ridge, like a real one: each side's as bright as the way it's facing. */
function drawHands(c: C, w: number, k: number, hands: Hand[], at: number[]) {
  c.setTransform(k, 0, 0, k, 0, 0);
  c.clearRect(0, 0, w, w);
  c.translate(w / 2, w / 2);
  const shapes = hands.map((h) => {
    const L = h.long;
    const half = (s: number) => new Path2D(`M0 17 C${s * 3} 17 ${s * 4.4} 13.6 ${s * 1.9} 9.6 L${s * 1.8} -11 C${s * 2} -14 ${s * 6.6} -15.6 ${s * 5.6} -21 C${s * 4.8} -25 ${s * 1.6} -25.4 ${s * 1.5} -28.6 L${s * 1.3} ${-(L - 10)} L0 ${-(L - 10)} Z`);
    const tip = (s: number) => new Path2D(`M0 ${-(L + 19.5)} L${s * 3.7} ${-(L + 11.6)} L0 ${-(L + 11)} Z`);
    return [half, tip] as const;
  });
  // All the shadows first, or they'd fall on each other's faces.
  hands.forEach((h, n) => {
    const turn = at[n] * STEP;
    c.save();
    c.translate(2.4, 4.6 + n * 0.5);
    c.rotate(turn);
    c.filter = `blur(${1.5 * k}px)`;
    c.fillStyle = "rgb(52 24 8 / 0.42)";
    for (const s of [-1, 1]) for (const p of shapes[n]) c.fill(p(s));
    c.beginPath();
    c.arc(0, -h.long, 13, 0, TAU);
    c.fill();
    c.restore();
  });
  hands.forEach((h, n) => {
    const turn = at[n] * STEP;
    c.save();
    c.rotate(turn);
    for (const s of [-1, 1]) {
      const l = sat(0.46 - (Math.cos(turn) * s * -0.5 + Math.sin(turn) * s * -0.72) * -0.62);
      c.fillStyle = `rgb(${92 + 158 * l} ${58 + 152 * l} ${20 + 128 * l ** 1.4})`;
      for (const p of shapes[n]) c.fill(p(s));
    }
    c.lineWidth = 0.45;
    c.strokeStyle = "rgb(52 28 6 / 0.75)";
    for (const s of [-1, 1]) for (const p of shapes[n]) c.stroke(p(s));
    // A little heart cut out of the wide bit. You can see the dial through it.
    c.fillStyle = "#b49a6c";
    c.fill(new Path2D("M0 -16.4 C-3.4 -19 -2.6 -22.4 0 -20.6 C2.6 -22.4 3.4 -19 0 -16.4 Z"));
    c.strokeStyle = "rgb(52 28 6 / 0.7)";
    c.stroke(new Path2D("M0 -16.4 C-3.4 -19 -2.6 -22.4 0 -20.6 C2.6 -22.4 3.4 -19 0 -16.4 Z"));
    c.translate(0, -h.long);
    c.rotate(-turn);
    // Everybody's on theirs, in enamel, in a beaded frame.
    const b = c.createLinearGradient(-8, -12, 8, 12);
    b.addColorStop(0, "#fff0c4");
    b.addColorStop(0.4, "#cd9a48");
    b.addColorStop(0.75, "#80551f");
    b.addColorStop(1, "#c49248");
    c.fillStyle = b;
    c.beginPath();
    c.arc(0, 0, 13, 0, TAU);
    c.fill();
    c.lineWidth = 0.4;
    c.strokeStyle = "rgb(48 26 6 / 0.8)";
    c.stroke();
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU;
      const [x, y] = [Math.cos(a) * 11.7, Math.sin(a) * 11.7];
      c.fillStyle = `rgb(60 32 8 / ${0.35 + 0.3 * sat(Math.sin(a + 0.6))})`;
      c.beginPath();
      c.arc(x + 0.3, y + 0.4, 0.86, 0, TAU);
      c.fill();
      c.fillStyle = Math.sin(a + 0.6) < 0 ? "#fff3cd" : "#d5a552";
      c.beginPath();
      c.arc(x, y, 0.72, 0, TAU);
      c.fill();
    }
    c.fillStyle = "rgb(36 18 4 / 0.75)";
    c.beginPath();
    c.arc(0, 0, 10.3, 0, TAU);
    c.fill();
    c.fillStyle = h.tint;
    c.beginPath();
    c.arc(0, 0, 9.8, 0, TAU);
    c.fill();
    const e = c.createRadialGradient(-3, -4.4, 0, 0, 0, 10);
    e.addColorStop(0, "rgb(255 244 214 / 0.34)");
    e.addColorStop(0.55, "transparent");
    e.addColorStop(1, "rgb(16 4 0 / 0.46)");
    c.fillStyle = e;
    c.fill();
    c.fillStyle = "#fff4dc";
    c.font = '12.6px "Fell SC"';
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.shadowColor = "rgb(10 2 0 / 0.6)";
    c.shadowBlur = 1.4 * k;
    c.shadowOffsetY = 0.8 * k;
    c.fillText(h.name, 0, 0.8);
    c.restore();
  });
  // The nut that's holding the whole family together.
  c.save();
  c.shadowColor = "rgb(40 18 4 / 0.65)";
  c.shadowBlur = 5 * k;
  c.shadowOffsetY = 2.6 * k;
  for (const [r, stops] of [[8.4, ["#f3d590", "#a87730", "#4a2d0d"]], [5, ["#fffae2", "#dcae58", "#6b4517"]]] as const) {
    const g = c.createRadialGradient(-r * 0.36, -r * 0.44, 0, 0, 0, r);
    stops.forEach((s, i) => g.addColorStop(i / 2, s));
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.fill();
    c.shadowBlur = 1.6 * k;
    c.shadowOffsetY = 0.8 * k;
  }
  c.restore();
}

export function Clock({ hands, size = 328, nudge, onPeril }: { hands: Hand[]; size?: number; nudge?: { i: number; n: number }; onPeril: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef(hands);
  live.current = hands;
  const spin = useRef<{ at: number[]; v: number[]; wake: () => void } | null>(null);
  const face = useCanvas(paintFace);
  useEffect(() => {
    const el = ref.current!;
    const k = 2;
    el.width = el.height = size * k;
    const c = el.getContext("2d")!;
    const still = calm();
    const want = () => live.current.map((h) => h.place + (h.off ?? 0));
    const s = { at: want(), v: live.current.map(() => 0), wake: () => {} };
    spin.current = s;
    let tick = 2.6;
    let gone = false;
    const run = loop(el, (_, dt) => {
      want().forEach((to, i) => {
        // Heavy brass on a loose pin: it swings past, and thinks better of it.
        const n = PLACES.length;
        const gap = ((((to - s.at[i]) % n) + n * 1.5) % n) - n / 2;
        if (still) return void ([s.at[i], s.v[i]] = [to, 0]);
        s.v[i] += (gap * 34 - s.v[i] * 3.9) * dt;
        const was = Math.floor(s.at[i] + 0.5);
        s.at[i] += s.v[i] * dt;
        if (Math.floor(s.at[i] + 0.5) !== was) ping(1500 + i * 130, 0.012, 0.06, "triangle");
      });
      // Whoever's in mortal peril is having a worse time of it than the others.
      if ((tick -= dt) < 0 && !still) {
        tick = 1.4 + Math.random() * 1.8;
        live.current.forEach((h, i) => h.place === 5 && (s.v[i] += (Math.random() > 0.5 ? 1 : -1) * (0.5 + Math.random() * 0.4)));
      }
      drawHands(c, size, k, live.current, s.at);
      return !still && !gone;
    });
    s.wake = run.wake;
    void document.fonts.load('14px "Fell SC"').then(() => !gone && run.wake());
    return () => {
      gone = true;
      run.stop();
    };
  }, [size]);
  const where = hands.map((h) => h.place + (h.off ?? 0)).join();
  useEffect(() => spin.current?.wake(), [where]);
  useEffect(() => {
    if (!nudge || !spin.current) return;
    spin.current.v[nudge.i] += 2;
    spin.current.wake();
  }, [nudge]);
  return (
    <button
      type="button"
      className="eve-clock"
      aria-label="The household clock. Give it a tap"
      style={{ width: size, height: size }}
      onClick={() => {
        spin.current?.v.forEach((_, i) => (spin.current!.v[i] += (i % 2 ? -1 : 1) * (7 + i)));
        onPeril();
      }}
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--gx", `${(((e.clientX - box.left) / box.width) * 2 - 1).toFixed(3)}`);
        e.currentTarget.style.setProperty("--gy", `${(((e.clientY - box.top) / box.height) * 2 - 1).toFixed(3)}`);
      }}
    >
      <canvas ref={face} aria-hidden className="is-face" />
      <canvas ref={ref} aria-hidden />
      <i aria-hidden />
    </button>
  );
}
