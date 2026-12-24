import { caps, HOOK, swag, TH, TW } from "./trimmings";
import { Hanging, SLOW, inFlight, MAKE, place, type Hung, type Orn } from "./ornaments";
import { Powder } from "./powder";
import { cord, type Yarn } from "./cord";
import { glow as shine, through } from "./light";
import { useEffect, useRef, useState, type RefObject } from "react";
import { fbm, hash, line, rnd, sat } from "./eve";
import { air, calm, curtain, find, hush, loop, ping, state, useEggs, type Egg } from "./store";

const sheet = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, k = 1) => {
  const el = document.createElement("canvas");
  el.width = Math.ceil(w * k);
  el.height = Math.ceil(h * k);
  const c = el.getContext("2d")!;
  c.scale(k, k);
  draw(c);
  return el;
};

/* ------------------------------------------------------------------- the snow */

/** Six arms, all the same, and no two alike. */
function crystal(seed: number, tint: string) {
  const r = rnd(seed * 97 + 5);
  const many = 3 + Math.floor(r() * 2);
  const twigs = Array.from({ length: many }, (_, i) => ({ at: 0.28 + (i / many) * 0.62 + r() * 0.05, long: (0.34 - i * 0.055) * (0.7 + r() * 0.6) }));
  const plate = r() > 0.5 ? 0.16 + r() * 0.1 : 0;
  return sheet(64, 64, (c) => {
    c.translate(32, 32);
    c.strokeStyle = c.fillStyle = tint;
    c.lineCap = "round";
    c.filter = "blur(0.7px)";
    c.globalAlpha = 0.85;
    for (let k = 0; k < 6; k++) {
      c.save();
      c.rotate((k * Math.PI) / 3);
      c.scale(27, 27);
      c.lineWidth = 0.052;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -1);
      for (const t of twigs)
        for (const s of [-1, 1]) {
          c.moveTo(0, -t.at);
          c.lineTo(s * t.long * 0.87, -t.at - t.long * 0.5);
        }
      c.stroke();
      if (plate) {
        c.lineWidth = 0.035;
        c.beginPath();
        c.moveTo(-plate * 0.58, -plate);
        c.lineTo(plate * 0.58, -plate);
        c.stroke();
      }
      c.restore();
    }
  });
}
/** Most of it isn't crystals at all. It's a few of them stuck together, seen from a way off. */
const clump = (seed: number, tint: string) => {
  const r = rnd(seed * 31 + 9);
  return sheet(32, 32, (c) => {
    c.translate(16, 16);
    for (let i = 0; i < 6; i++) {
      const [a, d, s] = [r() * 7, i ? 2 + r() * 4.4 : 0, i ? 2.4 + r() * 3.4 : 5.6];
      const g = c.createRadialGradient(Math.cos(a) * d, Math.sin(a) * d, 0, Math.cos(a) * d, Math.sin(a) * d, s * 1.5);
      g.addColorStop(0, tint);
      g.addColorStop(0.5, tint.replace(" / 1", " / 0.6"));
      g.addColorStop(1, tint.replace(" / 1", " / 0"));
      c.fillStyle = g;
      c.fillRect(-16, -16, 32, 32);
    }
  });
};

/** Falling, and in no hurry. Specks a long way off, soft lumps nearer to, and once in a while a proper flake. */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const c = el.getContext("2d")!;
    const still = calm();
    const r = rnd(29);
    const cold = "rgb(226 228 240 / 1)";
    const warm = "rgb(255 214 150 / 1)";
    const lumps = [cold, warm].map((t) => Array.from({ length: 6 }, (_, i) => clump(i, t)));
    const stars = [cold, warm].map((t) => Array.from({ length: 8 }, (_, i) => crystal(i, t)));
    const haze = sheet(64, 64, (x) => {
      const g = x.createRadialGradient(32, 32, 0, 32, 32, 31);
      g.addColorStop(0, "rgb(236 230 226 / 1)");
      g.addColorStop(0.4, "rgb(236 230 226 / 0.62)");
      g.addColorStop(0.75, "rgb(236 230 226 / 0.16)");
      g.addColorStop(1, "rgb(236 230 226 / 0)");
      x.fillStyle = g;
      x.fillRect(0, 0, 64, 64);
    });
    type Bit = { x: number; y: number; s: number; a: number; v: number; p: number; kind: 0 | 1 | 2 | 3; n: number; turn: number; spin: number; light: number };
    let [w, h] = [0, 0];
    let bits: Bit[] = [];
    const size = () => {
      w = innerWidth;
      h = innerHeight;
      const k = Math.min(2, devicePixelRatio || 1);
      el.width = w * k;
      el.height = h * k;
      c.setTransform(k, 0, 0, k, 0, 0);
      c.imageSmoothingQuality = "medium";
      const area = (w * h) / 1296000;
      const some = (n: number, kind: Bit["kind"], make: () => Partial<Bit>) =>
        Array.from({ length: Math.round(n * area) }, () => ({ x: r() * w, y: r() * h, p: r() * 7, n: Math.floor(r() * 48), turn: r() * 7, spin: (r() - 0.5) * 1.1, light: 1, kind, s: 1, a: 1, v: 20, ...make() }) as Bit);
      bits = [
        ...some(170, 0, () => ({ s: 0.45 + r() * 0.55, a: 0.14 + r() * 0.3, v: 8 + r() * 7 })),
        ...some(96, 1, () => {
          const near = r() ** 2;
          return { s: 2.4 + near * 4.6, a: 0.4 + near * 0.42, v: 17 + near * 24 };
        }),
        ...some(26, 3, () => {
          const near = r();
          return { s: 9 + near * 13, a: 0.42 - near * 0.2, v: 42 + near * 34 };
        }),
        ...some(7, 2, () => ({ s: 11 + r() * 9, a: 0.62 + r() * 0.3, v: 23 + r() * 10 })),
      ];
    };
    size();
    let raf = 0;
    let last = 0;
    let lastY = scrollY;
    let next = 6000;
    const frame = (t: number) => {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      // A breath of wind all the time, and a proper gust every so often.
      if (t > next) {
        air.gust = 1;
        next = t + 11000 + Math.random() * 12000;
      }
      air.gust = Math.max(0, air.gust - dt * 0.42);
      const blow = Math.sin((1 - air.gust) * Math.PI) * (air.gust > 0 ? 1 : 0);
      air.wind = Math.sin(t / 5300) * 0.22 + Math.sin(t / 2100 + 1) * 0.1 + blow * 1.5;
      const by = air.flow < 0 ? 0 : (scrollY - lastY) * 0.35;
      lastY = scrollY;
      c.clearRect(0, 0, w, h);
      const hero = 704 - scrollY;
      for (const q of bits) {
        const deep = q.kind === 3 ? 1.3 : 0.35 + q.v / 60;
        q.y += (q.v * dt - 0) * air.flow - by * deep;
        q.x += (Math.sin(t / 1700 + q.p) * (q.kind === 2 ? 15 : 7) + air.wind * 46) * deep * dt;
        const pad = q.s + 4;
        if (q.y > h + pad) q.y -= h + pad * 2;
        if (q.y < -pad) q.y += h + pad * 2;
        if (q.x > w + pad) q.x -= w + pad * 2;
        if (q.x < -pad) q.x += w + pad * 2;
        // It keeps out of the way of anything you might be reading, and catches the lamplight on the way down.
        const reading = sat((q.y - hero) / 60) * sat((410 - Math.abs(q.x - w / 2)) / 40);
        const page = q.y + scrollY;
        const lit = state.nox ? 0 : sat(1 - Math.abs(page - 170) / 190) * sat((w / 2 + 430 - q.x) / 90);
        const alpha = q.a * (1 - reading * (q.kind > 1 ? 0.9 : 0.62)) * (1 + lit * 0.5);
        if (alpha < 0.012) continue;
        c.globalAlpha = Math.min(1, alpha);
        if (q.kind === 0) {
          c.fillStyle = lit > 0.5 ? "#ffdca6" : "#e4e2ea";
          c.fillRect(q.x, q.y, q.s * 1.5, q.s * 1.5);
          continue;
        }
        if (q.kind === 3) {
          // Near enough to be out of focus, and quick enough to smear when it blows.
          const [vx, vy] = [air.wind * 46 * deep, q.v];
          c.save();
          c.translate(q.x, q.y);
          c.rotate(Math.atan2(vy, vx));
          c.scale(1 + Math.min(1.3, Math.abs(air.wind) * 0.7), 1);
          c.drawImage(haze, -q.s / 2, -q.s / 2, q.s, q.s);
          c.restore();
          continue;
        }
        const set = (q.kind === 2 ? stars : lumps)[lit > 0.35 ? 1 : 0];
        q.turn += (q.spin + air.wind * 0.5) * dt * air.flow;
        c.save();
        c.translate(q.x, q.y);
        c.rotate(q.turn);
        // They tip as they come down, so you mostly don't see them flat on.
        if (q.kind === 2) c.scale(1, 0.42 + 0.58 * Math.abs(Math.cos(t / 1500 + q.p)));
        c.drawImage(set[q.n % set.length], -q.s / 2, -q.s / 2, q.s, q.s);
        c.restore();
      }
      if (!still) raf = requestAnimationFrame(frame);
    };
    let gone = false;
    void curtain.then(() => gone || (raf = requestAnimationFrame(frame)));
    const resized = () => {
      size();
      if (still) raf = requestAnimationFrame(frame);
    };
    addEventListener("resize", resized);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      removeEventListener("resize", resized);
      air.wind = air.gust = 0;
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="eve-snow" />;
}

/* ---------------------------------------------------------- and where it's landed */

const BASE = 13.4;
/** How much room there is over the edge, for whatever gets kicked up. */
const HEAD = 64;
/** What's come down on a flat edge. Shake whatever it's on and it comes off in lumps; leave it, and it builds up again.
    `under` is a button with a bird on it. It's a heavy bird, for a bird: it sits *in* the snow, and you can see where it's been. */
export function Drift({ seed = 3, deep = 8, bare = false, loose = false, under, className = "eve-drift" }: { seed?: number; deep?: number; bare?: boolean; loose?: boolean; under?: RefObject<HTMLElement | null>; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shake = useRef<(x?: number) => void>(() => {});
  const off = useRef(bare);
  useEffect(() => {
    const was = off.current;
    off.current = bare;
    if (bare && !was) shake.current();
    if (!bare && was) shake.current(NaN);
  }, [bare]);
  useEffect(() => {
    const el = ref.current!.querySelector("canvas")!;
    const [w, h] = [el.offsetWidth, el.offsetHeight];
    if (!w) return;
    const [COL, head] = under ? [1, HEAD] : [4, 0];
    const k = 2;
    el.width = w * k;
    el.height = h * k;
    const c = el.getContext("2d")!;
    const tall = 36;
    const full = document.createElement("canvas");
    full.width = w * k;
    full.height = tall * k;
    {
      const f = full.getContext("2d")!;
      const px = f.createImageData(full.width, full.height);
      const top = (u: number) => {
        const ends = sat((u - 3) / 26) ** 0.6 * sat((w - 3 - u) / 30) ** 0.6;
        return BASE - ends * (deep * (0.35 + fbm(u / 34 + seed * 9, 1.3) * 1.05)) - (ends ? 0.6 : -2);
      };
      for (let x = 0; x < full.width; x++) {
        const u = x / k;
        const ends = sat((u - 3) / 26) ** 0.6 * sat((w - 3 - u) / 30) ** 0.6;
        const up = top(u);
        const slope = (top(u + 1.5) - top(u - 1.5)) / 3;
        const lip = BASE + 0.6 + ends * (Math.max(0, fbm(u / 15 + seed * 5, 7.1) - 0.36) * 15 + 0.8);
        for (let y = 0; y < full.height; y++) {
          const v = y / k + (hash(x, y) - 0.5) * 0.3;
          const cover = sat((v - up) * 1.9) * sat((lip - v) * 1.9);
          const d = sat((v - up) / Math.max(1, lip - up));
          const under = sat((v - lip + 2.4) / 2.4);
          // Soft lumps, lit from the string of lights above, and blue where the lamplight can't get.
          const lump = fbm(u / 7 + seed, v / 5) - 0.5;
          const lit = sat(0.98 - d * 0.3 - under * 0.22 - slope * 0.32 + lump * 0.34);
          const glint = hash(x * 3 + 1, y * 7) > 0.9945 ? 0.3 : 0;
          const i = (y * full.width + x) * 4;
          px.data[i] = 118 + 137 * sat(lit + glint);
          px.data[i + 1] = 124 + 122 * sat(lit + glint);
          px.data[i + 2] = 152 + 82 * sat(lit + glint);
          px.data[i + 3] = cover * 255;
          if (cover < 1 && v > BASE && v > lip - 0.6) {
            const a = sat(1 - (v - lip) / 4) * ends * 0.38;
            if (a > cover) {
              const m = cover / Math.max(0.001, a + cover);
              px.data[i] = px.data[i] * m + 44 * (1 - m);
              px.data[i + 1] = px.data[i + 1] * m + 30 * (1 - m);
              px.data[i + 2] = px.data[i + 2] * m + 34 * (1 - m);
              px.data[i + 3] = Math.max(cover, a) * 255;
            }
          }
        }
      }
      f.putImageData(px, 0, 0);
    }
    const still = calm();
    const n = Math.ceil(w / COL);
    const lies = new Float32Array(n).fill(off.current ? 0 : 1);
    const snow = new Powder();
    // Once it's off, it isn't the edge's any more.
    let due: { x: number; n: number; wait: number; push: number }[] = [];
    /* The bird. How far down it's pressed each bit, and how much of that's been shoved up either side. */
    const dent = new Float32Array(n);
    const bank = new Float32Array(n);
    const bird = { x: 0, y: -999, vy: 0, on: false, was: -999, thump: 0, v: 0, shook: 9, shed: 0 };
    const look = () => {
      const m = under?.current?.querySelector<HTMLElement>("[data-pigeon]")?.style.transform.match(/translate\((-?[\d.]+)px, (-?[\d.]+)px/);
      // It's measured from the button, and this starts a bit to the left of that.
      [bird.x, bird.y] = m ? [+m[1] + 30 + 3.5, +m[2] + 62] : [bird.x, -999];
    };
    const sit = (dt: number) => {
      const b = bird;
      look();
      b.vy = b.was > -900 && b.y > -900 ? (b.y - b.was) / Math.max(dt, 0.004) : 0;
      b.was = b.y;
      const here = b.y > -2.5;
      if (here && !b.on && dt) {
        // Down. It goes in further than it meant to, and what was there has to go somewhere.
        b.v = 5 + sat(b.vy / 160) * 5;
        b.shook = 0;
        for (const s of [-1, 1]) {
          snow.dust(b.x + s * 11, BASE - 5, 15, 9, -105, s * 74);
          snow.puff(b.x + s * 15, BASE - 5, 13, -9, 0.55);
        }
        snow.drop(b.x + 1, BASE + 2.5, 20, 6.6, 0.1);
        hush(700, 0.05, 0.22);
      }
      if (!here && b.on && b.y > -900) {
        // Up, and it's brought some of it along.
        b.shed = 0.9;
        snow.dust(b.x, BASE - 5, 12, 22, -70);
        hush(1500, 0.03, 0.16);
      }
      b.on = here;
      // It bounces about in there before it's comfortable.
      b.v += ((here ? 1 : 0) - b.thump) * 170 * dt - b.v * 13 * dt;
      b.thump = here ? b.thump + b.v * dt : 0;
      if (!here) b.v = 0;
      b.shed -= dt;
      if (b.shed > 0 && b.y > -900 && Math.random() < dt * 46 * b.shed) snow.dust(b.x + (Math.random() - 0.5) * 12, BASE + b.y + 1, 1, 8, 30);
      // Wings, on the way in: it all goes sideways.
      if (!here && b.vy > 12 && b.y > -44 && Math.random() < dt * 70 * sat(1 + b.y / 44)) {
        const s = Math.random() < 0.5 ? -1 : 1;
        snow.dust(b.x + s * (8 + Math.random() * 26), BASE - 5, 1, 6, -26, s * 95);
      }
      // And then it gives itself a shake.
      const before = b.shook;
      b.shook += dt;
      if (before < 0.42 && b.shook >= 0.42 && here) for (const s of [-1, 1]) snow.dust(b.x + s * 8, BASE - 20, 7, 14, -46, s * 58);
      let moving = false;
      for (let i = 0; i < n; i++) {
        const q = ((i + 0.5) * COL - b.x) / 14.5;
        const [low, high] = here ? [Math.exp(-(Math.abs(q) ** 2.6)) * 0.66, Math.exp(-(((Math.abs(q) - 1.62) / 0.5) ** 2)) * (0.26 + 0.1 * fbm(i / 5, 3.7))] : [0, 0];
        const [d0, b0] = [dent[i], bank[i]];
        // Straight down, and ever so slowly back.
        dent[i] = low > dent[i] - 0.02 ? (here ? Math.max(dent[i] * 0.9, low * b.thump) : dent[i]) : Math.max(low, dent[i] - dt * 0.05);
        bank[i] = high > bank[i] ? bank[i] + (high - bank[i]) * Math.min(1, dt * 16) : Math.max(high, bank[i] - dt * 0.022);
        if (Math.abs(dent[i] - d0) > 1e-4 || Math.abs(bank[i] - b0) > 1e-4) moving = true;
      }
      return moving || b.shed > 0 || b.shook < 0.6;
    };
    const paint = () => {
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, w, h);
      c.translate(0, head);
      for (let i = 0; i < n; i++) {
        // Smoothed over its neighbours, or it'd look like a bar chart.
        const g = (lies[Math.max(0, i - 2)] + lies[Math.max(0, i - 1)] * 2 + lies[i] * 3 + lies[Math.min(n - 1, i + 1)] * 2 + lies[Math.min(n - 1, i + 2)]) / 9;
        if (g < 0.02) continue;
        const wide = Math.min(COL, w - i * COL);
        c.globalAlpha = sat(g * 3);
        if (!under) {
          c.drawImage(full, i * COL * k, 0, wide * k, tall * k, i * COL, BASE * (1 - g), wide + 0.05, tall * g);
          continue;
        }
        // What's above the edge goes down, and what's hanging over it gets pushed out.
        const up = g * (1 - Math.min(0.9, dent[i])) * (1 + bank[i]);
        const over = g * (1 + dent[i] * 0.5);
        c.drawImage(full, i * COL * k, 0, wide * k, BASE * k, i * COL, BASE * (1 - up), wide + (i + 1 < n ? 0.5 : 0), BASE * up + 0.05);
        c.drawImage(full, i * COL * k, BASE * k, wide * k, (tall - BASE) * k, i * COL, BASE, wide + 0.05, (tall - BASE) * over);
        // The lamp doesn't get to the bottom of a hole.
        const [l, m] = [dent[Math.max(0, i - 5)], dent[Math.min(n - 1, i + 5)]];
        const dark = dent[i] * 0.2 + Math.max(0, m - l) * 0.55;
        if (dark < 0.02) continue;
        c.globalCompositeOperation = "source-atop";
        c.globalAlpha = Math.min(0.6, dark) * sat(g * 3);
        c.fillStyle = "#5a5f8c";
        c.fillRect(i * COL, 0, wide + 0.05, BASE + 1.5);
        c.globalCompositeOperation = "source-over";
      }
      c.globalAlpha = 1;
      if (bird.y > -70) {
        // Its shadow gets there first.
        const near = 1 - sat(-bird.y / 70);
        const r = 21 + (1 - near) * 16;
        c.save();
        c.globalCompositeOperation = "source-atop";
        c.translate(bird.x, BASE - 3);
        c.scale(1, 0.5);
        const q = c.createRadialGradient(0, 0, 0, 0, 0, r);
        q.addColorStop(0, `rgb(52 52 92 / ${0.52 * near ** 1.5})`);
        q.addColorStop(0.5, `rgb(52 52 92 / ${0.24 * near ** 1.5})`);
        q.addColorStop(1, "rgb(52 52 92 / 0)");
        c.fillStyle = q;
        c.fillRect(-r, -r, r * 2, r * 2);
        c.restore();
      }
      snow.draw(c);
      c.globalAlpha = 1;
    };
    const run = loop(el, (_, dt) => {
      for (let i = 0; i < n; i++) if (!off.current && lies[i] < 1) lies[i] = Math.min(1, lies[i] + dt * (0.07 + hash(i, seed) * 0.05));
      for (const l of due) {
        if ((l.wait -= dt) > 0) continue;
        let deepest = 0;
        for (let i = 0; i < l.n; i++) {
          deepest = Math.max(deepest, lies[l.x + i]);
          lies[l.x + i] = 0;
        }
        snow.drop((l.x + l.n / 2) * COL, BASE - deep * 0.4, l.n * COL, (deep * 0.85 + 2) * deepest, l.push);
      }
      due = due.filter((l) => l.wait > 0);
      const settling = !!under && sit(dt);
      snow.step(dt);
      paint();
      return settling || snow.busy || due.length > 0 || (!off.current && lies.some((g) => g < 1));
    });
    shake.current = (at) => {
      if (still) {
        lies.fill(off.current ? 0 : 1);
        return paint();
      }
      // NaN is only somebody saying it can start settling again.
      if (at === undefined || !Number.isNaN(at)) {
        for (let i = 0; i < n; ) {
          const long = Math.min(n - i, Math.round((4 + Math.random() * 5) * (4 / COL)));
          if ((at === undefined || Math.abs(i * COL - at) < 46 + Math.random() * 30) && lies[i] > 0.15)
            // It starts where you touched it, and the rest goes because the first bit did.
            due.push({ x: i, n: long, wait: at === undefined ? Math.random() * 0.34 : Math.abs((i + long / 2) * COL - at) / 260 + Math.random() * 0.05, push: at === undefined ? 0 : Math.sign((i + long / 2) * COL - at) * 0.5 });
          i += long;
        }
        hush(900, 0.05, 0.34);
      }
      run.wake();
    };
    // It was there before you were.
    if (under) {
      look();
      if (bird.y > -3) {
        Object.assign(bird, { on: true, thump: 1, was: bird.y });
        for (let i = 0; i < 40; i++) sit(0.03);
      }
    }
    paint();
    const watch = under?.current ? new MutationObserver(run.wake) : null;
    watch?.observe(under!.current!, { subtree: true, childList: true, attributes: true, attributeFilter: ["style"] });
    return () => (watch?.disconnect(), run.stop());
  }, [seed, deep, under]);
  return (
    <span ref={ref} aria-hidden className={className}>
      <canvas />
      {loose && <i onPointerDown={(e) => shake.current(e.nativeEvent.offsetX)} />}
    </span>
  );
}

/* ---------------------------------------------------------------- the lights */

const GLASS = "M-2.7 8.2 C-4.3 10.6 -6.7 13.4 -6.7 17.8 C-6.7 23.2 -2.5 26.8 0 31.4 C2.5 26.8 6.7 23.2 6.7 17.8 C6.7 13.4 4.3 10.6 2.7 8.2 Z";
const TONES = [
  ["#fff3cf", "#ffc56a", "#c8641a"],
  ["#ffeec0", "#ffb452", "#b4501a"],
  ["#fff6da", "#ffd488", "#cc7d28"],
  ["#ffe9c4", "#ffa758", "#a83f1c"],
];
const [BW, BH, BK] = [26, 42, 4];
/** Blown glass with a twist in it, on a brass screw cap. Switched on, or not. */
const bulb = (tone: number, on: boolean) =>
  sheet(
    BW,
    BH,
    (c) => {
      c.translate(BW / 2, 3);
      const glass = new Path2D(GLASS);
      const [hot, mid, rim] = TONES[tone];
      if (!on) {
        // Bakelite: a narrow top with two holes in it for the wire, and a ribbed skirt to get hold of.
        const s = c.createLinearGradient(-4.4, 0, 4.4, 0);
        s.addColorStop(0, "#070b08");
        s.addColorStop(0.22, "#34453a");
        s.addColorStop(0.34, "#7d9180");
        s.addColorStop(0.5, "#2f3f34");
        s.addColorStop(1, "#060906");
        c.fillStyle = s;
        const holder = new Path2D("M-2.7 -0.4 C-2.7 -1.5 -1.6 -1.9 0 -1.9 C1.6 -1.9 2.7 -1.5 2.7 -0.4 L2.9 0.9 C4 1.2 4.25 1.8 4.25 2.7 L4.25 5.4 Q4.25 6.1 3.5 6.1 L-3.5 6.1 Q-4.25 6.1 -4.25 5.4 L-4.25 2.7 C-4.25 1.8 -4 1.2 -2.9 0.9 Z");
        c.fill(holder);
        c.save();
        c.clip(holder);
        c.fillStyle = "rgb(0 0 0 / 0.42)";
        for (const x of [-3.2, -2, -0.65, 0.75, 2.05, 3.2]) c.fillRect(x, 2.3, 0.42, 3.1);
        c.fillRect(-5, 0.9, 10, 0.5);
        c.fillStyle = "rgb(214 236 214 / 0.22)";
        c.fillRect(-5, 1.7, 10, 0.32);
        c.fillStyle = "rgb(0 0 0 / 0.5)";
        c.fillRect(-5, 5.4, 10, 1);
        c.restore();
        for (const x of [-1.5, 1.5]) {
          c.fillStyle = "#050706";
          c.beginPath();
          c.ellipse(x, -0.9, 0.95, 0.6, 0, 0, 7);
          c.fill();
        }
        const brass = c.createLinearGradient(-3.2, 0, 3.2, 0);
        brass.addColorStop(0, "#5c3c14");
        brass.addColorStop(0.32, "#ffe6a8");
        brass.addColorStop(0.55, "#c08a3a");
        brass.addColorStop(1, "#4c2f0f");
        c.fillStyle = brass;
        c.beginPath();
        c.roundRect(-3, 5.6, 6, 3, 0.6);
        c.fill();
        c.strokeStyle = "rgb(60 34 8 / 0.7)";
        c.lineWidth = 0.4;
        for (const y of [6.5, 7.5]) {
          c.beginPath();
          c.moveTo(-3, y + 0.25);
          c.lineTo(3, y - 0.25);
          c.stroke();
        }
      }
      c.save();
      c.clip(glass);
      const g = on ? c.createRadialGradient(0, 17, 0.6, 0, 17.6, 14.4) : c.createLinearGradient(-7, 10, 7, 28);
      if (on) {
        g.addColorStop(0, "#fffdf4");
        g.addColorStop(0.2, hot);
        g.addColorStop(0.52, mid);
        g.addColorStop(0.92, rim);
        g.addColorStop(1, rim);
      } else {
        g.addColorStop(0, "rgb(176 140 98 / 0.62)");
        g.addColorStop(0.5, "rgb(74 50 36 / 0.78)");
        g.addColorStop(1, "rgb(120 84 56 / 0.7)");
      }
      c.fillStyle = g;
      c.fillRect(-8, 6, 16, 28);
      // The twist.
      for (let i = -2; i < 5; i++) {
        c.beginPath();
        c.moveTo(-8, 12 + i * 5.2);
        c.bezierCurveTo(-3, 17.6 + i * 5.2, 3, 12.6 + i * 5.2, 8, 17.4 + i * 5.2);
        c.strokeStyle = on ? "rgb(255 255 240 / 0.34)" : "rgb(255 224 180 / 0.13)";
        c.lineWidth = 1;
        c.stroke();
        c.translate(0, 0.9);
        c.strokeStyle = on ? "rgb(190 84 14 / 0.26)" : "rgb(0 0 0 / 0.2)";
        c.stroke();
        c.translate(0, -0.9);
      }
      // Thicker round the edge, the way glass is.
      c.strokeStyle = on ? "rgb(150 58 10 / 0.42)" : "rgb(20 10 6 / 0.6)";
      c.lineWidth = 2.2;
      c.stroke(glass);
      c.strokeStyle = on ? "rgb(255 236 186 / 0.85)" : "rgb(255 220 170 / 0.4)";
      c.lineWidth = 0.7;
      c.stroke(glass);
      // The wire that does the work.
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(-1.3, 8);
      c.lineTo(-1.7, 14.4);
      for (let i = 0; i < 5; i++) c.lineTo(-1.7 + i * 0.85, i % 2 ? 14 : 18.2);
      c.lineTo(1.3, 8);
      c.strokeStyle = on ? "#fff" : "rgb(20 12 8 / 0.75)";
      c.lineWidth = on ? 0.8 : 0.35;
      if (on) {
        c.shadowColor = "#fff6d0";
        c.shadowBlur = 8;
      }
      c.stroke();
      c.restore();
      c.fillStyle = `rgb(255 255 255 / ${on ? 0.8 : 0.42})`;
      c.beginPath();
      c.ellipse(-3.7, 14.8, 0.8, 2.9, 0.3, 0, 7);
      c.ellipse(-3.2, 20.4, 0.5, 0.9, -0.2, 0, 7);
      c.fill();
    },
    BK,
  );

/** Green cotton over copper, two strands, faded where the light's been on it. */
const FLEX: readonly [Yarn, Yarn] = [
  ["#141d13", "#4c6143", "#a9ba8e"],
  ["#10170f", "#38492f", "#80936a"],
];
const SPANS: [number, number, number, number, number][] = [
  [-1010, 40, -372, 76, 74],
  [-372, 76, 372, 98, 92],
];
const DEAD = 25;
const shape = (span: number, t: number, lean: number, lift: number) => {
  const [x0, y0, x1, y1, sag] = SPANS[span];
  const belly = 4 * t * (1 - t);
  return { x: x0 + (x1 - x0) * t + lean * belly, y: y0 + (y1 - y0) * t + sag * belly + lift * Math.sin(t * Math.PI * 2) - Math.abs(lean) * 0.12 * belly };
};
/** Bulbs, evenly along the wire at rest. */
const BULBS = (() => {
  const r = rnd(11);
  const out: { span: number; t: number; x: number; y: number; hang: number; s: number; tone: number }[] = [];
  let run = 20;
  for (const span of [0, 1])
    for (let i = 1; i <= 400; i++) {
      const [p, q] = [shape(span, (i - 1) / 400, 0, 0), shape(span, i / 400, 0, 0)];
      run += Math.hypot(q.x - p.x, q.y - p.y);
      if (run < 47) continue;
      run -= 47;
      out.push({ span, t: i / 400, x: q.x, y: q.y, hang: (r() - 0.5) * 0.2, s: 0.94 + r() * 0.12, tone: Math.floor(r() * 4) });
    }
  return out;
})();

/** Not many, and each on its own bit of ribbon, below the bulbs. The first number's which bulb it comes after. */
const HANG: [number, Orn, { says: string[]; label: string; egg?: Egg }][] = [
  [8, "bell", { label: "An old brass bell", says: ["a pigeon just got its wings", "and another one", "that’s plenty of pigeons"] }],
  [11, "broom", { label: "A very small broomstick", says: ["it does that", "0 to 150 in about a foot"] }],
  [16, "biscuit", { label: "A ginger biscuit, in the shape of an owl", says: ["it was like that", "still like that", "there was a biscuit?"] }],
  [21, "remembrall", { label: "A glass ball with smoke in it", says: ["you’ve forgotten something", "no, it won’t say what", "was it the oven?"], egg: "remembrall" }],
  [24, "sock", { label: "An odd sock", says: ["somewhere, an elf is free", "he says it’s his"], egg: "sock" }],
  [28, "mistletoe", { label: "A bit of mistletoe", says: ["probably nargles", "definitely nargles"], egg: "nargle" }],
];
const TRIMS = HANG.flatMap(([after, kind, talk], i) => {
  const [a, b] = [BULBS[after], BULBS[after + 1]];
  if (!a || !b || a.span !== b.span) return [];
  const t = (a.t + b.t) / 2;
  return [{ ...talk, ...place(kind), kind, i, after, span: a.span, t, ...shape(a.span, t, 0, 0) }];
});
const doings = TRIMS.map(() => ({ t: -1, near: 0, n: 0, says: 0 }));
/** Out over the lights, round, and back to where it was. From where it hangs. */
const LAP = [[0, 0], [34, 16], [120, 34], [250, 2], [380, -34], [520, -12], [640, 54], [590, 122], [430, 118], [240, 78], [70, 96], [-90, 70], [-126, 6], [-60, -26], [0, 0]];
const LAPS = 4.6;
/** Where the flex has got to, for anything that's tied to it. */
export const flexEnd = { x: 0, y: 0, lean: 0 };

/** One old string of glass bulbs, on two nails, and not plugged into anything. Hung up by hand, so it moves. */
export function Lights({ away = false }: { away?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fix = useRef<HTMLButtonElement>(null);
  const knock = useRef<(power: number) => void>(() => {});
  const { nox, found } = useEggs();
  const mended = found.includes("reparo");
  const wants = useRef({ nox, mended });
  wants.current = { nox, mended };
  useEffect(() => {
    if (away) knock.current(1);
  }, [away]);
  useEffect(() => {
    const el = ref.current!;
    const c = el.getContext("2d")!;
    const still = calm();
    const H = 330;
    const off = [0, 1, 2, 3].map((t) => bulb(t, false));
    const lit = [0, 1, 2, 3].map((t) => bulb(t, true));
    const glow = sheet(200, 200, (g) => {
      const a = g.createRadialGradient(100, 100, 0, 100, 100, 100);
      a.addColorStop(0, "rgb(255 190 104 / 0.5)");
      a.addColorStop(0.07, "rgb(255 170 82 / 0.3)");
      a.addColorStop(0.2, "rgb(240 138 56 / 0.125)");
      a.addColorStop(0.5, "rgb(190 96 40 / 0.04)");
      a.addColorStop(1, "transparent");
      g.fillStyle = a;
      g.fillRect(0, 0, 200, 200);
    });
    const [cap, ends] = [caps(), [swag(-1), swag(1)]];
    const hung = TRIMS.map((h, i) => ({ ...h, body: new Hanging(h.kind, i), held: false, art: null as Hung | null, in: 0 }));
    // Each is hung up when it turns up.
    let gone = false;
    hung.forEach((h, i) => void MAKE(h.kind).then((art) => gone || line(() => ((h.art = art), still ? (h.in = 1) : window.setTimeout(() => !gone && h.body.push(i % 2 ? 0.9 : -0.9, 0.7), 60), run.wake()), el)));
    // What's lying on it: a run of snow for each stretch of wire, and a heap for each holder.
    const lies = new Map<string, number>();
    const heap = BULBS.map(() => 1);
    const snow = new Powder();
    const rings: { t: number; at: number; hard: number }[] = [];
    const crumbs: { x: number; y: number; vx: number; vy: number; s: number; r: number; age: number }[] = [];
    const sparks: { x: number; y: number; vx: number; vy: number; s: number; age: number; life: number }[] = [];
    const now = BULBS.map((b) => ({ ...b, a: 0, v: 0, power: 1, want: true, change: 0, near: 0, flick: 0 }));
    const spans = SPANS.map(() => ({ q: 0, v: 0, l: 0, lv: 0 }));
    let [w, k, mid] = [0, 1, 0];
    const size = () => {
      const half = Math.min(1000, innerWidth / 2);
      mid = half;
      w = half + 420;
      // Always drawn at twice the size: at one to one the glass goes jagged.
      k = 2;
      el.width = w * k;
      el.height = H * k;
      c.imageSmoothingQuality = "medium";
      el.style.width = `${w}px`;
      el.style.left = `calc(50% - ${half}px)`;
    };
    size();
    if (fix.current) fix.current.style.transform = `translate(${BULBS[DEAD].x - 16}px, ${BULBS[DEAD].y - 1}px)`;
    let was = { ...wants.current };
    let surge = -1;
    const paint = (t: number, dt: number) => {
      const wish = wants.current;
      if (wish.nox !== was.nox) {
        // From the plug end, one after another.
        now.forEach((b, i) => {
          b.want = !wish.nox;
          b.change = t + (now.length - 1 - i) * (wish.nox ? 38 : 58) + Math.random() * 30;
        });
      }
      if (wish.mended && !was.mended) surge = t;
      was = { ...wish };
      if (!still) {
        for (const s of spans) {
          s.v += (-9 * s.q - 0.7 * s.v + air.wind * 34) * dt;
          s.q += s.v * dt;
          s.lv += (-30 * s.l - 1.1 * s.lv) * dt;
          s.l += s.lv * dt;
        }
        for (const b of now) {
          const push = air.wind * (3.2 + b.s) + spans[b.span].v * -0.1 + spans[b.span].lv * 0.05 * Math.cos(b.t * 6.28);
          b.v += (-22 * b.a - 1.2 * b.v + push * 0.55) * dt;
          b.a += b.v * dt;
        }
        for (const h of hung) {
          // If you've got hold of it, it goes where you are.
          h.body.step(dt, air.wind, h.held ? 0 : spans[h.span].v * -0.05);
          if (h.body.struck > 0.8) {
            const hard = Math.min(1, h.body.struck / 9);
            // A bell's four notes at once, and they don't quite agree.
            for (const [f, v, long] of [[0.5, 0.5, 2.6], [1, 1, 1.9], [1.19, 0.5, 1.4], [2.01, 0.4, 0.9]]) ping(1046 * f, 0.03 * hard * v, long);
            if (hard > 0.2) rings.push({ t: 0, at: h.after, hard });
          }
          h.body.struck = 0;
          h.in = Math.min(1, h.in + dt * (h.art ? 1.5 : 0));
        }
        // It comes back. It's still snowing.
        for (const [key, much] of lies) lies.set(key, Math.min(1, much + dt * 0.055));
        for (let i = 0; i < heap.length; i++) heap[i] = Math.min(1, heap[i] + dt * 0.05);
      }
      hung.forEach((h, i) => {
        const on = doings[i];
        if (on.t >= 0) on.t += dt;
        if (h.kind === "broom" ? on.t > LAPS : on.t > 7) {
          if (h.kind === "broom") h.body.push(5, 2);
          on.t = -1;
        }
        // Nobody saw who, but there's a new biscuit.
        if (h.kind === "biscuit" && on.n >= 3 && on.t < 0) {
          on.n = 0;
          h.in = 0;
          h.body.push(1.4, 1.5);
        }
        on.near = Math.max(0, on.near - dt * 0.5);
      });
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, w, H);
      c.translate(mid, 0);
      for (const q of rings) q.t += dt;
      while (rings[0]?.t > 1.4) rings.shift();
      const spots = now.map((b, i) => {
        const p = shape(b.span, b.t, spans[b.span].q, spans[b.span].l);
        const dead = i === DEAD && !wish.mended;
        let aim = b.want && !dead ? 1 : 0;
        if (b.change > t) aim = b.want ? 0 : 1;
        else if (aim && b.change && t - b.change < 320) aim = Math.sin((t - b.change) / 17) > 0 ? 1.15 : 0.2; // it has to think about it
        if (i === DEAD && wish.mended && t - surge < 900) aim = Math.sin((t - surge) / 23) + Math.sin((t - surge) / 61) > 0.2 ? 1.3 : 0.05;
        // The good news goes down the wire.
        const wave = surge > 0 && t - surge > 900 ? sat(1 - Math.abs((t - surge - 900) / 34 - Math.abs(i - DEAD)) / 3) : 0;
        if (!still && Math.random() < dt * 0.012) b.flick = 1;
        b.flick = Math.max(0, b.flick - dt * 6);
        b.near = Math.max(0, b.near - dt * 1.3);
        b.power += (aim - b.power) * Math.min(1, dt * (aim > b.power ? 40 : 9));
        // Every time it's struck, it goes along the lights both ways.
        const rung = rings.reduce((n, q) => n + q.hard * sat(1 - Math.abs(Math.abs(i - q.at - 0.5) - q.t * 15) / 2.2) * sat(1.3 - q.t), 0);
        const beat = 0.93 + Math.sin(t / 1300 + i * 2.1) * 0.05 - b.flick * 0.5;
        return { ...p, bright: Math.max(0, b.power * beat + (b.power > 0.3 ? b.near * 0.5 + wave * 0.8 + rung * 0.7 : 0)) };
      });
      c.globalCompositeOperation = "lighter";
      spots.forEach((p, i) => {
        if (p.x < -mid - 100 || p.bright < 0.02) return;
        const b = now[i];
        const s = 150 * (0.92 + p.bright * 0.12);
        c.globalAlpha = Math.min(1, p.bright);
        c.drawImage(glow, p.x - Math.sin(b.a) * 18 - s / 2, p.y + 23 - s / 2, s, s);
      });
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
      // The wire comes to each holder and goes in at the top of it, so it's a run of short bits, and each holder pulls it down.
      const strung = [0, 1].map((span) => spots.map((p, i) => ({ ...p, i, span: now[i].span, t: now[i].t })).filter((p) => p.span === span));
      const bits: { x: number; y: number }[][] = [];
      const keys: string[] = [];
      strung.forEach((row, span) => {
        const stops = [0, ...row.map((p) => p.t), 1];
        for (let n = 1; n < stops.length; n++) {
          const [a, b] = [stops[n - 1], stops[n]];
          const long = (b - a) * 690;
          const gap = 4.6 / Math.max(1, long);
          const [from, to] = [n === 1 ? 0 : gap, n === stops.length - 1 ? 1 : 1 - gap];
          keys.push(`${span}:${n}`);
          if (!lies.has(keys[keys.length - 1])) lies.set(keys[keys.length - 1], 1);
          bits.push(
            Array.from({ length: 13 }, (_, i) => {
              const u = from + ((to - from) * i) / 12;
              const p = shape(span, a + (b - a) * u, spans[span].q, spans[span].l);
              const near = (n === 1 ? 0 : Math.exp((-u * long) / 9)) + (n === stops.length - 1 ? 0 : Math.exp((-(1 - u) * long) / 9));
              return { x: p.x, y: p.y + near * 3.4 };
            }),
          );
        }
      });
      const drop = spans[1].q * 0.35;
      const tail = Array.from({ length: 61 }, (_, i) => ({ x: 370 + Math.sin(i / 8.7) * 4.5 * (1 - i / 87) + (i / 60) * 3 + drop * (i / 60) ** 2, y: 98 + i * 2.43 }));
      c.lineJoin = c.lineCap = "round";
      c.strokeStyle = "rgb(0 0 0 / 0.4)";
      c.lineWidth = 3.4;
      c.beginPath();
      for (const bit of [...bits, tail]) bit.forEach((p, i) => (i ? c.lineTo(p.x + 0.8, p.y + 2.6) : c.moveTo(p.x + 0.8, p.y + 2.6)));
      c.stroke();
      for (const bit of bits) if (bit[12].x > -mid - 20) cord(c, bit, 1.42, 9.2, FLEX);
      cord(c, tail, 1.42, 9.2, FLEX);
      [flexEnd.x, flexEnd.y, flexEnd.lean] = [tail[60].x, tail[60].y, 0.05 - drop * 0.012];
      bits.forEach((bit, n) => bit[12].x > -mid - 20 && laid(c, bit, lies.get(keys[n])!, n));
      spots.forEach((p, i) => {
        if (p.x < -mid - 30) return;
        const b = now[i];
        const turn = b.hang + b.a;
        const slope = (shape(b.span, b.t + 0.004, spans[b.span].q, spans[b.span].l).y - shape(b.span, b.t - 0.004, spans[b.span].q, spans[b.span].l).y) / (0.008 * 690);
        // The strands part, and go in at the top: one either side, and the third goes over.
        const [hx, hy] = [p.x + Math.sin(turn) * -1.4, p.y + 5.4];
        const lead = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, [dark, tone, lit]: Yarn) => {
          for (const [colour, wide, up] of [["#0a0807", 2.3, 0], [dark, 1.7, 0], [tone, 1.15, 0], [lit, 0.42, -0.3]] as const) {
            c.strokeStyle = colour;
            c.lineWidth = wide;
            c.beginPath();
            c.moveTo(x0, y0 + up);
            c.quadraticCurveTo(cx, cy + up, x1, y1 + up);
            c.stroke();
          }
        };
        const [lx, ly, rx, ry] = [p.x - 5.2, p.y + 2 - slope * 5.2, p.x + 5.2, p.y + 2 + slope * 5.2];
        lead(lx, ly - 0.7, p.x, p.y - 1.2, rx, ry - 0.7, FLEX[1]);
        lead(lx, ly + 0.5, hx - 3.4, p.y + 2.6, hx - 1.5, hy + 0.9, FLEX[0]);
        lead(rx, ry + 0.5, hx + 3.4, p.y + 2.6, hx + 1.5, hy + 0.9, FLEX[0]);
        c.save();
        c.translate(hx, hy);
        c.rotate(turn);
        c.scale(b.s, b.s);
        c.drawImage(off[b.tone], -BW / 2, -3, BW, BH);
        if (p.bright > 0.02) {
          c.globalAlpha = Math.min(1, p.bright);
          c.drawImage(lit[b.tone], -BW / 2, -3, BW, BH);
          // A bit of it gets up the holder.
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = Math.min(1, p.bright * 0.75);
          c.drawImage(glow, -34, -16, 68, 68);
          c.globalCompositeOperation = "source-over";
        }
        c.restore();
        if (heap[i] > 0.04) {
          c.save();
          c.translate(hx, hy + 0.6);
          c.rotate(turn * 0.5 + slope * 0.4);
          const g = Math.sqrt(heap[i]);
          c.scale(g * (i % 2 ? 1 : -1), g);
          c.globalAlpha = sat(heap[i] * 3);
          c.drawImage(cap[i % 4], -TW / 2, -HOOK, TW, TH);
          c.restore();
        }
      });
      for (const [x, y] of [[-372, 76], [372, 98]]) nail(c, x, y);
      c.drawImage(ends[0], -372 - 48, 76 - 27, 96, 84);
      c.drawImage(ends[1], 372 - 48, 98 - 27, 96, 84);
      hung.forEach((h, i) => {
        const p = shape(h.span, h.t, spans[h.span].q, spans[h.span].l);
        if (p.x < -mid - 60 || !h.art) return;
        const on = doings[i];
        c.save();
        c.translate(p.x, p.y);
        // Let down into place, not switched on.
        c.globalAlpha = sat(h.in * 2);
        c.translate(0, (1 - h.in) ** 3 * -16);
        const lit = Math.max(spots[h.after]?.bright ?? 1, spots[h.after + 1]?.bright ?? 1);
        h.art.draw(c, t, still ? { ...on, t: on.t < 0 ? -1 : 1 } : on, h.body, sat(lit));
        c.restore();
        if (h.kind !== "broom" || on.t < 0 || still) return;
        // Off it goes.
        const u = on.t / LAPS;
        const f = (u < 0.5 ? 2 * u * u * 0.94 + u * 0.03 : 1 - (2 * (1 - u) ** 2 * 0.94 + (1 - u) * 0.03)) * (LAP.length - 1);
        const [x, y] = through(LAP, f);
        const [x2, y2] = through(LAP, Math.min(LAP.length - 1, f + 0.1));
        const way = Math.atan2(y2 - y, x2 - x);
        const lay = sat(on.t * 3) * sat((LAPS - on.t) * 3);
        const [bx, by] = [p.x + x, p.y + 54 + y];
        c.save();
        c.translate(bx, by);
        // It's drawn pointing left, so it's turned round to go the other way.
        c.rotate((way + Math.PI) * lay);
        if (Math.cos(way) > 0 && lay > 0.5) c.scale(1, -1);
        inFlight(c, Math.sin(on.t * 2.4) * 0.5);
        c.restore();
        if (Math.random() < dt * 60) sparks.push({ x: bx - Math.cos(way) * 52, y: by - Math.sin(way) * 52, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, s: 0.5 + Math.random() * 1.1, age: 0, life: 0.5 + Math.random() * 0.9 });
        // Anything it goes near gets rattled.
        now.forEach((b, n) => {
          if (Math.abs(b.x - bx) < 15 && Math.abs(b.y + 12 - by) < 26) knockOne(n, Math.cos(way) * 8);
        });
      });
      snow.step(still ? 0 : dt);
      snow.draw(c);
      for (const q of crumbs) {
        q.age += dt;
        q.vy += 640 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        c.save();
        c.globalAlpha = sat((0.9 - q.age) * 3);
        c.translate(q.x, q.y);
        c.rotate(q.r + q.age * 9);
        c.fillStyle = q.s > 1.6 ? "#c07a35" : "#e0ab68";
        c.fillRect(-q.s / 2, -q.s / 2, q.s, q.s * 0.8);
        c.restore();
      }
      for (let i = crumbs.length - 1; i >= 0; i--) if (crumbs[i].age > 0.9) crumbs.splice(i, 1);
      c.globalCompositeOperation = "lighter";
      for (const q of sparks) {
        q.age += dt;
        q.vy += 60 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        const life = sat(1 - q.age / q.life);
        shine(c, q.x, q.y, 5 + q.s * 3, "255 206 120", 0.5 * life, 0.2);
        c.fillStyle = `rgb(255 246 214 / ${life})`;
        c.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s);
      }
      c.globalCompositeOperation = "source-over";
      for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].age > sparks[i].life) sparks.splice(i, 1);
      c.globalAlpha = 1;
      const end = tail[60];
      plug(c, end.x, end.y, 0.05 - drop * 0.012);
    };
    const run = loop(el, (t, dt) => {
      paint(t, dt);
      return !still;
    });
    const shed = (span: number, n: number, x: number, y: number, push = 0, wait = 0) => {
      const key = `${span}:${n}`;
      const had = lies.get(key) ?? 0;
      if (had < 0.35) return;
      lies.set(key, 0);
      snow.drop(x, y - 3, 32, 5.4 * had, push, wait);
      // It's a weight off, so the wire comes up.
      spans[span].lv -= 5 * had;
    };
    const cleared = (i: number, push = 0, wait = 0) => {
      const b = now[i];
      const n = i - now.findIndex((o) => o.span === b.span) + 1;
      shed(b.span, n, b.x - 23, b.y, push, wait + (push > 0 ? 0 : 0.05));
      shed(b.span, n + 1, b.x + 23, b.y, push, wait + (push > 0 ? 0.05 : 0));
      if (heap[i] > 0.35) snow.drop(b.x, b.y + 2, 10, 5 * heap[i], push * 0.6, wait);
      heap[i] = 0;
    };
    const knockOne = (i: number, speed: number) => {
      const b = now[i];
      if (b.near > 0.75) return;
      b.near = 1;
      b.v -= speed * 0.42;
      cleared(i, speed / 13);
      for (const j of [i - 1, i + 1]) if (now[j]) now[j].v -= speed * 0.1;
      ping(1500 + ((i * 7) % 12) * 118, 0.016, 0.7);
    };
    knock.current = (power) => {
      if (!still && power > 0.6)
        now.forEach((b, i) => {
          if (b.span !== 1 || Math.random() > 0.55) return;
          cleared(i, 0, Math.random() * 0.4);
        });
      spans[1].v += 95 * power;
      spans[1].lv += 70 * power;
      spans[0].lv -= 40 * power;
      run.wake();
    };
    // Brush past one and it swings, and chimes if you've asked for sound.
    let px = 0;
    const brush = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const [x, y] = [e.clientX - box.left - mid, e.clientY - box.top];
      const speed = Math.max(-26, Math.min(26, e.clientX - px));
      px = e.clientX;
      if (y > 260 || e.pointerType !== "mouse") return;
      now.forEach((b, i) => {
        if (Math.abs(b.x - x) > 12 || Math.abs(b.y + 18 - y) > 18 || b.near > 0.75) return;
        knockOne(i, speed || 6);
      });
    };
    const nudge = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      const [x, y] = [e.clientX - box.left - mid, e.clientY - box.top];
      if (y > 260 || e.pointerType !== "mouse") return;
      hung.forEach((h, i) => {
        const m = h.body;
        const [lx, ly] = [h.x - Math.sin(m.a) * h.mid, h.y + Math.cos(m.a) * h.mid];
        if (h.held) {
          // It follows your hand, on the end of its string.
          const to = Math.max(-1.2, Math.min(1.2, -Math.atan2(x - h.x, Math.max(8, y - h.y))));
          m.va = ((to - m.a) * 18) / SLOW;
          return;
        }
        if (Math.abs(lx - x) > (h.kind === "broom" ? 46 : 27) || Math.abs(ly - y) > 32) return;
        const by = Math.max(-11, Math.min(11, e.movementX || 2));
        // Catch one side of it and it goes round. Catch the middle and it swings.
        m.push(-by * 0.1, by * (0.1 + Math.abs(lx - x) * 0.007));
        if (h.kind !== "bell" || Math.abs(by) > 1) doings[i].near = 1;
      });
    };
    const grab = (e: Event) => {
      const { i, on } = (e as CustomEvent<{ i: number; on: boolean }>).detail;
      hung[i].held = on;
      run.wake();
    };
    const acted = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      const [h, on] = [hung[i], doings[i]];
      if (h.kind === "broom" && on.t >= 0) return;
      const was = on.t;
      on.t = 0;
      if (h.kind === "biscuit") {
        if (on.n >= 3) return void (on.t = was);
        on.n++;
        hush(2600, 0.1, 0.09);
        hush(1700, 0.08, 0.08, 0.07);
        h.body.push(1.6, 1.8);
        if (!still) for (let n = 0; n < (on.n === 3 ? 26 : 13); n++) crumbs.push({ x: h.x + 14 - (on.n - 1) * 8 + (Math.random() - 0.5) * 16, y: h.y + 46 + (Math.random() - 0.5) * 22, vx: (Math.random() - 0.4) * 90, vy: -40 - Math.random() * 70, s: 0.7 + Math.random() * 2, r: Math.random() * 7, age: 0 });
      } else if (h.kind === "bell") {
        // A proper pull on it.
        h.body.vb += h.body.b > 0 ? -15 : 15;
        h.body.va += h.body.b > 0 ? 2.4 : -2.4;
        cleared(h.after, 0.2);
      } else if (h.kind === "remembrall") {
        ping(620, 0.02, 1.2);
        h.body.push(0.9, 3.4);
      } else if (h.kind === "broom") {
        hush(700, 0.09, 0.5);
        h.body.push(-5, -2);
        cleared(Math.min(now.length - 1, HANG[h.i][0]), 0.5);
      } else {
        ping(1700, 0.02, 0.4);
        h.body.push(h.kind === "sock" ? 0.8 : 1.6, 1.4);
      }
      run.wake();
    };
    el.addEventListener("orn:grab", grab);
    el.addEventListener("orn:act", acted);
    addEventListener("pointermove", nudge, { passive: true });
    addEventListener("pointermove", brush, { passive: true });
    const resized = () => {
      size();
      run.wake();
    };
    addEventListener("resize", resized);
    // Without motion it's only drawn when something's changed.
    const poll = still ? window.setInterval(() => JSON.stringify(was) !== JSON.stringify(wants.current) && run.wake(), 200) : 0;
    return () => {
      gone = true;
      el.removeEventListener("orn:grab", grab);
      el.removeEventListener("orn:act", acted);
      doings.forEach((d) => Object.assign(d, { t: -1, near: 0, n: 0 }));
      run.stop();
      clearInterval(poll);
      removeEventListener("pointermove", brush);
      removeEventListener("pointermove", nudge);
      removeEventListener("resize", resized);
    };
  }, []);
  return (
    <>
      <canvas ref={ref} aria-hidden className="eve-string" />
      <button
        ref={fix}
        type="button"
        aria-label="Mend the bulb that’s gone"
        className="eve-mend"
        disabled={mended}
        onClick={() => {
          knock.current(0.25);
          [0, 90, 170, 300].forEach((ms, i) => window.setTimeout(() => ping(1900 + i * 420, 0.02, 0.5), ms));
          find("reparo");
        }}
      />
      {TRIMS.map((_, i) => (
        <Pinned key={i} i={i} />
      ))}
    </>
  );
}

/** Each of them can be taken hold of, and each of them has got something to say for itself. */
function Pinned({ i }: { i: number }) {
  const h = TRIMS[i];
  const [told, setTold] = useState("");
  const timer = useRef(0);
  const from = useRef<{ x: number; y: number; far: number } | null>(null);
  const tell = (name: string, detail: unknown) => document.querySelector(".eve-string")?.dispatchEvent(new CustomEvent(name, { detail }));
  const press = () => {
    if (from.current && from.current.far > 9) return;
    tell("orn:act", i);
    if (h.egg) find(h.egg);
    const at = h.kind === "biscuit" ? Math.max(0, doings[i].n - 1) : doings[i].says++;
    setTold(h.says[at % h.says.length]);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setTold(""), 3600);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <>
      <button
        type="button"
        className="eve-pinned"
        aria-label={h.label}
        data-side={h.span ? undefined : ""}
        style={{ transform: `translate(${h.x - 27}px, ${h.y + h.mid - 32}px)` }}
        onPointerDown={(e) => {
          if (e.button) return;
          from.current = { x: e.clientX, y: e.clientY, far: 0 };
          if (e.pointerType !== "mouse") return;
          e.currentTarget.setPointerCapture(e.pointerId);
          tell("orn:grab", { i, on: true });
        }}
        onPointerMove={(e) => from.current && (from.current.far = Math.max(from.current.far, Math.hypot(e.clientX - from.current.x, e.clientY - from.current.y)))}
        onPointerUp={() => tell("orn:grab", { i, on: false })}
        onPointerCancel={() => tell("orn:grab", { i, on: false })}
        onClick={press}
        onKeyDown={() => (from.current = null)}
      />
      <p className="eve-pinned-says" data-told={told ? "" : undefined} data-beside={h.kind === "remembrall" || undefined} role="status" style={{ transform: h.kind === "remembrall" ? `translate(${h.x + 36}px, ${h.y + h.mid - 18}px)` : `translate(${h.x}px, ${h.y + h.tall + 8}px)` }}>
        <span>{told}</span>
      </p>
    </>
  );
}

/** Snow along the top of a bit of wire. More where it's flat, less where it's steep, and none at all if you've just been at it. */
export function laid(c: CanvasRenderingContext2D, bit: { x: number; y: number }[], much: number, seed: number) {
  if (much < 0.05) return;
  const top: [number, number][] = [];
  const deep: [number, number][] = [];
  const under: [number, number][] = [];
  const n = 26;
  for (let i = 0; i <= n; i++) {
    const f = (i / n) * 12;
    const j = Math.min(11, Math.floor(f));
    const [a, b] = [bit[j], bit[j + 1]];
    const [x, y] = [a.x + (b.x - a.x) * (f - j), a.y + (b.y - a.y) * (f - j)];
    const slope = (b.y - a.y) / Math.max(0.5, b.x - a.x);
    const u = i / n;
    const ends = sat(u * 7) ** 0.7 * sat((1 - u) * 7) ** 0.7;
    const lump = sat(fbm(x / 9 + 40, seed * 1.7) * 2.5 - 0.62);
    const h = ((0.9 + lump * 4.4) / (1 + (slope * 1.5) ** 2)) * ends * much;
    top.push([x - slope * 0.4, y - 0.9 - h]);
    deep.push([x, y - 0.5 - h * 0.4]);
    under.push([x, y - 0.35 + ends * much * (0.4 + fbm(x / 5, seed + 7) * 1.5)]);
  }
  const fill = (over: [number, number][], below: [number, number][], colour: string) => {
    c.fillStyle = colour;
    c.beginPath();
    over.forEach((p) => c.lineTo(...p));
    for (let i = below.length - 1; i >= 0; i--) c.lineTo(...below[i]);
    c.closePath();
    c.fill();
  };
  fill(top, under, "#a3a7c0");
  fill(top, deep, "#f2f0f2");
  c.strokeStyle = "rgb(255 190 120 / 0.42)";
  c.lineWidth = 0.55;
  c.beginPath();
  under.forEach((p) => c.lineTo(p[0], p[1] - 0.3));
  c.stroke();
}

function nail(c: CanvasRenderingContext2D, x: number, y: number) {
  c.fillStyle = "rgb(0 0 0 / 0.55)";
  c.beginPath();
  c.ellipse(x + 1.4, y + 2.4, 5, 4.6, 0, 0, 7);
  c.fill();
  // Wound round it twice, to be safe.
  c.strokeStyle = "#0f160f";
  c.lineWidth = 3;
  c.beginPath();
  c.arc(x, y + 0.4, 4.4, 0, 7);
  c.stroke();
  c.strokeStyle = "#5c6e52";
  c.lineWidth = 0.9;
  c.stroke();
  const g = c.createRadialGradient(x - 1.2, y - 2.2, 0, x, y - 0.6, 4.4);
  g.addColorStop(0, "#fff0c8");
  g.addColorStop(0.35, "#c79a56");
  g.addColorStop(0.8, "#6a4a22");
  g.addColorStop(1, "#2c1c0d");
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y - 0.6, 3.8, 0, 7);
  c.fill();
}
/** Brown Bakelite, two pins, older than you are. */
function plug(c: CanvasRenderingContext2D, x: number, y: number, lean: number) {
  c.save();
  c.translate(x, y);
  c.rotate(lean);
  const pin = c.createLinearGradient(-2, 0, 2, 0);
  pin.addColorStop(0, "#6a4a1c");
  pin.addColorStop(0.42, "#ffefc0");
  pin.addColorStop(1, "#5c3f16");
  for (const s of [-5, 5]) {
    c.save();
    c.translate(s, 0);
    c.fillStyle = pin;
    c.beginPath();
    c.roundRect(-1.6, 24, 3.2, 11.5, [0, 0, 1.6, 1.6]);
    c.fill();
    c.fillStyle = "rgb(0 0 0 / 0.55)";
    c.fillRect(-0.35, 28.4, 0.7, 5);
    c.restore();
  }
  const body = c.createLinearGradient(-11, 0, 11, 0);
  body.addColorStop(0, "#130b07");
  body.addColorStop(0.2, "#5a3a26");
  body.addColorStop(0.34, "#94684a");
  body.addColorStop(0.5, "#4d3122");
  body.addColorStop(1, "#0f0805");
  c.fillStyle = body;
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.roundRect(-2.9 - i * 0.25, -6 + i * 2.6, 5.8 + i * 0.5, 2.1, 1);
    c.fill();
  }
  c.fill(new Path2D("M-4.2 4.4 C-10.4 7 -11 12 -11 18.4 L-11 22.4 Q-11 25.4 -8 25.4 L8 25.4 Q11 25.4 11 22.4 L11 18.4 C11 12 10.4 7 4.2 4.4 Z"));
  c.strokeStyle = "rgb(0 0 0 / 0.5)";
  c.lineWidth = 0.8;
  c.beginPath();
  c.moveTo(-10.8, 19.4);
  c.lineTo(10.8, 19.4);
  c.stroke();
  c.strokeStyle = "rgb(255 214 170 / 0.22)";
  c.beginPath();
  c.moveTo(-10.6, 20.3);
  c.lineTo(10.6, 20.3);
  c.stroke();
  const screw = c.createRadialGradient(-0.6, 12.4, 0, 0, 13, 2.2);
  screw.addColorStop(0, "#ffe9b4");
  screw.addColorStop(1, "#6d4a1e");
  c.fillStyle = screw;
  c.beginPath();
  c.arc(0, 13, 1.9, 0, 7);
  c.fill();
  c.strokeStyle = "rgb(40 20 6 / 0.9)";
  c.lineWidth = 0.6;
  c.beginPath();
  c.moveTo(-1.2, 12.2);
  c.lineTo(1.2, 13.8);
  c.stroke();
  c.restore();
}
