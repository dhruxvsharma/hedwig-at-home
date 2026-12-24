def ed(p,prs):
    s=open(p,encoding='utf8').read()
    for a,b in prs:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
def cut(p,a,b,new):
    s=open(p,encoding='utf8').read(); i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
    open(p,'w',encoding='utf8',newline='\n').write(s)
ed('src/eve/ornaments.ts',[('g.strokeStyle = "#fff";\n          g.lineWidth = 1.3;','g.strokeStyle = "#d4d4d4";\n          g.lineWidth = 1.3;')])
T='src/eve/title.tsx'
cut(T,'      let bits: { x','      const paint = () => {','      const fall = new Powder(K);\n')
cut(T,'        s.fillStyle = "#ecebf2";\n        for (const b of bits)','      };\n      const run','        s.globalAlpha = 1;\n        fall.draw(s);\n')
cut(T,'        for (const b of bits) {\n          b.vy','        paint();\n        return','        fall.step(dt);\n')
ed(T,[('bits.length > 0 || lies','fall.busy || lies'),
('''            if (Math.random() < 0.4) bits.push({ x: (i + Math.random()) * COL, y: q, vx: (Math.random() - 0.5) * 60 * K + e.movementX * 5, vy: -40 * K * Math.random(), r: (0.5 + Math.random() ** 2 * 1.9) * K, life: 1.1 });
          }''','''            // A run of it down this column is one lump, however deep.
            if (q > last + 9 * K) {
              const x = ((i + 0.5) * COL) / K;
              if (Math.random() < 0.55) fall.drop(x, q / K + 3, 11, 7, Math.sign(e.movementX) * 0.7, Math.random() * 0.05);
              fall.dust(x, q / K, 3, 8, 30, e.movementX * 4);
            }
            last = q;
          }'''),
('          let hit = false;','          let hit = false;\n          let last = -999;')])
s=open(T,encoding='utf8').read(); s='import { Powder } from "./powder";\n'+s; open(T,'w',encoding='utf8',newline='\n').write(s)
P='src/eve/perch.tsx'
cut(P,'    type Fleck = ','    const measure','    const fall = new Powder();\n')
cut(P,'      c.fillStyle = "#eceaf2";\n      for (const f of flecks)','    };\n    const shed','      fall.draw(c);\n')
cut(P,'        for (let n = 0; n < 16; n++) {\n          const p = bit','        row.snow[j] = 0;','''        // From nearest the feet outwards.
        for (let n = 0; n < 3; n++) {
          const u = 0.24 + n * 0.26;
          const p = bit[Math.floor(u * bit.length)];
          fall.drop(p.x, p.y - 3, 26, 5, j === i ? -0.3 : 0.3, (j === i ? 1 - u : u) * 0.16);
        }
''')
cut(P,'      for (const f of flecks) {\n        f.vy','      if (!still) paint();','      fall.step(dt);\n')
s=open(P,encoding='utf8').read(); s='import { Powder } from "./powder";\n'+s; open(P,'w',encoding='utf8',newline='\n').write(s)

# ticket
E='src/eve/extras.tsx'
cut(E,'/** Got a bit under-inked on the left. */','/** Lands once, when you get to it. */','''/** What the conductor's nippers take out of it. */
const OWL = "M-5.6 -5.2 L-6.2 -10.4 L-2.6 -7.8 C-1 -8.4 1 -8.4 2.6 -7.8 L6.2 -10.4 L5.6 -5.2 C8 1.6 5.4 8.4 0 8.4 C-5.4 8.4 -8 1.6 -5.6 -5.2 Z";
/** Along the bottom of the stub, and round the corner once it's getting silly. */
const HOLES: [number, number, number][] = [[30, 88, -0.14], [62, 91, 0.1], [94, 87, -0.05], [27, 24, 0.2], [96, 25, -0.2], [62, 21, 0.06]];
const SAID = ["Copied", "Copied", "Again", "Still valid", "All yours", "That’ll do"];

/** You don't get a second ticket. You get the one you've got punched. */
export function Geminio({ text }: { text: string }) {
  const [times, setTimes] = useState(0);
  const [on, setOn] = useState(false);
  const card = useCanvas(paintTicket);
  const box = useRef<HTMLDivElement>(null);
  const air_ = useRef<HTMLCanvasElement>(null);
  const holes = useRef(0);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  /** The bit that comes out. It's the same card, both sides, and it takes its time. */
  const chad = (x: number, y: number, lean: number) => {
    const el = air_.current!;
    const k = 2;
    const [w, h] = [el.offsetWidth, el.offsetHeight];
    [el.width, el.height] = [w * k, h * k];
    const c = el.getContext("2d")!;
    const owl = new Path2D(OWL);
    const bits = [
      { x, y, vx: -16, vy: -46, r: lean, vr: -1.7, tip: 0, vt: 6.4, s: 1, dust: false },
      ...Array.from({ length: 9 }, () => ({ x: x + (Math.random() - 0.5) * 12, y: y + (Math.random() - 0.5) * 14, vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 50, r: 0, vr: 0, tip: 0, vt: 0, s: 0.4 + Math.random() * 0.7, dust: true })),
    ];
    const t0 = performance.now();
    let last = t0;
    const step = (now: number) => {
      const dt = Math.min(0.03, (now - last) / 1000);
      last = now;
      const t = (now - t0) / 1000;
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, w, h);
      for (const b of bits) {
        // Card's light. Flat on, it hangs; edge on, it drops, and slides off sideways while it does.
        const face = Math.abs(Math.cos(b.tip));
        b.vy += (b.dust ? 300 : 330 - b.vy * (0.8 + face * 3.2)) * dt;
        b.vx += b.dust ? 0 : (Math.sin(b.tip * 2) * 150 + air.wind * 30 - b.vx * 1.5) * dt;
        b.tip += b.vt * dt;
        b.r += b.vr * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        c.save();
        c.globalAlpha = Math.max(0, Math.min(1, b.dust ? 1 - t * 1.6 : (h - 12 - b.y) / 60));
        c.translate(b.x, b.y);
        c.rotate(b.r);
        if (b.dust) {
          c.fillStyle = "#e8d3a2";
          c.fillRect(-b.s, -b.s, b.s * 2, b.s * 1.4);
        } else {
          c.scale(1, Math.max(0.07, face));
          c.shadowColor = "rgb(0 0 0 / 0.5)";
          c.shadowBlur = 8;
          c.shadowOffsetY = 8;
          c.fillStyle = Math.cos(b.tip) > 0 ? "#ead4a0" : "#cfb47c";
          c.fill(owl);
          c.shadowColor = "transparent";
          c.strokeStyle = "rgb(110 66 22 / 0.5)";
          c.lineWidth = 0.7;
          c.stroke(owl);
          if (Math.cos(b.tip) > 0) {
            c.fillStyle = "#3a2517";
            for (const s of [-1, 1]) {
              c.beginPath();
              c.arc(s * 2.6, -2.8, 1.2, 0, 7);
              c.fill();
            }
          }
        }
        c.restore();
      }
      if (t < 4 && bits[0].y < h && el.isConnected) requestAnimationFrame(step);
      else c.clearRect(0, 0, w, h);
    };
    requestAnimationFrame(step);
  };
  const punch = () => {
    const at = HOLES[holes.current++];
    const el = card.current;
    if (!at || !el) return;
    const c = el.getContext("2d")!;
    const k = el.width / el.offsetWidth;
    const [x, y] = [el.offsetWidth - 14 - STUB + at[0], 5 + at[1]];
    const owl = new Path2D(OWL);
    c.save();
    c.setTransform(k, 0, 0, k, 0, 0);
    c.translate(x, y);
    c.rotate(at[2]);
    // The jaws leave a dent round it, and the edge you can see is the thickness of the card.
    c.shadowColor = "rgb(70 36 10 / 0.55)";
    c.shadowBlur = 5 * k;
    c.fillStyle = "#b99a62";
    c.fill(owl);
    c.shadowColor = "transparent";
    c.lineWidth = 1.7;
    c.strokeStyle = "rgb(255 246 218 / 0.7)";
    c.translate(0.5, 0.8);
    c.stroke(owl);
    c.translate(-0.5, -0.8);
    c.strokeStyle = "rgb(110 70 26 / 0.7)";
    c.lineWidth = 0.8;
    c.stroke(owl);
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = "#000";
    c.fill(owl);
    c.restore();
    if (!calm()) chad(x + 60 - 14, y + 26, at[2]);
  };
  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => {
        clearTimeout(timer.current);
        const stub = box.current!;
        // It gives, then there's the crunch, then it springs back.
        stub.removeAttribute("data-nip");
        void stub.offsetWidth;
        stub.setAttribute("data-nip", "");
        hush(900, 0.06, 0.07);
        const bite = calm() ? 0 : 95;
        window.setTimeout(() => {
          punch();
          setTimes((n) => n + 1);
          setOn(true);
          hush(2600, 0.2, 0.05);
          ping(420, 0.05, 0.08, "triangle");
        }, bite);
        timer.current = window.setTimeout(() => setOn(false), 2600);
        find("geminio");
      },
      () => {},
    );
  return (
    <div ref={box} className="eve-ticket">
      <div className="is-one">
        <canvas ref={card} aria-hidden />
        <code title={text}>
          <span>$ </span>
          {text}
        </code>
        <button type="button" aria-label="Copy the install command" onClick={copy}>
          <b key={on ? times : "copy"} data-on={on || undefined}>
            {on ? SAID[Math.min(times, SAID.length) - 1] : "Copy"}
          </b>
        </button>
        <Drift seed={5} deep={9} loose className="eve-drift is-ticket" />
      </div>
      <canvas ref={air_} aria-hidden className="is-air" />
      <span role="status" className="sr-only">
        {on ? "Copied" : ""}
      </span>
    </div>
  );
}

''')
C='src/eve/eve.css'
s=open(C,encoding='utf8').read()
import re
L=s.split('\n')
out=[]
for l in L:
    if l.startswith('.eve-ticket button canvas') or l.startswith('.eve-ticket[data-copied]') or l.startswith('.eve-ticket .is-twin') or l.startswith('@media (prefers-reduced-motion: reduce) { .eve-ticket .is-twin'): continue
    out.append(l)
s='\n'.join(out)
s=s.replace('.eve-ticket .is-one, .eve-ticket .is-twin {','.eve-ticket .is-one {').replace('.eve-ticket .is-one > canvas, .eve-ticket .is-twin > canvas {','.eve-ticket .is-one > canvas {').replace(' .eve-ticket .is-twin,','').replace(' .eve-ticket button canvas { width: 98px; }','')
s+='''
/* the ticket gets punched */
.eve-ticket .is-one { transform-origin: 40% 50%; }
.eve-ticket .is-air { position: absolute; right: -60px; top: -40px; width: calc(100% + 120px); height: 420px; max-width: none; pointer-events: none; z-index: 4; }
.eve-ticket button b { text-align: center; line-height: 0.92; }
.eve-ticket button b[data-on] { font-size: 23px; animation: eve-inked 340ms cubic-bezier(0.2, 1.3, 0.4, 1) both; }
@keyframes eve-inked { 0% { opacity: 0; scale: 1.12; } 100% { opacity: 1; scale: 1; } }
@media (prefers-reduced-motion: no-preference) {
  .eve-ticket[data-nip] .is-one { animation: eve-nip 620ms both; }
}
@keyframes eve-nip {
  0% { transform: none; animation-timing-function: cubic-bezier(0.4, 0, 0.8, 0.5); }
  15% { transform: translateY(3px) rotate(0.75deg) skewY(0.35deg); animation-timing-function: cubic-bezier(0.1, 0.8, 0.3, 1); }
  38% { transform: translateY(-2.4px) rotate(-0.5deg); }
  62% { transform: translateY(0.9px) rotate(0.2deg); }
  100% { transform: none; }
}
'''
open(C,'w',encoding='utf8',newline='\n').write(s)
