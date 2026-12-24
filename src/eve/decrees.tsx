import { useEffect, useRef, useState } from "react";
import { cord, type Yarn } from "./cord";
import { fbm, hash, line, sat, useCanvas } from "./eve";
import { sheet, TAU, type C } from "./light";
import { get, show } from "./ornaments";
import { paper, pressed } from "./paper";
import { Powder } from "./powder";
import { relief } from "./relief";
import { air, calm, find, hush, loop, ping } from "./store";
import { laid } from "./weather";

/* So many rules. A rail to hang things on, and somebody who can't stop hanging things on it. */

const [W, H] = [330, 900];
/** Where the rail is. */
const RAIL = 62;
const DECREES = [
  { no: 22, says: ["No bird shall claim", "to be an owl without", "showing its papers."], x: 180, y: 116, w: 176, h: 240, lean: -0.012 },
  { no: 45, says: ["All post is read by", "us first. Yours", "was very nice."], x: 84, y: 384, w: 142, h: 168, lean: 0.014 },
  { no: 68, says: ["Fun may be had on", "Thursdays, sitting", "down."], x: 243, y: 400, w: 142, h: 168, lean: -0.02 },
  { no: 82, says: ["Press each button", "once. Then think", "about it."], x: 86, y: 588, w: 142, h: 168, lean: -0.01 },
  { no: 98, says: ["Reading these is", "forbidden. So is", "not reading them."], x: 241, y: 604, w: 142, h: 168, lean: 0.022 },
] as const;
type Rule = (typeof DECREES)[number];

const wood = (g: C, w: number, h: number, seed: number) => {
  g.fillStyle = "#57331d";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 170; i++) {
    const side = i % 4;
    const along = side < 2 ? w : h;
    const at = hash(i, seed) * 15;
    const from = hash(i, seed + 1) * along;
    g.strokeStyle = `rgb(${hash(i, seed + 2) > 0.42 ? "26 10 3" : "150 92 50"} / ${0.12 + hash(i, seed + 3) * 0.26})`;
    g.lineWidth = 0.35 + hash(i, seed + 4) * 0.6;
    g.beginPath();
    if (side < 2) {
      const y = side ? h - at : at;
      g.moveTo(from, y);
      g.lineTo(from + 26 + hash(i, seed + 5) * 50, y + 0.6);
    } else {
      const x = side === 2 ? at : w - at;
      g.moveTo(x, from);
      g.lineTo(x + 0.6, from + 26 + hash(i, seed + 5) * 50);
    }
    g.stroke();
  }
};

/** A proper frame: a round edge, a hollow, a line of old gilt, and it's mitred, though not well. */
function framed(r: Rule) {
  const { w, h } = r;
  const big = w > 150;
  const rim = big ? 14 : 12;
  const el = relief(
    w, h, 2.5,
    (g) => {
      wood(g, w, h, r.no);
      g.strokeStyle = "rgb(20 8 2 / 0.75)";
      g.lineWidth = 0.6;
      for (const [x, y, sx, sy] of [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]]) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + rim * sx, y + rim * sy);
        g.stroke();
      }
      g.strokeStyle = "#b08a45";
      g.lineWidth = 2.6;
      g.strokeRect(rim - 1.3, rim - 1.3, w - rim * 2 + 2.6, h - rim * 2 + 2.6);
      // It's rubbed off in places.
      for (let i = 0; i < 14; i++) {
        const [a, b] = [hash(i, r.no + 9), hash(i, r.no + 10)];
        g.fillStyle = "rgb(82 38 18 / 0.75)";
        if (i % 2) g.fillRect(rim + a * (w - rim * 2), b > 0.5 ? rim - 2.6 : h - rim, 1 + b * 7, 2.6);
        else g.fillRect(b > 0.5 ? rim - 2.6 : w - rim, rim + a * (h - rim * 2), 2.6, 1 + b * 7);
      }
    },
    (g) => {
      const t = [10, 90, 170, 215, 235, 235, 215, 175, 130, 100, 96, 110, 190, 215, 120];
      t.forEach((l, i) => {
        const at = (i / t.length) * rim;
        g.fillStyle = `rgb(${l} ${l} ${l})`;
        g.beginPath();
        g.roundRect(at, at, w - at * 2, h - at * 2, Math.max(0, 1.6 - at));
        g.fill();
      });
    },
    { bump: 13, gloss: 0.3, sharp: 16, soft: 2, grain: 0.025, shade: 0.34 },
  );
  const c = el.getContext("2d")!;
  const [pw, ph] = [w - rim * 2, h - rim * 2];
  c.drawImage(paper(pw, ph, { tone: big ? [226, 206, 162] : [220, 200, 158], seed: r.no, grime: 1.25, creases: big ? [{ x: pw / 2, y: ph * 0.52, a: 0.01 }] : [] }), rim, rim, pw, ph);
  c.save();
  c.translate(rim, rim);
  pressed(c, pw, ph, 0.42, r.no, (g) => {
    const ink = "#261a12";
    const m = pw / 2;
    g.fillStyle = g.strokeStyle = ink;
    g.textAlign = "center";
    g.lineWidth = 0.7;
    g.strokeRect(5, 5, pw - 10, ph - 10);
    g.lineWidth = 0.3;
    g.strokeRect(6.8, 6.8, pw - 13.6, ph - 13.6);
    let y = 0;
    if (big) {
      // The Ministry's arms: a pigeon with a very high opinion of itself.
      g.save();
      g.translate(m, 26);
      g.scale(0.9, 0.9);
      g.beginPath();
      g.arc(0, 0, 15, 0, TAU);
      g.lineWidth = 0.9;
      g.stroke();
      g.beginPath();
      g.arc(0, 0, 13, 0, TAU);
      g.lineWidth = 0.35;
      g.stroke();
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * TAU;
        g.beginPath();
        g.moveTo(Math.cos(a) * 13, Math.sin(a) * 13);
        g.lineTo(Math.cos(a) * 14.6, Math.sin(a) * 14.6);
        g.stroke();
      }
      g.fill(new Path2D("M-1.8 -6.4 C-2 -9.4 2.4 -9.8 2.8 -7 L4.8 -6 L2.8 -5.4 C3 -3.6 4.4 -2.4 4.4 0.4 C4.4 4 2 6 -0.6 6.4 L-1 9 H-2 L-1.9 6.4 C-4 6.2 -6 7.6 -9.4 9.6 C-8 5.4 -5.6 1.4 -3.8 -1.4 C-2.4 -3.4 -1.7 -4.6 -1.8 -6.4 Z M1.4 6 L1.4 9 H2.4 L2.4 5.2 Z"));
      g.fill(new Path2D("M-2.6 -10 L-2 -12.6 L-0.6 -11 L0.6 -13 L1.8 -11 L3.2 -12.6 L3.6 -10 Z"));
      g.strokeStyle = "#e2cea2";
      g.lineWidth = 0.6;
      g.stroke(new Path2D("M-3.4 1.6 C-1.6 3.4 1.6 3 2.6 -0.4 M-2.6 3.4 C-1 4.6 1.4 4.2 2.6 2"));
      g.restore();
      y = 54;
    } else y = 20;
    g.font = `${big ? 10.6 : 8.6}px "Fell SC"`;
    g.letterSpacing = "0.4px";
    g.fillText("By order of the High Inspector", m, y, pw - 18);
    g.letterSpacing = "0px";
    const rule = (at: number, turned = false) => {
      const half = pw / 2 - 15;
      g.lineWidth = 0.6;
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(m + s * 6, at);
        g.lineTo(m + s * half, at);
        g.stroke();
        g.lineWidth = 1.3;
        g.beginPath();
        g.moveTo(m + s * 9, at + (turned ? -2 : 2));
        g.lineTo(m + s * (half - 8), at + (turned ? -2 : 2));
        g.stroke();
        g.lineWidth = 0.6;
      }
      g.save();
      g.translate(m, at + (turned ? -1 : 1));
      g.rotate(Math.PI / 4);
      g.fillRect(-1.7, -1.7, 3.4, 3.4);
      g.restore();
    };
    y += big ? 8 : 6.5;
    rule(y);
    g.font = `${big ? 27 : 20.5}px "Bona"`;
    g.letterSpacing = "-0.3px";
    y += big ? 27 : 21;
    if (big) {
      g.fillText("Decree", m, y);
      y += 22;
      g.fillText(`No. ${r.no}`, m, y);
    } else g.fillText(`Decree ${r.no}`, m, y);
    g.letterSpacing = "0px";
    y += big ? 10 : 8.5;
    rule(y, true);
    g.font = `${big ? 14.6 : 12.4}px "Fell"`;
    y += big ? 18 : 15.4;
    for (const line of r.says) {
      g.fillText(line, m, y);
      y += big ? 15.6 : 13.2;
    }
  });
  // Signed in person. In that pink.
  c.save();
  c.globalCompositeOperation = "multiply";
  c.translate(pw * 0.53, ph - (big ? 15 : 14));
  c.rotate(-0.05);
  c.fillStyle = "#a81a6c";
  c.textAlign = "center";
  c.font = `${big ? 16 : 13.4}px "Tom"`;
  c.fillText("D. J. Humbridge", 0, 0);
  c.restore();
  // The frame's shadow on the paper, then the glass.
  const s = c.createLinearGradient(0, 0, 0, 9);
  s.addColorStop(0, "rgb(24 10 2 / 0.6)");
  s.addColorStop(1, "transparent");
  c.fillStyle = s;
  c.fillRect(0, 0, pw, 9);
  const s2 = c.createLinearGradient(0, 0, 7, 0);
  s2.addColorStop(0, "rgb(24 10 2 / 0.5)");
  s2.addColorStop(1, "transparent");
  c.fillStyle = s2;
  c.fillRect(0, 0, 7, ph);
  c.restore();
  return el;
}

/** Turned brass, over the rail and back under. */
const hook = (c: C, x: number, y: number) => {
  const path = new Path2D(`M${x - 3.4} ${y + 2} C${x - 5.4} ${y - 7} ${x + 5} ${y - 8} ${x + 4} ${y - 1} C${x + 3} ${y + 5} ${x - 1.6} ${y + 5} ${x - 1.6} ${y + 10} C${x - 1.6} ${y + 15.5} ${x + 5.6} ${y + 15} ${x + 5} ${y + 9.4}`);
  c.lineCap = "round";
  for (const [wide, colour, off] of [[3.6, "#3a240a", 0], [2.3, "#b98a3c", -0.2], [0.8, "#ffe9b0", -0.7]] as const) {
    c.save();
    c.translate(off, off);
    c.lineWidth = wide;
    c.strokeStyle = colour;
    c.stroke(path);
    c.restore();
  }
};
const SILK: readonly [Yarn, Yarn] = [
  ["#4b1219", "#8d2f38", "#dd8a80"],
  ["#3d0e14", "#74222b", "#c06f68"],
];

/** Down to the bottom of the hook, where the cord goes. */
const CROOK = RAIL + 13;
const G = 1500;
const STEPS = 8;
type Bit = { x: number; y: number; px: number; py: number };
/** One side of the cord. It'll pull, and that's all it'll do. Cut it and there are two bits of it. */
type Rope = { bits: Bit[]; long: number; cut: number };
type Hung = {
  x: number; y: number; r: number; vx: number; vy: number; w: number;
  ropes: [Rope, Rope];
  /** Being held up, for as long as this, and then let go of. */
  held: number;
  up: boolean;
  /** When each side of the cord gives out, if it's going to. */
  snaps: [number, number] | null;
  hit: boolean;
  /** It's only just been hung, so it'll land. */
  loose: boolean;
};

/** Where the cord goes on: a bit in from each corner. */
const eye = (r: Rule, h: { x: number; y: number; r: number }, s: number) => {
  const [ex, ey] = [s * r.w * 0.31, -r.h / 2 + 5];
  const [cos, sin] = [Math.cos(h.r), Math.sin(h.r)];
  return { x: h.x + ex * cos - ey * sin, y: h.y + ex * sin + ey * cos };
};
const rest = (r: Rule) => ({ x: r.x, y: r.y + r.h / 2, r: r.lean });
const HOLD = 0.34;
const hang = (r: Rule, high: number): Hung => {
  const at = rest(r);
  const now = { x: at.x + (high ? 5 : 0), y: at.y - high, r: high ? -Math.sign(r.lean) * 0.13 : at.r };
  const ropes = [-1, 1].map((s) => {
    const e = eye(r, at, s);
    const long = Math.hypot(e.x - r.x, e.y - CROOK);
    const n = Math.max(7, Math.round(long / 13));
    const to = eye(r, now, s);
    const spare = Math.sqrt(Math.max(0, long ** 2 - (to.x - r.x) ** 2 - (to.y - CROOK) ** 2)) * 0.5;
    const bits = Array.from({ length: n + 1 }, (_, i) => {
      const u = i / n;
      const [x, y] = [r.x + (to.x - r.x) * u + s * Math.sin(u * Math.PI) * spare * 0.25, CROOK + (to.y - CROOK) * u + Math.sin(u * Math.PI) * spare];
      return { x, y, px: x, py: y };
    });
    return { bits, long, cut: -1 };
  }) as [Rope, Rope];
  return { ...now, vx: 0, vy: 0, w: 0, ropes, held: high ? HOLD : 0, up: true, snaps: null, hit: false, loose: high > 0 };
};

/** String hasn't got corners in it. */
const smooth = (b: readonly Bit[]) => {
  const all: { x: number; y: number }[] = [];
  for (let i = 0; i < b.length - 1; i++) {
    const [o, p, q, z] = [b[Math.max(0, i - 1)], b[i], b[i + 1], b[Math.min(b.length - 1, i + 2)]];
    for (const t of [0, 0.34, 0.67]) {
      const at = (e: number, f: number, g: number, h: number) => 0.5 * (2 * f + (g - e) * t + (2 * e - 5 * f + 4 * g - h) * t * t + (3 * f - e - 3 * g + h) * t ** 3);
      all.push({ x: at(o.x, p.x, q.x, z.x), y: at(o.y, p.y, q.y, z.y) });
    }
  }
  if (b.length) all.push(b[b.length - 1]);
  return all;
};

/** Somebody's put up a notice. Object to it and they'll put up another. */
export function Decrees() {
  const [up, setUp] = useState(1);
  const [down, setDown] = useState(false);
  const live = useRef<HTMLCanvasElement>(null);
  const hung = useRef<Hung[]>(DECREES.map((r) => hang(r, 0)));
  const count = useRef(1);
  const api = useRef({ wake: () => {}, add: (_: number) => {}, crash: () => {}, first: () => {} });
  const ready = useCanvas(() => {
    // The one you'll see, and then the others, one at a time.
    art.current = [framed(DECREES[0])];
    api.current.first();
    DECREES.slice(1).forEach((r, i) => line(() => void (art.current[i + 1] = framed(r)), live.current));
  });
  const art = useRef<HTMLCanvasElement[]>([]);

  useEffect(() => {
    const el = live.current!;
    const k = 2;
    [el.width, el.height] = [W * k, H * k];
    const c = el.getContext("2d")!;
    const still = calm();
    const dust = new Powder();
    const st = hung.current;
    let shake = 0;
    let jolt = 0;
    let started = false;
    let clock = 0;
    let lit = false;
    /** What's settled on the rail. */
    let snow = 1;
    const thump = (n: number, hard: number) => {
      shake = Math.max(shake, hard);
      st.forEach((h, i) => {
        if (i === n || i >= count.current || !h.up || h.held > 0) return;
        const near = hard / (1 + Math.abs(DECREES[i].x - DECREES[n].x) / 120);
        h.vx += (hash(i + n * 7, 3) - 0.5) * 26 * near;
        h.w += (hash(i + n * 5, 8) - 0.5) * 0.5 * near;
      });
      if (hard > 0.5 && snow > 0.5) dust.dust(DECREES[n].x, RAIL - 4, 14, 90, 10, 0);
    };
    const drop = (n: number) => {
      const r = DECREES[n];
      st[n] = hang(r, still ? 0 : n ? 74 : 44);
      if (!still) hush(1500, 0.03, 0.25);
    };
    const snap = (h: Hung, i: number, s: 0 | 1) => {
      const rope = h.ropes[s];
      if (rope.cut >= 0) return;
      // It always goes near the hook, where it's been rubbing.
      rope.cut = 2 + Math.floor(hash(i, s + 11) * (rope.bits.length * 0.3));
      // Whatever was pulling on it isn't any more, so both ends jump.
      const [a, b] = [rope.bits[rope.cut - 1], rope.bits[rope.cut]];
      a.py += 5;
      a.px += (s ? -1 : 1) * 3;
      b.py -= 3;
      b.px += (s ? 1 : -1) * 4;
      ping(900 + i * 140 + s * 200, 0.05, 0.05, "square");
      thump(i, 0.6);
    };
    /** A short bit of time, for one frame and its two cords. */
    const solve = (h: Hung, r: Rule, i: number, dt: number, t: number) => {
      const was = { x: h.x, y: h.y, r: h.r };
      if (h.held > 0) {
        h.held -= dt;
        if (h.held <= 0) h.w = Math.sign(r.lean) * 0.25;
      } else if (h.up) {
        h.vy += G * dt;
        h.vx += (air.wind * 9 - h.vx * 0.55) * dt;
        h.vy -= h.vy * 0.1 * dt;
        h.w -= h.w * (h.ropes[0].cut < 0 && h.ropes[1].cut < 0 ? 3.2 : 0.7) * dt;
        h.x += h.vx * dt;
        h.y += h.vy * dt;
        h.r += h.w * dt;
        const spin = 12 / (r.w ** 2 + r.h ** 2);
        let caught = 0;
        for (let k = 0; k < 4; k++)
          h.ropes.forEach((rope, n) => {
            if (rope.cut >= 0) return;
            const e = eye(r, h, n ? 1 : -1);
            const [dx, dy] = [e.x - r.x, e.y - CROOK - jolt];
            const d = Math.hypot(dx, dy);
            if (d <= rope.long) return;
            const [nx, ny] = [dx / d, dy / d];
            const arm = (e.x - h.x) * ny - (e.y - h.y) * nx;
            const push = (d - rope.long) / (1 + arm * arm * spin + 0.05);
            caught = Math.max(caught, h.vx * nx + h.vy * ny + h.w * arm);
            h.x -= nx * push;
            h.y -= ny * push;
            h.r -= arm * spin * push;
          });
        h.vx = (h.x - was.x) / dt;
        h.vy = (h.y - was.y) / dt;
        h.w = (h.r - was.r) / dt;
        if (caught > 90 && h.loose) {
          // It gives a little, and gives a little back. The rail feels it, and so does everybody else on it, once.
          h.loose = false;
          h.vy -= caught * 0.16;
          h.w *= 0.5;
          const hard = Math.min(1, caught / 420);
          thump(i, hard);
          ping(118 + i * 9, 0.09 * hard, 0.16, "triangle");
          hush(420, 0.1 * hard, 0.12);
        }
      }
      // The cord's got next to no weight, so it goes wherever the two ends of it say.
      h.ropes.forEach((rope, n) => {
        const { bits, cut } = rope;
        const m = bits.length - 1;
        const each = rope.long / m;
        const e = eye(r, h, n ? 1 : -1);
        const drag = 1 - 4.5 * dt;
        for (let j = 1; j <= m; j++) {
          const b = bits[j];
          const [vx, vy] = [(b.x - b.px) * drag, (b.y - b.py) * drag];
          b.px = b.x;
          b.py = b.y;
          b.x += vx + (air.wind * 40 + Math.sin(t * 3 + j) * 4) * dt * dt;
          b.y += vy + G * dt * dt;
        }
        for (let k = 0; k < 10; k++) {
          bits[0].x = r.x + (n ? 0.8 : -0.8);
          bits[0].y = CROOK + jolt;
          bits[m].x = e.x;
          bits[m].y = e.y;
          for (let j = 1; j <= m; j++) {
            if (j === cut) continue;
            const [a, b] = [bits[j - 1], bits[j]];
            const [dx, dy] = [b.x - a.x, b.y - a.y];
            const d = Math.hypot(dx, dy) || 1;
            if (d <= each) continue;
            const f = (d - each) / d;
            const [wa, wb] = [j === 1 ? 0 : j === m ? 1 : 0.5, j === m ? 0 : j === 1 ? 1 : 0.5];
            a.x += dx * f * wa;
            a.y += dy * f * wa;
            b.x -= dx * f * wb;
            b.y -= dy * f * wb;
          }
        }
      });
    };
    const run = loop(el, (_, dt) => {
      if (!lit || !art.current.length) return false;
      clock += dt;
      shake *= Math.exp(-dt * 6);
      jolt = shake * Math.sin(clock * 62) * 1.3;
      snow = Math.min(1, snow + dt / 30);
      let busy = snow < 1;
      for (let i = 0; i < count.current; i++) {
        const [h, r] = [st[i], DECREES[i]];
        if (h.up || h.ropes[0].cut >= 0) for (let k = 0; k < STEPS; k++) solve(h, r, i, dt / STEPS, clock);
        if (h.snaps) {
          h.snaps.forEach((at, s) => clock > at && snap(h, i, s as 0 | 1));
          busy = true;
          // On the way down, it takes whoever's underneath with it.
          if (h.ropes[0].cut >= 0 && h.ropes[1].cut >= 0 && h.up)
            for (let j = i + 1; j < count.current; j++) {
              const [o, q] = [st[j], DECREES[j]];
              if (h.hit || !o.up || (o.ropes[0].cut >= 0 && o.ropes[1].cut >= 0)) continue;
              const dx = h.x - o.x;
              if (Math.abs(dx) > (r.w + q.w) * 0.4 || h.y + r.h / 2 < o.y - q.h / 2 || h.y > o.y) continue;
              h.hit = true;
              const side = Math.sign(dx || 1);
              const hard = Math.min(1, h.vy / 700);
              o.vy += h.vy * 0.3;
              o.vx -= side * 60 * hard;
              o.w += side * 1.6 * hard;
              h.vy *= 0.55;
              h.vx += side * 90 * hard;
              h.w -= side * 1.9 * hard;
              // Neither of its cords was up to that.
              const first = side > 0 ? 1 : 0;
              o.snaps = [0, 0];
              o.snaps[first] = clock + 0.02;
              o.snaps[1 - first] = clock + 0.3 + hash(j, 3) * 0.16;
              ping(170, 0.08, 0.12, "triangle");
              hush(3600, 0.1, 0.14);
            }
          if (h.up && h.y - r.h > H) {
            h.up = false;
            hush(240, 0.16, 0.5);
            hush(4200, 0.08, 0.4);
          }
        } else if (h.held > 0 || Math.abs(h.vx) + Math.abs(h.vy) + Math.abs(h.w) * 60 > 0.7) busy = true;
      }
      dust.step(dt);
      paint();
      return (busy || dust.busy || shake > 0.01 || Math.abs(air.wind) > 0.2) && !still;
    });
    const paint = () => {
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, W, H);
      const n = count.current;
      c.save();
      c.translate(W, RAIL + jolt * 0.5);
      c.save();
      c.translate(-148, 0);
      show(c, "rail", 0);
      c.restore();
      const lay = (x0: number, x1: number, y: (x: number) => number, seed: number) => {
        c.save();
        c.scale(1.2, 1.2);
        laid(c, Array.from({ length: 13 }, (_, i) => ({ x: (x0 + ((x1 - x0) * i) / 12) / 1.2, y: y(x0 + ((x1 - x0) * i) / 12) / 1.2 })), snow, seed);
        c.restore();
      };
      const stay = (x: number) => -112 + Math.sqrt(109.5 ** 2 - (x + 87.5) ** 2) - 0.9;
      lay(-281, -250, () => -2.6, 4);
      lay(-243, -156, () => -2.6, 9);
      lay(-150, -92, () => -2.6, 31);
      lay(-74, -8, stay, 17);
      lay(-5.4, 5.4, () => -49.4, 8);
      c.restore();
      for (let i = 0; i < n; i++) hook(c, DECREES[i].x, RAIL + jolt * 0.5);
      // All the cords, then the last one up first, since it went in behind.
      for (let i = n - 1; i >= 0; i--) {
        const h = st[i];
        c.save();
        c.globalAlpha = sat(1 - h.held / HOLD + 0.1);
        h.ropes.forEach(({ bits, cut }) => {
          if (cut < 0) return void cord(c, smooth(bits), 1.15, 5, SILK);
          cord(c, smooth(bits.slice(0, cut)), 1.15, 5, SILK);
          if (h.up) cord(c, smooth(bits.slice(cut)), 1.15, 5, SILK);
        });
        c.restore();
      }
      for (let i = n - 1; i >= 0; i--) {
        const [h, r] = [st[i], DECREES[i]];
        if (!h.up) continue;
        // Held up to see if it's straight. It isn't.
        const near = h.held > 0 ? (h.held / HOLD) ** 2 : 0;
        c.save();
        c.globalAlpha = sat((1 - near) * 1.6);
        c.save();
        c.translate(h.x + 4 + near * 16, h.y + 8 + near * 30);
        c.rotate(h.r);
        c.shadowColor = "rgb(0 0 0 / 0.8)";
        c.shadowBlur = (12 + near * 30) * k;
        c.shadowOffsetY = 4 * k;
        c.fillStyle = "#0d0705";
        c.fillRect(-r.w / 2 + 2, -r.h / 2 + 2, r.w - 4, r.h - 4);
        c.restore();
        c.translate(h.x, h.y);
        c.rotate(h.r);
        c.scale(1 + near * 0.2, 1 + near * 0.2);
        if (art.current[i]) c.drawImage(art.current[i], -r.w / 2, -r.h / 2, r.w, r.h);
        // What's across the room, in the glass. It slides as the frame does, which is how you know it's glass.
        const rim = r.w > 150 ? 14 : 12;
        c.beginPath();
        c.rect(-r.w / 2 + rim, -r.h / 2 + rim, r.w - rim * 2, r.h - rim * 2);
        c.clip();
        const at = -r.w * 0.16 + (h.r - r.lean) * r.w * 2.6 + (h.x - r.x) * 1.4;
        c.transform(1, 0, -0.42, 1, at, 0);
        const g = c.createLinearGradient(-r.w * 0.3, 0, r.w * 0.3, 0);
        g.addColorStop(0, "rgb(255 250 232 / 0)");
        g.addColorStop(0.05, "rgb(255 250 232 / 0.13)");
        g.addColorStop(0.56, "rgb(255 250 232 / 0.07)");
        g.addColorStop(0.6, "rgb(255 250 232 / 0)");
        g.addColorStop(0.68, "rgb(255 250 232 / 0)");
        g.addColorStop(0.7, "rgb(255 250 232 / 0.09)");
        g.addColorStop(0.8, "rgb(255 250 232 / 0.05)");
        g.addColorStop(0.82, "rgb(255 250 232 / 0)");
        c.fillStyle = g;
        c.fillRect(-r.w, -r.h, r.w * 2, r.h * 2);
        c.restore();
      }
      dust.draw(c);
      // Too dark to see what happens to them.
      c.globalCompositeOperation = "destination-out";
      const f = c.createLinearGradient(0, H - 210, 0, H - 10);
      f.addColorStop(0, "transparent");
      f.addColorStop(1, "#000");
      c.fillStyle = f;
      c.fillRect(0, H - 210, W, 210);
      c.globalCompositeOperation = "source-over";
    };
    const nudge = (e: Event) => {
      const { i, by, off, low } = (e as CustomEvent).detail;
      const h = st[i];
      if (!h || h.held > 0) return;
      // Push it at the bottom and it swings. Catch a corner and it goes round a bit as well.
      h.vx += by * (0.6 + low * 1.5);
      h.w += by * 0.006 * low - Math.abs(by) * off * 0.006;
      run.wake();
    };
    el.addEventListener("nudge", nudge);
    // The first one goes up when you get to it, so you know where they come from.
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || started || !art.current.length) return;
        started = true;
        if (count.current === 1 && !st[0].snaps) drop(0);
        run.wake();
      },
      { rootMargin: "0px 0px -34% 0px" },
    );
    api.current = {
      wake: run.wake,
      first: () =>
        void get("rail").then(() => {
          lit = true;
          paint();
          io.observe(el);
        }),
      add: (n) => {
        count.current = n + 1;
        drop(n);
        run.wake();
      },
      crash: () => {
        // The top one's cord goes. What happens after that is mostly gravity.
        st[0].snaps = [clock + 0.05, clock + 0.62];
        for (const [i, at] of [[1, 1.0], [2, 0.86], [3, 1.42], [4, 1.24]] as const) if (!st[i].snaps) st[i].snaps = i % 2 ? [clock + at, clock + at + 0.36] : [clock + at + 0.33, clock + at];
        if (snow > 0.4) dust.drop(W - 190, RAIL - 6, 180, 5, 0, 0.05);
        snow = 0;
        run.wake();
      },
    };
    if (art.current.length) api.current.first();
    return () => {
      io.disconnect();
      el.removeEventListener("nudge", nudge);
      run.stop();
    };
  }, []);

  const wait = useRef(0);
  useEffect(() => () => clearTimeout(wait.current), []);
  const press = () => {
    if (down) return;
    if (up < DECREES.length) {
      api.current.add(up);
      setUp(up + 1);
      return;
    }
    setDown(true);
    if (calm()) count.current = 0;
    api.current.crash();
    find("decree");
    wait.current = window.setTimeout(() => {
      setDown(false);
      setUp(1);
      api.current.add(0);
    }, 9000);
  };
  return (
    <div className="eve-decrees" data-down={down || undefined}>
      <canvas ref={ready} aria-hidden className="is-press" />
      <p aria-live="polite">{down && "she’s been asked to leave"}</p>
      <canvas ref={live} aria-hidden />
      {!down &&
        DECREES.slice(0, up).map((r, i) => (
          <button
            key={r.no}
            type="button"
            style={{ left: r.x - r.w / 2, top: r.y, width: r.w, height: r.h }}
            tabIndex={i === up - 1 ? 0 : -1}
            aria-label={`By order of the High Inspector. Decree number ${r.no}. ${r.says.join(" ")}`}
            onClick={press}
            onPointerMove={(e) => live.current?.dispatchEvent(new CustomEvent("nudge", { detail: { i, by: Math.max(-14, Math.min(14, e.movementX)), off: e.nativeEvent.offsetX / r.w - 0.5, low: e.nativeEvent.offsetY / r.h } }))}
          />
        ))}
    </div>
  );
}
