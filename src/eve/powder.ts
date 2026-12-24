import { fbm, hash, sat } from "./eve";
import { sheet, type C } from "./light";
import { air } from "./store";

/* What snow does once it's let go. It slumps, it drops as a lump, the lump comes apart on the way down, and what's left
   of it hangs about in the air. Everywhere on the page that has snow on it to knock off uses this. */

type Clod = { x: number; y: number; vx: number; vy: number; r: number; vr: number; w: number; h: number; n: number; wait: number; age: number; breaks: number };
type Fleck = { x: number; y: number; vx: number; vy: number; s: number; age: number; life: number; p: number };
type Veil = { x: number; y: number; vx: number; vy: number; s: number; age: number; life: number; a: number };

const [CW, CH, CK] = [40, 26, 4];
let art: { clods: HTMLCanvasElement[]; dot: HTMLCanvasElement; veil: HTMLCanvasElement } | null = null;
/** Lumps, lit from above and blue underneath, with crumbly edges. */
const make = () => {
  const clods = Array.from({ length: 7 }, (_, n) => {
    const el = sheet(CW * CK, CH * CK);
    const g = el.getContext("2d")!;
    const px = g.createImageData(el.width, el.height);
    for (let y = 0, i = 0; y < el.height; y++)
      for (let x = 0; x < el.width; x++, i += 4) {
        const [u, v] = [(x / el.width) * 2 - 1, (y / el.height) * 2 - 1];
        const q = Math.atan2(v, u);
        const edge = 0.62 + fbm(Math.cos(q) * 1.3 + n * 5 + 3, Math.sin(q) * 1.3 + n * 3 + 3) * 0.42 - (v > 0 ? 0.04 : 0) + (hash(Math.floor(q * 9), n) - 0.5) * 0.05;
        const d = Math.hypot(u, v);
        const a = sat((edge - d) * 13 + (hash(x >> 1, y >> 1) - 0.5) * 0.8);
        if (!a) continue;
        const lump = fbm(u * 3.4 + n * 9, v * 2.6 + n) - 0.5;
        const l = sat(0.76 - v * 0.42 - u * 0.12 + lump * 0.62 + (hash(x, y) - 0.5) * 0.07);
        px.data[i] = 126 + 129 * l;
        px.data[i + 1] = 134 + 115 * l;
        px.data[i + 2] = 166 + 78 * l;
        px.data[i + 3] = 255 * a;
      }
    g.putImageData(px, 0, 0);
    return el;
  });
  const soft = (stops: [number, number][], size: number) => {
    const el = sheet(size, size);
    const g = el.getContext("2d")!;
    const q = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [at, a] of stops) q.addColorStop(at, `rgb(236 236 246 / ${a})`);
    g.fillStyle = q;
    g.fillRect(0, 0, size, size);
    return el;
  };
  return { clods, dot: soft([[0, 1], [0.4, 0.95], [0.72, 0.34], [1, 0]], 24), veil: soft([[0, 0.55], [0.3, 0.34], [0.65, 0.1], [1, 0]], 96) };
};

export class Powder {
  private clods: Clod[] = [];
  private flecks: Fleck[] = [];
  private veils: Veil[] = [];
  /** `k` is how many of its pixels go to one of the page's. */
  constructor(private k = 1) {}
  get busy() {
    return this.clods.length + this.flecks.length + this.veils.length > 0;
  }
  /** Something this wide and this deep lets go here. `push` is whichever way you were going at the time. */
  drop(x: number, y: number, wide: number, deep: number, push = 0, wait = 0) {
    if (this.clods.length > 90) return;
    let at = -wide / 2;
    while (at < wide / 2 - 1) {
      const w = Math.min(wide / 2 - at + 2, 7 + Math.random() * 13);
      this.clods.push({ x: x + at + w / 2, y: y + (Math.random() - 0.5) * 1.6, vx: push * (6 + Math.random() * 10) + (Math.random() - 0.5) * 12, vy: 0, r: (Math.random() - 0.5) * 0.12, vr: (Math.random() - 0.5) * 2.2 + push * 0.6, w: w * 1.18, h: Math.max(3, deep * (0.8 + Math.random() * 0.5)), n: Math.floor(Math.random() * 7), wait: wait + Math.random() * 0.16 + (Math.abs(at + w / 2) / Math.max(1, wide)) * 0.14, age: 0, breaks: 0.2 + Math.random() * 0.36 });
      at += w * 0.86;
    }
  }
  /** Not enough of it to be a lump. */
  dust(x: number, y: number, n: number, wide: number, vy = 0, vx = 0) {
    for (let i = 0; i < n && this.flecks.length < 620; i++) {
      const s = 0.42 + Math.random() ** 2.8 * 1.75;
      this.flecks.push({ x: x + (Math.random() - 0.5) * wide, y: y + (Math.random() - 0.5) * 4, vx: vx * (0.4 + Math.random() * 0.6) + (Math.random() - 0.5) * 36, vy: vy * (0.3 + Math.random() * 0.5) - Math.random() * 14, s, age: 0, life: 0.8 + Math.random() * 1.3, p: Math.random() * 7 });
    }
  }
  puff(x: number, y: number, s: number, vy = 20, a = 0.5) {
    if (this.veils.length < 60) this.veils.push({ x, y, vx: (Math.random() - 0.5) * 16, vy, s, age: 0, life: 0.8 + Math.random() * 0.8, a });
  }
  step(dt: number) {
    const wind = air.wind * 34;
    for (const c of this.clods) {
      if ((c.wait -= dt) > 0) continue;
      c.age += dt;
      // It's heavy, but it isn't a stone: it only gets so fast.
      c.vy += (860 - c.vy * 2.5) * dt;
      c.vx += (wind * 0.4 - c.vx) * 0.8 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.r += c.vr * sat(c.age * 6) * dt;
      // Bits come off the back of it all the way down, and get left behind.
      if (Math.random() < dt * (16 + c.w * 1.6)) this.dust(c.x, c.y - c.h * 0.4, 1, c.w * 0.8, c.vy * 0.5, c.vx);
      if (c.age < c.breaks) continue;
      this.puff(c.x, c.y, c.w * 1.5, c.vy * 0.3, 0.5);
      this.dust(c.x, c.y, Math.round(5 + c.w * 0.6), c.w, c.vy, c.vx);
      if (c.w > 9)
        for (const s of [-1, 1])
          if (Math.random() < 0.8) this.clods.push({ ...c, x: c.x + s * c.w * 0.2, vx: c.vx + s * (14 + Math.random() * 22), vy: c.vy * (0.72 + Math.random() * 0.2), vr: s * (1 + Math.random() * 4), w: c.w * (0.36 + Math.random() * 0.16), h: c.h * 0.66, n: (c.n + 1 + s) % 7 < 0 ? 0 : (c.n + 2 + s) % 7, wait: 0, age: 0, breaks: 0.16 + Math.random() * 0.24 });
      c.age = 99;
    }
    this.clods = this.clods.filter((c) => c.age < 90);
    for (const f of this.flecks) {
      f.age += dt;
      // The smaller it is the less it's falling and the more it's drifting.
      const fast = 22 + f.s * 58;
      f.vy += (fast - f.vy) * 3.6 * dt;
      f.vx += (wind * (1.5 - f.s * 0.3) + Math.sin(f.age * 4.4 + f.p) * 15 - f.vx) * 2.6 * dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
    }
    this.flecks = this.flecks.filter((f) => f.age < f.life);
    for (const v of this.veils) {
      v.age += dt;
      v.vy += (9 - v.vy) * 2.8 * dt;
      v.vx += (wind - v.vx) * 1.6 * dt;
      v.x += v.vx * dt;
      v.y += v.vy * dt;
    }
    this.veils = this.veils.filter((v) => v.age < v.life);
  }
  draw(c: C) {
    if (!this.busy) return;
    const { clods, dot, veil } = (art ??= make());
    c.save();
    c.scale(this.k, this.k);
    for (const v of this.veils) {
      const u = v.age / v.life;
      const r = v.s * (0.7 + u * 1.7);
      c.globalAlpha = v.a * sat(u * 9) * (1 - u) ** 1.7;
      c.drawImage(veil, v.x - r, v.y - r * 0.8, r * 2, r * 1.6);
    }
    for (const q of this.clods) {
      // Before it goes, it gives a bit at one end.
      const give = q.wait > 0 ? sat(1 - q.wait / 0.12) : 1;
      c.save();
      c.globalAlpha = 1;
      c.translate(q.x, q.y + (q.wait > 0 ? give * 1.6 : 0));
      c.rotate(q.r * give);
      c.scale(1 + sat(q.vy / 900) * -0.1, 1 + sat(q.vy / 900) * 0.24);
      c.drawImage(clods[q.n], -q.w / 2, -q.h / 2, q.w, q.h);
      c.restore();
    }
    for (const f of this.flecks) {
      const u = f.age / f.life;
      c.globalAlpha = sat(u * 14) * (1 - sat((u - 0.42) / 0.58) ** 1.4) * 0.92;
      const s = f.s * (1.2 - u * 0.45);
      // It smears a bit when it's quick, and tumbles when it isn't.
      const [w, h] = [s * (0.78 + 0.3 * Math.sin(f.age * 7 + f.p)), s * (1 + sat(f.vy / 260) * 0.7)];
      c.drawImage(dot, f.x - w, f.y - h, w * 2, h * 2);
    }
    c.restore();
  }
}
