import { useEffect, useRef, type RefObject } from "react";
import { get, show } from "./ornaments";
import { Powder } from "./powder";
import { air, calm, hush, loop, ping } from "./store";
import { laid } from "./weather";

/** How hard, whereabouts on it from one side to the other, and whether that was a proper shove. */
export type Push = (v: number, off: number, hard?: boolean) => void;

const [W, H, K] = [240, 330, 2];
/** Where the rod goes into the ruler, and how far along it the two eyes are. */
const [OX, OY] = [200, 70];
const EYES = [-97.5, -32.5];
const CHAIN = 27.5;
const MID = 48.7;
/** It's a sign, not a billboard. */
const size = () => (innerWidth <= 980 ? 0.54 : 0.62);

const along = (x0: number, x1: number, y: (x: number) => number, s: number) => Array.from({ length: 13 }, (_, i) => ({ x: (x0 + ((x1 - x0) * i) / 12) / s, y: y(x0 + ((x1 - x0) * i) / 12) / s }));
/** The stay's a bit of a very big circle. */
const stay = (x: number) => -112 + Math.sqrt(109.5 ** 2 - (x + 87.5) ** 2) - 0.9;

/** Forged, bolted to the ruler, and snowed on. The sign's on two chains, so it swings along and stays level, like they do. */
export function Bracket({ push }: { push: RefObject<Push> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const c = el.getContext("2d")!;
    [el.width, el.height] = [W * K, H * K];
    const fall = new Powder();
    const still = calm();
    let gone = false;
    let ready = false;
    let small = false;
    // Along, tipped, and round.
    const s = { a: 0, va: 0, b: 0, vb: 0, turn: -0.12, vt: 0 };
    /** What's lying on the rod, and on the sign. */
    const snow = [1, 1];
    const fit = () => {
      small = innerWidth <= 980;
      run.wake();
    };
    const at = () => {
      const [x, y] = [-65 + Math.sin(s.a) * CHAIN, 10.6 + Math.cos(s.a) * CHAIN + MID];
      return { x, y };
    };
    push.current = (v, off, hard) => {
      if (still) return;
      const f = small ? -1 : 1;
      s.va += v * f;
      s.vb += v * off * (hard ? 2.4 : 3);
      s.vt += v * f * (0.4 + Math.abs(off) * 1.6);
      if (hard) {
        [523, 611, 740].forEach((n, i) => window.setTimeout(() => ping(n, 0.012, 0.3, "triangle"), i * 70));
        const p = at();
        const g = size();
        const go = (i: number, x: number, y: number, wide: number, wait: number) => {
          if (snow[i] < 0.35) return;
          fall.drop((small ? 38 : OX) + x * f * g, OY + y * g, wide * g, 5 * g, v * f * 0.3, wait);
        };
        go(1, p.x, p.y - 45, 88, 0);
        go(0, -66, -6, 118, 0.16);
        if (snow[1] >= 0.35) hush(900, 0.05, 0.3, 0.1);
        snow.fill(0);
      }
      run.wake();
    };
    const run = loop(el, (_, dt) => {
      if (!ready) return false;
      for (let i = 0; i < 3; i++) {
        const h = dt / 3;
        s.va += (-40 * Math.sin(s.a) - 0.75 * s.va + air.wind * 1.5) * h;
        s.a = Math.max(-0.9, Math.min(0.9, s.a + s.va * h));
        // One end can lift, but its chain has something to say when it comes down again.
        s.vb += (-230 * s.b - 3.4 * s.vb - s.va * Math.abs(s.a) * 1.4) * h;
        s.b = Math.max(-0.16, Math.min(0.16, s.b + s.vb * h));
        s.vt += (-13 * s.turn - 0.8 * s.vt + air.wind * 0.9) * h;
        s.turn += s.vt * h;
      }
      snow[0] = Math.min(1, snow[0] + dt / 26);
      snow[1] = Math.min(1, snow[1] + dt / 32);
      fall.step(dt);
      draw();
      return !still;
    });
    const draw = () => {
      c.setTransform(K, 0, 0, K, 0, 0);
      c.clearRect(0, 0, W, H);
      const f = small ? -1 : 1;
      const g = size();
      c.save();
      c.translate(small ? 38 : OX, OY);
      c.scale(g, g);
      const p = at();
      const [cos, sin] = [Math.cos(s.b), Math.sin(s.b)];
      const wide = Math.cos(s.turn * 0.8);
      // Behind it: the iron.
      c.save();
      c.scale(f, 1);
      c.save();
      c.translate(-68, 0);
      show(c, "rod", 0);
      c.restore();
      const lay = (line: { x: number; y: number }[], much: number, seed: number, k: number) => {
        c.save();
        c.scale(k, k);
        laid(c, line, much, seed);
        c.restore();
      };
      lay(along(-124, -100, () => -3, 1.25), snow[0], 3, 1.25);
      lay(along(-95, -36, (x) => (x > -70 ? stay(x) : -3), 1.25), snow[0], 11, 1.25);
      lay(along(-34, -7, (x) => stay(x), 1.1), snow[0], 21, 1.1);
      lay(along(-139.5, -124.5, (x) => -13.6 + ((x + 132) / 8.4) ** 2 * 3, 1.1), snow[0], 5, 1.1);
      lay(along(-5.4, 5.4, () => -49.4, 1.3), snow[0], 8, 1.3);
      c.restore();
      const flat = (x: number, y: number) => ({ x: (p.x + x * wide * cos - y * sin) * f, y: p.y + x * wide * sin + y * cos });
      c.save();
      c.translate(p.x * f, p.y);
      c.rotate(s.b * f);
      show(c, "sign", s.turn * f * 8.2 + 4);
      lay(along(-46 * wide, 46 * wide, () => -42.4, 1.35), snow[1], 14, 1.35);
      c.restore();
      // Three links each. They go one way, then the other way, and hang in a bit of a curve if there's any slack.
      EYES.forEach((x, n) => {
        const from = { x: x * f, y: 10.4 };
        const to = flat(n ? 32.5 : -32.5, -MID - 0.4);
        const d = Math.hypot(to.x - from.x, to.y - from.y);
        const slack = Math.sqrt(Math.max(0, CHAIN ** 2 - d * d)) * 0.5;
        const spot = (u: number) => ({ x: from.x + (to.x - from.x) * u + Math.sin(u * Math.PI) * slack * (n ? 1 : -1), y: from.y + (to.y - from.y) * u });
        for (const i of [0, 2, 1]) {
          const [q, r] = [spot(i / 3), spot((i + 1) / 3)];
          c.save();
          c.translate((q.x + r.x) / 2, (q.y + r.y) / 2);
          c.rotate(-Math.atan2(r.x - q.x, r.y - q.y));
          c.scale(1.05, 1.02);
          show(c, "link", i % 2 ? 0 : 1);
          c.restore();
        }
      });
      c.restore();
      fall.draw(c);
    };
    addEventListener("resize", fit);
    void Promise.all((["sign", "rod", "link"] as const).map(get)).then(() => {
      if (gone) return;
      ready = true;
      fit();
      s.va = still ? 0 : 0.8;
      el.dataset.up = "";
      draw();
    });
    return () => {
      gone = true;
      removeEventListener("resize", fit);
      run.stop();
    };
  }, [push]);
  return <canvas ref={ref} aria-hidden className="eve-bracket" />;
}
