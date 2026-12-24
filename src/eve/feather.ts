import { hash, sat } from "./eve";
import { mix, sheet, TAU } from "./light";
import { calm, hush, loop } from "./store";

/* The quill, once it's off the table. It weighs about as much as this sentence, so the air does most of the work: it stops
   nearly as soon as it's thrown, and then it takes its time. It's drawn in strips along the shaft, so it can bend. */

type C = CanvasRenderingContext2D;
type Spring = { x: number; v: number };
const spring = (x = 0): Spring => ({ x, v: 0 });
const pull = (s: Spring, to: number, w: number, z: number, dt: number) => {
  s.v += (w * w * (to - s.x) - 2 * z * w * s.v) * dt;
  s.x += s.v * dt;
};
const soft = (t: number) => ((t = sat(t)), t * t * t * (t * (t * 6 - 15) + 10));

/** The picture of it's this big, and the shaft runs about along here. */
const [LONG, TALL, MID] = [400, 150, 88];
const NIB = 12;
const STRIPS = 90;
export type Doing = "leviosa" | "accio" | null;
export type Quill = { off: () => { x: number; y: number }; toss: () => void; act: (what: Doing) => void; stop: () => void; fresh: () => void };

export function feather(o: {
  el: HTMLCanvasElement;
  art: HTMLCanvasElement;
  grip: HTMLElement;
  open: () => boolean;
  /** Somebody's writing with it. In the page's own pixels, or null when it's off the page. */
  nib: (x: number, y: number) => void;
  over: (x: number, y: number) => boolean;
  lift: () => void;
}): Quill {
  const { el, art, grip } = o;
  const book = el.parentElement!;
  const c = el.getContext("2d")!;
  const still = calm();
  let [k, w] = [1, 0];
  /** How big it is here. It's a smaller quill on a phone. */
  const size = () => (innerWidth < 768 ? 0.75 : 1);
  const hidden = () => o.open() && innerWidth < 640;
  /** Where it lives, measured from the middle of the book. Its middle, not its end. */
  const home = () => {
    if (innerWidth < 768 && !(o.open() && innerWidth >= 640)) return { x: 0, y: 476, a: -4 };
    return o.open() ? { x: -6, y: 517, a: -4 } : { x: 230, y: 225, a: -58 };
  };
  const RAD = Math.PI / 180;
  let h0 = home();
  // Where it is on the table, and how far above it.
  const at = { x: h0.x, y: h0.y, z: 0 };
  const yaw = spring(h0.a * RAD);
  const [pitch, roll, bend, sag] = [spring(), spring(), spring(), spring()];
  /** Which bit of it `at` is: the middle, or the end you write with. */
  let pivot = LONG / 2;
  /** Head over heels. It's a whole number of times, so it's nothing by the end. */
  let tumble = 0;
  let seen = hidden() ? 0 : 1;
  let hover = 0;
  let mode: "rest" | "held" | "fall" = "rest";
  let hand = { x: 0, y: 0 };
  let was = { x: 0, y: 0 };
  /** In your hand, without you having to hold the button down. And whether the end of it's on the paper. */
  let stuck = false;
  let touching = false;
  let slow = 0;
  let ghost: Doing = null;
  let since = 0;
  type Fall = { t: number; x: number; y: number; z: number; long: number; up: number; high: number; side: number; vx: number; vy: number; turns: number; flips: number; swing: number; off: number; phase: number; p: number };
  let fall: Fall | null = null;
  const fluff: { x: number; y: number; z: number; vx: number; vy: number; vz: number; a: number; s: number; t: number; n: number }[] = [];

  /* ------------------------------------------------------------- where each bit of it is */

  const N = STRIPS;
  /** Shaft and width, in the room, from one end to the other. */
  const shape = () => {
    const k0 = size() * (1 + at.z / 1500);
    const step = LONG / N;
    const pts: { x: number; y: number; z: number; dx: number; dy: number; dz: number; wx: number; wy: number; wz: number; n: number[] }[] = [];
    let [x, y, z] = [0, 0, 0];
    let zero = { x: 0, y: 0, z: 0 };
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      // It's horn at one end and next to nothing at the other, so nearly all the bending's up there.
      const t = u * u;
      const [a, p] = [yaw.x + sag.x * t, pitch.x + tumble + bend.x * t];
      const [ca, sa, cp, sp] = [Math.cos(a), Math.sin(a), Math.cos(p), Math.sin(p)];
      const [cr, sr] = [Math.cos(roll.x * (0.8 + u * 0.35)), Math.sin(roll.x * (0.8 + u * 0.35))];
      const d = [cp * ca, cp * sa, sp];
      const up = [-sp * ca, -sp * sa, cp];
      const s = [-sa, ca, 0];
      const wide = [s[0] * cr + up[0] * sr, s[1] * cr + up[1] * sr, up[2] * sr];
      const n = [up[0] * cr - s[0] * sr, up[1] * cr - s[1] * sr, up[2] * cr];
      pts.push({ x, y, z, dx: d[0] * k0, dy: d[1] * k0, dz: d[2] * k0, wx: wide[0] * k0, wy: wide[1] * k0, wz: wide[2] * k0, n });
      if (i * step <= pivot) {
        const f = Math.min(step, pivot - i * step);
        zero = { x: x + d[0] * k0 * f, y: y + d[1] * k0 * f, z: z + d[2] * k0 * f };
      }
      [x, y, z] = [x + d[0] * k0 * step, y + d[1] * k0 * step, z + d[2] * k0 * step];
    }
    for (const q of pts) [q.x, q.y, q.z] = [q.x - zero.x + at.x, q.y - zero.y + at.y, Math.max(-4, q.z - zero.z + at.z)];
    return pts;
  };
  const RISE = 0.8;

  /* ---------------------------------------------------------------------------- drawing */

  const dark = sheet(2, 2);
  const g = dark.getContext("2d")!;
  let dry = false;
  const fresh = () => {
    dry = true;
    run.wake();
    if (mode === "rest") draw();
  };
  let dirty: number[] | null = null;
  const draw = () => {
    if (!dry || !el.offsetWidth) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (w !== el.offsetWidth || k !== dpr) {
      [w, k] = [el.offsetWidth, dpr];
      [el.width, el.height] = [w * k, el.offsetHeight * k];
      dirty = null;
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    if (dirty) c.clearRect(...(dirty as [number, number, number, number]));
    dirty = null;
    if (seen < 0.01) return;
    const pts = shape();
    const [ox, oy] = [w / 2, 300];
    const step = LONG / N;
    const box = [1e4, 1e4, -1e4, -1e4];
    const hold = (x: number, y: number, r: number) => ((box[0] = Math.min(box[0], x - r)), (box[1] = Math.min(box[1], y - r)), (box[2] = Math.max(box[2], x + r)), (box[3] = Math.max(box[3], y + r)));
    const [sx, sy] = [art.width / LONG, art.height / TALL];
    for (let i = 0; i < N; i++) {
      const q = pts[i];
      const [X, Y] = [ox + q.x, oy + q.y - q.z * RISE];
      const [ax, ay, bx, by] = [q.dx, q.dy - q.dz * RISE, q.wx, q.wy - q.wz * RISE];
      c.setTransform(ax * k, ay * k, bx * k, by * k, (X - bx * MID) * k, (Y - by * MID) * k);
      c.drawImage(art, i * step * sx, 0, (step + 0.7) * sx, art.height, 0, 0, step + 0.7, TALL);
      hold(X, Y, 100);
      hold(ox + q.x + q.z * 0.34, oy + q.y + q.z * 0.12, 100 + q.z * 0.12);
    }
    // Which way up each strip is, to the lamp.
    c.globalCompositeOperation = "source-atop";
    for (let i = 0; i < N; i++) {
      const q = pts[i];
      const lit = Math.abs(q.n[0] * -0.42 + q.n[1] * -0.4 + q.n[2] * 0.81) - 0.81;
      if (Math.abs(lit) < 0.012) continue;
      const [ax, ay, bx, by] = [q.dx, q.dy - q.dz * RISE, q.wx, q.wy - q.wz * RISE];
      c.setTransform(ax * k, ay * k, bx * k, by * k, (ox + q.x - bx * MID) * k, (oy + q.y - q.z * RISE - by * MID) * k);
      c.fillStyle = lit < 0 ? `rgb(58 40 34 / ${Math.min(0.4, -lit * 0.6)})` : `rgb(255 250 236 / ${Math.min(0.3, lit * 1.2)})`;
      c.fillRect(0, 0, step + 0.25, TALL);
    }
    // And what it does to the table. The higher it goes the further off its shadow is, and the less it's a shadow of anything.
    c.globalCompositeOperation = "destination-over";
    const D = 0.5;
    const [dw, dh] = [680, 680];
    if (dark.width !== dw * D) [dark.width, dark.height] = [dw * D, dh * D];
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, dark.width, dark.height);
    const m = pts[N >> 1];
    const [mx, my] = [m.x + Math.max(0, m.z) * 0.34, m.y + Math.max(0, m.z) * 0.12];
    for (let i = 0; i < N; i++) {
      const q = pts[i];
      const h = Math.max(0, q.z);
      const flat = Math.max(1, 0.14 / Math.hypot(q.wx, q.wy));
      const [wx, wy] = [q.wx * flat, q.wy * flat];
      const [X, Y] = [dw / 2 + q.x + h * 0.34 - mx, dh / 2 + q.y + h * 0.12 - my];
      g.setTransform(q.dx * D, q.dy * D, wx * D, wy * D, (X - wx * MID) * D, (Y - wy * MID) * D);
      g.drawImage(art, i * step * sx, 0, (step + 1.2) * sx, art.height, 0, 0, step + 1.2, TALL);
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    const high = sat(at.z / 420);
    // One close in where it's touching, and one that's just the light not getting there.
    for (const [blur, a, dx, dy] of [[5 + at.z * 0.03, 0.62 * sat(1 - at.z / 60), 2, 4], [14 + at.z * 0.045, mix(0.62, 0.46, high), 5, 12]]) {
      if (a < 0.02) continue;
      c.shadowColor = `rgb(0 0 0 / ${a})`;
      c.shadowBlur = blur * k;
      c.shadowOffsetX = 9000;
      c.drawImage(dark, (ox + mx - dw / 2 + dx) * k - 9000, (oy + my - dh / 2 + dy) * k, dw * k, dh * k);
    }
    c.shadowColor = "transparent";
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    c.setTransform(k, 0, 0, k, 0, 0);
    for (const f of fluff) {
      const [X, Y] = [ox + f.x, oy + f.y - f.z * RISE];
      const a = sat(f.t * 8) * sat((f.z + 4) / 30) * 0.8;
      hold(X, Y, 16);
      c.strokeStyle = `rgb(248 243 230 / ${a})`;
      c.lineWidth = 0.55;
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const g = f.a + (i - 2.5) * 0.34 + (hash(f.n, i) - 0.5) * 0.3;
        c.moveTo(X, Y);
        c.quadraticCurveTo(X + Math.cos(g) * f.s * 0.6, Y + Math.sin(g) * f.s * 0.6 - 1, X + Math.cos(g + 0.5) * f.s, Y + Math.sin(g + 0.5) * f.s);
      }
      c.stroke();
    }
    const [x0, y0] = [Math.floor(box[0] * k), Math.floor(box[1] * k)];
    dirty = [x0, y0, Math.ceil(box[2] * k) - x0, Math.ceil(box[3] * k) - y0];
    el.style.opacity = `${seen}`;
    // The bit you can get hold of goes where it goes, so it can be caught.
    const [a, b] = [pts[4], pts[N - 5]];
    const [A, B] = [[ox + a.x, oy + a.y - a.z * RISE], [ox + b.x, oy + b.y - b.z * RISE]];
    grip.style.width = `${Math.hypot(B[0] - A[0], B[1] - A[1])}px`;
    grip.style.transform = `translate(${A[0]}px, ${A[1]}px) rotate(${Math.atan2(B[1] - A[1], B[0] - A[0])}rad) translateY(-50%)`;
  };

  /* ----------------------------------------------------------------------------- moving */

  /** Changes which bit of it we're talking about, without it going anywhere. */
  const hang = (to: number) => {
    const p = shape();
    const q = p[Math.round((to / LONG) * N)];
    [at.x, at.y, at.z] = [q.x, q.y, Math.max(0, q.z)];
    pivot = to;
  };
  const drop = (f: Partial<Fall> = {}) => {
    if (pivot !== LONG / 2) hang(LONG / 2);
    h0 = home();
    const far = Math.hypot(h0.x - at.x, h0.y - at.y);
    const high = Math.max(at.z, Math.min(170, 26 + far * 0.34));
    // The short way round.
    const to = h0.a * RAD;
    yaw.x = to + Math.atan2(Math.sin(yaw.x - to), Math.cos(yaw.x - to));
    pitch.x = Math.atan2(Math.sin(pitch.x), Math.cos(pitch.x));
    fall = { t: 0, x: at.x, y: at.y, z: at.z, up: 0.5, high, long: Math.max(1.3, Math.min(4.6, high / 118 + far / 900)), side: h0.x < at.x ? -1 : 1, vx: 0, vy: 0, turns: 0, flips: 0, swing: Math.min(118, high * 0.62), off: yaw.x - to, phase: 0, p: 0, ...f };
    mode = "fall";
    run.wake();
  };
  const settle = () => {
    h0 = home();
    [at.x, at.y, at.z] = [h0.x, h0.y, 0];
    pivot = LONG / 2;
    tumble = 0;
    Object.assign(yaw, spring(h0.a * RAD));
    for (const s of [pitch, roll, bend, sag]) [s.x, s.v] = [0, 0];
    mode = "rest";
    fall = null;
  };
  const puff = (n: number) => {
    for (let i = 0; i < n; i++) fluff.push({ x: at.x + (Math.random() - 0.5) * 130, y: at.y + (Math.random() - 0.5) * 40, z: at.z + 10, vx: (Math.random() - 0.6) * 300, vy: (Math.random() - 0.5) * 160, vz: 260 + Math.random() * 520, a: Math.random() * TAU, s: 4 + Math.random() * 6, t: 0, n: Math.floor(Math.random() * 999) });
  };

  const frame = (_: number, dt: number) => {
    since += dt;
    if (hidden() && mode === "fall" && !fall?.turns) settle();
    seen += ((hidden() ? 0 : 1) - seen) * Math.min(1, dt * 9);
    if (Math.abs((hidden() ? 0 : 1) - seen) < 0.01) seen = hidden() ? 0 : 1;
    if (mode === "held") {
      const to = ghost ? haunt() : hand;
      const [px, py] = [at.x, at.y];
      const quick = 1 - Math.exp(-dt * (ghost ? 9 : 34));
      at.x += (to.x - at.x) * quick;
      at.y += (to.y - at.y) * quick;
      at.z += ((ghost === "leviosa" ? 118 + Math.sin(since * 1.9) * 22 : touching || ghost ? 0 : 13) - at.z) * Math.min(1, dt * (ghost === "leviosa" ? 2.4 : 22));
      const [vx, vy] = [(at.x - px) / dt, (at.y - py) / dt];
      // You've got the end that writes. The rest of it's in the air, so it's always a bit behind.
      const lean = ghost === "leviosa" ? -0.1 + Math.sin(since * 1.1) * 0.16 : -0.98 - Math.max(-0.5, Math.min(0.5, vx * 0.00045));
      const near = yaw.x + Math.atan2(Math.sin(lean - yaw.x), Math.cos(lean - yaw.x));
      pull(yaw, near, 13, 0.62, dt);
      pull(pitch, ghost === "leviosa" ? Math.sin(since * 1.5) * 0.2 : 0.56, 11, 0.6, dt);
      pull(roll, ghost === "leviosa" ? Math.sin(since * 1.23 + 1) * 0.42 : Math.max(-0.7, Math.min(0.7, vx * 0.0008)), 9, 0.5, dt);
      // Across the shaft is what bends it. Along it, there's nothing for the air to get hold of.
      const across = -Math.sin(yaw.x) * vx + Math.cos(yaw.x) * vy;
      pull(sag, Math.max(-1.05, Math.min(1.05, -across * 0.0011)), 15, 0.34, dt);
      pull(bend, ghost === "leviosa" ? 0.16 + Math.sin(since * 1.5 - 0.9) * 0.2 : Math.min(0.5, 0.1 + Math.hypot(vx, vy) * 0.0003), 12, 0.4, dt);
      // Dragging it: it doesn't touch the paper till you've got to where you're going.
      if (!ghost && !stuck) {
        const over = o.over(at.x, at.y);
        slow = over && Math.hypot(vx, vy) < 130 ? slow + dt : 0;
        if (slow > 0.07) touching = true;
        if (!over) touching = false;
      }
      if (!ghost && touching && Math.hypot(at.x - was.x, at.y - was.y) > 0.8) {
        was = { x: at.x, y: at.y };
        o.nib(at.x, at.y);
      }
      if (ghost === "leviosa" && since > 5.6) (ghost = null), drop();
      if (ghost === "accio" && since > 1.75) (ghost = null), drop();
    } else if (mode === "fall" && fall) {
      const f = fall;
      f.t += dt;
      const u = f.t;
      // Up: it's thrown hard, and the air stops it almost at once.
      const rise = 1 - Math.exp(-u * (f.turns ? 5.2 : 3.4));
      const thrown = 1 - Math.exp(-u * 3.6);
      const [sx, sy] = [f.x + f.vx * thrown, f.y + f.vy * thrown];
      const begun = soft((u - f.up * 0.4) / 0.9);
      // Down: quickest through the middle of each swing, and at the ends it nearly stops.
      const beat = 2.72 - 0.35 * f.p;
      f.phase += beat * dt * begun;
      const cos = Math.cos(f.phase);
      if (u > f.up) f.p = Math.min(1, f.p + (dt / f.long) * (0.42 + 1.16 * cos * cos) * soft((u - f.up) / 0.6));
      const left = sat((1 - f.p) / 0.55) ** 0.8;
      const wide = f.swing * begun * left;
      const sin = Math.sin(f.phase) * f.side;
      const go = soft(f.p * 0.96 + 0.04 * f.p);
      const d = -0.2 + f.p * 0.5;
      at.x = mix(sx, h0.x, go) + Math.cos(d) * sin * wide + cos * Math.sin(d) * wide * 0.2;
      at.y = mix(sy, h0.y, go) + Math.sin(d) * sin * wide * 0.7;
      at.z = Math.max(0, mix(f.z, f.high, rise) * (1 - f.p) + sin * sin * 34 * (wide / 118) * (1 - f.p * 0.5));
      // It hangs under the swing like something on a string: the high side's always the outside.
      const over = 0.74 * begun * left ** 0.7 * Math.sin(f.phase - 0.32) * f.side;
      const spun = Math.exp(-u * 1.75);
      const to = h0.a * RAD + (f.off - f.turns * TAU) * spun + Math.sin(f.phase * 0.5 + 0.4) * 0.42 * begun * left;
      tumble = f.flips * TAU * Math.exp(-u * 2.3);
      const [ta, tb] = [Math.cos(d), Math.sin(d)];
      const [ca, sa] = [Math.cos(yaw.x), Math.sin(yaw.x)];
      const down = f.p > 0.86 ? 0.15 * sat((f.p - 0.86) / 0.05) * sat((1 - f.p) / 0.02) : 0;
      if (f.turns && u < 1.5) {
        yaw.v = (to - yaw.x) / dt;
        yaw.x = to;
      } else pull(yaw, to, 7, 0.8, dt);
      pull(pitch, over * (ta * ca + tb * sa) + down, f.p > 0.97 ? 13 : 8, f.p > 0.97 ? 0.28 : 0.6, dt);
      pull(roll, over * (ta * -sa + tb * ca) * 1.15 + Math.sin(u * 1.7) * 0.2 * begun * left, 8, 0.5, dt);
      // Falling bends the light end up, and stopping lets it go.
      pull(bend, (0.1 + 0.42 * cos * cos) * begun * left + 0.5 * spun * (f.turns ? 1 : 0), 10, 0.34, dt);
      pull(sag, 0.3 * Math.cos(f.phase - 0.7) * -f.side * begun * left + (f.turns ? 0.75 * spun : 0), 9, 0.36, dt);
      if (f.p >= 1) {
        if (at.z === 0 && pitch.x < 0) [pitch.x, pitch.v] = [0, Math.abs(pitch.v) * 0.36];
        const loud = Math.abs(pitch.v) + Math.abs(roll.v) + Math.abs(bend.v) + Math.abs(sag.v) + Math.abs(pitch.x) + Math.abs(roll.x) + Math.abs(bend.x) + Math.abs(yaw.x - h0.a * RAD) * 4;
        if (loud < 0.03) settle();
      }
    } else {
      // Lying there. It'll ruffle if you go past it.
      pull(pitch, hover * 0.09, 9, 0.4, dt);
      pull(bend, hover * 0.2, 9, 0.3, dt);
      pull(sag, 0, 8, 0.22, dt);
    }
    for (let i = fluff.length; i--; ) {
      const f = fluff[i];
      f.t += dt;
      const drag = Math.exp(-dt * 4.2);
      [f.vx, f.vy, f.vz] = [f.vx * drag, f.vy * drag, (f.vz + 34) * drag - 34];
      f.x += (f.vx + Math.sin(f.t * 2.3 + f.n) * 26) * dt;
      f.y += f.vy * dt;
      f.z += f.vz * dt;
      f.a += Math.sin(f.t * 1.9 + f.n) * dt * 1.6;
      if (f.z < 0) fluff.splice(i, 1);
    }
    draw();
    const quiet = Math.abs(bend.v) + Math.abs(sag.v) + Math.abs(pitch.v) < 0.01 && Math.abs(bend.x - hover * 0.2) + Math.abs(sag.x) < 0.004;
    return !(mode === "rest" && quiet && !fluff.length && seen === (hidden() ? 0 : 1));
  };
  const run = loop(book, frame);

  /** Nobody's holding it. For the ones where that's the point. */
  const haunt = () => {
    if (ghost === "leviosa") return { x: -150 + Math.sin(since * 0.8) * 30, y: 455 + Math.sin(since * 1.3) * 10 };
    const s = sat((since - 0.45) / 1.1);
    return { x: 74 + s * 96 + Math.sin(since * 21) * 5, y: 178 + Math.cos(since * 21) * 7 * sat(s * 6) };
  };

  /* ------------------------------------------------------------------------------ hands */

  const spot = (e: PointerEvent) => {
    const b = el.getBoundingClientRect();
    return { x: e.clientX - b.left - b.width / 2, y: e.clientY - b.top - 300 };
  };
  let press = 0;
  let from = { x: 0, y: 0 };
  const take = (e: PointerEvent) => {
    ghost = null;
    fall = null;
    hang(NIB);
    tumble = 0;
    hand = from = spot(e);
    press = performance.now();
    mode = "held";
    touching = stuck = false;
    hush(2600, 0.02, 0.12);
    run.wake();
  };
  const down = (e: PointerEvent) => {
    if (e.button || hidden() || stuck) return;
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    grip.dataset.held = "";
    take(e);
  };
  const move = (e: PointerEvent) => {
    if (mode === "held" && !ghost && !stuck) {
      const to = spot(e);
      if (Math.hypot(to.x - hand.x, to.y - hand.y) > 1) hand = to;
      run.wake();
    } else if (mode === "rest" && !still) {
      const push = Math.max(-14, Math.min(14, -Math.sin(yaw.x) * e.movementX + Math.cos(yaw.x) * e.movementY));
      sag.v += push * 0.07;
      bend.v += Math.abs(push) * 0.05;
      run.wake();
    }
  };
  const off = () => {
    stuck = touching = false;
    delete book.dataset.quill;
    delete grip.dataset.held;
    o.lift();
    if (still) return void (settle(), run.wake());
    drop();
  };
  const up = (e: PointerEvent) => {
    if (mode !== "held" || ghost || stuck) return;
    // Only pressed it, so it's in your hand now. Press on the page to write, and anywhere else to let go.
    if (e.type === "pointerup" && e.pointerType === "mouse" && performance.now() - press < 320 && Math.hypot(hand.x - from.x, hand.y - from.y) < 8) {
      stuck = true;
      book.dataset.quill = "";
      return;
    }
    off();
  };
  const everywhere = (e: PointerEvent) => {
    if (!stuck) return;
    const to = spot(e);
    if (e.type === "pointermove") {
      hand = to;
      // Gone off with it. It knows where it lives.
      if (Math.abs(to.x) > 520 || to.y < -190 || to.y > 700) return off();
    } else if (e.type === "pointerdown") {
      e.preventDefault();
      e.stopPropagation();
      if (!o.over(to.x, to.y)) return off();
      hand = to;
      touching = true;
    } else {
      touching = false;
      o.lift();
    }
    run.wake();
  };
  const quit = (e: KeyboardEvent) => stuck && e.key === "Escape" && off();
  for (const n of ["pointermove", "pointerdown", "pointerup"] as const) addEventListener(n, everywhere, true);
  addEventListener("keydown", quit);
  const flick = () => drop({ high: 190, turns: 1, vx: -30, long: 2.3, swing: 92 });
  const key = (e: MouseEvent) => {
    if (e.detail || still || mode !== "rest") return;
    flick();
    puff(3);
  };
  const enter = () => ((hover = still ? 0 : 1), run.wake());
  const leave = () => ((hover = 0), run.wake());
  grip.addEventListener("pointerdown", down);
  grip.addEventListener("pointermove", move);
  grip.addEventListener("pointerup", up);
  grip.addEventListener("pointercancel", up);
  grip.addEventListener("pointerenter", enter);
  grip.addEventListener("pointerleave", leave);
  grip.addEventListener("click", key);
  const wide = () => (mode === "rest" && settle(), run.wake());
  addEventListener("resize", wide);

  return {
    fresh,
    off: () => ({ x: at.x, y: at.y }),
    /** Expelliarmus. */
    toss: () => {
      if (hidden()) return;
      drop({ high: 470, turns: 3, flips: 1, vx: -96, vy: -34, up: 0.62, long: 3.9, swing: 132, side: 1 });
      puff(11);
      hush(700, 0.05, 0.9);
      window.setTimeout(() => hush(900, 0.015, 2.4), 900);
    },
    act: (what) => {
      if (what === null) {
        if (mode === "held" && !ghost) return off();
        h0 = home();
        // The book's been opened, or shut, and it's in the way.
        if (still || hidden()) settle();
        else if (Math.hypot(at.x - h0.x, at.y - h0.y) > 4) drop({ long: 1.15, up: 0.1, swing: 30, high: Math.max(at.z, 74) });
        return run.wake();
      }
      if (still || hidden()) return;
      if (what === "accio") hang(NIB);
      ghost = what;
      since = 0;
      fall = null;
      mode = "held";
      run.wake();
    },
    stop: () => {
      run.stop();
      removeEventListener("resize", wide);
      for (const n of ["pointermove", "pointerdown", "pointerup"] as const) removeEventListener(n, everywhere, true);
      removeEventListener("keydown", quit);
      for (const [n, f] of [["pointerdown", down], ["pointermove", move], ["pointerup", up], ["pointercancel", up], ["pointerenter", enter], ["pointerleave", leave], ["click", key]] as const) grip.removeEventListener(n, f as EventListener);
    },
  };
}
