import { hash, sat } from "./eve";
import { sheet } from "./light";
import { calm, hush } from "./store";

/* Drawing in it, with the quill. The page is lying at an angle, so first somebody has to work out which bit of it you mean. */

const K = 2;
type P = { x: number; y: number };
/** Turns where it is on the screen into how far across the page it is, and how far down, from where the four corners ended up. */
export const square = (q: P[]) => {
  const [a, b, c, d] = q;
  const [dx1, dx2, dx3] = [b.x - c.x, d.x - c.x, a.x - b.x + c.x - d.x];
  const [dy1, dy2, dy3] = [b.y - c.y, d.y - c.y, a.y - b.y + c.y - d.y];
  const D = dx1 * dy2 - dx2 * dy1;
  const [g, i] = [(dx3 * dy2 - dx2 * dy3) / D, (dx1 * dy3 - dx3 * dy1) / D];
  const m = [b.x - a.x + g * b.x, d.x - a.x + i * d.x, a.x, b.y - a.y + g * b.y, d.y - a.y + i * d.y, a.y, g, i, 1];
  return [m[4] - m[5] * m[7], m[2] * m[7] - m[1], m[1] * m[5] - m[2] * m[4], m[5] * m[6] - m[3], m[0] - m[2] * m[6], m[2] * m[3] - m[0] * m[5], m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3]];
};
const flat = (q: P[], w: number, h: number) => {
  const inv = square(q);
  return (p: P) => {
    const z = inv[6] * p.x + inv[7] * p.y + inv[8];
    return { x: ((inv[0] * p.x + inv[1] * p.y + inv[2]) / z) * w, y: ((inv[3] * p.x + inv[4] * p.y + inv[5]) / z) * h };
  };
};

export function scrawl(el: HTMLCanvasElement, corners: HTMLElement[]) {
  let c: CanvasRenderingContext2D | null = null;
  let [w, h] = [0, 0];
  let find: ((p: P) => P) | null = null;
  let last: P | null = null;
  let mid: P | null = null;
  let wide = 1.4;
  let raf = 0;
  /** How much of it there is, and the box it's in: that's as much as anybody can tell about a drawing. */
  let ink = 0;
  let start: P | null = null;
  const clear = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    [ink, last, start, find] = [0, null, null, null];
    el.style.opacity = "";
    c?.clearRect(0, 0, w, h);
  };
  return {
    clear,
    ink: () => ink,
    /** Is that on the page? */
    over: (x: number, y: number) => {
      const [W, H] = [el.offsetWidth, el.offsetHeight];
      const p = flat(corners.map((q) => { const b = q.getBoundingClientRect(); return { x: b.x, y: b.y }; }), W, H)({ x, y });
      return p.x > 6 && p.y > 6 && p.x < W - 8 && p.y < H - 8;
    },
    shut: () => !!start && !!last && ink > 90 && Math.hypot(start.x - last.x, start.y - last.y) < 26,
    /** Screen, in. True if that was on the page. */
    to: (x: number, y: number) => {
      if (raf) clear();
      if (!c || !w) {
        [w, h] = [el.offsetWidth, el.offsetHeight];
        [el.width, el.height] = [w * K, h * K];
        c = el.getContext("2d")!;
        c.scale(K, K);
        c.lineCap = "round";
      }
      find ??= flat(corners.map((q) => { const b = q.getBoundingClientRect(); return { x: b.x, y: b.y }; }), w, h);
      const p = find({ x, y });
      if (p.x < 6 || p.y < 6 || p.x > w - 8 || p.y > h - 8) {
        last = mid = null;
        return false;
      }
      start ??= p;
      if (!last) {
        last = mid = p;
        c.fillStyle = "#1c1738";
        c.beginPath();
        c.arc(p.x, p.y, 1.1, 0, 7);
        c.fill();
        return true;
      }
      const d = Math.hypot(p.x - last.x, p.y - last.y);
      if (d < 0.6) return true;
      // A cut nib's flat, so it's thick one way and thin the other. It's thinner if you hurry, as well.
      const a = Math.atan2(p.y - last.y, p.x - last.x);
      const want = (0.6 + 2.3 * Math.abs(Math.sin(a + 0.7))) * (1 - 0.35 * sat(d / 26));
      wide += (want - wide) * 0.35;
      const m = { x: (last.x + p.x) / 2, y: (last.y + p.y) / 2 };
      c.strokeStyle = `rgb(28 23 56 / ${0.86 + hash(ink, 3) * 0.12})`;
      c.lineWidth = wide;
      c.beginPath();
      c.moveTo(mid!.x, mid!.y);
      c.quadraticCurveTo(last.x, last.y, m.x, m.y);
      c.stroke();
      if (Math.floor(ink / 40) !== Math.floor((ink + d) / 40)) hush(3400, 0.018, 0.06);
      ink += d;
      [last, mid] = [p, m];
      return true;
    },
    lift: () => ((last = mid = null), (find = null)),
    /** The page has it. */
    drink: (done: () => void) => {
      if (!c || calm()) return clear(), done();
      const was = sheet(el.width, el.height);
      was.getContext("2d")!.drawImage(el, 0, 0);
      // Where it goes first. Paper isn't the same all over.
      const hole = sheet(el.width / 4, el.height / 4);
      const g = hole.getContext("2d")!;
      const t0 = performance.now();
      const spots = Array.from({ length: 420 }, (_, i) => ({ x: hash(i, 1) * hole.width, y: hash(i, 2) * hole.height, r: 5 + hash(i, 3) * 15, at: hash(i, 4) * 0.62 }));
      const step = (now: number) => {
        const t = (now - t0) / 1700;
        g.clearRect(0, 0, hole.width, hole.height);
        for (const s of spots) {
          const u = sat((t - s.at) / 0.34);
          if (!u) continue;
          const q = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * (0.4 + u));
          q.addColorStop(0, `rgb(0 0 0 / ${u})`);
          q.addColorStop(1, "rgb(0 0 0 / 0)");
          g.fillStyle = q;
          g.fillRect(s.x - 20, s.y - 20, 40, 40);
        }
        c!.clearRect(0, 0, w, h);
        // It spreads as it goes, and gets paler.
        c!.globalAlpha = 0.24 * sat(1 - t) * sat(t * 6);
        for (const [x, y] of [[1, 0], [-1, 0], [0, 1.2], [0, -1]]) c!.drawImage(was, x * (0.4 + t * 1.6), y * (0.4 + t * 1.6), w, h);
        c!.globalAlpha = sat(1.15 - t * 0.9);
        c!.drawImage(was, 0, 0, w, h);
        c!.globalAlpha = 1;
        c!.globalCompositeOperation = "destination-out";
        c!.drawImage(hole, 0, 0, w, h);
        c!.globalCompositeOperation = "source-over";
        if (t < 1) raf = requestAnimationFrame(step);
        else (clear(), done());
      };
      raf = requestAnimationFrame(step);
    },
  };
}
