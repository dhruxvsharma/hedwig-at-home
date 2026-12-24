import { useEffect, useRef, useState } from "react";
import { fbm, sat } from "./eve";
import { calm, find, hush, loop } from "./store";

/* The sort of map that shows you feet, and whose they are, or whose they say they are. */

type Kind = "shoe" | "cat" | "point" | "trainer" | "rat";
type Walker = { name: string; kind: Kind; long: number; pace: number; wide: number; size: number; says: string; three?: boolean; bolts: Kind; dash: number };
const WALKERS: Walker[] = [
  { name: "Definitely Not a Rat", kind: "shoe", long: 19, pace: 430, wide: 6.4, size: 0.95, says: "it was the rat. it’s always the rat", bolts: "rat", dash: 12 },
  { name: "Mrs Norrice, a Cat", kind: "cat", long: 11, pace: 250, wide: 2.6, size: 0.82, says: "she’s gone to tell him", bolts: "cat", dash: 20 },
  { name: "Nobody, Under a Cloak", kind: "shoe", long: 13, pace: 520, wide: 5, size: 0.74, says: "there were three of them under there", three: true, bolts: "shoe", dash: 19 },
  { name: "Professor Snipe", kind: "point", long: 25, pace: 470, wide: 5.4, size: 1, says: "ten points from you, for staring", bolts: "point", dash: 25 },
  { name: "You, Still Scrolling", kind: "trainer", long: 18, pace: 440, wide: 6.6, size: 0.92, says: "caught you", bolts: "trainer", dash: 21 },
];

const SHAPES: Record<Kind, { body: string; cut?: string; w?: number }> = {
  shoe: {
    body: "M-0.6 -10.4 C-4 -10.4 -5 -6.6 -4.6 -2.8 C-4.3 -0.4 -3.4 1.2 -3 2.8 L2.6 2.8 C2.8 1.2 3.9 -0.8 4 -3.8 C4.1 -7.6 2.6 -10.4 -0.6 -10.4 Z M-2.95 4.2 L2.6 4.2 C3.2 7.4 2.5 10.3 -0.1 10.3 C-2.8 10.3 -3.5 7.4 -2.95 4.2 Z",
    cut: "M-3.6 -7 L2.8 -7 M-4 -5 L3.2 -5 M-4 -3 L3.3 -3 M-3.4 -1 L2.8 -1 M-2 6.4 L1.8 6.4 M-1.8 8.2 L1.6 8.2",
  },
  point: {
    body: "M0.4 -12.6 C-2.6 -10.4 -4 -7 -3.8 -3.4 C-3.6 -1 -2.6 0.8 -2.3 2.6 L2 2.6 C2.2 0.8 3.4 -1 3.5 -4 C3.6 -7.4 2.4 -10.6 0.4 -12.6 Z M-2.2 4.6 L1.9 4.6 C2.4 7.4 1.9 9.4 -0.1 9.4 C-2.2 9.4 -2.7 7.4 -2.2 4.6 Z",
    cut: "M0.2 -10 C-1.8 -7.6 -2.4 -4 -1.4 1 M0.6 -9.4 C2 -7 2.2 -3.6 1.2 1",
    w: 0.35,
  },
  trainer: {
    body: "M-0.4 -10.4 C-4.4 -10.6 -5.6 -6.4 -4.9 -2.6 C-4.4 0 -3.3 1.4 -3.3 4 C-3.3 7.6 -3 10.6 0 10.6 C3 10.6 3.4 7.6 3.3 4.4 C3.2 1.4 4.4 -0.4 4.6 -3.8 C4.8 -7.8 3 -10.2 -0.4 -10.4 Z",
    cut: "M-5 -7.4 l1.6 1.2 l1.6 -1.2 l1.6 1.2 l1.6 -1.2 l1.6 1.2 l1.6 -1.2 M-5 -4.8 l1.6 1.2 l1.6 -1.2 l1.6 1.2 l1.6 -1.2 l1.6 1.2 l1.6 -1.2 M-4.4 -2.2 l1.6 1.2 l1.6 -1.2 l1.6 1.2 l1.6 -1.2 l1.6 1.2 M-3.4 3.6 l1.6 1.2 l1.6 -1.2 l1.6 1.2 l1.6 -1.2 M-3.4 6 l1.6 1.2 l1.6 -1.2 l1.6 1.2 l1.6 -1.2",
  },
  cat: { body: "M0 0.6 C1.4 0.6 1.9 1.8 3 2.7 C3.9 3.6 3.3 5.4 1.8 5.1 C0.9 4.9 0.5 4.6 0 4.6 C-0.5 4.6 -0.9 4.9 -1.8 5.1 C-3.3 5.4 -3.9 3.6 -3 2.7 C-1.9 1.8 -1.4 0.6 0 0.6 Z M-3.5 -1 a1.05 1.6 -18 1 0 0.01 0 Z M-1.3 -3.4 a1.1 1.75 -5 1 0 0.01 0 Z M1.3 -3.4 a1.1 1.75 5 1 0 0.01 0 Z M3.5 -1 a1.05 1.6 18 1 0 0.01 0 Z" },
  rat: { body: "M0 1.2 C1.5 1.2 2 2.8 1.1 3.9 C0.5 4.6 -0.5 4.6 -1.1 3.9 C-2 2.8 -1.5 1.2 0 1.2 Z M-1.3 1.6 L-4.3 0.2 L-4 -0.6 L-0.9 1 Z M-0.9 1.1 L-2.9 -2.6 L-2.1 -2.9 L-0.3 0.9 Z M-0.35 0.9 L-0.45 -3.8 L0.45 -3.8 L0.35 0.9 Z M0.3 0.9 L2.1 -2.9 L2.9 -2.6 L0.9 1.1 Z M0.9 1 L4 -0.6 L4.3 0.2 L1.3 1.6 Z" },
};
const STAGES = 7;
const [PW, PH, PK] = [18, 30, 4];
/** Each print, wet, and then in stages of not being there. */
const printsOf = (kind: Kind) => {
  const { body, cut, w = 0.6 } = SHAPES[kind];
  const wet = document.createElement("canvas");
  [wet.width, wet.height] = [PW * PK, PH * PK];
  const g = wet.getContext("2d", { willReadFrequently: true })!;
  g.scale(PK, PK);
  g.translate(PW / 2, PH / 2);
  const p = new Path2D(body);
  g.globalAlpha = 0.74;
  g.fillStyle = "#d3a860";
  g.fill(p);
  g.globalAlpha = 1;
  if (cut) {
    g.globalCompositeOperation = "destination-out";
    g.lineWidth = w;
    g.lineCap = "round";
    g.stroke(new Path2D(cut));
    g.globalCompositeOperation = "source-over";
  }
  // Ink gathers at the edge of anything.
  g.strokeStyle = "#f3cf8a";
  g.lineWidth = 0.62;
  g.stroke(p);
  const src = g.getImageData(0, 0, wet.width, wet.height);
  return Array.from({ length: STAGES }, (_, n) => {
    const el = document.createElement("canvas");
    [el.width, el.height] = [wet.width, wet.height];
    const c = el.getContext("2d")!;
    const px = c.createImageData(wet.width, wet.height);
    const gone = n / (STAGES - 0.4);
    for (let i = 0; i < src.data.length; i += 4) {
      if (!src.data[i + 3]) continue;
      const q = i >> 2;
      const [x, y] = [(q % wet.width) / PK, Math.floor(q / wet.width) / PK];
      const grain = fbm(x / 1.5 + 3, y / 1.5) * 0.75 + fbm(x / 5, y / 5 + 9) * 0.35;
      const keep = sat((grain - 0.18 - gone * 0.62) * 5.5 + 0.25);
      px.data[i] = src.data[i];
      px.data[i + 1] = src.data[i + 1];
      px.data[i + 2] = src.data[i + 2];
      px.data[i + 3] = src.data[i + 3] * keep * (1 - gone * 0.35);
    }
    c.putImageData(px, 0, 0);
    return el;
  });
};

type Banner = { flat: HTMLCanvasElement; tail: HTMLCanvasElement; w: number };
const BH = 26;
const BK = 3;
/** The flat of it. What makes it a ribbon happens later, a slice at a time. */
const banner = (word: string): Banner => {
  const flat = document.createElement("canvas");
  const m = flat.getContext("2d")!;
  m.font = 'italic 19px "Fell"';
  const w = Math.ceil(m.measureText(word).width + 30);
  const cloth = (el: HTMLCanvasElement, wide: number, shape: string, dim: number) => {
    [el.width, el.height] = [wide * BK, BH * BK];
    const c = el.getContext("2d")!;
    c.scale(BK, BK);
    const p = new Path2D(shape);
    const g = c.createLinearGradient(0, 0, 0, BH);
    g.addColorStop(0, `rgb(${240 * dim} ${216 * dim} ${164 * dim})`);
    g.addColorStop(0.5, `rgb(${225 * dim} ${194 * dim} ${136 * dim})`);
    g.addColorStop(1, `rgb(${188 * dim} ${148 * dim} ${90 * dim})`);
    c.fillStyle = g;
    c.fill(p);
    c.save();
    c.clip(p);
    for (let i = 0; i < wide * 7; i++) {
      const [x, y] = [(i * 7.13) % wide, (i * 3.77) % BH];
      c.fillStyle = fbm(x / 6, y / 3) > 0.52 ? "rgb(92 54 18 / 0.13)" : "rgb(255 246 214 / 0.13)";
      c.fillRect(x, y, 1.7, 0.4);
    }
    c.restore();
    c.strokeStyle = "rgb(68 36 12 / 0.85)";
    c.lineWidth = 0.8;
    c.lineJoin = "round";
    c.stroke(p);
    return c;
  };
  const c = cloth(flat, w, `M0.6 1 H${w - 0.6} V${BH - 1} H0.6 Z`, 1);
  c.strokeStyle = "rgb(120 66 24 / 0.6)";
  c.lineWidth = 0.5;
  c.stroke(new Path2D(`M0 3.6 H${w} M0 ${BH - 3.6} H${w}`));
  c.fillStyle = "#3a1c10";
  c.textAlign = "center";
  c.font = 'italic 19px "Fell"';
  c.fillText(word, w / 2, 18.6);
  const tail = document.createElement("canvas");
  const t = cloth(tail, 34, `M0.5 1 H33.4 V${BH - 1} H0.5 L8.6 ${BH / 2} Z`, 0.74);
  t.strokeStyle = "rgb(80 42 14 / 0.6)";
  t.lineWidth = 0.5;
  t.stroke(new Path2D(`M4 3.6 H34 M4 ${BH - 3.6} H34`));
  return { flat, tail, w };
};

export function Prowler() {
  const ref = useRef<HTMLDivElement>(null);
  const bolt = useRef(() => {});
  const [who, setWho] = useState(0);
  const [gone, setGone] = useState(false);
  const at = useRef(0);
  useEffect(() => {
    const box = ref.current!;
    const el = box.querySelector("canvas")!;
    const label = box.querySelector("button")!;
    const c = el.getContext("2d")!;
    const [W, H] = [336, 600];
    const k = 2;
    el.width = W * k;
    el.height = H * k;
    const ink = new Map<Kind, HTMLCanvasElement[]>();
    const stamps = (kind: Kind) => ink.get(kind) ?? ink.set(kind, printsOf(kind)).get(kind)!;
    const flags = new Map<number, Banner>();
    let ready = false;
    document.fonts.load('italic 20px "Fell"').then(() => (ready = true));
    const still = calm();
    // Only as much of the margin as there is. Off the edge of the page is off the edge of the map.
    let room = W;
    const fit = () => {
      room = Math.max(170, Math.min(W, document.documentElement.clientWidth - box.getBoundingClientRect().left - 6));
    };
    fit();
    addEventListener("resize", fit);
    const way = (q: number) => [room / 2 + 10 + (room / 2 - 76) * Math.sin(q) + 22 * Math.sin(q * 2.7 + 1), 318 + 190 * Math.sin(q * 0.63 + 0.6) + 14 * Math.cos(q * 3.1)] as const;
    type Print = { x: number; y: number; a: number; side: number; t: number; size: number; kind: Kind; long: number };
    let prints: Print[] = [];
    let q = 0.4;
    let side = 1;
    let next = 0;
    let runners: { x: number; y: number; a: number; side: number }[] = [];
    let quiet = 0;
    const seen = { x: 150, y: 260, vx: 0, vy: 0, show: 0, lean: 0, hop: 0 };
    const me = () => WALKERS[at.current % WALKERS.length];
    const stride = (long: number) => {
      const [x, y] = way(q);
      let to = q;
      while (Math.hypot(way(to)[0] - x, way(to)[1] - y) < long) to += 0.004;
      q = to;
      const [nx, ny] = way(q);
      return { x: nx, y: ny, a: Math.atan2(ny - y, nx - x) + Math.PI / 2 };
    };
    const put = (x: number, y: number, a: number, s: number, w: Walker, kind: Kind, t: number, long: number) => prints.push({ x: x + Math.cos(a) * s * w.wide, y: y + Math.sin(a) * s * w.wide, a: a + s * (kind === "cat" ? 0.04 : 0.13), side: s, t, size: w.size, kind, long });
    const step = (t: number, age = 0) => {
      side = -side;
      const w = me();
      const p = stride(w.long);
      const [fx, fy] = [Math.sin(p.a), -Math.cos(p.a)];
      if (w.three)
        // One at the front, and two behind who can't keep up.
        [[0, 0], [-19, 10], [-23, -9]].forEach(([back, over], i) => put(p.x + fx * back + Math.cos(p.a) * over, p.y + fy * back + Math.sin(p.a) * over, p.a + Math.sin(q * 9 + i * 2) * 0.16, i % 2 ? -side : side, w, w.kind, t - age + i * 60, 7000));
      else put(p.x, p.y, p.a, side, w, w.kind, t - age, 7000);
      seen.hop = 1;
    };
    const start = performance.now();
    const w0 = me();
    for (let i = 13; i > 0; i--) step(start, i * w0.pace);
    [seen.x, seen.y] = [Math.max(100, Math.min(room - 100, way(q)[0])), way(q)[1] - 52];
    bolt.current = () => {
      const p = prints[prints.length - 1];
      const w = me();
      // Three people run three ways.
      runners = (w.three ? [-0.35, 0.5, 1.25] : [0.5]).map((a, i) => ({ x: p.x, y: p.y, a, side: i % 2 ? 1 : -1 }));
      next = 0;
      setGone(true);
    };
    const run = loop(box, (now, dt) => {
      const t = still ? start : now;
      if (t > next && !document.hidden && !still) {
        const w = me();
        if (runners.length) {
          for (const r of runners) {
            r.a += (Math.random() - 0.5) * (w.bolts === "rat" ? 0.7 : 0.22);
            r.x += Math.cos(r.a) * w.dash;
            r.y += Math.sin(r.a) * w.dash;
            r.side = -r.side;
            put(r.x, r.y, r.a + Math.PI / 2, r.side, { ...w, wide: w.bolts === "rat" ? 2.6 : w.wide }, w.bolts, t, 3000);
          }
          next = t + (w.bolts === "rat" ? 62 : w.bolts === "point" ? 300 : 105);
          runners = runners.filter((r) => r.x < W + 20 && r.y < H + 20 && r.y > -20);
          if (!runners.length) {
            quiet = t + 6200;
            next = quiet;
          }
        } else {
          if (quiet) {
            quiet = 0;
            prints = [];
            at.current++;
            setWho(at.current % WALKERS.length);
            setGone(false);
          }
          step(t);
          // A cat stops, and sits, and looks at you.
          next = t + (Math.random() < (w.kind === "cat" ? 0.11 : 0.06) ? 2300 : me().pace);
        }
      }
      prints = prints.filter((p) => t - p.t < p.long);
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, W, H);
      for (const p of prints) {
        const age = (t - p.t) / 1000;
        if (age < 0) continue;
        const u = age / (p.long / 1000);
        const f = sat((u - 0.22) / 0.78) * (STAGES - 1);
        const set = stamps(p.kind);
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.a);
        // Down on the heel, then the toe.
        const press = sat(age / 0.2);
        c.scale(p.side * p.size, p.size * (0.9 + press * 0.1));
        const n = Math.floor(f);
        const mix = f - n;
        c.globalAlpha = press * (1 - mix) * sat((1 - u) * 5);
        c.drawImage(set[n], -PW / 2, -PH / 2, PW, PH);
        if (n + 1 < STAGES) {
          c.globalAlpha = press * mix * sat((1 - u) * 5);
          c.drawImage(set[n + 1], -PW / 2, -PH / 2, PW, PH);
        }
        c.restore();
      }
      // The name's on a ribbon, and the ribbon's a moment behind whoever it belongs to.
      const id = at.current % WALKERS.length;
      if (ready && !flags.has(id)) flags.set(id, banner(WALKERS[id].name));
      const flag = flags.get(id);
      const half = (flag?.w ?? 150) / 2 + 20;
      const [lx, ly] = way(q);
      const [tx, ty] = [Math.max(half, Math.min(room - half, lx)), ly - 50];
      if (still) [seen.x, seen.y] = [tx, ty];
      else {
        seen.vx += ((tx - seen.x) * 9 - seen.vx * 4.4) * dt;
        seen.vy += ((ty - seen.y) * 9 - seen.vy * 4.4) * dt;
        seen.x += seen.vx * dt;
        seen.y += seen.vy * dt;
      }
      seen.hop = Math.max(0, seen.hop - dt * 3.2);
      seen.lean += (Math.max(-0.12, Math.min(0.12, seen.vx * 0.0036)) - seen.lean) * Math.min(1, dt * 4);
      seen.show += ((runners.length || quiet ? 0 : 1) - seen.show) * Math.min(1, dt * 5);
      if (flag && seen.show > 0.02) {
        c.save();
        c.globalAlpha = seen.show;
        c.translate(seen.x, seen.y - Math.sin(seen.hop * Math.PI) * 1.6);
        c.rotate(seen.lean - 0.02);
        const s = t / 1000;
        const slow = Math.max(-1, Math.min(1, seen.vx / 40));
        const wave = (x: number) => {
          const u = x / half;
          return -4.6 * (1 - u * u) + Math.sin(s * 2 - x * 0.045) * (0.7 + u * u * 1.6) - u * slow * 2.4;
        };
        const cut = 1.5;
        const cloth = (img: HTMLCanvasElement, wide: number, x0: number, m: number, drop: number, loose: number) => {
          for (let x = 0; x < wide; x += cut) {
            const at = x0 + m * x;
            const swing = loose * (1 - x / wide) * Math.sin(s * 2.6 + x * 0.16 + m) * 2.6;
            const y = wave(at) + drop + swing;
            const slope = wave(at + 2) - wave(at - 2) + swing * 0.3;
            const src = m > 0 ? x : x;
            c.drawImage(img, src * BK, 0, Math.min(cut * BK + 0.5, img.width - src * BK), img.height, at - (m < 0 ? cut : 0), y - BH / 2, cut + 0.35, BH);
            const dark = sat(slope * 0.16 + 0.05);
            if (dark > 0.02 && !loose) {
              c.fillStyle = `rgb(60 26 6 / ${dark * 0.55})`;
              c.fillRect(at, y - BH / 2 + 1, cut + 0.1, BH - 2);
            }
          }
        };
        const edge = flag.w / 2;
        // The ends go behind, and there's a fold where they do.
        cloth(flag.tail, 34, -edge - 21, 1, 6.5, 1);
        c.save();
        c.scale(-1, 1);
        const w2 = wave;
        for (let x = 0; x < 34; x += cut) {
          const at = -edge - 21 + x;
          const swing = (1 - x / 34) * Math.sin(s * 2.6 + x * 0.16 - 1) * 2.6;
          c.drawImage(flag.tail, x * BK, 0, Math.min(cut * BK + 0.5, flag.tail.width - x * BK), flag.tail.height, at, w2(-at) + 6.5 + swing - BH / 2, cut + 0.35, BH);
        }
        c.restore();
        for (const m of [-1, 1]) {
          const y = wave(m * edge) + BH / 2 - 1;
          c.fillStyle = "#5c3514";
          c.strokeStyle = "rgb(48 22 6 / 0.9)";
          c.lineWidth = 0.7;
          const p = new Path2D(`M${m * edge} ${y} L${m * (edge - 13)} ${wave(m * (edge - 13)) + BH / 2 - 1} L${m * (edge - 13)} ${wave(m * (edge - 13)) + BH / 2 + 5.4} Z`);
          c.fill(p);
          c.stroke(p);
        }
        cloth(flag.flat, flag.w, -edge, 1, 0, 0);
        c.restore();
      }
      c.globalAlpha = 1;
      label.style.width = `${half * 2 - 20}px`;
      label.style.transform = `translate(${seen.x - half + 10}px, ${seen.y - 20}px)`;
      return !still;
    });
    return () => {
      run.stop();
      removeEventListener("resize", fit);
    };
  }, []);
  const w = WALKERS[who];
  return (
    <div ref={ref} className="eve-prowler" data-off={gone || undefined}>
      <canvas aria-hidden />
      <button
        type="button"
        aria-label={w.name}
        disabled={gone}
        onClick={() => {
          bolt.current();
          for (let i = 0; i < 6; i++) hush(1900, 0.03, 0.05, i * 0.08);
          find("map");
        }}
      />
      <p>{w.says}</p>
    </div>
  );
}
