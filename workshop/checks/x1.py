import re
p='src/eve/weather.tsx'
s=open(p,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert a in s,a[:90]; s=s.replace(a,b,n)
r('import { broomstick, BROOM, MAKE, type Hung, type Orn } from "./ornaments";','import { Hanging, inFlight, MAKE, place, type Hung, type Orn } from "./ornaments";')
r('  [19, "remembrall"','  [21, "remembrall"'); r('  [23, "sock"','  [24, "sock"'); r('  [27, "mistletoe"','  [28, "mistletoe"')
r('return [{ ...talk, kind, i, span: a.span, t, ...shape(a.span, t, 0, 0) }];','return [{ ...talk, ...place(kind), kind, i, after, span: a.span, t, ...shape(a.span, t, 0, 0) }];')
r('const hung = TRIMS.map((h) => ({ ...h, a: 0, v: 0, held: false, art: null as Hung | null, in: 0 }));\n    // Made one at a time, and each is hung up when it\'s done.','const hung = TRIMS.map((h, i) => ({ ...h, body: new Hanging(h.kind, i), held: false, art: null as Hung | null, in: 0 }));\n    // Each is hung up when it turns up.')
r('hung.forEach((h) => line(() => !gone && (h.art = MAKE[h.kind]()), el));','hung.forEach((h, i) => void MAKE(h.kind).then((art) => gone || line(() => ((h.art = art), still ? (h.in = 1) : window.setTimeout(() => !gone && h.body.push(i % 2 ? 0.9 : -0.9, 0.7), 60), run.wake()), el)));')
i=s.index('          // A pendulum, about as long'); j=s.index('          h.in = Math.min(1',i)
s=s[:i]+'''          // If you've got hold of it, it goes where you are.
          h.body.step(dt, air.wind, h.held ? 0 : spans[h.span].v * -0.05);
          if (h.body.struck > 0.8) {
            const hard = Math.min(1, h.body.struck / 9);
            // A bell's four notes at once, and they don't quite agree.
            for (const [f, v, long] of [[0.5, 0.5, 2.6], [1, 1, 1.9], [1.19, 0.5, 1.4], [2.01, 0.4, 0.9]]) ping(1046 * f, 0.03 * hard * v, long);
            if (hard > 0.2) rings.push({ t: 0, at: h.after, hard });
          }
          h.body.struck = 0;
'''+s[j:]
r('          if (h.kind === "broom") h.v += 2.4;','          if (h.kind === "broom") h.body.push(5, 2);')
r('          h.in = 0;\n          h.v = 1;','          h.in = 0;\n          h.body.push(1.4, 1.5);')
r('      const spots = now.map((b, i) => {','      for (const q of rings) q.t += dt;\n      while (rings[0]?.t > 1.4) rings.shift();\n      const spots = now.map((b, i) => {')
r('        const beat = 0.93','        // Every time it\'s struck, it goes along the lights both ways.\n        const rung = rings.reduce((n, q) => n + q.hard * sat(1 - Math.abs(Math.abs(i - q.at - 0.5) - q.t * 15) / 2.2) * sat(1.3 - q.t), 0);\n        const beat = 0.93')
r('b.near * 0.5 + wave * 0.8','b.near * 0.5 + wave * 0.8 + rung * 0.7')
r('    const crumbs:','    const rings: { t: number; at: number; hard: number }[] = [];\n    const crumbs:')
i=s.index('        c.rotate(h.a);\n        // Let down'); j=s.index('        c.restore();\n        if (h.kind !== "broom"',i)
s=s[:i]+'''        // Let down into place, not switched on.
        c.globalAlpha = sat(h.in * 2);
        c.translate(0, (1 - h.in) ** 3 * -16);
        const lit = ((spots[h.after]?.bright ?? 1) + (spots[h.after + 1]?.bright ?? 1)) / 2;
        h.art.draw(c, t, still ? { ...on, t: on.t < 0 ? -1 : 1 } : on, h.body, sat(lit));
'''+s[j:]
r('const [bx, by] = [p.x + x, p.y + BROOM.y + y];','const [bx, by] = [p.x + x, p.y + 42 + y];')
r('c.drawImage(broomstick(), -48 - BROOM.x, -12 - BROOM.y, 96, 100);','inFlight(c, Math.sin(on.t * 2.4) * 0.5);')
r('x: bx - Math.cos(way) * 34, y: by - Math.sin(way) * 34','x: bx - Math.cos(way) * 52, y: by - Math.sin(way) * 52')
# nudge
i=s.index('        const [lx, ly] = [h.x + Math.sin(h.a)'); j=s.index('      });\n    };\n    const grab',i)
s=s[:i]+'''        const m = h.body;
        const [lx, ly] = [h.x - Math.sin(m.a) * h.mid, h.y + Math.cos(m.a) * h.mid];
        if (h.held) {
          // It follows your hand, on the end of its string.
          const to = Math.max(-1.2, Math.min(1.2, -Math.atan2(x - h.x, Math.max(8, y - h.y))));
          m.va = (to - m.a) * 18;
          return;
        }
        if (Math.abs(lx - x) > (h.kind === "broom" ? 46 : 27) || Math.abs(ly - y) > 32) return;
        const by = Math.max(-11, Math.min(11, e.movementX || 2));
        // Catch one side of it and it goes round. Catch the middle and it swings.
        m.push(-by * 0.13, by * (0.1 + Math.abs(lx - x) * 0.007));
        if (h.kind !== "bell" || Math.abs(by) > 1) doings[i].near = 1;
'''+s[j:]
r('        h.v += 1.5;\n','        h.body.push(1.6, 1.8);\n')
r("x: h.x + 10 - (on.n - 1) * 8 + (Math.random() - 0.5) * 14, y: h.y + 32","x: h.x + 14 - (on.n - 1) * 8 + (Math.random() - 0.5) * 16, y: h.y + 46")
r('        h.v += 3.4;\n        [0, 150, 300, 450].forEach((ms, n) => window.setTimeout(() => ping(1180, 0.035 * (1 - n * 0.2), 1.6), ms));\n        snow.dust(h.x, h.y, 6, 30);','        // A proper pull on it.\n        h.body.vb += h.body.b > 0 ? -15 : 15;\n        h.body.va += h.body.b > 0 ? 2.4 : -2.4;\n        cleared(h.after, 0.2);')
r('        h.v += 0.9;','        h.body.push(0.9, 3.4);'); r('        h.v -= 2.2;\n','        h.body.push(-5, -2);\n')
r('      } else ping(1700, 0.02, 0.4);','      } else {\n        ping(1700, 0.02, 0.4);\n        h.body.push(h.kind === "sock" ? 0.8 : 1.6, 1.4);\n      }')
r('style={{ transform: `translate(${h.x - 24}px, ${h.y + 12}px)` }}','style={{ transform: `translate(${h.x - 27}px, ${h.y + h.mid - 32}px)` }}')
r('${h.y + 80}px','${h.y + h.tall + 8}px')
open(p,'w',encoding='utf8',newline='\n').write(s)
p='src/eve/eve.css'
s=open(p,encoding='utf8').read()
r('left: 50%; width: 48px; height: 56px; border-radius: 14px; cursor: grab;','left: 50%; width: 54px; height: 62px; border-radius: 14px; cursor: grab;')
open(p,'w',encoding='utf8',newline='\n').write(s)
