import { drawBird, PLUMAGE, REST, type Plumage, type Pose } from "@/components/hedwig-at-home-bird";
import { fbm, hash, sat } from "./eve";
import { dim, ease, glow, mix, out, sheet, TAU, through, type Act, type Stage } from "./light";
import { hush, ping } from "./store";

/* Expecto Patronum. It's the same owl that sits on the button, with nothing on, made of light. */

const GHOST: Plumage = {
  ...PLUMAGE.snowy,
  body: "#9d9da6", belly: "#b4b4bc", head: "#b6b6be", neck: "#a8a8b0", collar: "#a4a4ac", etch: 1.6,
  wing: "#a6a6b0", bar: "#4e4c5a", quill: "#8c8a98", under: "#bcbcc6", tail: "#a2a2ac",
  white: "#ffffff", iris: "#ffffff", bill: "#5a5866", cere: "#6a6876", lid: "#6a6876", foot: "#8a8a92",
  guise: { ...PLUMAGE.snowy.guise, wears: [], face: "#c8c8d0", rim: "#a2a0ae" },
};
/** Feathers into light: the bright bits are solid, and you can see the room through the rest. */
export const ghost = (rc: CanvasRenderingContext2D, lc: CanvasRenderingContext2D, pose: Pose, size = PX, tall = TALL) => {
  rc.clearRect(0, 0, size, size);
  drawBird(rc, GHOST, [pose], size, size / 2, size * 0.72, tall);
  const px = rc.getImageData(0, 0, size, size);
  const d = px.data;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3];
    if (!a) continue;
    const l = (d[i] * 0.34 + d[i + 1] * 0.5 + d[i + 2] * 0.16) / 255;
    const k = l < 0.22 ? 0 : l > 0.86 ? 1 : (l - 0.22) / 0.64;
    const b = k * k * (3 - 2 * k);
    // Thin at the edges, and the edges are where it's brightest.
    const e = a < 250 ? 0.3 : 0;
    d[i] = Math.min(255, 30 + b * 208 + e * 120);
    d[i + 1] = Math.min(255, 96 + b * 154 + e * 90);
    d[i + 2] = Math.min(255, 224 + b * 31);
    d[i + 3] = a * (0.42 + 0.52 * b);
  }
  lc.putImageData(px, 0, 0);
};
const PX = 460;
const TALL = 205;

export const patronum = ({ c, w, h, page, book, ink }: Stage): Act => {
  const from = ink[Math.floor(ink.length / 2)];
  const raw = sheet(PX, PX);
  const rc = raw.getContext("2d", { willReadFrequently: true })!;
  const lit = sheet(PX, PX);
  const lc = lit.getContext("2d")!;
  const soft = sheet(PX / 6, PX / 6);
  const sc = soft.getContext("2d")!;
  // What it leaves behind it. Never cleared: it's blown about, and it thins.
  const Q = 2.6;
  let [air, next] = [sheet(w / Q, h / Q), sheet(w / Q, h / Q)];
  const small = book.w < 420 ? 0.7 : 1;
  const mid = book.x + book.w * 0.5;
  // Every second or so: across, down, how near.
  const way = [
    [from.x, from.y, 0.14],
    [page.x + page.w * 0.42, page.y + 36, 0.6],
    [mix(mid, book.x, 0.62), book.y + 6, 0.72],
    [mix(mid, book.x, 0.78), book.y + book.h * 0.56, 0.8],
    [mid, book.y + book.h * 0.5, 1.2],
    [mid + 4, book.y + book.h * 0.42, 1.32],
    [mix(mid, page.x + page.w, 0.8), book.y + book.h * 0.1, 0.95],
    [page.x + page.w + 230, -190, 0.7],
    [page.x + page.w + 420, -560, 0.5],
  ];
  const at = (t: number) => through(way, t / 0.86);
  let motes: { x: number; y: number; vx: number; vy: number; age: number; long: number; s: number; f: number }[] = [];
  let wing = 0;
  let heading = 0.5;
  let face = 0;
  [523, 784, 1046, 1568].forEach((f, i) => setTimeout(() => ping(f, 0.022, 2.2), i * 130));
  hush(900, 0.05, 1.6);
  return (t, dt) => {
    const [x, y, near] = at(t);
    const [x2, y2] = at(t + 0.05);
    const [vx, vy] = [(x2 - x) / 0.05, (y2 - y) / 0.05];
    // It comes round and has a look at you. That's the good bit.
    const hover = ease(sat((t - 2.75) / 0.55)) * (1 - ease(sat((t - 4.45) / 0.4)));
    const going = vx > 0 ? 0.72 : Math.PI - 0.72;
    const want = mix(going, Math.PI / 2, hover);
    heading += (want - heading) * Math.min(1, dt * 5.5);
    face += (hover - face) * Math.min(1, dt * 6);
    const hz = mix(2.5, 1.75, face);
    const amp = mix(0.78 + 0.2 * Math.sin(t * 1.7), 0.6, face);
    const raise = mix(0.26, 0.46, face);
    wing += dt * hz * TAU;
    const q = wing + 0.2 * Math.cos(wing);
    const climb = Math.max(-1, Math.min(1, -vy / 420));
    const pose: Pose = {
      ...REST,
      heading,
      open: sat(t / 0.35),
      arm: raise + Math.cos(q) * 0.94 * amp,
      hand: raise + 0.06 + Math.cos(q - 0.78) * 1.2 * amp,
      flex: ((1 - Math.sin(q - 0.2)) / 2) ** 2.2 * 0.8 * amp,
      sweep: -Math.sin(q) * 0.24 * amp,
      pitch: mix(-0.92 + climb * 0.3, mix(-0.85, 0.62, ease(sat((t - 3.3) / 0.7))), face),
      roll: Math.max(-0.4, Math.min(0.4, vx * 0.0007)) * (1 - face),
      up: Math.sin(q - 0.25) * 0.03,
      fan: mix(0.5, 1.05, face),
      drop: 0.12,
      lid: 0.16,
      slant: 0.16,
      smile: 0.2,
      nod: mix(0.05, 0.16, face),
      gust: 0.6,
      air: (t * 38) % 1e4,
      near: [0.02, 0.058, -0.42, 0.8],
      far: [0.02, 0.058, -0.42, 0.8],
    };
    ghost(rc, lc, pose);
    sc.clearRect(0, 0, soft.width, soft.height);
    sc.drawImage(lit, 0, 0, soft.width, soft.height);

    const born = out(t / 0.9);
    const size = near * small;
    const gone = 1 - ease(sat((t - 5.7) / 0.9));
    const [bx, by] = [x, y - TALL * 0.06 * size];
    const box = PX * size;
    // Feet at 0.72 down the picture, so its middle's a bit above that.
    const [ox, oy] = [x - box / 2, y - box * 0.5];

    const nc = next.getContext("2d")!;
    nc.globalCompositeOperation = "source-over";
    nc.clearRect(0, 0, next.width, next.height);
    // It hangs there, spreads a little, and drifts off up the chimney.
    nc.globalAlpha = Math.exp(-dt * 1.9);
    nc.imageSmoothingQuality = "high";
    const k = 1 + dt * 0.16;
    const [wx, wy] = [(fbm(t * 0.8, 3) - 0.5) * 34 * dt, -9 * dt];
    const [cx, cy] = [x / Q, y / Q];
    nc.drawImage(air, cx - cx * k + wx, cy - cy * k + wy, next.width * k, next.height * k);
    nc.globalCompositeOperation = "lighter";
    nc.globalAlpha = Math.min(1, dt * 5.2) * (1 - face * 0.85) * born * gone;
    nc.drawImage(soft, ox / Q, oy / Q, box / Q, box / Q);
    [air, next] = [next, air];

    dim(c, x, y, 0.82 * ease(sat(t / 0.9)) * (1 - sat((t - 5.3) / 1)), "5 9 22", 60, 0.74);
    c.globalCompositeOperation = "lighter";
    c.imageSmoothingQuality = "high";
    c.globalAlpha = 0.8;
    c.drawImage(air, 0, 0, w, h);
    c.globalAlpha = 1;
    // Out of the word, winding up into it.
    if (t < 1.5)
      for (let i = 0; i < 46; i++) {
        const u = sat((t - hash(i, 2) * 0.55) / 0.8);
        if (u <= 0 || u >= 1) continue;
        const a = hash(i, 5) * TAU + u * 5.2;
        const r = (1 - u) ** 1.4 * (30 + hash(i, 7) * 80) * Math.sin(Math.PI * Math.min(1, u * 1.4 + 0.12));
        const p = ink[i % ink.length];
        glow(c, mix(p.x, x, u ** 1.6) + Math.cos(a) * r, mix(p.y, y, u ** 1.6) + Math.sin(a) * r * 0.55, 7 + hash(i, 9) * 9, "140 184 255", 0.7 * Math.sin(Math.PI * u), 0.16);
      }
    glow(c, bx, by, 330 * size, "110 164 255", 0.34 * born * gone);
    glow(c, bx, by, 140 * size, "150 194 255", 0.16 * born * gone);

    const span = Math.cos(pose.arm) * 0.92 * TALL * size;
    const lift = Math.sin(pose.arm) * 0.8 * TALL * size;
    const wide = 0.42 + 0.58 * Math.sin(heading);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = sat(t * 1.8) * gone;
    c.drawImage(lit, ox, oy, box, box);
    c.globalCompositeOperation = "lighter";
    c.globalAlpha *= 0.3;
    const over = box * 0.03;
    c.drawImage(soft, ox - over, oy - over, box + over * 2, box + over * 2);

    // Dust. It comes off every beat, and goes out on the way down.
    const n = (t < 5.6 ? 1.4 : 5 * gone) * (0.5 + Math.max(0, Math.sin(q)) * 1.4);
    for (let i = 0; i < n; i++) {
      const o = (Math.random() * 2 - 1) * wide;
      motes.push({ x: x + o * span, y: y - Math.abs(o) * lift + (Math.random() - 0.6) * 60 * size, vx: vx * 0.12 + (Math.random() - 0.5) * 26, vy: 8 + Math.random() * 22, age: 0, long: 0.9 + Math.random() * 1.5, s: 0.5 + Math.random() ** 3 * 1.9, f: Math.random() * 9 });
    }
    for (const m of motes) {
      m.age += dt;
      m.x += (m.vx + Math.sin(m.age * 2.6 + m.f) * 14) * dt;
      m.y += m.vy * dt;
      m.vx *= 1 - dt;
      const k = sat(1 - m.age / m.long) * (0.55 + 0.45 * Math.sin(m.age * 13 + m.f));
      if (k <= 0) continue;
      c.globalAlpha = k;
      if (m.s > 1.3) glow(c, m.x, m.y, m.s * 5, "170 206 255", 0.6);
      c.fillStyle = "#eaf3ff";
      c.beginPath();
      c.arc(m.x, m.y, m.s * 0.62, 0, TAU);
      c.fill();
    }
    motes = motes.filter((m) => m.age < m.long);
    return t < 7.4;
  };
};
