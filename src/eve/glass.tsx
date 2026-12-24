import { useEffect, useRef, useState } from "react";
import { line, rnd, sat } from "./eve";
import { calm, curtain, EGGS, type Egg, HOUSES, KITCHEN_GEM, ping, set, useEggs } from "./store";

export const colours = (house: keyof typeof HOUSES | null) => (house ? HOUSES[house].gem : KITCHEN_GEM);
/** Ten points is four stones. A hundred and fifty is a landslide. */
export const stones = (found: readonly Egg[]) => found.reduce((n, e) => n + (EGGS[e].points > 100 ? 24 : 4), 0);

const TOTAL = stones(Object.keys(EGGS) as Egg[]);
const W = 92;
const H = 176;
const R = 2.75;
const [TOP, NECK, FLOOR] = [25, 87, 149];
/** Half as wide as the glass is, that far down: a shoulder, a long fall, and a waist you could just get a stone through. */
const wide = (y: number) => {
  const t = sat(Math.abs(y - NECK) / (NECK - TOP));
  const fall = Math.sin(Math.min(1, t / 0.7) * Math.PI * 0.5) ** 1.75;
  const dome = Math.sqrt(Math.max(0, 1 - (Math.max(0, t - 0.7) / 0.345) ** 2.3));
  return 3.7 + 24 * fall * (0.18 + 0.82 * dome);
};
const outline = (inset = 0) => {
  const p = new Path2D();
  for (let y = TOP; y <= FLOOR; y += 0.75) p.lineTo(-Math.max(2.6, wide(y) - inset), y);
  for (let y = FLOOR; y >= TOP; y -= 0.75) p.lineTo(Math.max(2.6, wide(y) - inset), y);
  p.closePath();
  return p;
};

const KINDS = 3;
const TURNS = 9;
const mix = (a: string, b: string, t: number) => {
  const [p, q] = [a, b].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(" ")})`;
};
/** One cut stone, looked at from above: a table, a ring of facets round it, and each of them minding its own business about the light. */
export function stone([hot, mid, deep]: readonly string[], kind: number, turn: number, size = 60) {
  const el = document.createElement("canvas");
  el.width = el.height = size;
  const g = el.getContext("2d")!;
  g.scale(size / 60, size / 60);
  g.translate(30, 30);
  const sides = [8, 6, 7][kind];
  const a0 = (turn / TURNS) * ((Math.PI * 2) / sides);
  const squash = [1, 0.92, 0.96][kind];
  const at = (i: number, r: number) => [Math.cos((i / sides) * Math.PI * 2 + a0) * r, Math.sin((i / sides) * Math.PI * 2 + a0) * r * squash] as const;
  const poly = (points: (readonly [number, number])[], colour: string) => {
    g.fillStyle = g.strokeStyle = colour;
    g.lineWidth = 0.6;
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.closePath();
    g.fill();
    g.stroke();
  };
  const tone = (x: number, y: number, spice: number) => {
    // Lit from the top left. What goes in there comes out glowing at the bottom right.
    const d = (x * -0.62 + y * -0.78) / 22;
    const v = 0.44 + d * 0.5 + Math.max(0, -d - 0.45) * 1.15 + spice;
    return v < 0.5 ? mix(deep, mid, sat(v * 2)) : mix(mid, hot, sat((v - 0.5) * 2));
  };
  const spice = (i: number) => ((Math.sin(i * 12.9 + kind * 7.7 + turn * 3.1) * 43758.5) % 1) * 0.26;
  for (let i = 0; i < sides; i++) {
    const [p, q, m] = [at(i, 25), at(i + 1, 25), at(i + 0.5, 25.4)];
    const [s, t, n] = [at(i, 14.5), at(i + 1, 14.5), at(i + 0.5, 19)];
    poly([p, m, n], tone(p[0], p[1], spice(i)));
    poly([m, q, n], tone(q[0], q[1], spice(i + 20)));
    poly([p, n, s], tone(p[0] * 0.8, p[1] * 0.8, spice(i + 40) + 0.04));
    poly([q, n, t], tone(q[0] * 0.8, q[1] * 0.8, spice(i + 60) - 0.05));
    poly([s, n, t], tone(n[0], n[1], spice(i + 80) + 0.1));
  }
  const table = g.createLinearGradient(-11, -12, 11, 12);
  table.addColorStop(0, mix(hot, "#ffffff", 0.35));
  table.addColorStop(0.36, mix(mid, hot, 0.35));
  table.addColorStop(0.37, mix(deep, mid, 0.7));
  table.addColorStop(0.72, mid);
  table.addColorStop(1, mix(mid, hot, 0.75));
  poly(Array.from({ length: sides }, (_, i) => at(i, 14.5)), "#000");
  g.fillStyle = table;
  g.beginPath();
  for (let i = 0; i < sides; i++) g.lineTo(...at(i, 14.5));
  g.fill();
  g.strokeStyle = mix(hot, "#ffffff", 0.5);
  g.globalAlpha = 0.55;
  g.lineWidth = 0.9;
  g.beginPath();
  for (let i = 0; i <= sides; i++) {
    const [x, y] = at(i, 14.5);
    if (x + y < 4) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.stroke();
  g.globalAlpha = 1;
  g.fillStyle = "rgb(255 255 255 / 0.95)";
  g.beginPath();
  g.ellipse(-8, -9, 4.4, 1.9, -0.75, 0, 7);
  g.fill();
  return el;
}

type Gem = { x: number; y: number; ox: number; oy: number; a: number; kind: number; big: number; low: boolean; quiet: boolean; glint: number };

/** The house points, in the only form anyone's ever believed them. */
export function Hourglass({ from, to, sound = true }: { from: number; to: number; sound?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { house } = useEggs();
  const paint = colours(house);
  const tint = useRef(paint);
  tint.current = paint;
  const fill = useRef(to);
  const wake = useRef<(jolt?: number) => void>(() => {});
  useEffect(() => {
    fill.current = to;
    wake.current();
  }, [to, house]);
  useEffect(() => {
    const el = ref.current!;
    const k = Math.min(3, (devicePixelRatio || 1) * 1.6);
    el.width = W * k;
    el.height = H * k;
    const c = el.getContext("2d")!;
    const r = rnd(from * 7 + 3);
    const gems: Gem[] = [];
    const drop = (x: number, y: number, low: boolean) => gems.push({ x, y, ox: x, oy: y, a: r() * 7, kind: Math.floor(r() * KINDS), big: 0.9 + r() * 0.2, low, quiet: false, glint: 0 });
    let loudest = 0;
    let stir = 0;
    const settle = () => {
      stir = 0;
      for (const g of gems) {
        const [vx, vy] = [(g.x - g.ox) * 0.975, (g.y - g.oy) * 0.985];
        [g.ox, g.oy] = [g.x, g.y];
        g.x += vx;
        g.y += vy + 0.12;
        g.a += vx * 0.34;
        stir = Math.max(stir, Math.abs(vx) + Math.abs(vy));
      }
      gems.sort((p, q) => p.y - q.y);
      for (let pass = 0; pass < 4; pass++) {
        for (let i = 0; i < gems.length; i++) {
          const p = gems[i];
          for (let j = i + 1; j < gems.length; j++) {
            const q = gems[j];
            const reach = R * (p.big + q.big);
            const dy = q.y - p.y;
            if (dy > reach + 1.5) break;
            const dx = q.x - p.x;
            const d = dx * dx + dy * dy;
            if (d >= reach * reach || !d || p.low !== q.low) continue;
            const long = Math.sqrt(d);
            const push = (reach - long) / 2 / long;
            p.x -= dx * push;
            p.y -= dy * push;
            q.x += dx * push;
            q.y += dy * push;
          }
        }
        for (const g of gems) {
          const size = R * g.big;
          // One at a time, please.
          if (!g.low && g.y > NECK - 7) g.y = NECK - 7;
          const wall = wide(g.y) - size - 1.1;
          if (Math.abs(g.x) > wall && (!g.low || g.y > NECK + 6)) {
            const past = Math.abs(g.x) - Math.max(0, wall);
            g.x -= Math.sign(g.x) * past;
            // The glass slopes, so it's pushed up as well as in.
            if (!g.low && g.y > 52) g.y -= past * 0.5;
          }
          const speed = g.y - g.oy;
          const floor = FLOOR - size - 1.4;
          if (g.y > floor) {
            g.y = floor;
            g.ox = g.x - (g.x - g.ox) * 0.55;
          }
          if (g.low && !pass && !g.quiet && speed > 1.1 && g.y > NECK + 20) {
            g.quiet = true;
            g.glint = 1;
            loudest = Math.max(loudest, speed);
          }
        }
      }
    };
    // Already down there, and still to come.
    for (let i = 0; i < from; i++) drop((r() - 0.5) * 34, FLOOR - 5 - (i / 8) * 5, true);
    const spare = Math.max(16, Math.min(64, TOTAL - from));
    for (let i = 0; i < spare; i++) drop((r() - 0.5) * 28, NECK - 12 - (i / 7) * 4.6, false);
    for (let n = 0; n < 130; n++) settle();
    for (const g of gems) g.quiet = true;
    const let1 = () => {
      const next = gems.filter((g) => !g.low).sort((p, q) => q.y - p.y)[0];
      if (!next) return drop((r() - 0.5) * 1.4, NECK, true);
      Object.assign(next, { low: true, quiet: false, x: (r() - 0.5) * 1.2, y: NECK - 4, oy: NECK - 5 });
      next.ox = next.x;
      // Whoever was behind it moves up.
      for (const g of gems) if (!g.low) g.oy = g.y - 0.35;
    };
    const cuts = new Map<string, HTMLCanvasElement>();
    const gem = (g: Gem) => {
      const turn = ((Math.floor(g.a * 6) % TURNS) + TURNS) % TURNS;
      const key = `${tint.current[1]}${g.kind}${turn}`;
      if (!cuts.has(key)) cuts.set(key, stone(tint.current, g.kind, turn));
      const s = R * g.big * 1.24;
      c.fillStyle = "rgb(0 0 0 / 0.42)";
      c.beginPath();
      c.arc(g.x + 0.35, g.y + 0.6, s * 0.9, 0, 7);
      c.fill();
      c.drawImage(cuts.get(key)!, g.x - s, g.y - s, s * 2, s * 2);
    };
    const [glass, inner] = [outline(), outline(1.5)];
    /** Turned on a lathe: every step of it a band of light. */
    const turned = (steps: [y: number, half: number, tall: number][], tones: string[]) => {
      for (const [y, half, tall] of steps) {
        const g = c.createLinearGradient(-half, 0, half, 0);
        tones.forEach((t, i) => g.addColorStop([0, 0.16, 0.3, 0.42, 0.72, 0.93, 1][i], t));
        c.fillStyle = g;
        c.beginPath();
        c.roundRect(-half, y, half * 2, tall, Math.min(1.7, tall / 2));
        c.fill();
        c.fillStyle = "rgb(255 226 186 / 0.2)";
        c.fillRect(-half + 1.4, y + 0.25, half * 2 - 2.8, 0.45);
        c.fillStyle = "rgb(0 0 0 / 0.32)";
        c.fillRect(-half + 0.8, y + tall - 0.7, half * 2 - 1.6, 0.7);
      }
    };
    const WALNUT = ["#170b06", "#54301c", "#99623c", "#7d4a2b", "#472716", "#2a150c", "#120804"];
    const BRASS = ["#3d270c", "#a87c33", "#fff3cb", "#e2b659", "#8d6223", "#c79a4a", "#3a240a"];
    const post = (s: number) => {
      c.save();
      c.translate(s * 33.4, 0);
      const bead = (y: number, w: number, h: number) => {
        const g = c.createLinearGradient(-w, 0, w, 0);
        BRASS.forEach((t, i) => g.addColorStop([0, 0.16, 0.34, 0.46, 0.72, 0.9, 1][i], t));
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(0, y, w, h, 0, 0, 7);
        c.fill();
      };
      const g = c.createLinearGradient(-1.6, 0, 1.6, 0);
      BRASS.forEach((t, i) => g.addColorStop([0, 0.16, 0.34, 0.46, 0.72, 0.9, 1][i], t));
      c.fillStyle = g;
      // Waisted in the middle, with a ring there.
      c.fill(new Path2D("M-1.7 20 C-1.5 45 -1 62 -0.95 80 L-0.95 94 C-1 112 -1.5 129 -1.7 154 L1.7 154 C1.5 129 1 112 0.95 94 L0.95 80 C1 62 1.5 45 1.7 20 Z"));
      for (const y of [23, 151]) bead(y, 3.1, 1.6);
      for (const y of [27, 147]) bead(y, 2.3, 2.3);
      for (const [y, w, h] of [[82.4, 1.9, 0.9], [87, 2.7, 3.1], [91.6, 1.9, 0.9]]) bead(y, w, h);
      c.restore();
    };
    const draw = () => {
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, W, H);
      c.translate(W / 2, 0);
      c.fillStyle = "rgb(0 0 0 / 0.42)";
      c.beginPath();
      c.ellipse(1, 169.5, 41, 3.6, 0, 0, 7);
      c.fill();
      for (const s of [-1, 1]) post(s);
      // Behind the stones: the far side of the glass.
      const dark = c.createLinearGradient(-28, 0, 28, 0);
      dark.addColorStop(0, "#1d1613");
      dark.addColorStop(0.5, "#0c0908");
      dark.addColorStop(1, "#241b16");
      c.fillStyle = dark;
      c.fill(glass);
      const [hot, mid] = tint.current;
      c.save();
      c.clip(inner);
      // They light each other up a bit.
      for (const low of [false, true]) {
        const heap = gems.filter((g) => g.low === low);
        if (!heap.length) continue;
        const y = heap.reduce((n, g) => n + g.y, 0) / heap.length;
        const g = c.createRadialGradient(0, y, 0, 0, y, 34);
        g.addColorStop(0, mid);
        g.addColorStop(1, "transparent");
        c.globalAlpha = 0.32;
        c.fillStyle = g;
        c.fillRect(-30, y - 34, 60, 68);
        c.globalAlpha = 1;
      }
      for (const g of gems) gem(g);
      const shade = c.createLinearGradient(-28, 0, 28, 0);
      shade.addColorStop(0, "rgb(8 4 2 / 0.72)");
      shade.addColorStop(0.17, "rgb(8 4 2 / 0.08)");
      shade.addColorStop(0.55, "rgb(8 4 2 / 0)");
      shade.addColorStop(0.84, "rgb(8 4 2 / 0.22)");
      shade.addColorStop(1, "rgb(8 4 2 / 0.75)");
      c.fillStyle = shade;
      c.fillRect(-30, TOP, 60, FLOOR - TOP);
      c.restore();
      // The glass itself: thick at the edge, a window reflected in each half, and a line of light down the far side.
      c.lineJoin = c.lineCap = "round";
      c.strokeStyle = "rgb(255 240 214 / 0.24)";
      c.lineWidth = 2.6;
      c.save();
      c.clip(glass);
      c.stroke(glass);
      c.restore();
      c.strokeStyle = "rgb(255 243 222 / 0.62)";
      c.lineWidth = 0.55;
      c.stroke(glass);
      c.strokeStyle = "rgb(0 0 0 / 0.4)";
      c.lineWidth = 0.5;
      c.stroke(inner);
      const pane = (a: number, b: number, from: number, to: number, alpha: number) => {
        c.beginPath();
        for (let y = a; y <= b; y += 1) c.lineTo(-wide(y) * from, y);
        for (let y = b; y >= a; y -= 1) c.lineTo(-wide(y) * to, y);
        c.closePath();
        const g = c.createLinearGradient(0, a, 0, b);
        g.addColorStop(0, `rgb(255 252 244 / ${alpha})`);
        g.addColorStop(1, `rgb(255 246 226 / ${alpha * 0.25})`);
        c.fillStyle = g;
        c.fill();
      };
      for (const [a, m, b] of [[34, 43.4, 60], [109, 118.4, 136]]) {
        pane(a, m, 0.86, 0.66, 0.6);
        pane(m + 1.3, b, 0.86, 0.68, 0.4);
        c.strokeStyle = "rgb(255 236 204 / 0.34)";
        c.lineWidth = 0.9;
        c.beginPath();
        for (let y = a + 4; y <= b + 4; y += 1) c.lineTo(wide(y) * 0.88, y);
        c.stroke();
      }
      // Where it's pinched, it's nearly solid.
      const waist = c.createLinearGradient(-4, 0, 4, 0);
      waist.addColorStop(0, "rgb(255 246 228 / 0.7)");
      waist.addColorStop(0.35, "rgb(255 246 228 / 0.05)");
      waist.addColorStop(0.7, "rgb(255 246 228 / 0.05)");
      waist.addColorStop(1, "rgb(255 246 228 / 0.42)");
      c.fillStyle = waist;
      c.fillRect(-3.6, NECK - 4, 7.2, 8);
      for (const g of gems) {
        if (g.glint < 0.05) continue;
        c.save();
        c.translate(g.x - 1, g.y - 1);
        c.globalAlpha = g.glint;
        c.fillStyle = mix(hot, "#ffffff", 0.8);
        const s = 5.4 * g.glint;
        c.beginPath();
        for (let i = 0; i < 8; i++) c.lineTo(Math.cos((i / 4) * Math.PI) * (i % 2 ? s * 0.14 : s), Math.sin((i / 4) * Math.PI) * (i % 2 ? s * 0.14 : s));
        c.fill();
        c.restore();
      }
      turned([[21.6, 27, 3.4]], BRASS);
      turned([[8, 31, 4], [11.6, 38, 5], [16.4, 34, 3.4], [19.4, 30, 2.8]], WALNUT);
      turned([[149, 27, 3.4]], BRASS);
      turned([[152, 30, 2.8], [154.4, 34, 3.4], [157.4, 38, 5], [162, 41, 5.6]], WALNUT);
      // A finial, because someone was enjoying the lathe.
      turned([[5.4, 9, 2.8]], BRASS);
      const knob = c.createRadialGradient(-1.4, 1.4, 0, 0, 3, 4.4);
      knob.addColorStop(0, "#fff6d6");
      knob.addColorStop(0.35, "#dcae50");
      knob.addColorStop(1, "#4e330f");
      c.fillStyle = knob;
      c.beginPath();
      c.arc(0, 3.2, 3, 0, 7);
      c.fill();
    };
    if (calm()) {
      const now = () => {
        while (gems.filter((g) => g.low).length < fill.current) {
          let1();
          for (let n = 0; n < 30; n++) settle();
        }
        for (const g of gems) g.glint = 0;
        draw();
      };
      now();
      wake.current = now;
      return;
    }
    let raf = 0;
    let busy = 0;
    let next = 0;
    let last = 0;
    let rang = 0;
    const step = (t: number) => {
      raf = 0;
      const turns = last ? Math.min(3, Math.max(1, Math.round((t - last) / 8.3))) : 1;
      last = t;
      const down = gems.reduce((n, g) => n + (g.low ? 1 : 0), 0);
      if (down < fill.current && t > next) {
        let1();
        next = t + (fill.current - down > 12 ? 66 : 190);
        busy = t + 1800;
      }
      for (let i = 0; i < turns; i++) settle();
      for (const g of gems) g.glint = Math.max(0, g.glint - turns * 0.022);
      if (sound && loudest && t - rang > 34) {
        rang = t;
        ping(2300 + Math.random() * 1500, 0.013, 0.16);
      }
      loudest = 0;
      draw();
      if (t < busy || down < fill.current) raf = requestAnimationFrame(step);
      else last = 0;
    };
    wake.current = (jolt = 0) => {
      if (jolt) {
        busy = performance.now() + 1500;
        for (const g of gems) {
          g.ox = g.x + (r() - 0.5) * jolt;
          g.oy = g.y + r() * jolt;
          if (r() > 0.86) g.glint = 0.7 + r() * 0.3;
        }
      }
      raf ||= requestAnimationFrame(step);
    };
    // It arrives, and then they drop.
    next = performance.now() + (from === to ? 0 : 620);
    let gone = false;
    // It's at the bottom of the page. Nobody needs the stones cut till they're nearly there.
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        line(() => {
          next = Math.max(next, performance.now() + (from === to ? 0 : 620));
          draw();
          wake.current();
        }, el);
      },
      { rootMargin: "900px 0px" },
    );
    void curtain.then(() => gone || io.observe(el));
    return () => {
      gone = true;
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="eve-hourglass" onPointerDown={() => wake.current(1.7)} onPointerEnter={(e) => e.pointerType === "mouse" && wake.current(0.8)} />;
}

/** Comes in from the edge of the page, says what it's for, and goes away again. */
export function Award() {
  const { note, found, house } = useEggs();
  const [going, setGoing] = useState(false);
  useEffect(() => {
    if (!note) return;
    setGoing(false);
    const big = EGGS[note.egg].points > 100;
    const a = window.setTimeout(() => setGoing(true), big ? 5600 : 4300);
    const b = window.setTimeout(() => set({ note: null }), big ? 6200 : 4900);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [note]);
  const egg = note && EGGS[note.egg];
  return (
    <div role="status" className="eve-award-at">
      {note && egg && (
        <div key={note.n} className="eve-award" data-going={going || undefined}>
          <p>
            <b>
              {egg.points > 100 ? "A hundred and fifty" : "Ten"} points to {house ?? "the Kitchen"}
            </b>
            <span>{egg.why}</span>
          </p>
          <Hourglass from={stones(found) - (egg.points > 100 ? 24 : 4)} to={stones(found)} />
        </div>
      )}
    </div>
  );
}
