import re
def load(p): return open(p,encoding='utf8').read()
def save(p,s): open(p,'w',encoding='utf8').write(s)
def r(a,b,n=1):
    global s
    assert a in s,a
    s=s.replace(a,b,n)
p='src/eve/weather.tsx'; s=load(p)
# crystals: finer, softer, seen through a bit of air
r('    c.shadowColor = tint;\n    c.shadowBlur = 3;\n','    c.filter = "blur(0.7px)";\n    c.globalAlpha = 0.85;\n')
r('c.lineWidth = 0.085;','c.lineWidth = 0.052;'); r('c.lineWidth = 0.05;','c.lineWidth = 0.035;')
r('''      const g = x.createRadialGradient(32, 32, 4, 32, 32, 31);
      g.addColorStop(0, "rgb(236 226 214 / 0.8)");
      g.addColorStop(0.75, "rgb(236 226 214 / 0.62)");
      g.addColorStop(1, "rgb(236 226 214 / 0)");''','''      const g = x.createRadialGradient(32, 32, 0, 32, 32, 31);
      g.addColorStop(0, "rgb(236 230 226 / 1)");
      g.addColorStop(0.4, "rgb(236 230 226 / 0.62)");
      g.addColorStop(0.75, "rgb(236 230 226 / 0.16)");
      g.addColorStop(1, "rgb(236 230 226 / 0)");''')
i=s.index('        ...some(150, 0'); j=s.index('      ];',i)
s=s[:i]+'''        ...some(170, 0, () => ({ s: 0.45 + r() * 0.55, a: 0.14 + r() * 0.3, v: 8 + r() * 7 })),
        ...some(96, 1, () => {
          const near = r() ** 2;
          return { s: 2.4 + near * 4.6, a: 0.4 + near * 0.42, v: 17 + near * 24 };
        }),
        ...some(26, 3, () => {
          const near = r();
          return { s: 9 + near * 13, a: 0.42 - near * 0.2, v: 42 + near * 34 };
        }),
        ...some(7, 2, () => ({ s: 11 + r() * 9, a: 0.62 + r() * 0.3, v: 23 + r() * 10 })),
'''+s[j:]
r('''        if (q.kind === 3) {
          c.drawImage(haze, q.x - q.s / 2, q.y - q.s / 2, q.s, q.s);
          continue;
        }''','''        if (q.kind === 3) {
          // Near enough to be out of focus, and quick enough to smear when it blows.
          const [vx, vy] = [air.wind * 46 * deep, q.v];
          c.save();
          c.translate(q.x, q.y);
          c.rotate(Math.atan2(vy, vx));
          c.scale(1 + Math.min(1.3, Math.abs(air.wind) * 0.7), 1);
          c.drawImage(haze, -q.s / 2, -q.s / 2, q.s, q.s);
          c.restore();
          continue;
        }''')
r('const deep = q.kind === 3 ? 1.6 :','const deep = q.kind === 3 ? 1.3 :')
save(p,s)

p='src/eve/glass.tsx'; s=load(p)
r('  return 3.9 + 24 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.5) ** 1.35 * (1 - Math.max(0, t - 0.8) * 1.1);','''  const swell = Math.sin(Math.min(1, t / 0.66) * Math.PI * 0.5) ** 1.5;
  const dome = Math.sqrt(1 - (Math.max(0, t - 0.66) / 0.37) ** 2);
  return 3.9 + 23.6 * swell * dome;''')
r('const R = 2.9;','const R = 3.1;')
i=s.index('    const gem = (g:'); j=s.index('    // Up top there',i)
s=s[:i]+'''    // Six sides and a flat top, each side catching the light or not. Cut once for every way up, and stamped.
    const cuts = new Map<string, HTMLCanvasElement>();
    const cut = (turn: number) => {
      const key = `${tint.current[1]}${turn}`;
      const had = cuts.get(key);
      if (had) return had;
      const [hot, mid, deep] = tint.current;
      const el = document.createElement("canvas");
      el.width = el.height = 48;
      const g = el.getContext("2d")!;
      g.translate(24, 24);
      const at = (i: number, r: number) => [Math.cos((i / 6) * Math.PI * 2 + turn / 5) * r, Math.sin((i / 6) * Math.PI * 2 + turn / 5) * r] as const;
      for (let i = 0; i < 6; i++) {
        const q = ((i + 0.5) / 6) * Math.PI * 2 + turn / 5;
        const face = Math.cos(q + 2.2);
        g.fillStyle = g.strokeStyle = face > 0.55 ? hot : face > -0.1 ? mid : deep;
        g.lineWidth = 0.7;
        g.beginPath();
        for (const p of [at(i, 11), at(i, 21.5), at(i + 1, 21.5), at(i + 1, 11)]) g.lineTo(p[0], p[1]);
        g.closePath();
        g.fill();
        g.stroke();
      }
      const t = g.createLinearGradient(-9, -9, 9, 9);
      t.addColorStop(0, hot);
      t.addColorStop(0.45, mid);
      t.addColorStop(1, mid);
      g.fillStyle = t;
      g.beginPath();
      for (let i = 0; i < 6; i++) g.lineTo(at(i, 11)[0], at(i, 11)[1]);
      g.fill();
      g.fillStyle = "rgb(255 255 255 / 0.8)";
      g.beginPath();
      g.ellipse(-6, -7, 3.6, 1.7, -0.7, 0, 7);
      g.fill();
      cuts.set(key, el);
      return el;
    };
    const gem = (g: { x: number; y: number; a: number }) => {
      const s = (R + 0.35) * (24 / 21.5);
      c.drawImage(cut(Math.floor(Math.abs(g.a) * 5) % 5), g.x - s, g.y - s, s * 2, s * 2);
    };
'''+s[j:]
i=s.index('    const store = Array.from'); j=s.index('    const wood =',i)
s=s[:i]+'''    const store: { x: number; y: number; a: number }[] = [];
    for (let y = NECK - 5, row = 0; y > 47; y -= R * 1.68, row++) {
      const room = wide(y) - R - 0.6;
      const n = Math.max(1, Math.floor((room * 2) / (R * 1.96)) + 1);
      // Heaped in the middle.
      for (let i = 0; i < n; i++) {
        const x = n === 1 ? (row % 2 ? 0.6 : -0.6) : -room + (i / (n - 1)) * room * 2;
        if (y < 58 && Math.abs(x) > (y - 45) * 1.9) continue;
        store.push({ x: x + (r() - 0.5) * 0.9, y: y + (r() - 0.5) * 1.3, a: r() * 7 });
      }
    }
    store.reverse();
'''+s[j:]
s=s.replace('gem(g, 0.96)','gem(g)')
s=re.sub(r'      const haze = c\.createLinearGradient\(0, 44, 0, 60\);.*?c\.fillRect\(-30, 40, 60, 20\);\n','',s,count=1,flags=re.S)
save(p,s)
p='src/eve/store.ts'; s=load(p)
r('["#ffd7a0", "#e07f2a", "#74330a"]','["#ffc470", "#d8691a", "#6d2805"]'); save(p,s)

p='src/eve/diary.tsx'; s=load(p)
r('- 0.5) * 2.6) * 0.13;','- 0.5) * 2.6) * 0.075;')
r('/ 2.4) ** 2)) * 0.12;','/ 2.4) ** 2)) * (left ? 0 : 0.12);')
r('px.data[i + 1] = 226 * sat(l - age * 0.055 - tide * 0.4 - gutter * 0.03);','px.data[i + 1] = 226 * sat(l - age * 0.055 - tide * 0.4 - gutter * 0.03 - blot * 0.35);')
r('px.data[i + 2] = 189 * sat(l - age * 0.19 - tide - gutter * 0.1);','px.data[i + 2] = 189 * sat(l - age * 0.19 - tide - gutter * 0.1 - blot * 1.1);')
save(p,s)

p='src/eve/cues.tsx'; s=load(p)
i=s.index('      const who = Math.floor(r() * 5);'); j=s.index('      if (who === 3) {',i)
s=s[:i]+'''      const who = Math.floor(r() * 5);
      if (who === 1 || who === 2) {
        const px = x + 5.5 + r() * 9;
        const body = new Path2D();
        body.arc(px, -29.6, 2.3, 0, 7);
        body.roundRect(px - 3.9, -26.9, 7.8, 2.6, [2.4, 2.4, 0, 0]);
        c.fill(body);
        if (who === 2) c.fill(new Path2D(`M${px - 4} -30.6 h8 l-2 -1.2 l-1.4 -4 l-2 1 l-1 3 Z`));
      }
'''+s[j:]
# underneath, and gentler light
r('    c.fillStyle = "#120e0d";\n    c.fillRect(6, -16, 238, 4);','    c.fillStyle = "#2a211d";\n    c.fillRect(6, -15, 238, 3.4);\n    c.fillRect(62, -12, 34, 5);\n    c.fillRect(140, -12, 46, 4);\n    c.fillStyle = "#4b3d35";\n    c.fillRect(6, -12, 238, 0.6);\n    for (const b of [24, 202]) c.fillRect(b, -10, 26, 2);')
i=s.index('        for (let i = 0; i < 3; i++) {\n          const wash'); j=s.index('        const beam',i)
s=s[:i]+'''        for (let i = 0; i < 3; i++)
          for (let n = 0; n < 8; n++) {
            const px = -88 - (i + 1) * 256 + 23 + n * 29.6;
            const wash = c.createRadialGradient(px, 0, 0, px, 0, 24);
            wash.addColorStop(0, "rgb(255 170 80 / 0.2)");
            wash.addColorStop(1, "rgb(255 150 60 / 0)");
            c.fillStyle = wash;
            c.fillRect(px - 24, 0.8, 48, 22);
          }
'''+s[j:]
i=s.index('        const beam ='); j=s.index('        c.globalCompositeOperation = "source-over";\n        const nod',i)
s=s[:i]+'''        const lamp = c.createRadialGradient(125, -27, 0, 125, -27, 34);
        lamp.addColorStop(0, "rgb(255 240 196 / 0.75)");
        lamp.addColorStop(0.15, "rgb(255 214 140 / 0.26)");
        lamp.addColorStop(1, "rgb(255 190 110 / 0)");
        c.fillStyle = lamp;
        c.fillRect(90, -62, 70, 70);
        // A long soft reach ahead of it, not a searchlight.
        c.save();
        c.translate(125, -26);
        c.scale(1, 0.17);
        const reach = c.createRadialGradient(20, 0, 0, 20, 0, 190);
        reach.addColorStop(0, "rgb(255 220 150 / 0.2)");
        reach.addColorStop(0.4, "rgb(255 206 130 / 0.07)");
        reach.addColorStop(1, "rgb(255 200 120 / 0)");
        c.fillStyle = reach;
        c.fillRect(0, -190, 220, 380);
        c.restore();
'''+s[j:]
# sign: knocked about, not bitten
r('[[6, top + 3, 6, 2], [w - 5, h - 10, 8, 5], [w - 7, top + 24, 3.4, 9], [22, h - 9, 4, 12]]','[[5, top + 1, 3.6, 2], [w - 5, h - 10, 4.6, 5], [w - 5, top + 24, 1.9, 9], [24, h - 9, 2, 12]]')
r('[1, "#17110d"]','[1, "#4a3b30"]')
r('<path pathLength={1} d="M148 45 C190 28 246 30 283 66" />','<path pathLength={1} d="M184 34 C218 26 258 34 281 66" />')
r('<path pathLength={1} d="M132 118 C176 132 196 96 226 100 C256 104 254 92 279 87" />','<path pathLength={1} d="M134 121 C166 130 186 104 212 105 C236 106 244 96 261 90" />')
r('<path pathLength={1} d="M270 82 L280 87 L272 94" />','<path pathLength={1} d="M251 86 L262 89 L256 99" />')
r('<path pathLength={1} d="M273 63 L284 67 L282 55" />','<path pathLength={1} d="M271 62 L282 67 L281 55" />')
r('<svg viewBox="0 0 40 60" aria-hidden>\n        <path d="M20 58 C9 40 13 20 18 3 M21 58 C31 42 25 22 19 3" />\n        <path d="M14 5 C9 -1 14 -4 19 3 C25 -4 30 0 24 5" />','<svg viewBox="0 0 60 100" aria-hidden>\n        <path d="M30 98 C14 74 12 34 28 6 M30 98 C47 74 48 36 31 6" />\n        <path d="M24 7 h12 M24 10 h12" />\n        <path d="M29 8 C17 -2 14 9 27 9 M31 8 C44 -3 46 10 33 9 M28 9 L20 22 M32 9 L38 24" />')
save(p,s)

p='src/eve/eve.css'; s=load(p)
r('.eve-notes .is-one { left: 6px; top: 34px; width: 150px;','.eve-notes .is-one { left: 6px; top: 30px; white-space: nowrap;')
r('.eve-tag { position: absolute; z-index: 5; left: calc(100% - 79px); top: 146px; width: 132px; height: 230px; transform-origin: 66px 0; pointer-events: none; }','.eve-tag { position: absolute; z-index: 5; left: calc(100% - 81px); top: 104px; width: 138px; height: 300px; transform-origin: 69px 0; pointer-events: none; }')
r('left: 46px; top: -2px; width: 40px; height: 78px;','left: 39px; top: 0; width: 60px; height: 142px; ')
r('.eve-tag button { position: absolute; left: 6px; top: 60px; width: 120px; height: 158px;','.eve-tag button { position: absolute; left: 3px; top: 122px; width: 132px; height: 174px;')
s=s.replace('font: 600 15.5px/19px var(--hand); white-space: nowrap; color: #2b2450; }','font: 600 15px/19px var(--hand); white-space: nowrap; color: #2b2450; }')
r('.eve-tag em { position: absolute; right: 7px; bottom: 25px;','.eve-tag em { position: absolute; right: 9px; bottom: 9px;')
r('rotate: -13deg; font: 400 13px/1','rotate: -7deg; font: 400 13px/1')
r('color: var(--faint); }\n.eve-tally li::before','color: #97866a; }\n.eve-tally li::before')
save(p,s)
