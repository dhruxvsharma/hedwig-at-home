import { rnd, sat } from "./eve";
import { cord, type Yarn } from "./cord";
import { ease, glow, sheet, TAU, type C } from "./light";
import { calm, curtain } from "./store";

/* Six things worth hanging up. They're modelled and lit properly, somewhere else, at seventeen angles each, so that when
   one of them turns on its string you see round the side of it. What's in here is the hanging, and what they do. */

const files = import.meta.glob("./orn/*.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>;
export type Orn = "biscuit" | "remembrall" | "sock" | "mistletoe" | "broom" | "bell";
/** What it's up to, and how long it's been at it. */
export type Doing = { t: number; near: number; n: number };

/** `k` is how big it is, and `w`, `h` and `y` are the bit of it that's in the picture, in its own units. */
type Pic = { k: number; w: number; h: number; y: number; n: number; cols?: number };
const PICS = {
  bell: { k: 32, w: 2, h: 2, y: 0.66, n: 17 },
  clap: { k: 32, w: 0.5, h: 1.5, y: 0.35, n: 1 },
  bow: { k: 19, w: 2, h: 1.8, y: -0.28, n: 9 },
  broom: { k: 28, w: 4.6, h: 1.7, y: 0.1, n: 17, cols: 9 },
  biscuit0: { k: 27, w: 1.9, h: 2.3, y: 0.02, n: 17 },
  biscuit1: { k: 27, w: 1.9, h: 2.3, y: 0.02, n: 17 },
  biscuit2: { k: 27, w: 1.9, h: 2.3, y: 0.02, n: 17 },
  sock: { k: 30, w: 1.9, h: 2.4, y: 0.1, n: 17 },
  elf: { k: 26, w: 2.7, h: 1.4, y: -0.04, n: 5 },
  mistletoe: { k: 36, w: 2.2, h: 1.8, y: -0.62, n: 17 },
  band0: { k: 23, w: 2.4, h: 2.7, y: 0.14, n: 17 },
  band1: { k: 23, w: 2.4, h: 2.7, y: 0.14, n: 17 },
  glass: { k: 23, w: 2.4, h: 2.7, y: 0.14, n: 2 },
  smoke: { k: 23, w: 2.4, h: 2.7, y: 0.14, n: 28 },
  sign: { k: 50, w: 2.3, h: 2.02, y: 0.07, n: 9 },
  rod: { k: 50, w: 3.2, h: 1.62, y: 0.29, n: 1 },
  rail: { k: 50, w: 6.3, h: 1.62, y: 0.29, n: 1 },
  link: { k: 50, w: 0.24, h: 0.32, y: 0, n: 2 },
} satisfies Record<string, Pic>;
type Name = keyof typeof PICS;

const got = new Map<string, CanvasImageSource & { width: number; height: number }>();
export const get = async (n: Name) => {
  if (got.has(n)) return;
  await curtain;
  const im = new Image();
  im.src = files[`./orn/${n}.webp`];
  await im.decode();
  got.set(n, await createImageBitmap(im));
};
/** Draws one angle of something, or a bit of two if it's between them, with its own middle where you are. */
export const show = (c: C, name: Name, at: number, tint = "") => {
  const [p, im] = [PICS[name] as Pic, got.get(name + tint)];
  if (!im) return;
  const cols = p.cols ?? p.n;
  const [w, h] = [im.width / cols, im.height / Math.ceil(p.n / cols)];
  const was = c.globalAlpha;
  const f = Math.max(0, Math.min(p.n - 1, at));
  const i = Math.floor(f);
  const put = (j: number, a: number) => {
    c.globalAlpha = was * a;
    c.drawImage(im, (j % cols) * w, Math.floor(j / cols) * h, w, h, (-p.w / 2) * p.k, (-p.h / 2 - p.y) * p.k, p.w * p.k, p.h * p.k);
  };
  put(i, 1);
  if (f - i > 0.04) put(i + 1, f - i);
  c.globalAlpha = was;
};
/** Which picture that is. They're five degrees apart, and there's forty degrees of them either way. */
const angle = (turn: number, n = 17) => ((Math.tanh(turn / 0.72) * 0.69) / 1.396 + 0.5) * (n - 1);

/* ------------------------------------------------------------------- the hanging */

const G = 1500;
/** String, then how far down the weight is, how hard it is to turn, which way it leans by itself, and where it's tied on. */
const BUILD: Record<Orn, { string: number; com: number; spin: number; lean: number; tie: [number, number]; tall: number; mid: number }> = {
  bell: { string: 20, com: 26, spin: 17, lean: 0, tie: [0, 1.46], tall: 74, mid: 46 },
  broom: { string: 52, com: 9, spin: 26, lean: 0.14, tie: [0.12, 0.02], tall: 82, mid: 52 },
  biscuit: { string: 42, com: 24, spin: 15, lean: 0.03, tie: [0, 0.74], tall: 96, mid: 64 },
  remembrall: { string: 28, com: 32, spin: 18, lean: 0, tie: [0, 1.38], tall: 84, mid: 58 },
  sock: { string: 37, com: 34, spin: 20, lean: 0.16, tie: [-0.45, 1.17], tall: 100, mid: 68 },
  mistletoe: { string: 40, com: 26, spin: 18, lean: 0, tie: [0, 0.12], tall: 94, mid: 66 },
};
const CLAPPER = 25;
const REACH = 0.3;
/** They're small, so left to themselves they'd jiggle. This is how fast a thing three times the size would go about it. */
export const SLOW = 0.5;

export class Hanging {
  readonly build;
  /** The string, the thing, how far it's twisted, and what's inside it. */
  a = 0; va = 0;
  b = 0; vb = 0;
  turn = 0; vt = 0;
  p = 0; vp = 0;
  /** How hard it's just been struck, if it has. Whoever reads it puts it back. */
  struck = 0;
  readonly kind: Orn;
  constructor(kind: Orn, i: number) {
    this.kind = kind;
    this.build = BUILD[kind];
    this.turn = [0.2, -0.1, 0.24, -0.2, 0.16, -0.12][i % 6];
  }
  /** Give it a push, from the side, somewhere below where it's tied. */
  push(v: number, off = 0) {
    this.va += v * 0.35;
    this.vb += v * 0.8;
    this.vt += off;
  }
  step(dt: number, wind: number, jerk: number) {
    const { string: L, com: l, spin } = this.build;
    const h = (dt * SLOW) / 3;
    for (let i = 0; i < 3; i++) {
      // The string can only pull. It pulls the thing round, and the thing's weight pulls it straight.
      const bb = ((G * l) / (spin * spin)) * Math.sin(this.a - this.b) - this.vb * 1.9;
      const aa = (-G * Math.sin(this.a) - l * bb * 0.8) / (L + l * 0.2) - this.va * 1.4 + wind * 1.1 + jerk;
      this.va += aa * h;
      this.vb += bb * h;
      this.a = Math.max(-1.25, Math.min(1.25, this.a + this.va * h));
      this.b = Math.max(-1.4, Math.min(1.4, this.b + this.vb * h));
      this.vt += (-7 * this.turn - 0.55 * this.vt + wind * 0.5) * h;
      this.turn += this.vt * h;
      if (this.kind !== "bell") continue;
      this.vp += ((-G / CLAPPER) * Math.sin(this.p) - this.vp * 0.5) * h;
      this.p += this.vp * h;
      const far = this.p - this.b;
      const rel = this.vp - this.vb;
      if (Math.abs(far) > REACH) {
        this.p = this.b + Math.sign(far) * REACH;
        if (rel * far > 0) {
          this.vp = this.vb - rel * 0.42;
          this.vb += rel * 0.13;
          this.vt += rel * 0.05;
          this.struck = Math.max(this.struck, Math.abs(rel));
        }
      }
    }
  }
}

const SILK: readonly [Yarn, Yarn] = [
  ["#4d0c10", "#a3262a", "#f08a72"],
  ["#6d5836", "#dcc8a0", "#fff6dc"],
];

/* ------------------------------------------------------------------- what they do */

const parts: Record<Orn, Name[]> = { bell: ["bell", "clap", "bow"], broom: ["broom"], biscuit: ["biscuit0", "biscuit1", "biscuit2"], remembrall: ["band0", "band1", "glass", "smoke"], sock: ["sock", "elf"], mistletoe: ["mistletoe", "bow"] };
/** Same smoke, but you've forgotten something. */
const redden = () => {
  const from = got.get("smoke")!;
  const el = sheet(from.width, from.height);
  const g = el.getContext("2d")!;
  g.drawImage(from, 0, 0);
  g.globalCompositeOperation = "multiply";
  g.fillStyle = "#ff2a1c";
  g.fillRect(0, 0, el.width, el.height);
  g.globalCompositeOperation = "lighter";
  g.globalAlpha = 0.3;
  g.drawImage(from, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = "destination-in";
  g.drawImage(from, 0, 0);
  got.set("smoke!", el);
};
/** What it keeps the light off. One for each, soft, and it's only ever a bit behind. */
const shade = (name: Name) => {
  const p = PICS[name] as Pic;
  const el = sheet(p.w * p.k + 40, p.h * p.k + 40);
  const g = el.getContext("2d")!;
  g.filter = "blur(5px)";
  g.translate(el.width / 2, el.height / 2 + p.y * p.k);
  show(g, name, 8);
  g.filter = "none";
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = "#050202";
  g.fillRect(0, 0, el.width, el.height);
  return el;
};

const r = rnd(4);
const pests = Array.from({ length: 8 }, (_, i) => ({ a: (i / 8) * TAU, far: 26 + r() * 30, v: (r() > 0.5 ? 1 : -1) * (1.6 + r() * 1.8), y: r() * 20, p: r() * 7, wait: r() * 0.5 }));
const nargles = (c: C, t: number, on: Doing) => {
  if (on.t < 0 || on.t > 5) return;
  c.save();
  c.globalCompositeOperation = "lighter";
  for (const p of pests) {
    const u = sat((on.t - p.wait) / 4.2);
    const go = Math.sin(u * Math.PI) ** 0.6;
    if (u <= 0 || u >= 1) continue;
    const a = p.a + on.t * p.v + Math.sin(on.t * 3 + p.p) * 0.5;
    const [x, y] = [Math.cos(a) * p.far * go + Math.sin(t / 90 + p.p) * 1.4, 26 + Math.sin(a * 1.3) * p.far * 0.55 * go + p.y * go * 0.5];
    const buzz = 0.7 + 0.3 * Math.sin(t / 38 + p.p * 5);
    glow(c, x, y, 11, "214 236 150", 0.55 * go * buzz, 0.2);
    c.fillStyle = `rgb(250 255 226 / ${go})`;
    c.beginPath();
    c.arc(x, y, 1.05, 0, TAU);
    c.fill();
    // Wings. You only ever nearly see them.
    c.strokeStyle = `rgb(240 250 210 / ${0.5 * go})`;
    c.lineWidth = 0.55;
    const w = 2.6 * Math.abs(Math.sin(t / 22 + p.p));
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 2.2, y - w);
    c.moveTo(x, y);
    c.lineTo(x + 2.2, y - w);
    c.stroke();
  }
  c.restore();
};

export type Hung = { draw: (c: C, t: number, on: Doing, h: Hanging, lit: number) => void };
/** Drawn round where it's tied on, with the page's own up being up. */
const BODY: Record<Orn, (c: C, t: number, on: Doing, h: Hanging) => void> = {
  bell(c, _, __, h) {
    show(c, "bell", angle(h.turn));
    c.save();
    // You can see up inside it, so whatever's in there goes behind the near side of the rim.
    c.beginPath();
    c.ellipse(0, 0, 0.71 * 32, 0.1 * 32, 0, Math.PI, TAU);
    c.lineTo(40, 60);
    c.lineTo(-40, 60);
    c.clip();
    c.translate(0, -0.74 * 32);
    c.rotate(h.p - h.b);
    c.translate(0, 0.76 * 32);
    show(c, "clap", 0);
    c.restore();
    c.save();
    c.translate(0, -1.4 * 32);
    c.rotate(-h.b * 0.55);
    show(c, "bow", angle(h.turn * 0.8, 9));
    c.restore();
  },
  broom(c, _, on, h) {
    // While it's out there's only the ribbon.
    if (on.t >= 0) return;
    show(c, "broom", angle(h.turn));
    // It's round the handle twice.
    const [x, y] = [0.12 * 28, -0.03 * 28];
    for (const dx of [-1.3, 1.2]) {
      for (const [w, s] of [[2.3, "#1d0506"], [1.6, "#a3262a"], [0.5, "#f08a72"]] as const) {
        c.strokeStyle = s;
        c.lineWidth = w;
        c.beginPath();
        c.moveTo(x + dx - 0.3, y - 1.8);
        c.quadraticCurveTo(x + dx + 1.4, y + 1.2, x + dx + 0.5, y + 4);
        c.stroke();
      }
    }
  },
  biscuit(c, _, on, h) {
    if (on.n < 3) show(c, `biscuit${on.n}` as Name, angle(h.turn));
  },
  remembrall(c, t, on, h) {
    const blush = Math.max(on.near * 0.45, on.t >= 0 ? sat(on.t / 0.6) * (1 - sat((on.t - 4.2) / 1.2)) : 0);
    show(c, "band1", angle(h.turn));
    show(c, "glass", 0);
    const at = ((t / (blush > 0.1 ? 70 : 105)) % 28) + 0;
    const smoke = (a: number, tint = "") => {
      const was = c.globalAlpha;
      const i = Math.floor(at);
      c.globalAlpha = was * a;
      show(c, "smoke", i, tint);
      c.globalAlpha = was * a * (at - i);
      show(c, "smoke", (i + 1) % 28, tint);
      c.globalAlpha = was;
    };
    if (blush < 1) smoke(0.86 * (1 - blush));
    if (blush > 0) smoke(blush, "!");
    show(c, "glass", 1);
    if (blush > 0.02) {
      c.save();
      c.globalCompositeOperation = "lighter";
      glow(c, 0, 0, 52, "255 56 34", 0.42 * blush, 0.3);
      c.restore();
    }
    show(c, "band0", angle(h.turn));
  },
  sock(c, _, on, h) {
    const lip = [-0.18 * 30, -0.9 * 30];
    // Whoever's in there is about four inches tall, and hopes this is for him.
    const u = on.t;
    if (u >= 0 && u < 4.2) {
      const gone = sat((u - 3.7) / 0.24);
      const up = sat((u - 0.22) / 0.2) * (1 + 0.26 * Math.exp(-(u - 0.22) * 5) * Math.sin((u - 0.22) * 17)) * (1 - ease(gone));
      const face = (u > 1.02 && u < 1.12) || (u > 2.5 && u < 2.6) || (u > 2.72 && u < 2.8) ? 3 : u < 1.05 ? 0 : u < 1.75 ? 1 : u < 2.5 ? 2 : 0;
      c.save();
      c.beginPath();
      c.rect(-60, -110, 120, 110 + lip[1] + 2);
      c.clip();
      c.translate(lip[0] + 3.4, lip[1] + 17 - up * 27);
      c.rotate(-h.b * 0.5 + (face === 1 ? -0.07 : face === 2 ? 0.07 : 0));
      // His ears have to come out one at a time, nearly.
      c.scale(0.3 + 0.62 * up, 0.92);
      show(c, "elf", face);
      c.restore();
    }
    show(c, "sock", angle(h.turn));
    if (u >= 0 && u < 4.2) {
      const grip = sat(u / 0.14) * (1 - sat((u - 3.86) / 0.12));
      c.save();
      c.beginPath();
      c.rect(-60, lip[1] - 3.4, 120, 60);
      c.clip();
      c.translate(lip[0] + 0.6, lip[1] + 1.6 + (1 - grip) * -9);
      c.globalAlpha *= grip;
      c.scale(0.86, 0.9);
      show(c, "elf", 4);
      c.restore();
    }
  },
  mistletoe(c, _, __, h) {
    show(c, "mistletoe", angle(h.turn));
    c.save();
    c.translate(0, -0.1 * 36);
    c.rotate(-h.b * 0.5);
    show(c, "bow", angle(h.turn * 0.8, 9));
    c.restore();
  },
};

/** The broom, by itself, for when it isn't on the string any more. */
export const inFlight = (c: C, bank: number) => show(c, "broom", 8 + bank * 8);

export const MAKE = async (kind: Orn): Promise<Hung> => {
  await Promise.all(parts[kind].map(get));
  if (kind === "remembrall") redden();
  const { tie, string, lean } = BUILD[kind];
  const main: Name = kind === "remembrall" ? "glass" : kind === "biscuit" ? "biscuit0" : (kind as Name);
  const dark = shade(main);
  const p = PICS[main] as Pic;
  const [tx, ty] = [tie[0] * p.k, -tie[1] * p.k];
  return {
    draw(c, t, on, h, lit) {
      const [x, y] = [Math.sin(-h.a) * string, Math.cos(h.a) * string];
      const out = kind === "broom" && on.t >= 0;
      const eaten = kind === "biscuit" && on.n >= 3;
      if (!out && !eaten) {
        c.save();
        c.globalAlpha *= 0.7;
        c.translate(x + 2.5, y + 7);
        c.rotate(h.b + lean);
        c.translate(-tx, -ty);
        c.drawImage(dark, -dark.width / 2, -dark.height / 2 - p.y * p.k);
        c.restore();
      }
      // Twice over the wire, and down. With nothing on it, it curls.
      const loose = out || eaten ? 1 : 0;
      const line = Array.from({ length: 9 }, (_, i) => {
        const u = i / 8;
        return { x: x * u + Math.sin(u * 5) * 3 * loose * u, y: 1 + (y - 1) * u * (1 - 0.2 * loose) };
      });
      cord(c, line, 0.78, 4.6, SILK);
      for (const [w, s] of [[2.5, "#1d0506"], [1.7, "#a3262a"], [0.5, "#f08a72"]] as const) {
        c.strokeStyle = s;
        c.lineWidth = w;
        c.beginPath();
        for (const dx of [-1, 1]) {
          c.moveTo(dx - 0.5, -2.6);
          c.quadraticCurveTo(dx + 1.2, 0, dx * 0.6, 2.7);
        }
        c.stroke();
      }
      c.save();
      if (lit < 0.97) c.filter = `brightness(${0.42 + 0.58 * lit})`;
      c.translate(x, y);
      if (eaten) {
        // Somebody's left the bit with the string through it.
        c.rotate(h.b);
        c.beginPath();
        c.moveTo(-6, -4);
        for (const [px, py] of [[5, -5], [7, 1], [3.6, 3], [2, 6.6], [-1.4, 4.4], [-5, 5.6], [-6.6, 1]]) c.lineTo(px, py);
        c.clip();
        c.translate(-tx, -ty);
        show(c, "biscuit0", 8);
      } else {
        const chew = kind === "biscuit" && on.t >= 0 && on.t < 0.3 ? Math.sin((on.t / 0.3) * Math.PI) : 0;
        // It can tell when you're near. It'd like to be off.
        const keen = kind === "broom" && on.t < 0 && !calm() ? on.near * (0.2 + Math.sin(t / 34) * 0.018) : 0;
        c.rotate(h.b + lean + keen - chew * 0.14);
        c.translate(-tx - keen * 26, -ty);
        BODY[kind](c, t, on, h);
      }
      c.restore();
      if (kind === "mistletoe") {
        c.save();
        c.translate(x, y);
        nargles(c, t, on);
        c.restore();
      }
    },
  };
};
/** How far down to put your hand, and how far down it goes. */
export const place = (kind: Orn) => ({ mid: BUILD[kind].mid, tall: BUILD[kind].tall });
