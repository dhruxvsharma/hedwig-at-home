p='src/eve/practice.tsx'
s=open(p,encoding='utf8').read()
def cut(a,b,new):
    global s
    i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
def rep(a,b,n=1):
    global s
    assert a in s,a[:80]; s=s.replace(a,b,n)
rep('import { ease, glow, out, sheet, TAU } from "./light";','import { gran, skates, treads, type Look, wardrobe, type Wardrobe } from "./dress";\nimport { ease, glow, mix, out, sheet, TAU } from "./light";')
rep('import { BH, type Box, parcel, type Wraps, wraps } from "./parcel";','import { bez, BH, type Box, BW, loose, parcel, rope, shape, sight, type Wraps, wraps } from "./parcel";')
rep('''  riddikulus: ["There. Now it’s far too pleased with itself.", "And back to normal. It’s sulking."],
''','''  riddikulus: [""],
''')
rep('const LONG_DAY = 5200;','''/** What it turns into, in order. The last one's itself. */
const COSTUMES: { look: Look; says: string }[] = [
  { look: "gran", says: "It’s in your gran’s best hat. The bird came with it." },
  { look: "skates", says: "Four roller skates. Nobody’s steering." },
  { look: "balloon", says: "It thinks it’s a balloon. Nobody tell it." },
  { look: "loud", says: "There. Now it’s far too pleased with itself." },
  { look: "plain", says: "And back to normal. It’s sulking." },
];
/** When things happen, once it's been told to open. */
const [OUT, LAND, BACK, SHUT, TIE, END] = [0.86, 1.62, 4.5, 5.02, 5.3, 6.1];''')
rep('kind: "spark" | "dust" | "puff" };','kind: "spark" | "dust" | "puff" | "straw"; floor?: number; r?: number };')
rep('let art: { tex: Wraps; wand: HTMLCanvasElement; bits: ReturnType<typeof presents> } | null = null;','let art: { tex: Wraps; wear: Wardrobe; wand: HTMLCanvasElement; bits: ReturnType<typeof presents> } | null = null;')
rep('squash: 0, open: 0, bow: 1, loud: false };','squash: 0, open: [0, 0], bow: 1, drift: 0, puff: 0, look: "plain" };')
rep('const v = { lift: 0, size: 0, yaw: 0, roll: 0, squash: 0 };','''const v = { lift: 0, size: 0, yaw: 0, roll: 0, squash: 0, drift: 0, puff: 0, open: [0, 0] };
    let outfit: Look = "plain";
    let [dressed, turning, fidget] = [0, 0, 4];
    /** Halfway through being something else, and what it's been asked to do after that. */
    let change: { t: number; to: Look; then: Charm | null } | null = null;
    let whoosh = -1;
    const wheels = { x: 0, v: 0, up: 0, spin: 0, push: 0.4, lag: [0, 0, 0, 0], lv: [0, 0, 0, 0] };
    const float = { x: 0, vx: 0, a: 0, va: 0 };''')
rep('a: 0.86, vx: 0, vy: 0, glow: 0 };','a: 0.86, va: 0, vx: 0, vy: 0, glow: 0 };')
cut('    const act = (id: Charm) => {','    const place = (pts','''    const wearing = (to: Look) => {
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
''')
rep('if (!art || show || drawing || after) return;\n      if (now','if (!art || show || drawing || after || change) return;\n      if (now')
rep('const spring = (key: "size" | "yaw" | "roll" | "squash",','const spring = (key: "size" | "yaw" | "roll" | "squash" | "drift" | "puff",')
rep('if (!art || show || after || e.button) return;','if (!art || show || after || change || e.button) return;')
cut('    const present = (t: number, u: number)','      for (const d of dots) {\n        const life','''    /** Where it's got to, now that it's out: up, over, down on the table, and after a bit, back in. */
    const flight = (u: number) => {
      const [sx, sy] = sight(b.yaw)([0, BH * 0.62, 0]);
      const [ax, ay] = [b.x + sx * b.size, b.y + sy * b.size];
      const [bx, by] = [b.x + Math.min(206, W * 0.3), b.y + Math.min(64, W * 0.15)];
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
      const r = 230 * b.size;
      const g = c.createRadialGradient(gx, gy, 0, gx, gy, r);
      g.addColorStop(0, `rgb(255 196 104 / ${0.24 * on})`);
      g.addColorStop(0.4, `rgb(255 178 84 / ${0.08 * on})`);
      g.addColorStop(1, "rgb(255 170 80 / 0)");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(gx - 88 * b.size, gy + 14);
      c.lineTo(gx - 190 * b.size, gy - r);
      c.lineTo(gx + 190 * b.size, gy - r);
      c.lineTo(gx + 88 * b.size, gy + 14);
      c.fill();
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
      c.fillStyle = `rgb(6 2 0 / ${(0.66 * sat((f.q - 0.35) * 3)) / (1 + f.up / 90)})`;
      c.beginPath();
      c.arc(0, 0, (it === "cane" ? 30 : 46) * s, 0, TAU);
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
      const z = mix(1.1, 2.1, sat(f.q * 1.6)) * (1 + Math.sin(Math.PI * f.q) * 0.22) * s;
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
      const z = s * (0.9 + b.puff * 0.1);
      let [x, y, r, big] = [b.x + float.x, b.y - b.lift - 128 * s, float.a, z];
      if (whoosh >= 0) {
        // Round, and round again, and it's smaller every time.
        const u = sat(whoosh / 1.15);
        const at = (q: number) => [x + Math.sin(q * 8.4) * W * 0.3 * Math.sin(q * Math.PI) ** 0.5 + q * 30, y - 20 - Math.sin(q * 11) * 84 * q - q * q * 260];
        const [p, n] = [at(u), at(Math.min(1, u + 0.01))];
        r = u < 0.02 ? r : Math.atan2(n[1] - p[1], n[0] - p[0]) + Math.PI / 2 + Math.sin(whoosh * 70) * 0.16;
        [x, y] = p;
        big = z * (1 - u * 0.78);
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
      c.drawImage(art!.wear.balloon, -110, -118, 220, 236);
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
          inBox(() => skates(c, at, art!.wear, size, wheels.lag, wheels.spin, true));
        }
        const it = GIFTS[gift % GIFTS.length].it;
        parcel(c, art.tex, box, k, {
          stuff: open >= 0 ? (p) => (lamp(open)(p), it === "pigeon" && peep(t, open)(p)) : undefined,
          on: outfit === "gran" ? (p) => gran(c, p, art!.wear, size, b.roll * 4 + v.roll * 0.3) : undefined,
        });
        if (on) inBox(() => skates(c, at, art!.wear, size, wheels.lag, wheels.spin, false));
        if (open >= 0) {
          shaft(open);
          const slack = still ? 1 : open < TIE ? sat((open - 0.34) / 0.85) : 1 - ease(sat((open - TIE) / 0.42));
          if (slack > 0 && open > 0.34) for (const p of loose(b, slack)) rope(c, p, 3.3 * b.size);
          present(t, open);
        }
      }
''')
rep('''        } else {
          c.globalCompositeOperation = "source-over";
          const r = d.s''','''        } else if (d.kind === "straw") {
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
          const r = d.s''')
rep('''        c.shadowColor = "rgb(0 0 0 / 0.55)";
        c.shadowBlur = 9;
        c.shadowOffsetX = 5;
        c.shadowOffsetY = 12;
''','''        c.shadowColor = "rgb(0 0 0 / 0.5)";
        c.shadowBlur = 9 * k;
        c.shadowOffsetX = 9 * k;
        c.shadowOffsetY = 20 * k;
''')
cut('      b.x = W / 2;\n      b.y = H * 0.66;\n      const fit','      for (const d of dots) {\n        d.age += dt;','''      const fit = Math.min(1, W / 440);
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
          if (Math.random() < dt * 40) spray(b.x + (Math.random() - 0.5) * 90, b.y - 190, 1, 60, "puff");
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
              if (change.to === "balloon") [b.puff, b.lift, v.lift] = [0, 10, 260];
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
        const aim = airy ? (up ? 104 : 46) + Math.sin(t / 900) * 7 : 78 + Math.sin(lev * 2.1) * 10;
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
''')
rep('''        if (d.kind === "spark") d.vy += 250 * dt;
''','''        if (d.kind === "spark") d.vy += 250 * dt;
        else if (d.kind === "straw") {
          d.vy += (640 - d.vy * 2.6) * dt;
          d.vx *= 1 - 1.3 * dt;
          d.r! += d.vx * 0.05 * dt;
          if (d.y > d.floor! && d.vy > 0) [d.y, d.vx, d.vy] = [d.floor!, d.vx * 0.3, 0];
        }
''')
rep('''      tip.a += (0.86 - Math.max(-0.34, Math.min(0.34, tip.vx * 0.016)) - tip.a) * Math.min(1, dt * 12);''','''      // Held loosely, about two thirds of the way back, so it trails, and whips a bit when you stop.
      tip.va += ((0.86 - Math.max(-0.5, Math.min(0.5, tip.vx * 0.022)) - tip.a) * 210 - tip.va * 17) * dt;
      tip.a += tip.va * dt;''')
rep('      b.x = W / 2;\n      b.y = H * 0.66;\n      b.size','      b.y = H * 0.66;\n      b.size')
rep('import { calm, find, hush, loop, ping } from "./store";','import { air, calm, find, hush, loop, ping } from "./store";')
rep('''            const bits = presents();
            queue(() => {
              if (gone) return;
              art = { tex: value, wand: wand(), bits };
              fit();
              run.wake();
            });''','''            // It can be on the table before anybody's found its hat.
            const cloth = wardrobe();
            const sew = (): void => {
              if (gone) return;
              const { done, value: wear } = cloth.next();
              if (!done) return queue(sew);
              const bits = presents();
              queue(() => {
                if (gone) return;
                art = { tex: value, wear, wand: wand(), bits };
                fit();
                run.wake();
              });
            };
            queue(sew);''')
open(p,'w',encoding='utf8',newline='\n').write(s)
