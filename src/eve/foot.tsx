import { ME, UNOFFICIAL } from "../words";
import { useEffect, useRef, useState } from "react";
import { fbm, hash, sat } from "./eve";
import { ease, glow, mix, sheet, TAU, type C } from "./light";
import { calm, hush, loop, ping } from "./store";
import { FAT, LONG, wand } from "./wand";

/* Who did this. It gets written in the air, with a wand, the way somebody else once did his. And his came out as something
   much worse when you moved the letters about. This one only comes out as a bad variable. */

/** One line at a time, the way you'd write them. A hundred tall, and `w` is how much room it wants. */
const SHAPE: Record<string, { w: number; d: string[] }> = {
  D: { w: 84, d: ["M17 3 C15 34 16 66 17 97", "M3 7 C40 -5 80 12 80 49 C80 85 45 103 4 96"] },
  H: { w: 80, d: ["M14 2 C12 34 13 66 14 99", "M5 55 C28 48 52 50 78 43", "M67 1 C65 34 66 67 68 98"] },
  R: { w: 76, d: ["M16 3 C14 34 15 66 16 98", "M3 8 C32 -5 63 4 62 27 C61 47 38 53 17 52", "M33 51 C46 63 58 86 84 99"] },
  U: { w: 80, d: ["M4 5 C12 2 15 6 15 14 C14 48 8 98 40 98 C68 98 67 60 66 2", "M66 2 C66 38 65 72 70 97"] },
  V: { w: 76, d: ["M2 4 C15 32 28 66 39 98 C49 66 60 32 76 1"] },
  S: { w: 58, d: ["M53 15 C46 -1 11 -3 10 24 C9 49 54 45 53 73 C52 101 12 103 3 80"] },
  A: { w: 82, d: ["M42 1 C31 34 18 68 3 98", "M42 1 C52 32 65 70 80 98", "M17 64 C33 58 50 62 67 58"] },
  M: { w: 100, d: ["M20 2 C19 34 15 68 8 98", "M20 2 C31 32 42 58 52 82 C62 58 72 30 84 2", "M84 2 C84 34 87 68 93 97"] },
};
const NAME = "DHRUVSHARMA";
/** Where each of them goes when it's moved. HARD VAR HUMS: nobody chose that, it's just what's in there. */
const GOES = [3, 0, 2, 8, 4, 10, 7, 1, 6, 9, 5];
const FIRST = [[0, 5], [5, 11]];
const SECOND = [[0, 4], [4, 7], [7, 11]];
const [GAP, SPACE, LEAD] = [7, 44, 142];
/** How a pen that's cut flat sits in your hand. */
const NIB = [Math.cos(-0.62) * 5.6, Math.sin(-0.62) * 5.6];

type Pt = { x: number; y: number };
type Glyph = { ch: string; strokes: { p: Pt[]; from: number; len: number }[]; len: number; core: HTMLCanvasElement; glow: HTMLCanvasElement; hot: HTMLCanvasElement };
const flat = (d: string) => {
  const el = document.createElementNS("http://www.w3.org/2000/svg", "path");
  el.setAttribute("d", d);
  const len = el.getTotalLength();
  const n = Math.ceil(len / 1.6);
  return { len, p: Array.from({ length: n + 1 }, (_, i) => { const q = el.getPointAtLength((len * i) / n); return { x: q.x, y: q.y }; }) };
};
/** As much of a line as has been written. Thick one way, thin the other. */
const ink = (p: Pt[], upto = 1) => {
  const o = new Path2D();
  const last = Math.floor((p.length - 1) * upto);
  for (let i = 0; i < last; i++) {
    const [a, b] = [p[i], p[i + 1]];
    // They've all got to go round the same way or the overlaps come out as holes.
    const turn = (b.x - a.x) * NIB[1] - (b.y - a.y) * NIB[0] > 0 ? 1 : -1;
    const [x, y] = [NIB[0] * turn, NIB[1] * turn];
    o.moveTo(a.x + x, a.y + y);
    o.lineTo(b.x + x, b.y + y);
    o.lineTo(b.x - x, b.y - y);
    o.lineTo(a.x - x, a.y - y);
    o.closePath();
  }
  return o;
};
const spine = (p: Pt[], upto = 1) => {
  const o = new Path2D();
  p.slice(0, Math.floor((p.length - 1) * upto) + 1).forEach((q, i) => o[i ? "lineTo" : "moveTo"](q.x, q.y));
  return o;
};
const PAD = 46;
const cast = (ch: string, k: number): Glyph => {
  const { w, d } = SHAPE[ch];
  let from = 0;
  const strokes = d.map((s) => {
    const q = { ...flat(s), from };
    from += q.len + 26;
    return q;
  });
  const make = (paint: (g: C) => void) => {
    const el = sheet((w + PAD * 2) * k, (100 + PAD * 2) * k);
    const g = el.getContext("2d")!;
    g.setTransform(k, 0, 0, k, PAD * k, PAD * k);
    g.lineCap = g.lineJoin = "round";
    paint(g);
    return el;
  };
  const all = (g: C, thin = 2.6) => {
    g.lineWidth = thin;
    for (const s of strokes) {
      g.fill(ink(s.p));
      g.stroke(spine(s.p));
    }
  };
  const mask = make((g) => {
    g.fillStyle = g.strokeStyle = "#fff";
    all(g);
  });
  const core = make((g) => {
    const q = g.createLinearGradient(0, 0, 0, 100);
    for (const [at, c] of [[0, "#fff6dc"], [0.34, "#ffdf9c"], [0.62, "#f6b456"], [1, "#d9822f"]] as const) q.addColorStop(at, c);
    g.fillStyle = g.strokeStyle = q;
    all(g);
    // The top left of every line's a bit brighter than the rest of it.
    g.globalCompositeOperation = "source-atop";
    g.strokeStyle = "rgb(255 252 240 / 0.85)";
    g.lineWidth = 1.3;
    for (const s of strokes) {
      g.save();
      g.translate(-1.5, -1.3);
      g.stroke(spine(s.p));
      g.restore();
    }
  });
  const halo = make((g) => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "lighter";
    g.shadowOffsetX = 4000;
    for (const [blur, c] of [[5, "rgb(255 190 96 / 0.75)"], [16, "rgb(255 134 40 / 0.6)"], [44, "rgb(255 98 24 / 0.5)"]] as const) {
      g.shadowBlur = blur * k;
      g.shadowColor = c;
      g.drawImage(mask, -4000, 0);
    }
  });
  return { ch, strokes, len: from - 26, core, glow: halo, hot: mask };
};

/** Where they all sit, for however wide it is. On a phone it's a line for each word. */
const lay = (order: string[], words: number[][], wide: number) => {
  const size = (a: number, b: number) => order.slice(a, b).reduce((s, ch) => s + SHAPE[ch].w + GAP, -GAP);
  const small = wide < 520;
  // Two lines at the most. The short words share.
  const rows = small ? (words.length === 3 ? [[words[0]], [words[1], words[2]]] : words.map((w) => [w])) : [words];
  const long = (r: number[][]) => r.reduce((s, [a, b]) => s + size(a, b), 0) + SPACE * (r.length - 1);
  const at: Pt[] = [];
  rows.forEach((r, j) => {
    let x = -long(r) / 2;
    for (const [a, b] of r) {
      for (let i = a; i < b; i++) {
        at[i] = { x, y: j * LEAD };
        x += SHAPE[order[i]].w + GAP;
      }
      x += SPACE - GAP;
    }
  });
  return { at, wide: Math.max(...rows.map(long)), rows: rows.length };
};

type Spark = { x: number; y: number; vx: number; vy: number; t: number; long: number; s: number };
export function Colophon() {
  const link = useRef<HTMLAnchorElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const api = useRef({ swap: (_: boolean) => {} });
  const [moved, setMoved] = useState(false);

  useEffect(() => {
    const [a, el] = [link.current!, canvas.current!];
    const c = el.getContext("2d")!;
    const still = calm();
    const letters = [...NAME];
    const second = letters.reduce<string[]>((o, ch, i) => ((o[GOES[i]] = ch), o), []);
    let glyphs: Glyph[] = [];
    let art: HTMLCanvasElement | null = null;
    let [w, h, k, s] = [0, 0, 1, 1];
    let one = lay(letters, FIRST, 700);
    let two = lay(second, SECOND, 700);
    const bodies = letters.map(() => ({ x: 0, y: 0, z: 0, r: 0, from: { x: 0, y: 0 }, to: { x: 0, y: 0 }, t: 9, wait: 0, lift: 0, long: 1, warm: 0 }));
    /** How far it's got with writing it. Under nought, it's picking the wand up. */
    let pen = still ? 1e9 : -0.9;
    let seen = still;
    let turned = false;
    let want = false;
    let late = 0;
    let clock = 0;
    const sparks: Spark[] = [];
    // The wand: where its tip is, which way it's pointing, and how lit it is.
    const tip = { x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, on: 0 };
    let flick = 9;
    const rest = () => {
      const long = Math.min(LONG * 1.25, one.wide * s * 0.62);
      return { x: -long / 2, y: ((one.rows - 1) * LEAD + 100) * s + 44, a: -0.022 };
    };
    const fit = () => {
      const wide = a.offsetWidth;
      if (!wide) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      one = lay(letters, FIRST, wide);
      two = lay(second, SECOND, wide);
      const was = s * k;
      s = Math.min(0.74, wide / Math.max(one.wide, two.wide));
      k = dpr;
      a.style.height = `${((one.rows - 1) * LEAD + 100) * s + 72}px`;
      [w, h] = [el.offsetWidth, el.offsetHeight];
      [el.width, el.height] = [w * k, h * k];
      if (!glyphs.length || was !== s * k) {
        const got = new Map<string, Glyph>();
        glyphs = letters.map((ch) => got.get(ch) ?? (got.set(ch, cast(ch, s * k)), got.get(ch)!));
      }
      bodies.forEach((b, i) => {
        const p = turned ? two.at[GOES[i]] : one.at[i];
        Object.assign(b, { x: p.x, y: p.y, from: { ...p }, to: { ...p }, t: 9, z: 0, r: 0 });
      });
      if (pen < -0.8 || pen > 1e6) Object.assign(tip, rest());
    };
    const swap = (on: boolean) => {
      // Asked while it's still being written: it'll get to it.
      want = on;
      if (on === turned || !done()) return;
      turned = on;
      setMoved(on);
      flick = 0;
      bodies.forEach((b, i) => {
        const p = on ? two.at[GOES[i]] : one.at[i];
        const far = Math.hypot(p.x - b.x, p.y - b.y);
        Object.assign(b, { from: { x: b.x, y: b.y }, to: { ...p }, t: 0, wait: 0.12 + hash(i, on ? 4 : 9) * 0.22, long: 0.78 + far / 1500, lift: Math.min(58, 26 + far * 0.14) * (hash(i, 6) > 0.5 ? 1 : -0.72) });
        if (still) Object.assign(b, { ...p, t: 9 });
      });
      hush(1300, 0.04, 0.6);
      [523, 659, 784, 1047].forEach((f, i) => window.setTimeout(() => ping(f * (on ? 1 : 0.75), 0.018, 0.9), 120 + i * 90));
      run.wake();
    };
    const total = () => glyphs.reduce((n, g) => n + g.len + 46, 0);
    const done = () => pen >= total();
    const spark = (x: number, y: number, power = 1) => {
      const d = Math.random() * TAU;
      const v = 16 + Math.random() ** 2 * 80 * power;
      sparks.push({ x, y, vx: Math.cos(d) * v, vy: Math.sin(d) * v - 12, t: 0, long: 0.5 + Math.random() * 1, s: 0.5 + Math.random() ** 2 * 1.3 });
    };

    const frame = (_: number, dt: number) => {
      clock += dt;
      if (!glyphs.length) return true;
      const written = done();
      let goal = rest();
      let near = 6;
      if (seen && !written) {
        // Quick along the straight, slower into a new letter, and it lifts off in between.
        pen += pen < 0 ? dt : dt * 960;
        if (pen >= 0 && !done()) {
          let left = pen;
          for (let i = 0; i < glyphs.length; i++) {
            const g = glyphs[i];
            if (left > g.len + 46) {
              left -= g.len + 46;
              continue;
            }
            const st = g.strokes.find((q) => left < q.from + q.len) ?? g.strokes[g.strokes.length - 1];
            const p = st.p[Math.max(0, Math.min(st.p.length - 1, Math.floor(((left - st.from) / st.len) * (st.p.length - 1))))];
            goal = { x: (bodies[i].x + p.x) * s, y: (bodies[i].y + p.y) * s, a: 0.86 + Math.sin(clock * 3) * 0.05 + (p.x - 40) * 0.0012 };
            if (left > st.from && left < st.from + st.len) for (let n = 0; n < 2; n++) if (Math.random() < 0.55) spark(goal.x, goal.y, 0.7);
            break;
          }
          near = 0;
          if (Math.floor(pen / 300) !== Math.floor((pen - dt * 960) / 300)) ping(1100 + Math.random() * 900, 0.007, 0.5);
        } else if (pen < 0) goal = { x: bodies[0].x * s + 14 * s, y: 3 * s, a: 0.86 };
        if (done()) {
          hush(900, 0.03, 0.8);
          if (want) window.setTimeout(() => want && swap(true), 700);
          // On a phone there's no pointing at it, so it does it the once by itself.
          if (matchMedia("(hover: none)").matches) window.setTimeout(() => (swap(true), window.setTimeout(() => swap(false), 3600)), 1500);
        }
      }
      if (flick < 1.1) {
        // Up, round, and a flick at the end of it. It's all in the wrist.
        flick += dt;
        const u = sat(flick / 0.62);
        const q = Math.sin(u * Math.PI);
        goal = { x: goal.x + Math.sin(u * TAU) * 26 - 8 * q, y: goal.y - 64 * q, a: goal.a + 0.42 * q + (u > 0.6 ? Math.sin((u - 0.6) * 7.8) * -0.3 : 0) };
        near = 1;
      }
      if (near === 0 && pen > 60) {
        [tip.vx, tip.vy] = [(goal.x - tip.x) / dt, (goal.y - tip.y) / dt];
        const f = 1 - Math.exp(-dt * 46);
        [tip.x, tip.y] = [mix(tip.x, goal.x, f), mix(tip.y, goal.y, f)];
        tip.a = mix(tip.a, goal.a, 1 - Math.exp(-dt * 9));
        [tip.vx, tip.vy, tip.va] = [0, 0, 0];
      } else {
        const f = near === 1 ? 15 : 6.4;
        tip.vx += (f * f * (goal.x - tip.x) - 1.7 * f * tip.vx) * dt;
        tip.vy += (f * f * (goal.y - tip.y) - 1.7 * f * tip.vy) * dt;
        tip.va += (f * f * (goal.a - tip.a) - 1.6 * f * tip.va) * dt;
        tip.x += tip.vx * dt;
        tip.y += tip.vy * dt;
        tip.a += tip.va * dt;
      }
      tip.on += ((seen && !written ? 1 : flick < 0.9 ? 1 : turned ? 0.55 : 0.12) - tip.on) * Math.min(1, dt * 5);

      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, el.width, el.height);
      const [ox, oy] = [w / 2, (h - a.offsetHeight) / 2 + 12];
      const place = (x: number, y: number, z = 0, r = 0) => {
        c.setTransform(k, 0, 0, k, (ox + x) * k, (oy + y) * k);
        if (z) c.scale(1 + z, 1 + z);
        if (r) c.rotate(r);
      };
      let left = pen;
      const order = bodies.map((_b, i) => i).sort((p, q) => bodies[p].z - bodies[q].z);
      const got = glyphs.map((g) => {
        const n = left;
        left -= g.len + 46;
        return n;
      });
      for (const i of order) {
        const [g, b] = [glyphs[i], bodies[i]];
        if (got[i] <= 0) continue;
        if (b.t < 8) {
          b.t += dt;
          const u = sat((b.t - b.wait) / b.long);
          const e = ease(ease(u));
          b.x = mix(b.from.x, b.to.x, e);
          b.y = mix(b.from.y, b.to.y, e) - Math.sin(Math.PI * e) * b.lift;
          b.z = Math.sin(Math.PI * e) * (b.lift > 0 ? 0.3 : -0.2);
          b.r = Math.sin(TAU * e) * (hash(i, 2) - 0.5) * 0.7;
          b.warm = Math.max(b.warm, Math.sin(Math.PI * e));
          if (u > 0 && u < 1 && Math.random() < 0.3) spark((b.x + SHAPE[g.ch].w / 2) * s, (b.y + 30 + Math.random() * 60) * s, 0.4);
          if (u >= 1) b.t = 9;
        }
        const wide = SHAPE[g.ch].w;
        const [cx, cy] = [(b.x + wide / 2) * s, (b.y + 50) * s];
        const wave = turned || b.t < 8 ? Math.sin(clock * 1.7 + i * 0.9) * 1.6 : 0;
        const whole = got[i] >= g.len;
        place(cx, cy + wave, b.z, b.r);
        const [x, y, W, H] = [(-wide / 2 - PAD) * s, (-50 - PAD) * s, (wide + PAD * 2) * s, (100 + PAD * 2) * s];
        if (whole) {
          const age = (got[i] - g.len) / 960;
          b.warm = Math.max(b.warm * Math.exp(-dt * 2.6), pen > 1e6 ? 0 : Math.exp(-age * 2.4));
          // It's fire, near enough, so it's never quite the same twice.
          const live = 0.42 + fbm(clock * 0.7 + i * 3.1, i) * 0.34 + (turned ? 0.16 : 0);
          c.globalCompositeOperation = "lighter";
          c.globalAlpha = Math.min(1, live + b.warm * 0.6);
          c.drawImage(g.glow, x, y, W, H);
          c.globalCompositeOperation = "source-over";
          c.globalAlpha = 1;
          c.drawImage(g.core, x, y, W, H);
          if (b.warm > 0.02) {
            c.globalAlpha = Math.min(1, b.warm) * 0.8;
            c.drawImage(g.hot, x, y, W, H);
          }
          c.globalAlpha = 1;
        } else {
          c.scale(s, s);
          c.translate(-wide / 2, -50);
          c.lineCap = c.lineJoin = "round";
          c.shadowColor = "rgb(255 140 44)";
          c.shadowBlur = 20 * s * k;
          c.fillStyle = c.strokeStyle = "#fff3d2";
          c.lineWidth = 2.6;
          for (const q of g.strokes) {
            const u = sat((got[i] - q.from) / q.len);
            if (!u) continue;
            c.fill(ink(q.p, u));
            c.stroke(spine(q.p, u));
          }
          c.shadowBlur = 0;
          c.shadowColor = "transparent";
        }
      }
      c.globalCompositeOperation = "lighter";
      for (let i = sparks.length; i--; ) {
        const q = sparks[i];
        q.t += dt;
        if (q.t > q.long) {
          sparks.splice(i, 1);
          continue;
        }
        const drag = Math.exp(-dt * 2.4);
        q.vx = q.vx * drag + Math.sin(q.t * 9 + q.long * 40) * 9 * dt * 10;
        q.vy = q.vy * drag + 46 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        const u = 1 - q.t / q.long;
        place(q.x, q.y);
        c.fillStyle = `rgb(${u > 0.6 ? "255 236 190" : "255 150 62"} / ${u})`;
        c.beginPath();
        c.arc(0, 0, q.s * (0.4 + u * 0.6), 0, TAU);
        c.fill();
      }
      place(0, 0);
      const lit = tip.on * (0.86 + 0.14 * Math.sin(clock * 31) * Math.sin(clock * 17));
      glow(c, tip.x, tip.y, 74, "255 150 60", 0.55 * lit);
      c.globalCompositeOperation = "source-over";
      if (art) {
        const long = Math.min(LONG * 1.25, one.wide * s * 0.62);
        const big = long / LONG;
        // It's over whatever's behind it while it's up, and on the table when it isn't.
        const up = sat((rest().y - tip.y) / 60);
        c.save();
        c.shadowColor = `rgb(0 0 0 / ${0.7 - up * 0.4})`;
        c.shadowBlur = (5 + up * 16) * k;
        c.shadowOffsetX = (2 + up * 12) * k;
        c.shadowOffsetY = (5 + up * 20) * k;
        c.translate(tip.x, tip.y);
        c.rotate(tip.a);
        c.scale(big, big);
        c.drawImage(art, 0, -FAT / 2, LONG, FAT);
        c.restore();
      }
      c.globalCompositeOperation = "lighter";
      glow(c, tip.x, tip.y, 13, "255 240 205", 0.95 * lit, 0.35);
      c.globalCompositeOperation = "source-over";
      return !still || sparks.length > 0;
    };
    const run = loop(a, frame);
    api.current = { swap };
    const start = () => {
      art ??= wand();
      // The letters are a job of their own, so it isn't all in the one frame.
      late = window.setTimeout(() => {
        fit();
        run.wake();
        // With nothing moving there's still the once to draw it.
        if (still) frame(0, 0.016);
      });
    };
    // Not till the whole of it's there to look at.
    const io = new IntersectionObserver(([e]) => e.isIntersecting && ((seen = true), io.disconnect()), { threshold: 0.9 });
    const early = new IntersectionObserver(([e]) => e.isIntersecting && (early.disconnect(), start(), io.observe(a)), { rootMargin: "700px 0px" });
    early.observe(a);
    const size = new ResizeObserver(() => glyphs.length && a.offsetWidth && Math.abs(el.offsetWidth - w) > 1 && start());
    size.observe(el);
    return () => {
      run.stop();
      window.clearTimeout(late);
      io.disconnect();
      early.disconnect();
      size.disconnect();
    };
  }, []);

  return (
    <footer className="eve-colophon">
      <p>Designed and built by</p>
      <a
        ref={link}
        href={ME.x}
        target="_blank"
        rel="me noreferrer"
        aria-label="Dhruv Sharma, on X"
        onPointerEnter={(e) => e.pointerType === "mouse" && api.current.swap(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && api.current.swap(false)}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && api.current.swap(true)}
        onBlur={() => api.current.swap(false)}
      >
        <canvas ref={canvas} aria-hidden />
      </a>
      <p className="is-says" data-moved={moved || undefined}>
        <span>@dhruxvsharma</span>
        <span aria-hidden>it’s an anagram. nobody said it was a good one.</span>
      </p>
      <p className="is-more">
        <a href={ME.home} target="_blank" rel="me noopener">
          More of my work
        </a>
      </p>
      <p className="is-small">{UNOFFICIAL}</p>
    </footer>
  );
}
