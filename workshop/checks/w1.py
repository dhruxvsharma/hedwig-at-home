import re
p='src/eve/weather.tsx'
s=open(p,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:80])
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
r('import { caps, HOOK, swag, TH, trims, TW, type Trim } from "./trimmings";\nimport { cord, type Yarn } from "./cord";\nimport { useEffect, useRef, useState } from "react";\nimport { fbm, hash, rnd, sat } from "./eve";',
'''import { caps, HOOK, swag, TH, TW } from "./trimmings";
import { broomstick, BROOM, MAKE, type Hung, type Orn } from "./ornaments";
import { Powder } from "./powder";
import { cord, type Yarn } from "./cord";
import { glow as shine, through } from "./light";
import { useEffect, useRef, useState } from "react";
import { fbm, hash, line, rnd, sat } from "./eve";''')
a=s.index('/** Between one bulb and the next, here and there.'); b=s.index('/** Where the flex has got to')
s=s[:a]+'''/** Not many, and each on its own bit of ribbon, below the bulbs. The first number's which bulb it comes after. */
const HANG: [number, Orn, { says: string[]; label: string; egg?: Egg }][] = [
  [8, "bell", { label: "An old brass bell", says: ["a pigeon just got its wings", "and another one", "that’s plenty of pigeons"] }],
  [11, "broom", { label: "A very small broomstick", says: ["it does that", "0 to 150 in about a foot"] }],
  [16, "biscuit", { label: "A ginger biscuit, in the shape of an owl", says: ["it was like that", "still like that", "there was a biscuit?"] }],
  [19, "remembrall", { label: "A glass ball with smoke in it", says: ["gone red. you’ve forgotten something", "no, it won’t say what", "was it the oven?"], egg: "remembrall" }],
  [23, "sock", { label: "An odd sock", says: ["somewhere, an elf is free", "he says it’s his"], egg: "sock" }],
  [27, "mistletoe", { label: "A bit of mistletoe", says: ["probably nargles", "definitely nargles"], egg: "nargle" }],
];
const TRIMS = HANG.flatMap(([after, kind, talk], i) => {
  const [a, b] = [BULBS[after], BULBS[after + 1]];
  if (!a || !b || a.span !== b.span) return [];
  const t = (a.t + b.t) / 2;
  return [{ ...talk, kind, i, span: a.span, t, ...shape(a.span, t, 0, 0) }];
});
const doings = TRIMS.map(() => ({ t: -1, near: 0, n: 0, says: 0 }));
/** Out over the lights, round, and back to where it was. From where it hangs. */
const LAP = [[0, 0, -0.1], [34, 16, 0.2], [120, 34, 0.1], [250, 2, -0.35], [380, -34, -0.2], [520, -12, 0.3], [640, 54, 0.6], [590, 122, 2.4], [430, 118, 3.2], [240, 78, 3.5], [70, 96, 3.3], [-90, 70, 3.9], [-126, 6, 5.1], [-60, -26, 6.2], [0, 0, 6.18]];
const LAPS = 4.6;
'''+s[b:]
r('    const [trim, cap, ends] = [trims(), caps(), [swag(-1), swag(1)]];\n    const hung = TRIMS.map((h) => ({ ...h, a: 0, v: 0 }));',
'''    const [cap, ends] = [caps(), [swag(-1), swag(1)]];
    const hung = TRIMS.map((h) => ({ ...h, a: 0, v: 0, held: false, art: null as Hung | null, in: 0 }));
    // Made one at a time, and each is hung up when it's done.
    let gone = false;
    hung.forEach((h) => line(() => !gone && (h.art = MAKE[h.kind]())));''')
a=s.index('    let falling: { x: number;'); b=s.index('    const now = BULBS.map(')
s=s[:a]+'''    const snow = new Powder();
    const crumbs: { x: number; y: number; vx: number; vy: number; s: number; r: number; age: number }[] = [];
    const sparks: { x: number; y: number; vx: number; vy: number; s: number; age: number; life: number }[] = [];
'''+s[b:]
a=s.index('        for (const h of hung) {\n          h.v += (-34'); b=s.index("        // It comes back. It's still snowing.")
s=s[:a]+'''        for (const h of hung) {
          // A pendulum, about as long as it looks. If you've got hold of it, it goes where you are.
          if (!h.held) h.v += (-52 * Math.sin(h.a) - 1.05 * h.v + air.wind * 2.1 + spans[h.span].v * -0.075) * dt;
          h.a = Math.max(-1.3, Math.min(1.3, h.a + h.v * dt));
          h.in = Math.min(1, h.in + dt * (h.art ? 1.5 : 0));
        }
'''+s[b:]
# state timers: before draw
r('      c.setTransform(k, 0, 0, k, 0, 0);\n      c.clearRect(0, 0, w, H);\n      c.translate(mid, 0);\n      const spots',
'''      hung.forEach((h, i) => {
        const on = doings[i];
        if (on.t >= 0) on.t += dt;
        if (h.kind === "broom" ? on.t > LAPS : on.t > 7) {
          if (h.kind === "broom") h.v += 2.4;
          on.t = -1;
        }
        // Nobody saw who, but there's a new biscuit.
        if (h.kind === "biscuit" && on.n >= 3 && on.t < 0) {
          on.n = 0;
          h.in = 0;
          h.v = 1;
        }
        on.near = Math.max(0, on.near - dt * 0.5);
      });
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, w, H);
      c.translate(mid, 0);
      const spots''')
a=s.index('      for (const h of hung) {\n        const p = shape('); b=s.index('      bits.forEach((bit, n) => bit[12].x > -mid - 20 && laid(')
s=s[:a]+s[b:]
r('''      for (const f of falling) {''','''@@F''')
a=s.index('@@F'); b=s.index('      const end = tail[60];\n      plug(')
s=s[:a]+'''      hung.forEach((h, i) => {
        const p = shape(h.span, h.t, spans[h.span].q, spans[h.span].l);
        if (p.x < -mid - 60 || !h.art) return;
        const on = doings[i];
        c.save();
        c.translate(p.x, p.y);
        c.rotate(h.a);
        // Let down into place, not switched on.
        c.globalAlpha = sat(h.in * 2);
        c.translate(0, (1 - h.in) ** 3 * -16);
        h.art.draw(c, t, still ? { ...on, t: on.t < 0 ? -1 : 1 } : on);
        c.restore();
        if (h.kind !== "broom" || on.t < 0 || still) return;
        // Off it goes.
        const u = on.t / LAPS;
        const f = (u < 0.5 ? 2 * u * u * 0.94 + u * 0.03 : 1 - (2 * (1 - u) ** 2 * 0.94 + (1 - u) * 0.03)) * (LAP.length - 1);
        const [x, y, a] = through(LAP, f);
        const [x2, y2] = through(LAP, Math.min(LAP.length - 1, f + 0.1));
        const way = Math.atan2(y2 - y, x2 - x);
        const lay = sat(on.t * 3) * sat((LAPS - on.t) * 3);
        const [bx, by] = [p.x + x + BROOM.x * 0, p.y + BROOM.y + y];
        c.save();
        c.translate(bx, by);
        // It's drawn pointing left, so it's turned round to go the other way.
        c.rotate((way + Math.PI) * lay + (way + Math.PI > Math.PI * 1.5 ? -TURN * (1 - lay) * 0 : 0) + a * 0);
        if (Math.cos(way) > 0 && lay > 0.5) c.scale(1, -1);
        c.drawImage(broomstick(), -48 - BROOM.x, -12 - BROOM.y, 96, 100);
        c.restore();
        if (Math.random() < dt * 60) sparks.push({ x: bx - Math.cos(way) * 34, y: by - Math.sin(way) * 34, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, s: 0.5 + Math.random() * 1.1, age: 0, life: 0.5 + Math.random() * 0.9 });
        // Anything it goes near gets rattled.
        now.forEach((b, n) => {
          if (Math.abs(b.x - bx) < 15 && Math.abs(b.y + 12 - by) < 26) knockOne(n, Math.cos(way) * 8);
        });
      });
      snow.step(still ? 0 : dt);
      snow.draw(c);
      for (const q of crumbs) {
        q.age += dt;
        q.vy += 640 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        c.save();
        c.globalAlpha = sat((0.9 - q.age) * 3);
        c.translate(q.x, q.y);
        c.rotate(q.r + q.age * 9);
        c.fillStyle = q.s > 1.6 ? "#c07a35" : "#e0ab68";
        c.fillRect(-q.s / 2, -q.s / 2, q.s, q.s * 0.8);
        c.restore();
      }
      for (let i = crumbs.length - 1; i >= 0; i--) if (crumbs[i].age > 0.9) crumbs.splice(i, 1);
      c.globalCompositeOperation = "lighter";
      for (const q of sparks) {
        q.age += dt;
        q.vy += 60 * dt;
        q.x += q.vx * dt;
        q.y += q.vy * dt;
        const life = sat(1 - q.age / q.life);
        shine(c, q.x, q.y, 5 + q.s * 3, "255 206 120", 0.5 * life, 0.2);
        c.fillStyle = `rgb(255 246 214 / ${life})`;
        c.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s);
      }
      c.globalCompositeOperation = "source-over";
      for (let i = sparks.length - 1; i >= 0; i--) if (sparks[i].age > sparks[i].life) sparks.splice(i, 1);
      c.globalAlpha = 1;
'''+s[b:]
r(''' + (way + Math.PI > Math.PI * 1.5 ? -TURN * (1 - lay) * 0 : 0) + a * 0''','')
r('p.x + x + BROOM.x * 0, p.y','p.x + x, p.y')
r('const [x, y, a] = through(LAP, f);','const [x, y] = through(LAP, f);')
s=re.sub(r'const LAP = \[.*?\];\n', lambda m: 'const LAP = '+re.sub(r'\[(-?\d+), (-?\d+), -?[\d.]+\]',r'[\1, \2]',m.group(0)[len('const LAP = '):]), s, flags=re.S)
# shed
a=s.index('    const shed = (span: number, n: number'); b=s.index('    knock.current = (power) => {')
s=s[:a]+'''    const shed = (span: number, n: number, x: number, y: number, push = 0, wait = 0) => {
      const key = `${span}:${n}`;
      const had = lies.get(key) ?? 0;
      if (had < 0.35) return;
      lies.set(key, 0);
      snow.drop(x, y - 3, 32, 5.4 * had, push, wait);
      // It's a weight off, so the wire comes up.
      spans[span].lv -= 5 * had;
    };
    const cleared = (i: number, push = 0, wait = 0) => {
      const b = now[i];
      const n = i - now.findIndex((o) => o.span === b.span) + 1;
      shed(b.span, n, b.x - 23, b.y, push, wait + (push > 0 ? 0 : 0.05));
      shed(b.span, n + 1, b.x + 23, b.y, push, wait + (push > 0 ? 0.05 : 0));
      if (heap[i] > 0.35) snow.drop(b.x, b.y + 2, 10, 5 * heap[i], push * 0.6, wait);
      heap[i] = 0;
    };
    const knockOne = (i: number, speed: number) => {
      const b = now[i];
      if (b.near > 0.75) return;
      b.near = 1;
      b.v -= speed * 0.42;
      cleared(i, speed / 13);
      for (const j of [i - 1, i + 1]) if (now[j]) now[j].v -= speed * 0.1;
      ping(1500 + ((i * 7) % 12) * 118, 0.016, 0.7);
    };
'''+s[b:]
a=s.index('          const n = i - now.findIndex((o) => o.span === 1) + 1;\n          window.setTimeout'); b=s.index('        });\n      spans[1].v += 95 * power;')
s=s[:a]+'''          cleared(i, 0, Math.random() * 0.4);
'''+s[b:]
a=s.index('        b.near = 1;\n        b.v -= (speed || 6)'); b=s.index("      });\n    };\n    const nudge")
s=s[:a].replace('|| b.near > 0.75) return;\n','|| b.near > 0.75) return;\n')+'        knockOne(i, speed || 6);\n'+s[b:]
a=s.index('      for (const h of hung) if (Math.abs(h.x - x) < 11'); b=s.index('    addEventListener("pointermove", nudge')
s=s[:a]+'''      hung.forEach((h, i) => {
        const [lx, ly] = [h.x + Math.sin(h.a) * -38, h.y + Math.cos(h.a) * 40];
        if (h.held) {
          // It follows your hand, on the end of its string.
          const to = Math.max(-1.2, Math.min(1.2, -Math.atan2(x - h.x, Math.max(8, y - h.y))));
          h.v = (to - h.a) * 16;
          return;
        }
        if (Math.abs(lx - x) > 24 || Math.abs(ly - y) > 28) return;
        if (doings[i].near < 0.4) h.v -= Math.max(-3.6, Math.min(3.6, (e.movementX || 3) * 0.34));
        doings[i].near = 1;
      });
    };
    const grab = (e: Event) => {
      const { i, on } = (e as CustomEvent<{ i: number; on: boolean }>).detail;
      hung[i].held = on;
      run.wake();
    };
    const acted = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      const [h, on] = [hung[i], doings[i]];
      if (h.kind === "broom" && on.t >= 0) return;
      const was = on.t;
      on.t = 0;
      if (h.kind === "biscuit") {
        if (on.n >= 3) return void (on.t = was);
        on.n++;
        hush(2600, 0.1, 0.09);
        hush(1700, 0.08, 0.08, 0.07);
        h.v += 1.5;
        if (!still) for (let n = 0; n < (on.n === 3 ? 26 : 13); n++) crumbs.push({ x: h.x + 10 - (on.n - 1) * 8 + (Math.random() - 0.5) * 14, y: h.y + 32 + (Math.random() - 0.5) * 22, vx: (Math.random() - 0.4) * 90, vy: -40 - Math.random() * 70, s: 0.7 + Math.random() * 2, r: Math.random() * 7, age: 0 });
      } else if (h.kind === "bell") {
        h.v += 3.4;
        [0, 150, 300, 450].forEach((ms, n) => window.setTimeout(() => ping(1180, 0.035 * (1 - n * 0.2), 1.6), ms));
        snow.dust(h.x, h.y, 6, 30);
      } else if (h.kind === "remembrall") {
        ping(620, 0.02, 1.2);
        h.v += 0.9;
      } else if (h.kind === "broom") {
        hush(700, 0.09, 0.5);
        h.v -= 2.2;
        cleared(Math.min(now.length - 1, HANG[h.i][0]), 0.5);
      } else ping(1700, 0.02, 0.4);
      run.wake();
    };
    el.addEventListener("orn:grab", grab);
    el.addEventListener("orn:act", acted);
'''+s[b:]
r('    return () => {\n      run.stop();\n      clearInterval(poll);','    return () => {\n      gone = true;\n      doings.forEach((d) => Object.assign(d, { t: -1, near: 0, n: 0 }));\n      run.stop();\n      clearInterval(poll);')
r('''      <Pinned kind="mistletoe" egg="nargle" label="A bit of mistletoe" says="probably nargles" />
      <Pinned kind="sock" egg="sock" label="An odd sock" says="somewhere, an elf is free" />''','''      {TRIMS.map((_, i) => (
        <Pinned key={i} i={i} />
      ))}''')
a=s.index("/** Two of the things on the string"); b=s.index('/** Snow along the top of a bit of wire.')
s=s[:a]+'''/** Each of them can be taken hold of, and each of them has got something to say for itself. */
function Pinned({ i }: { i: number }) {
  const h = TRIMS[i];
  const [told, setTold] = useState("");
  const timer = useRef(0);
  const from = useRef<{ x: number; y: number; far: number } | null>(null);
  const tell = (name: string, detail: unknown) => document.querySelector(".eve-string")?.dispatchEvent(new CustomEvent(name, { detail }));
  const press = () => {
    if (from.current && from.current.far > 9) return;
    tell("orn:act", i);
    if (h.egg) find(h.egg);
    const at = h.kind === "biscuit" ? Math.max(0, doings[i].n - 1) : doings[i].says++;
    setTold(h.says[at % h.says.length]);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setTold(""), 3600);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <>
      <button
        type="button"
        className="eve-pinned"
        aria-label={h.label}
        data-side={h.span ? undefined : ""}
        style={{ transform: `translate(${h.x - 24}px, ${h.y + 12}px)` }}
        onPointerDown={(e) => {
          if (e.button) return;
          from.current = { x: e.clientX, y: e.clientY, far: 0 };
          if (e.pointerType !== "mouse") return;
          e.currentTarget.setPointerCapture(e.pointerId);
          tell("orn:grab", { i, on: true });
        }}
        onPointerMove={(e) => from.current && (from.current.far = Math.max(from.current.far, Math.hypot(e.clientX - from.current.x, e.clientY - from.current.y)))}
        onPointerUp={() => tell("orn:grab", { i, on: false })}
        onPointerCancel={() => tell("orn:grab", { i, on: false })}
        onClick={press}
        onKeyDown={() => (from.current = null)}
      />
      <p className="eve-pinned-says" data-told={told ? "" : undefined} role="status" style={{ transform: `translate(${h.x}px, ${h.y + 80}px)` }}>
        <span>{told}</span>
      </p>
    </>
  );
}

'''+s[b:]
# Drift with powder
r('''    let lumps: Lump[] = [];
    let dust: { x: number; y: number; vx: number; vy: number; s: number; life: number }[] = [];''','''    const snow = new Powder();
    // Once it's off, it isn't the edge's any more.
    let due: { x: number; n: number; wait: number; push: number }[] = [];''')
r('''    type Lump = { x: number; n: number; y: number; dx: number; vx: number; vy: number; r: number; vr: number; wait: number; life: number };
''','')
a=s.index('      for (const l of lumps) {\n        if (l.wait > 0) continue;\n        c.save();'); b=s.index('    const run = loop(el, (_, dt) => {\n      for (let i = 0; i < n; i++) if (!off.current')
s=s[:a]+'''      c.globalAlpha = 1;
      snow.draw(c);
      c.globalAlpha = 1;
    };
'''+s[b:]
a=s.index('      for (const l of lumps) {\n        if ((l.wait -= dt) > 0)'); b=s.index('    shake.current = (at) => {')
s=s[:a]+'''      for (const l of due) {
        if ((l.wait -= dt) > 0) continue;
        let deepest = 0;
        for (let i = 0; i < l.n; i++) {
          deepest = Math.max(deepest, lies[l.x + i]);
          lies[l.x + i] = 0;
        }
        snow.drop((l.x + l.n / 2) * COL, BASE - deep * 0.4, l.n * COL, (deep * 0.85 + 2) * deepest, l.push);
      }
      due = due.filter((l) => l.wait > 0);
      snow.step(dt);
      paint();
      return snow.busy || due.length > 0 || (!off.current && lies.some((g) => g < 1));
    });
'''+s[b:]
r('''          const long = Math.min(n - i, 2 + Math.floor(Math.random() * 5));''','''          const long = Math.min(n - i, 4 + Math.floor(Math.random() * 6));''')
r('''            lumps.push({ x: i, n: long, y: 0, dx: 0, vx: (Math.random() - 0.5) * 34, vy: -20 - Math.random() * 40, r: 0, vr: (Math.random() - 0.5) * 3.4, wait: Math.random() * 0.24, life: 1.6 });''','''            // It starts where you touched it, and the rest goes because the first bit did.
            due.push({ x: i, n: long, wait: at === undefined ? Math.random() * 0.34 : Math.abs((i + long / 2) * COL - at) / 260 + Math.random() * 0.05, push: at === undefined ? 0 : Math.sign((i + long / 2) * COL - at) * 0.5 });''')
open(p,'w',encoding='utf8',newline='\n').write(s)
p='src/eve/store.ts'
s=open(p,encoding='utf8').read()
r('  sock: { points: 10,','  remembrall: { points: 10, why: "for forgetting something important", hint: "a glass ball, on the lights, with smoke in it" },\n  sock: { points: 10,')
r('  secret: { points: 10,','  author: { points: 10, why: "for asking who’s to blame", hint: "ask the diary who made all this" },\n  secret: { points: 10,')
r('geminio: { points: 10, why: "for making another one", hint: "copying, the proper way" }','geminio: { points: 10, why: "for having a valid ticket", hint: "a ticket nobody’s punched yet" }')
r('(e !== "nargle" && e !== "sock")','(e !== "nargle" && e !== "sock" && e !== "remembrall")')
open(p,'w',encoding='utf8',newline='\n').write(s)
p='src/eve/tray.tsx'
s=open(p,encoding='utf8').read()
r('sock: ".eve-string", map','sock: ".eve-string", remembrall: ".eve-string", author: ".eve-diary", map')
open(p,'w',encoding='utf8',newline='\n').write(s)
p='src/eve/eve.css'
s=open(p,encoding='utf8').read()
r('left: 50%; width: 26px; height: 32px; border-radius: 8px; cursor: pointer; outline: none; }','left: 50%; width: 48px; height: 56px; border-radius: 14px; cursor: grab; outline: none; touch-action: manipulation; }\n.eve-pinned:active { cursor: grabbing; }')
open(p,'w',encoding='utf8',newline='\n').write(s)
