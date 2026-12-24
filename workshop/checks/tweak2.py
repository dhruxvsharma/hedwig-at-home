p='src/components/hedwig-at-home-letter.ts'; s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert a in s,a
    s=s.replace(a,b,1)
r('  /** How coarse the paper is, 0 to 1. */','  /** From a school. A particular sort of school. */\n  school?: boolean;\n  /** How coarse the paper is, 0 to 1. */')
r('  /** Cornflower blue, cream wax,','''  /** Yellowish parchment, addressed in emerald green. You'd know it anywhere. */
  school: {
    weave: "laid", tone: "#8a5a22", school: true,
    paper: "#e2c892", card: "#f6ead0", ink: "#0e4a30", address: "#0b5638", foil: false, border: "ink", flap: "point", tooth: 1.1,
    wax: "#6d0f1a", gilt: true, lining: "moon", stamps: ["#7a2230", "#2f5a48"], mark: "#3a2620",
  },
  /** Cornflower blue, cream wax,''')
r('function wreath(','''/** The school crest: four quarters that don't get on, and an H in the middle. For home. */
function shield(c: C, x: number, y: number, size: number) {
  c.save();
  c.translate(x, y);
  c.scale(size / 24, size / 24);
  const edge = new Path2D("M-9 -10.6 Q-4.6 -8.8 0 -11.6 Q4.6 -8.8 9 -10.6 L9.6 -1 C9.6 5.6 5 9.6 0 12.4 C-5 9.6 -9.6 5.6 -9.6 -1 Z");
  c.lineWidth = 1.1;
  c.lineJoin = "round";
  c.stroke(edge);
  c.save();
  c.scale(0.84, 0.84);
  c.clip(edge);
  c.fillRect(-12, -14, 11.6, 13.4);
  c.fillRect(0.4, 0.2, 12, 14);
  // Something in the other two, so they don't feel left out.
  for (let i = 0; i < 4; i++) {
    c.fillRect(1.4, -11.6 + i * 2.7, 10, 0.8);
    c.fillRect(-11.4, 1.6 + i * 2.7, 10, 0.8);
  }
  c.restore();
  c.globalCompositeOperation = "destination-out";
  c.beginPath();
  c.arc(0, -0.6, 5.7, 0, 7);
  c.fill();
  c.globalCompositeOperation = "source-over";
  c.lineWidth = 0.8;
  c.beginPath();
  c.arc(0, -0.6, 4.9, 0, 7);
  c.stroke();
  c.fill(new Path2D("M-3.2 -4 L-0.5 -4 L-0.5 -3.4 L-1.1 -3.1 L-1.1 -1.1 L1.1 -1.1 L1.1 -3.1 L0.5 -3.4 L0.5 -4 L3.2 -4 L3.2 -3.4 L2.6 -3.1 L2.6 1.9 L3.2 2.2 L3.2 2.8 L0.5 2.8 L0.5 2.2 L1.1 1.9 L1.1 -0.1 L-1.1 -0.1 L-1.1 1.9 L-0.5 2.2 L-0.5 2.8 L-3.2 2.8 L-3.2 2.2 L-2.6 1.9 L-2.6 -3.1 L-3.2 -3.4 Z"));
  c.restore();
}
function wreath(''')
r('  if (kit.border === "foil") dress(sheet, kit, crest);\n  else if','  if (kit.school) sheet.print(sheet.mask((c) => shield(c, cx + 1, cy + 0.5, 28)), kit.address, 0.88);\n  else if (kit.border === "foil") dress(sheet, kit, crest);\n  else if')
r('      dove(x, 0, c + 0.2, 14.5);','      if (kit.school) shield(x, 0, c, 16);\n      else dove(x, 0, c + 0.2, 14.5);')
open(p,'w',encoding='utf8').write(s)
p='src/components/hedwig-at-home.tsx'; s=open(p,encoding='utf8').read()
r('midnight: "green" };','midnight: "green", school: "snowy" };'); open(p,'w',encoding='utf8').write(s)

p='src/eve/eve.tsx'; s=open(p,encoding='utf8').read()
r('''['20px "Fell"',''','''['80px "Bona"', '20px "Fell"',''')
r('paper?: "ivory" | "parchment" }','paper?: "school" | "parchment" }'); r('f.paper ?? "ivory"','f.paper ?? "school"')
s+='''
/* ---------------------------------------------------------------- the candles */

type Wax = { x: number; y: number; r: number; long: number; blur?: number; dim?: number };
// x from the middle of the page, y of the flame from the top of it. Furthest off first.
const CANDLES: Wax[] = [
  ...([[-668, 96], [-560, 210], [-505, 62], [-398, 158], [-316, 92], [-214, 66], [-96, 84], [36, 66], [168, 88], [262, 62], [372, 128], [470, 60], [548, 176], [650, 84], [-634, 330], [618, 300]] as const).map(([x, y], i) => ({ x, y, r: 2.6 + (i % 3) * 0.5, long: 24 + ((i * 7) % 5) * 4, blur: 1.1, dim: 0.62 })),
  { x: -600, y: 142, r: 5, long: 58 },
  { x: -452, y: 236, r: 5.4, long: 66 },
  { x: -352, y: 268, r: 4.4, long: 48 },
  { x: -268, y: 118, r: 4.2, long: 46, dim: 0.9 },
  { x: 312, y: 104, r: 4.4, long: 50, dim: 0.9 },
  { x: 338, y: 262, r: 4.8, long: 54 },
  { x: 438, y: 216, r: 5.6, long: 70 },
  { x: 590, y: 128, r: 5, long: 60 },
  { x: -540, y: 352, r: 8.4, long: 104 },
  { x: 546, y: 330, r: 7.8, long: 96 },
  { x: 690, y: 214, r: 9, long: 118, blur: 0.6 },
  { x: -706, y: 226, r: 9.4, long: 124, blur: 0.6 },
];
/** They've been up there for years. Nobody's found the wires. */
export function Candles() {
  const ref = useCanvas((c, w) => {
    CANDLES.forEach((k, i) => {
      const rr = rnd(i * 97 + 5);
      const dim = k.dim ?? 1;
      const r = k.r;
      c.save();
      c.translate(w / 2 + k.x, k.y);
      // The light it throws, first.
      c.globalCompositeOperation = "screen";
      const far = r * 17;
      const g = c.createRadialGradient(0, -r, 0, 0, -r, far);
      g.addColorStop(0, `rgb(255 176 84 / ${0.4 * dim})`);
      g.addColorStop(0.14, `rgb(244 144 60 / ${0.17 * dim})`);
      g.addColorStop(0.45, `rgb(190 96 40 / ${0.05 * dim})`);
      g.addColorStop(1, "transparent");
      c.fillStyle = g;
      c.fillRect(-far, -far - r, far * 2, far * 2);
      c.globalCompositeOperation = "source-over";
      c.filter = `${k.blur ? `blur(${k.blur * K}px) ` : ""}brightness(${0.55 + dim * 0.45})`;
      // Wax, with the flame's light soaking down into it.
      const top = r * 1.5;
      const body = new Path2D();
      const lean = (rr() - 0.5) * r * 0.5;
      body.moveTo(-r, top + lean * 0.5);
      body.quadraticCurveTo(-r * 0.5, top + r * 0.35, 0, top + r * 0.3);
      body.quadraticCurveTo(r * 0.5, top + r * 0.35, r, top - lean * 0.5);
      body.lineTo(r * 0.97, top + k.long - r * 0.3);
      body.quadraticCurveTo(r * 0.7, top + k.long + r * 0.42, 0, top + k.long + r * 0.36);
      body.quadraticCurveTo(-r * 0.7, top + k.long + r * 0.42, -r * 0.97, top + k.long - r * 0.3);
      body.closePath();
      const drips: [number, number, number][] = [0, 1, 2].map((n) => [(-0.74 + n * 0.72 + (rr() - 0.5) * 0.3) * r, r * (0.2 + rr() * 0.09), (0.16 + rr() * 0.42) * k.long]);
      const tone = c.createLinearGradient(0, top, 0, top + k.long);
      tone.addColorStop(0, "#ffdc9a");
      tone.addColorStop(0.1, "#fbc678");
      tone.addColorStop(0.32, "#d9a86a");
      tone.addColorStop(0.7, "#94704a");
      tone.addColorStop(1, "#4e3a29");
      const paint = (p: Path2D) => {
        c.fillStyle = tone;
        c.fill(p);
      };
      paint(body);
      c.save();
      c.clip(body);
      const round = c.createLinearGradient(-r, 0, r, 0);
      round.addColorStop(0, "rgb(40 20 8 / 0.62)");
      round.addColorStop(0.3, "rgb(255 236 200 / 0.2)");
      round.addColorStop(0.52, "rgb(255 236 200 / 0.05)");
      round.addColorStop(1, "rgb(34 16 6 / 0.7)");
      c.fillStyle = round;
      c.fillRect(-r, 0, r * 2, k.long + r * 3);
      c.restore();
      for (const [dx, dr, dl] of drips) {
        const run = new Path2D();
        run.roundRect(dx - dr, top + r * 0.1, dr * 2, dl, dr);
        run.ellipse(dx, top + dl, dr * 1.35, dr * 1.9, 0, 0, 7);
        c.save();
        c.shadowColor = "rgb(50 24 8 / 0.55)";
        c.shadowOffsetX = r * 0.16;
        c.shadowBlur = r * 0.5;
        paint(run);
        c.restore();
        c.fillStyle = "rgb(255 240 208 / 0.3)";
        c.beginPath();
        c.ellipse(dx - dr * 0.35, top + dl * 0.7, dr * 0.3, dl * 0.32, 0, 0, 7);
        c.fill();
      }
      // The pool of it at the top.
      c.fillStyle = "#fff0c0";
      c.beginPath();
      c.ellipse(0, top + r * 0.12, r * 0.86, r * 0.26, 0, 0, 7);
      c.fill();
      c.strokeStyle = "#2b170b";
      c.lineWidth = r * 0.2;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(0, top + r * 0.1);
      c.quadraticCurveTo(r * 0.1, top - r * 0.6, r * 0.22, top - r * 0.95);
      c.stroke();
      // Flame.
      c.save();
      c.rotate((rr() - 0.5) * 0.12);
      const h = r * 4.1;
      const f = (s: number, up: number) => new Path2D(`M0 ${top - r * 0.35} C${-r * 0.95 * s} ${top - r * 0.5} ${-r * 0.86 * s} ${top - h * 0.42 * up} 0 ${top - h * up} C${r * 0.86 * s} ${top - h * 0.42 * up} ${r * 0.95 * s} ${top - r * 0.5} 0 ${top - r * 0.35} Z`);
      const outer = c.createLinearGradient(0, top - h, 0, top);
      outer.addColorStop(0, "rgb(255 150 50 / 0.75)");
      outer.addColorStop(0.35, "#ffb84e");
      outer.addColorStop(0.75, "#ffd98a");
      outer.addColorStop(0.92, "rgb(150 130 190 / 0.6)");
      outer.addColorStop(1, "rgb(70 90 200 / 0.35)");
      c.shadowColor = "rgb(255 170 70 / 0.9)";
      c.shadowBlur = r * 2.6 * K;
      c.fillStyle = outer;
      c.fill(f(1, 1));
      c.shadowBlur = 0;
      const inner = c.createLinearGradient(0, top - h * 0.8, 0, top);
      inner.addColorStop(0, "rgb(255 236 170 / 0.7)");
      inner.addColorStop(0.4, "#fffbe8");
      inner.addColorStop(0.8, "#fff2c4");
      inner.addColorStop(1, "rgb(255 220 150 / 0)");
      c.fillStyle = inner;
      c.fill(f(0.56, 0.78));
      c.restore();
      c.restore();
    });
  });
  return <canvas ref={ref} aria-hidden className="eve-candles" />;
}

/* ------------------------------------------------------------------ the title */

/** Ours, letter by letter: sharp capitals, a tall one at either end, and an I that's been struck by something. */
export function Title() {
  const ref = useCanvas((c, w, h) => {
    const line = h * 0.66;
    const S = h * 0.5;
    const squeeze = 0.8;
    const glyphs: { ch: string; size: number; drop: number }[] = [];
    [..."HEDWIG AT HOME"].forEach((ch, i, all) => {
      const tall = i === 0 || i === all.length - 1 || i === 10;
      glyphs.push({ ch, size: ch === " " ? S : i === 7 || i === 8 ? S * 0.72 : tall ? S * (i === 10 ? 1.2 : 1.42) : S, drop: i === 0 || i === all.length - 1 ? S * 0.17 : i === 10 ? S * 0.08 : i === 7 || i === 8 ? -S * 0.12 : 0 });
    });
    const font = (size: number) => `${size}px "Bona"`;
    const wide = glyphs.map((g) => {
      c.font = font(g.size);
      return g.ch === "I" ? g.size * 0.34 : g.ch === " " ? g.size * 0.16 : c.measureText(g.ch).width * squeeze + g.size * 0.004;
    });
    const total = wide.reduce((a, b) => a + b, 0);
    const sheet = document.createElement("canvas");
    sheet.width = w * K;
    sheet.height = h * K;
    const m = sheet.getContext("2d")!;
    m.scale(K, K);
    m.translate((w - total) / 2, 0);
    let x = 0;
    glyphs.forEach((g, i) => {
      const mid = (x + wide[i] / 2 - total / 2) / (total / 2);
      // The line of it bows a little.
      const y = line + g.drop + mid * mid * S * 0.13 - S * 0.06;
      m.save();
      m.translate(x, y);
      if (g.ch === "I") {
        // Struck.
        const u = g.size;
        m.beginPath();
        for (const [px, py] of [[0.36, -0.86], [0.02, -0.33], [0.165, -0.36], [-0.07, 0.34], [0.35, -0.47], [0.2, -0.445], [0.47, -0.83]]) m.lineTo(px * u, py * u);
        m.closePath();
        m.fill();
      } else {
        m.scale(squeeze, 1);
        m.font = font(g.size);
        m.fillText(g.ch, 0, 0);
      }
      m.restore();
      x += wide[i];
    });
    // Sharpen: draw each serif out to a point, the way a chisel leaves it. Then the foil.
    const gold = document.createElement("canvas");
    gold.width = sheet.width;
    gold.height = sheet.height;
    const q = gold.getContext("2d")!;
    const g = q.createLinearGradient(0, line * K - S * 1.05 * K, 0, line * K + S * 0.3 * K);
    g.addColorStop(0, "#fff2cd");
    g.addColorStop(0.35, "#f3d596");
    g.addColorStop(0.62, "#d8a558");
    g.addColorStop(0.8, "#b57a34");
    g.addColorStop(1, "#8d5a25");
    q.fillStyle = g;
    q.fillRect(0, 0, gold.width, gold.height);
    // Handled a good deal since.
    const px = q.getImageData(0, 0, gold.width, gold.height);
    for (let yy = 0; yy < gold.height; yy++)
      for (let xx = 0; xx < gold.width; xx++) {
        const i = (yy * gold.width + xx) * 4;
        const n = 0.86 + fbm(xx / 60, yy / 26) * 0.3 + (hash(xx, yy) - 0.5) * 0.07;
        const worn = fbm(xx / 7 + 40, yy / 7) > 0.72 ? 0.8 : 1;
        for (const k of [0, 1, 2]) px.data[i + k] = Math.min(255, px.data[i + k] * n * worn);
      }
    q.putImageData(px, 0, 0);
    q.globalCompositeOperation = "destination-in";
    q.drawImage(sheet, 0, 0);
    const lit = document.createElement("canvas");
    lit.width = sheet.width;
    lit.height = sheet.height;
    const l = lit.getContext("2d")!;
    const rim = (dx: number, dy: number, colour: string) => {
      l.globalCompositeOperation = "source-over";
      l.clearRect(0, 0, lit.width, lit.height);
      l.drawImage(sheet, 0, 0);
      l.globalCompositeOperation = "destination-out";
      l.drawImage(sheet, dx, dy);
      l.globalCompositeOperation = "source-in";
      l.fillStyle = colour;
      l.fillRect(0, 0, lit.width, lit.height);
      q.globalCompositeOperation = "source-over";
      q.drawImage(lit, 0, 0);
    };
    rim(0, 1.6, "rgb(255 250 226 / 0.85)");
    rim(0, -1.6, "rgb(70 34 10 / 0.6)");
    c.save();
    c.shadowColor = "rgb(0 0 0 / 0.75)";
    c.shadowBlur = 16;
    c.shadowOffsetY = 7;
    c.drawImage(gold, 0, 0, w, h);
    c.restore();
  });
  return (
    <h1 className="eve-title">
      <span className="sr-only">Hedwig at Home</span>
      <canvas ref={ref} aria-hidden />
    </h1>
  );
}
'''
open(p,'w',encoding='utf8').write(s)
p='src/eve/eve.css'; s=open(p,encoding='utf8').read()
s='@font-face { font-family: "Bona"; src: url("./bona.woff2") format("woff2"); }\n'+s+'''
.eve-candles { position: absolute; left: 50%; top: -64px; width: 100vw; height: 620px; margin-left: -50vw; max-width: none; pointer-events: none; z-index: -1; }
.eve-title { position: absolute; z-index: 5; left: 50%; top: 14px; translate: -50% 0; pointer-events: none; }
.eve-title canvas { display: block; width: 700px; height: 168px; max-width: none; }
.eve-prowler { top: 420px !important; }
'''
open(p,'w',encoding='utf8').write(s)
p='src/eve/flung.ts'; s=open(p,encoding='utf8').read(); s=s.replace('"ivory"','"school"').replace('FLOOR = 704','FLOOR = 764'); open(p,'w',encoding='utf8').write(s)

p='patch.py'; s=open(p,encoding='utf8').read()
r('Clock, Drift,','Candles, Clock, Drift,'); r('Snow }','Snow, Title }')
r('{owls && <Lights />}','{owls && <Candles />}\\n      {owls && <Title />}')
r("'owls ? \"eve-stage\" : \"bg-['","'owls ? \"eve-stage h-[700px]\" : \"bg-['")
r('top-[176px] left-9','top-[336px] left-9'); r('top-[232px] right-9','top-[352px] right-9')
r('not plugged in.','nobody’s found the wires.'); r('            we don’t ask','            we’ve stopped looking')
r('The Laptop on the Sofa','The Cupboard under the Sink')
s=s.replace('height={740}','height={800}').replace('text-[19px] italic','text-[20px] italic')
r("r('{!owls && <h1 className=\"text-[clamp(40px,8vw,60px)]","#r('{!owls && <h1 className=\"text-[clamp(40px,8vw,60px)]")
s=s.replace("open(p,'w',encoding='utf8').write(s)","r('paper={letter.paper}\\n        bird={landed}','paper={owls && letter.paper === \"ivory\" ? \"school\" : letter.paper}\\n        bird={landed}')\nr('if (canvas.width !== px) canvas','if (canvas.width !== px || canvas.height !== px) canvas')\nopen(p,'w',encoding='utf8').write(s)")
s=s.replace('paper="parchment" smallPrint','paper="school" smallPrint')
open(p,'w',encoding='utf8').write(s)
