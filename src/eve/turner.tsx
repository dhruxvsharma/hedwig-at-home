import { useEffect, useRef, useState } from "react";
import { fbm, hash, line, sat } from "./eve";
import { sheet, TAU, type C } from "./light";
import { air, calm, find, hush, loop, ping } from "./store";

/* Back to the top of the page, by the usual method. One turn an hour; it takes three. */

const [W, H] = [260, 390];
const [OUT, IN] = [78, 57];
const MID = 254;
const K = 3;

/** Flat gold, hand finished. It's been round a neck, so it's smooth where it's been touched and dirty where it hasn't. */
function face(r: number, wide: number, dress: (g: C) => void) {
  const size = Math.ceil((r + wide / 2 + 3) * 2);
  const el = sheet(size * K, size * K);
  const g = el.getContext("2d")!;
  const px = g.createImageData(el.width, el.height);
  const [ri, ro] = [r - wide / 2, r + wide / 2];
  // Whatever's cut into it: drawn once in white, then used to push the surface down.
  const cut = sheet(el.width, el.height);
  const cg = cut.getContext("2d", { willReadFrequently: true })!;
  cg.scale(K, K);
  cg.translate(size / 2, size / 2);
  cg.fillStyle = cg.strokeStyle = "#fff";
  dress(cg);
  const deep = cg.getImageData(0, 0, cut.width, cut.height).data;
  const at = (x: number, y: number) => deep[(y * el.width + x) * 4 + 3] / 255;
  for (let y = 1, i = el.width * 4; y < el.height - 1; y++)
    for (let x = 0; x < el.width; x++, i += 4) {
      const [u, v] = [(x + 0.5) / K - size / 2, (y + 0.5) / K - size / 2];
      const d = Math.hypot(u, v);
      const a = sat((ro - d) * K + 0.5) * sat((d - ri) * K + 0.5);
      if (!a) continue;
      const q = Math.atan2(v, u);
      // A raised lip on both edges, with the light coming from up and to the left.
      const e = Math.min(ro - d, d - ri);
      const lip = Math.exp(-(((e - 0.9) / 0.6) ** 2)) * (d > r ? 1 : -1) * Math.cos(q + 2.2);
      const groove = Math.exp(-(((e - 1.9) / 0.45) ** 2));
      const push = x > 0 && x < el.width - 1 ? at(x - 1, y - 1) - at(x + 1, y + 1) : 0;
      const brushed = (fbm(d * 2.6, q * 3 + 9) - 0.5) * 0.13;
      const worn = (fbm(u / 9 + 4, v / 9) - 0.5) * 0.24;
      const nick = hash(Math.floor(q * 90), Math.floor(d)) > 0.985 ? -0.1 : 0;
      const sweep = Math.max(0, Math.cos(2 * (q + 2.1))) ** 4 * 0.3 - Math.max(0, Math.cos(2 * (q + 0.55))) ** 3 * 0.13;
      const dirt = groove * 0.32 + at(x, y) * 0.5;
      const l = sat(0.6 + lip * 0.34 + sweep + brushed + worn + nick - dirt + push * 0.42);
      // Brown in the holes, yellow on the flat, nearly white where it catches.
      const [lo, hi] = [sat(l * 1.7), sat((l - 0.6) * 2.5)];
      px.data[i] = 38 + lo * 178 + hi * 39;
      px.data[i + 1] = 21 + lo * 137 + hi * 84;
      px.data[i + 2] = 6 + lo * 66 + hi * 132;
      px.data[i + 3] = 255 * a;
    }
  g.putImageData(px, 0, 0);
  // The side of it, for when it's edge on: the same shape, all one colour.
  const side = sheet(el.width, el.height);
  const s = side.getContext("2d")!;
  s.drawImage(el, 0, 0);
  s.globalCompositeOperation = "source-in";
  const b = s.createLinearGradient(0, 0, 0, el.height);
  b.addColorStop(0, "#c08d3e");
  b.addColorStop(0.3, "#7d551c");
  b.addColorStop(0.6, "#b98636");
  b.addColorStop(1, "#4c300e");
  s.fillStyle = b;
  s.fillRect(0, 0, el.width, el.height);
  return { el, side, size };
}

const SAYS = "ONE FOR THE HOUR ✦ TWO FOR THE TOAST ✦ THREE AND YOU’RE BACK ✦ DON’T MEET YOURSELF ✦ ";
const outer = () =>
  face(OUT, 13.5, (g) => {
    g.font = '700 7.4px "Bona", serif';
    g.textAlign = "center";
    g.textBaseline = "middle";
    const wide = [...SAYS].map((ch) => g.measureText(ch).width + 0.55);
    const all = wide.reduce((n, w) => n + w, 0);
    let q = -Math.PI * 0.75;
    [...SAYS].forEach((ch, i) => {
      const step = (wide[i] / all) * TAU;
      g.save();
      g.rotate(q + step / 2);
      g.translate(0, -OUT + 0.2);
      g.fillText(ch, 0, 0);
      g.restore();
      q += step;
    });
  });
const inner = () =>
  face(IN, 9, (g) => {
    for (let i = 0; i < 72; i++) {
      const long = i % 6 ? 1.1 : 2.3;
      g.save();
      g.rotate((i / 72) * TAU);
      g.fillRect(-0.24, -IN - long, i % 6 ? 0.48 : 0.75, long * 2);
      if (i % 18 === 9) {
        g.beginPath();
        for (let n = 0; n < 10; n++) {
          const [a, r] = [(n / 10) * TAU, n % 2 ? 0.9 : 2.4];
          g.lineTo(Math.sin(a) * r, -IN - Math.cos(a) * r);
        }
        g.fill();
      }
      g.restore();
    }
  });

const BRASS: [number, string][] = [[0, "#3d270c"], [0.16, "#a87c33"], [0.34, "#fff3cb"], [0.46, "#e2b659"], [0.72, "#8d6223"], [0.9, "#c79a4a"], [1, "#3a240a"]];
const WALNUT: [number, string][] = [[0, "#170b06"], [0.16, "#54301c"], [0.3, "#94603c"], [0.44, "#7a482a"], [0.72, "#472716"], [1, "#120804"]];
const across = (c: C, x0: number, x1: number, stops: [number, string][]) => {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
};

/** The peg it lives on. Same wood as the hourglass, and the same person on the lathe. */
function peg() {
  const el = sheet(W * K, 74 * K);
  const c = el.getContext("2d")!;
  c.scale(K, K);
  c.translate(W / 2, 0);
  const plate = new Path2D("M-29 7 C-22 7 -20 2 -13 2 L13 2 C20 2 22 7 29 7 L29 39 C22 39 20 46 0 46 C-20 46 -22 39 -29 39 Z");
  c.save();
  c.shadowColor = "rgb(0 0 0 / 0.7)";
  c.shadowBlur = 10 * K;
  c.shadowOffsetY = 5 * K;
  c.fillStyle = "#3d2114";
  c.fill(plate);
  c.restore();
  c.save();
  c.clip(plate);
  for (let y = 0; y < 48; y += 0.34)
    for (let x = -30; x < 30; x += 2) {
      const n = fbm(x / 34 + 3, y / 1.7 + Math.sin(x / 15) * 0.6);
      const l = 0.55 + (n - 0.5) * 1.3 + (0.36 - y / 130);
      c.fillStyle = `rgb(${96 * l + 20} ${53 * l + 9} ${29 * l + 5})`;
      c.fillRect(x, y, 2.1, 0.4);
    }
  c.lineWidth = 2.4;
  c.strokeStyle = "rgb(12 5 2 / 0.55)";
  c.stroke(plate);
  c.translate(0.5, 0.9);
  c.lineWidth = 0.9;
  c.strokeStyle = "rgb(255 204 150 / 0.32)";
  c.stroke(plate);
  c.restore();
  for (const x of [-20, 20]) {
    const g = c.createRadialGradient(x - 0.9, 21.8, 0, x, 23, 3);
    g.addColorStop(0, "#fff0c0");
    g.addColorStop(0.5, "#c08f3f");
    g.addColorStop(1, "#4a2f0e");
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, 23, 2.7, 0, TAU);
    c.fill();
    c.strokeStyle = "rgb(40 20 4 / 0.9)";
    c.lineWidth = 0.7;
    c.beginPath();
    c.moveTo(x - 1.9, 23 + (x > 0 ? 0.9 : -1));
    c.lineTo(x + 1.9, 23 - (x > 0 ? 0.9 : -1));
    c.stroke();
  }
  return el;
}

/** Lies on top of the chain, so the chain's on it. */
const hook = (c: C) => {
  c.save();
  c.shadowColor = "rgb(0 0 0 / 0.65)";
  c.shadowBlur = 5;
  c.shadowOffsetY = 3;
  for (const [w, colour] of [[6.4, "#3a240a"], [5, "#a87a32"], [2.4, "#e8c06a"], [0.9, "#fff5d2"]] as const) {
    c.strokeStyle = colour;
    c.lineWidth = w;
    c.lineCap = "round";
    c.stroke(new Path2D(w > 3 ? "M0 17 L0 33 C0 43 13 43 13.4 33.4" : "M-0.8 18 L-0.8 33 C-0.4 41 12 42 12.6 33.6"));
    c.shadowColor = "transparent";
  }
  const g = c.createRadialGradient(-1.6, 14.4, 0, 0, 16, 6.4);
  for (const [at, colour] of [[0, "#fff6d6"], [0.35, "#dcae50"], [1, "#4e330f"]] as const) g.addColorStop(at, colour);
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 16, 5.6, 0, TAU);
  c.fill();
  c.restore();
};

type Ring = ReturnType<typeof face>;
/** Half a ring. It's thick, so it's drawn as a stack of itself, a hair further along each time. */
const half = (c: C, r: Ring, a: number, near: boolean, upright: boolean, thick: number) => {
  const [f, s] = [Math.cos(a), Math.sin(a)];
  c.save();
  if (!upright) c.rotate(Math.PI / 2);
  // Which side's nearer you depends which way it's come round.
  const right = near === s > 0;
  const big = r.size;
  c.beginPath();
  c.rect(right ? -0.4 : -big, -big, big + 0.4, big * 2);
  c.clip();
  const flat = Math.max(0.012, Math.abs(f));
  const put = (im: HTMLCanvasElement, shift: number) => c.drawImage(im, (-big / 2) * flat + shift, -big / 2, big * flat, big);
  const deep = thick * s * Math.sign(f || 1);
  const n = Math.max(2, Math.ceil(Math.abs(deep) * 2.4));
  for (let i = 0; i < n; i++) put(r.side, -deep / 2 + (i / n) * deep);
  c.save();
  if (f < 0) c.scale(-1, 1);
  put(r.el, f < 0 ? -deep / 2 : deep / 2);
  c.restore();
  c.restore();
};

export function Turner() {
  const ref = useRef<HTMLButtonElement>(null);
  const spin = useRef<(turns: number) => void>(() => {});
  const nudge = useRef<(by: number) => void>(() => {});
  const [turns, setTurns] = useState(0);
  const busy = useRef(false);
  useEffect(() => {
    const el = ref.current!.querySelector("canvas")!;
    const k = Math.min(3, (devicePixelRatio || 1) * 1.5);
    const c = el.getContext("2d")!;
    const still = calm();
    const s = { o: 0.5, ov: 0, a: 0.32, to: 0.32, sand: 0.35, lean: 0, lv: 0, up: true };
    let art: { outer: Ring; inner: Ring; peg: HTMLCanvasElement } | null = null;
    spin.current = (n) => {
      s.to += n * Math.PI;
      s.ov += n * 3.4;
      s.lv = Math.max(-1, Math.min(1, s.lv + 0.7));
    };
    nudge.current = (by) => {
      s.ov = Math.max(-7, Math.min(7, s.ov + by * 0.05));
      s.lv = Math.max(-1, Math.min(1, s.lv + by * 0.004));
    };
    const GLASS = new Path2D("M-15.5 -29 C-17.5 -14 -6 -8.5 -1.9 -1.6 L-1.9 1.6 C-6 8.5 -17.5 14 -15.5 29 L15.5 29 C17.5 14 6 8.5 1.9 1.6 L1.9 -1.6 C6 -8.5 17.5 -14 15.5 -29 Z");
    /** Tipped end over end by the ring it's fixed to. */
    const glass = (a: number, moving: number, t: number) => {
      const f = Math.cos(a);
      const tall = Math.max(0.05, Math.abs(f));
      const over = Math.abs(Math.sin(a));
      const top = f > 0 ? 1 - s.sand : s.sand;
      c.save();
      c.save();
      c.scale(1, tall);
      const dark = c.createLinearGradient(-17, 0, 17, 0);
      dark.addColorStop(0, "rgb(255 238 206 / 0.2)");
      dark.addColorStop(0.3, "rgb(24 15 10 / 0.5)");
      dark.addColorStop(0.75, "rgb(12 7 4 / 0.55)");
      dark.addColorStop(1, "rgb(255 238 206 / 0.16)");
      c.fillStyle = dark;
      c.fill(GLASS);
      c.save();
      c.clip(GLASS);
      const sand = c.createLinearGradient(-15, 0, 15, 0);
      sand.addColorStop(0, "#8a5a22");
      sand.addColorStop(0.35, "#f6d894");
      sand.addColorStop(0.62, "#dca955");
      sand.addColorStop(1, "#7a4d1b");
      c.fillStyle = sand;
      // What's left up there has a dip in it; what's come down is a hill.
      const y0 = -4 - 22 * top ** 0.72;
      c.beginPath();
      c.moveTo(-17, y0 - 1);
      c.quadraticCurveTo(0, y0 + 5 * sat(top * 3), 17, y0 - 1);
      c.lineTo(17, 0);
      c.lineTo(-17, 0);
      c.fill();
      const y1 = 29 - 20 * (1 - top) ** 0.8;
      c.beginPath();
      c.moveTo(-18, 30);
      c.lineTo(-18, y1 + 5);
      c.quadraticCurveTo(-5, y1 + 2, 0, y1 - 2.4);
      c.quadraticCurveTo(5, y1 + 2, 18, y1 + 5);
      c.lineTo(18, 30);
      c.fill();
      if (tall > 0.75 && !moving && top > 0.02) c.fillRect(-0.5, -3, 1, y1 + 2);
      // It's grit, not custard.
      for (let i = 0; i < 90; i++) {
        const [gx, gy] = [(hash(i, 1) - 0.5) * 32, i % 2 ? y0 + 1 + hash(i, 2) * 24 : y1 + 1 + hash(i, 3) * 22];
        if (i % 2 && gy > -1) continue;
        c.fillStyle = i % 3 ? "rgb(110 66 18 / 0.45)" : "rgb(255 246 214 / 0.7)";
        c.fillRect(gx, gy, 0.6, 0.6);
      }
      const edge = c.createLinearGradient(-17, 0, 17, 0);
      edge.addColorStop(0, "rgb(20 10 4 / 0.55)");
      edge.addColorStop(0.24, "rgb(20 10 4 / 0)");
      edge.addColorStop(0.74, "rgb(20 10 4 / 0.05)");
      edge.addColorStop(1, "rgb(20 10 4 / 0.6)");
      c.fillStyle = edge;
      c.fillRect(-18, -30, 36, 60);
      c.restore();
      c.strokeStyle = "rgb(255 243 222 / 0.75)";
      c.lineWidth = 0.8;
      c.stroke(GLASS);
      c.fillStyle = "rgb(255 252 244 / 0.62)";
      c.fill(new Path2D("M-11.6 -25 C-12.6 -18 -9.6 -13 -6.6 -9.8 C-8 -14 -9.2 -19 -8.6 -25 Z M-11.8 25 C-12.4 20 -10.6 15.4 -8.4 12.6 C-9.6 17 -9.6 21 -9 25 Z"));
      c.restore();
      // Turned caps. Tip it, and you see the tops of them.
      const ends = [-1, 1].map((e) => ({ e, y: e * 31 * tall })).sort((p, q) => (f * Math.sin(a) > 0 ? q.e - p.e : p.e - q.e));
      for (const { e, y } of ends) {
        const dish = 18.5 * over * 0.9;
        for (const [r, dy, h] of [[16, -e * 2.4, 2.4], [19, 0, 3.6]] as const) {
          c.fillStyle = across(c, -r, r, BRASS);
          c.beginPath();
          c.ellipse(0, y + dy * tall + (h * tall) / 2, r, Math.max(0.4, (dish * r) / 18.5), 0, 0, Math.PI);
          c.ellipse(0, y + dy * tall - (h * tall) / 2, r, Math.max(0.4, (dish * r) / 18.5), 0, Math.PI, TAU);
          c.fill();
          c.strokeStyle = "rgb(44 24 4 / 0.55)";
          c.lineWidth = 0.6;
          c.stroke();
        }
        if (dish > 1.4) {
          c.fillStyle = "rgb(255 236 180 / 0.35)";
          c.beginPath();
          c.ellipse(0, y - 1.6 * tall, 15, dish * 0.78, 0, 0, TAU);
          c.fill();
        }
      }
      for (const x of [-17.2, 17.2]) {
        c.fillStyle = across(c, x - 1.3, x + 1.3, BRASS);
        c.fillRect(x - 1.1, -30 * tall, 2.2, 60 * tall);
      }
      // A bit of light in the sand when it's going.
      if (moving) {
        c.globalCompositeOperation = "lighter";
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 46);
        g.addColorStop(0, `rgb(255 214 130 / ${0.5 * moving * (0.9 + 0.1 * Math.sin(t / 40))})`);
        g.addColorStop(1, "rgb(255 214 130 / 0)");
        c.fillStyle = g;
        c.fillRect(-46, -46, 92, 92);
      }
      c.restore();
    };
    const chain = (lean: number) => {
      // Two falls of it off the hook, meeting at the top of the ring. Links: one flat, one edge on, all the way.
      const from = [6.4, 39];
      const [arm, hang] = [-2.88, MID - 138];
      const to = [6.4 + arm * Math.cos(lean) - hang * Math.sin(lean), 38 + arm * Math.sin(lean) + hang * Math.cos(lean)];
      for (const side of [-1, 1]) {
        const n = 27;
        let last = [0, 0];
        for (let i = 0; i <= n; i++) {
          const u = i / n;
          const belly = Math.sin(Math.PI * u ** 0.8) * 15 * side + (1 - u) * side * 3.4;
          const p = [from[0] + (to[0] - from[0]) * u + belly, from[1] + (to[1] - from[1]) * u + (i ? 0 : -1)];
          if (i) {
            c.save();
            c.translate((p[0] + last[0]) / 2, (p[1] + last[1]) / 2);
            c.rotate(Math.atan2(p[1] - last[1], p[0] - last[0]) - Math.PI / 2);
            const flat = i % 2;
            for (const [w, colour, dx] of [[1.9, "#2b1806", 0.35], [1.25, "#b78536", 0], [0.5, "#ffedbb", -0.35]] as const) {
              c.strokeStyle = colour;
              c.lineWidth = w;
              c.beginPath();
              c.ellipse(dx, 0, flat ? 1.75 : 0.35, 3.1, 0, 0, TAU);
              c.stroke();
            }
            c.restore();
          }
          last = p;
        }
      }
    };
    const draw = (t: number) => {
      if (el.width !== Math.round(W * k)) [el.width, el.height] = [Math.round(W * k), Math.round(H * k)];
      if (!art) return;
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, W, H);
      c.drawImage(art.peg, 0, 0, W, 74);
      c.translate(W / 2, 0);
      const go = Math.min(1, Math.abs(s.to - s.a) / 1.4);
      chain(s.lean);
      hook(c);
      c.translate(6.4, 38);
      c.rotate(s.lean);
      c.translate(-6.4, MID - 38);
      c.translate(6.4 * 0.55, 0);
      const halo = c.createRadialGradient(0, 0, 0, 0, 0, 124);
      halo.addColorStop(0, `rgb(255 200 110 / ${0.13 + go * 0.2})`);
      halo.addColorStop(1, "rgb(255 200 110 / 0)");
      c.fillStyle = halo;
      c.fillRect(-124, -124, 248, 248);
      // Its fob: a loop, a bead, and the pin the big ring turns on.
      c.strokeStyle = "#8a5f22";
      c.lineWidth = 2.6;
      c.beginPath();
      c.arc(0, -98, 4.4, 0, TAU);
      c.stroke();
      c.strokeStyle = "#ffe5a4";
      c.lineWidth = 0.8;
      c.stroke();
      const bead = (x: number, y: number, r: number) => {
        const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r);
        for (const [at, colour] of [[0, "#fffbe6"], [0.3, "#eac068"], [0.75, "#94672a"], [1, "#3f280b"]] as const) g.addColorStop(at, colour);
        c.fillStyle = g;
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        c.fill();
      };
      half(c, art.outer, s.o, false, true, 5);
      half(c, art.inner, s.a, false, false, 4);
      glass(s.a, go, t);
      half(c, art.inner, s.a, true, false, 4);
      for (const x of [-1, 1]) bead(x * (IN + 6.6), 0, 3.2);
      half(c, art.outer, s.o, true, true, 5);
      bead(0, -OUT - 9, 4.4);
      bead(0, OUT + 9.4, 4.4);
      bead(0, OUT + 15.4, 2.3);
    };
    const run = loop(el, (t, dt) => {
      if (!art) return false;
      // It never quite stops.
      const rest = 0.5 + Math.sin(t / 2900) * 0.16;
      const near = rest + Math.round((s.o - rest) / Math.PI) * Math.PI;
      s.ov += ((near - s.o) * 5 * Math.max(0, 1 - Math.abs(s.ov) / 3) - s.ov * 1.3) * dt;
      s.o += s.ov * dt;
      s.a += (s.to - s.a) * Math.min(1, dt * 3);
      if (Math.abs(s.to - s.a) < 0.1) s.sand = Math.cos(s.a) > 0 ? Math.min(1, s.sand + dt / 50) : Math.max(0, s.sand - dt / 50);
      s.lv += (-15 * s.lean - 0.9 * s.lv + air.wind * 0.16) * dt;
      s.lean = Math.max(-0.13, Math.min(0.13, s.lean + s.lv * dt));
      draw(t);
      return !still;
    });
    // Cut when you're nearly there, and not before.
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        document.fonts.load('700 7px "Bona"').then(() => {
          line(() => {
            const a = outer();
            line(() => {
              const b = inner();
              line(() => {
                art = { outer: a, inner: b, peg: peg() };
                draw(performance.now());
                run.wake();
              }, el);
            }, el);
          }, el);
        });
      },
      { rootMargin: "900px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      run.stop();
    };
  }, []);
  const turn = () => {
    if (busy.current) return;
    const n = turns + 1;
    setTurns(n);
    spin.current(1);
    [0, 90, 180, 270].forEach((ms) => window.setTimeout(() => ping(2600 + n * 260, 0.014, 0.08), ms));
    if (n < 3) return;
    busy.current = true;
    find("turner");
    window.setTimeout(() => {
      const from = scrollY;
      const done = () => {
        air.flow = 1;
        busy.current = false;
        setTurns(0);
      };
      if (calm()) return scrollTo(0, 0), done();
      // Everything goes back the way it came. The snow too.
      air.flow = -6;
      hush(700, 0.08, 1.9);
      spin.current(-5);
      const long = 1500 + Math.min(1500, from / 6);
      const t0 = performance.now();
      const step = (t: number) => {
        const u = Math.min(1, (t - t0) / long);
        const e = u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2;
        scrollTo({ top: from * (1 - e), behavior: "instant" });
        air.flow = -6 * (1 - u) ** 0.5;
        if (u < 1) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    }, 650);
  };
  return (
    <button ref={ref} type="button" className="eve-turner" onClick={turn} onPointerMove={(e) => nudge.current(e.movementX)} aria-label="Back to the top, in three turns">
      <canvas aria-hidden />
      <span>
        <b>{["Back to the top", "Two more", "And one", "Hold on"][turns]}</b>
        <i>{["three turns should do it", "keep going", "mind who you meet", "here we go"][turns]}</i>
      </span>
    </button>
  );
}
