import { Powder } from "./powder";
import { useEffect, useRef, useState } from "react";
import { fbm, hash, line, sat } from "./eve";
import { paper, pressed, sellotape } from "./paper";
import { calm, find, hush, loop } from "./store";

/* The sign over the shop. Somebody paid for the first half of it. */

const W = 672;
const H = 226;
const K = 2.5;

/** How far every point is from the nearest one that's in. Felzenszwalb's way, a row at a time and then a column. */
function reach(inside: Uint8Array, w: number, h: number) {
  const far = 1e9;
  const f = new Float32Array(w * h);
  for (let i = 0; i < f.length; i++) f[i] = inside[i] ? 0 : far;
  const n = Math.max(w, h);
  const [line, v, z] = [new Float32Array(n), new Int32Array(n), new Float32Array(n + 1)];
  const pass = (at: number, step: number, len: number) => {
    for (let i = 0; i < len; i++) line[i] = f[at + i * step];
    let k = 0;
    v[0] = 0;
    z[0] = -far;
    z[1] = far;
    for (let q = 1; q < len; q++) {
      let s = (line[q] + q * q - line[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]);
      while (s <= z[k]) {
        k--;
        s = (line[q] + q * q - line[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]);
      }
      v[++k] = q;
      z[k] = s;
      z[k + 1] = far;
    }
    k = 0;
    for (let q = 0; q < len; q++) {
      while (z[k + 1] < q) k++;
      f[at + q * step] = (q - v[k]) ** 2 + line[v[k]];
    }
  };
  for (let y = 0; y < h; y++) pass(y * w, 1, w);
  for (let x = 0; x < w; x++) pass(x, w, h);
  for (let i = 0; i < f.length; i++) f[i] = Math.sqrt(f[i]);
  return f;
}

/** The word, bent into an arch the way signwriters do it: tallest in the middle, and sitting on a curve. */
function letters() {
  const flat = document.createElement("canvas");
  const f = flat.getContext("2d")!;
  const size = 300;
  f.font = `700 ${size}px "Sign"`;
  const long = f.measureText("HEDWIG").width;
  const [up, down] = [250, 74];
  [flat.width, flat.height] = [Math.ceil(long + 60), up + down];
  f.font = `700 ${size}px "Sign"`;
  f.fillStyle = "#fff";
  f.fillText("HEDWIG", 30, up);
  const el = document.createElement("canvas");
  [el.width, el.height] = [W * K, H * K];
  const c = el.getContext("2d", { willReadFrequently: true })!;
  c.imageSmoothingQuality = "high";
  const [x0, x1] = [16 * K, (W - 22) * K];
  for (let x = Math.floor(x0); x < x1; x++) {
    const t = ((x - x0) / (x1 - x0)) * 2 - 1;
    const top = (6 + 30 * t * t) * K;
    const low = (178 + 21 * t * t) * K;
    c.drawImage(flat, ((x - x0) / (x1 - x0)) * flat.width, 0, flat.width / (x1 - x0), flat.height, x, top, 1, low - top);
  }
  return el;
}

/** Leaf over red clay, burnished round the edge and left matt in the middle. The red comes through where it's been rubbed. */
async function gild(c: CanvasRenderingContext2D, mask: HTMLCanvasElement, turn: () => Promise<void>) {
  const [w, h] = [mask.width, mask.height];
  const src = mask.getContext("2d")!.getImageData(0, 0, w, h).data;
  const [full, empty] = [new Uint8Array(w * h), new Uint8Array(w * h)];
  for (let i = 0; i < full.length; i++) {
    full[i] = src[i * 4 + 3] > 127 ? 1 : 0;
    empty[i] = full[i] ? 0 : 1;
  }
  await turn();
  const deep = reach(empty, w, h);
  await turn();
  const away = reach(full, w, h);
  await turn();
  // The block behind it, down and to the right, getting darker as it goes.
  const shade = document.createElement("canvas");
  [shade.width, shade.height] = [w, h];
  const s = shade.getContext("2d")!;
  const thick = 11 * K;
  for (let i = Math.round(thick); i > 0; i--) {
    const u = i / thick;
    s.globalCompositeOperation = "source-over";
    s.drawImage(tint(mask, `rgb(${126 - u * 88} ${32 - u * 25} ${30 - u * 21})`), i * 0.42, i * 0.86);
  }
  c.save();
  c.shadowColor = "rgb(0 0 0 / 0.7)";
  c.shadowBlur = 20 * K;
  c.shadowOffsetY = 12 * K;
  c.drawImage(shade, 0, 0);
  c.restore();
  const px = c.createImageData(w, h);
  const d = px.data;
  const some = Math.ceil(h / 6);
  for (let y = 0, i = 0; y < h; y++) {
    if (y % some === 0) await turn();
    for (let x = 0; x < w; x++, i++) {
      const a = src[i * 4 + 3] / 255;
      const [u, v] = [x / K, y / K];
      const out = away[i] / K;
      if (!a && out > 2.2) continue;
      const o = i * 4;
      // A dark line all round, so it sits off the block.
      const rim = sat((1.7 - out) * K * 0.7);
      let [r, g, b] = [24, 9, 6];
      if (a) {
        const e = deep[i] / K;
        // Leaf comes in squares, and the squares never quite agree with each other.
        const [lx, ly] = [u + fbm(u / 40, v / 40) * 6, v + fbm(u / 40 + 9, v / 40) * 6];
        const [cx, cy] = [Math.floor(lx / 41), Math.floor(ly / 41)];
        const patch = (hash(cx + 3, cy + 8) - 0.5) * 0.09;
        const seam = Math.min(lx - cx * 41, ly - cy * 41) < 0.55 ? -0.09 : 0;
        const crinkle = (fbm(u / 2.1, v / 2.1) - 0.5) * 0.15 + (fbm(u / 11 + 4, v / 11) - 0.5) * 0.17;
        const lamp = 1.05 - Math.abs(u / W - 0.5) * 0.36 - (v / H) * 0.2;
        const burnish = sat((3.3 - e) * 2.2);
        const groove = sat(1 - Math.abs(e - 3.7) / 0.62);
        const matt = 0.8 + (hash(x, y) - 0.5) * 0.09;
        let l = (matt + (1 - matt) * burnish + crinkle * (0.65 + burnish * 0.5) + patch + seam) * lamp;
        // The top edges have the light on them.
        const up = y > 1 ? deep[i] - deep[i - w] : 0;
        const lft = x > 1 ? deep[i] - deep[i - 1] : 0;
        l += burnish * sat(1.9 - e) * (up * 0.3 + lft * 0.12);
        l *= 1 - groove * 0.52;
        const rub = sat((fbm(u / 9 + 20, v / 8) - 0.6) * 5) * sat(1.2 - e / 4) * 0.42 + sat((fbm(u / 1.7, v / 22 + 31) - 0.74) * 9) * 0.35;
        const gold = [255 * l, 198 * l * (0.96 + burnish * 0.1), 98 * l * (0.92 + burnish * 0.5)];
        const clay = [142 * (l * 0.7 + 0.25), 52 * (l * 0.7 + 0.25), 34 * (l * 0.7 + 0.25)];
        [r, g, b] = [r, g, b].map((q, n) => q + ((gold[n] + (clay[n] - gold[n]) * rub) - q) * a) as [number, number, number];
      }
      d[o] = r;
      d[o + 1] = g;
      d[o + 2] = b;
      d[o + 3] = 255 * Math.max(a, rim);
    }
  }
  const face = document.createElement("canvas");
  [face.width, face.height] = [w, h];
  face.getContext("2d")!.putImageData(px, 0, 0);
  c.drawImage(face, 0, 0);
  return full;
}
const tint = (() => {
  const el = document.createElement("canvas");
  return (mask: HTMLCanvasElement, colour: string) => {
    [el.width, el.height] = [mask.width, mask.height];
    const c = el.getContext("2d")!;
    c.drawImage(mask, 0, 0);
    c.globalCompositeOperation = "source-in";
    c.fillStyle = colour;
    c.fillRect(0, 0, el.width, el.height);
    return el;
  };
})();

/** Snow, wherever there's a ledge to hold it. */
function settle(full: Uint8Array, w: number, h: number) {
  const el = document.createElement("canvas");
  [el.width, el.height] = [w, h];
  const c = el.getContext("2d")!;
  const px = c.createImageData(w, h);
  type Ledge = { x0: number; ys: number[] };
  let open: Ledge[] = [];
  const done: Ledge[] = [];
  for (let x = 0; x < w; x++) {
    const tops: number[] = [];
    for (let y = 1; y < h; y++) if (full[y * w + x] && !full[(y - 1) * w + x]) tops.push(y);
    const next: Ledge[] = [];
    for (const y of tops) {
      const on = open.find((l) => Math.abs(l.ys[l.ys.length - 1] - y) <= 2.4);
      if (on) {
        on.ys.push(y);
        open = open.filter((l) => l !== on);
        next.push(on);
      } else next.push({ x0: x, ys: [y] });
    }
    done.push(...open);
    open = next;
  }
  done.push(...open);
  for (const { x0, ys } of done) {
    const long = ys.length / K;
    if (long < 5) continue;
    for (let i = 0; i < ys.length; i++) {
      const x = x0 + i;
      const y = ys[i];
      const [a, b] = [ys[Math.max(0, i - 6)], ys[Math.min(ys.length - 1, i + 6)]];
      const steep = Math.abs(b - a) / 12;
      let roof = 99;
      for (let q = 2; q < 26 * K; q++)
        if (full[(y - q) * w + x]) {
          roof = q / K;
          break;
        }
      const u = i / ys.length;
      const ends = sat((Math.min(u, 1 - u) * long) / 5) ** 0.55;
      const lump = 0.45 + fbm(x / K / 15, y / K / 60 + 3) * 1.15;
      const tall = Math.min(long * 0.24, 8.2) * ends * lump * sat(1.25 - steep * 0.9) * (roof < 24 ? 0.4 : 1) * K;
      const lip = ends * (0.5 + sat(fbm(x / K / 5.5, 12) * 2.6 - 0.9) * 2.4) * K;
      for (let q = -Math.ceil(tall); q < lip; q++) {
        const at = (y + q) * w + x;
        if (at < 0) continue;
        const cover = sat(tall + q + 0.5) * sat(lip - q);
        const t = (q + tall) / (tall + lip + 0.001);
        const light = sat(1.03 - t * 0.36 - sat((t - 0.72) * 3.4) * 0.26 + (fbm(x / K / 4, (y + q) / K / 3) - 0.5) * 0.26 + (hash(x, y + q) - 0.5) * 0.05 - ((b - a) / 12) * 0.12);
        const o = at * 4;
        px.data[o] = 122 + 131 * light;
        px.data[o + 1] = 127 + 121 * light;
        px.data[o + 2] = 154 + 90 * light;
        px.data[o + 3] = Math.max(px.data[o + 3], cover * 255);
      }
    }
  }
  c.putImageData(px, 0, 0);
  return el;
}

/** What it says underneath, if you look. */
function small(c: CanvasRenderingContext2D) {
  c.save();
  c.scale(K, K);
  c.textAlign = "center";
  c.font = '19px "Fell SC"';
  c.letterSpacing = "1.6px";
  c.fillStyle = "#3a0d0d";
  c.fillText("the real one. sold out.", W / 2 + 1.7, 207);
  c.fillStyle = "#e2b767";
  c.fillText("the real one. sold out.", W / 2 + 0.8, 205.6);
  // A rule each side that doesn't quite reach.
  for (const m of [-1, 1]) {
    const g = c.createLinearGradient(W / 2 + m * 170, 0, W / 2 + m * 300, 0);
    g.addColorStop(0, "rgb(226 183 103 / 0.95)");
    g.addColorStop(1, "rgb(226 183 103 / 0)");
    c.fillStyle = g;
    c.fill(new Path2D(`M${W / 2 + m * 172} 200.2 L${W / 2 + m * 300} 199.2 L${W / 2 + m * 300} 200 L${W / 2 + m * 172} 201.4 Z`));
    c.fillStyle = "#e2b767";
    c.save();
    c.translate(W / 2 + m * 166, 200.7);
    c.rotate(Math.PI / 4);
    c.fillRect(-2.2, -2.2, 4.4, 4.4);
    c.restore();
  }
  c.restore();
}

/** The rest of the budget. */
function label(c: CanvasRenderingContext2D) {
  const [w, h] = [262, 62];
  c.save();
  c.translate(9, 8);
  const torn = new Path2D();
  for (let i = 0; i <= 60; i++) torn.lineTo((i / 60) * w, 0.6 + hash(i, 3) * 0.7);
  for (let i = 0; i <= 26; i++) torn.lineTo(w - 1 - fbm(i / 3, 4) * 7 - hash(i, 5) * 1.1, (i / 26) * h);
  for (let i = 60; i >= 0; i--) torn.lineTo((i / 60) * w, h - 0.6 - hash(i, 6) * 0.7);
  for (let i = 26; i >= 0; i--) torn.lineTo(1 + fbm(i / 3, 14) * 7 + hash(i, 9) * 1.1, (i / 26) * h);
  torn.closePath();
  c.save();
  c.shadowColor = "rgb(0 0 0 / 0.65)";
  c.shadowBlur = 22;
  c.shadowOffsetY = 14;
  c.fillStyle = "#c39a62";
  c.fill(torn);
  c.restore();
  c.save();
  c.clip(torn);
  c.drawImage(paper(w, h, { tone: [214, 172, 114], seed: 5, k: 2.5, rough: 1.5, creases: [{ x: w * 0.62, y: h / 2, a: 1.46 }] }), 0, 0, w, h);
  // Parcel paper's got lines in it.
  c.strokeStyle = "rgb(110 66 22 / 0.1)";
  c.lineWidth = 0.7;
  for (let x = 2; x < w; x += 3.4) {
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x + 0.6, h);
    c.stroke();
  }
  c.restore();
  pressed(c, w, h, 0.34, 6, (g) => {
    g.fillStyle = "#221510";
    g.translate(w / 2 + 3, h / 2 + 18);
    g.rotate(-0.018);
    g.textAlign = "center";
    g.font = '58px "Marker"';
    g.fillText("at home", 0, 0);
    // One go underneath, and then another go.
    g.strokeStyle = "#221510";
    g.lineCap = "round";
    g.lineWidth = 2.4;
    g.stroke(new Path2D("M-66 9 C-30 5.4 30 4.6 78 7.4 M66 8 C40 9.6 10 9.4 -18 11.6"));
  });
  sellotape(c, 2, 14, 42, 17, -0.62, 3);
  sellotape(c, w - 4, 12, 40, 17, 0.55, 8);
  c.restore();
}

export function Title() {
  const box = useRef<HTMLHeadingElement>(null);
  const [off, setOff] = useState(false);
  useEffect(() => {
    let gone = false;
    let stop = () => {};
    const root = box.current!;
    const [sign, snow, tag] = [...root.querySelectorAll("canvas")];
    Promise.all(['700 80px "Sign"', '40px "Marker"', '20px "Fell SC"'].map((f) => document.fonts.load(f, "HEDWIGat home"))).then(async () => {
      // One job at a time, and the page gets to move between them.
      const turn = () => new Promise<void>((go) => line(go, root));
      await turn();
      if (gone) return;
      const c = sign.getContext("2d")!;
      [sign.width, sign.height] = [W * K, H * K];
      const mask = letters();
      await turn();
      if (gone) return;
      small(c);
      const full = await gild(c, mask, turn);
      if (gone) return;
      await turn();
      if (gone) return;
      const t = tag.getContext("2d")!;
      [tag.width, tag.height] = [280 * K, 92 * K];
      t.scale(K, K);
      label(t);
      await turn();
      if (gone) return;
      const lying = settle(full, sign.width, sign.height);
      const s = snow.getContext("2d")!;
      [snow.width, snow.height] = [W * K, (H + 70) * K];
      root.dataset.up = "";
      // It comes off if you run your hand along it.
      const COL = 5 * K;
      const n = Math.ceil(snow.width / COL);
      const lies = new Float32Array(n).fill(1);
      const deep = lying.getContext("2d")!.getImageData(0, 0, lying.width, lying.height).data;
      const fall = new Powder(K);
      const paint = () => {
        s.clearRect(0, 0, snow.width, snow.height);
        for (let i = 0; i < n; i++) {
          const g = (lies[Math.max(0, i - 1)] + lies[i] * 2 + lies[Math.min(n - 1, i + 1)]) / 4;
          if (g < 0.03) continue;
          s.globalAlpha = sat(g * 1.2);
          s.drawImage(lying, i * COL, 0, COL, lying.height, i * COL, 0, COL, lying.height);
        }
        s.globalAlpha = 1;
        fall.draw(s);
      };
      const run = loop(snow, (_, dt) => {
        for (let i = 0; i < n; i++) if (lies[i] < 1) lies[i] = Math.min(1, lies[i] + dt * 0.09);
        fall.step(dt);
        paint();
        return fall.busy || lies.some((l) => l < 1);
      });
      paint();
      const move = (e: PointerEvent) => {
        if (calm()) return;
        const r = snow.getBoundingClientRect();
        const [x, y] = [((e.clientX - r.left) / r.width) * snow.width, ((e.clientY - r.top) / r.height) * snow.height];
        let fell = false;
        for (let i = Math.max(0, Math.floor(x / COL) - 3); i <= Math.min(n - 1, x / COL + 3); i++) {
          if (lies[i] < 0.5) continue;
          // Only what's within reach.
          let hit = false;
          let last = -999;
          for (let q = Math.max(0, Math.floor(y - 34 * K)); q < Math.min(lying.height, y + 34 * K); q += 3) {
            const at = (q * lying.width + Math.min(lying.width - 1, Math.floor((i + 0.5) * COL))) * 4 + 3;
            if (deep[at] < 90) continue;
            hit = true;
            // A run of it down this column is one lump, however deep.
            if (q > last + 9 * K) {
              const x = ((i + 0.5) * COL) / K;
              if (Math.random() < 0.55) fall.drop(x, q / K + 3, 11, 7, Math.sign(e.movementX) * 0.7, Math.random() * 0.05);
              fall.dust(x, q / K, 3, 8, 30, e.movementX * 4);
            }
            last = q;
          }
          if (!hit) continue;
          lies[i] = 0;
          fell = true;
        }
        if (!fell) return;
        hush(1100, 0.03, 0.16);
        run.wake();
      };
      root.addEventListener("pointermove", move);
      stop = () => {
        run.stop();
        root.removeEventListener("pointermove", move);
      };
    });
    return () => {
      gone = true;
      stop();
    };
  }, []);
  useEffect(() => {
    if (!off) return;
    const t = window.setTimeout(() => setOff(false), 3600);
    return () => clearTimeout(t);
  }, [off]);
  return (
    <h1 ref={box} className="eve-title" data-off={off || undefined}>
      <span className="sr-only">Hedwig at Home</span>
      <canvas aria-hidden className="is-sign" />
      <canvas aria-hidden className="is-snow" />
      <button
        type="button"
        aria-label="A label, taped over something"
        onClick={() => {
          if (off) return;
          setOff(true);
          hush(2400, 0.09, 0.32);
          find("label");
        }}
      >
        <canvas aria-hidden />
      </button>
      <span role="status" className="sr-only">
        {off ? "Underneath it says: the real one. Sold out." : ""}
      </span>
    </h1>
  );
}
