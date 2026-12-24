import { useEffect, useRef, useState } from "react";
import { drawBird, drawFluff, PLUMAGE } from "@/components/hedwig-at-home-bird";
import { Pigeon } from "@/components/hedwig-at-home-life";
import { sounds } from "@/components/hedwig-at-home-sound";
import { fbm, hash, line, sat } from "./eve";
import { glow, sheet, TAU, type C } from "./light";
import { Powder } from "./powder";
import { air, calm, hush, loop, ping, state } from "./store";

/* Where the snow's been going. It's the pigeon from the other page: it's had the night off, and it's asleep in it.
   There's a school with a motto about this. */

const [H, K] = [400, 2];
/** How tall it stands, the square it's drawn in, and where its feet are in that. */
const [BIG, FRAME, STAND] = [124, 330, 236];
const FLOOR = 272;
const WAY = 26;

type Spark = { x: number; y: number; vx: number; vy: number; s: number; age: number; life: number; p: number; smoke: boolean };

/** Lit from up where the lights are, blue where it's deep. Somebody's written in it with one finger. */
function paintSnow(w: number, top: (x: number) => number) {
  const el = sheet(w * K, (H - FLOOR + 70) * K);
  const g = el.getContext("2d")!;
  const px = g.createImageData(el.width, el.height);
  const from = FLOOR - 70;
  const mid = w / 2;
  // Two drifts, one in front of the other.
  const front = (x: number) => FLOOR + 30 - (fbm(x / 260 + 40, 5.5) - 0.5) * 44 + 10 * Math.exp(-(((x - mid) / 260) ** 2));
  const soft = (v: number) => v * v * (3 - 2 * v);
  for (let x = 0; x < el.width; x++) {
    const X = x / K;
    const back = top(X);
    const near = front(X);
    const warm = Math.exp(-(((X - mid) / 460) ** 2));
    const roll = (fbm(X / 150 + 12, 1.4) - 0.5) * 0.22;
    for (let y = 0; y < el.height; y++) {
      const Y = y / K + from;
      if (Y - back < -34) continue;
      const lower = Y > near;
      const d = Math.max(0, Y - (lower ? near : back));
      // Bright along the top, and it goes off into blue. The one in front throws a bit of light on the one behind.
      let l = lower ? 0.9 - soft(sat(d / 92)) * 0.72 : 0.98 - soft(sat(d / 74)) * 0.5;
      l += roll * sat(d / 30) + (hash(x, y) - 0.5) * 0.028;
      if (d < 40) l += (fbm(X / 3.2, Y / 3.2) - 0.5) * 0.05 * (1 - d / 40);
      if (lower) l += sat(1 - d / 2.4) * 0.07;
      if (hash(x * 3 + 1, y * 7) > 0.9986) l += 0.3 * sat(1 - d / 50);
      const v = sat(l);
      const i = (y * el.width + x) * 4;
      px.data[i] = 24 + (214 + warm * 16) * v ** 1.12;
      px.data[i + 1] = 24 + (212 + warm * 6) * v ** 1.08;
      px.data[i + 2] = 42 + (198 - warm * 16) * v ** 0.86;
      px.data[i + 3] = 255;
    }
  }
  g.putImageData(px, 0, 0);
  // It goes in, so the far side of every stroke's in the light and the near side isn't.
  g.setTransform(K, 0, 0, K, 0, -from * K);
  g.textAlign = "center";
  const small = w < 620;
  g.font = `${small ? 20 : 25}px "Fell SC"`;
  g.letterSpacing = "1.2px";
  (small ? ["Columba dormiens", "nunquam titillanda"] : ["Columba dormiens nunquam titillanda"]).forEach((words, i) => {
    const y = FLOOR + 72 + i * 23;
    for (const [dy, colour] of [[1.3, "rgb(255 246 230 / 0.5)"], [-0.8, "rgb(18 16 34 / 0.6)"], [0, "rgb(52 52 82 / 0.95)"]] as const) {
      g.fillStyle = colour;
      g.fillText(words, mid, y + dy);
    }
  });
  return el;
}

export function Sleeper() {
  const ref = useRef<HTMLCanvasElement>(null);
  const tickle = useRef<(much: number) => void>(() => {});
  const [told, setTold] = useState(0);
  useEffect(() => {
    const el = ref.current!;
    const c = el.getContext("2d")!;
    const still = calm();
    const bird = sheet(FRAME * K, FRAME * K);
    const b = bird.getContext("2d")!;
    const powder = new Powder();
    let [w, gone] = [0, false];
    let ground: HTMLCanvasElement | null = null;
    /** How much has melted, every four pixels. It fills in again. */
    let melt = new Float32Array(1);
    let sparks: Spark[] = [];
    let [itch, light, drawn, clock, hot] = [0, 0, 0, 0, 0];
    let choo = false;
    const zs: { t: number; n: number }[] = [];
    let nextZ = 0.4;
    const nap = (t: number) => ({ name: "nap" as const, t, long: 1e9, from: 0, to: 0 });
    const pigeon = new Pigeon(BIG, (cue, much = 1) => {
      if (!state.sound || cue === "flap") return;
      if (cue === "land") sounds.drop();
      else sounds[cue](0.8 * much);
    });
    pigeon.post = 0;
    pigeon.act = nap(4000);
    const top = (x: number) => FLOOR - (fbm(x / 210 + 3, 2.2) - 0.5) * 46 - (fbm(x / 60, 8.1) - 0.5) * 9 - 15 * Math.exp(-(((x - w / 2) / 120) ** 2));
    const lie = (x: number) => {
      const f = x / 4;
      const i = Math.floor(f);
      const [p, q] = [melt[i] ?? 0, melt[i + 1] ?? 0];
      return top(x) + p + (q - p) * (f - i);
    };
    const size = () => {
      const now = document.documentElement.clientWidth;
      if (now === w) return;
      w = now;
      ground = null;
      line(() => {
        if (gone) return;
        [el.width, el.height] = [w * K, H * K];
        melt = new Float32Array(Math.ceil(w / 4) + 2);
        void document.fonts.load('25px "Fell SC"').then(() => {
          if (gone) return;
          ground = paintSnow(w, top);
          el.dataset.up = "";
          run.wake();
        });
      }, el);
    };
    /** Out of the front of it, and a bit downwards, like anybody. */
    const beak = () => ({ x: w / 2 + BIG * 0.5, y: top(w / 2) - BIG * 0.5 });
    const fire = (dt: number) => {
      const { x, y } = beak();
      for (let i = 0; i < 340 * dt; i++) {
        const [v, a] = [330 + Math.random() * 270, WAY / 57.3 + (Math.random() - 0.5) * 0.42];
        sparks.push({ x: x + Math.random() * 6, y: y + (Math.random() - 0.5) * 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: 7 + Math.random() * 9, age: 0, life: 0.26 + Math.random() * 0.3, p: Math.random() * 7, smoke: false });
      }
      light = 1;
      for (let i = 0; i < melt.length; i++) {
        const far = (i * 4 - x - 82) / 66;
        if (Math.abs(far) < 1) melt[i] = Math.min(30, melt[i] + (1 - far * far) ** 1.5 * 78 * dt);
      }
    };
    tickle.current = (much) => {
      if (still) return much > 0.1 ? setTold((n) => n + 1) : undefined;
      if (!ground || pigeon.act?.name !== "nap") return;
      itch = Math.min(1.1, itch + much);
      run.wake();
    };
    const run = loop(el, (now, dt) => {
      if (!ground) return false;
      clock += dt;
      // It's fast asleep, as far as it knows nobody's there.
      const step = still ? 16 : dt * 1000;
      for (let i = still ? 0 : 89; i < 89; i++) {
        pigeon.begin(step);
        pigeon.idle(step, { px: 1e6, py: 1e6, fast: 0, on: false, keen: false, pressed: 0, mood: "about", room: [0, 0] });
        pigeon.end(step);
      }
      pigeon.begin(step);
      pigeon.idle(step, { px: 1e6, py: 1e6, fast: 0, on: false, keen: false, pressed: 0, mood: "about", room: [0, 0] });
      if (pigeon.act?.name === "nap") {
        itch = Math.max(0, itch - dt * 0.22);
        const k = sat(itch);
        // First the tail goes, then a shiver all the way up, then its face.
        pigeon.quick.wag += Math.sin(clock * 31) * 0.3 * k;
        pigeon.quick.tilt += Math.sin(clock * 47) * 0.075 * k ** 1.5;
        pigeon.quick.nod += Math.sin(clock * 39) * 0.05 * k ** 2;
        pigeon.pose.puff += k * 0.7;
        if (itch >= 1) {
          itch = 0;
          choo = false;
          pigeon.act = { name: "sneeze", t: 0, long: 3300, from: 0, to: 0 };
        }
      } else if (pigeon.act?.name === "sneeze") {
        const t = pigeon.act.t;
        if (t > 1360 && !choo) {
          choo = true;
          hot = 0.42;
          hush(300, 0.34, 0.75);
          hush(1500, 0.12, 0.5, 0.03);
          setTold((n) => n + 1);
        }
      } else if (!still) {
        // Whoever that was, they've gone.
        pigeon.act = nap(0);
        nextZ = 4.2;
      }
      if (hot > 0) {
        hot -= dt;
        fire(dt);
        if (hot <= 0) {
          const { x } = beak();
          for (let i = 0; i < 16; i++) sparks.push({ x: x + 30 + Math.random() * 110, y: lie(x + 80) - 4, vx: (Math.random() - 0.5) * 22, vy: -18 - Math.random() * 34, s: 16 + Math.random() * 18, age: -Math.random() * 0.5, life: 1.6 + Math.random() * 1.6, p: Math.random() * 7, smoke: true });
          hush(3800, 0.06, 1.3);
        }
      }
      pigeon.end(step);
      light = Math.max(0, light - dt * 2.4);
      for (let i = 0; i < melt.length; i++) if (melt[i]) melt[i] = Math.max(0, melt[i] - dt * 1.1);
      for (const s of sparks) {
        s.age += dt;
        if (s.age < 0) continue;
        if (s.smoke) {
          s.vx += (air.wind * 20 - s.vx) * 0.8 * dt;
          s.vy *= 1 - 0.35 * dt;
        } else {
          s.vx *= 1 - 2.1 * dt;
          s.vy += (-150 - s.vy * 1.6) * dt;
          const floor = lie(s.x) - 3;
          if (s.y > floor) [s.y, s.vy] = [floor, -Math.abs(s.vy) * 0.2];
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }
      sparks = sparks.filter((s) => s.age < s.life);
      if ((nextZ -= dt) < 0 && pigeon.act?.name === "nap" && pigeon.act.t > 3600 && itch < 0.15) {
        nextZ = 1.5;
        zs.push({ t: 0, n: zs.length });
        if (zs.length > 5) zs.shift();
      }
      for (const z of zs) z.t += dt * (pigeon.act?.name === "nap" ? 1 : 7);
      powder.step(dt);
      if (now - drawn > 30 || light || sparks.length || pigeon.stirring || still) {
        drawn = now;
        paint(c);
      }
      return !still;
    });
    const paint = (c: C) => {
      const mid = w / 2;
      const y = top(mid) + 11;
      c.setTransform(K, 0, 0, K, 0, 0);
      c.clearRect(0, 0, w, H);
      // The bird, and then the snow it's in.
      b.setTransform(1, 0, 0, 1, 0, 0);
      b.clearRect(0, 0, bird.width, bird.height);
      drawBird(b, PLUMAGE.blue, [pigeon.shown, ...pigeon.blur], bird.width, bird.width / 2, STAND * K, BIG * K, { ground: "#cfd0e0" });
      drawFluff(b, PLUMAGE.blue, pigeon.fluff, (f) => [(f.x - pigeon.body.x + FRAME / 2) * K, (f.y - pigeon.body.y + STAND) * K], K);
      c.drawImage(bird, mid + pigeon.body.x - FRAME / 2, y + pigeon.body.y - STAND, FRAME, FRAME);
      c.save();
      c.beginPath();
      c.moveTo(0, H);
      for (let x = 0; x <= w + 4; x += 4) c.lineTo(x, lie(x));
      c.lineTo(w, H);
      c.closePath();
      c.save();
      c.clip();
      c.drawImage(ground!, 0, FLOOR - 70, w, H - FLOOR + 70);
      // It's been sat there long enough to have a shadow, and a dent.
      const s = c.createRadialGradient(mid - 4, y + 2, 0, mid - 4, y + 2, 62);
      s.addColorStop(0, "rgb(24 22 44 / 0.62)");
      s.addColorStop(0.5, "rgb(24 22 44 / 0.24)");
      s.addColorStop(1, "rgb(24 22 44 / 0)");
      c.save();
      c.translate(0, y * 0.74);
      c.scale(1, 0.26);
      c.fillStyle = s;
      c.fillRect(mid - 80, y - 80, 160, 170);
      c.restore();
      // Wet, and a bit singed, wherever it's been got at.
      for (let i = 0; i < melt.length; i++) {
        if (melt[i] < 0.4) continue;
        for (const x of [i * 4, i * 4 + 2]) {
          const [y0, k] = [lie(x), sat(melt[i] / 26)];
          const g = c.createLinearGradient(0, y0, 0, y0 + 8 + k * 26);
          g.addColorStop(0, `rgb(62 42 48 / ${0.62 * k})`);
          g.addColorStop(0.3, `rgb(74 58 74 / ${0.34 * k})`);
          g.addColorStop(1, "rgb(90 80 110 / 0)");
          c.fillStyle = g;
          c.fillRect(x, y0 - 2, 2, 40);
        }
      }
      if (light > 0.01) {
        c.globalCompositeOperation = "lighter";
        glow(c, beak().x + 78, FLOOR - 4, 250, "255 128 36", 0.8 * light, 0.24);
      }
      c.restore();
      c.strokeStyle = "rgb(255 250 240 / 0.6)";
      c.lineWidth = 1;
      c.beginPath();
      for (let x = 0; x <= w + 4; x += 4) x ? c.lineTo(x, lie(x) + 0.4) : c.moveTo(x, lie(x) + 0.4);
      c.stroke();
      c.restore();
      c.save();
      c.fillStyle = "#cdbd9f";
      for (const z of zs) {
        const u = z.t / 4.2;
        if (u >= 1) continue;
        c.save();
        c.globalAlpha = sat(u * 7) * (1 - u) ** 1.2;
        c.translate(mid + 34 + u * 34 + Math.sin(z.t * 1.7) * 6, y - 84 - u * 82);
        c.rotate(-0.16 + Math.sin(z.t * 1.3) * 0.14);
        c.font = `${17 + u * 17}px "Fell"`;
        c.fillText("z", 0, 0);
        c.restore();
      }
      c.restore();
      for (const s of sparks) {
        if (s.age < 0) continue;
        const u = s.age / s.life;
        c.save();
        if (s.smoke) glow(c, s.x + Math.sin(s.age * 2 + s.p) * 5, s.y, s.s * (0.7 + u * 1.5), "214 210 222", 0.26 * sat(u * 5) * (1 - u), 0.26);
        else {
          c.globalCompositeOperation = "lighter";
          const rgb = u < 0.18 ? "255 244 200" : u < 0.42 ? "255 190 74" : u < 0.72 ? "255 104 26" : "170 34 14";
          glow(c, s.x, s.y, s.s * (0.6 + u * 1.5), rgb, 0.62 * (1 - u) ** 0.7, 0.42);
          if (s.p > 5.8) {
            c.fillStyle = `rgb(255 220 140 / ${1 - u})`;
            c.beginPath();
            c.arc(s.x + Math.sin(s.p * 9) * 16, s.y - u * 26, 1, 0, TAU);
            c.fill();
          }
        }
        c.restore();
      }
      if (light > 0.01) {
        c.save();
        c.globalCompositeOperation = "lighter";
        glow(c, beak().x + 20, beak().y + 10, 170, "255 150 60", 0.42 * light, 0.2);
        c.restore();
      }
      powder.draw(c);
    };
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (io.disconnect(), size(), addEventListener("resize", size)), { rootMargin: "1200px" });
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      removeEventListener("resize", size);
      run.stop();
    };
  }, []);
  return (
    <div className="eve-sleeper">
      <canvas ref={ref} aria-hidden />
      <button
        type="button"
        aria-label="A sleeping pigeon. Never tickle it"
        onPointerMove={(e) => tickle.current(Math.min(0.05, Math.hypot(e.movementX, e.movementY) * 0.0016))}
        onClick={() => {
          ping(1900, 0.008, 0.06);
          tickle.current(0.4);
        }}
      />
      <p role="status" data-told={told || undefined}>
        {told ? <span key={told}>{["It’s Latin for “never tickle a sleeping pigeon”", "It’s still Latin for that", "Bless you"][(told - 1) % 3]}</span> : null}
      </p>
    </div>
  );
}
