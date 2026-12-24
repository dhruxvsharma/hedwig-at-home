import { avis } from "./birds";
import { CHARMS } from "./charms";
import { nox } from "./eggs";
import { hash, sat } from "./eve";
import { incendio } from "./fire";
import { thaw } from "./frost";
import { dim, ease, glow, TAU, type Act, type Box, type Stage } from "./light";
import { patronum } from "./patronus";
import { ping } from "./store";

/* What happens when you write one of them down. Everything's drawn on a loose sheet laid over the book, so it can leave the page. */

export type Spell = "lumos" | "avis" | "incendio" | "leviosa" | "patronum" | "aparecium";
export const SPELLS: { id: Spell; write: string; note: string; test: RegExp; says: string; takes: number }[] = [
  { id: "lumos", write: "Lumos", note: "a bit of light", test: /lumos/i, says: "Ah. So that’s what you look like.", takes: 5600 },
  { id: "avis", write: "Avis", note: "birds, mostly", test: /\bavis\b/i, says: "They were perfectly good letters. I was going to use those.", takes: 5400 },
  { id: "incendio", write: "Incendio", note: "not near the curtains", test: /incendio/i, says: "I had things written on that page.", takes: 5200 },
  { id: "leviosa", write: "Wingardium Leviosa", note: "swish, then flick", test: /leviosa|wingardium/i, says: "Put me down. Gently. I’m very old.", takes: 6000 },
  { id: "patronum", write: "Expecto Patronum", note: "think of something nice", test: /patron/i, says: "An owl. Naturally. What on earth were you thinking of?", takes: 6600 },
  { id: "aparecium", write: "Aparecium", note: "", test: /apar[ei]c/i, says: "You weren’t supposed to read that side.", takes: 3600 },
];

/** A light comes off the end of the wand you haven't got, has a look round, and goes to see about the bulbs. */
const lumos = ({ c, page, ink, h }: Stage): Act => {
  const from = ink[ink.length - 1];
  const at = { x: from.x, y: from.y };
  const motes = Array.from({ length: 46 }, (_, i) => ({ a: hash(i, 1) * TAU, r: 26 + hash(i, 2) * 130, v: 0.25 + hash(i, 3) * 0.7, y: (hash(i, 4) - 0.5) * 130, s: 0.5 + hash(i, 5) * 1.1 }));
  const trail: { x: number; y: number; age: number; s: number }[] = [];
  let told = false;
  ping(880, 0.03, 1.2);
  return (t, dt) => {
    const rise = ease(sat(t / 1.4));
    const go = sat((t - 3.7) / 1.5) ** 2.4;
    const [mx, my] = [page.x + page.w * 0.5, page.y + page.h * 0.36];
    at.x = from.x + (mx - from.x) * rise + Math.sin(t * 1.3) * 26 * rise;
    at.y = from.y - 12 + (my - from.y) * rise + Math.sin(t * 2.1) * 9 * rise - go * (my + 160);
    const on = sat(t / 0.35) * (0.93 + Math.sin(t * 17) * 0.03 + Math.sin(t * 7.3) * 0.04);
    dim(c, at.x, at.y, 0.8 * ease(sat(t / 0.9)) * (1 - sat(go * 1.6)), "14 8 6");
    c.globalCompositeOperation = "lighter";
    glow(c, at.x, at.y, 330, "255 196 110", 0.34 * on);
    glow(c, at.x, at.y, 96, "255 236 190", 0.75 * on, 0.2);
    for (const m of motes) {
      m.a += m.v * dt;
      const [x, y] = [at.x + Math.cos(m.a) * m.r, at.y + m.y + Math.sin(m.a) * m.r * 0.3];
      c.globalAlpha = on * sat(t - 0.4) * (0.35 + 0.5 * Math.sin(m.a * 5) ** 2) * (1 - go);
      c.fillStyle = "#ffe9b8";
      c.beginPath();
      c.arc(x, y, m.s, 0, TAU);
      c.fill();
    }
    if (go > 0 || (t > 0.2 && rise < 0.9 && Math.random() < 0.4)) trail.push({ x: at.x + (Math.random() - 0.5) * 6, y: at.y + (Math.random() - 0.5) * 6, age: 0, s: 1 + Math.random() * 1.6 });
    for (const p of trail) {
      p.age += dt;
      p.y += 22 * dt * p.age;
      c.globalAlpha = sat(1 - p.age / 1.1);
      glow(c, p.x, p.y, p.s * 5, "255 220 150", 0.7);
    }
    c.globalAlpha = on;
    c.fillStyle = "#fffdf2";
    c.beginPath();
    c.arc(at.x, at.y, 5.2 + Math.sin(t * 9) * 0.35, 0, TAU);
    c.fill();
    // Four soft points, because it's a wish of a thing.
    for (const [a, l] of [[0, 34], [Math.PI / 2, 46]]) {
      c.save();
      c.translate(at.x, at.y);
      c.rotate(a + 0.12);
      c.scale(1, 0.035);
      glow(c, 0, 0, l, "255 248 224", 1, 0.4);
      c.restore();
    }
    if (go > 0.6 && !told) {
      told = true;
      nox(false);
      ping(1320, 0.03, 0.9);
    }
    return t < 5.6 && at.y > -h;
  };
};

/** Lays the loose sheet over the book and does the thing. Hands back a way to stop it. */
export function cast(spell: string, sheet: HTMLCanvasElement, book: HTMLElement, burn: HTMLCanvasElement, leaf: HTMLCanvasElement) {
  const acts: Record<string, ((s: Stage) => Act) | undefined> = { lumos, avis, incendio, patronum };
  const make = acts[spell] ?? CHARMS.find((q) => q.id === spell)?.act;
  if (!make) return () => {};
  const k = Math.min(1.6, devicePixelRatio || 1);
  const [w, h] = [sheet.offsetWidth, sheet.offsetHeight];
  sheet.width = w * k;
  sheet.height = h * k;
  const c = sheet.getContext("2d")!;
  const zero = sheet.getBoundingClientRect();
  const box = (el: Element): Box => {
    const b = el.getBoundingClientRect();
    return { x: b.left - zero.left, y: b.top - zero.top, w: b.width, h: b.height };
  };
  const page = box(leaf);
  const open = [...book.querySelectorAll(".is-in"), leaf].map(box);
  // On a phone most of the left page is off the side, and there's no use flying round it.
  const [x0, y0] = [Math.max(6, Math.min(...open.map((b) => b.x))), Math.min(...open.map((b) => b.y))];
  const whole = { x: x0, y: y0, w: Math.max(...open.map((b) => b.x + b.w)) - x0, h: Math.max(...open.map((b) => b.y + b.h)) - y0 };
  const spans = [...book.querySelectorAll<HTMLElement>(".is-page .is-dry")].filter((s) => s.textContent!.trim());
  const ink = spans.map(box).map((b) => ({ x: b.x + b.w / 2, y: b.y + b.h * 0.56 }));
  if (!ink.length) ink.push({ x: page.x + page.w / 2, y: page.y + 60 });
  const scale = page.w / burn.offsetWidth;
  const letters = spans.map((s) => {
    const b = box(s);
    return { ch: s.textContent!, x: (b.x - page.x) / scale, y: (b.y + b.h * 0.72 - page.y) / scale };
  });
  const act = make({ c, w, h, page, book: whole, ink, burn, leaf, letters });
  let raf = 0;
  let last = 0;
  let t = 0;
  const clear = () => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, sheet.width, sheet.height);
  };
  const step = (now: number) => {
    const dt = last ? Math.min(0.04, (now - last) / 1000) : 0.016;
    last = now;
    t += dt;
    clear();
    c.setTransform(k, 0, 0, k, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    if (act(t, dt)) raf = requestAnimationFrame(step);
    else stop();
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    clear();
    thaw();
    if (spell === "incendio") burn.getContext("2d")!.clearRect(0, 0, 9999, 9999);
  };
  raf = requestAnimationFrame(step);
  return stop;
}
