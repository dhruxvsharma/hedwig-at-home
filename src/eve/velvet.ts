import { hash, sat } from "./eve";
import { colours, stone } from "./glass";
import { ease, glow, sheet, TAU, type C } from "./light";
import { relief } from "./relief";
import { calm, type House, hush, ping } from "./store";

/* The box the points are kept in, and everything the light does once it's in there. */

export const EDGE = 17;
const [WOOD, LIP] = [12.4, 14];

/** Walnut, with a round edge and a hollow, brass corners, and somebody's rule on a plate. */
export const frame = (w: number, h: number, k: number) => {
  const corner = (g: C, sx: number, sy: number) => {
    g.save();
    g.translate(sx < 0 ? w : 0, sy < 0 ? h : 0);
    g.scale(sx, sy);
    g.fill(new Path2D(`M0 0 H31 C31 4 28 5 28 8 C28 11 24 12.6 20 12.6 H12.6 V20 C12.6 24 11 28 8 28 C5 28 4 31 0 31 Z`));
    g.restore();
  };
  const corners = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
  const screws = corners.flatMap(([sx, sy]) => [[21.6, 5.6], [5.6, 21.6]].map(([x, y]) => [sx < 0 ? w - x : x, sy < 0 ? h - y : y]));
  const plate = { x: w / 2 - 62, y: h - 11.4, w: 124, h: 10 };
  const el = relief(
    w, h, k,
    (g) => {
      g.fillStyle = "#6e3e23";
      g.beginPath();
      g.roundRect(0, 0, w, h, 9);
      g.fill();
      for (let i = 0; i < 620; i++) {
        const side = i % 4;
        const long = side < 2 ? w : h;
        const [at, s, a] = [hash(i, 1) * WOOD, hash(i, 2) * long - 30, 0.08 + hash(i, 3) * 0.28];
        g.save();
        // Each side's its own bit of wood, cut to a corner.
        g.beginPath();
        const m = EDGE + 4;
        for (const [x, y] of [[[0, 0], [w, 0], [w - m, m], [m, m]], [[0, h], [w, h], [w - m, h - m], [m, h - m]], [[0, 0], [0, h], [m, h - m], [m, m]], [[w, 0], [w, h], [w - m, h - m], [w - m, m]]][side]) g.lineTo(x, y);
        g.clip();
        g.strokeStyle = `rgb(${hash(i, 4) > 0.4 ? "34 13 4" : "176 112 62"} / ${a})`;
        g.lineWidth = 0.35 + hash(i, 5) * 0.75;
        const wob = Math.sin(s / 24) * 1.4;
        const run = 34 + hash(i, 6) * 80;
        g.beginPath();
        if (side < 2) {
          const y = side ? h - at : at;
          g.moveTo(s, y);
          g.bezierCurveTo(s + run / 3, y + wob, s + run / 1.5, y - wob, s + run, y + wob * 0.4);
        } else {
          const x = side === 2 ? at : w - at;
          g.moveTo(x, s);
          g.bezierCurveTo(x + wob, s + run / 3, x - wob, s + run / 1.5, x + wob * 0.4, s + run);
        }
        g.stroke();
        g.restore();
      }
      g.strokeStyle = "#d0a04a";
      g.lineWidth = LIP - WOOD;
      g.strokeRect(13.2, 13.2, w - 26.4, h - 26.4);
      g.save();
      g.shadowColor = "rgb(16 5 0 / 0.75)";
      g.shadowBlur = 2.4 * k;
      g.shadowOffsetY = 0.8 * k;
      g.fillStyle = "#cb9a45";
      for (const [sx, sy] of corners) corner(g, sx, sy);
      g.beginPath();
      g.roundRect(plate.x, plate.y, plate.w, plate.h, 2);
      g.fill();
      g.restore();
      g.fillStyle = "#3b230a";
      for (const [x, y] of screws) {
        g.save();
        g.translate(x, y);
        g.rotate(hash(x, y) * 3);
        g.fillRect(-1.9, -0.35, 3.8, 0.7);
        g.restore();
      }
      g.font = '7.6px "Fell SC"';
      g.textAlign = "center";
      g.letterSpacing = "0.5px";
      g.fillText("Please don’t lick the points", w / 2, plate.y + 7.3);
    },
    (g) => {
      // Down, round, along and in.
      const steps = 30;
      for (let i = 0; i < steps; i++) {
        const u = i / steps;
        const at = u * WOOD;
        const l = u < 0.42 ? 60 + 175 * Math.sqrt(1 - (1 - u / 0.42) ** 2) : u < 0.52 ? 178 : u < 0.84 ? 200 - 74 * Math.sin(((u - 0.52) / 0.32) * Math.PI) : 205 - (u - 0.84) * 500;
        g.fillStyle = `rgb(${l} ${l} ${l})`;
        g.beginPath();
        g.roundRect(at, at, w - at * 2, h - at * 2, Math.max(0, 9 - at));
        g.fill();
      }
      g.strokeStyle = "rgb(215 215 215)";
      g.lineWidth = 1.1;
      g.strokeRect(13.2, 13.2, w - 26.4, h - 26.4);
      g.filter = `blur(${0.5 * k}px)`;
      g.fillStyle = "rgb(252 252 252)";
      for (const [sx, sy] of corners) corner(g, sx, sy);
      g.beginPath();
      g.roundRect(plate.x, plate.y, plate.w, plate.h, 2);
      g.fill();
      g.filter = "none";
      for (const [x, y] of screws) {
        const q = g.createRadialGradient(x, y, 0, x, y, 2.6);
        q.addColorStop(0, "#fff");
        q.addColorStop(0.75, "#d8d8d8");
        q.addColorStop(0.8, "#8a8a8a");
        q.addColorStop(1, "#fafafa");
        g.fillStyle = q;
        g.beginPath();
        g.arc(x, y, 2.7, 0, TAU);
        g.fill();
      }
    },
    { bump: 8, gloss: 0.34, sharp: 18, soft: 2, grain: 0.02, shade: 0.36, warm: 0.12 },
  );
  const g = el.getContext("2d")!;
  g.globalCompositeOperation = "destination-out";
  g.setTransform(k, 0, 0, k, 0, 0);
  g.fillRect(LIP, LIP, w - LIP * 2, h - LIP * 2);
  return el;
};

const wing = new Path2D("M0 0 C6 -9 17 -14 31 -13 C26 -10 25 -9 23 -8.6 C25 -8.4 26 -8 27.4 -7 C23 -6 21 -5.6 18 -5 C20 -4.6 21 -4 22 -3 C15 0 7 3 0 2.6 Z");
let ball: HTMLCanvasElement | null = null;
/** The one that's worth a hundred and fifty. It's only pretending to be asleep. */
const snitch = (c: C, flap: number) => {
  ball ??= relief(
    30, 30, 5,
    (g) => {
      g.fillStyle = "#d9a336";
      g.beginPath();
      g.arc(15, 15, 13, 0, TAU);
      g.fill();
      g.strokeStyle = "rgb(96 56 8 / 0.85)";
      g.lineWidth = 0.7;
      g.stroke(new Path2D("M2 15 C8 10 22 10 28 15 M2 15 C8 20 22 20 28 15 M15 2 C11 7 11 11 15 11.4 C19 11 19 7 15 2 M15 28 C11 23 11 19 15 18.6 C19 19 19 23 15 28 M6 6.6 C10 8 10 11 7 12.6 M24 6.6 C20 8 20 11 23 12.6 M6 23.4 C10 22 10 19 7 17.4 M24 23.4 C20 22 20 19 23 17.4"));
    },
    (g) => {
      const q = g.createRadialGradient(15, 15, 0, 15, 15, 13);
      for (let i = 0; i <= 10; i++) q.addColorStop(i / 10, `rgb(${[0, 1, 2].map(() => 40 + 215 * Math.sqrt(1 - (i / 10.3) ** 2)).join(" ")})`);
      g.fillStyle = q;
      g.beginPath();
      g.arc(15, 15, 13, 0, TAU);
      g.fill();
    },
    { bump: 13, gloss: 0.75, sharp: 30, soft: 3, grain: 0.005, warm: 0.34, shade: 0.44 },
  );
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    c.translate(8, -4);
    c.rotate(flap);
    c.fillStyle = "rgb(250 236 200 / 0.92)";
    c.fill(wing);
    c.strokeStyle = "rgb(150 108 44 / 0.75)";
    c.lineWidth = 0.5;
    c.stroke(new Path2D("M1 0 C9 -6 18 -10 29 -12.4 M2 1 C10 -4 17 -6.6 25 -7.4 M3 2 C9 0 15 -2.4 20 -3.4"));
    c.restore();
  }
  c.drawImage(ball, -13.4, -13.4, 26.8, 26.8);
};

/** Four thin points, like a proper one. */
const twinkle = (c: C, x: number, y: number, s: number, a: number, rgb = "255 252 240") => {
  if (a <= 0.01) return;
  c.save();
  c.globalCompositeOperation = "lighter";
  c.translate(x, y);
  glow(c, 0, 0, s * 0.9, rgb, a * 0.6, 0.2);
  c.fillStyle = `rgb(${rgb} / ${a})`;
  for (const [l, t] of [[s, 0], [s * 0.62, Math.PI / 2]]) {
    c.save();
    c.rotate(t + 0.18);
    c.beginPath();
    c.moveTo(-l, 0);
    c.quadraticCurveTo(0, -0.7, l, 0);
    c.quadraticCurveTo(0, 0.7, -l, 0);
    c.fill();
    c.restore();
  }
  c.restore();
};

type Set = { on: boolean; big: boolean; x: number; y: number; since: number; up: number; vu: number; a: number; va: number; jump: number; vj: number };
export type Tray = ReturnType<typeof velvet>;

/** The live half: the nap of the cloth, the stones, and whatever's shining on them. */
export function velvet(w: number, h: number, spots: number[][]) {
  const still = calm();
  const nap = sheet(w, h);
  const n = nap.getContext("2d")!;
  const cuts = new Map<string, HTMLCanvasElement>();
  const gems: Set[] = spots.map(([x, y], i) => ({ on: false, big: false, x, y, since: 0, up: 0, vu: 0, a: hash(i, 2) * 9, va: 0, jump: 0, vj: 0 }));
  const cloth = new Path2D();
  cloth.rect(LIP, LIP, w - LIP * 2, h - LIP * 2);
  for (const [x, y] of spots) {
    cloth.moveTo(x + 15.6, y);
    cloth.arc(x, y, 15.6, 0, TAU);
  }
  const s = { house: null as House | null, at: -1, brush: null as { x: number; y: number } | null, sweep: 1.2, worn: 0, purr: 0, wave: -1 };
  let first = true;
  const cut = (kind: number, turn: number) => {
    const t = ((turn % 18) + 18) % 18;
    const key = `${s.house}${kind}${t}`;
    let el = cuts.get(key);
    if (!el) cuts.set(key, (el = stone(colours(s.house), kind, t / 2, 110)));
    return el;
  };
  return {
    s,
    have: (list: { on: boolean; big: boolean }[]) => {
      let late = 0;
      list.forEach((q, i) => {
        const g = gems[i];
        if (q.on && !g.on) [g.since, g.jump, g.vj] = first || still ? [9, 0, 0] : [-0.05 * late++, 90, 0];
        [g.on, g.big] = [q.on, q.big];
      });
      first = false;
    },
    /** Goes up like a coin, and comes down where it was. */
    flip: (i: number) => {
      const g = gems[i];
      if (still || g.jump > 2) return;
      g.vj = 215;
      g.va += 26;
    },
    all: () => (s.wave = 0),
    stroke: (x: number, y: number) => {
      const b = s.brush;
      s.brush = { x, y };
      if (!b || still) return 0;
      const [dx, dy] = [x - b.x, y - b.y];
      const long = Math.hypot(dx, dy);
      if (long < 0.5) return 0;
      // Pushed one way it's pale, and the other way it's dark. Like a real one, you could write your name in it.
      const with_ = (dx * 0.6 - dy * 0.8) / long;
      n.globalCompositeOperation = "source-over";
      n.lineCap = "round";
      for (const [wide, a] of [[15, 0.1], [10, 0.13], [5, 0.12]]) {
        n.strokeStyle = with_ > 0 ? `rgb(232 92 112 / ${a * (0.45 + with_ * 0.55)})` : `rgb(18 0 6 / ${a * (0.7 - with_ * 0.8)})`;
        n.lineWidth = wide;
        n.beginPath();
        n.moveTo(b.x, b.y);
        n.lineTo(x, y);
        n.stroke();
      }
      s.worn += long;
      return long;
    },
    draw: (c: C, t: number, dt: number) => {
      s.worn = Math.max(0, s.worn - dt * 170);
      s.purr = Math.max(0, s.purr - dt);
      // It springs back up. Eventually.
      n.globalCompositeOperation = "destination-out";
      n.fillStyle = `rgb(0 0 0 / ${Math.max(0.004, dt * 0.26)})`;
      if (Math.random() < 0.5) n.fillRect(0, 0, w, h);
      if (!still) s.sweep += dt;
      if (s.sweep > 7.4) s.sweep = 0;
      if (s.wave >= 0 && (s.wave += dt) > 3) s.wave = -1;
      const buzz = s.purr > 0 ? Math.sin(t / 9) * 0.5 * Math.min(1, s.purr) : 0;
      c.save();
      c.translate(buzz, 0);
      c.save();
      c.clip(cloth, "evenodd");
      c.drawImage(nap, 0, 0);
      c.restore();

      // Somebody's gone past the window with a lamp.
      const across = -90 + (s.sweep / 1.9) * (w + h + 200);
      const band = (x: number, y: number) => Math.exp(-(((x + y * 0.7 - across) / 26) ** 2));
      if (s.sweep < 1.9) {
        c.save();
        c.beginPath();
        c.roundRect(0, 0, w, h, 9);
        c.rect(LIP, LIP, w - LIP * 2, h - LIP * 2);
        c.clip("evenodd");
        c.globalCompositeOperation = "lighter";
        const len = 1 / Math.hypot(1, 0.7);
        const [ux, uy] = [len * len, 0.7 * len * len];
        const g = c.createLinearGradient((across - 40) * ux, (across - 40) * uy, (across + 40) * ux, (across + 40) * uy);
        g.addColorStop(0, "rgb(255 214 140 / 0)");
        g.addColorStop(0.5, "rgb(255 226 164 / 0.34)");
        g.addColorStop(1, "rgb(255 214 140 / 0)");
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.restore();
        c.save();
        c.clip(cloth, "evenodd");
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = 0.24;
        c.fillStyle = g;
        c.fillRect(0, 0, w, h);
        c.restore();
      }

      const [hot, mid] = colours(s.house);
      const rgb = (q: string) => [1, 3, 5].map((i) => parseInt(q.slice(i, i + 2), 16)).join(" ");
      const top = s.at;
      const each = gems.map((g, i) => ({ g, i })).sort((a, b) => (a.i === top ? 1 : 0) - (b.i === top ? 1 : 0));
      for (const { g, i } of each) {
        if (!g.on) continue;
        g.since += dt;
        if (g.since < 0) continue;
        const near = i === top;
        if (still) [g.up, g.va] = [near ? 1 : 0, 0];
        else {
          g.vu += ((near ? 1 : 0) * 190 - g.up * 190 - g.vu * 15) * dt;
          g.up += g.vu * dt;
          // Held up to the light, it's turned over slowly, like a jeweller would.
          g.va += ((near ? 3.6 : 0) - g.va) * Math.min(1, dt * (g.jump > 0 ? 0.6 : 4));
        }
        if (g.jump > 0 || g.vj > 0) {
          g.vj -= 980 * dt;
          g.jump += g.vj * dt;
          if (g.jump <= 0) {
            g.jump = 0;
            if (g.vj < -70) {
              ping(1500 + i * 55, 0.035, 0.5);
              hush(240, 0.05, 0.08);
              g.vj *= -0.26;
            } else g.vj = 0;
          }
        }
        if (s.wave >= 0 && Math.abs(s.wave - 0.2 - (g.x + g.y) / 420) < dt) [g.vj, g.va] = [190, 22];
        g.a += g.va * dt;
        const lift = g.up * 7 + g.jump;
        const lit = s.sweep < 1.9 ? band(g.x, g.y) : 0;
        const from = s.brush ? sat(1 - Math.hypot(s.brush.x - g.x, s.brush.y - g.y) / 92) ** 2 : 0;
        const size = 38 * (1 + g.up * 0.2 + lift * 0.0035) * (g.big ? 0.94 : 1);
        const tint = g.big ? "255 196 84" : rgb(mid);
        // What comes out of the other side of it lands on the cloth, down and to the right.
        c.save();
        c.beginPath();
        c.rect(LIP, LIP, w - LIP * 2, h - LIP * 2);
        c.clip();
        c.globalCompositeOperation = "lighter";
        glow(c, g.x + 5 + lift * 0.5, g.y + 8 + lift * 0.6, 27 + g.up * 22 + lift * 0.3, tint, 0.34 + g.up * 0.5 + lit * 0.3 + from * 0.16, 0.3);
        c.restore();
        c.fillStyle = `rgb(8 0 3 / ${0.62 / (1 + lift * 0.03)})`;
        c.beginPath();
        c.ellipse(g.x + 1 + lift * 0.34, g.y + 3.4 + lift * 0.42, 17.4 + lift * 0.05, 16.4 + lift * 0.05, 0, 0, TAU);
        c.fill();
        c.save();
        c.translate(g.x, g.y - lift);
        if (g.big) {
          c.scale(1 + g.up * 0.14, 1 + g.up * 0.14);
          const awake = Math.max(g.up, sat(g.jump / 20));
          snitch(c, 0.95 - awake * 0.9 + (awake > 0.05 && !still ? Math.sin(t / 17) * 0.62 * awake : 0));
        } else {
          const [f, k] = [Math.floor(g.a), g.a - Math.floor(g.a)];
          c.imageSmoothingQuality = "high";
          c.drawImage(cut(i % 3, f), -size / 2, -size / 2, size, size);
          if (k > 0.02) {
            c.globalAlpha = ease(k);
            c.drawImage(cut(i % 3, f + 1), -size / 2, -size / 2, size, size);
          }
          const bright = sat(lit * 0.75 + from * 0.24 + g.up * 0.16);
          if (bright > 0.02) {
            c.globalCompositeOperation = "lighter";
            c.globalAlpha = bright * 0.8;
            c.drawImage(cut(i % 3, f), -size / 2, -size / 2, size, size);
          }
        }
        c.restore();
        // It winks as each flat comes round.
        const flash = Math.max(lit * (0.5 + hash(i, 7) * 0.5), g.up * Math.max(0, Math.sin(g.a * TAU * 0.5)) ** 10, sat(1 - Math.abs(g.since - 0.5) * 4) * (g.since < 1 ? 1 : 0));
        twinkle(c, g.x - size * 0.16, g.y - lift - size * 0.19, 6 + flash * 13, flash);
        if (g.up > 0.4) twinkle(c, g.x + size * 0.24, g.y - lift + size * 0.17, 9, g.up * Math.max(0, Math.sin(g.a * TAU * 0.5 + 2.1)) ** 14 * 0.8, rgb(hot));
      }
      c.restore();
    },
  };
}
