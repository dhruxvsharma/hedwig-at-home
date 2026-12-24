import { useEffect, useRef, useState } from "react";
import { drawBird, PLUMAGE, REST } from "@/components/hedwig-at-home-bird";
import { paintDesk } from "./desk";
import { fbm, hash, line as queue, sat, useCanvas } from "./eve";
import { gran, skates, treads, type Look, wardrobe, type Wardrobe } from "./dress";
import { ease, glow, mix, out, sheet, TAU } from "./light";
import { paper } from "./paper";
import { bez, BH, type Box, BW, loose, parcel, rope, shape, sight, type Wraps, wraps } from "./parcel";
import { air, calm, find, hush, loop, ping } from "./store";
import { presents, TH, TW } from "./trimmings";
import { type Charm, FAT, LONG, read, SHAPES, trace, wand } from "./wand";

/* Charms, first year. There's a wand, a parcel, and four things you can do to it. */

const GIFTS: { it: keyof ReturnType<typeof presents> | "pigeon" | "parcel"; says: string }[] = [
  { it: "pigeon", says: "It’s an owl! No. No, it’s the one you’ve got at home." },
  { it: "jumper", says: "A jumper, with a letter on it. It isn’t your letter." },
  { it: "sock", says: "A sock. The other one’s with an elf." },
  { it: "biscuit", says: "An owl. It’s ginger, it’s crunchy, and it doesn’t deliver." },
  { it: "parcel", says: "Another parcel. Slightly smaller." },
  { it: "cane", says: "Half a wand. Tastes of mint." },
];
const DONE: Record<Charm, string[]> = {
  leviosa: ["Levi-O-sa. Not levio-SA. Very good.", "Up it goes. Mind the lights."],
  engorgio: ["More parcel. Nobody asked, but there’s more of it.", "Any bigger and it’ll want its own seat on the train."],
  riddikulus: [""],
  alohomora: [""],
};
const FIZZ = ["That was more of a sneeze.", "Nothing happened, but beautifully.", "Close. You’ve invented a new one. Don’t do it again.", "Professor Snipe would like a word.", "Was that a signature?"];
/** What it turns into, in order. The last one's itself. */
const COSTUMES: { look: Look; says: string }[] = [
  { look: "gran", says: "It’s in your gran’s best hat. The bird came with it." },
  { look: "skates", says: "Four roller skates. Nobody’s steering." },
  { look: "balloon", says: "It thinks it’s a balloon. Nobody tell it." },
  { look: "loud", says: "There. Now it’s far too pleased with itself." },
  { look: "plain", says: "And back to normal. It’s sulking." },
];
/** When things happen, once it's been told to open. */
const [OUT, LAND, BACK, SHUT, TIE, END] = [0.86, 1.62, 4.5, 5.02, 5.3, 6.1];

type Dot = { x: number; y: number; vx: number; vy: number; age: number; life: number; s: number; kind: "spark" | "dust" | "puff" | "straw"; floor?: number; r?: number };

export function Practice() {
  const ref = useRef<HTMLCanvasElement>(null);
  const cast = useRef<(id: Charm) => void>(() => {});
  const [says, setSays] = useState({ text: "", n: 0 });
  const desk = useCanvas(paintDesk);
  useEffect(() => {
    const el = ref.current!;
    const c = el.getContext("2d")!;
    const still = calm();
    let [W, H, k] = [0, 0, 1];
    let art: { tex: Wraps; wear: Wardrobe | null; wand: HTMLCanvasElement; bits: ReturnType<typeof presents> } | null = null;
    const bird = sheet(460, 460);
    const bc = bird.getContext("2d")!;
    const b: Box = { x: 0, y: 0, lift: 0, size: 1, yaw: -0.42, roll: 0, squash: 0, open: [0, 0], bow: 1, drift: 0, puff: 0, look: "plain" };
    const v = { lift: 0, size: 0, yaw: 0, roll: 0, squash: 0, drift: 0, puff: 0, open: [0, 0] };
    let outfit: Look = "plain";
    let [dressed, turning, fidget] = [0, 0, 4];
    /** Halfway through being something else, and what it's been asked to do after that. */
    let change: { t: number; to: Look; then: Charm | null } | null = null;
    let whoosh = -1;
    const wheels = { x: 0, v: 0, up: 0, spin: 0, push: 0.4, lag: [0, 0, 0, 0], lv: [0, 0, 0, 0] };
    const tail = { x: 0, y: 0 };
    const float = { x: 0, vx: 0, a: 0, va: 0 };
    // What it's in the middle of, and for how long it has been.
    const now: Record<Charm, number> = { leviosa: -1, engorgio: -1, riddikulus: -1, alohomora: -1 };
    let dots: Dot[] = [];
    const tip = { x: 0, y: 0, on: 0, in: false, a: 0.86, va: 0, vx: 0, vy: 0, glow: 0 };
    let line: { x: number; y: number }[] = [];
    let drawing = false;
    let after: { t: number; from: { x: number; y: number }[]; to: { x: number; y: number }[]; id: Charm | null } | null = null;
    let show: { t: number; id: Charm; pts: { x: number; y: number }[] } | null = null;
    let [gift, tries, wear] = [0, 0, 0];
    const say = (text: string) => setSays({ text, n: performance.now() });
    const spray = (x: number, y: number, n: number, hard: number, kind: Dot["kind"] = "spark") => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU;
        const s = hard * (0.3 + Math.random() * 0.9);
        dots.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * (kind === "dust" ? 0.25 : 1) - (kind === "spark" ? hard * 0.3 : 0), age: 0, life: kind === "puff" ? 0.7 + Math.random() * 0.8 : 0.4 + Math.random() * 0.9, s: kind === "spark" ? 0.6 + Math.random() * 1.5 : kind === "puff" ? 18 + Math.random() * 30 : 5 + Math.random() * 9, kind });
      }
    };
    const wearing = (to: Look) => {
      outfit = to;
      b.look = to === "gran" || to === "loud" ? to : "plain";
      wheels.x = wheels.v = 0;
    };
    const turnInto = (to: Look, then: Charm | null = null) => {
      if (still) {
        wearing(to);
        wheels.up = to === "skates" ? 34 : 0;
        if (then) act(then);
        return;
      }
      if (outfit === "balloon") {
        // Somebody's let go of the end.
        whoosh = 0;
        hush(1500, 0.16, 1.1);
        ping(300, 0.03, 0.9, "sawtooth");
      } else hush(700, 0.12, 0.5);
      change = { t: 0, to, then };
    };
    const act = (id: Charm) => {
      if (id === "riddikulus" && !art?.wear) return say("Give it a second. It’s choosing a hat.");
      find("charm");
      if (id === "alohomora" && outfit !== "plain") {
        // It'll have to get undressed first.
        dressed = 0;
        return turnInto("plain", id);
      }
      now[id] = 0;
      if (id === "leviosa") {
        find("leviosa");
        ping(520, 0.03, 1.4);
        say(DONE.leviosa[tries++ % 2]);
      } else if (id === "engorgio") say(DONE.engorgio[tries++ % 2]);
      else if (id === "riddikulus") {
        const next = COSTUMES[dressed++ % COSTUMES.length];
        say(next.says);
        turnInto(next.look);
      } else {
        find("gift");
        ping(1240, 0.03, 0.5);
        hush(2400, 0.07, 0.4, 0.1);
        say(GIFTS[gift % GIFTS.length].says);
      }
    };
    const place = (pts: number[][], size: number) => {
      const xs = pts.map((p) => p[0]);
      const ys = pts.map((p) => p[1]);
      const [mx, my] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
      return (x: number, y: number) => pts.map((p) => ({ x: x + (p[0] - mx) * size, y: y + (p[1] - my) * size }));
    };
    let soon: Charm | null = null;
    cast.current = (id) => {
      // Pressed before the parcel had turned up. It'll do it as soon as it has.
      if (!art) return void (soon = id);
      if (show || drawing || after || change) return;
      if (now.alohomora >= 0) return say("One thing at a time. It’s open.");
      if (still) return act(id), run.wake();
      show = { t: 0, id, pts: place(trace(SHAPES.find((s) => s.id === id)!.d), Math.min(2, W / 230))(W / 2, H * 0.5) };
      run.wake();
    };
    const finish = (thumb: boolean) => {
      drawing = false;
      const long = line.slice(1).reduce((n, p, i) => n + Math.hypot(p.x - line[i].x, p.y - line[i].y), 0);
      // A tap's only a tap.
      if (long < 60) return void (line = []);
      // A thumb going straight up or down isn't magic, it's somebody trying to get past.
      const [dx, dy] = [line[line.length - 1].x - line[0].x, line[line.length - 1].y - line[0].y];
      if (thumb && Math.abs(dy) / long > 0.92 && Math.abs(dy) > Math.abs(dx) * 2.5) {
        line = [];
        return scrollBy({ top: -dy * 2, behavior: still ? "instant" : "smooth" });
      }
      const got = read(line.map((p) => [p.x, p.y]));
      const ok = got && got.off < 0.155 && now.alohomora < 0;
      const step = (line.length - 1) / 89;
      const from = Array.from({ length: 90 }, (_, i) => line[Math.round(i * step)]);
      let to = from;
      if (ok) {
        const xs = line.map((p) => p.x);
        const ys = line.map((p) => p.y);
        const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
        to = place(trace(SHAPES.find((s) => s.id === got.id)!.d), Math.max(x1 - x0, y1 - y0) / 86)((x0 + x1) / 2, (y0 + y1) / 2);
        // Whichever end you began, that's the end it tidies from.
        if (Math.hypot(to[0].x - from[0].x, to[0].y - from[0].y) > Math.hypot(to[89].x - from[0].x, to[89].y - from[0].y)) to.reverse();
      } else {
        say(now.alohomora >= 0 ? "One thing at a time. It’s open." : FIZZ[tries++ % FIZZ.length]);
        hush(1200, 0.08, 0.3);
      }
      line = [];
      after = { t: 0, from, to, id: ok ? got.id : null };
      if (still) {
        after = null;
        if (ok) act(got.id);
      }
      run.wake();
    };
    const spring = (key: "size" | "yaw" | "roll" | "squash" | "drift" | "puff", to: number, hz: number, damp: number, dt: number) => {
      const w = hz * TAU;
      if (still) return void ((b[key] = to), (v[key] = 0));
      v[key] += ((to - b[key]) * w * w - 2 * damp * w * v[key]) * dt;
      b[key] += v[key] * dt;
    };
    /** A line of light, thin where it's old. */
    const ribbon = (pts: { x: number; y: number }[], a: number, wide = 1, fade = true) => {
      if (pts.length < 2 || a <= 0) return;
      c.save();
      c.globalCompositeOperation = "lighter";
      c.lineCap = c.lineJoin = "round";
      for (const [w, rgb, q] of [[17, "255 150 50", 0.1], [7, "255 186 84", 0.3], [2.4, "255 244 214", 1]] as const) {
        const cuts = fade ? 14 : 1;
        for (let n = 0; n < cuts; n++) {
          const [i0, i1] = [Math.floor((n / cuts) * (pts.length - 1)), Math.ceil(((n + 1) / cuts) * (pts.length - 1))];
          const age = fade ? 0.2 + 0.8 * ((n + 1) / cuts) : 1;
          c.strokeStyle = `rgb(${rgb} / ${q * a * age})`;
          c.lineWidth = w * wide * (0.35 + 0.65 * age);
          c.beginPath();
          c.moveTo(pts[i0].x, pts[i0].y);
          for (let i = i0 + 1; i < i1; i++) c.quadraticCurveTo(pts[i].x, pts[i].y, (pts[i].x + pts[i + 1].x) / 2, (pts[i].y + pts[i + 1].y) / 2);
          c.lineTo(pts[i1].x, pts[i1].y);
          c.stroke();
        }
      }
      c.restore();
    };
    /** Where it's got to, now that it's out: up, over, down on the table, and after a bit, back in. */
    const flight = (u: number) => {
      const [sx, sy] = sight(b.yaw)([0, BH * 0.62, 0]);
      const [ax, ay] = [b.x + sx * b.size, b.y + sy * b.size];
      const [bx, by] = [b.x + Math.min(214, W * 0.3), b.y + Math.min(50, W * 0.15)];
      const going = u < BACK;
      const q = going ? sat((u - OUT) / (LAND - OUT)) : 1 - sat((u - BACK) / 0.5);
      const high = 176 * b.size;
      let y = ay + (by - ay) * q - Math.sin(Math.PI * q ** 0.86) * high * (going ? 1 : 0.7);
      let flat = q ** 3;
      // It bounces twice. Not much, it's only a present.
      const s = u - LAND;
      let hop = 0;
      if (going && s > 0) {
        if (s < 0.3) hop = Math.sin((s / 0.3) * Math.PI) * 19;
        else if (s < 0.46) hop = Math.sin(((s - 0.3) / 0.16) * Math.PI) * 5;
        flat = s < 0.3 ? 1 - Math.sin((s / 0.3) * Math.PI) * 0.25 : 1;
      }
      y -= hop;
      return { x: ax + (bx - ax) * q, y, floor: by, up: by - y, q, flat, turn: (going ? 1 - q : (1 - q) * -0.6) * -3.6 + 0.2 };
    };
    const gleam = (u: number) => sat((u - 0.55) * 2.6) * (1 - sat((u - SHUT) / 0.3));
    const lamp = (u: number) => (at: ReturnType<typeof sight>) => {
      // Something in there's got a light on.
      c.save();
      c.globalCompositeOperation = "lighter";
      const [gx, gy] = at([0, BH * 0.62, 0]);
      const on = gleam(u) * (0.94 + fbm(u * 4, 2) * 0.12);
      glow(c, gx, gy, 96, "255 188 88", 0.66 * on, 0.3);
      c.restore();
    };
    const shaft = (u: number) => {
      // And it gets out over the top.
      const on = gleam(u) * (1 + 1.2 * Math.exp(-(((u - 0.86) / 0.16) ** 2)));
      if (on < 0.01) return;
      const [gx, gy] = [b.x, b.y - BH * 0.95 * b.size];
      c.save();
      c.globalCompositeOperation = "lighter";
      c.translate(gx, gy);
      c.scale(1, 1.25);
      glow(c, 0, -40 * b.size, 210 * b.size, "255 186 92", 0.3 * on, 0.2);
      c.restore();
    };
    const peep = (t: number, u: number) => (at: ReturnType<typeof sight>) => {
      // It isn't coming out. It's only having a look.
      const up = still ? 1 : ease(sat((u - OUT) / 0.5)) * (1 - ease(sat((u - BACK) / 0.4)));
      const pop = up + Math.sin(sat((u - OUT) / 0.8) * Math.PI * 2) * 0.09 * (1 - sat((u - OUT) / 0.8));
      const look = Math.sin(t / 620);
      bc.clearRect(0, 0, 460, 460);
      drawBird(bc, PLUMAGE.blue, [{ ...REST, heading: Math.PI / 2 - 0.35 + look * 0.25, turn: look * 0.75, tilt: Math.sin(t / 410) * 0.2, stretch: 0.16 * up, lid: (t / 1000) % 2.6 < 0.13 ? 1 : 0.06, swell: 0.3, gust: 0 }], 460, 230, 400, 330);
      const [x, y] = at([0, -44 + pop * 74, 0]);
      c.save();
      c.beginPath();
      c.rect(-200, -400, 400, 400 + at([0, 0, 40])[1]);
      c.clip();
      c.drawImage(bird, x - 115, y - 200, 230, 230);
      c.restore();
    };
    const present = (t: number, u: number) => {
      const it = GIFTS[gift % GIFTS.length].it;
      if (it === "pigeon" || u < OUT || u > BACK + 0.5) return;
      const f = flight(still ? 3 : u);
      const s = b.size;
      // Its shadow gets there first.
      c.save();
      c.translate(f.x + f.up * 0.12, f.floor + 4);
      c.scale(1, 0.42);
      c.filter = `blur(${((3 + f.up * 0.07) * k).toFixed(1)}px)`;
      c.fillStyle = `rgb(6 2 0 / ${(0.66 * sat((f.q - 0.35) * 3) * (1 - (it === "parcel" ? 0.3 : 0.85) * sat(1 - f.up / 12) * f.flat)) / (1 + f.up / 90)})`;
      c.beginPath();
      c.arc(0, 0, (it === "cane" ? 34 : 54) * s, 0, TAU);
      c.fill();
      c.restore();
      c.save();
      c.translate(f.x, f.y);
      if (it === "parcel") {
        const z = mix(0.34, 0.5, f.q) * s;
        c.restore();
        return parcel(c, art!.tex, { ...b, x: f.x, y: f.y + 8, lift: 0, size: z, yaw: -0.7 + f.turn * 1.4, roll: (1 - f.flat) * 0.5, squash: 0, open: [0, 0], bow: 1, drift: 0, puff: 0, look: "loud" }, k, { midair: true });
      }
      // Lying down, once it's down.
      c.scale(1, 1 - f.flat * 0.3);
      c.rotate(f.turn + f.flat * (it === "cane" ? 0.7 : -0.24));
      const z = mix(1.2, 2.9, sat(f.q * 1.6)) * (1 + Math.sin(Math.PI * f.q) * 0.22) * s;
      if (f.flat > 0.9) {
        c.shadowColor = "rgb(0 0 0 / 0.6)";
        c.shadowBlur = 5 * k;
        c.shadowOffsetX = 2 * k;
        c.shadowOffsetY = 3 * k;
      }
      c.drawImage(art!.bits[it], (-TW / 2) * z, (-TH / 2 - 3) * z, TW * z, TH * z);
      c.restore();
    };
    /** Red rubber, a bit of string, and a brass weight so that it's here in the morning. */
    const balloon = (t: number) => {
      const s = b.size;
      const [wx, wy] = [W / 2 + 74 * s, b.y + 34 * s];
      const z = s * (0.84 + b.puff * 0.1);
      let [x, y, r, big] = [b.x + float.x, b.y - b.lift - 116 * s, float.a, z];
      if (whoosh >= 0) {
        // Round, and round again, and it's smaller every time.
        const u = sat(whoosh / 1.15);
        const at = (q: number) => [x + Math.sin(q * 8.4) * W * 0.3 * Math.sin(q * Math.PI) ** 0.5 + q * 30, y - 20 - Math.sin(q * 11) * 84 * q - q * q * 260];
        const [p, n] = [at(u), at(Math.min(1, u + 0.01))];
        r = u < 0.02 ? r : Math.atan2(n[1] - p[1], n[0] - p[0]) + Math.PI / 2 + Math.sin(whoosh * 70) * 0.16;
        [x, y] = p;
        big = z * (1 - u * 0.78);
        [float.x, tail.x, tail.y] = [0, x - Math.sin(r) * 112 * big, y + Math.cos(r) * 112 * big];
      } else {
        c.save();
        c.filter = `blur(${(13 * k).toFixed(0)}px)`;
        c.fillStyle = "rgb(6 2 0 / 0.5)";
        c.beginPath();
        c.ellipse(x + 26, b.y + 6, 84 * s, 26 * s, 0, 0, TAU);
        c.fill();
        c.restore();
        // The weight.
        c.save();
        c.translate(wx, wy);
        c.scale(s, s);
        c.filter = `blur(${2 * k}px)`;
        c.fillStyle = "rgb(4 1 0 / 0.85)";
        c.beginPath();
        c.ellipse(5, 6, 20, 7, 0, 0, TAU);
        c.fill();
        c.filter = "none";
        const g = c.createLinearGradient(-15, 0, 15, 0);
        for (const [q, colour] of [[0, "#5e3d12"], [0.24, "#f0cf86"], [0.42, "#c2923f"], [0.8, "#7a5118"], [1, "#a87a34"]] as const) g.addColorStop(q, colour);
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(0, 3, 15, 6, 0, 0, Math.PI);
        c.lineTo(-15, -11);
        c.ellipse(0, -11, 15, 6, 0, Math.PI, 0, true);
        c.closePath();
        c.fill();
        c.fillStyle = "#d9b061";
        c.beginPath();
        c.ellipse(0, -11, 15, 6, 0, 0, TAU);
        c.fill();
        c.strokeStyle = "rgb(90 56 12 / 0.7)";
        c.lineWidth = 0.7;
        c.beginPath();
        c.ellipse(0, -11, 11.6, 4.4, 0, 0, TAU);
        c.stroke();
        c.restore();
        const [kx, ky] = [x - Math.sin(r) * 112 * z, y + Math.cos(r) * 112 * z];
        rope(c, bez([[kx, ky], [kx - 6 + float.vx * 0.1, ky + 40 * s], [wx - 26 * s, wy - 24 * s], [wx, wy - 12 * s]], 30), 2.4 * s, 1, false);
      }
      c.save();
      c.translate(x, y);
      c.rotate(r);
      c.scale(big, big);
      if (whoosh >= 0) c.scale(1 - 0.12 * Math.sin(whoosh * 60), 1 + 0.12 * Math.sin(whoosh * 60));
      c.drawImage(art!.wear!.balloon, -110, -118, 220, 236);
      c.restore();
      void t;
    };
    const draw = (t: number) => {
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, W, H);
      if (!art) return;
      const open = now.alohomora;
      if (outfit === "balloon" || whoosh >= 0) balloon(t);
      else {
        const box = { ...b, yaw: b.yaw + turning, lift: b.lift + wheels.up * b.size };
        const at = sight(box.yaw);
        const size = shape(b);
        const inBox = (f: () => void) => {
          c.save();
          c.translate(box.x, box.y - box.lift);
          c.rotate(box.roll);
          c.scale(box.size, box.size);
          f();
          c.restore();
        };
        const on = wheels.up > 20;
        if (on) {
          inBox(() => b.lift < 20 && treads(c, at, size, wheels.lag, k));
          inBox(() => skates(c, at, art!.wear!, size, wheels.lag, wheels.spin, true));
        }
        const it = GIFTS[gift % GIFTS.length].it;
        parcel(c, art.tex, box, k, {
          stuff: open >= 0 ? (p) => (lamp(open)(p), it === "pigeon" && peep(t, open)(p)) : undefined,
          on: outfit === "gran" ? (p) => gran(c, p, art!.wear!, size, b.roll * 4 + v.roll * 0.3) : undefined,
        });
        if (on) inBox(() => skates(c, at, art!.wear!, size, wheels.lag, wheels.spin, false));
        if (open >= 0) {
          shaft(open);
          const slack = still ? 1 : open < TIE ? sat((open - 0.34) / 0.85) : 1 - ease(sat((open - TIE) / 0.42));
          if (b.bow < 1) for (const p of loose(b, slack)) rope(c, p, 3.3 * b.size);
          present(t, open);
        }
      }
      for (const d of dots) {
        const life = 1 - d.age / d.life;
        if (d.kind === "spark") {
          c.globalCompositeOperation = "lighter";
          c.fillStyle = `rgb(255 ${190 + life * 60} ${100 + life * 120} / ${life})`;
          c.beginPath();
          c.arc(d.x, d.y, d.s * (0.5 + life * 0.5), 0, TAU);
          c.fill();
          if (d.s > 1.5) glow(c, d.x, d.y, 9, "255 180 80", life * 0.5);
        } else if (d.kind === "straw") {
          c.globalCompositeOperation = "source-over";
          c.save();
          c.globalAlpha = sat(life * 6);
          c.translate(d.x, d.y);
          c.rotate(d.r!);
          c.strokeStyle = d.s > 1.7 ? "#e8cf98" : d.s > 1.2 ? "#c79a58" : "#f3e6c8";
          c.lineWidth = 1.5;
          c.lineCap = "round";
          c.beginPath();
          c.moveTo(-7 * d.s, 0);
          c.quadraticCurveTo(0, -4 * d.s, 7 * d.s, 1);
          c.stroke();
          c.restore();
        } else {
          c.globalCompositeOperation = "source-over";
          const r = d.s * (1 + (1 - life) * 1.2);
          const g = c.createRadialGradient(d.x - r * 0.2, d.y - r * 0.25, 0, d.x, d.y, r);
          const rgb = d.kind === "puff" ? "236 214 208" : "170 130 92";
          g.addColorStop(0, `rgb(${rgb} / ${life * (d.kind === "puff" ? 0.24 : 0.26)})`);
          g.addColorStop(0.6, `rgb(${rgb} / ${life * 0.13})`);
          g.addColorStop(1, `rgb(${rgb} / 0)`);
          c.fillStyle = g;
          c.fillRect(d.x - r, d.y - r, r * 2, r * 2);
        }
      }
      c.globalCompositeOperation = "source-over";
      if (drawing) ribbon(line, 1);
      if (show) ribbon(show.pts.slice(0, Math.max(2, Math.ceil(ease(sat(show.t / 0.95)) * 90))), 1);
      if (after) {
        const { from, to, id, t: s } = after;
        if (id) {
          // It straightens itself out, and then it goes where it's told.
          const neat = out(s / 0.26);
          const go = ease(sat((s - 0.34) / 0.34));
          const pts = from.map((p, i) => {
            const [x, y] = [p.x + (to[i].x - p.x) * neat, p.y + (to[i].y - p.y) * neat];
            const q = sat(go * 1.5 - (i / 90) * 0.5);
            return { x: x + (b.x - x) * q * q, y: y + (b.y - b.lift - 70 - y) * q * q };
          });
          ribbon(pts, 1 - sat((s - 0.6) / 0.14), 1 + neat * 0.35 - go * 0.7, false);
        } else {
          const fall = s * s * 260;
          ribbon(from.map((p, i) => ({ x: p.x + (fbm(i / 6, s * 3) - 0.5) * 70 * s, y: p.y + fall * (0.5 + hash(i, 3)) })), sat(1 - s / 0.5) * 0.7, 0.7);
        }
      }
      if (tip.on > 0.01) {
        c.save();
        c.globalAlpha = tip.on;
        c.translate(tip.x, tip.y);
        c.rotate(tip.a);
        c.shadowColor = "rgb(0 0 0 / 0.5)";
        c.shadowBlur = 9 * k;
        c.shadowOffsetX = 9 * k;
        c.shadowOffsetY = 20 * k;
        c.drawImage(art.wand, 0, -FAT / 2, LONG, FAT);
        c.restore();
        c.save();
        c.globalAlpha = tip.on;
        c.globalCompositeOperation = "lighter";
        const flick = 0.92 + fbm(t / 70, 3) * 0.16;
        glow(c, tip.x, tip.y, 20 + tip.glow * 34, "255 196 104", (0.3 + tip.glow * 0.5) * flick, 0.2);
        glow(c, tip.x, tip.y, 6 + tip.glow * 7, "255 252 236", (0.4 + tip.glow * 0.6) * flick, 0.4);
        c.restore();
      }
    };
    const run = loop(el, (t, dt) => {
      if (!art) return false;
      for (const id of Object.keys(now) as Charm[]) if (now[id] >= 0) now[id] += dt;
      const fit = Math.min(1, W / 440);
      b.y = H * 0.66;
      const bump = (at: number, u: number) => u >= at && u - dt < at;
      const free = !change && now.leviosa < 0 && now.engorgio < 0 && now.alohomora < 0;

      // Being something else. It winds itself up, there's a bang, and it comes out of the smoke as whatever it is now.
      if (change) {
        change.t += dt;
        const q = change.t;
        const off = whoosh >= 0 ? 1.15 : 0;
        if (whoosh >= 0) {
          whoosh += dt;
          if (Math.random() < dt * 70) dots.push({ x: tail.x, y: tail.y, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, age: 0, life: 0.5 + Math.random() * 0.4, s: 7 + Math.random() * 9, kind: "puff" });
          if (whoosh > 1.15) {
            whoosh = -1;
            wearing(change.to);
            // What goes up.
            Object.assign(b, { lift: H * 0.9, roll: 0.35, puff: 0, squash: 0 });
            Object.assign(v, { lift: -260, roll: -1.4, puff: 0 });
          }
        } else if (q > off) {
          const u = q - off;
          const filling = change.to === "balloon" && off === 0;
          if (!off || change.to !== outfit) {
            if (filling) {
              b.puff += (1.7 * ease(sat(u / 0.5)) - b.puff) * Math.min(1, dt * 14);
              b.roll += Math.sin(u * 60) * 0.006;
            } else turning = ease(sat(u / 0.7)) * TAU * 2;
            if (u > 0.08 && u < 0.5)
              for (let i = 0; i < 2; i++) {
                const a = u * 16 + i * Math.PI;
                dots.push({ x: b.x + Math.cos(a) * 118 * b.size, y: b.y - b.lift - 20 - u * 150 + Math.sin(a) * 34, vx: -Math.sin(a) * 190, vy: Math.cos(a) * 60 - 30, age: 0, life: 0.55 + Math.random() * 0.5, s: 15 + Math.random() * 20, kind: "puff" });
              }
            const swap = filling ? 0.5 : 0.35;
            if (bump(swap, u)) {
              wearing(change.to);
              for (let i = 0; i < 16; i++) spray(b.x + (Math.random() - 0.5) * 200 * b.size, b.y - b.lift - 50 + (Math.random() - 0.5) * 120 * b.size, 1, 90, "puff");
              spray(b.x, b.y - 70, 18, 230);
              ping(change.to === "balloon" ? 240 : 680, 0.06, 0.18, "square");
              hush(1700, 0.16, 0.16);
              v.squash = change.to === "balloon" ? 0 : -7;
              if (change.to === "balloon") [b.puff, b.lift, v.lift] = [0, 6, 150];
              else v.lift = 170;
            }
          }
        }
        if (q > off + 0.75) {
          const then = change.then;
          change = null;
          turning = 0;
          if (then && b.lift < 1) act(then);
          else if (then) change = { t: 0.3, to: outfit, then };
        }
      }
      const winding = change && whoosh < 0 && change.to !== outfit && change.to !== "balloon";

      // Skates.
      wheels.up += ((outfit === "skates" ? 34 : 0) - wheels.up) * (still ? 1 : Math.min(1, dt * 16));
      if (outfit === "skates" && !still) {
        const g = wheels;
        g.push -= dt;
        if (g.push < 0) {
          // Off it goes again. It isn't its idea.
          const way = Math.abs(g.x) > 30 ? -Math.sign(g.x) : Math.random() > 0.5 ? 1 : -1;
          g.v += way * (110 + Math.random() * 130) * fit;
          g.push = 1.5 + Math.random() * 1.7;
          g.lv.forEach((_, i) => (g.lv[i] += way * (170 + hash(i, g.push * 9) * 260)));
          v.roll -= way * 1.5;
          hush(300, 0.06, 0.5);
        }
        g.v += (-g.x * 2.4 - g.v * 0.9) * dt;
        g.x += g.v * dt;
        g.spin += (g.v * dt) / 7;
        g.lag.forEach((l, i) => {
          g.lv[i] += (-l * (52 + i * 13) - g.lv[i] * (3.1 + i * 0.3)) * dt;
          g.lag[i] += g.lv[i] * dt;
        });
      } else wheels.lag.fill(0);
      b.x = W / 2 + wheels.x;

      // Up: something's got hold of it. It takes a moment to get it off the table, and it doesn't come up straight.
      const lev = now.leviosa;
      const up = lev >= 0.45 && lev < 3.9;
      const airy = outfit === "balloon" && whoosh < 0;
      if (lev >= 0 && lev < 0.45 && !still) {
        b.roll += Math.sin(lev * 88) * 0.011 * (lev / 0.45);
        if (Math.random() < dt * 30) spray(b.x + (Math.random() - 0.5) * 190, b.y + 26, 1, 40, "dust");
      }
      if (lev >= 0 || airy) {
        const aim = airy ? (up ? 62 : 40) + Math.sin(t / 900) * 6 : 78 + Math.sin(lev * 2.1) * 10;
        if (still) b.lift = up ? 70 : airy ? 46 : 0;
        else if (up || airy) v.lift += ((aim - b.lift) * 15 - v.lift * 4.6) * dt;
      }
      if (airy && lev > 3.9) now.leviosa = -1;
      if (up && !still && Math.random() < dt * 14) dots.push({ x: b.x + (Math.random() - 0.5) * 150, y: b.y - b.lift + 24, vx: (Math.random() - 0.5) * 12, vy: 14, age: 0, life: 0.9, s: 0.7, kind: "spark" });
      if (bump(3.9, lev) && !airy) {
        // It's noticed. One corner goes first.
        v.lift = 46;
        v.roll += 1.25 * (tries % 2 ? 1 : -1);
        hush(900, 0.06, 0.25);
      }
      // Gravity's for everybody, not only for things that have been levitated.
      const falling = !up && !airy && whoosh < 0 && (b.lift > 0 || v.lift !== 0);
      if (falling) v.lift -= 1650 * dt;
      b.lift += v.lift * dt;
      // On a corner, the middle of it's higher than it would be flat.
      const prop = Math.abs(Math.sin(b.roll)) * (BW / 2) * 0.86 * b.size;
      if (!airy && !up && whoosh < 0 && b.lift <= prop) {
        if (v.lift < -90) {
          const hard = -v.lift;
          v.squash += Math.min(8, hard / 62);
          hush(150, Math.min(0.24, hard / 2600), 0.2);
          ping(72, Math.min(0.12, hard / 4800), 0.14, "triangle");
          // The dust goes out along the table, not up.
          for (let i = 0; i < 18; i++) {
            const a = (i / 18) * TAU;
            dots.push({ x: b.x + Math.cos(a) * 116 * b.size, y: b.y + 8 + Math.sin(a) * 46 * b.size, vx: Math.cos(a) * hard * 0.42, vy: Math.sin(a) * hard * 0.1, age: 0, life: 0.45 + Math.random() * 0.6, s: 7 + Math.random() * 10, kind: "dust" });
          }
          // Down on one corner, and then over onto the rest of them.
          v.roll = -v.roll * 0.3 - Math.sign(b.roll || 1) * Math.min(1.7, hard / 330) * Math.min(1, Math.abs(b.roll) * 9);
          v.lift = hard > 260 ? hard * 0.2 : 0;
        } else {
          v.lift = 0;
          if (lev > 4.1) now.leviosa = -1;
        }
        b.lift = prop < 0.4 ? 0 : prop;
      }

      // Bigger, in three goes, like somebody blowing up a lilo.
      const e = now.engorgio;
      const gulps = [0, 0.42, 0.84];
      const got = e < 0 || e > 2.9 ? 0 : gulps.filter((g) => e >= g).length;
      gulps.forEach((g, i) => {
        if (!bump(g + 0.001, e)) return;
        ping(150 + i * 46, 0.06, 0.34, "triangle");
        hush(500 + i * 240, 0.07, 0.3);
        v.squash -= 2.4;
      });
      if (got === 3 && !still) {
        // That's as far as the string goes.
        const strain = sat((e - 1.2) / 1.7);
        b.roll += Math.sin(e * 74) * 0.005 * strain;
        if (Math.random() < dt * 5) ping(1900 + Math.random() * 500, 0.012, 0.06, "sawtooth");
      }
      if (bump(2.9, e)) {
        hush(1100, 0.16, 0.8);
        ping(420, 0.03, 0.7, "sawtooth");
      }
      // Going down, it's a balloon somebody's let go of.
      const leak = e > 2.9 && e < 3.7;
      if (leak && !still) {
        b.roll += Math.sin(e * 52) * 0.016 * (3.7 - e);
        wheels.x += outfit === "skates" ? 0 : Math.sin(e * 31) * 1.6 * (3.7 - e);
        const [px, py] = [b.x + 96 * b.size, b.y - b.lift - 84 * b.size];
        if (Math.random() < dt * 60) dots.push({ x: px, y: py, vx: 190 + Math.random() * 90, vy: -60 - Math.random() * 60, age: 0, life: 0.5 + Math.random() * 0.4, s: 6 + Math.random() * 9, kind: "puff" });
      } else if (outfit !== "skates") wheels.x *= 1 - Math.min(1, dt * 8);
      if (e > 4.4) now.engorgio = -1;
      spring("size", fit * (got ? [1, 1.12, 1.24, 1.4][got] : leak ? 0.9 : 1), got ? 2 : leak ? 0.9 : 2.2, got ? 0.3 : 0.42, dt);
      if (!(change && change.to === "balloon")) spring("puff", got ? [0, 0.34, 0.66, 1.08][got] : 0, got ? 2.2 : 1.1, got ? 0.26 : 0.8, dt);
      if (b.puff < 0) b.puff = 0;

      // There's something in there, and it's bored.
      if (free && outfit === "plain" && !still && b.lift === 0 && (fidget -= dt) < 0) {
        fidget = 5 + Math.random() * 6;
        v.roll += (Math.random() > 0.5 ? 1 : -1) * 0.75;
        ping(110, 0.03, 0.08, "triangle");
      }
      const lean = outfit === "skates" ? -wheels.v * 0.0011 : 0;
      const wind = up && !still ? Math.sin(lev * 1.7) * 0.075 : 0;
      if (up || airy) spring("roll", wind, 0.9, 0.5, dt);
      else spring("roll", lean, 2.9, 0.2, dt);
      spring("yaw", -0.42 + (up && !still ? ease(sat((lev - 0.45) / 3.3)) * TAU : 0), 1.6, 0.9, dt);
      if (!up && b.yaw > 3) b.yaw -= TAU;
      spring("squash", winding ? 0.62 : 0, 3.6, 0.28, dt);
      // The loops are the lightest bit, so they think they're flying.
      spring("drift", up ? 1 : falling && b.lift > 12 ? 1.25 : 0, up ? 0.8 : 3, 0.5, dt);
      b.drift = Math.max(0, b.drift);
      if (airy) {
        float.va += (-7 * float.a - 1.1 * float.va + air.wind * 0.12 + Math.sin(t / 1300) * 0.12) * dt;
        float.a += float.va * dt;
        float.vx += (-float.x * 3 - float.vx * 1 + air.wind * 9 + Math.sin(t / 1700) * 12) * dt;
        float.x += float.vx * dt;
      }

      const o = now.alohomora;
      if (o >= 0) {
        b.bow = o < TIE ? 1 - ease(sat(o / 0.36)) : ease(sat((o - TIE - 0.42) / 0.3));
        if (o < 0.34) b.drift = Math.sin(sat(o / 0.34) * Math.PI) * 0.4;
        // One flap, then the other. They're only card: they go too far, and come back.
        [0.52, 0.64].forEach((at, i) => {
          const shut = o > SHUT + (1 - i) * 0.12;
          const aim = o > at && !shut ? 1 : 0;
          if (still) return void (b.open[i] = o < END - 0.6 ? 1 : 0);
          v.open[i] += ((aim - b.open[i]) * (shut ? 190 : 95) - v.open[i] * (shut ? 20 : 7)) * dt;
          b.open[i] += v.open[i] * dt;
          if (b.open[i] < 0) [b.open[i], v.open[i]] = [0, 0];
          if (bump(at, o)) {
            hush(1300, 0.09, 0.14);
            v.roll += (i ? 1 : -1) * 0.35;
          }
        });
        if (bump(OUT, o) && !still) {
          v.squash += 3.4;
          ping(880, 0.04, 0.6);
          spray(b.x, b.y - 100, 20, 210);
          // Some of what it was packed in comes with it.
          for (let i = 0; i < 22; i++) {
            const a = hash(i, gift) * TAU;
            dots.push({ x: b.x + (Math.random() - 0.5) * 80, y: b.y - 96, vx: Math.cos(a) * (50 + Math.random() * 150), vy: -190 - Math.random() * 170, age: 0, life: 4.4 + Math.random() * 0.8, s: 0.7 + Math.random() * 1.2, kind: "straw", floor: b.y + 6 + Math.sin(a) * 58, r: Math.random() * 7 });
          }
        }
        if (GIFTS[gift % GIFTS.length].it !== "pigeon" && (bump(LAND, o) || bump(LAND + 0.3, o))) {
          const f = flight(LAND);
          hush(260, 0.12, 0.14);
          for (let i = 0; i < 9; i++) spray(f.x + (Math.random() - 0.5) * 60, f.floor + 8, 1, 90, "dust");
        }
        if (bump(SHUT + 0.2, o)) {
          hush(240, 0.14, 0.14);
          v.squash += 2.6;
        }
        if (o > END) {
          now.alohomora = -1;
          b.open = [0, 0];
          v.open = [0, 0];
          b.bow = 1;
          gift++;
        }
      }
      for (const d of dots) {
        d.age += dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.kind === "spark") d.vy += 250 * dt;
        else if (d.kind === "straw") {
          d.vy += (640 - d.vy * 2.6) * dt;
          d.vx *= 1 - 1.3 * dt;
          d.r! += d.vx * 0.05 * dt;
          if (d.y > d.floor! && d.vy > 0) [d.y, d.vx, d.vy] = [d.floor!, d.vx * 0.3, 0];
        }
        else {
          d.vx *= 1 - 2.6 * dt;
          d.vy = d.vy * (1 - 2.6 * dt) - 12 * dt;
        }
      }
      dots = dots.filter((d) => d.age < d.life);
      if (show) {
        show.t += dt;
        const p = show.pts[Math.min(89, Math.floor(ease(sat(show.t / 0.95)) * 89))];
        [tip.x, tip.y] = [p.x, p.y];
        if (Math.random() < 0.6) spray(p.x, p.y, 1, 36);
        if (show.t > 1) {
          after = { t: 0.2, from: show.pts, to: show.pts, id: show.id };
          show = null;
          wear = 0.7;
        }
      }
      if (after) {
        after.t += dt;
        if (after.id && after.t > 0.7) {
          spray(b.x, b.y - b.lift - 80, 26, 190);
          act(after.id);
          after = null;
        } else if (!after.id && after.t > 0.5) after = null;
      }
      wear = Math.max(0, wear - dt);
      const held = tip.in || !!show || wear > 0;
      tip.on += ((held ? 1 : 0) - tip.on) * Math.min(1, dt * 9);
      tip.glow += ((drawing || show ? 1 : 0) - tip.glow) * Math.min(1, dt * 12);
      tip.vx *= 1 - Math.min(1, dt * 9);
      // Held loosely, about two thirds of the way back, so it trails, and whips a bit when you stop.
      tip.va += ((0.86 - Math.max(-0.5, Math.min(0.5, tip.vx * 0.022)) - tip.a) * 210 - tip.va * 17) * dt;
      tip.a += tip.va * dt;
      draw(t);
      if (still) return Object.values(now).some((n) => n >= 0) || held;
    });
    const fit = () => {
      [W, H] = [el.offsetWidth, el.offsetHeight];
      k = Math.min(2, (devicePixelRatio || 1) * 1.25);
      [el.width, el.height] = [Math.round(W * k), Math.round(H * k)];
      b.y = H * 0.66;
      b.size = Math.min(1, W / 440);
      draw(performance.now());
    };
    const spot = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const move = (e: PointerEvent) => {
      const p = spot(e);
      if (!show) {
        tip.vx += (p.x - tip.x) * 0.35;
        [tip.x, tip.y] = [p.x, p.y];
      }
      tip.in = e.pointerType === "mouse" || drawing;
      if (drawing) {
        const last = line[line.length - 1];
        if (Math.hypot(p.x - last.x, p.y - last.y) > 2.5) {
          line.push(p);
          if (Math.random() < 0.5 && !still) spray(p.x, p.y, 1, 34);
        }
      }
      run.wake();
    };
    const down = (e: PointerEvent) => {
      if (!art || show || after || change || e.button) return;
      el.setPointerCapture(e.pointerId);
      drawing = true;
      line = [spot(e)];
      move(e);
    };
    const upp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") tip.in = false;
      if (drawing) finish(e.pointerType === "touch");
    };
    const leave = () => {
      if (!drawing) tip.in = false;
      run.wake();
    };
    const lost = () => ((drawing = false), (line = []), (tip.in = false));
    const all = [["pointermove", move], ["pointerdown", down], ["pointerup", upp], ["pointerleave", leave], ["pointercancel", lost]] as const;
    for (const [n, f] of all) el.addEventListener(n, f as EventListener);
    let gone = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        Promise.all(['15px "Tom"', '16px "Fell SC"'].map((f) => document.fonts.load(f))).then(() => {
          const making = wraps();
          const more = () => {
            if (gone) return;
            const { done, value } = making.next();
            if (!done) return queue(more, el);
            // It can be on the table before anybody's found its hat.
            const bits = presents();
            art = { tex: value, wear: null, wand: wand(), bits };
            fit();
            run.wake();
            if (soon) cast.current(soon);
            const cloth = wardrobe();
            const sew = (): void => {
              if (gone) return;
              // Not while the wand's going. It makes it stutter.
              if (show || drawing || after || now.alohomora >= 0) return void setTimeout(sew, 300);
              const { done, value: wear } = cloth.next();
              if (!done) return queue(sew, el);
              art!.wear = wear;
            };
            queue(sew, el);
          };
          queue(more, el);
        });
      },
      { rootMargin: "1800px 0px" },
    );
    io.observe(el);
    const ro = new ResizeObserver(() => art && fit());
    ro.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      ro.disconnect();
      run.stop();
      for (const [n, f] of all) el.removeEventListener(n, f as EventListener);
    };
  }, []);
  return (
    <div className="eve-charms">
      <canvas ref={desk} aria-hidden className="is-desk" />
      <canvas ref={ref} className="is-stage" aria-hidden />
      <p role="status" className="is-says">
        <span key={says.n}>{says.text || "Hold down, draw one of these in the air, let go."}</span>
      </p>
      <ul>
        {SHAPES.map((s, i) => (
          <li key={s.id} style={{ "--lean": `${[-1.6, 0.9, -0.7, 1.5][i]}deg` } as React.CSSProperties}>
            <button type="button" onClick={() => cast.current(s.id)} aria-label={`${s.name}: ${s.does}. Show me`}>
              <Card n={i} />
              <svg viewBox="-8 -8 116 116" aria-hidden>
                <path d={s.d} className="is-faint" />
                <path d={s.d} pathLength={1} className="is-ink" />
                <circle cx={trace0(s.d)[0]} cy={trace0(s.d)[1]} r="4.6" />
              </svg>
              <b>{s.name}</b>
              <i>{s.does}</i>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
/** Where you put the wand first. */
const trace0 = (d: string) => d.match(/M([\d.]+) ([\d.]+)/)!.slice(1).map(Number);

function Card({ n }: { n: number }) {
  const ref = useCanvas((c, w, h) => {
    c.drawImage(paper(w, h, { tone: [232, 216, 178], seed: 40 + n * 7, k: 2, grime: 1.3, creases: n === 2 ? [{ x: w * 0.1, y: h * 0.9, a: -0.8 }] : [] }), 0, 0, w, h);
    c.strokeStyle = "rgb(110 40 36 / 0.6)";
    c.lineWidth = 0.8;
    c.strokeRect(6.5, 6.5, w - 13, h - 13);
    c.fillStyle = "rgb(110 40 36 / 0.75)";
    c.font = '11.5px "Fell SC"';
    c.textAlign = "center";
    c.fillText(`Fig. ${["i", "ii", "iii", "iv"][n]}`, w / 2, 21);
  });
  return <canvas ref={ref} aria-hidden />;
}
