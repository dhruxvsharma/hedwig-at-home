import post from "./post.webp";
import { useEffect, useRef, useState } from "react";
import { drawLetter, FLAT, prepareLetter, STATIONERY, type LetterPose, type Words } from "@/components/hedwig-at-home-letter";
import { curtain } from "./store";
import "./eve.css";

const K = 2;
export const rnd = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** Scrambles two numbers into one between 0 and 1. No sines: the pictures ask for it several million times. */
export const hash = (x: number, y: number) => {
  let n = Math.imul((x * 64) | 0, 0x27d4eb2d) ^ Math.imul((y * 64) | 0, 0x165667b1);
  n = Math.imul(n ^ (n >>> 15), 0x85ebca6b);
  n = Math.imul(n ^ (n >>> 13), 0xc2b2ae35);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
const GRID = (() => {
  const g = new Float32Array(65536);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) g[(y << 8) | x] = hash(x, y);
  return g;
})();
const noise = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y);
  let u = x - i, v = y - j;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  const l = i & 255, r = (i + 1) & 255, a = (j & 255) << 8, b = ((j + 1) & 255) << 8;
  const top = GRID[a | l] + (GRID[a | r] - GRID[a | l]) * u;
  return top + (GRID[b | l] + (GRID[b | r] - GRID[b | l]) * u - top) * v;
};
export const fbm = (x: number, y: number) => noise(x, y) * 0.5 + noise(x * 2.1, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3) * 0.15 + noise(x * 8.7, y * 8.7) * 0.08;
export const sat = (v: number) => Math.max(0, Math.min(1, v));

/* Pictures get painted one at a time, between frames, and only once you're within a screen or so of them. */
const queue: { job: () => void; el?: Element | null }[] = [];
/** How far off the screen it is. What you're looking at goes first, and anything with nowhere to be waits till last. */
const off = (el?: Element | null) => {
  if (!el?.isConnected) return 1e5;
  const b = el.getBoundingClientRect();
  return Math.max(0, b.top - innerHeight, -b.bottom);
};
let busy = false;
let resting = false;
/** Nobody paints anything while there's something bigger moving. */
export const rest = (on: boolean) => void (resting = on);
/** When there's nothing left to paint that you could see, or we've waited long enough. */
export const settled = async (most: number) => {
  const until = performance.now() + most;
  for (let quiet = 0; quiet < 3 && performance.now() < until; ) {
    await new Promise((r) => setTimeout(r, 50));
    quiet = queue.some((q) => off(q.el) === 0) ? 0 : quiet + 1;
  }
};
let moved = 0;
if (typeof window !== "undefined") addEventListener("scroll", () => (moved = performance.now()), { passive: true });
/** How near something has to be before it's worth interrupting you for. */
const SOON = 420;
const next = () => {
  if (resting) return void setTimeout(next, 60);
  if (!queue.length) return void (busy = false);
  const far = queue.map((q) => off(q.el));
  // You're on your way somewhere. Whatever isn't nearly on the screen can be done when you stop to look.
  if (performance.now() - moved < 160 && Math.min(...far) > SOON) return void setTimeout(next, 50);
  const [{ job }] = queue.splice(far.indexOf(Math.min(...far)), 1);
  busy = true;
  // A frame goes by between one and the next, so the page can still move. If the page is hidden there aren't any, so there's a clock as well.
  let went = false;
  const on = () => {
    if (went) return;
    went = true;
    setTimeout(next, 0);
  };
  setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(on)), 0);
  setTimeout(on, 250);
  job();
};
export const line = (job: () => void, el?: Element | null) => {
  queue.push({ job, el });
  if (!busy) {
    busy = true;
    void curtain.then(() => setTimeout(next, 0));
  }
};

/** If it's a long job it can be done in goes, with a `yield` between them. */
type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void | Generator<undefined, void>;
export function useCanvas(draw: Draw, deps: unknown[] = []) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let gone = false;
    const el = ref.current!;
    const paint = () => {
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      if (gone || !w || !h) return;
      el.width = w * K;
      el.height = h * K;
      const c = el.getContext("2d")!;
      c.scale(K, K);
      const goes = draw(c, w, h);
      const go = () => {
        if (gone) return;
        if (goes && !goes.next().done) return line(go, el);
        el.dataset.dry = "";
      };
      go();
    };
    // Something that's hidden on a narrow screen never counts as near, so it's never painted till there's room for it.
    const io = new IntersectionObserver(
      (all) => {
        if (!all.some((e) => e.isIntersecting)) return;
        io.disconnect();
        Promise.all(['80px "Bona"', '20px "Fell"', '20px "Fell SC"', 'italic 20px "Fell"', '600 20px "Caveat"', '20px "Tom"'].map((f) => document.fonts.load(f))).then(() => gone || line(paint, el));
      },
      { rootMargin: "2200px 0px" },
    );
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
    };
  }, deps);
  return ref;
}

/* ----------------------------------------------------------------- no, thank you */

const WHERE = ["The Cupboard under the Sink", "The Phone under the Pillow", "The Same Sofa, Still", "The Kitchen, Near the Biscuits", "Behind the Curtain, Nice Try", "The Other End of the Sofa"];
const words = (note: string): Words => ({ address: "Invite a teammate", note, sent: "", posted: "", reply: "", pleasure: "", refused: "", font: '"Pinyon Script", cursive', size: 29, print: '"Libre Caslon Text", serif' });

export type Flung = { x: number; y: number; r: number; s: number; back: boolean; w: number; passing?: boolean; plain?: boolean };
let sorted: Promise<{ front: CanvasImageSource[]; back: CanvasImageSource[]; far: CanvasImageSource[] }> | null = null;
/** Letters somebody wrote earlier: six fronts and two backs on one sheet. Not fetched until somebody says no. */
export const sortPost = () =>
  (sorted ??= (async () => {
    const sheet = new Image();
    sheet.src = post;
    await sheet.decode();
    const [w, h] = [sheet.width, sheet.height / 8];
    const cut = (n: number, scale = 1, filter = "none") => {
      const out = document.createElement("canvas");
      out.width = w * scale;
      out.height = h * scale;
      const c = out.getContext("2d")!;
      c.filter = filter;
      c.drawImage(sheet, 0, n * h, w, h, 0, 0, out.width, out.height);
      return out;
    };
    return { front: [0, 1, 2, 3, 4, 5].map((n) => cut(n)), back: [cut(6), cut(7)], far: [0, 6, 3].map((n) => cut(n, 0.5, "blur(1.6px) brightness(0.5)")) };
  })());

const FLOOR = 704;
/** You did say no. It has been noted, and sent again. How many is up to how often you've said it. */
export function Shower({ list }: { list: Flung[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const kept = useRef<{ f: Flung; t0: number; x0: number; r0: number; p: number; fall: number }[]>([]);
  const kick = useRef(() => {});
  const ready = useRef<Awaited<ReturnType<typeof sortPost>> | null>(null);
  useEffect(() => {
    const el = ref.current!;
    const c = el.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let gone = false;
    const [bw, bh] = [320 * 0.72, 180 * 0.72];
    const frame = () => {
      raf = 0;
      const post = ready.current;
      if (gone || !post) return;
      const now = performance.now();
      const w = el.offsetWidth;
      const k = Math.min(2, devicePixelRatio || 1);
      if (el.width !== Math.round(w * k)) [el.width, el.height] = [Math.round(w * k), FLOOR * k];
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, w, FLOOR);
      let busy = false;
      for (const l of kept.current) {
        const { f } = l;
        const t = still ? 1 : (now - l.t0) / l.fall;
        if (t < 0) {
          busy = true;
          continue;
        }
        if (f.passing && (t > 1 || still)) continue;
        let [x, y, r] = [f.x, f.y, f.r];
        let squash = 1;
        if (f.passing) {
          y = -90 + t * (FLOOR + 180);
          x += Math.sin(t * 7 + l.p) * 34;
          r = l.r0 + Math.sin(t * 6 + l.p) * 0.7 + t * 1.4;
          squash = 0.35 + 0.65 * Math.abs(Math.cos(t * 9 + l.p));
        } else if (t < 1) {
          // Paper doesn't drop. It slides about on its way down, less and less.
          const e = t ** 1.55;
          const left = 1 - t;
          y = -110 + (f.y + 110) * e;
          x = f.x + (l.x0 + Math.sin(t * 8 + l.p) * 58) * left;
          r = f.r + (l.r0 + Math.sin(t * 8 + l.p + 1) * 0.55) * left;
          squash = 1 - left * 0.6 * Math.abs(Math.sin(t * 9 + l.p));
        } else {
          const since = (now - l.t0 - l.fall) / 1000;
          if (!still && since < 0.35) y -= Math.abs(Math.sin(since * 9)) * 4 * (1 - since / 0.35);
        }
        if (f.passing || (!still && now - l.t0 - l.fall < 400)) busy = true;
        const img = f.passing ? post.far[f.w % 3] : f.back ? post.back[f.plain ? 1 : 0] : post.front[f.w % post.front.length];
        const s = f.s / 0.72;
        c.save();
        c.translate(w / 2 + x, y);
        c.rotate(r);
        c.scale(s, s * squash);
        c.drawImage(img, -bw / 2, -bh / 2, bw, bh);
        c.restore();
      }
      if (busy) raf = requestAnimationFrame(frame);
    };
    kick.current = () => {
      raf ||= requestAnimationFrame(frame);
    };
    const resized = () => kick.current();
    addEventListener("resize", resized);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      removeEventListener("resize", resized);
    };
  }, []);
  useEffect(() => {
    if (list.length && !ready.current)
      void sortPost().then((p) => {
        ready.current = p;
        kick.current();
      });
    const now = performance.now();
    const old = kept.current.filter((l) => !l.f.passing && list.includes(l.f));
    const fresh = list.filter((f) => !old.some((l) => l.f === f));
    kept.current = [...old, ...fresh.map((f, i) => ({ f, t0: now + 200 + i * (f.passing ? 90 : 62) + Math.random() * 120, x0: (Math.random() - 0.5) * 260, r0: (Math.random() - 0.5) * 2.4, p: Math.random() * 7, fall: 1350 + Math.random() * 700 }))];
    kick.current();
  }, [list]);
  return <canvas ref={ref} aria-hidden className="eve-letters" style={{ height: FLOOR }} />;
}

/* -------------------------------------------------------------------- the name */
