import { drawBird, PLUMAGE, REST, settledIn } from "./hedwig-at-home-bird";

/* ------------------------------------------------------------------------------------ */
/* The letter. Every sheet of it is made the way a stationer would make it, only quicker:  */
/* the paper is felted, the ornament is pressed into it with a die, the address is         */
/* letterpressed, the lining is painted a brushstroke at a time, and the wax is poured.    */
/* That gives each sheet a colour and a relief, which are kept.                            */
/*                                                                                        */
/* Then, whenever it moves, one shader looks at the whole stack of sheets from above and   */
/* lights it with the same lamp as the pigeon: every fibre, every edge, and the shadow     */
/* each sheet drops on the one below.                                                      */
/*                                                                                        */
/* Lengths are CSS pixels. x is right, y is up, z is toward you.                           */
/* ------------------------------------------------------------------------------------ */

export interface Stationery {
  /** The envelope. */
  paper: string;
  /** The card inside it, and what's printed on that. */
  card: string;
  ink: string;
  /** What the address is printed in, and whether that's foil. */
  address: string;
  foil: boolean;
  /** How the border is made. */
  border: "emboss" | "foil" | "rule" | "ink";
  /** The shape of the flap. */
  flap: "scallop" | "curve" | "point";
  /** How it was made: felted cotton, laid on wires, pressed in linen, or plain. */
  weave: "cotton" | "laid" | "linen" | "felt";
  /** What it goes at the edges, with age and handling. */
  tone: string;
  /** A second accent, foiled: fine gold lines on a paper that's otherwise quiet. */
  gold?: boolean;
  /** Wax with metal in it, 0 to 1. */
  metal?: number;
  /** From a school. A particular sort of school. */
  school?: boolean;
  /** How coarse the paper is, 0 to 1. */
  tooth: number;
  wax: string;
  /** Gold dusted over the seal's device. */
  gilt: boolean;
  lining: "dawn" | "meadow" | "hills" | "moon" | "coast";
  stamps: [string, string];
  /** The cancelling ink. */
  mark: string;
}

export const STATIONERY = {
  /** Ivory cotton with a blind-embossed flap, oxblood wax, and a sky at dawn inside. */
  ivory: {
    weave: "cotton", tone: "#a06a35", gold: true,
    paper: "#efe4d0", card: "#f8f1e2", ink: "#3a2a20", address: "#3b2a22", foil: false, border: "emboss", flap: "scallop", tooth: 1,
    wax: "#701019", gilt: true, lining: "dawn", stamps: ["#a8432f", "#3d6a72"], mark: "#4a3a3c",
  },
  /** Laid parchment, engraved all round in sepia, the way a certificate is. */
  parchment: {
    weave: "laid", tone: "#7a4a1e",
    paper: "#d8bf98", card: "#f4e9d3", ink: "#3b2417", address: "#33200f", foil: false, border: "ink", flap: "curve", tooth: 0.95,
    wax: "#5a0f1e", gilt: true, lining: "coast", stamps: ["#7d3527", "#5f6b4c"], mark: "#3a2620",
  },
  /** Yellowish parchment, addressed in emerald green. You'd know it anywhere. */
  school: {
    weave: "laid", tone: "#8a5a22", school: true,
    paper: "#e8d2a6", card: "#f6ead0", ink: "#0e4a30", address: "#07502f", foil: false, border: "ink", flap: "point", tooth: 1.1,
    wax: "#6d0f1a", gilt: true, lining: "moon", stamps: ["#7a2230", "#2f5a48"], mark: "#3a2620",
  },
  /** Cornflower blue, cream wax, and a field of bluebells at first light. */
  bluebell: {
    weave: "linen", tone: "#4a5f9c",
    paper: "#8fa6d2", card: "#f7efde", ink: "#28345c", address: "#1f2b52", foil: false, border: "emboss", flap: "curve", tooth: 0.7,
    wax: "#efe2c9", gilt: false, lining: "meadow", stamps: ["#c9652b", "#2f4b86"], mark: "#26305a",
  },
  /** Chocolate brown, addressed in white, with hills in the evening. */
  umber: {
    weave: "felt", tone: "#2a1710", metal: 0.62,
    paper: "#5d4133", card: "#f1e4d0", ink: "#4a3024", address: "#f6ead8", foil: false, border: "rule", flap: "point", tooth: 1.15,
    wax: "#a8764a", gilt: false, lining: "hills", stamps: ["#8b4a3a", "#4f7355"], mark: "#1f1411",
  },
  /** Deep teal, foiled in gold, with the moon out. */
  midnight: {
    weave: "linen", tone: "#081a24", metal: 0.6,
    paper: "#1a3b4a", card: "#efe6d6", ink: "#1f3542", address: "#d9b36a", foil: true, border: "foil", flap: "curve", tooth: 1,
    wax: "#b98a3e", gilt: false, lining: "moon", stamps: ["#b98d4b", "#567d8c"], mark: "#0c1a22",
  },
} satisfies Record<string, Stationery>;

export interface Words {
  address: string;
  /** The small line under it. */
  note: string;
  sent: string;
  /** The small lines on the slip, and on the reply. */
  posted: string;
  pleasure: string;
  reply: string;
  refused: string;
  /** The hand it's written in, how large, and the type for the small print. */
  font: string;
  size: number;
  print: string;
}

export interface LetterPose {
  /** Turned over: 0 shows the address, PI shows the flap. */
  flip: number;
  /** Tipped by a finger, in radians. */
  tiltX: number;
  tiltY: number;
  /** How far off the page it is. */
  lift: number;
  /** The flap: 0 shut, PI laid right back, 2 PI folded behind. */
  flap: number;
  /** How bent it is, in radians from its crease to its tip. Above zero the tip's further open than the rest; below, further shut. */
  curl: number;
  /** Wax: 0 none, 1 set. Then broken, 0 to 1. */
  seal: number;
  crack: number;
  /** While it's being pressed: how far the wax has spread, and how molten it is still. Then how far a crack has run across it. */
  spread: number;
  molten: number;
  hair: number;
  /** The card: 0 inside, 1 drawn right out, 2 laid on top. */
  card: number;
  /** Held up by the middle, the card's ends hang too, in pixels, and it swings a little. */
  droop: number;
  sway: number;
  /** The card hasn't been written on yet. */
  blank: number;
  /** The refusal, stamped across the address. */
  refused: number;
  /** Where the lamp has moved to, from where it hangs. */
  lampX: number;
  lampY: number;
  /** Where a pigeon is standing on the top edge, and how firmly. */
  feet: number;
  weight: number;
  /** How far down from that edge it's standing, if it's come down onto the paper. */
  feetY: number;
  /** Its toes over the top edge, each foot 0 to 1, and how big they are beside the letter. */
  holdA: number;
  holdB: number;
  hand: number;
  /** How dark its shadow is on the page. */
  shadow: number;
  /** Held up by the middle, its ends hang: how far, in pixels. Then how much the air is rippling it, and where the ripple's got to. */
  sag: number;
  ripple: number;
  wave: number;
  /** Carried off by its top edge, and seen from behind: 1 has the address the right way up for that. */
  hung: number;
}

export const FLAT: LetterPose = { flip: 0, tiltX: 0, tiltY: 0, lift: 0, flap: 0, curl: 0, seal: 0, crack: 0, spread: 1, molten: 0, hair: 0, card: 0, droop: 0, sway: 0, blank: 0, refused: 0, lampX: 0, lampY: 0, feet: 0, weight: 0, feetY: 0, holdA: 0, holdB: 0, hand: 1, shadow: 1, sag: 0, ripple: 0, wave: 0, hung: 0 };

/** Room left round each sheet, for its edge. */
const M = 10;
/** How far down the flap comes. */
export const flapDepth = (h: number) => Math.round(h * 0.66);
/** How many folds a bent flap is worked out in. */
const FOLDS = 12;
/** How far the flap can be bent at an angle, without going through what's under it. */
export const bend = (flap: number, curl: number) => clamp(curl, -Math.min(1.5, 2 * Math.max(0, Math.PI - flap) + 1.5 * clamp(1 - flap)), 2 * Math.max(0, Math.min(flap, Math.PI - flap)));
/** Where the tip of it is, from the crease: down the letter, and out toward you. */
export const flapTip = (h: number, flap: number, curl: number) => {
  let down = 0;
  let out = 0;
  for (let i = 0; i < FOLDS; i++) {
    const a = flap + curl * ((i + 0.5) / FOLDS - 0.5);
    down += (Math.cos(a) * flapDepth(h)) / FOLDS;
    out += (Math.sin(a) * flapDepth(h)) / FOLDS;
  }
  return [down, out] as const;
};
const SEAL = 17;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
type RGB = [number, number, number];
const rgb = (hex: string): RGB => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)) as RGB;
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const css = (c: RGB, a = 1) => `rgb(${c.map((v) => Math.round(clamp(v, 0, 255))).join(" ")} / ${a})`;

/** The same dice every time, so a letter is the same letter on every visit. */
function dice(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smooth noise, 0 to 1, repeating every `wrap`. */
const LATTICE = (() => {
  const r = dice(7);
  return Float32Array.from({ length: 65536 }, r);
})();
function noise(x: number, y: number, wrap = 256) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = x - i;
  const v = y - j;
  const a = u * u * (3 - 2 * u);
  const b = v * v * (3 - 2 * v);
  const at = (p: number, q: number) => LATTICE[((((p % wrap) + wrap) % wrap) + ((((q % wrap) + wrap) % wrap) << 8)) & 65535];
  const top = at(i, j) + (at(i + 1, j) - at(i, j)) * a;
  const low = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * a;
  return top + (low - top) * b;
}
const fbm = (x: number, y: number, n = 4) => {
  let sum = 0;
  let k = 0.5;
  for (let o = 0; o < n; o++) {
    sum += noise(x + o * 17.3, y + o * 9.1) * k;
    x *= 2.03;
    y *= 2.03;
    k *= 0.5;
  }
  return sum / (1 - 0.5 ** n);
};

/* ------------------------------------------------------------------------------------ */
/* Making sheets                                                                        */
/* ------------------------------------------------------------------------------------ */

type C = CanvasRenderingContext2D;

/** A sheet being made: a colour, and a height at every point. */
/** A canvas, wherever this is being done. */
const blankCanvas = (w: number, h: number) => {
  if (typeof document === "undefined") return new OffscreenCanvas(w, h) as unknown as HTMLCanvasElement;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

class Sheet {
  readonly w: number;
  readonly h: number;
  readonly colour: C;
  readonly height: Float32Array;
  readonly foil: Float32Array;
  edge: Float32Array;
  ink?: Float32Array;
  constructor(
    readonly wide: number,
    readonly tall: number,
    readonly s: number,
  ) {
    this.w = Math.round((wide + M * 2) * s);
    this.h = Math.round((tall + M * 2) * s);
    this.colour = this.page();
    this.height = new Float32Array(this.w * this.h);
    this.foil = new Float32Array(this.w * this.h);
    this.edge = new Float32Array(this.w * this.h).fill(M);
  }
  /** Something to draw on, with the origin at the middle of the sheet's top edge. */
  page(): C {
    const c = blankCanvas(this.w, this.h);
    const x = c.getContext("2d", { willReadFrequently: true })!;
    x.setTransform(this.s, 0, 0, this.s, (this.wide / 2 + M) * this.s, M * this.s);
    x.lineCap = x.lineJoin = "round";
    return x;
  }
  /** Draws a shape, and hands back how much of each point it covers. */
  mask(draw: (c: C) => void) {
    const c = this.page();
    c.fillStyle = c.strokeStyle = "#000";
    draw(c);
    const d = c.getImageData(0, 0, this.w, this.h).data;
    const out = new Float32Array(this.w * this.h);
    for (let i = 0; i < out.length; i++) out[i] = d[i * 4 + 3] / 255;
    return out;
  }
  /** Raises ornament up out of it, rounded over. Hands back its outline, for ink or for foil. */
  carve(draw: (c: C, part: Part) => unknown, by: number) {
    const { w, h, s: k } = this;
    const mask = (part: Part) => this.mask((c) => draw(c, part));
    const stem = mask("stem");
    const leafy = mask("leaf");
    const groove = mask("cut");
    const ds = distance(stem, w, h, k);
    const dl = distance(leafy, w, h, k);
    const both = new Float32Array(w * h);
    const top = new Float32Array(w * h);
    // Struck by a die: a steep shoulder, then almost flat, and highest along the middle.
    const strike = (d: number, soft: number) => smooth(-0.22, 0.42, d) * 0.72 + (1 - (1 - clamp(d / soft)) ** 2) * 0.28;
    for (let i = 0; i < both.length; i++) {
      if (ds[i] < -0.7 && dl[i] < -0.7) continue;
      const gap = stem[i] > 0 ? 0 : smooth(0.22, 0.62, -ds[i]);
      const cut = 1 - groove[i] * 0.9;
      top[i] = Math.max(strike(ds[i], 1) * 1.15, strike(dl[i], 1.5) * gap * (1 - groove[i] * 0.75));
      both[i] = Math.max(stem[i], leafy[i] * gap * cut);
    }
    const fine = blur(top, w, h, 0.16 * k);
    for (let i = 0; i < fine.length; i++) this.height[i] += fine[i] * by;
    return both;
  }
  /** Presses a die into it, or up out of it: `by` high, with a shoulder `soft` wide. */
  press(m: Float32Array, by: number, soft: number) {
    const a = blur(m, this.w, this.h, soft * this.s);
    for (let i = 0; i < a.length; i++) this.height[i] += a[i] * by;
  }
  /** Cuts it to a shape, and lets the edge fall away a little, the way a cut edge does. */
  cut(m: Float32Array, thick = 0.55) {
    this.edge = blur(distance(m, this.w, this.h, this.s), this.w, this.h, 0.3 * this.s);
    for (let i = 0; i < m.length; i++) this.height[i] += thick * smooth(-0.2, 1.3, this.edge[i]);
  }
  /** Lays ink on it. */
  print(m: Float32Array, colour: string, strength = 1) {
    const c = this.colour;
    const img = c.getImageData(0, 0, this.w, this.h);
    const k = rgb(colour);
    for (let i = 0; i < m.length; i++) {
      const a = m[i] * strength;
      if (a < 0.004) continue;
      for (let n = 0; n < 3; n++) img.data[i * 4 + n] = lerp(img.data[i * 4 + n], k[n], a);
    }
    c.putImageData(img, 0, 0);
  }
  /** Foil goes on hot, and flattens whatever the paper was doing under it. */
  iron(m: Float32Array) {
    const flat = blur(this.height, this.w, this.h, 0.8 * this.s);
    for (let i = 0; i < m.length; i++) if (m[i]) this.height[i] = lerp(this.height[i], flat[i], Math.min(1, m[i] * 1.2));
  }
  gild(m: Float32Array) {
    for (let i = 0; i < m.length; i++) this.foil[i] = Math.max(this.foil[i], m[i]);
  }
  /** Colour and edge in one image; slope, foil and hollows in the other. */
  finish(): [Uint8Array, Uint8Array] {
    const { w, h, s, height: H } = this;
    const d = this.colour.getImageData(0, 0, w, h).data;
    const a = new Uint8Array(w * h * 4);
    const b = new Uint8Array(w * h * 4);
    const broad = blur(H, w, h, 1.7 * s);
    // What the raised parts drop on what's beside them: look toward the lamp, and see if anything's in the way.
    const shade = new Float32Array(w * h);
    for (const far of [0.5, 0.9, 1.4, 2, 2.8]) {
      const dx = Math.round(far * 0.35 * s);
      const dy = Math.round(far * 0.94 * s);
      for (let y = dy; y < h; y++)
        for (let x = 0; x < w - dx; x++) {
          const i = y * w + x;
          const over = H[i - dy * w + dx] - H[i] - far * 0.34;
          if (over > shade[i]) shade[i] = over;
        }
    }
    const cast = blur(shade, w, h, 0.25 * s);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        const o = i * 4;
        a[o] = d[o];
        a[o + 1] = d[o + 1];
        a[o + 2] = d[o + 2];
        a[o + 3] = clamp(this.edge[i] / 32 + 0.5) * 255;
        const l = x ? i - 1 : i;
        const r = x < w - 1 ? i + 1 : i;
        const u = y ? i - w : i;
        const n = y < h - 1 ? i + w : i;
        b[o] = clamp((H[l] - H[r]) * 0.5 * s * 0.4 + 0.5) * 255;
        b[o + 1] = clamp((H[n] - H[u]) * 0.5 * s * 0.4 + 0.5) * 255;
        b[o + 2] = this.foil[i] * 255;
        b[o + 3] = clamp((H[i] - broad[i]) * 0.72 - clamp(cast[i] * 1.5) * 0.34 + 0.5) * 255;
      }
    return [a, b];
  }
}

/** Three quick passes of an average, which is as good as a real blur. */
function blur(src: Float32Array, w: number, h: number, r: number) {
  const n = Math.max(0, Math.round(r));
  if (!n) return src.slice();
  let a = src.slice();
  let b = new Float32Array(a.length);
  const k = 1 / (n * 2 + 1);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) {
      const o = y * w;
      let sum = a[o] * (n + 1);
      for (let x = 0; x < n; x++) sum += a[o + Math.min(x, w - 1)];
      for (let x = 0; x < w; x++) {
        sum += a[o + Math.min(x + n, w - 1)] - (x ? a[o + Math.max(x - n - 1, 0)] : a[o]);
        b[o + x] = sum * k;
      }
    }
    for (let x = 0; x < w; x++) {
      let sum = b[x] * (n + 1);
      for (let y = 0; y < n; y++) sum += b[Math.min(y, h - 1) * w + x];
      for (let y = 0; y < h; y++) {
        sum += b[Math.min(y + n, h - 1) * w + x] - (y ? b[Math.max(y - n - 1, 0) * w + x] : b[x]);
        a[y * w + x] = sum * k;
      }
    }
  }
  return a;
}

/** How far each point is inside a shape, in CSS pixels. Below zero is outside. */
function distance(m: Float32Array, w: number, h: number, s: number) {
  const far = 1e6;
  const run = (inside: boolean) => {
    const g = new Float32Array(m.length);
    for (let i = 0; i < g.length; i++) g[i] = m[i] > 0.5 === inside ? far : 0;
    const line = (at: number, step: number, n: number, f: Float32Array, v: Int32Array, z: Float32Array) => {
      for (let q = 0; q < n; q++) f[q] = g[at + q * step];
      let k = 0;
      v[0] = 0;
      z[0] = -far;
      z[1] = far;
      for (let q = 1; q < n; q++) {
        let x = 0;
        for (;;) {
          x = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
          if (x > z[k] || k === 0) break;
          k--;
        }
        if (x > z[k]) k++;
        v[k] = q;
        z[k] = x;
        z[k + 1] = far;
        if (k === 0) z[0] = -far;
      }
      k = 0;
      for (let q = 0; q < n; q++) {
        while (z[k + 1] < q) k++;
        g[at + q * step] = (q - v[k]) ** 2 + f[v[k]];
      }
    };
    const n = Math.max(w, h) + 1;
    const f = new Float32Array(n);
    const v = new Int32Array(n);
    const z = new Float32Array(n + 1);
    for (let x = 0; x < w; x++) line(x, w, h, f, v, z);
    for (let y = 0; y < h; y++) line(y * w, 1, w, f, v, z);
    return g;
  };
  const a = run(true);
  const b = run(false);
  // Along the edge itself, how much of the point is covered says where the edge is, to a fraction of one.
  for (let i = 0; i < a.length; i++) {
    const far = Math.sqrt(a[i]) - Math.sqrt(b[i]);
    a[i] = clamp((m[i] > 0.02 && m[i] < 0.98 ? m[i] - 0.5 : far - Math.sign(far) * 0.5) / s, -16, 16);
  }
  return a;
}

/* ------------------------------------------------------------------------------------ */
/* Ornament                                                                             */
/* ------------------------------------------------------------------------------------ */

/**
 * Ornament comes in two parts, stems and leaves, cut one over the other the way a carver would: each is rounded
 * over by itself, with a gap wherever they meet. Then a graver goes down the middle of each leaf.
 */
type Part = "leaf" | "stem" | "cut";
/** A leaf: full in the middle, with a tip that hooks over. A minus width turns it the other way. */
function leaf(c: C, x: number, y: number, a: number, len: number, wide: number, hook = 0.9) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(len * 0.12, -wide * 1.15, len * 0.72, -wide * 1.35, len, wide * hook);
  c.bezierCurveTo(len * 0.78, wide * 0.02, len * 0.5, wide * 0.95, 0, 0);
  c.fill();
  c.restore();
}
/** The line cut down the middle of one. */
function rib(c: C, x: number, y: number, a: number, len: number, wide: number, hook = 0.9) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.lineWidth = 0.34;
  c.beginPath();
  c.moveTo(len * 0.16, -wide * 0.04);
  c.bezierCurveTo(len * 0.35, -wide * 0.2, len * 0.62, -wide * 0.55, len * 0.86, wide * hook * 0.3);
  c.stroke();
  c.restore();
}
/** A stem that runs out and rolls itself up, putting out leaves as it goes. `side` is which way it rolls. */
function scroll(c: C, part: Part, x: number, y: number, a: number, run: number, r: number, side: 1 | -1, wide = 1.5, leaves = 4, size = 1) {
  const pts: [number, number][] = [];
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const vx = -uy * side;
  const vy = ux * side;
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const off = Math.sin(t * Math.PI) * r * 0.42;
    pts.push([x + ux * run * t + vx * off, y + uy * run * t + vy * off]);
  }
  const cx = x + ux * run + vx * r;
  const cy = y + uy * run + vy * r;
  // Rolled up evenly, so there's always paper showing between one turn and the next.
  const thick = Math.min(wide, r * 0.36);
  for (let i = 1; i <= 50; i++) {
    const t = i / 50;
    const q = r * (1 - t * 0.76);
    const b = -Math.PI / 2 + t * 1.46 * Math.PI * 2;
    pts.push([cx + ux * Math.cos(b) * q + vx * Math.sin(b) * q, cy + uy * Math.cos(b) * q + vy * Math.sin(b) * q]);
  }
  if (part === "stem") {
    for (let i = 0; i < pts.length - 1; i++) {
      const t = i / (pts.length - 1);
      c.lineWidth = thick * (t < 0.4 ? lerp(0.45, 1.12, smooth(0, 0.4, t)) : lerp(1.12, 0.62, smooth(0.4, 1, t)));
      c.beginPath();
      c.moveTo(...pts[i]);
      c.lineTo(...pts[i + 1]);
      c.stroke();
    }
    c.beginPath();
    c.arc(...pts[pts.length - 1], thick * 0.72, 0, 7);
    c.fill();
    return;
  }
  // They lie along the stem and peel away from it only at the tip. The big one wraps the back of the roll.
  const draw = part === "leaf" ? leaf : rib;
  for (const [at, turn, long] of (
    [
      [11, -0.42, 1.5],
      [6, 0.55, 1.05],
      [20, -0.5, 1.2],
      [2, -0.45, 1.15],
      [29, -0.55, 0.85],
    ] as const
  ).slice(0, leaves)) {
    const p = pts[at];
    const n = pts[at + 1];
    const len = (r * 0.8 + run * 0.18) * long * size;
    const way = turn < 0 ? side : -side;
    draw(c, p[0], p[1], Math.atan2(n[1] - p[1], n[0] - p[0]) + side * turn, len, len * 0.27 * way, 1.2);
  }
}
/** A fan of leaves, opening upward from a point: narrow at the root, so there's paper between them. */
function palmette(c: C, part: Part, x: number, y: number, size: number, n = 7, spread = 1.3) {
  if (part === "stem") {
    c.beginPath();
    c.ellipse(x, y - size * 0.05, size * 0.12, size * 0.085, 0, 0, 7);
    c.fill();
    return;
  }
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1)) * 2 - 1;
    const len = size * (1 - Math.abs(t) ** 1.4 * 0.44);
    const wide = (size * 0.86) / n;
    c.save();
    c.translate(x, y);
    c.rotate(-Math.PI / 2 + t * spread);
    c.beginPath();
    if (part === "cut") {
      c.lineWidth = 0.36;
      c.moveTo(len * 0.42, 0);
      c.lineTo(len * 0.86, 0);
      c.stroke();
    } else {
      c.moveTo(size * 0.2, 0);
      c.bezierCurveTo(len * 0.5, -wide * 0.35, len * 0.62, -wide * 1.15, len * 0.86, -wide * 0.85);
      c.quadraticCurveTo(len * 0.98, -wide * 0.5, len, 0);
      c.quadraticCurveTo(len * 0.98, wide * 0.5, len * 0.86, wide * 0.85);
      c.bezierCurveTo(len * 0.62, wide * 1.15, len * 0.5, wide * 0.35, size * 0.2, 0);
      c.fill();
    }
    c.restore();
  }
}
/** A corner piece: two scrolls that share a root, one along each edge. */
function corner(c: C, part: Part, x: number, y: number, sx: 1 | -1, sy: 1 | -1, k = 1) {
  c.save();
  c.translate(x, y);
  c.scale(sx * k, sy * k);
  scroll(c, part, 3.4, 3.4, 0.1, 14, 4.7, 1, 1.7, 4);
  scroll(c, part, 3.4, 3.4, Math.PI / 2 - 0.1, 10, 4.1, -1, 1.55, 4);
  scroll(c, part, 21, 4.4, -0.03, 11, 2.8, 1, 1.1, 3);
  if (part !== "stem") for (const t of [-0.42, 0.42, 0]) (part === "leaf" ? leaf : rib)(c, 0.6, 0.6, Math.PI / 4 + t, t ? 7 : 10, t < 0 ? -1.6 : 1.6, 0);
  c.restore();
}
/** The post's own bird, in one line. */
const DOVE = "M2.6 13.4c2.9.3 5-.7 6.4-2.9L6.3 3.2c3.9.8 6.6 2.9 7.9 5.7.7-1.7 2-2.6 3.6-2.5 1.3.1 2.2.9 2.5 2.1l2.1.9-2.1.8c-.2 4.1-3.1 7.3-7.6 7.8l-4 3 .4-3.6c-3-.3-5.3-1.6-6.5-4z";
function dove(c: C, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size / 20, size / 20);
  c.translate(-12.4, -12);
  c.fill(new Path2D(DOVE));
  c.restore();
}
/** The school crest: four quarters that don't get on, and an H in the middle. For home. */
function shield(c: C, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size / 24, size / 24);
  const edge = new Path2D("M-9 -10.6 Q-4.6 -8.8 0 -11.6 Q4.6 -8.8 9 -10.6 L9.6 -1 C9.6 5.6 5 9.6 0 12.4 C-5 9.6 -9.6 5.6 -9.6 -1 Z");
  c.lineWidth = 1.1;
  c.lineJoin = "round";
  c.stroke(edge);
  c.save();
  c.scale(0.84, 0.84);
  c.clip(edge);
  c.fillRect(-12, -14, 11.6, 13.4);
  c.fillRect(0.4, 0.2, 12, 14);
  // Something in the other two, so they don't feel left out.
  for (let i = 0; i < 4; i++) {
    c.fillRect(1.4, -11.6 + i * 2.7, 10, 0.8);
    c.fillRect(-11.4, 1.6 + i * 2.7, 10, 0.8);
  }
  c.restore();
  c.globalCompositeOperation = "destination-out";
  c.beginPath();
  c.arc(0, -0.6, 5.7, 0, 7);
  c.fill();
  c.globalCompositeOperation = "source-over";
  c.lineWidth = 0.8;
  c.beginPath();
  c.arc(0, -0.6, 4.9, 0, 7);
  c.stroke();
  c.fill(new Path2D("M-3.2 -4 L-0.5 -4 L-0.5 -3.4 L-1.1 -3.1 L-1.1 -1.1 L1.1 -1.1 L1.1 -3.1 L0.5 -3.4 L0.5 -4 L3.2 -4 L3.2 -3.4 L2.6 -3.1 L2.6 1.9 L3.2 2.2 L3.2 2.8 L0.5 2.8 L0.5 2.2 L1.1 1.9 L1.1 -0.1 L-1.1 -0.1 L-1.1 1.9 L-0.5 2.2 L-0.5 2.8 L-3.2 2.8 L-3.2 2.2 L-2.6 1.9 L-2.6 -3.1 L-3.2 -3.4 Z"));
  c.restore();
}
function wreath(c: C, x: number, y: number, r: number) {
  for (const side of [1, -1] as const)
    for (let i = 0; i < 10; i++) {
      const a = Math.PI / 2 - side * (0.28 + i * 0.265);
      const px = x + Math.cos(a) * r;
      const py = y + Math.sin(a) * r;
      const dir = a - side * (Math.PI / 2);
      leaf(c, px, py, dir - side * 0.5, r * 0.34, r * 0.1 * side, 0);
      leaf(c, px, py, dir + side * 0.5, r * 0.3, -r * 0.09 * side, 0);
    }
}

/* ------------------------------------------------------------------------------------ */
/* Painting                                                                             */
/* ------------------------------------------------------------------------------------ */

type Field = (x: number, y: number) => RGB;

/** Paints a scene with a brush: big strokes first, then smaller ones, each a few bristles wide. */
function paint(c: C, w: number, h: number, top: number, scene: Field, seed: number, turn: (x: number, y: number) => number) {
  const r = dice(seed);
  for (const [n, wide, long, loose] of [
    [420, 11, 30, 16],
    [1500, 5, 17, 14],
    [3000, 2.3, 8, 18],
    [6500, 1.1, 4.5, 14],
  ] as const)
    for (let i = 0; i < n * ((w * h) / 34000); i++) {
      const x = (r() - 0.5) * (w + 10);
      const y = top + r() * h;
      const k = scene(x, y);
      const a = turn(x, y) + (r() - 0.5) * 0.6;
      const l = long * (0.6 + r() * 0.7);
      const dx = Math.cos(a) * l * 0.5;
      const dy = Math.sin(a) * l * 0.5;
      const b = (r() - 0.5) * l * 0.35;
      for (let q = 0; q < (wide < 2 ? 1 : 3); q++) {
        const o = (q - 1) * wide * 0.3;
        const shift = (r() - 0.5) * loose * 1.5;
        c.strokeStyle = css([k[0] + shift, k[1] + shift, k[2] + shift * 0.8], 0.72);
        c.lineWidth = wide < 2 ? wide : wide * 0.44;
        c.beginPath();
        c.moveTo(x - dx - Math.sin(a) * o, y - dy + Math.cos(a) * o);
        c.quadraticCurveTo(x - Math.sin(a) * (o + b), y + Math.cos(a) * (o + b), x + dx - Math.sin(a) * o, y + dy + Math.cos(a) * o);
        c.stroke();
      }
    }
}

/** Weather. Big shapes first; then the edges boil. */
function clouds(low: RGB, high: RGB, lit: RGB, warm: RGB, dark: RGB, top: number, h: number): Field {
  const billow = (x: number, y: number) => {
    let sum = 0;
    let k = 0.5;
    for (let o = 0; o < 4; o++) {
      sum += (1 - Math.abs(noise(x + o * 7.7, y + o * 3.3) * 2 - 1)) * k;
      x *= 2.1;
      y *= 2.1;
      k *= 0.48;
    }
    return sum;
  };
  const d = (x: number, y: number) => {
    const u = x / 74 + (fbm(x / 50, y / 40 + 30, 2) - 0.5) * 0.9;
    const q = y / 40 + x / 300;
    return fbm(u + 5.2, q + 11, 2) * 0.62 + billow(u * 1.5 + 2, q * 1.6 + 8) * 0.42;
  };
  return (x, y) => {
    const v = (y - top) / h;
    const here = d(x, y);
    const sun = here - d(x + 6, y - 8);
    const body = smooth(0.5, 0.57, here + (v - 0.5) * 0.1);
    const sky = mix(high, low, smooth(0.1, 1, v));
    const face = mix(dark, mix(warm, lit, smooth(0.0, 0.12, sun)), smooth(-0.14, 0.03, sun));
    return mix(sky, face, body);
  };
}

function hills(top: number, h: number): Field {
  // Furthest first: where the ridge stands, how tall it rolls, how wide, and its colour in shade and in sun.
  const range: [number, number, number, RGB, RGB][] = [
    [0.4, 0.13, 70, [186, 146, 160], [240, 190, 160]],
    [0.5, 0.11, 52, [150, 108, 132], [226, 160, 134]],
    [0.61, 0.09, 60, [116, 82, 104], [206, 138, 104]],
    [0.74, 0.08, 46, [84, 62, 72], [188, 122, 74]],
    [0.87, 0.06, 38, [58, 46, 48], [150, 98, 56]],
  ];
  const sky = clouds([255, 220, 164], [222, 158, 146], [255, 240, 206], [250, 196, 150], [196, 142, 152], top, h * 0.7);
  return (x, y) => {
    const v = (y - top) / h;
    const glow = Math.exp(-(((x - 38) / 58) ** 2) - ((v - 0.36) / 0.17) ** 2);
    let k = mix(sky(x, y), [255, 234, 184], glow * 0.9);
    range.forEach(([at, tall, wide, shade, sun], n) => {
      const line = at - (fbm(x / wide + n * 5.3, n * 3.1, 2) - 0.5) * tall * 2.4;
      if (v < line) return;
      // The sun catches the shoulder of each one, and mist lies at its foot.
      const down = (v - line) / 0.14;
      const catches = Math.exp(-down * 3) * (0.45 + 0.55 * Math.exp(-(((x - 38) / 90) ** 2)));
      k = mix(shade, sun, clamp(catches + (fbm(x / 11, y / 5 + n * 9, 3) - 0.5) * 0.5));
      k = mix(k, [246, 200, 168], smooth(0.45, 1.3, down) * (0.5 - n * 0.09));
    });
    return k;
  };
}

/** Late sun on the sea, and a headland. */
function coast(top: number, h: number): Field {
  const sky = clouds([246, 214, 170], [142, 178, 178], [255, 244, 218], [244, 200, 158], [170, 158, 156], top, h * 0.9);
  return (x, y) => {
    const v = (y - top) / h;
    const shore = 0.5 - smooth(10, 120, x) * 0.17 * (0.7 + fbm(x / 22, 4, 3) * 0.6);
    if (v < 0.5) {
      if (v > shore) return mix([112, 122, 104], [186, 152, 112], fbm(x / 10, y / 5, 3) * 1.5 - 0.3);
      return sky(x, y);
    }
    const near = (v - 0.5) / 0.5;
    const swell = noise(x / (9 + near * 16), y / (1 + near * 2.4));
    const k = mix([120, 168, 166], [44, 104, 116], near + (swell - 0.5) * 0.9);
    const path = Math.exp(-(((x + 26) / (10 + near * 34)) ** 2));
    return mix(k, [255, 232, 188], clamp(path * (swell * 1.7 - 0.25) + (swell > 0.8 ? 0.25 : 0)));
  };
}

/** First light, with the mist still down, over a field of bluebells. */
function meadow(top: number, h: number): Field {
  const range: [number, number, number, RGB, RGB][] = [
    [0.385, 0.06, 60, [170, 176, 206], [238, 212, 206]],
    [0.42, 0.045, 46, [136, 148, 190], [214, 192, 204]],
    [0.45, 0.03, 52, [106, 122, 166], [176, 168, 196]],
  ];
  const sky = clouds([250, 224, 194], [122, 150, 204], [255, 247, 228], [246, 206, 190], [158, 160, 194], top, h * 0.62);
  return (x, y) => {
    const v = (y - top) / h;
    const glow = Math.exp(-(((x + 34) / 74) ** 2) - ((v - 0.35) / 0.13) ** 2);
    let k = mix(sky(x, y), [255, 238, 200], glow * 0.85);
    range.forEach(([at, tall, wide, shade, sun], n) => {
      const line = at - (fbm(x / wide + n * 4.1 + 2, n * 2.7, 2) - 0.5) * tall * 2.4;
      if (v < line) return;
      const down = (v - line) / 0.07;
      k = mix(shade, sun, clamp(Math.exp(-down * 2.4) * (0.35 + 0.6 * Math.exp(-(((x + 34) / 80) ** 2))) + (fbm(x / 10, y / 5 + n * 9, 3) - 0.5) * 0.45));
      k = mix(k, [240, 222, 218], smooth(0.3, 1.1, down) * (0.5 - n * 0.12));
    });
    // The field. The flowers lie in drifts, closer together the further off they are, with the green showing between.
    const edge = 0.468 + (fbm(x / 40, 9, 2) - 0.5) * 0.03;
    if (v < edge) return k;
    const near = clamp((v - edge) / 0.4);
    const drift = fbm(x / (16 + near * 20), y / (3 + near * 7) + 4, 3);
    const field = mix([128, 146, 140], [74, 104, 98], near);
    const bells = mix(mix([132, 138, 192], [90, 100, 162], near), [192, 188, 222], clamp((noise(x / 3, y / 1.6) - 0.45) * 1.6));
    const lit = mix(field, bells, smooth(0.38, 0.52, drift + (1 - near) * 0.06));
    // Where the light comes across it, and the last of the mist.
    return mix(mix(lit, [250, 222, 206], 0.42 * Math.exp(-(((x + 34) / 50) ** 2)) * (1 - near)), [226, 218, 228], 0.55 * smooth(0.05, 0, v - edge));
  };
}

function line(set: Stationery, c: C, w: number, h: number, top: number) {
  if (set.lining === "meadow") return paint(c, w, h, top, meadow(top, h), 13, (x, y) => (noise(x / 24, y / 15) - 0.5) * ((y - top) / h > 0.45 ? 0.9 : 1.7));
  if (set.lining === "coast") return paint(c, w, h, top, coast(top, h), 29, (x, y) => ((y - top) / h > 0.5 ? 0 : (noise(x / 30, y / 18) - 0.5) * 1.6));
  if (set.lining === "hills") return paint(c, w, h, top, hills(top, h), 5, (x, y) => (noise(x / 20, y / 14) - 0.5) * 1.2);
  const drift = (x: number, y: number) => (fbm(x / 40 + 2, y / 26 + 7, 2) - 0.5) * 5;
  if (set.lining === "dawn") return paint(c, w, h, top, clouds([236, 208, 190], [98, 142, 176], [255, 243, 224], [246, 198, 172], [134, 142, 168], top, h), 11, drift);
  paint(c, w, h, top, clouds([70, 108, 126], [18, 36, 58], [236, 214, 178], [150, 146, 150], [38, 58, 80], top, h), 17, drift);
  // The moon, and enough stars to steer by.
  const g = c.createRadialGradient(17, top + 29, 3, 17, top + 29, 26);
  g.addColorStop(0, "rgb(255 236 196 / 0.75)");
  g.addColorStop(1, "rgb(255 236 196 / 0)");
  c.fillStyle = g;
  c.fillRect(-w, top, w * 2, h);
  c.fillStyle = "#fbeecd";
  c.beginPath();
  c.arc(17, top + 29, 5.5, 0, 7);
  c.fill();
  const r = dice(9);
  for (let i = 0; i < 34; i++) {
    c.globalAlpha = 0.35 + r() * 0.6;
    c.beginPath();
    c.arc((r() - 0.5) * w, top + r() * h * 0.5, 0.3 + r() * 0.45, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
}

/* ------------------------------------------------------------------------------------ */
/* The sheets themselves                                                                */
/* ------------------------------------------------------------------------------------ */

/** Paper, before anything's done to it: not one colour but a few, very close, with the odd fleck in it. */
function pulp(sheet: Sheet, colour: string, seed: number, flecks = 1) {
  const { colour: c, wide, tall } = sheet;
  const k = rgb(colour);
  const light = (k[0] + k[1] + k[2]) / 765;
  c.fillStyle = colour;
  c.fillRect(-wide / 2 - M, -M, wide + M * 2, tall + M * 2);
  const r = dice(seed);
  for (let i = 0; i < 60; i++) {
    const x = (r() - 0.5) * wide;
    const y = r() * tall;
    const q = 14 + r() * 40;
    const g = c.createRadialGradient(x, y, 0, x, y, q);
    const up = r() > 0.5;
    g.addColorStop(0, css(up ? mix(k, [255, 250, 236], 0.5) : mix(k, [96, 62, 30], 0.4), 0.075));
    g.addColorStop(1, css(k, 0));
    c.fillStyle = g;
    c.fillRect(-wide / 2 - M, -M, wide + M * 2, tall + M * 2);
  }
  for (let i = 0; i < (wide * tall * flecks) / 120; i++) {
    const x = (r() - 0.5) * wide;
    const y = r() * tall;
    const a = r() * 7;
    const l = 0.4 + r() ** 4 * 3.2;
    c.strokeStyle = css(r() > 0.4 ? mix(k, light > 0.5 ? [92, 60, 32] : [12, 8, 8], 0.7) : mix(k, [255, 252, 240], 0.75), (0.1 + r() * 0.26) * (light > 0.5 ? 1 : 0.62));
    c.lineWidth = 0.16 + r() * 0.2;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 0.7) * l * 1.6, y + Math.sin(a + 0.7) * l * 1.6);
    c.stroke();
  }
}

/**
 * What makes it that paper and no other: the marks of the mould it was made on, a colour that's never the same
 * twice across it, darker at the edges where it's been handled, and rubbed pale along the very edge itself.
 */
function grain(sheet: Sheet, kit: Stationery, seed: number, worn = 1) {
  const { w, h, s, height, edge } = sheet;
  const r = dice(seed);
  const tone = rgb(kit.tone);
  const base = rgb(kit.paper);
  const pale = mix(base, [255, 250, 238], 0.55);
  const img = sheet.colour.getImageData(0, 0, w, h);
  const d = img.data;
  const T = Math.PI * 2;
  for (let y = 0; y < h; y++) {
    const py = y / s;
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (edge[i] < -1.5) continue;
      const px = x / s;
      const cloud = noise(px / 31 + seed, py / 19 + seed) - 0.5;
      const blotch = noise(px / 6.5 + seed, py / 5 + 7) - 0.5;
      let lift = 0;
      if (kit.weave === "laid") {
        // Wires close together, and every so often the chain that held them.
        const wire = Math.sin(((py + cloud * 0.8) / 1.45) * T);
        const chain = smooth(0.7, 0, Math.abs(((px + 7 + cloud) % 19) - 9.5));
        lift = wire * 0.075 - chain * 0.07;
      } else if (kit.weave === "linen") {
        // Threads over and under, none of them quite even.
        const a = Math.sin(((px + blotch * 0.35) / 1.5) * T);
        const b = Math.sin(((py + cloud * 0.6) / 1.5) * T);
        lift = (a * (0.6 + noise(py / 9, px / 1.5) * 0.8) + b * (0.6 + noise(px / 9 + 40, py / 1.5) * 0.8)) * 0.05;
      } else if (kit.weave === "felt") lift = (noise(px / 1.1, py / 1.1) - 0.5) * 0.14 + blotch * 0.09;
      else lift = blotch * 0.1;
      height[i] += lift;
      const near = smooth(15, 0, edge[i] + cloud * 9 + blotch * 3) * 0.2 * worn + clamp(-cloud * 1.2 - 0.1) * 0.09;
      const rub = smooth(1, 0.15, edge[i] + blotch * 1.2) * 0.5 * worn;
      const speck = 1 + (r() - 0.5) * 0.045 + blotch * 0.022 + cloud * 0.035 + lift * 0.16;
      for (let n = 0; n < 3; n++) {
        const o = i * 4 + n;
        d[o] = lerp(lerp(d[o], tone[n], near), pale[n], rub) * speck;
      }
    }
  }
  sheet.colour.putImageData(img, 0, 0);
}

/** Nothing with a letter in it lies quite flat. */
function belly(sheet: Sheet, by: number, seed: number) {
  const { w, h, s, height } = sheet;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const px = x / s - M;
      const py = y / s - M;
      const e = Math.min(px, sheet.wide - px, py, sheet.tall - py);
      height[y * w + x] += by * smooth(0, 13, e) + (noise(px / 46 + seed, py / 30 + seed) - 0.5) * by * 0.9;
    }
}

const box = (c: C, x: number, y: number, w: number, h: number, r: number) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
};

function rules(c: C, w: number, h: number, inset: number, gap: number, a: number, b: number) {
  c.lineWidth = a;
  box(c, -w / 2 + inset, inset, w - inset * 2, h - inset * 2, 1.2);
  c.stroke();
  if (!b) return;
  c.lineWidth = b;
  box(c, -w / 2 + inset + gap, inset + gap, w - (inset + gap) * 2, h - (inset + gap) * 2, 0.8);
  c.stroke();
}

/** The two rules, broken where the corner pieces go. */
function broken(c: C, w: number, h: number, inset = 5) {
  rules(c, w, h, inset, 1.9, 0.85, 0.46);
  c.save();
  c.globalCompositeOperation = "destination-out";
  for (const sx of [0, 1]) for (const sy of [0, 1]) c.fillRect(sx ? w / 2 - 40 : -w / 2, sy ? h - 29 : 0, 40, 29);
  c.restore();
}
const corners = (w: number, h: number) => (c: C, part: Part) => {
  for (const sx of [1, -1] as const) for (const sy of [1, -1] as const) corner(c, part, (-sx * w) / 2 + sx * 4, sy > 0 ? 4 : h - 4, sx, sy, 0.98);
};
/** Finishes a piece of ornament the way this paper's border is done. */
function dress(sheet: Sheet, kit: Stationery, art: (c: C, part: Part) => void, by = 1.35) {
  if (kit.border === "emboss") return void sheet.carve(art, by);
  const m = sheet.carve(art, 0);
  if (kit.border === "foil") sheet.iron(m);
  sheet.press(m, -0.42, 0.22);
  if (kit.border === "foil") sheet.gild(m);
  else sheet.print(m, kit.school ? "#6a4320" : kit.address, kit.school ? 0.62 : 0.9);
}
function ruled(sheet: Sheet, kit: Stationery, m: Float32Array) {
  if (kit.border === "emboss" && !kit.gold) return sheet.press(m, 0.85, 0.3);
  if (kit.gold || kit.border === "foil") sheet.iron(m);
  sheet.press(m, kit.gold || kit.border === "foil" ? -0.2 : -0.45, 0.24);
  if (kit.border === "foil" || kit.gold) sheet.gild(m);
  if (kit.border === "ink") sheet.print(m, kit.school ? "#6a4320" : kit.address, kit.school ? 0.6 : 0.88);
  if (kit.border === "rule") sheet.print(m, kit.address, 0.5);
}

/** A stamp: perforated, engraved, and stuck on by hand. */
function stamp(sheet: Sheet, x: number, y: number, tilt: number, ink: string, subject: "bird" | "view", sitter: CanvasImageSource | undefined, type: string) {
  const W = 23;
  const H = 29;
  const place = (c: C) => {
    c.translate(x, y);
    c.rotate(tilt);
  };
  const shape = (c: C) => {
    c.save();
    place(c);
    c.fillRect(-W / 2, -H / 2, W, H);
    c.globalCompositeOperation = "destination-out";
    const bite = (px: number, py: number) => {
      c.beginPath();
      c.arc(px, py, 0.72, 0, 7);
      c.fill();
    };
    for (let i = 0; i <= 11; i++) for (const e of [-1, 1]) bite(-W / 2 + (W * i) / 11, (e * H) / 2);
    for (let i = 0; i <= 14; i++) for (const e of [-1, 1]) bite((e * W) / 2, -H / 2 + (H * i) / 14);
    c.restore();
  };
  const m = sheet.mask(shape);
  // Its shadow, then its paper.
  const under = blur(m, sheet.w, sheet.h, 0.9 * sheet.s);
  const drop = new Float32Array(m.length);
  const dy = Math.round(0.9 * sheet.s);
  for (let i = sheet.w * dy; i < m.length; i++) drop[i] = under[i - sheet.w * dy + 1] * (1 - m[i]);
  sheet.print(drop, "#1a0f08", 0.4);
  sheet.print(m, "#f7efdd");
  // It lies flat over whatever was there.
  for (let i = 0; i < m.length; i++) if (m[i]) {
      sheet.height[i] = lerp(sheet.height[i], 1.9, m[i]);
      sheet.foil[i] *= 1 - m[i];
    }
  sheet.press(m, 0.62, 0.22);

  const c = sheet.colour;
  const k = rgb(ink);
  const q = 8;
  const aw = 18.4;
  const ah = 24.2;
  const art = blankCanvas(aw * q, ah * q);
  const a = art.getContext("2d")!;
  a.scale(q, q);
  const g = a.createLinearGradient(0, 0, 0, ah);
  g.addColorStop(0, css(mix(k, [255, 246, 226], 0.18)));
  g.addColorStop(0.7, css(mix(k, [255, 240, 214], 0.62)));
  g.addColorStop(1, css(mix(k, [255, 240, 214], 0.35)));
  a.fillStyle = g;
  a.fillRect(0, 0, aw, ah);
  if (subject === "bird") {
    // It sat for its portrait.
    const sun = a.createRadialGradient(9.2, 9.5, 1, 9.2, 9.5, 8.5);
    sun.addColorStop(0, "rgb(255 246 222 / 0.95)");
    sun.addColorStop(0.75, "rgb(255 240 210 / 0.55)");
    sun.addColorStop(1, "rgb(255 240 210 / 0)");
    a.fillStyle = sun;
    a.fillRect(0, 0, aw, ah);
    if (sitter) a.drawImage(sitter, 0, 0.2, aw + 1, aw + 1);
    a.fillStyle = css(k);
    a.fillRect(0, 18.4, aw, ah - 18.4);
  } else {
    // Hills and a low sun, in one ink: lighter the further off they are.
    const deep = mix(k, [16, 14, 26], 0.45);
    const paper: RGB = [255, 245, 222];
    const sky = a.createLinearGradient(0, 0, 0, 13);
    sky.addColorStop(0, css(mix(k, paper, 0.45)));
    sky.addColorStop(1, css(mix(k, paper, 0.95)));
    a.fillStyle = sky;
    a.fillRect(0, 0, aw, 18.4);
    a.fillStyle = css(paper);
    a.beginPath();
    a.arc(aw * 0.64, 6.4, 2.1, 0, 7);
    a.fill();
    [0.62, 0.34, 0.08, 0].forEach((far, n) => {
      a.fillStyle = css(n === 3 ? deep : mix(k, paper, far));
      a.beginPath();
      a.moveTo(0, 18.4);
      for (let x = 0; x <= aw + 0.4; x += 0.4) a.lineTo(x, 8 + n * 2.7 - Math.sin(x * (0.42 - n * 0.05) + n * 2.3) * 1.35 - fbm(x / 2 + n * 9, n, 2) * 0.9);
      a.lineTo(aw + 1, 18.4);
      a.fill();
    });
    a.fillStyle = css(k);
    a.fillRect(0, 18.4, aw, ah - 18.4);
  }
  // The engraver's lines.
  a.lineWidth = 0.13;
  a.strokeStyle = css(mix(k, [20, 14, 20], 0.35), 0.34);
  for (let i = 0; i < 40; i++) {
    a.beginPath();
    a.moveTo(0, i * 0.6);
    a.bezierCurveTo(6, i * 0.6 + 0.5, 12, i * 0.6 - 0.5, aw, i * 0.6);
    a.stroke();
  }
  a.strokeStyle = "rgb(255 246 226 / 0.9)";
  a.lineWidth = 0.32;
  a.strokeRect(0.75, 0.75, aw - 1.5, ah - 1.5);
  a.fillStyle = "#fff6e2";
  a.font = `700 4.6px ${type}`;
  a.textBaseline = "middle";
  a.fillText(subject === "bird" ? "1" : "5", 1.9, 21.3);
  a.font = `700 2.05px ${type}`;
  a.textAlign = "right";
  a.fillText("PIGEON", aw - 1.8, 20.4);
  a.fillText("POST", aw - 1.8, 22.6);
  c.save();
  place(c);
  c.imageSmoothingQuality = "high";
  c.drawImage(art, -aw / 2, -ah / 2, aw, ah);
  c.restore();
}

/** The hand stamp that cancels them. Rubber never prints evenly. */
function cancel(sheet: Sheet, x: number, y: number, ink: string) {
  const m = sheet.mask((c) => {
    c.save();
    c.translate(x, y);
    c.rotate(-0.13);
    c.lineWidth = 0.8;
    c.beginPath();
    c.arc(0, 0, 12.2, 0, 7);
    c.stroke();
    c.lineWidth = 0.45;
    c.beginPath();
    c.arc(0, 0, 7.6, 0, 7);
    c.stroke();
    c.font = "700 3.6px ui-sans-serif, system-ui, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const word = (text: string, mid: number, dir: 1 | -1) =>
      [...text].forEach((ch, i) => {
        const a = mid + dir * (i - (text.length - 1) / 2) * 0.33;
        c.save();
        c.rotate(a);
        c.translate(0, -9.85 * dir);
        c.fillText(ch, 0, 0);
        c.restore();
      });
    word("NOT AN OWL", 0, 1);
    word("SORRY", 0, -1);
    dove(c, 0.2, 0, 9);
    c.lineWidth = 0.72;
    for (let i = 0; i < 5; i++) {
      const wy = (i - 2) * 3.7;
      c.beginPath();
      for (let q = 0; q <= 40; q++) {
        const px = -13.4 - Math.abs(i - 2) * -0.6 - q * 0.75;
        c.lineTo(px, wy + Math.sin(q * 0.52) * 0.85);
      }
      c.stroke();
    }
    c.restore();
  });
  for (let i = 0; i < m.length; i++) m[i] *= smooth(0.16, 0.42, noise((i % sheet.w) / 5, Math.floor(i / sheet.w) / 5) * 0.6 + noise((i % sheet.w) / 26, Math.floor(i / sheet.w) / 26) * 0.6);
  sheet.print(m, ink, 0.72);
}

function set(c: C, text: string, x: number, y: number, font: string, size: number, room: number, space = 0) {
  c.font = `${size}px ${font}`;
  c.letterSpacing = `${space}px`;
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  const wide = c.measureText(text).width;
  c.save();
  c.translate(x + space / 2, y);
  const k = Math.min(1, room / wide);
  c.scale(k, k);
  c.fillText(text, 0, 0);
  c.restore();
  c.letterSpacing = "0px";
  return wide * k;
}
/** Rules either side of a line of small print, each ending in a point. */
function wings(c: C, x: number, y: number, half: number, run: number) {
  for (const q of [1, -1]) {
    c.beginPath();
    c.moveTo(x + q * half, y);
    c.lineTo(x + q * (half + run * 0.2), y - 0.45);
    c.lineTo(x + q * (half + run), y);
    c.lineTo(x + q * (half + run * 0.2), y + 0.45);
    c.fill();
  }
}

/** The side with the address on it. */
function makeFront(kit: Stationery, w: number, h: number, s: number, words: Words, sitter?: CanvasImageSource) {
  const sheet = new Sheet(w, h, s);
  pulp(sheet, kit.paper, 31);
  sheet.cut(sheet.mask((c) => (box(c, -w / 2, 0, w, h, 2.6), c.fill())));
  belly(sheet, 1.5, 3);
  grain(sheet, kit, 12);
  // The flap's there on the other side, and it just shows through.
  sheet.press(sheet.mask(flapShape(kit, w, flapDepth(h))), 0.34, 0.9);
  ruled(sheet, kit, sheet.mask((c) => (kit.border === "rule" ? rules(c, w, h, 5.2, 1.9, 0.75, 0.4) : broken(c, w, h))));
  if (kit.border !== "rule") dress(sheet, kit, corners(w, h));

  // The return address is a blind crest: no ink, only the shape of it.
  const cx = -w / 2 + 35;
  const cy = 35.5;
  const crest = (c: C, part: Part) => (part === "leaf" ? wreath(c, cx, cy, 11.4) : part === "stem" && dove(c, cx, cy + 0.2, 13.5));
  if (kit.school) sheet.print(sheet.mask((c) => shield(c, cx + 1, cy + 0.5, 28)), kit.address, 0.88);
  else if (kit.border === "foil") dress(sheet, kit, crest);
  else if (kit.border === "rule") sheet.print(sheet.carve(crest, 0.5), kit.address, 0.9);
  else sheet.carve(crest, 1.2);

  const sx = w / 2 - 25;
  stamp(sheet, sx - 25, 26.5, -0.05, kit.stamps[1], "view", undefined, words.print);
  stamp(sheet, sx, 27.5, 0.035, kit.stamps[0], "bird", sitter, words.print);
  cancel(sheet, sx - 40, 29, kit.mark);

  const text = sheet.mask((c) => {
    // A long tail, on a J or a y, would run into the line below, so it's written a little higher.
    c.font = `${words.size}px ${words.font}`;
    const tail = c.measureText(words.address).actualBoundingBoxDescent;
    const y = h * 0.665 - (words.note ? clamp(tail - 5, 0, 6) : -4);
    set(c, words.address, 0, y, words.font, words.size, w - 56);
    if (!words.note) return;
    const half = set(c, words.note.toUpperCase(), 0, h - 18.4, words.print, 5.6, w - 90, 1.25) / 2;
    wings(c, 0, h - 20.3, half + 5, 17);
  });
  if (kit.foil) sheet.iron(text);
  sheet.press(text, kit.foil ? -0.25 : kit.border === "rule" ? -0.34 : -0.6, 0.2);
  // Its ink is kept apart, so it can fade under a refusal.
  sheet.ink = text;
  return sheet;
}

/** The flap's outline: the right half of it, from the point round to the crease, as beziers in a 126 by 66 box. */
const FLAPS: Record<Stationery["flap"], number[][]> = {
  // Lobes that meet in cusps, and a tongue in the middle for the wax.
  scallop: [
    [8, 66, 16, 63, 18.5, 55.5],
    [19.5, 52, 22, 50.5, 25.5, 51.5],
    [36, 54, 45, 48.5, 49, 41.5],
    [51, 38.5, 54, 38.5, 57, 39],
    [67, 40.5, 77, 34.5, 81, 27.5],
    [83, 24.5, 86, 25, 89, 25.2],
    [98, 25.5, 107, 20.5, 110.5, 14],
    [113, 10.5, 118, 11.5, 126, 8],
  ],
  // The long, soft point of a good envelope.
  curve: [
    [6, 66, 11, 63.5, 17, 60],
    [42, 45.5, 74, 29, 104, 15.5],
    [114, 11, 121, 9.5, 126, 4],
  ],
  // Cut straight, the point barely taken off.
  point: [
    [2.5, 66, 4, 65, 6.5, 63.3],
    [40, 42, 80, 22, 118, 5.5],
    [121, 4.4, 124, 4, 126, 3.8],
  ],
};
const flapShape = (kit: Stationery, w: number, depth: number) => (c: C) => {
  const kx = w / 252;
  const ky = depth / 66;
  const half = FLAPS[kit.flap];
  c.beginPath();
  c.moveTo(0, depth);
  for (const [a, b, d, e, x, y] of half) c.bezierCurveTo(a * kx, b * ky, d * kx, e * ky, x * kx, y * ky);
  // Past the crease it carries on, since that isn't an edge.
  c.lineTo(w / 2, -M);
  c.lineTo(-w / 2, -M);
  c.lineTo(-w / 2, half[half.length - 1][5] * ky);
  for (let i = half.length - 1; i >= 0; i--) {
    const [a, b, d, e] = half[i];
    const [x, y] = i ? half[i - 1].slice(4) : [0, 66];
    c.bezierCurveTo(-d * kx, e * ky, -a * kx, b * ky, -x * kx, y * ky);
  }
  c.fill();
};

/** The flap, from outside. */
function makeFlap(kit: Stationery, w: number, h: number, s: number) {
  const depth = flapDepth(h);
  const sheet = new Sheet(w, depth + 4, s);
  pulp(sheet, kit.paper, 47);
  sheet.cut(sheet.mask(flapShape(kit, w, depth)), 0.75);
  for (let i = 0; i < sheet.height.length; i++) sheet.height[i] += (noise((i % sheet.w) / s / 40 + 9, Math.floor(i / sheet.w) / s / 26) - 0.5) * 1.1;
  grain(sheet, kit, 51, 0.85);

  // The die for it: scrolls that ride out along the edge from a fan in the middle.
  const kx = w / 252;
  const ky = depth / 66;
  const both = (c: C, draw: () => void) => {
    for (const q of [1, -1]) {
      c.save();
      c.scale(q * kx, ky);
      draw();
      c.restore();
    }
  };
  if (kit.flap === "scallop")
    dress(sheet, kit, (c, part) => {
      palmette(c, part, 0, 43 * ky, 24, 9, 1.28);
      both(c, () => {
        // A running scroll: large ones rolling up, small ones rolling down between them.
        scroll(c, part, 2.5, 44.5, 0.06, 9, 5.2, -1, 1.9, 2);
        scroll(c, part, 17, 47.5, -0.26, 17, 6.2, -1, 2.1, 5);
        scroll(c, part, 36, 36.2, -0.42, 14, 3.1, 1, 1.35, 3);
        scroll(c, part, 51, 33, -0.36, 17, 5.1, -1, 1.8, 5);
        scroll(c, part, 69, 23.4, -0.42, 12.5, 2.3, 1, 1.05, 3);
        scroll(c, part, 83, 20.5, -0.36, 13, 3.7, -1, 1.4, 5);
        if (part !== "stem") for (const t of [0.34, -0.34, 0]) (part === "leaf" ? leaf : rib)(c, 99, 14, -0.24 + t, t ? 9 : 15, t < 0 ? -1.7 : 1.7, 0);
      });
    });
  else if (kit.flap === "curve")
    dress(sheet, kit, (c, part) => {
      palmette(c, part, 0, 33 * ky, 18, 7, 1.25);
      both(c, () => {
        scroll(c, part, 2, 34, 0.1, 8, 4.4, -1, 1.6, 2);
        scroll(c, part, 13, 36, -0.34, 16, 4.6, -1, 1.6, 5);
        scroll(c, part, 30, 27.5, -0.42, 13, 2.9, 1, 1.15, 3);
        c.translate(122, 5.5);
        c.scale(-1, 1);
        scroll(c, part, 0, 0, 0.1, 17, 3.7, 1, 1.4, 4);
        scroll(c, part, 20, 1.5, 0.16, 14, 2.7, 1, 1.05, 3);
      });
    });
  if (kit.flap === "point") {
    const crest = sheet.carve((c, part) => (part === "leaf" ? wreath(c, 0, 25, 10.5) : part === "stem" && dove(c, 0, 25.2, 12.5)), 0.5);
    if (!kit.school) sheet.print(crest, kit.address, 0.9);
  }
  // A line that follows the edge in.
  const e = sheet.edge;
  const m = new Float32Array(e.length);
  const at = kit.flap === "scallop" ? 2.1 : 3.2;
  for (let i = 0; i < m.length; i++) {
    const y = Math.floor(i / sheet.w) / s - M;
    const thin = smooth(0.52, 0.26, Math.abs(e[i] - at));
    const second = kit.border === "rule" || kit.flap === "scallop" ? 0 : smooth(0.34, 0.12, Math.abs(e[i] - at - 1.9));
    m[i] = Math.max(thin, second) * smooth(at + 0.4, at + 1.6, y);
  }
  ruled(sheet, kit, m);
  return sheet;
}

/** The back, below the flap: two sides folded in, and the bottom folded up over them. */
function makePocket(kit: Stationery, w: number, h: number, s: number) {
  const sheet = new Sheet(w, h, s);
  pulp(sheet, kit.paper, 59);
  const throat = (x: number) => 3 + (1 - (Math.abs(x) / (w / 2)) ** 1.25) * h * 0.3;
  sheet.cut(
    sheet.mask((c) => {
      c.beginPath();
      c.moveTo(-w / 2, h - 2.4);
      c.lineTo(-w / 2, 0);
      for (let i = 0; i <= 80; i++) {
        const x = (i / 80 - 0.5) * w;
        c.lineTo(x, throat(x));
      }
      c.lineTo(w / 2, 0);
      c.lineTo(w / 2, h - 2.4);
      c.quadraticCurveTo(w / 2, h, w / 2 - 2.4, h);
      c.lineTo(-w / 2 + 2.4, h);
      c.quadraticCurveTo(-w / 2, h, -w / 2, h - 2.4);
      c.fill();
    }),
  );
  belly(sheet, 1.3, 8);
  grain(sheet, kit, 29);
  const up = sheet.mask((c) => {
    c.beginPath();
    c.moveTo(-w / 2 + 1, h + 4);
    c.lineTo(-w / 2 + 2, h - 1);
    c.bezierCurveTo(-w * 0.3, h * 0.66, -w * 0.13, h * 0.44, -9, h * 0.385);
    c.quadraticCurveTo(0, h * 0.36, 9, h * 0.385);
    c.bezierCurveTo(w * 0.13, h * 0.44, w * 0.3, h * 0.66, w / 2 - 2, h - 1);
    c.lineTo(w / 2 - 1, h + 4);
    c.fill();
  });
  sheet.press(up, 0.72, 0.24);
  // The shadow it keeps along its edge.
  const under = blur(up, sheet.w, sheet.h, 1.5 * s);
  for (let i = 0; i < under.length; i++) under[i] = under[i] * (1 - up[i]);
  sheet.print(under, "#2a1608", 0.34);
  if (kit.border !== "rule") {
    dress(sheet, kit, (c, part) => {
      for (const q of [1, -1] as const) corner(c, part, (-q * w) / 2 + q * 4, h - 4, q, -1, 0.92);
    });
    ruled(
      sheet,
      kit,
      sheet.mask((c) => {
        c.lineWidth = 0.75;
        c.beginPath();
        c.moveTo(-w / 2 + 39, h - 5);
        c.lineTo(w / 2 - 39, h - 5);
        c.stroke();
      }),
    );
  }
  return sheet;
}

/** The lining: the inside of the envelope and the inside of the flap, one painting across both. */
function makeLining(kit: Stationery, w: number, h: number, s: number) {
  const depth = flapDepth(h);
  const tall = depth + h * 0.62;
  const sheet = new Sheet(w, tall, s);
  line(kit, sheet.colour, w + M * 2, tall + M * 2, -M);
  // Paint has a thickness, and the light parts were put on last.
  const d = sheet.colour.getImageData(0, 0, sheet.w, sheet.h).data;
  const lum = new Float32Array(sheet.w * sheet.h);
  for (let i = 0; i < lum.length; i++) lum[i] = (d[i * 4] * 0.4 + d[i * 4 + 1] * 0.45 + d[i * 4 + 2] * 0.15) / 255;
  sheet.press(lum, 0.85, 0.22);
  return sheet;
}

/** A card, thick, soft, and torn at the edges: the reply inside, or the slip that's left behind when it goes. */
function makeCard(kit: Stationery, w: number, h: number, s: number, words: Words, slip = false) {
  const sheet = new Sheet(w, h, s);
  pulp(sheet, kit.card, 71, 0.8);
  const m = new Float32Array(sheet.w * sheet.h);
  for (let y = 0; y < sheet.h; y++)
    for (let x = 0; x < sheet.w; x++) {
      const px = x / s - M;
      const py = y / s - M;
      const e = Math.min(px, w - px, py, h - py);
      const tear = (fbm(px / 5.5 + 40, py / 5.5 + 12, 4) - 0.5) * 4.6 + (fbm(px / 1.4, py / 1.4 + 90, 2) - 0.5) * 1.1;
      m[y * sheet.w + x] = clamp((e - 1.5 + tear) * s + 0.5);
    }
  sheet.edge = blur(distance(m, sheet.w, sheet.h, s), sheet.w, sheet.h, 1);
  const feathered = new Float32Array(m.length);
  for (let i = 0; i < m.length; i++) {
    const n = fbm((i % sheet.w) / s / 1.8, Math.floor(i / sheet.w) / s / 1.8 + 50, 2);
    sheet.height[i] += 1.15 * smooth(-0.4, 3.2 + n * 2, sheet.edge[i]);
    feathered[i] = smooth(2.6, 0.2, sheet.edge[i]);
  }
  sheet.print(feathered, "#fffdf6", 0.55);
  // A plate sunk into it, as an engraver's press leaves.
  sheet.press(sheet.mask((c) => (box(c, -w / 2 + 8, 7.5, w - 16, h - 15, 1.6), c.fill())), -0.7, 0.45);
  if (slip) {
    const line = sheet.mask((c) => {
      c.lineWidth = 0.5;
      box(c, -w / 2 + 11, 10.5, w - 22, h - 21, 0.8);
      c.stroke();
    });
    sheet.print(line, kit.ink, 0.5);
  } else {
    // The reply gets the best border: engraved in old gold, a fleuron in every corner.
    const line = sheet.mask((c) => {
      rules(c, w, h, 10.5, 1.8, 0.7, 0.4);
      c.save();
      c.globalCompositeOperation = "destination-out";
      for (const sx of [0, 1]) for (const sy of [0, 1]) c.fillRect(sx ? w / 2 - 32 : -w / 2, sy ? h - 25 : 0, 32, 25);
      c.restore();
    });
    const art = sheet.carve((c, part) => {
      for (const sx of [1, -1] as const) for (const sy of [1, -1] as const) corner(c, part, (-sx * w) / 2 + sx * 9.6, sy > 0 ? 9.6 : h - 9.6, sx, sy, 0.66);
    }, 0);
    for (const m of [line, art]) {
      sheet.press(m, -0.3, 0.2);
      sheet.print(m, "#a3722c", 0.92);
    }
  }
  if (slip) cancel(sheet, w / 2 - 29, 27.5, kit.mark);
  const small = slip ? words.posted : words.pleasure;
  const y = h * (slip ? 0.6 : small ? 0.565 : 0.64);
  const text = sheet.mask((c) => {
    const half = set(c, slip ? words.sent : words.reply, slip ? -14 : 0, y, words.font, words.size * (slip ? 0.96 : 1.12), w - 60) / 2;
    if (small) wings(c, 0, h - 20.4, set(c, small.toUpperCase(), 0, h - 18.6, words.print, 5.2, w - 90, 1.25) / 2 + 5, 17);
    if (slip) return;
    // A flourish either side of it.
    const run = Math.min(20, w / 2 - half - 34);
    if (run < 6) return;
    for (const q of [1, -1]) {
      c.save();
      c.scale(q, 1);
      for (const part of ["stem", "leaf"] as const) scroll(c, part, half + 11, y - 7, -0.12, run, 3, -1, 0.95, 4);
      c.restore();
    }
  });
  sheet.press(text, -0.55, 0.2);
  // Kept apart as well, so there can be a card with nothing on it.
  sheet.gild(text);
  return sheet;
}

/** The wax: poured, then pressed with a die, so there's a thick lip where it was pushed out. */
function makeSeal(kit: Stationery, s: number) {
  const size = SEAL * 2 + 6;
  const sheet = new Sheet(size, size, s);
  const c = size / 2;
  const { w, h } = sheet;
  // Two sticks melted together, and not stirred for long.
  const pour = sheet.colour.createImageData(w, h);
  const wax = rgb(kit.wax);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const px = x / s;
      const py = y / s;
      const u = fbm(px / 9 + 3, py / 9, 3) * 3;
      const v = fbm(px / 7 + u, py / 11 + u * 0.7 + 20, 3);
      const k = mix(wax.map((v) => v * 0.76) as RGB, mix(wax, [255, 226, 206], 0.15), smooth(0.34, 0.68, v));
      pour.data.set([k[0], k[1], k[2], 255], (y * w + x) * 4);
    }
  sheet.colour.putImageData(pour, 0, 0);
  const device = blur(
    sheet.mask((x) => {
      x.save();
      if (kit.school) shield(x, 0, c, 16);
      else dove(x, 0, c + 0.2, 14.5);
      x.lineWidth = 0.55;
      x.beginPath();
      x.arc(0, c, 10.2, 0, 7);
      x.stroke();
      for (let i = 0; i < 28; i++) {
        x.beginPath();
        x.arc(Math.cos((i / 28) * 6.2832) * 8.8, c + Math.sin((i / 28) * 6.2832) * 8.8, 0.36, 0, 7);
        x.fill();
      }
      x.restore();
    }),
    w,
    h,
    0.22 * s,
  );
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const px = x / s - M - c;
      const py = y / s - M - c;
      const a = Math.atan2(py, px);
      const r = Math.hypot(px, py);
      const out = SEAL * (0.925 + 0.05 * Math.sin(a * 3 + 0.8) + 0.03 * Math.sin(a * 5 - 1.1) + 0.022 * Math.sin(a * 8 + 2));
      const e = out - r;
      sheet.edge[i] = clamp(e, -16, 16);
      const lip = SEAL * 0.7;
      // A round lip, a step down into the die, and a floor that isn't quite level.
      const t = clamp((r - lip) / (out - lip));
      const ring = r > lip ? Math.sqrt(Math.max(0, 1 - (t * 2 - 0.86) ** 2 * (t > 0.43 ? 0.78 : 1.35))) * 2.7 + 0.5 : 0;
      const floor = 0.95 + (noise(px / 5 + 40, py / 5 + 40) - 0.5) * 0.35 - smooth(lip - 2.4, lip, r) * 0.2;
      const wall = smooth(lip - 0.5, lip + 0.7, r);
      sheet.height[i] = lerp(floor + device[i] * 1.25, ring, wall) + (noise(px / 2.2 + 9, py / 2.2) - 0.5) * 0.16;
      if (kit.metal) sheet.foil[i] = kit.metal * (0.8 + noise(px * 3, py * 3) * 0.2);
      if (kit.gilt) sheet.foil[i] = smooth(0.35, 0.75, device[i]) * (0.72 + noise(px * 2, py * 2) * 0.28);
    }
  const sm = blur(sheet.height, w, h, 0.25 * s);
  sheet.height.set(sm);
  return sheet;
}

/** The rubber stamp for a letter nobody opened. */
function makeRefusal(w: number, h: number, s: number, words: Words) {
  const sheet = new Sheet(w, h, s);
  const m = sheet.mask((c) => {
    c.translate(0, h * 0.58);
    c.rotate(-0.07);
    c.font = "700 15px ui-sans-serif, system-ui, sans-serif";
    c.letterSpacing = "1.1px";
    c.textAlign = "center";
    c.textBaseline = "middle";
    const text = words.refused.toUpperCase();
    const wide = Math.min(w - 60, c.measureText(text).width);
    c.fillText(text, 0.5, 0.7, wide);
    c.lineWidth = 1.5;
    box(c, -wide / 2 - 9, -13, wide + 18, 26, 2.5);
    c.stroke();
    c.lineWidth = 0.6;
    box(c, -wide / 2 - 6.6, -10.6, wide + 13.2, 21.2, 1.4);
    c.stroke();
  });
  for (let i = 0; i < m.length; i++) {
    const x = (i % sheet.w) / s;
    const y = Math.floor(i / sheet.w) / s;
    sheet.foil[i] = m[i] * smooth(0.2, 0.46, noise(x / 1.1, y / 1.1) * 0.5 + noise(x / 9, y / 9) * 0.6);
  }
  return sheet;
}

/* ------------------------------------------------------------------------------------ */
/* The light                                                                            */
/* ------------------------------------------------------------------------------------ */

const LOOK = `#version 300 es
precision highp float;
uniform vec2 uOrigin; uniform float uScale;
uniform vec4 uSize;    // width, height, flap depth, margin
uniform vec4 uTurn;    // flip, tilt x, tilt y, lift
uniform vec4 uParts;   // flap, seal, crack, card
uniform vec4 uCard;    // width, height, refused, shadow
uniform vec4 uLamp;    // x, y, feet, weight
uniform vec4 uPaper;   // colour of the bare paper, tooth
uniform vec3 uInk; uniform vec4 uHand; uniform float uSlip, uBlank, uMetal, uFeetY; uniform vec3 uHold; uniform vec3 uWriting; uniform vec4 uAir; uniform vec3 uWax; uniform vec3 uBend;
uniform sampler2D uFrontA, uFrontB, uFlapA, uFlapB, uPocketA, uPocketB, uLiningA, uLiningB, uCardA, uCardB, uSealA, uSealB, uMark, uTooth;
out vec4 frag;

const float DEEP = 760.;
mat3 spinX(float a) { float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
mat3 spinY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }

vec3 L;      // the lamp, in the letter's own frame
mat3 toRoom; // from there to the room
vec3 KEY;

/** Where a point is on a sheet's image. The origin's in the middle of its top edge. */
vec2 on(vec2 p, vec2 size) { return vec2((p.x + size.x * .5 + uSize.w) / (size.x + uSize.w * 2.), 1. - (uSize.w - p.y) / (size.y + uSize.w * 2.)); }
// On a bent sheet, the pixel next door can be on another part of it altogether, so how finely to look is worked out, not measured.
float steep = 0.;
vec4 tap(sampler2D t, vec2 u, vec2 size) {
  if (steep <= 0.) return texture(t, u);
  vec2 px = 1. / (uScale * (size + uSize.w * 2.));
  return textureGrad(t, u, vec2(px.x, 0.), vec2(0., px.y / steep));
}
float far(sampler2D t, vec2 p, vec2 size) {
  vec2 u = on(p, size);
  vec2 out_ = max(vec2(0.), abs(u - .5) - .499) * (size + uSize.w * 2.);
  return (tap(t, clamp(u, .001, .999), size).a - .5) * 32. - length(out_);
}
float cover(float d) { float w = steep > 0. ? 1.15 / (uScale * mix(1., steep, .6)) : max(fwidth(d), 1e-4); return clamp(.5 + d / w, 0., 1.); }
float block(vec2 p, vec2 half_) { vec2 q = abs(p) - half_; return -(length(max(q, 0.)) + min(max(q.x, q.y), 0.)); }
/** How much of the lamp a sheet hides, seen from a point some way under its edge. */
float hides(float d, float high) { float b = min(.5 + high * .62, 14.); return smoothstep(-b, b * .75, d) * mix(1., .62, smoothstep(20., 80., high)); }

/** The pigeon's shadow, where it's standing: dark at its toes, and falling away from the lamp. */
float stands(vec2 p) {
  vec2 g = p - vec2(uLamp.z, uSize.y * .5 - uFeetY);
  float under = -g.y, x = g.x + under * .4, on_ = smoothstep(0., 12., uFeetY);
  float body = exp(-pow(x / mix(13., 17., on_), 2.)) * exp(under > 0. ? -under / mix(7., 13., on_) : under / mix(7., 2.5, on_));
  float toes = exp(-pow(g.x / 11., 2.) - pow((g.y + 1.) / 3., 2.)) * on_;
  return clamp(max(body, toes), 0., 1.) * uLamp.w;
}
// Where its toes come over the edge, they press into the paper, and shade it.
float stood_(vec2 p) {
  float s = stands(p);
  if (uHold.x + uHold.y > .01) for (int i = 0; i < 2; i++) {
    float side = i == 0 ? -1. : 1.;
    vec2 g = (p - vec2(uLamp.z, uSize.y * .5)) / uHold.z - vec2(side * 4.7 + .9, -4.2);
    g /= vec2(4.4, 5.2);
    s = max(s, exp(-dot(g, g) * 1.5) * .85 * (i == 0 ? uHold.x : uHold.y));
  }
  return s;
}
vec2 SF, SP, SC, SL, SS;
float sealAt(vec2 p) { return far(uSealA, vec2(p.x, p.y), SS); }

/** Where a crack runs across the wax: just under the tip of the flap, and never straight. */
float crackAt(float x) { return -3. + sin(x * .9) * 1.1 + sin(x * 2.3 + 1.) * .7; }

/**
 * Where a line meets the flap when it's bent, the nearest place there's paper. How far along the line, how far down the
 * flap, and its angle there. It only bends one way, so it's worked out from the side, as a run of short straight folds.
 */
vec3 bent(vec3 o, vec3 d, float from, bool wax_, float slack) {
  vec2 p = vec2(uSize.y * .5, 1.4);
  float len = (uSize.z + (wax_ ? 18. : 3. + slack)) / ${FOLDS}.;
  vec3 best = vec3(1e9, 0., 0.);
  for (int i = 0; i < ${FOLDS}; i++) {
    float an = uParts.x + uBend.x * (min((float(i) + .5) * len / uSize.z, 1.) - .5);
    vec2 e = vec2(-cos(an), sin(an)) * len, g = p - o.yz;
    float den = d.y * e.y - d.z * e.x;
    if (abs(den) > 1e-4) {
      float t = (g.x * e.y - g.y * e.x) / den, u = (g.x * d.z - g.y * d.y) / den;
      if (t > from && t < best.x && u >= -.002 && u <= 1.002) {
        float s = (float(i) + u) * len, x = o.x + d.x * t;
        vec2 v = on(vec2(x, -s), SF);
        bool there = textureLod(uFlapA, clamp(v, .001, .999), 0.).a > .485 - slack / 32. && s < uSize.z + 4. + slack && abs(x) < uSize.x * .5 + 2. + slack;
        // Its half of the wax hangs over the edge a bit. From behind you'd never see it: it broke off flush.
        if (wax_ && uParts.y > 0. && uParts.z > 0. && d.y * sin(an) + d.z * cos(an) < 0. && uSize.z - 4. - s > crackAt(x) - .3 && textureLod(uSealA, clamp(on(vec2(x, uSize.z - 4. - s - SS.y * .5), SS), .001, .999), 0.).a > .49) there = true;
        if (there) best = vec3(t, s, uParts.x + uBend.x * (min(s / uSize.z, 1.) - .5));
      }
    }
    p += e;
  }
  return best;
}

float flapHides(vec3 p) {
  float a = uParts.x;
  if (uBend.x != 0.) {
    vec3 b = bent(p, L, .3, false, 12.);
    if (b.x > 1e8) return 0.;
    // Where the light only skims it, there's hardly a shadow at all.
    return hides(far(uFlapA, vec2(p.x + L.x * (b.x + 2.3), -b.y), SF), b.x + 2.3) * smoothstep(.03, .38, abs(dot(L.yz, vec2(sin(b.z), cos(b.z)))));
  }
  if (a > 2.2) return 0.;
  vec2 hinge = vec2(uSize.y * .5, 1.4), n = vec2(sin(a), cos(a));
  float into = dot(L.yz, n);
  float t = dot(hinge - p.yz, n) / into;
  if (t < -.6 || abs(into) < .02) return 0.;
  // Paper springs back a little, so even shut it stands off what's under it.
  t = max(t, 0.) + 2.3;
  vec3 q = p + L * t;
  float s = dot(q.yz - hinge, vec2(-cos(a), sin(a)));
  if (s < 0.) return 0.;
  return hides(far(uFlapA, vec2(q.x, -s), SF), t);
}
vec2 cardAt() {
  float c = uParts.w;
  // Up out of the pocket, then forward and down on top of it.
  float up = c < 1. ? c : 2. - c;
  return vec2(up * (uCard.y + 9.) - 1., c < 1. ? .55 : 2.6 + sin((c - 1.) * 3.1416) * 11.);
}
/** The card, hanging by the middle of its top edge. */
vec2 given(vec2 at) {
  float e = at.x / (uCard.x * .5), c = cos(uBend.z), n = sin(uBend.z);
  at.y += uBend.y * e * e;
  return vec2(c * at.x - n * at.y, n * at.x + c * at.y);
}
float cardHides(vec3 p) {
  if (uParts.w <= 0.) return 0.;
  vec2 k = cardAt();
  float t = (k.y - p.z) / L.z;
  if (t < .05) return 0.;
  vec2 q = p.xy + L.xy * t;
  return hides(far(uCardA, given(vec2(q.x, q.y - k.x - uCard.y * .5)), SC), t);
}
float sealY() { return uSize.y * .5 - uSize.z + 4.; }
float sealHides(vec3 p) {
  if (uParts.y <= 0.) return 0.;
  float t = 2.6 / L.z;
  vec2 q = (p.xy + L.xy * t - vec2(0., sealY())) / max(uWax.x, .05);
  float half_ = uParts.z > 0. ? smoothstep(1.2, -.4, q.y - crackAt(q.x)) : 1.;
  return hides(sealAt(vec2(q.x, q.y - SS.y * .5)), t * .7) * half_;
}
float pocketHides(vec3 p) {
  float t = (1.2 - p.z) / L.z;
  if (t < .05) return 0.;
  vec2 q = p.xy + L.xy * t;
  return hides(far(uPocketA, vec2(q.x, q.y - uSize.y * .5), SP), t);
}

/** Paper under a lamp. x is right, y is up and n is out, for the sheet as it lies. */
vec3 lit(vec3 albedo, vec4 relief, vec2 p, vec3 x, vec3 y, vec3 n, float open, float tooth, float glossy) {
  vec3 felt = texture(uTooth, p / 128.).xyz;
  vec2 slope = (relief.xy - .5) * 5. + (felt.xy - .5) * .72 * tooth;
  vec3 m = normalize(n + x * slope.x * .5 + y * slope.y * .5);
  float day = max(dot(m, L), 0.) / .62, flat_ = max(dot(n, L), 0.) / .62;
  // Relief is what makes it paper, so the lamp is hung low enough to rake across it.
  float rake = flat_ + (day - flat_) * 1.45;
  // It never goes black in there: light comes through paper, and off it.
  rake = max(rake, 0.) * .86 + .14 * flat_;
  float hollow = clamp((relief.w - .5) * 1.7, -.8, .3);
  vec3 c = albedo * (1. + (felt.z - .5) * .13 * tooth);
  vec3 sky = vec3(.43, .42, .435), sun = vec3(.6, .58, .545);
  vec3 o = c * (sky * (1. + hollow * .9) * (.55 + .45 * open) + sun * rake * open * (1. + max(hollow, 0.) * .35 + min(hollow, 0.) * 1.05));
  // Down in the shade, paper picks up its own colour.
  o += c * c * (1. - open) * vec3(.13, .08, .05);
  // Light that's bounced about in a crease comes out warmer than it went in.
  o += c * c * max(-hollow, 0.) * vec3(.34, .19, .07);
  // Foil: it hasn't a colour so much as whatever's in the room.
  if (relief.z > .02) {
    vec3 w = toRoom * normalize(n + (x * (relief.x - .5) + y * (relief.y - .5)) * 1.7 + (x * (felt.x - .5) + y * (felt.y - .5)) * .05);
    vec3 r = reflect(vec3(0., 0., -1.), w);
    float e = r.y * 1.5 + r.x * .9 + uLamp.x * 1.3 + p.x * .0085 + p.y * .006 + (felt.z - .5) * .1 + 1.1;
    float band = .5 + .5 * sin(e * 4.2);
    vec3 gold = mix(vec3(.42, .235, .07), vec3(.86, .6, .235), smoothstep(.05, .7, band));
    gold = mix(gold, vec3(1.25, 1.05, .68), pow(band, 7.));
    gold += pow(max(dot(normalize(KEY + vec3(0., 0., 1.)), w), 0.), 60.) * vec3(1., .85, .5);
    o = mix(o, gold * (.42 + .58 * open), relief.z);
  }
  return o;
}
vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
vec4 over(vec4 a, vec4 b) { return a + b * (1. - a.a); }
vec4 sheet(vec3 c, float a) { return vec4(c * a, a); }

/** The card: what's written on it, and whether it's been written yet. */
vec3 card(vec2 at, float open, out float edge) {
  if (uBend.y != 0. || uBend.z != 0.) at = given(at);
  vec2 u = on(at, SC);
  vec4 b = texture(uCardB, u);
  float ink = 1. - (1. - b.z) * (1. - b.z);
  vec3 c = mix(lin(texture(uCardA, u).rgb), uWriting, ink * .95 * (1. - uBlank));
  b = mix(vec4(b.xy, 0., b.w), vec4(.5, .5, 0., .5), uBlank);
  edge = cover(far(uCardA, at, SC));
  return lit(c, b, at + 40., vec3(1., 0., 0.), vec3(0., 1., 0.), vec3(0., 0., 1.), open, 1.1, 0.);
}
mat3 lies; // how the paper the wax is on lies in the room
vec4 wax(vec2 q, float a) {
  vec2 p = vec2(q.x, q.y - SS.y * .5);
  float d = sealAt(p);
  float k = cover(d) * a;
  if (k <= 0.) return vec4(0.);
  vec2 u = on(p, SS);
  vec4 b = texture(uSealB, u);
  vec3 c = lin(texture(uSealA, u).rgb);
  c = mix(c, lin(texture(uSealA, vec2(.5, .26)).rgb), smoothstep(.2, .75, uWax.y) * .92);
  // Molten, it hasn't taken the print yet. It's a bead, with a fat round edge.
  float melt = uWax.y;
  vec2 slope = (b.xy - .5) * 5. * (1. - melt * .8);
  slope += normalize(q + 1e-4) * smoothstep(7., .5, d) * melt * 1.1;
  b.z *= 1. - smoothstep(.35, .8, melt);
  vec3 n = normalize(vec3(slope * .62, 1.));
  vec3 w = lies * n;
  float nl = dot(w, KEY), hollow = clamp((b.w - .5) * 1.4, -.5, .3) * (1. - melt * .85);
  // Light goes a little way into wax before it comes back.
  vec3 deep = c * mix(vec3(.5), vec3(1.25), smoothstep(-.35, .95, nl)) + c * vec3(.32, .1, .07) * smoothstep(.6, 0., abs(nl - .3));
  deep *= 1. + hollow * 1.1;
  vec3 r = reflect(vec3(0., 0., -1.), w);
  float win = smoothstep(.17, .05, length((r.xy - vec2(.3 + uLamp.x * .5, .72)) * vec2(.8, 1.)));
  float glow = pow(max(dot(normalize(KEY + vec3(0., 0., 1.)), w), 0.), 26.);
  float rim = pow(1. - max(w.z, 0.), 3.);
  vec3 o = deep * (1. + melt * .22) + win * (.72 + melt * .5) + glow * (.17 + melt * .4) * vec3(1., .94, .88) + rim * .1;
  // Hot wax lets more of the light through.
  o += c * c * vec3(1.1, .5, .3) * melt;
  if (b.z > .02) {
    float band = .5 + .5 * sin((r.y * 1.5 + r.x + uLamp.x) * 4.);
    vec3 gold = mix(vec3(.3, .16, .045), vec3(.95, .68, .28), band) + glow * .5;
    // Metal in the wax takes the colour of the wax.
    if (uMetal > 0.) gold = c * mix(vec3(.55), vec3(2.6, 2.4, 2.1), band * band) * (1. + hollow) + glow * vec3(.5, .42, .3) + win * .3;
    o = mix(o, gold, b.z * .92);
  }
  o *= mix(.72, 1., smoothstep(0., 1.4, d));
  if (uWax.z > 0.) {
    // A crack: dark down the middle, and pale along one lip, where it's chipped.
    float y = q.y - crackAt(q.x), ran = smoothstep(0., 3., mix(-21., 24., uWax.z) - q.x);
    if (uParts.z <= 0.) {
      o *= 1. - .82 * ran * smoothstep(1.1, .2, abs(y));
      o += c * 1.3 * ran * smoothstep(.55, .1, abs(y + .95));
    } else o += c * 1.1 * smoothstep(1.3, .2, abs(y));
  }
  return sheet(o, k);
}

void main() {
  vec2 q = (gl_FragCoord.xy - uOrigin) / uScale;
  float W = uSize.x, H = uSize.y, F = uSize.z;
  SF = vec2(W, F + 4.); SP = vec2(W, H); SC = uCard.xy; SL = vec2(W, F + H * .62); SS = vec2(${(SEAL * 2 + 6).toFixed(1)});
  KEY = normalize(vec3(.3 + uLamp.x * .35, .8 + uLamp.y * .25, .78));
  mat3 R = spinX(uTurn.x + uTurn.y) * spinY(uTurn.z);
  mat3 back = transpose(R);
  vec3 ro = back * vec3(0., 0., DEEP - uTurn.w), rd = back * normalize(vec3(q, -DEEP));
  // In the air it's only paper. The ends hang from where it's held, and a ripple runs along it.
  float curl = 0.;
  if (uAir.x != 0. || uAir.y != 0.) {
    float x = clamp((ro.x - rd.x * ro.z / rd.z) / (W * .5), -1.15, 1.15), w = x * 2.6 - uAir.z;
    q.y += uAir.x * x * x + uAir.y * sin(w) * x * x;
    rd = back * normalize(vec3(q, -DEEP));
    curl = -x * uAir.x * .045 + cos(w) * abs(x) * uAir.y * .085;
  }
  L = back * KEY; L.x += curl; toRoom = R;
  bool over_ = rd.z > 0.;
  if (over_) {
    ro.yz *= -1.; rd.yz *= -1.; L.yz *= -1.;
    toRoom = R * mat3(1., 0., 0., 0., -1., 0., 0., 0., -1.);
  }
  // Up in the open there's light from all round, so it never turns quite dark.
  L.z = max(L.z, uAir.w > .5 ? .46 : .12); L = normalize(L);
  lies = toRoom;
  vec4 o = vec4(0.);
  vec3 X = vec3(1., 0., 0.), Y = vec3(0., 1., 0.), Z = vec3(0., 0., 1.);
  float t;

  if (uSlip > 0.) {
    t = -ro.z / rd.z;
    vec3 p = ro + rd * t;
    float edge; vec3 c = card(p.xy - vec2(0., SC.y * .5), 1., edge);
    o = sheet(c, edge);
    W = SC.x; H = SC.y;
  } else if (!over_) {
    t = (1.2 - ro.z) / rd.z;
    vec3 p = ro + rd * t;
    float way = uAir.w > .5 ? -1. : 1.;
    p.xy *= way;
    vec2 at = vec2(p.x, p.y - H * .5), u = on(at, SP);
    float d = far(uFrontA, at, SP);
    vec3 c = lin(texture(uFrontA, u).rgb);
    vec4 r = texture(uFrontB, u);
    vec2 ink = texture(uMark, u).rg;
    ink.r = (1. - (1. - ink.r) * (1. - ink.r)) * (1. - uCard.z * .78);
    if (uHand.a > 0.) r.z = max(r.z, ink.r); else c = mix(c, uHand.rgb, ink.r * .96);
    c = mix(c, uInk, ink.g * uCard.z * .9);
    r.z *= 1. - ink.g * uCard.z;
    // Where the pigeon stands, it's a little darker.
    float stood = stood_(p.xy);
    o = sheet(lit(c, r, p.xy, X * way, Y * way, Z, 1. - stood * .6, uPaper.w, 0.), cover(d));
  } else {
    float a = uParts.x;
    // Wax. Broken, half of it stays on the pocket, and half goes with the flap.
    vec4 stuck = vec4(0.);
    if (uParts.y > 0.) {
      t = (3.2 - ro.z) / rd.z;
      vec2 s = (ro + rd * t).xy - vec2(0., sealY());
      vec4 w = wax(s / max(uWax.x, .05), 1.);
      w.rgb *= 1. - stood_((ro + rd * t).xy) * .5 * (1. - uWax.y * .5);
      if (uParts.z <= 0.) o = w; else stuck = w * cover(crackAt(s.x) - s.y);
      // And a few crumbs, off it as it goes.
      if (uParts.z > 0. && uParts.z < 1.) for (int i = 0; i < 7; i++) {
        float n = float(i), z = uParts.z * .9, turn_ = fract(n * .618 + .13) * 3.6 - .25;
        vec2 at = vec2(n * 4.6 - 14., -2.) + vec2(cos(turn_), sin(turn_) * .9 + .35) * (34. + 26. * fract(n * .37)) * z - vec2(0., 150. * z * z);
        float r = .75 + .75 * fract(n * .73), d = r - length((s - at) * vec2(1., 1.25));
        vec3 c = lin(texture(uSealA, vec2(.5, .3)).rgb) * mix(.6, 1.7, smoothstep(-r, r, dot(s - at, vec2(.5, .8))));
        o = over(o, sheet(c, cover(d) * smoothstep(1., .7, uParts.z)));
      }
    }
    vec2 k = cardAt();
    // The card, once it's out on top.
    if (uParts.w >= 1.) {
      t = (k.y - ro.z) / rd.z;
      vec3 p = ro + rd * t;
      vec2 at = vec2(p.x, p.y - k.x - uCard.y * .5);
      float edge, stood = stood_(p.xy);
      vec3 c = card(at, 1. - stood * .5, edge);
      o = over(o, sheet(c, edge));
    }
    // The flap: hinged along the top.
    vec2 hinge = vec2(H * .5, 1.4), dn = vec2(-cos(a), sin(a)), n = vec2(sin(a), cos(a));
    vec4 lid = vec4(0.);
    if (a < 4.6) {
      float into, s;
      vec3 p;
      bool there = true;
      if (uBend.x != 0. || (uParts.z > 0. && uParts.y > 0.)) {
        vec3 b = bent(ro, rd, 0., true, 0.);
        there = b.x < 1e8;
        t = there ? b.x : 0.;
        s = b.y;
        dn = vec2(-cos(b.z), sin(b.z)); n = vec2(sin(b.z), cos(b.z));
        p = ro + rd * t;
        into = dot(rd.yz, n);
        steep = max(abs(into), .12);
      } else {
        into = dot(rd.yz, n);
        t = dot(hinge - ro.yz, n) / into;
        p = ro + rd * t;
        s = dot(p.yz - hinge, dn);
      }
      vec2 at = vec2(p.x, -s), u = on(at, SF);
      float d = min(far(uFlapA, at, SF), s + .6);
      if (!there) d = -9.;
      vec3 up = vec3(0., -dn), out_ = vec3(0., n);
      if (into < 0.) {
        float shut = 1. - sealHides(p) * .8;
        shut *= (1. - cardHides(p) * .8) * (1. - stood_(p.xy) * .62 * smoothstep(1.2, .2, a));
        vec4 b = tap(uFlapB, u, SF);
        vec3 face = lin(tap(uFlapA, u, SF).rgb);
        lid = sheet(lit(face, b, at, X, up, out_, shut, uPaper.w, 0.), cover(d));
        if (uParts.y > 0. && uParts.z > 0. && there) {
          vec2 q_ = vec2(p.x, F - 4. - s);
          lies = toRoom * mat3(X, up, out_);
          lid = over(wax(q_ / max(uWax.x, .05), 1.) * cover(q_.y - crackAt(q_.x)), lid);
          lies = toRoom;
        }
      } else {
        // Laid back, it shows its lining, with a margin of bare paper round it.
        vec2 v = on(vec2(p.x, s - F), SL);
        float edge = d - 3.4, inlay = cover(edge) * step(0., s);
        vec3 paint = lit(lin(tap(uLiningA, v, SL).rgb), tap(uLiningB, v, SL), at, X, -up, -out_, 1. - cardHides(p) * .75, .2, 0.);
        vec3 bare = lit(uPaper.rgb, vec4(.5, .5, 0., .5), at, X, -up, -out_, (1. - cardHides(p) * .75) * mix(1., .78, smoothstep(-1.4, 0., edge)), uPaper.w, 0.);
        // A fine gold line where the painting stops.
        float line = smoothstep(.55, .2, abs(edge + .75)) * step(2., s);
        bare = mix(bare, lit(uPaper.rgb, vec4(.5, .5, 1., .5), at, X, -up, -out_, 1. - cardHides(p) * .7, 0., 0.), line * .85);
        // The crease it folds on.
        paint *= mix(.7, 1., smoothstep(0., 3., s)); bare *= mix(.7, 1., smoothstep(0., 3., s));
        lid = sheet(mix(bare, paint, inlay), cover(d));
      }
      steep = 0.;
    }
    // Bent over, its tip can be out in front while the rest is still standing up.
    bool before = a < 1.5708;
    if (before) o = over(o, lid);
    o = over(o, stuck);
    // The pocket.
    {
      t = (1.2 - ro.z) / rd.z;
      vec3 p = ro + rd * t;
      vec2 at = vec2(p.x, p.y - H * .5), u = on(at, SP);
      float d = far(uPocketA, at, SP);
      if (d > -2. && o.a < 1.) {
        float open = (1. - flapHides(p) * .82) * (1. - cardHides(p) * (uParts.w >= 1. ? .82 : 0.)) * (1. - sealHides(p) * .7);
        float stood = stood_(p.xy);
        o = over(o, sheet(lit(lin(texture(uPocketA, u).rgb), texture(uPocketB, u), at, X, Y, Z, open * (1. - stood * .5), uPaper.w, 0.), cover(d)));
      }
    }
    // The card, on its way out.
    if (uParts.w > 0. && uParts.w < 1.) {
      t = (k.y - ro.z) / rd.z;
      vec3 p = ro + rd * t;
      float edge; vec3 c = card(vec2(p.x, p.y - k.x - uCard.y * .5), 1. - pocketHides(p) * .8, edge);
      o = over(o, sheet(c, edge));
    }
    // Inside.
    {
      t = -ro.z / rd.z;
      vec3 p = ro + rd * t;
      float d = block(p.xy, vec2(W, H) * .5 - .3);
      vec2 v = on(vec2(p.x, p.y - H * .5 - F), SL);
      float open = (1. - pocketHides(p) * .8) * (1. - flapHides(p) * .85) * (1. - cardHides(p) * .7);
      vec3 c = mix(uPaper.rgb, lin(texture(uLiningA, v).rgb), smoothstep(2.6, 3.2, W * .5 - abs(p.x)));
      o = over(o, sheet(lit(c, texture(uLiningB, v), p.xy, X, Y, Z, open * mix(.62, 1., smoothstep(0., 6., H * .5 - p.y)), .35, 0.), cover(d)));
    }
    if (!before) o = over(o, lid);
  }

  // Turned edge on, there's nothing to see of it but where it is.
  if (uAir.w > .5) {
    vec3 h = ro - rd * ro.z / rd.z;
    if (abs(h.x) > W * .5 + 3. || abs(h.y) > H * .5 + 3.) o = vec4(0.);
  }
  // Its thickness: several sheets of paper, seen along their edge.
  if (o.a < 1. && uSlip < 1.) {
    float flat_ = smoothstep(.975, .997, abs(cos(uTurn.x + uTurn.y))) * smoothstep(.98, .998, cos(uTurn.z));
    float deep = 1.9 * flat_, e = block(q + vec2(0., deep * .5), vec2(W, H + deep) * .5 - vec2(.35, 0.));
    if (q.y < 0. && flat_ > 0.) {
      float down = (-q.y - H * .5) / 1.9;
      vec3 side = uPaper.rgb * mix(.5, .2, clamp(down, 0., 1.)) * (1. - .3 * smoothstep(.12, 0., abs(down - .45)));
      o = over(o, sheet(side, cover(e) * flat_));
    }
  }
  // What it drops on the page.
  if (o.a < 1.) {
    float high = uTurn.w, up = abs(cos(uTurn.x + uTurn.y));
    vec2 half_ = vec2(W * .5, H * .5 * max(up, .06)), fall = -KEY.xy / KEY.z;
    if (uSlip > 0.) half_ -= 2.5;
    float s = 0.;
    s += smoothstep(-1.8 - high * .3, .8, block(q - fall * (1. + high * .4), half_)) * .34 / (1. + high * .3);
        s += smoothstep(-9. - high * .5, 5., block(q - fall * (4.5 + high * .6), half_ - 1.5)) * .3 / (1. + high * .035);
        s += smoothstep(-26. - high * .3, 14., block(q - fall * (13. + high * .5), half_ - 5.)) * .2 / (1. + high * .02);
    if (uSlip > 0.) s *= .5;
    if (over_ && uParts.x > 1.5708 && uParts.x < 4.6) {
      vec2 g = q - fall * 2.4;
      float h = max(abs(uBend.x) * .5, 1e-3), long_ = -cos(uParts.x) * sin(h) / h;
      s = max(s, smoothstep(-3.4, 1.5, far(uFlapA, vec2(g.x, -(g.y - H * .5) / max(long_, .1)), SF)) * step(H * .5 - 1., g.y) * .34 * smoothstep(1.6, 2.6, uParts.x));
    }
    o = over(o, vec4(vec3(.022, .014, .01) * s, s) * uCard.w);
  }
  // Colours were premultiplied while they were light. The screen wants them otherwise.
  vec3 c = o.a > 0. ? o.rgb / o.a : vec3(0.);
  c = c * (1. + c * .1) / (1. + c * .16);
  c = mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031, c));
  // A grain too fine to see keeps the soft shadows from banding.
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5) - .5) / 255.;
  frag = vec4(clamp(c, 0., 1.) * o.a, o.a);
}`;

/** Felt: what the paper dried on. One small tile, repeated. Slope in two channels, tone in the third. */
function felt() {
  const n = 512;
  const H = new Float32Array(n * n);
  const r = dice(4);
  // White noise, softened by different amounts: that's what pulp is, and it has no grid to it.
  const layer = (soft: number, much: number) => {
    const pad = 16;
    const m = n + pad * 2;
    const raw = Float32Array.from({ length: n * n }, r);
    const wide = new Float32Array(m * m);
    for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) wide[y * m + x] = raw[((y - pad + n) % n) * n + ((x - pad + n) % n)] - 0.5;
    const b = blur(wide, m, m, soft);
    let sum = 0;
    for (let i = 0; i < b.length; i += 7) sum += b[i] * b[i];
    const k = much / Math.sqrt((sum * 7) / b.length);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] += b[(y + pad) * m + x + pad] * k;
  };
  layer(1, 0.1);
  layer(2, 0.13);
  layer(5, 0.13);
  for (let i = 0; i < H.length; i++) H[i] += 0.5;
  // And the fibres lying across it.
  const k = blankCanvas(n, n).getContext("2d", { willReadFrequently: true })!;
  for (let i = 0; i < 1500; i++) {
    const x = r() * n;
    const y = r() * n;
    const a = r() * 7;
    const l = 6 + r() * 20;
    k.strokeStyle = `rgb(0 0 0 / ${0.12 + r() * 0.3})`;
    k.lineWidth = 0.7 + r() * 0.8;
    for (const ox of [0, -n, n])
      for (const oy of [0, -n, n]) {
        if (x + ox < -40 || x + ox > n + 40 || y + oy < -40 || y + oy > n + 40) continue;
        k.beginPath();
        k.moveTo(x + ox, y + oy);
        k.quadraticCurveTo(x + ox + Math.cos(a) * l * 0.5, y + oy + Math.sin(a) * l * 0.5, x + ox + Math.cos(a + 0.6) * l, y + oy + Math.sin(a + 0.6) * l);
        k.stroke();
      }
  }
  const d = k.getImageData(0, 0, n, n).data;
  for (let i = 0; i < H.length; i++) H[i] += (d[i * 4 + 3] / 255) * 0.26;
  const out = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const at = (p: number, q: number) => H[((q + n) % n) * n + ((p + n) % n)];
      const o = (y * n + x) * 4;
      out[o] = clamp((at(x - 1, y) - at(x + 1, y)) * 1.5 + 0.5) * 255;
      out[o + 1] = clamp((at(x, y + 1) - at(x, y - 1)) * 1.5 + 0.5) * 255;
      out[o + 2] = clamp(at(x, y) * 0.85 + 0.03) * 255;
      out[o + 3] = 255;
    }
  return { n, out };
}

type Press = { gl: WebGL2RenderingContext; canvas: HTMLCanvasElement; p: WebGLProgram; at: (n: string) => WebGLUniformLocation | null; tooth: WebGLTexture | null; kept: Map<string, Set_>; lit: () => boolean };
let press: Press | null | undefined;

function texture(gl: WebGL2RenderingContext, w: number, h: number, data: Uint8Array, repeat = false) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharp) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  return t;
}

const NAMES = ["uFrontA", "uFrontB", "uFlapA", "uFlapB", "uPocketA", "uPocketB", "uLiningA", "uLiningB", "uCardA", "uCardB", "uSealA", "uSealB", "uMark"];

function open(): Press | null {
  if (press?.gl.isContextLost()) press = undefined;
  if (press !== undefined) return press;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return (press = null);
  // Asked for before anything's linked: only the ones linked after it can be checked on without waiting.
  const quick = gl.getExtension("KHR_parallel_shader_compile");
  const p = gl.createProgram();
  for (const [kind, text] of [
    [gl.VERTEX_SHADER, "#version 300 es\nvoid main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }"],
    [gl.FRAGMENT_SHADER, LOOK],
  ] as const) {
    const s = gl.createShader(kind)!;
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  const names = new Map<string, WebGLUniformLocation | null>();
  const at = (n: string) => {
    if (!names.has(n)) names.set(n, gl.getUniformLocation(p, n));
    return names.get(n)!;
  };
  const since = performance.now();
  let fine = false;
  /** Has the press warmed up? It takes seconds, the first time a browser sees it, and asking too early would stop the page till it had. */
  const lit = () => {
    if (fine) return true;
    if (hired && (quick ? !gl.getProgramParameter(p, quick.COMPLETION_STATUS_KHR) : performance.now() - since < 400)) return false;
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) || gl.getAttachedShaders(p)!.map((s) => gl.getShaderInfoLog(s)).join("\n"));
    gl.useProgram(p);
    gl.bindVertexArray(gl.createVertexArray());
    [...NAMES, "uTooth"].forEach((n, i) => gl.uniform1i(at(n), i));
    return (fine = true);
  };
  const it: Press = { gl, canvas, p, at, tooth: null, kept: new Map(), lit };
  ask<Felt>({ kind: "felt" }, 0, (f) => !gl.isContextLost() && (it.tooth = texture(gl, f.n, f.n, f.out, true)));
  return (press = it);
}

/* Making a sheet is all sums and a bit of drawing, with nothing from the page. So it can be done somewhere else. */

export type Face = { family: string; src: string; about: FontFaceDescriptors };
type Felt = ReturnType<typeof felt>;
type Name = "Front" | "Flap" | "Pocket" | "Lining" | "Card" | "Slip" | "Seal";
type Order = { name: Name; kit: Stationery; w: number; h: number; s: number; words: Words; sitter?: CanvasImageSource };
/** What can be asked for. A sheet needs the faces it's set in to be sent along, since they're the page's. */
export type LetterAsk = { kind: "felt" } | ({ kind: "sheet"; faces: Face[]; tries: [font: string, text: string][] } & Order);
/** One picture, and which of the shader's it is. */
type Plate = { at: number; w: number; h: number; d: Uint8Array };

function plates({ name, kit, w, h, s, words, sitter }: Order): Plate[] {
  const file = (sheet: Sheet, at = NAMES.indexOf(`u${name}A`)) => sheet.finish().map((d, i) => ({ at: at + i, w: sheet.w, h: sheet.h, d }));
  const card = cardSize(w, h);
  if (name === "Flap") return file(makeFlap(kit, w, h, s));
  if (name === "Pocket") return file(makePocket(kit, w, h, s));
  if (name === "Lining") return file(makeLining(kit, w, h, Math.min(s, 2.5)));
  if (name === "Card") return file(makeCard(kit, ...card, s, words));
  if (name === "Slip") return file(makeCard(kit, ...card, s, words, true), NAMES.length);
  if (name === "Seal") return file(makeSeal(kit, s * 1.5));
  const front = makeFront(kit, w, h, s, words, sitter);
  // Two inks to a page: the address in one channel, the refusal in another.
  const mark = makeRefusal(w, h, s, words);
  const inks = new Uint8Array(mark.w * mark.h * 4);
  for (let i = 0; i < mark.foil.length; i++) {
    inks[i * 4] = front.ink![i] * 255;
    inks[i * 4 + 1] = mark.foil[i] * 255;
  }
  return [...file(front), { at: NAMES.indexOf("uMark"), w: mark.w, h: mark.h, d: inks }];
}
export const makeSheet = (it: LetterAsk): Plate[] | Felt => (it.kind === "felt" ? felt() : plates(it));

type Hired = <T>(ask: LetterAsk, rank?: number) => Promise<T>;
let hired: Hired | null = null;
/** Somebody else to make the sheets. Until they're made, there's no letter, but nothing's held up either. */
export const hireForLetters = (who: Hired) => void (hired = who);
/** Asks for something, and it's handed over when it's done: straight away, if there's nobody else to do it. */
function ask<T>(it: LetterAsk, rank: number, use: (out: T) => void, sitter?: CanvasImageSource) {
  // The picture that was sent may be what went wrong, so the page goes by its own.
  const here = () => use(makeSheet(sitter ? ({ ...it, sitter } as LetterAsk) : it) as T);
  if (hired) hired<T>(it, rank).then(use, here);
  else here();
}

/** Where the page got its faces from. Null if it won't say, and then the letter's made on the page, where they are. */
const lent = new Map<string, Face[] | null>();
function facesFor(font: string) {
  const had = lent.get(font);
  if (had !== undefined) return had;
  const plain = (f: string) => f.trim().replace(/^["']|["']$/g, "").toLowerCase();
  const wanted = font.split(",").map(plain);
  const out: Face[] = [];
  const look = (rules: CSSRuleList, base: string) => {
    for (const rule of rules) {
      if (rule instanceof CSSFontFaceRule) {
        const get = (k: string) => rule.style.getPropertyValue(k);
        if (!wanted.includes(plain(get("font-family")))) continue;
        const src = get("src").replace(/url\((["']?)(.*?)\1\)/g, (_, __, u: string) => `url("${new URL(u, base).href}")`);
        const about = { style: get("font-style") || "normal", weight: get("font-weight") || "normal", unicodeRange: get("unicode-range") || "U+0-10FFFF" };
        out.push({ family: get("font-family").replace(/^["']|["']$/g, ""), src, about });
      } else if (rule instanceof CSSImportRule && rule.styleSheet) look(rule.styleSheet.cssRules, rule.styleSheet.href ?? base);
      else if ("cssRules" in rule) look(rule.cssRules as CSSRuleList, base);
    }
  };
  for (const sheet of document.styleSheets)
    try {
      look(sheet.cssRules, sheet.href ?? document.baseURI);
    } catch {
      // Somebody else's stylesheet. It isn't telling.
    }
  // Everything the page has loaded for it has to be accounted for.
  const loaded = [...document.fonts].filter((f) => f.status === "loaded" && wanted.includes(plain(f.family)));
  const all = loaded.every((f) => out.some((o) => plain(o.family) === plain(f.family))) ? out : null;
  lent.set(font, all);
  return all;
}

/** The bird on the stamp. It has to be drawn on the page, and it can't be till there's a bird. */
const sittings = new Map<string, { still: CanvasImageSource; sent?: ImageBitmap }>();
function sitting(bird: keyof typeof PLUMAGE) {
  let it = sittings.get(bird);
  if (!it) {
    const sit = blankCanvas(400, 400);
    if (!drawBird(sit.getContext("2d")!, PLUMAGE[bird], [{ ...REST, heading: 0.32, turn: 0.35, lid: 0.12 }], 400, 176, 516, 446)) return null;
    sittings.set(bird, (it = { still: sit }));
    const made = it;
    if (hired) createImageBitmap(sit).then((b) => (made.sent = b), () => (hired = null));
  }
  return hired ? it.sent ?? null : it.still;
}

/** The card's a little smaller than the envelope, or it wouldn't go in. */
const cardSize = (w: number, h: number) => [w - 13, h - 11] as const;

/** A letter's sheets, the ones nobody's been asked for yet, and how many there are to come. */
type Set_ = { out: (WebGLTexture | null)[]; todo: (() => boolean)[]; left: number };

function find(it: Press, kit: Stationery, bird: keyof typeof PLUMAGE, w: number, h: number, words: Words, s: number): Set_ {
  const key = [Object.values(kit).join(), bird, w, h, Object.values(words).join(), s].join("|");
  const had = it.kept.get(key);
  if (had) {
    it.kept.delete(key);
    it.kept.set(key, had);
    // Everything that can be asked for has been, as soon as it could.
    if (hired) had.todo = had.todo.filter((go) => !go());
    return had;
  }
  const out: Set_["out"] = Array(NAMES.length + 2).fill(null);
  const faces = hired ? [facesFor(words.font), facesFor(words.print)] : [];
  const away = hired && !faces.includes(null);
  const tries: [string, string][] = [[`${words.size}px ${words.font}`, Object.values(words).join(" ")], [`8px ${words.print}`, "Aa0"], [`700 8px ${words.print}`, "Aa0"]];
  /** False if it can't be asked for yet. */
  const order = (name: Name) => () => {
    const sitter = name === "Front" ? sitting(bird) : undefined;
    if (sitter === null) return false;
    const what: LetterAsk = { kind: "sheet", faces: away ? (faces.flat() as Face[]) : [], tries, name, kit, w, h, s, words, sitter };
    const use = (made: Plate[]) => {
      // It may have been thrown away since, or be for a press that's gone.
      if (it.gl.isContextLost() || it.kept.get(key) !== set) return;
      // One at a time, if there's anybody to wait for the others.
      const m = made.pop();
      if (m) out[m.at] = texture(it.gl, m.w, m.h, m.d);
      if (!made.length) set.left--;
      else if (hired) window.setTimeout(() => use(made), 16);
      else use(made);
    };
    if (away) ask<Plate[]>(what, name === "Front" ? 0 : 1, use, sitter && sittings.get(bird)?.still);
    else if (hired) window.setTimeout(() => use(plates(what)));
    else use(plates(what));
    return true;
  };
  const todo = (["Front", "Flap", "Pocket", "Lining", "Card", "Slip", "Seal"] as const).map(order);
  const set: Set_ = { out, todo, left: todo.length };
  it.kept.set(key, set);
  if (hired) set.todo = todo.filter((go) => !go());
  // Keep a drawerful, no more.
  if (it.kept.size > 10) {
    const [old, { out: sheets }] = it.kept.entries().next().value!;
    sheets.forEach((t) => it.gl.deleteTexture(t));
    it.kept.delete(old);
  }
  return set;
}
const sharpness = (view: View) => clamp(Math.ceil((view.scale ?? 1) * view.dpr * 1.3 * 2) / 2, 2, view.detail ?? 3.5);

/**
 * Makes one more sheet of a letter, ahead of when it's wanted. The front's all you see at first, so the rest can
 * be made one at a time while nothing else is going on. Returns true while there are more to make.
 */
export function prepareLetter(kit: Stationery, bird: keyof typeof PLUMAGE, w: number, h: number, words: Words, view: View) {
  if (hired && !settledIn()) return true;
  const it = open();
  if (!it) return false;
  const set = find(it, kit, bird, w, h, words, sharpness(view));
  if (!hired) set.todo.shift()?.();
  return set.left > 0 || !it.tooth || !it.lit();
}

export interface View {
  /** The canvas, in CSS pixels, and how many real ones make one of those. */
  width: number;
  height: number;
  dpr: number;
  /** Where the middle of the letter is on it. */
  x: number;
  y: number;
  /** How large to draw it. */
  scale?: number;
  /** The finest it may be made, in pixels to a pixel. */
  detail?: number;
}

/** Draws the letter. Returns false if it can't, so there's a chance to do something plainer, and null if it can't yet. */
export function drawLetter(ctx: CanvasRenderingContext2D, kit: Stationery, bird: keyof typeof PLUMAGE, w: number, h: number, words: Words, pose: LetterPose, view: View, slip = false) {
  if (hired && !settledIn()) return null;
  const it = open();
  if (!it) return false;
  const { gl, canvas, at } = it;
  const set = find(it, kit, bird, w, h, words, sharpness(view));
  // Face up, only the front's needed. Otherwise, whatever isn't ready is made now.
  const face = !slip && Math.cos(pose.flip + pose.tiltX) > 0.1;
  if (!hired) while (set.todo.length && (!face || !set.out[0])) set.todo.shift()!();
  if (!set.out[0] || (!face && set.left) || !it.tooth || !it.lit()) return null;
  const sheets = set.out;
  const pw = Math.round(view.width * view.dpr);
  const ph = Math.round(view.height * view.dpr);
  if (canvas.width < pw) canvas.width = pw;
  if (canvas.height < ph) canvas.height = ph;
  gl.viewport(0, canvas.height - ph, pw, ph);
  const [left, right] = sheets.slice(-2);
  sheets.slice(0, -2).forEach((sheet, i) => {
    const t = slip && NAMES[i] === "uCardA" ? left : slip && NAMES[i] === "uCardB" ? right : sheet;
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
  });
  gl.activeTexture(gl.TEXTURE0 + NAMES.length);
  gl.bindTexture(gl.TEXTURE_2D, it.tooth);
  const [cw, ch] = cardSize(w, h);
  const scale = (view.scale ?? 1) * view.dpr;
  gl.uniform2f(at("uOrigin"), view.x * view.dpr, canvas.height - view.y * view.dpr);
  gl.uniform1f(at("uScale"), scale);
  gl.uniform1f(at("uSlip"), slip ? 1 : 0);
  gl.uniform4f(at("uSize"), w, h, flapDepth(h), M);
  gl.uniform4f(at("uTurn"), pose.flip, pose.tiltX, pose.tiltY, pose.lift);
  // An open envelope always has its card in it. Pushed right down, you can still see the top of it.
  gl.uniform4f(at("uParts"), pose.flap, pose.seal, pose.crack, pose.card || (pose.flap > 0 ? 1e-4 : 0));
  gl.uniform4f(at("uCard"), cw, ch, pose.refused, pose.shadow);
  gl.uniform4f(at("uLamp"), pose.lampX, pose.lampY, pose.feet, pose.weight);
  const k = rgb(kit.paper).map((v) => (v / 255) ** 2.2);
  gl.uniform4f(at("uPaper"), k[0], k[1], k[2], kit.tooth);
  const light = (k[0] + k[1] + k[2]) / 3 > 0.2;
  gl.uniform3f(at("uInk"), ...((light ? [0.46, 0.022, 0.018] : [0.86, 0.25, 0.17]) as RGB));
  const hand = rgb(kit.address).map((v) => (v / 255) ** 2.2);
  gl.uniform4f(at("uHand"), hand[0], hand[1], hand[2], kit.foil ? 1 : 0);
  const ink = rgb(kit.ink).map((v) => (v / 255) ** 2.2);
  gl.uniform3f(at("uWriting"), ink[0], ink[1], ink[2]);
  gl.uniform1f(at("uBlank"), pose.blank);
  gl.uniform1f(at("uFeetY"), pose.feetY);
  gl.uniform3f(at("uHold"), pose.holdA, pose.holdB, pose.hand);
  gl.uniform4f(at("uAir"), pose.sag, pose.ripple, pose.wave, pose.hung);
  gl.uniform3f(at("uWax"), pose.spread, pose.molten, pose.hair);
  gl.uniform3f(at("uBend"), bend(pose.flap, pose.curl), pose.droop, pose.sway);
  gl.uniform1f(at("uMetal"), kit.metal ?? 0);
  gl.disable(gl.BLEND);
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(0, canvas.height - ph, pw, ph);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.drawImage(canvas, 0, 0, pw, ph, 0, 0, pw, ph);
  ctx.restore();
  return true;
}

/** A typeface has arrived, so everything that was set in another has to be set again. */
export function resetType() {
  if (!press) return;
  for (const sheets of press.kept.values()) sheets.out.forEach((t) => press!.gl.deleteTexture(t));
  press.kept.clear();
  lent.clear();
}
