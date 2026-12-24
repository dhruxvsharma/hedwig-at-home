import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { fbm, rnd, sat } from "./eve";
import { ease, sheet, TAU, type C } from "./light";
import { calm, hush, loop, ping } from "./store";

/* What each of them's up to. There's an album behind the card, with a leaf for everywhere they get to, and it opens at
   whoever you're looking at. The photographs are the sort that move. Modelled and lit somewhere else, like the ornaments,
   and printed small. */

/** Bottle green. It was that or oxblood. */
const LEAF = [32, 48, 41];

const files = import.meta.glob("./orn/photo-*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
const [W, H, K, COLS] = [200, 150, 2, 6];
// The leaf, where the print goes on it, and how much air there is round it to swing in.
const [WIDE, TALL] = [256, 214];
const [PX, PY] = [34, 21];
const [AIR, OVER] = [30, 26];

const at = (hz: number, ms: number, loud = 0.013, type: OscillatorType = "triangle") => window.setTimeout(() => ping(hz, loud, 0.14, type), ms);
/** The lights come on one at a time. Nobody's in a hurry. */
const LIGHTS = [0.32, 0.6, 0.84, 1.12];
const RING = [1.05, 2.1];

/** Which picture, out of how many, and whether the last one runs into the first. If it's quick, it's blurred already, so it cuts. */
type Film = { name: string; n: number; round?: boolean; cut?: boolean; still: number; lean: number; note: string; frame: (t: number) => number; over?: (c: C, t: number) => void; noise: () => void };
const FILMS: Film[] = [
  {
    name: "house", n: 5, still: 4, lean: 2.2, note: "feet up",
    frame: (t) => {
      let f = 0;
      for (const s of LIGHTS) if (t > s) f += t < s + 0.05 ? 0.8 : t < s + 0.12 ? 0.15 : ease(sat((t - s) / 0.24));
      return f;
    },
    over: (c, t) => (smoke(c, t), snow(c, t, 0.8)),
    noise: () => LIGHTS.forEach((s, i) => at(820 + i * 170, s * 1000)),
  },
  { name: "tea", n: 27, cut: true, still: 26, lean: 2.8, note: "two sugars", frame: (t) => Math.min(26, t * 11.5), over: (c, t) => steam(c, 135, 88, t, sat((t - 1.5) / 1.4)), noise: () => hush(2100, 0.035, 1.1, 0.8) },
  { name: "car", n: 24, round: true, still: 0, lean: 1.6, note: "by car, mostly", frame: (t) => t * 8, noise: () => hush(420, 0.05, 0.9) },
  { name: "lost", n: 28, round: true, cut: true, still: 20, lean: 3, note: "it said left", frame: (t) => t * 11, over: (c, t) => snow(c, t, 1), noise: () => hush(1300, 0.03, 0.3) },
  { name: "phone", n: 8, still: 0, lean: 2, note: "on hold", frame: (t) => (t > 0.2 && (t - 0.2) % RING[1] < RING[0] ? 1 + (Math.floor(t * 22) % 7) : 0), noise: () => [0, 90, 180, 270, 360, 450].forEach((ms) => at(1660, 200 + ms, 0.014, "sine")) },
  { name: "peril", n: 24, round: true, still: 0, lean: 3.4, note: "it’s a ladder", frame: (t) => t * 10, noise: () => hush(700, 0.03, 0.25) },
];

const r = rnd(12);
const flakes = Array.from({ length: 34 }, () => ({ x: r() * W, y: r() * H, z: 0.35 + r() ** 2 * 0.65, p: r() * TAU }));
const snow = (c: C, t: number, a: number) => {
  c.fillStyle = "#fff";
  for (const f of flakes) {
    const y = (f.y + t * (9 + f.z * 17)) % (H + 6);
    const x = (f.x + t * 4 * f.z + Math.sin(t * 0.9 + f.p) * 5 * f.z + W) % W;
    c.globalAlpha = a * (0.3 + f.z * 0.55);
    c.beginPath();
    c.arc(x, y - 3, 0.35 + f.z * 0.75, 0, TAU);
    c.fill();
  }
  c.globalAlpha = 1;
};
/** Something warm going up. It gets wider and thinner, and then it isn't there. */
const puffs = (c: C, x: number, y: number, t: number, a: number, tall: number, wide: number, tint: string, way = 0) => {
  if (a <= 0) return;
  for (let i = 0; i < 9; i++) {
    const u = (t * 0.27 + i / 9) % 1;
    const [px, py] = [x + Math.sin(u * 5.2 + i * 2.4 + t * 0.5) * wide * 0.55 * u + way * u * u, y - u * tall];
    const s = wide * (0.34 + u * 0.8);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, s);
    const k = a * Math.sin(Math.PI * Math.min(1, u * 1.12)) ** 1.4;
    g.addColorStop(0, `rgb(${tint} / ${k})`);
    g.addColorStop(0.5, `rgb(${tint} / ${k * 0.42})`);
    g.addColorStop(1, `rgb(${tint} / 0)`);
    c.save();
    c.translate(px, py);
    c.scale(0.8, 1.35);
    c.fillStyle = g;
    c.fillRect(-s, -s, s * 2, s * 2);
    c.restore();
  }
};
const steam = (c: C, x: number, y: number, t: number, a: number) => puffs(c, x, y, t, a * 0.2, 46, 11, "255 246 230");
const smoke = (c: C, t: number) => puffs(c, 125, 10, t, 0.2, 13, 9, "198 208 232", 44);

const got = new Map<string, ImageBitmap>();
/** One after another, so nobody notices. */
const fetchAll = async () => {
  for (const f of FILMS) {
    const url = files[`./orn/photo-${f.name}.webp`];
    if (!url || got.has(f.name)) continue;
    got.set(f.name, await createImageBitmap(await (await fetch(url)).blob()));
  }
};
const print = (c: C, f: Film, t: number, still: boolean) => {
  const im = got.get(f.name);
  if (!im) return;
  const [w, h] = [im.width / COLS, im.height / Math.ceil(f.n / COLS)];
  const x = still ? f.still : f.frame(Math.max(0, t));
  const i = Math.floor(x);
  const was = c.globalAlpha;
  const put = (j: number) => c.drawImage(im, (j % COLS) * w, Math.floor(j / COLS) * h, w, h, 0, 0, W, H);
  put(f.round ? i % f.n : Math.min(i, f.n - 1));
  if (!f.cut && x - i > 0.02 && (f.round || i + 1 < f.n)) {
    c.globalAlpha = was * (x - i);
    put((i + 1) % f.n);
    c.globalAlpha = was;
  }
  if (was === 1) f.over?.(c, still ? 4 : Math.max(0, t));
};

/** Torn against a ruler, the way they used to finish them. */
const deckle = (x: number, y: number, w: number, h: number, seed: number) => {
  const p = new Path2D();
  const side = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number, n: number) => {
    const l = Math.hypot(x1 - x0, y1 - y0);
    for (let s = 0; s < l; s += 1.1) {
      const d = (fbm(s * 0.34, seed + n) - 0.5) * 2.6 + (fbm(s * 0.07, seed + n + 9) - 0.5) * 1.6;
      p.lineTo(x0 + ((x1 - x0) * s) / l + nx * d, y0 + ((y1 - y0) * s) / l + ny * d);
    }
  };
  side(x, y, x + w, y, 0, 1, 1);
  side(x + w, y, x + w, y + h, 1, 0, 2);
  side(x + w, y + h, x, y + h, 0, 1, 3);
  side(x, y + h, x, y, 1, 0, 4);
  p.closePath();
  return p;
};
let paper: HTMLCanvasElement | null = null;
/** Sugar paper: heavy, soft, and there's all sorts in it. */
const stock = () => {
  if (paper) return paper;
  paper = sheet(WIDE * K, TALL * K);
  const c = paper.getContext("2d")!;
  const im = c.createImageData(paper.width, paper.height);
  const q = rnd(31);
  for (let y = 0, i = 0; y < paper.height; y++)
    for (let x = 0; x < paper.width; x++, i += 4) {
      const v = 1 + (fbm(x * 0.012, y * 0.012 + 4) - 0.5) * 0.34 + (fbm(x * 0.22, y * 0.09) - 0.5) * 0.2 + (q() - 0.5) * 0.13;
      [im.data[i], im.data[i + 1], im.data[i + 2], im.data[i + 3]] = [LEAF[0] * v, LEAF[1] * v, LEAF[2] * v, 255];
    }
  c.putImageData(im, 0, 0);
  c.scale(K, K);
  c.lineCap = "round";
  for (let i = 0; i < 90; i++) {
    const [x, y, a, l] = [q() * WIDE, q() * TALL, q() * TAU, 1.5 + q() * 5];
    c.strokeStyle = q() > 0.45 ? `rgb(255 240 214 / ${0.05 + q() * 0.1})` : "rgb(0 0 0 / 0.2)";
    c.lineWidth = 0.35;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + q() * 2 - 1, y + Math.sin(a) * l * 0.5 + q() * 2 - 1, x + Math.cos(a) * l, y + Math.sin(a) * l);
    c.stroke();
  }
  return paper;
};
const leaves = new Map<string, { under: HTMLCanvasElement; over: HTMLCanvasElement }>();
/** Everything on a leaf but the bit that moves: what's under it, and the corners that hold it on. */
const leaf = (f: Film, hand: string) => {
  const old = leaves.get(f.name);
  if (old) return old;
  const n = FILMS.indexOf(f);
  const [under, over] = [sheet(WIDE * K, TALL * K), sheet(WIDE * K, TALL * K)];
  const c = under.getContext("2d")!;
  c.scale(K, K);
  const edge = new Path2D();
  edge.roundRect(0, 0, WIDE, TALL, [0, 9, 9, 0]);
  c.save();
  c.clip(edge);
  c.drawImage(stock(), 0, 0, WIDE, TALL);
  // Where it bends, scored twice so it knows.
  for (const x of [17, 20.5]) {
    c.fillStyle = "rgb(0 0 0 / 0.32)";
    c.fillRect(x, 0, 0.9, TALL);
    c.fillStyle = "rgb(255 236 206 / 0.09)";
    c.fillRect(x + 0.9, 0, 0.7, TALL);
  }
  const lit = c.createRadialGradient(80, 20, 20, 120, 90, 230);
  lit.addColorStop(0, "rgb(255 232 196 / 0.13)");
  lit.addColorStop(0.5, "rgb(255 232 196 / 0.02)");
  lit.addColorStop(1, "rgb(0 0 0 / 0.3)");
  c.fillStyle = lit;
  c.fillRect(0, 0, WIDE, TALL);
  c.restore();
  // It's card, so it's got an edge.
  c.lineWidth = 0.8;
  c.strokeStyle = "rgb(255 232 200 / 0.2)";
  c.stroke(edge);
  // The print.
  const b = 7;
  const [px, py, pw, ph] = [PX - b, PY - b, W + b * 2, H + b * 2];
  const cut = deckle(px, py, pw, ph, n * 17);
  c.save();
  c.shadowColor = "rgb(0 0 0 / 0.6)";
  [c.shadowBlur, c.shadowOffsetX, c.shadowOffsetY] = [9, 3, 5];
  const white = c.createLinearGradient(px, py, px + pw, py + ph);
  white.addColorStop(0, "#f8f1e0");
  white.addColorStop(1, "#e4d7b9");
  c.fillStyle = white;
  c.fill(cut);
  c.restore();
  c.lineWidth = 0.6;
  c.strokeStyle = "rgb(120 88 44 / 0.35)";
  c.stroke(cut);
  // White pencil. It skips.
  c.save();
  c.translate(PX + W / 2, TALL - 13.5);
  c.rotate(-0.012 - (n % 3) * 0.008);
  c.font = `500 20px ${hand}`;
  c.textAlign = "center";
  c.fillStyle = "rgb(248 238 218 / 0.92)";
  c.fillText(f.note, 0, 0);
  c.restore();
  c.globalCompositeOperation = "source-atop";
  const q = rnd(n + 5);
  for (let i = 0; i < 260; i++) {
    c.fillStyle = `rgb(${LEAF.join(" ")} / ${0.25 + q() * 0.4})`;
    c.fillRect(PX + q() * W, TALL - 31 + q() * 25, 0.6 + q() * 0.8, 0.5);
  }

  const o = over.getContext("2d")!;
  o.scale(K, K);
  // The picture's let into the paper a hair.
  o.strokeStyle = "rgb(50 30 12 / 0.55)";
  o.lineWidth = 0.7;
  o.strokeRect(PX, PY, W, H);
  const shine = o.createLinearGradient(PX, PY, PX + W, PY + H);
  shine.addColorStop(0, "rgb(255 250 236 / 0.15)");
  shine.addColorStop(0.32, "rgb(255 250 236 / 0.03)");
  shine.addColorStop(0.33, "rgb(255 250 236 / 0)");
  o.fillStyle = shine;
  o.fillRect(PX, PY, W, H);
  const s = 21;
  for (const [x, y, sx, sy] of [[px, py, 1, 1], [px + pw, py, -1, 1], [px, py + ph, 1, -1], [px + pw, py + ph, -1, -1]]) {
    o.save();
    o.translate(x - sx * 2.6, y - sy * 2.6);
    o.scale(sx, sy);
    const t = new Path2D(`M0 1.5Q0 0 1.5 0L${s} 0Q${s * 0.46} ${s * 0.46} 0 ${s}Z`);
    o.save();
    o.shadowColor = "rgb(0 0 0 / 0.55)";
    [o.shadowBlur, o.shadowOffsetX, o.shadowOffsetY] = [4, 1.6, 2.4];
    o.fillStyle = "#17110e";
    o.fill(t);
    o.restore();
    const g = o.createLinearGradient(0, 0, s * 0.5, s * 0.5);
    g.addColorStop(0, "#3b2d24");
    g.addColorStop(0.55, "#221914");
    g.addColorStop(1, "#4a392d");
    o.fillStyle = g;
    o.fill(t);
    // One thin gold line, because somebody chose these.
    o.strokeStyle = "rgb(214 170 96 / 0.8)";
    o.lineWidth = 0.6;
    o.beginPath();
    o.moveTo(s - 4.6, 1.5);
    o.quadraticCurveTo(s * 0.4, s * 0.4, 1.5, s - 4.6);
    o.stroke();
    o.restore();
  }
  const made = { under, over };
  leaves.set(f.name, made);
  return made;
};

/** Which way each bit of it's facing, when the end you're not holding hasn't caught up. */
const [STRIP, FAR] = [2, 760];
const swing = (c: C, face: HTMLCanvasElement, turn: number, curl: number) => {
  let [x, z] = [0, 0];
  const mid = TALL / 2;
  const put = (px: number, pz: number) => {
    const p = FAR / (FAR + pz);
    return [70 + (px - 70) * p, p];
  };
  let [sx, p] = put(0, 0);
  const lit: [number, number, number][] = [];
  for (let s = 0; s < WIDE; s += STRIP) {
    const a = Math.min(1.57, turn + curl * ((s + STRIP / 2) / WIDE) ** 1.5);
    x += Math.cos(a) * STRIP;
    z += Math.sin(a) * STRIP;
    const [ex, q] = put(x, z);
    if (ex > sx + 0.02) {
      const t = (p + q) / 2;
      c.drawImage(face, s * K, 0, STRIP * K, TALL * K, sx, mid - mid * t, ex - sx + (s + STRIP < WIDE ? 0.6 : 0), TALL * t);
      lit.push([sx, ex, a]);
    }
    [sx, p] = [ex, q];
  }
  if (!lit.length) return;
  // It's darkest edge on, and there's one angle where it catches the lamp.
  const [from, to] = [lit[0][0], lit[lit.length - 1][1]];
  const g = c.createLinearGradient(from, 0, to, 0);
  lit.forEach(([l, e, a], i) => {
    if (i % 4 && i < lit.length - 1) return;
    const [dark, gleam] = [sat(Math.sin(a) * 0.66), Math.exp(-(((a - 0.42) / 0.2) ** 2)) * 0.2 + sat(-a) * 0.25];
    g.addColorStop(sat(((l + e) / 2 - from) / Math.max(0.01, to - from)), dark > gleam ? `rgb(12 7 5 / ${dark - gleam})` : `rgb(255 238 208 / ${gleam - dark})`);
  });
  c.save();
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = g;
  c.fillRect(from - 1, -OVER, to - from + 3, TALL + OVER * 2);
  c.restore();
};

/** `row` is who you're looking at, or -1, and `place` is where they are. */
export function Photograph({ row, place, album }: { row: number; place: number; album: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLDivElement>(null);
  const pic = useRef<HTMLCanvasElement>(null);
  const now = useRef({ on: false, place: 0, y: 0, side: true });
  const wake = useRef(() => {});

  useEffect(() => {
    const [el, cv] = [ref.current!, pic.current!];
    const c = cv.getContext("2d")!;
    [cv.width, cv.height] = [(WIDE + AIR) * K, (TALL + OVER * 2) * K];
    const face = sheet(WIDE * K, TALL * K);
    const q = face.getContext("2d")!;
    const still = calm();
    const hand = getComputedStyle(el).fontFamily;
    const SHUT = 1.62;
    // How far round it is, and the far end of it, which is always late. And how far down.
    const s = { turn: SHUT, vt: 0, tip: SHUT, vp: 0, y: 0, vy: 0 };
    let [side, shown, t] = [true, -1, 0];
    const run = loop(album.current!, (_, dt) => {
      const n = now.current;
      const away = s.turn > 1.5;
      if (n.on && (n.place !== shown || away)) {
        // It's folded away, so it can be a different one. And it can be wherever it's wanted.
        if (away || still) {
          if (shown !== n.place || s.turn > 1.6) t = -0.16;
          [shown, side, s.y, s.vy] = [n.place, n.side, n.y, 0];
          el.dataset.side = `${side}`;
        }
      }
      if (shown < 0) return false;
      const open = n.on && n.place === shown;
      const f = FILMS[shown];
      const h = dt / 2;
      for (let i = 0; i < 2; i++) {
        const [k, d] = open ? [105, 14] : [300, 26];
        s.vt += (k * ((open ? 0 : SHUT + 0.08) - s.turn) - d * s.vt) * h;
        s.turn = Math.min(SHUT + 0.06, s.turn + s.vt * h);
        s.vp += (170 * (s.turn - s.tip) - 13 * s.vp) * h;
        s.tip += s.vp * h;
        s.vy += (170 * (n.y - s.y) - 24 * s.vy) * h;
        if (open) s.y += s.vy * h;
      }
      if (still) Object.assign(s, { turn: open ? 0 : SHUT, tip: open ? 0 : SHUT, vt: 0, vp: 0, y: n.y, vy: 0 });
      t += dt;
      const gone = !open && !n.on && s.turn > 1.56;
      el.style.visibility = gone ? "hidden" : "visible";
      if (gone) {
        Object.assign(s, { turn: SHUT, tip: SHUT, vt: 0, vp: 0 });
        return false;
      }
      const { under, over } = leaf(f, hand);
      q.setTransform(1, 0, 0, 1, 0, 0);
      q.clearRect(0, 0, face.width, face.height);
      q.drawImage(under, 0, 0);
      q.setTransform(K, 0, 0, K, PX * K, PY * K);
      q.save();
      q.beginPath();
      q.rect(0, 0, W, H);
      q.clip();
      q.fillStyle = "#3a2c22";
      q.fillRect(0, 0, W, H);
      print(q, f, t, still);
      q.restore();
      q.setTransform(1, 0, 0, 1, 0, 0);
      q.drawImage(over, 0, 0);

      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
      c.setTransform(K, 0, 0, K, 0, OVER * K);
      // At rest the loose end's never quite down.
      if (side) swing(c, face, s.turn, s.tip - s.turn + 0.1);
      else c.drawImage(face, 0, 0, WIDE, TALL);
      if (side) el.style.transform = `translate3d(-16px, ${(s.y - OVER).toFixed(2)}px, 0) rotate(${(f.lean * (1 - sat(s.turn))).toFixed(3)}deg)`;
      else el.style.transform = `translate3d(0, ${(s.y - OVER).toFixed(2)}px, 0) perspective(700px) rotateX(${(s.turn * 55).toFixed(2)}deg) rotate(${(f.lean - 4).toFixed(2)}deg)`;
      el.style.opacity = side ? "" : `${sat((1.45 - s.turn) * 2.2)}`;
      return !still || open !== n.on;
    });
    wake.current = run.wake;
    // One leaf at a time, well before anybody asks.
    let id = 0;
    const make = (i: number) => {
      if (i >= FILMS.length) return;
      leaf(FILMS[i], hand);
      id = window.setTimeout(() => make(i + 1), 120);
    };
    const near = new IntersectionObserver(([e]) => e.isIntersecting && (near.disconnect(), void Promise.all([fetchAll(), document.fonts.load(`500 20px ${hand}`)]).then(() => (leaves.clear(), run.wake(), make(0)))), { rootMargin: "700px" });
    near.observe(album.current!);
    return () => (near.disconnect(), window.clearTimeout(id), run.stop());
  }, [album]);

  useLayoutEffect(() => {
    const n = now.current;
    n.on = row >= 0;
    if (n.on) {
      const [box, li] = [album.current!.getBoundingClientRect(), album.current!.querySelectorAll(".eve-who li")[row].getBoundingClientRect()];
      n.place = place;
      n.side = innerWidth - box.right > WIDE + 2;
      n.y = n.side ? Math.max(20, li.top + li.height / 2 - box.top - TALL / 2) : li.top - box.top - TALL - 2;
    }
    wake.current();
  }, [row, place, album]);
  useEffect(() => {
    if (row < 0) return;
    // One page of something heavy.
    hush(900, 0.045, 0.16);
    FILMS[place].noise();
  }, [row, place]);

  return (
    <div ref={ref} aria-hidden className="eve-photo" style={{ visibility: "hidden" }}>
      <canvas ref={pic} />
    </div>
  );
}
