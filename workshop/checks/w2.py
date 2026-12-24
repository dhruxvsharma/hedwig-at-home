def ed(p,prs):
    s=open(p,encoding='utf8').read()
    for a,b in prs:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
ed('src/eve/weather.tsx',[('      gone = true;\n      doings','      gone = true;\n      el.removeEventListener("orn:grab", grab);\n      el.removeEventListener("orn:act", acted);\n      doings')])
ed('src/eve/powder.ts',[('const s = 0.55 + Math.random() ** 2.4 * 2.3;','const s = 0.42 + Math.random() ** 2.8 * 1.75;'),
 ('const s = f.s * (1.25 - u * 0.3);\n      c.drawImage(dot, f.x - s, f.y - s, s * 2, s * 2);','''const s = f.s * (1.2 - u * 0.45);
      // It smears a bit when it's quick, and tumbles when it isn't.
      const [w, h] = [s * (0.78 + 0.3 * Math.sin(f.age * 7 + f.p)), s * (1 + sat(f.vy / 260) * 0.7)];
      c.drawImage(dot, f.x - w, f.y - h, w * 2, h * 2);'''),
 ('Math.round(3 + c.w * 0.42)','Math.round(5 + c.w * 0.6)'),('this.flecks.length < 420','this.flecks.length < 620'),
 ('const fast = 26 + f.s * 44;','const fast = 22 + f.s * 58;'),
 ('c.w * 1.25, c.vy * 0.28, 0.42)','c.w * 1.5, c.vy * 0.3, 0.5)')])
s=open('src/eve/ornaments.ts',encoding='utf8').read()
a=s.index('        const [wx, wy] = ['); b=s.index('        px.data[i] = red ?')
s=s[:a]+'''        // Slow curls of it, not clouds. You can see the dark through the gaps.
        const swirl = d * 2.4 + seed;
        const [su, sv] = [u * Math.cos(swirl) - v * Math.sin(swirl), u * Math.sin(swirl) + v * Math.cos(swirl)];
        const [wx, wy] = [fbm(su * 0.8 + seed, sv * 0.8 + 4) - 0.5, fbm(su * 0.8 + 9, sv * 0.8 + seed) - 0.5];
        const curl = Math.sin((su + wx * 2.2) * 3.1 + (sv + wy * 2.2) * 1.7 + seed) * 0.5 + 0.5;
        const a = sat((curl * 0.8 + (fbm(su * 1.1 + 20, sv * 1.1) - 0.5) * 0.7 - 0.26) * 1.5) * sat((0.98 - d) * 3) * 0.92;
        const l = 0.42 + curl * 0.5 - v * 0.16 - u * 0.1;
'''+s[b:]
s=s.replace('px.data[i] = red ? 130 + 125 * sat(l) : 150 + 100 * sat(l);','px.data[i] = red ? 118 + 137 * sat(l) : 168 + 82 * sat(l);').replace(': 146 + 96 * sat(l);',': 160 + 82 * sat(l);').replace(': 158 + 84 * sat(l);',': 158 + 76 * sat(l);')
s=s.replace('["#8fa35c", "#a3b36a", "#7b9150", "#94a85e"]','["#7c8c4c", "#909f5a", "#687c42", "#82934f"]')
s=s.replace('new Path2D("M0 0 C4 -5 13.4 -6 18.6 -2.2 C20.6 0 19.4 2.4 17 3.2 C11.4 5 4 3.6 0 0 Z")','new Path2D("M0 0 C4 -3.6 13 -5 19.4 -2.2 C21.2 -0.4 20 1.8 17.6 2.3 C11.4 3.6 4 2.6 0 0 Z")')
s=s.replace('pillow(g, leafAt(l), 3.4, 150);','pillow(g, leafAt(l), 1.8, 120);').replace('{ bump: 3.6, gloss: 0.2, sharp: 26, warm: 0.2, shade: 0.5 }','{ bump: 3, gloss: 0.12, sharp: 16, warm: 0.24, grain: 0.05, shade: 0.42 }')
open('src/eve/ornaments.ts','w',encoding='utf8',newline='\n').write(s)
