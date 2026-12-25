import { Powder } from "./powder";
import { useEffect, useRef } from "react";
import { cord, type Point, type Yarn } from "./cord";
import { fbm, rnd } from "./eve";
import { air, calm, loop, ping } from "./store";

const STEEL: readonly [Yarn, Yarn] = [
  ["#1c150f", "#75624c", "#d9c39c"],
  ["#17110d", "#5d4c3b", "#b79f7b"],
];

/** An old telegraph wire, off two china knobs. It gives where there's an owl on it, and springs up when there isn't. */
export function Perch() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const home = el.parentElement!;
    const c = el.getContext("2d")!;
    const still = calm();
    const K = 2;
    const [TOP, TALL] = [40, 96];
    type Seat = { x: number; cell: HTMLElement; d: number; v: number; up: boolean };
    type Row = { y: number; seats: Seat[]; snow: number[] };
    let rows: Row[] = [];
    let [w, h, pad] = [0, 0, 0];
    const fall = new Powder();
    const measure = () => {
      const box = home.getBoundingClientRect();
      const col = home.closest("section")!.getBoundingClientRect();
      pad = box.left - col.left;
      const found = new Map<number, Seat[]>();
      home.querySelectorAll<HTMLElement>(".wire").forEach((bar) => {
        const b = bar.getBoundingClientRect();
        const y = Math.round(b.top - box.top);
        const cell = bar.previousElementSibling as HTMLElement;
        found.set(y, [...(found.get(y) ?? []), { x: b.left - box.left + b.width / 2 + pad, cell, d: 0, v: 0, up: false }]);
      });
      // Along the wire, not in the order they were introduced.
      rows = [...found].map(([y, seats]) => ({ y, seats: seats.sort((a, b) => a.x - b.x), snow: Array(seats.length + 1).fill(1) }));
      w = col.width;
      h = box.height + TALL;
      el.width = w * K;
      el.height = h * K;
      Object.assign(el.style, { left: `${-pad}px`, top: `${-TOP}px`, width: `${w}px`, height: `${h}px` });
    };
    /** Where the wire is, all the way along: down at each owl, up a bit in between. */
    const run = (row: Row) => {
      const posts = [{ x: 13, y: -13 }, ...row.seats.map((s) => ({ x: s.x, y: s.d })), { x: w - 13, y: -13 }];
      const line: Point[] = [];
      const spans: Point[][] = [];
      for (let i = 1; i < posts.length; i++) {
        const [a, b] = [posts[i - 1], posts[i]];
        const n = Math.max(6, Math.round((b.x - a.x) / 5));
        const outer = i === 1 || i === posts.length - 1;
        const bit: Point[] = [];
        for (let j = i > 1 ? 1 : 0; j <= n; j++) {
          const u = j / n;
          const lift = outer ? -1.6 : 4.4;
          bit.push({ x: a.x + (b.x - a.x) * u, y: row.y + TOP + 1.8 + a.y + (b.y - a.y) * u - lift * (1 - (2 * u - 1) ** 2) });
        }
        spans.push(bit);
        line.push(...bit);
      }
      return { line, spans };
    };
    const knob = (x: number, y: number, way: number) => {
      // Iron arm off the rail.
      const iron = c.createLinearGradient(0, y + 5, 0, y + 11);
      iron.addColorStop(0, "#8b7760");
      iron.addColorStop(0.35, "#4a3c30");
      iron.addColorStop(1, "#120d0a");
      c.fillStyle = iron;
      c.beginPath();
      c.roundRect(way > 0 ? x - 13 : x - 3, y + 6.4, 16, 4.4, 1.4);
      c.fill();
      c.fillRect(way > 0 ? x - 13 : x + 11, y + 0.6, 2.6, 16);
      // Glazed china, three skirts.
      const china = c.createLinearGradient(x - 6, 0, x + 6, 0);
      china.addColorStop(0, "#6d5c4c");
      china.addColorStop(0.24, "#f7efdf");
      china.addColorStop(0.42, "#d8cab4");
      china.addColorStop(0.8, "#75624f");
      china.addColorStop(1, "#392c23");
      c.fillStyle = "rgb(0 0 0 / 0.5)";
      c.beginPath();
      c.ellipse(x + 2, y + 3, 7.4, 9.6, 0, 0, 7);
      c.fill();
      c.fillStyle = china;
      for (const [dy, rx, ry] of [[6.4, 6.2, 3.2], [-6.6, 4.4, 2.9], [0, 3.9, 6]]) {
        c.beginPath();
        c.ellipse(x, y + dy, rx, ry, 0, 0, 7);
        c.fill();
      }
      c.fillStyle = china;
      c.beginPath();
      c.ellipse(x, y + 4.2, 5.8, 2.6, 0, 0, 7);
      c.fill();
      c.strokeStyle = "rgb(50 34 22 / 0.45)";
      c.lineWidth = 0.6;
      c.beginPath();
      c.ellipse(x, y + 5.4, 5.8, 2.6, 0, 0.2, Math.PI - 0.2);
      c.ellipse(x, y - 5.2, 4, 1.8, 0, 0.2, Math.PI - 0.2);
      c.stroke();
      c.fillStyle = "rgb(255 255 255 / 0.85)";
      c.beginPath();
      c.ellipse(x - 1.9, y - 7.4, 0.9, 1.1, 0.3, 0, 7);
      c.ellipse(x - 2.8, y + 4.4, 0.7, 1.3, 0.2, 0, 7);
      c.fill();
    };
    /** Snow that's sat along the wire, thick in the middle of a gap and gone where there are feet. */
    const cover = (bit: Point[], much: number, seed: number, outer: number) => {
      if (much < 0.04) return;
      const n = bit.length;
      const deep = bit.map((p, i) => {
        const u = i / (n - 1);
        const a = outer === -1 ? Math.min(1, u * 5) : Math.min(1, Math.max(0, (p.x - bit[0].x - 21) / 16));
        const b = outer === 1 ? Math.min(1, (1 - u) * 5) : Math.min(1, Math.max(0, (bit[n - 1].x - p.x - 21) / 16));
        return Math.max(0, Math.min(a, b) ** 0.6 * (0.6 + fbm(p.x / 9, seed) * 6.4) * Math.max(0, Math.min(1, fbm(p.x / 30 + 9, seed + 4) * 5 - 1.7))) * much;
      });
      const path = new Path2D();
      bit.forEach((p, i) => path.lineTo(p.x, p.y - 1.5 - deep[i]));
      for (let i = n - 1; i >= 0; i--) path.lineTo(bit[i].x, bit[i].y - 1.5 + Math.min(2.6, deep[i] * 0.45));
      const y = bit[n >> 1].y;
      const g = c.createLinearGradient(0, y - 8, 0, y + 2);
      g.addColorStop(0, "#fffdf8");
      g.addColorStop(0.55, "#e4e4ee");
      g.addColorStop(1, "#8f93ab");
      c.fillStyle = g;
      c.fill(path);
      // What's melted and thought better of it.
      const r = rnd(seed * 31 + 5);
      for (let i = 3; i < n - 3; i++) {
        if (deep[i] < 2 || r() > 0.2) continue;
        const p = bit[i];
        const long = (4 + r() ** 2 * 13) * much;
        const wide = 1 + r() * 0.7;
        const ice = c.createLinearGradient(0, p.y + 1, 0, p.y + 2 + long);
        ice.addColorStop(0, "rgb(220 228 244 / 0.75)");
        ice.addColorStop(1, "rgb(236 242 255 / 0.28)");
        c.fillStyle = ice;
        c.beginPath();
        c.moveTo(p.x - wide, p.y + 1.4);
        c.quadraticCurveTo(p.x - wide * 0.35, p.y + 2 + long * 0.5, p.x, p.y + 2 + long);
        c.quadraticCurveTo(p.x + wide * 0.45, p.y + 2 + long * 0.5, p.x + wide, p.y + 1.4);
        c.fill();
        c.strokeStyle = "rgb(255 255 255 / 0.7)";
        c.lineWidth = 0.4;
        c.beginPath();
        c.moveTo(p.x - wide * 0.45, p.y + 2);
        c.lineTo(p.x - 0.15, p.y + 1 + long * 0.72);
        c.stroke();
      }
    };
    const paint = () => {
      c.setTransform(K, 0, 0, K, 0, 0);
      c.clearRect(0, 0, w, h);
      for (const row of rows) {
        const { line, spans } = run(row);
        c.save();
        c.shadowColor = "rgb(0 0 0 / 0.7)";
        c.shadowBlur = 10;
        c.shadowOffsetY = 14;
        c.strokeStyle = "#0a0807";
        c.lineWidth = 4;
        c.beginPath();
        line.forEach((p) => c.lineTo(p.x, p.y));
        c.stroke();
        c.restore();
        knob(13, row.y + TOP - 11, 1);
        knob(w - 13, row.y + TOP - 11, -1);
        cord(c, line, 2.15, 13, STEEL);
        // Taken twice round the knob.
        for (const [x, s] of [[13, 1], [w - 13, -1]])
          for (const dy of [-1.7, 1.5]) cord(c, Array.from({ length: 7 }, (_, i) => ({ x: x + s * (i - 3) * 1.6, y: row.y + TOP - 11 + dy + (1 - ((i - 3) / 3) ** 2) * 1.5 })), 1.2, 6, STEEL);
        spans.forEach((bit, i) => cover(bit, row.snow[i], i + row.y * 0.01 + 3, i === 0 ? -1 : i === spans.length - 1 ? 1 : 0));
      }
      fall.draw(c);
    };
    const shed = (row: Row, i: number) => {
      const { spans } = run(row);
      for (const j of [i, i + 1]) {
        if (row.snow[j] < 0.5) continue;
        const bit = spans[j];
        // From nearest the feet outwards.
        for (let n = 0; n < 3; n++) {
          const u = 0.24 + n * 0.26;
          const p = bit[Math.floor(u * bit.length)];
          fall.drop(p.x, p.y - 3, 26, 5, j === i ? -0.3 : 0.3, (j === i ? 1 - u : u) * 0.16);
        }
        row.snow[j] = 0;
      }
    };
    measure();
    paint();
    const go = loop(el, (t, dt) => {
      for (const row of rows) {
        row.seats.forEach((s, i) => {
          const up = s.cell.style.zIndex === "10";
          if (up !== s.up) {
            s.up = up;
            s.v += up ? -60 : 130;
            shed(row, i);
            ping(up ? 150 : 118, 0.03, 0.5, "triangle");
          }
          s.v += (-420 * (s.d - (up ? -3.4 : 0)) - 5 * s.v + air.wind * 22 * Math.sin(t / 240 + i)) * dt;
          s.d += s.v * dt;
        });
        row.snow = row.snow.map((v) => Math.min(1, v + dt / 26));
      }
      fall.step(dt);
      if (!still) paint();
      return !still;
    });
    const knock = (e: PointerEvent) => {
      const cell = (e.target as Element).closest?.("figure")?.firstElementChild;
      for (const row of rows)
        row.seats.forEach((s, i) => {
          if (s.cell !== cell) return;
          s.v += 46;
          if (row.seats[i + 1]) row.seats[i + 1].v -= 14;
          if (row.seats[i - 1]) row.seats[i - 1].v -= 14;
        });
    };
    home.addEventListener("pointerdown", knock);
    const ro = new ResizeObserver(() => {
      measure();
      paint();
    });
    ro.observe(home);
    return () => {
      go.stop();
      ro.disconnect();
      home.removeEventListener("pointerdown", knock);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="eve-wire" />;
}
