import re
def load(p): return open(p,encoding='utf8').read()
def save(p,s): open(p,'w',encoding='utf8').write(s)
def r(a,b):
    global s
    assert a in s,a
    s=s.replace(a,b,1)
p='src/eve/eve.tsx'; s=load(p)
r('''      const el = ref.current!;
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      el.width = w * K;''','''      const el = ref.current!;
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      if (!w || !h) {
        // Hidden for now, on a narrow screen. Draw it if there's ever room.
        look = new ResizeObserver(() => {
          if (!el.offsetWidth || !el.offsetHeight) return;
          look?.disconnect();
          paint();
        });
        return look.observe(el);
      }
      el.width = w * K;''')
r("    let gone = false;\n    Promise.all(['80px","    let gone = false;\n    let look: ResizeObserver | undefined;\n    const paint = () => {\n@@Promise.all(['80px")
i=s.index("@@"); j=s.index("    return () => void (gone = true);",i)
seg=s[i+2:j]
k=seg.index('.then(() => {'); body=seg[k+len('.then(() => {\n'):seg.rindex('    });')]
s=s[:i]+body+"    };\n    "+seg[:k]+".then(paint);\n    return () => {\n      gone = true;\n      look?.disconnect();\n    };"+s[j+len("    return () => void (gone = true);"):]
save(p,s)
p='src/eve/eggs.tsx'; s=load(p)
r('import { useCanvas } from "./eve";','import { fbm, useCanvas } from "./eve";')
i=s.index('  // Torn along the bottom and the sides'); j=s.index('  return (\n    <div className="eve-news-shade">')
s=s[:i]+'''  // The paper's drawn once and left alone, so the photograph can move without redoing all of it.
  const paper = useCanvas((c, W, H) => {
    const pad = 30;
    const [w, h] = [W - pad * 2, H - pad * 2];
    const j = (n: number) => Math.abs(Math.sin(n * 91.7) * 43758.5) % 1;
    c.translate(pad, pad);
    // Torn along the bottom and the sides, by hand, against a ruler that wasn't very straight.
    const torn = new Path2D();
    for (let i = 0; i <= 90; i++) torn.lineTo((i / 90) * w, j(i) * 2);
    for (let i = 0; i <= 90; i++) torn.lineTo(w - j(i + 100) * 2.4, (i / 90) * h);
    for (let i = 90; i >= 0; i--) torn.lineTo((i / 90) * w, h - j(i + 300) * 4.6);
    for (let i = 90; i >= 0; i--) torn.lineTo(j(i + 500) * 2.4, (i / 90) * h);
    torn.closePath();
    c.fillStyle = "#dcc79b";
    c.shadowColor = "rgb(0 0 0 / 0.6)";
    c.shadowBlur = 40;
    c.shadowOffsetY = 20;
    c.fill(torn);
    c.shadowColor = "transparent";
    c.save();
    c.clip(torn);
    const small = document.createElement("canvas");
    [small.width, small.height] = [Math.ceil(w / 3), Math.ceil(h / 3)];
    const sc = small.getContext("2d")!;
    const px = sc.createImageData(small.width, small.height);
    for (let y = 0; y < small.height; y++)
      for (let x = 0; x < small.width; x++) {
        const a = Math.max(0, fbm(x / 26, y / 20) - 0.36) * 0.62 + j(x * 3 + y * 977) * 0.05;
        px.data.set([104, 64, 22, a * 255], (y * small.width + x) * 4);
      }
    sc.putImageData(px, 0, 0);
    c.imageSmoothingQuality = "high";
    c.drawImage(small, 0, 0, w, h);
    const g = c.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.42, w / 2, h * 0.45, Math.hypot(w, h) * 0.56);
    g.addColorStop(0, "rgb(116 74 28 / 0)");
    g.addColorStop(1, "rgb(116 74 28 / 0.42)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    // Folded in half, for posting.
    const f = c.createLinearGradient(0, h / 2 - 8, 0, h / 2 + 8);
    f.addColorStop(0, "rgb(70 42 14 / 0)");
    f.addColorStop(0.48, "rgb(70 42 14 / 0.2)");
    f.addColorStop(0.54, "rgb(255 244 214 / 0.34)");
    f.addColorStop(1, "rgb(255 244 214 / 0)");
    c.fillStyle = f;
    c.fillRect(0, h / 2 - 8, w, 16);
    c.restore();
  });
'''+s[j:]
r('    <div className="eve-news-shade">\n      <article className="eve-news" style={{ clipPath: edge }}>','    <div className="eve-news-shade">\n      <canvas ref={paper} aria-hidden />\n      <article className="eve-news">')
r('Array.from({ length: 11 }','Array.from({ length: 18 }')
r('"--dx": `${40 + ((i * 53) % 130)}px`, "--dy": `${-30 - ((i * 37) % 100)}px`, "--s": 1.6 + ((i * 7) % 5) * 0.45','"--dx": `${24 + ((i * 53) % 120)}px`, "--dy": `${-16 - ((i * 37) % 84)}px`, "--s": 0.8 + ((i * 7) % 5) * 0.28')
r('calc(','calc(') if 'calc(' in s else None
save(p,s)
p='src/eve/eve.css'; s=load(p)
s=re.sub(r'\.eve-news-shade \{ filter:[^}]*\}','.eve-news-shade { position: relative; rotate: -0.5deg; margin-inline: -14px; }\n.eve-news-shade > canvas { position: absolute; inset: -30px; width: calc(100% + 60px); height: calc(100% + 60px); max-width: none; pointer-events: none; }',s,count=1)
s=re.sub(r'(\.eve-news \{ position: relative;[^;]*;[^;]*; font-family: var\(--serif\);)\n  background:.*?#dcc79b; \}',r'\1 }',s,count=1,flags=re.S)
r('url(' if False else '.eve-perch { margin-top: 34px; }','.eve-perch { padding-top: 40px; }')
s=re.sub(r'left: 50%; bottom: 0; padding: 60px 90px 30px; background: radial-gradient\([^;]*;','left: 50%; bottom: 26px; padding: 11px 24px 13px; border: 1px solid rgb(214 171 98 / 0.4); border-radius: 99px; background: #1f1511; box-shadow: 0 10px 28px rgb(0 0 0 / 0.55);',s,count=1)
s=s.replace('calc(var(--i) * 75ms)','calc(var(--i) * 55ms)')
s=re.sub(r'(\.eve-ruled b \{[^}]*background: )radial-gradient\([^;]*;',r'\1radial-gradient(closest-side, rgb(250 242 230 / 0.6), rgb(244 234 220 / 0.42) 60%, rgb(240 228 212 / 0.12) 84%, transparent);',s,count=1)
s+='''.owls #in-place button[data-state]:disabled { opacity: 1; filter: none; }
'''
save(p,s)
