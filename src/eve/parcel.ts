import { fbm, hash, sat } from "./eve";
import { sheet, TAU, type C } from "./light";
import { paper, pressed } from "./paper";
import { pillow, relief } from "./relief";
import { bow } from "./trimmings";

/* A brown paper parcel, tied up with string. It's a proper box, so it can be turned round, and there's an inside. */

export const [BW, BH, BD] = [196, 100, 138];
export const RISE = 0.6; // How far up you're sitting.
export type V = [number, number, number];
export type At = (p: V) => [number, number];
type Tex = { front: HTMLCanvasElement; side: HTMLCanvasElement; top: HTMLCanvasElement };
export type Wraps = { plain: Tex; bare: Tex; loud: Tex; gran: Tex; inside: HTMLCanvasElement; sprig: HTMLCanvasElement };
export type Look = keyof Omit<Wraps, "inside" | "sprig">;

/** Along a curve, a step at a time. */
export const bez = (p: number[][], n = 26) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [0, 1].map((k) => u ** 3 * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t ** 3 * p[3][k]);
  });

/** Baker's twine: a red strand and a white one, going round each other. Every turn's a little lozenge with a light side. */
export function rope(c: C, pts: number[][], wide = 3.2, a = 1, shadow = true) {
  c.save();
  c.globalAlpha *= a;
  c.lineCap = c.lineJoin = "round";
  const line = (dx: number, dy: number) => {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy)));
    c.stroke();
  };
  if (shadow) {
    c.strokeStyle = "rgb(36 15 4 / 0.4)";
    c.lineWidth = wide * 1.5;
    line(wide * 0.36, wide * 0.62);
  }
  c.strokeStyle = "#7c6a55";
  c.lineWidth = wide;
  line(0, 0);
  const step = wide * 0.62;
  let [need, n] = [0, 0];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay, bx, by] = [...pts[i - 1], ...pts[i]];
    const d = Math.hypot(bx - ax, by - ay);
    if (!d) continue;
    const [ux, uy] = [(bx - ax) / d, (by - ay) / d];
    // Whichever side's uppermost gets the light.
    const up = ux * -0.55 - uy * 0.35 < 0 ? 1 : -1;
    for (; need <= d; need += step, n++) {
      const [x, y] = [ax + ux * need, ay + uy * need];
      const red = n % 3 === 0;
      const [lx, ly] = [(-uy * 0.46 + ux * 0.4) * wide, (ux * 0.46 + uy * 0.4) * wide];
      c.lineWidth = step * 0.98;
      c.strokeStyle = red ? "#a81f2b" : "#e9dcc0";
      c.beginPath();
      c.moveTo(x - lx, y - ly);
      c.lineTo(x + lx, y + ly);
      c.stroke();
      c.lineWidth = step * 0.42;
      c.strokeStyle = red ? "rgb(255 150 140 / 0.65)" : "rgb(255 255 255 / 0.85)";
      c.beginPath();
      c.moveTo(x - lx * 0.75 * up, y - ly * 0.75 * up);
      c.lineTo(x - lx * 0.1 * up, y - ly * 0.1 * up);
      c.stroke();
    }
    need -= d;
  }
  c.restore();
}

const K = 2.4;
/** Paper that's been a parcel before. Flat bits with ridges between them, the way it goes once it's been scrunched. */
const crumple = (w: number, h: number, seed: number, deep = 1) => {
  const [W, H] = [Math.round(w), Math.round(h)];
  const el = sheet(W, H);
  const g = el.getContext("2d")!;
  const px = g.createImageData(W, H);
  const lines = Array.from({ length: 15 }, (_, i) => {
    const a = hash(i, seed) * TAU;
    return [Math.cos(a), Math.sin(a), hash(i, seed + 1) * w, hash(i, seed + 2) * h, (hash(i, seed + 3) - 0.35) * 30, 20 + hash(i, seed + 4) * 46];
  });
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const [u, v] = [x + (fbm(x / 26, y / 26 + seed) - 0.5) * 16, y + (fbm(x / 26 + 9, y / 26) - 0.5) * 16];
      let ridge = 0;
      // Each one's sharp in the middle, and gives out before it gets to the edge.
      for (const [cs, sn, a, b, high, long] of lines) {
        const [d, e] = [(u - a) * cs + (v - b) * sn, (v - b) * cs - (u - a) * sn];
        if (Math.abs(d) < 26) ridge += high * Math.exp(-Math.abs(d) / 5.5) * Math.exp(-((e / long) ** 2));
      }
      const l = 128 + (ridge + (fbm(x / 15 + seed, y / 15) - 0.5) * 34) * deep;
      const i = (y * W + x) * 4;
      px.data[i] = px.data[i + 1] = px.data[i + 2] = l;
      px.data[i + 3] = 255;
    }
  g.putImageData(px, 0, 0);
  return el;
};
const straight = (x0: number, y0: number, x1: number, y1: number) => [[x0, y0], [x1, y1]];

/** A bit at a time. `undefined` till the last one's done. */
export function* wraps(): Generator<undefined, Wraps> {
  const on = (el: HTMLCanvasElement, draw: (g: C) => void) => {
    const g = el.getContext("2d")!;
    g.setTransform(K, 0, 0, K, 0, 0);
    g.globalCompositeOperation = "source-over";
    draw(g);
    return el;
  };
  const copy = (el: HTMLCanvasElement) => {
    const q = sheet(el.width, el.height);
    q.getContext("2d")!.drawImage(el, 0, 0);
    return q;
  };
  type Fold = { d: string; up: number };
  /** The paper, its folds, and the light on them. Whatever's `edge` is an edge it's been pulled tight round. */
  const wrapped = (w: number, h: number, seed: number, tone: [number, number, number], folds: Fold[], more?: (g: C) => void, deep = 1, k: { rough?: number; grime?: number } = {}) => {
    const flat = paper(w, h, { tone, seed, k: K, rough: 1.5, grime: 0.35, worn: 0.6, ...k });
    const lumps = crumple(w, h, seed, deep);
    return relief(
      w, h, K,
      (g) => {
        g.drawImage(flat, 0, 0, w, h);
        // The fibres in it, darker one way and paler the other.
        for (let i = 0; i < w * 1.6; i++) {
          g.strokeStyle = hash(i, seed + 5) > 0.5 ? "rgb(255 226 176 / 0.13)" : "rgb(74 36 10 / 0.13)";
          g.lineWidth = 0.35;
          const [x, y] = [hash(i, seed + 6) * w, hash(i, seed + 7) * h];
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + 4 + hash(i, seed + 8) * 9, y + (hash(i, seed + 9) - 0.5) * 1.5);
          g.stroke();
        }
        for (const f of folds) {
          // It's darker underneath a flap, just outside it.
          const p = new Path2D(f.d);
          g.save();
          const not = new Path2D();
          not.rect(-20, -20, w + 40, h + 40);
          not.addPath(p);
          g.clip(not, "evenodd");
          g.shadowColor = "rgb(48 20 4 / 0.62)";
          g.shadowBlur = 5 * K;
          g.shadowOffsetX = 1 * K;
          g.shadowOffsetY = 2 * K;
          g.fillStyle = "#000";
          g.fill(p);
          g.restore();
        }
        more?.(g);
      },
      (g) => {
        g.drawImage(lumps, 0, 0, w, h);
        for (const f of folds) {
          g.save();
          g.clip(new Path2D(f.d));
          g.globalAlpha = 1;
          g.filter = `brightness(${1 + f.up})`;
          g.drawImage(lumps, 3, 2, w, h);
          g.restore();
        }
        // Tight round every edge.
        g.strokeStyle = "rgb(60 60 60 / 0.4)";
        g.lineWidth = 2.4;
        g.filter = `blur(${0.8 * K}px)`;
        g.strokeRect(0, 0, w, h);
      },
      { bump: 5.2 * deep, gloss: 0.1, sharp: 9, warm: 0.12, grain: 0.02, soft: 2, shade: 0.5 },
    );
  };
  const KRAFT: [number, number, number] = [205, 152, 98];
  const front = wrapped(BW, BH, 3, KRAFT, [{ d: `M-6 ${BH * 0.86} C${BW * 0.3} ${BH * 0.83} ${BW * 0.7} ${BH * 0.89} ${BW + 6} ${BH * 0.85} V${BH + 6} H-6 Z`, up: 0.1 }]);
  yield;
  on(front, (g) => {
    // A stamp, and whoever cancelled it.
    const stamp = relief(
      34, 42, K,
      (q) => {
        const p = new Path2D("M2 2 H32 V40 H2 Z");
        q.fillStyle = "#efe3c6";
        q.fill(p);
        q.fillStyle = "#1f4a3c";
        q.fillRect(5, 5, 24, 32);
        q.fillStyle = "#2f6a55";
        q.beginPath();
        q.arc(17, 20, 9.6, 0, TAU);
        q.fill();
        q.fillStyle = "#f3e2ba";
        q.save();
        q.translate(17, 22);
        q.fill(new Path2D("M-6 -5 L-6.4 -10 L-2.6 -7.4 C-1 -8 1 -8 2.6 -7.4 L6.4 -10 L6 -5 C8 2 5 9 0 9 C-5 9 -8 2 -6 -5 Z"));
        q.fillStyle = "#1f4a3c";
        for (const s of [-1, 1]) {
          q.beginPath();
          q.arc(s * 2.7, -3, 1.7, 0, TAU);
          q.fill();
        }
        q.fill(new Path2D("M-1 -1.4 L1 -1.4 L0 1 Z"));
        q.restore();
        q.fillStyle = "#f3e2ba";
        q.textAlign = "center";
        q.font = '4.6px "Fell SC"';
        q.fillText("Owl Post", 17, 35.4);
        q.globalCompositeOperation = "destination-out";
        for (let i = 0; i <= 10; i++) for (const s of [2, 32]) q.fill(new Path2D(`M${s - 1.1} ${2 + i * 3.8} a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0`));
        for (let i = 0; i <= 8; i++) for (const s of [2, 40]) q.fill(new Path2D(`M${0.9 + i * 3.75} ${s} a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0`));
      },
      (q) => ((q.fillStyle = "#888"), q.fillRect(0, 0, 34, 42), (q.fillStyle = "#7c7c7c"), q.fillRect(5, 5, 24, 32)),
      { bump: 3, soft: 1, gloss: 0.05, shade: 0.5 },
    );
    g.save();
    g.translate(164, 27);
    g.rotate(0.05);
    g.shadowColor = "rgb(40 18 4 / 0.55)";
    g.shadowBlur = 2.4 * K;
    g.shadowOffsetY = 1.1 * K;
    g.drawImage(stamp, -14, -17, 28, 34.6);
    g.restore();
    pressed(g, BW, BH, 0.9, 4, (p) => {
      p.strokeStyle = p.fillStyle = "#191428";
      p.lineWidth = 0.9;
      p.translate(140, 34);
      p.rotate(-0.22);
      for (const r of [13.4, 9.6]) {
        p.beginPath();
        p.arc(0, 0, r, 0, TAU);
        p.stroke();
      }
      p.textAlign = "center";
      p.font = '5.8px "Fell SC"';
      p.fillText("24 Dec", 0, 2);
      for (let i = 0; i < 4; i++) {
        p.beginPath();
        for (let x = 14.4; x < 48; x++) p.lineTo(x, -7 + i * 4.6 + Math.sin(x / 2.6) * 1.1);
        p.stroke();
      }
    }, 0.8);
    // The label. Somebody's been hopeful.
    g.save();
    g.translate(48, 34);
    g.rotate(-0.04);
    g.shadowColor = "rgb(40 18 4 / 0.6)";
    g.shadowBlur = 4 * K;
    g.shadowOffsetY = 1.6 * K;
    const tag = paper(82, 48, { tone: [243, 230, 200], seed: 12, k: K, grime: 1.2, creases: [{ x: 40, y: 30, a: 0.1 }] });
    g.drawImage(tag, -39, -23, 78, 46);
    g.shadowColor = "transparent";
    g.strokeStyle = "rgb(150 34 40 / 0.8)";
    g.lineWidth = 1;
    g.strokeRect(-36, -20, 72, 40);
    g.lineWidth = 0.4;
    g.strokeRect(-34.2, -18.2, 68.4, 36.4);
    g.fillStyle = "#2b2256";
    g.textAlign = "center";
    g.font = '13px "Tom"';
    g.fillText("To whoever’s", 0, -3);
    g.fillText("still scrolling", 0, 12);
    g.restore();
  });
  yield;
  // Folded in like an envelope, and stuck down with whatever was in the drawer.
  const side = wrapped(BD, BH, 8, KRAFT, [
    { d: `M-4 -4 L${BD * 0.36} ${BH * 0.47} L${BD * 0.64} ${BH * 0.47} L${BD + 4} -4 Z`, up: 0.1 },
    { d: `M-4 ${BH + 4} L${BD * 0.39} ${BH * 0.4} C${BD * 0.45} ${BH * 0.37} ${BD * 0.55} ${BH * 0.37} ${BD * 0.61} ${BH * 0.4} L${BD + 4} ${BH + 4} Z`, up: 0.2 },
  ]);
  yield;
  const top = wrapped(BW, BD, 15, KRAFT, [{ d: `M-6 ${BD * 0.34} C${BW * 0.3} ${BD * 0.32} ${BW * 0.7} ${BD * 0.35} ${BW + 6} ${BD * 0.33} V${BD + 6} H-6 Z`, up: 0.14 }]);
  yield;
  on(top, (g) =>
    pressed(g, BW, BD, 0.6, 9, (p) => {
      p.translate(46, 109);
      p.rotate(-0.09);
      p.strokeStyle = p.fillStyle = "#96182a";
      p.lineWidth = 1.7;
      p.strokeRect(-38, -13, 76, 25);
      p.textAlign = "center";
      p.font = '13.8px "Fell SC"';
      p.fillText("Do Not Bend", 0, 4.6);
    }, 0.85),
  );
  const plain: Tex = { front: copy(front), side: copy(side), top: copy(top) };
  // Tied tight enough that the paper goes in a bit either side of it.
  const tied = (el: HTMLCanvasElement, w: number, h: number, across: number) =>
    on(el, (g) => {
      for (const [x, y, x1, y1] of [[-2, across, w + 2, across], [w / 2, -2, w / 2, h + 2]]) {
        g.strokeStyle = "rgb(60 26 6 / 0.2)";
        g.lineWidth = 10;
        g.filter = `blur(${2 * K}px)`;
        g.stroke(new Path2D(`M${x} ${y} L${x1} ${y1}`));
        g.filter = "none";
        rope(g, straight(x, y, x1, y1), 3.4);
      }
    });
  tied(plain.front, BW, BH, BH * 0.7);
  tied(plain.side, BD, BH, BH * 0.7);
  tied(plain.top, BW, BD, BD / 2);
  yield;

  // The other paper. It isn't sorry.
  const loudly = (w: number, h: number, seed: number) =>
    wrapped(w, h, seed, [184, 28, 42], [], (g) => {
      for (let y = 6, row = 0; y < h + 20; y += 22, row++)
        for (let x = 4 + (row % 2) * 16; x < w + 20; x += 32) {
          g.save();
          g.translate(x, y);
          g.rotate((hash(x, y + seed) - 0.5) * 0.4);
          if ((Math.floor(x / 16) + row) % 3 < 1) {
            g.fillStyle = "#f2c95e";
            g.beginPath();
            for (let i = 0; i < 10; i++) g.lineTo(Math.sin((i / 10) * TAU) * (i % 2 ? 2.4 : 6), -Math.cos((i / 10) * TAU) * (i % 2 ? 2.4 : 6));
            g.fill();
          } else {
            g.scale(1.15, 1.15);
            g.fillStyle = "#f8eed8";
            g.fill(new Path2D("M-4.4 -3.6 L-4.8 -7.4 L-2 -5.4 C-0.8 -5.8 0.8 -5.8 2 -5.4 L4.8 -7.4 L4.4 -3.6 C6 1.6 3.8 6.6 0 6.6 C-3.8 6.6 -6 1.6 -4.4 -3.6 Z"));
            g.fillStyle = "#1c5a40";
            for (const s of [-1, 1]) {
              g.beginPath();
              g.arc(s * 2, -2, 1.25, 0, TAU);
              g.fill();
            }
          }
          g.restore();
        }
    }, 0.5, { rough: 0.4, grime: 0.2 });
  const satin = (el: HTMLCanvasElement, w: number, h: number) =>
    on(el, (g) => {
      for (const [x0, y0, bw, bh] of [[w / 2 - 9, 0, 18, h], [0, h / 2 - 9, w, 18]]) {
        const down = bh > bw;
        const q = down ? g.createLinearGradient(x0, 0, x0 + bw, 0) : g.createLinearGradient(0, y0, 0, y0 + bh);
        for (const [s, colour] of [[0, "#8a5a1c"], [0.1, "#d8a545"], [0.32, "#fbe6a8"], [0.5, "#dba845"], [0.72, "#f0cb74"], [0.9, "#b57c28"], [1, "#6e4412"]] as const) q.addColorStop(s, colour);
        g.shadowColor = "rgb(50 0 6 / 0.6)";
        g.shadowBlur = 3 * K;
        g.shadowOffsetY = 1 * K;
        g.fillStyle = q;
        g.fillRect(x0, y0, bw, bh);
        g.shadowColor = "transparent";
      }
    });
  const loud = {} as Tex;
  loud.front = satin(loudly(BW, BH, 2), BW, BH);
  yield;
  loud.side = satin(loudly(BD, BH, 5), BD, BH);
  yield;
  loud.top = satin(loudly(BW, BD, 7), BW, BD);
  yield;

  // Somebody's grandmother's. Lavender, with roses, and a lace edge.
  const floral = (w: number, h: number, seed: number, lace: boolean) =>
    wrapped(w, h, seed, [150, 138, 170], [], (g) => {
      for (let y = 8, row = 0; y < h + 16; y += 19, row++)
        for (let x = (row % 2) * 12; x < w + 16; x += 24) {
          g.save();
          g.translate(x, y);
          g.rotate(hash(x, y + seed) * TAU);
          g.fillStyle = "#4f6b4c";
          for (const s of [-1, 1]) g.fill(new Path2D(`M0 0 C${s * 3} -3 ${s * 7} -2.6 ${s * 7.6} 0.8 C${s * 5} 2.6 ${s * 2} 2 0 0 Z`));
          for (const [r, colour] of [[4, "#a34a66"], [2.9, "#c56e86"], [1.7, "#a34a66"], [0.8, "#6f2c42"]] as const) {
            g.fillStyle = colour;
            g.beginPath();
            g.arc((4 - r) * 0.2, 0, r, 0, TAU);
            g.fill();
          }
          g.restore();
        }
      if (!lace) return;
      for (const [n, y, r, colour] of [[0, 0, 8.4, "#cfc4ae"], [1, 0, 7, "#f3ead6"]] as const)
        for (let x = 0; x <= w + 8; x += 11) {
          g.fillStyle = colour;
          g.beginPath();
          g.arc(x, y + 1, r + 2, 0, TAU);
          g.fill();
          if (n) {
            g.fillStyle = "#8b7d92";
            for (const [dx, dy] of [[0, 6.2], [-3.4, 4], [3.4, 4], [0, 2.4]]) {
              g.beginPath();
              g.arc(x + dx, y + dy, 1.05, 0, TAU);
              g.fill();
            }
          }
        }
    }, 0.55, { rough: 0.8, grime: 0.3 });
  const gran = {} as Tex;
  gran.front = floral(BW, BH, 31, true);
  yield;
  gran.side = floral(BD, BH, 33, true);
  yield;
  gran.top = floral(BW, BD, 35, false);
  yield;

  // A bit off the tree, tucked under the knot.
  const leaf = (a: number, x: number, y: number, s: number) => {
    const p = new Path2D();
    const q = new Path2D("M0 0 C-1.6 -3 -5.8 -3 -6.8 -5.6 C-5 -6 -4.4 -7.6 -5.2 -9.8 C-7 -11 -7.6 -13.2 -7.4 -14.8 C-5.4 -14.6 -4.4 -16.2 -4.6 -18.4 C-3 -19.4 -1.2 -22 0 -25.4 C1.2 -22 3 -19.4 4.6 -18.4 C4.4 -16.2 5.4 -14.6 7.4 -14.8 C7.6 -13.2 7 -11 5.2 -9.8 C4.4 -7.6 5 -6 6.8 -5.6 C5.8 -3 1.6 -3 0 0 Z");
    const m = new DOMMatrix().translate(x, y).rotate(a).scale(s);
    p.addPath(q, m);
    const vein = new Path2D();
    vein.addPath(new Path2D("M0 0 V-23 M0 -6 L-4 -8.6 M0 -6 L4 -8.6 M0 -12 L-4.4 -15 M0 -12 L4.4 -15"), m);
    return { p, vein };
  };
  const leaves = [leaf(-74, 34, 30, 1), leaf(66, 36, 31, 1.04), leaf(-14, 35, 29, 0.86)];
  const berries = [[31.4, 31.6, 4.2], [38.6, 33, 4.4], [35.4, 26.6, 3.8]];
  const sprig = relief(
    70, 46, 4,
    (g) => {
      leaves.forEach((l, i) => {
        g.save();
        g.shadowColor = "rgb(0 0 0 / 0.5)";
        g.shadowBlur = 8;
        g.shadowOffsetY = 5;
        g.fillStyle = ["#2c5a34", "#28522f", "#356a3c"][i];
        g.fill(l.p);
        g.restore();
        g.strokeStyle = "rgb(168 196 128 / 0.55)";
        g.lineWidth = 0.6;
        g.stroke(l.vein);
      });
      for (const [x, y, r] of berries) {
        g.save();
        g.shadowColor = "rgb(0 0 0 / 0.6)";
        g.shadowBlur = 6;
        g.shadowOffsetY = 4;
        g.fillStyle = "#b41c28";
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.fill();
        g.restore();
        g.fillStyle = "#2a0a0a";
        g.beginPath();
        g.arc(x + r * 0.3, y + r * 0.35, 0.6, 0, TAU);
        g.fill();
      }
    },
    (g) => {
      for (const l of leaves) {
        pillow(g, l.p, 7, 150);
        g.strokeStyle = "#404040";
        g.lineWidth = 0.9;
        g.stroke(l.vein);
      }
      for (const [x, y, r] of berries) {
        const q = g.createRadialGradient(x, y, 0, x, y, r);
        for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, `rgb(${[0, 1, 2].map(() => 90 + 165 * Math.sqrt(1 - (i / 8) ** 2)).join(" ")})`);
        g.fillStyle = q;
        g.beginPath();
        g.arc(x, y, r, 0, TAU);
        g.fill();
      }
    },
    { bump: 11, gloss: 0.4, sharp: 22, soft: 2, grain: 0.01, shade: 0.4 },
  );
  yield;
  const inside = wrapped(120, 120, 21, [172, 122, 76], [], undefined, 0.6);
  return { plain, bare: { front, side, top }, loud, gran, inside, sprig };
}

export type Box = {
  x: number; y: number; lift: number; size: number; yaw: number; roll: number; squash: number;
  /** One flap, then the other. */
  open: [number, number];
  /** 1 is tied, 0 is undone. */
  bow: number;
  /** How far the loops have floated up. */
  drift: number;
  /** How full it is. */
  puff: number;
  look: Look;
};
export const shape = (b: Box) => [(BW / 2) * (1 + b.squash * 0.24), BH * (1 - b.squash * 0.5), (BD / 2) * (1 + b.squash * 0.24)];
export const sight = (yaw: number): At => {
  const [cy, sy, ce, se] = [Math.cos(yaw), Math.sin(yaw), Math.cos(RISE), Math.sin(RISE)];
  return ([x, y, z]) => [x * cy + z * sy, -y * ce + (-x * sy + z * cy) * se];
};
const hull = (pts: number[][]) => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list: number[][]) => {
    const out: number[][] = [];
    for (const q of list) {
      while (out.length > 1) {
        const [a, b] = [out[out.length - 2], out[out.length - 1]];
        if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break;
        out.pop();
      }
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(p), ...half([...p].reverse())];
};
let spare: HTMLCanvasElement | null = null;

/** Draws it, and whatever's in it between its back and its front. */
export function parcel(c: C, tex: Wraps, b: Box, k: number, { stuff, on, midair = false }: { stuff?: (at: At) => void; on?: (at: At) => void; midair?: boolean } = {}) {
  const at = sight(b.yaw);
  const [cy, sy] = [Math.cos(b.yaw), Math.sin(b.yaw)];
  const [ce, se] = [Math.cos(RISE), Math.sin(RISE)];
  const seen = ([x, y, z]: V) => y * se + (-x * sy + z * cy) * ce;
  const light = ([x, y, z]: V) => {
    const [X, Z] = [x * cy + z * sy, -x * sy + z * cy];
    return 0.37 + 0.76 * Math.max(0, X * -0.42 + y * 0.8 + Z * 0.36) + 0.07 * Math.max(0, X);
  };
  const [w, h, d] = shape(b);
  const opened = b.open[0] > 0.004 || b.open[1] > 0.004;
  const face = (im: HTMLCanvasElement, o: V, u: V, v: V, n: V, { sx = 0, sw = im.width, foot = false }: { sx?: number; sw?: number; foot?: boolean } = {}) => {
    const corner = (s: number, t: number, out = 0) => at([o[0] + u[0] * s + v[0] * t + n[0] * out, o[1] + u[1] * s + v[1] * t + n[1] * out, o[2] + u[2] * s + v[2] * t + n[2] * out]);
    const shade = (g: C) => {
      const [p, q, r] = [corner(0, 0), corner(1, 0), corner(0, 1)];
      const l = light(n);
      g.save();
      g.transform(q[0] - p[0], q[1] - p[1], r[0] - p[0], r[1] - p[1], p[0], p[1]);
      const e = b.puff ? 0.4 : 0.003;
      g.fillStyle = l > 1 ? `rgb(255 232 190 / ${(l - 1) * 0.55})` : `rgb(26 9 2 / ${sat(1 - l) * 0.9})`;
      g.fillRect(-e, -e, 1 + e * 2, 1 + e * 2);
      if (foot) {
        // It gets dark towards the table, and then right at the bottom the table shines back up at it.
        const q2 = g.createLinearGradient(0, 0, 0, 1);
        q2.addColorStop(0, "rgb(255 226 180 / 0.1)");
        q2.addColorStop(0.3, "rgb(20 6 0 / 0)");
        q2.addColorStop(0.9, `rgb(20 6 0 / ${0.42 / (1 + b.lift / 50)})`);
        q2.addColorStop(1, `rgb(60 24 6 / ${0.5 / (1 + b.lift / 50)})`);
        g.fillStyle = q2;
        g.fillRect(-e, -e, 1 + e * 2, 1 + e * 2);
      }
      g.restore();
    };
    if (b.puff < 0.02) {
      const [p, q, r] = [corner(0, 0), corner(1, 0), corner(0, 1)];
      c.save();
      c.transform(q[0] - p[0], q[1] - p[1], r[0] - p[0], r[1] - p[1], p[0], p[1]);
      c.drawImage(im, sx, 0, sw, im.height, -0.003, -0.003, 1.006, 1.006);
      c.restore();
      return shade(c);
    }
    // Full to bursting: the middle of every side goes out, the edges can't.
    const S = 560;
    spare ??= sheet(S * 2, S * 2);
    const g = spare.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.clearRect(0, 0, S * 2, S * 2);
    g.setTransform(2, 0, 0, 2, S, S + 100);
    const N = 7;
    const out = (s: number, t: number) => corner(s, t, b.puff * 27 * (1 - (s * 2 - 1) ** 2) * (1 - (t * 2 - 1) ** 2));
    const grid = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: N + 1 }, (_, j) => out(i / N, j / N)));
    // Two triangles to a square, or they don't meet once it's bent. Each one's a hair too big, for the same reason.
    const tri = (i: number, j: number, m: 1 | -1) => {
      const [p, q, r] = [grid[i][j], grid[i + m][j], grid[i][j + m]];
      const [mx, my] = [(p[0] + q[0] + r[0]) / 3, (p[1] + q[1] + r[1]) / 3];
      g.save();
      g.beginPath();
      for (const [x, y] of [p, q, r]) {
        const f = 1 + 0.9 / Math.max(1, Math.hypot(x - mx, y - my));
        g.lineTo(mx + (x - mx) * f, my + (y - my) * f);
      }
      g.clip();
      g.transform((q[0] - p[0]) * m, (q[1] - p[1]) * m, (r[0] - p[0]) * m, (r[1] - p[1]) * m, p[0], p[1]);
      const [cw, ch] = [sw / N, im.height / N];
      const [ox, oy] = [Math.max(sx, sx + (i - 1) * cw), Math.max(0, (j - 1) * ch)];
      const [ow, oh] = [Math.min(sx + sw, sx + (i + 1) * cw) - ox, Math.min(im.height, (j + 1) * ch) - oy];
      g.drawImage(im, ox, oy, ow, oh, (ox - sx) / cw - i, oy / ch - j, ow / cw, oh / ch);
      g.restore();
    };
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        tri(i, j, 1);
        tri(i + 1, j + 1, -1);
      }
    g.globalCompositeOperation = "source-atop";
    shade(g);
    const [mx, my] = out(0.38, 0.34);
    const q = g.createRadialGradient(mx, my, 0, mx, my, 120);
    q.addColorStop(0, `rgb(255 236 200 / ${0.24 * b.puff})`);
    q.addColorStop(1, "rgb(255 236 200 / 0)");
    g.fillStyle = q;
    g.fillRect(-S, -S, S * 2, S * 2);
    c.drawImage(spare, -S / 2, -S / 2 - 50, S, S);
  };
  const t = b.look !== "plain" ? tex[b.look] : opened || b.bow < 1 ? tex.bare : tex.plain;
  const sides: { im: HTMLCanvasElement; o: V; u: V; n: V }[] = [
    { im: t.front, o: [-w, h, d], u: [2 * w, 0, 0], n: [0, 0, 1] },
    { im: t.side, o: [w, h, d], u: [0, 0, -2 * d], n: [1, 0, 0] },
    { im: t.front, o: [w, h, -d], u: [-2 * w, 0, 0], n: [0, 0, -1] },
    { im: t.side, o: [-w, h, -d], u: [0, 0, 2 * d], n: [-1, 0, 0] },
  ];
  const down: V = [0, -h, 0];
  if (!midair) {
    // The lamp's up on the left, so what it does to the table is off to the right and away. It stays put, and goes soft, as the box goes up.
    const far = b.lift / 90;
    const feet = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => at([x, 0, z]));
    const cast = (up: number) => [up * 0.52, -up * 0.44 * se];
    c.save();
    c.translate(b.x, b.y);
    const s = b.size;
    const fill = (pts: number[][], blur: number, a: number) => {
      c.beginPath();
      for (const p of pts) c.lineTo(p[0], p[1]);
      c.closePath();
      c.filter = `blur(${(blur * k).toFixed(1)}px)`;
      c.fillStyle = `rgb(6 2 0 / ${a})`;
      c.fill();
    };
    const [lx, ly] = cast(b.lift);
    const [hx, hy] = cast(h * s);
    const base = feet.map(([x, y]) => [x * s + lx, y * s + ly]);
    fill(hull([...base, ...base.map(([x, y]) => [x + hx, y + hy])]), 7 + far * 13, 0.62 / (1 + far * 1.1));
    // All round, a bit, where the room can't get in underneath.
    fill(base.map(([x, y]) => [x * 1.05, y * 1.05 + 4]), 9 + far * 14, 0.5 / (1 + far * 1.6));
    // And a hard dark line, right where it's touching.
    if (b.lift < 26) fill(base.map(([x, y]) => [x * 1.006, y * 1.006 + 1.6]), 1.3 + b.lift * 0.3, 0.92 * (1 - b.lift / 26));
    c.filter = "none";
    c.restore();
  }
  c.save();
  c.translate(b.x, b.y - b.lift);
  c.rotate(b.roll);
  c.scale(b.size, b.size);
  if (opened) {
    for (const s of sides) if (seen(s.n) < 0) face(tex.inside, s.o, s.u, down, [-s.n[0], -0.6, -s.n[2]]);
    c.fillStyle = "#1c0c04";
    c.beginPath();
    for (const p of [at([-w, 2, -d]), at([w, 2, -d]), at([w, 2, d]), at([-w, 2, d])]) c.lineTo(...p);
    c.fill();
  }
  const flap = (s: number) => {
    const a = b.open[s < 0 ? 0 : 1] * 3.6;
    const way: V = [-s * Math.cos(a) * w, Math.sin(a) * w, 0];
    const n: V = [s * Math.sin(a), Math.cos(a), 0];
    const out_ = seen(n) > 0;
    const im = out_ ? t.top : tex.inside;
    const half = im.width / 2;
    const m: V = out_ ? n : [-n[0], -n[1], 0];
    if (s < 0) face(im, [-w, h, -d], way, [0, 0, 2 * d], m, { sw: half });
    else face(im, [w + way[0], h + way[1], -d], [-way[0], -way[1], 0], [0, 0, 2 * d], m, { sx: half, sw: half });
    // Card's got a thickness.
    const [p, q] = [at([s * w + way[0], h + way[1], d]), at([s * w + way[0], h + way[1], -d])];
    c.strokeStyle = "#8a5a30";
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(...p);
    c.lineTo(...q);
    c.stroke();
  };
  const near = sy < 0 ? 1 : -1;
  if (opened) flap(-near);
  if (opened) stuff?.(at);
  for (const s of sides) if (seen(s.n) > 0) face(s.im, s.o, s.u, down, s.n, { foot: true });
  if (opened) flap(near);
  else face(t.top, [-w, h, -d], [2 * w, 0, 0], [0, 0, 2 * d], [0, 1, 0]);
  if (b.puff < 0.02) {
    // Paper doesn't fold to nothing. The corners are round, and they're rubbed, and they catch the light.
    const edge = (p: V, q: V, a: number, wide: number, colour: string) => {
      const [m, n] = [at(p), at(q)];
      c.strokeStyle = colour;
      c.globalAlpha = a;
      c.lineWidth = wide;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(...m);
      c.lineTo(...n);
      c.stroke();
      c.globalAlpha = 1;
    };
    const pale = b.look === "plain" ? "#ffe2b0" : b.look === "loud" ? "#ff9d92" : "#ddd0ea";
    for (const s of sides) {
      if (seen(s.n) <= 0) continue;
      const [p, q]: V[] = [s.o, [s.o[0] + s.u[0], h, s.o[2] + s.u[2]]];
      if (!opened) {
        edge(p, q, 0.3, 2.6, "#3a1804");
        edge(p, q, 0.55, 1.1, pale);
      }
      edge([p[0], h - 1, p[2]], [p[0], 1, p[2]], 0.16, 1.4, pale);
    }
  }
  const [bx, by] = at([0, h + b.puff * 27, 0]);
  if (b.look === "loud" && !opened) bow(c, bx, by - 7, 3.7);
  else if (b.look === "plain" && b.bow > 0.02) {
    // The knot. The loops stand up off the lid, so there's a bit of shadow under them.
    const s = b.bow;
    const up = b.drift;
    const slip = 1 - s;
    c.save();
    c.translate(bx, by);
    const loop = (m: number) => bez([[0, 0], [m * 14 * s, (-26 - up * 24) * s], [m * (48 + up * 4) * s, (-27 - up * 30) * s], [m * (45 - up * 8) * s, (-5 - up * 32) * s]]).concat(bez([[m * (45 - up * 8) * s, (-5 - up * 32) * s], [m * (42 - up * 12) * s, (10 - up * 26) * s], [m * 16 * s, (6 - up * 8) * s], [0, 0]]));
    const tail = (m: number) => bez([[0, 0], [m * (10 + 14 * slip), 10 - up * 14], [m * (18 + up * 8), 8 + slip * 12 - up * 30], [m * (32 + slip * 18), 25 + slip * 10 - up * 46]]);
    if (up < 0.4) {
      c.save();
      c.globalAlpha = 0.34 * (1 - up * 2.4);
      c.translate(5, 7);
      c.filter = `blur(${2.6 * k}px)`;
      c.lineWidth = 5;
      c.strokeStyle = "#1c0a02";
      for (const m of [-1, 1]) {
        c.beginPath();
        for (const p of loop(m)) c.lineTo(p[0], p[1]);
        c.stroke();
      }
      c.restore();
    }
    for (const m of [-1, 1]) rope(c, tail(m), 3.2, 1, false);
    c.save();
    c.globalAlpha = sat(s * 3 - 1);
    c.rotate(0.12 - up * 0.1);
    c.drawImage(tex.sprig, -35, -37 + slip * 20, 70, 46);
    c.restore();
    for (const m of [-1, 1]) rope(c, loop(m), 3.3, 1, false);
    rope(c, bez([[-4, -3], [-1.4, -6.4], [4.4, -5.4], [4.6, -1]], 8).concat(bez([[4.6, -1], [4.6, 3.4], [-1.6, 5], [-4.4, 2]], 8)), 3.6, 1, false);
    c.restore();
  }
  on?.(at);
  c.restore();
}

/** What's left of the string once it's undone: one bit from over the top, one from round the middle. */
export function loose(b: Box, u: number) {
  const at = sight(b.yaw);
  const [w, h, d] = [BW / 2, BH, BD / 2];
  const put = (p: V) => {
    const [x, y] = at(p);
    return [b.x + x * b.size, b.y + y * b.size];
  };
  const N = 44;
  const s = b.size;
  return [0, 1].map((n) => {
    const from = Array.from({ length: N }, (_, i) => {
      const q = i / (N - 1);
      if (n) return q < 0.42 ? put([-w + (q / 0.42) * 2 * w, h * 0.3, d]) : put([w, h * 0.3, d - ((q - 0.42) / 0.58) * 2 * d]);
      return q < 0.55 ? put([0, h, -d + (q / 0.55) * 2 * d]) : put([0, h * (1 - (q - 0.55) / 0.45), d]);
    });
    const to = Array.from({ length: N }, (_, i) => {
      const q = i / (N - 1);
      return n
        ? [b.x + (-66 + q * 262) * s + Math.sin(q * 10) * 20 * s, b.y + (62 - q * 30 + Math.sin(q * 12 + 1) * 17) * s]
        : [b.x + (-176 + q * 40 + Math.sin(q * 9.4 + 0.6) * 34) * s, b.y + (-34 + q * 92 + Math.cos(q * 9.4) * 12) * s];
    });
    return from.map((p, i) => {
      // One end lets go, and the rest finds out. It goes up a bit, comes down, and gives a last twitch.
      const wait = (n ? i / N : 1 - i / N) * 0.16 + n * 0.06;
      const t = sat((u - wait) / 0.72);
      const over = t * (2 - t);
      const drop = t * t * (1 + 0.14 * Math.sin(t * Math.PI));
      const whip = Math.sin(i * 0.5 - t * 13) * 13 * Math.sin(t * Math.PI) ** 0.8;
      return [p[0] + (to[i][0] - p[0]) * over, p[1] + (to[i][1] - p[1]) * drop - Math.sin(t * Math.PI) * 26 * s + whip];
    });
  });
}
