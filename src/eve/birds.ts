import { hash, sat } from "./eve";
import { ease, out, TAU, through, type Act, type Stage } from "./light";
import { hush } from "./store";

/* Avis. The letters get up. Then some that weren't letters. They all know the way, and they're not quite together. */

export const avis = ({ c, w, page, book, ink }: Stage): Act => {
  const mid = book.x + book.w / 2;
  const [half, high] = [book.w * 0.5, book.h];
  // Off the page, left over the top, down and round, back under itself, and away.
  const way = [
    [page.x + page.w * 0.36, page.y + 60],
    [page.x + page.w * 0.5, page.y - 34],
    [mid - half * 0.12, book.y - 66],
    [mid - half * 0.78, book.y + high * 0.12],
    [mid - half * 0.86, book.y + high * 0.56],
    [mid - half * 0.3, book.y + high * 0.76],
    [mid + half * 0.32, book.y + high * 0.42],
    [mid + half * 0.86, book.y + high * 0.1],
    [mid + half * 0.72, book.y - 110],
    [mid + half * 0.2, book.y - 190],
    [mid - half * 0.4, book.y - 330],
    [mid - half * 0.7, book.y - 560],
    [mid - half * 0.7, book.y - 800],
  ];
  const COUNT = 30;
  const flock = Array.from({ length: COUNT }, (_, i) => {
    const p = ink[i % ink.length];
    const extra = i >= ink.length;
    return {
      x: p.x + (extra ? (hash(i, 1) - 0.5) * 70 : 0),
      y: p.y + (extra ? (hash(i, 2) - 0.5) * 18 : 0),
      wait: i * 0.042 + hash(i, 9) * 0.05,
      a: hash(i, 3) * TAU,
      spin: (0.5 + hash(i, 4) * 0.7) * (i % 5 ? 1 : -1),
      r: 0.24 + hash(i, 5) ** 0.6 * 0.76,
      s: 5.6 + hash(i, 6) * 5.4,
      f: hash(i, 7) * TAU,
      late: hash(i, 8) * 0.34,
      up: false,
    };
  });
  const place = (b: (typeof flock)[number], t: number): [number, number] => {
    const own = Math.max(0, t - b.wait);
    const u = Math.max(0, own - b.late * sat(own));
    const [x, y] = through(way, u * 2.35);
    // They bunch up in the turns and string out on the straights.
    const loose = 0.72 + 0.28 * Math.sin(u * 2.3 + 0.8);
    const a = b.a + own * b.spin;
    const [tx, ty] = [x + Math.cos(a) * 74 * b.r * loose, y + Math.sin(a) * 40 * b.r * loose + Math.sin(own * 3.1 + b.a) * 5];
    const m = ease(sat(own / 0.95));
    return [b.x + (tx - b.x) * m, b.y + (ty - b.y) * m - Math.sin(Math.PI * m) * 16];
  };
  const onPaper = (x: number, y: number) => sat(Math.min(x - book.x, book.x + book.w - x, y - book.y, book.y + book.h - y) / 14 + 0.5);
  let dust: { x: number; y: number; vx: number; vy: number; age: number; s: number }[] = [];
  const order = [...flock].sort((a, b) => a.s - b.s);
  const TAIL = 20;
  return (t, dt) => {
    let left = 0;
    c.lineCap = "round";
    // The tails go down first, all of them, so nobody's flying through anybody's.
    for (const b of order) {
      const own = t - b.wait;
      if (own < 0) continue;
      let last = place(b, t);
      for (let i = 1; i <= TAIL; i++) {
        const back = (i / TAIL) * 0.46;
        if (back > own) break;
        const p = place(b, t - back);
        const life = 1 - i / TAIL;
        const paper = onPaper(p[0], p[1]);
        c.globalAlpha = life ** 1.7 * (paper > 0.5 ? 0.5 : 0.62) * sat(own * 3);
        c.strokeStyle = paper > 0.5 ? `rgb(${96 - life * 50} ${70 - life * 36} ${150 - life * 60})` : `rgb(${214 + life * 36} ${160 + life * 56} ${84 + life * 80})`;
        c.lineWidth = b.s * 0.24 * life + 0.25;
        c.beginPath();
        c.moveTo(last[0], last[1]);
        c.lineTo(p[0], p[1]);
        c.stroke();
        last = p;
      }
    }
    for (const b of order) {
      const own = t - b.wait;
      if (own < 0) continue;
      if (!b.up) {
        b.up = true;
        hush(2600, 0.03, 0.07);
        for (let i = 0; i < 3; i++) dust.push({ x: b.x, y: b.y, vx: (hash(b.a, i) - 0.5) * 50, vy: -20 - hash(b.a, i + 5) * 40, age: 0, s: 0.6 + hash(b.a, i + 9) * 0.9 });
      }
      const [x, y] = place(b, t);
      const [x1, y1] = place(b, t + 0.03);
      const [vx, vy] = [(x1 - x) / 0.03, (y1 - y) / 0.03];
      if (y > -60 && x > -60 && x < w + 60) left++;
      if (Math.random() < dt * 2.2) dust.push({ x, y, vx: vx * 0.12, vy: vy * 0.12 + 6, age: 0, s: 0.4 + Math.random() * 0.8 });
      const paper = onPaper(x, y);
      const grow = out(own / 0.55);
      const [r, g, bl] = [[246, 38], [230, 28], [196, 78]].map(([a, z]) => Math.round(a + (z - a) * paper));
      // Five or six beats, then a glide, and harder going up than coming down.
      const climb = sat(0.5 - vy / 420);
      const glide = ease(sat((Math.sin(own * 2.4 + b.f) - 0.35 + (1 - climb) * 0.5) * 2.2)) * sat(own - 0.9);
      const beat = Math.sin(own * (17 + climb * 7) + b.f);
      const flap = beat * (1 - glide) + (0.42 + 0.06 * Math.sin(own * 9)) * glide;
      const flip = vx < 0 ? -1 : 1;
      c.save();
      c.translate(x, y);
      c.rotate(Math.max(-1, Math.min(1, Math.atan2(vy, Math.abs(vx) + 50))) * flip);
      c.scale(flip * b.s * grow, b.s * grow);
      c.fillStyle = `rgb(${r} ${g} ${bl})`;
      // Far wing; a body with a forked tail; near wing, with an elbow in it.
      c.globalAlpha = 0.55;
      c.beginPath();
      c.moveTo(0.5, -0.12);
      c.bezierCurveTo(0.6, -0.7 * flap - 0.1, 0.3, -1.15 * flap - 0.1, -0.35, -1.6 * flap - 0.08);
      c.bezierCurveTo(-0.3, -0.9 * flap, -0.42, -0.4 * flap, -0.36, 0.02);
      c.fill();
      c.globalAlpha = 1;
      c.beginPath();
      c.moveTo(1.18, -0.12);
      c.quadraticCurveTo(0.98, -0.36, 0.7, -0.29);
      c.bezierCurveTo(0.2, -0.3, -0.3, -0.16, -0.75, -0.02);
      c.quadraticCurveTo(-1.2, -0.02, -1.75, -0.16);
      c.quadraticCurveTo(-1.3, 0.1, -1.12, 0.12);
      c.quadraticCurveTo(-1.36, 0.22, -1.62, 0.44);
      c.quadraticCurveTo(-1.05, 0.34, -0.6, 0.18);
      c.bezierCurveTo(-0.1, 0.36, 0.5, 0.34, 0.9, 0.02);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(0.62, -0.12);
      c.bezierCurveTo(0.78, -0.72 * flap, 0.62, -1.2 * flap - 0.05, 0.02, -1.5 * flap - 0.05);
      c.bezierCurveTo(-0.3, -1.68 * flap, -0.75, -1.86 * flap, -1.15, -1.92 * flap);
      c.bezierCurveTo(-0.72, -1.3 * flap, -0.5, -0.62 * flap, -0.44, 0.08);
      c.closePath();
      c.fill();
      c.restore();
    }
    for (const d of dust) {
      d.age += dt;
      d.vy += 34 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      c.globalAlpha = sat(1 - d.age / 0.9) * 0.8;
      c.fillStyle = onPaper(d.x, d.y) > 0.5 ? "#4a3a86" : "#f0c878";
      c.beginPath();
      c.arc(d.x, d.y, d.s, 0, TAU);
      c.fill();
    }
    dust = dust.filter((d) => d.age < 0.9);
    return t < 7 && (t < 2 || left > 0);
  };
};
