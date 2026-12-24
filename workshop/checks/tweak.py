p='src/eve/eve.tsx'; s=open(p,encoding='utf8').read()
def r(a,b):
    global s
    assert a in s,a
    s=s.replace(a,b,1)
r('bulbs[22].out','bulbs[25].out'); r('if (bulbs[25].out','if (bulbs[25].out') if 'if (bulbs[25].out' in s else None
r('if (bulbs[22])','if (bulbs[25])')
# snow
r('const s = near ? 5 + r() * 7 : 0.7 + far * 2.5;','const s = near ? 7 + r() * 9 : 0.8 + far * 2.7;')
r('const a = near ? 0.1 + r() * 0.08 : 0.2 + r() * 0.5;','const a = near ? 0.07 + r() * 0.05 : 0.26 + r() * 0.55;')
r('g.addColorStop(near ? 0.55 : 0.4,','g.addColorStop(near ? 0.3 : 0.4,')
r('near ? 9 :','near ? 7 :')
# clock
r('const PLACES = ["Home", "Making tea", "On a call", "Travelling", "Lost", "Asleep", "In a meeting", "Mortal peril"];','const PLACES = ["Home", "Making tea", "Travelling", "Lost", "On a call", "Mortal peril"];')
r('size = 304','size = 318')
r('const rim = 25;','const rim = 20;')
r('const under = i > 2 && i < 6;','const under = i > 1 && i < 5;')
r('`${word.length > 10 ? 13.2 : 15}px "Fell SC"`','\'17.5px "Fell SC"\'')
r('const r = under ? face - 15.6 : face - 24.2;','const r = under ? face - 14.2 : face - 26;')
r('ring(face - 32, 0.5, 0.65);','ring(face - 34, 0.5, 0.65);')
r('c.translate(0, -(face - 20));','c.translate(0, -(face - 21));')
open(p,'w',encoding='utf8').write(s)
s=open(p,encoding='utf8').read()
s+='''
/* ------------------------------------------------------------- somebody's about */

/** A pair of feet, seen from above on the sort of map that shows you them, and whose they are. */
export function Prowler() {
  const ref = useCanvas((c) => {
    const at = (t: number) => {
      const p = [[250, 420], [90, 330], [250, 220], [118, 62]];
      const u = 1 - t;
      return [0, 1].map((k) => u ** 3 * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t ** 3 * p[3][k]);
    };
    const n = 17;
    const sole = new Path2D("M-0.6 -10 C-4 -10 -4.8 -6 -4.3 -2.4 C-4 0 -3.2 1.6 -2.9 3 L2.5 3 C2.7 1.4 3.7 -0.6 3.8 -3.6 C3.9 -7.4 2.4 -10 -0.6 -10 Z M-2.8 4.6 L2.5 4.6 C3 7.4 2.4 10 -0.1 10 C-2.7 10 -3.3 7.4 -2.8 4.6 Z");
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const [x, y] = at(t);
      const [a, b] = [at(Math.max(0, t - 0.01)), at(Math.min(1, t + 0.01))];
      const way = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
      const side = i % 2 ? 1 : -1;
      c.save();
      c.translate(x, y);
      c.rotate(way + side * 0.13);
      c.translate(side * 6.4, 0);
      c.scale(side * 0.86, 0.86);
      c.globalAlpha = 0.04 + t ** 1.7 * 0.72;
      c.fillStyle = "#d9b57a";
      c.fill(sole);
      c.restore();
    }
    // The ribbon with the name on.
    c.save();
    c.translate(112, 26);
    c.rotate(-0.07);
    c.lineJoin = "round";
    c.strokeStyle = "#d9b57a";
    c.lineWidth = 1;
    c.fillStyle = "#1d1613";
    c.globalAlpha = 0.9;
    for (const m of [-1, 1]) {
      const tail = new Path2D(`M${m * 40} -7 L${m * 66} -4 L${m * 59} 5 L${m * 67} 14 L${m * 40} 12 Z`);
      c.fill(tail);
      c.stroke(tail);
      c.fillStyle = "#4a3722";
      const fold = new Path2D(`M${m * 40} 12 L${m * 50} 8.6 L${m * 50} 12.7 Z`);
      c.fill(fold);
      c.stroke(fold);
      c.fillStyle = "#1d1613";
    }
    const band = new Path2D("M-50 -8.6 Q0 -16 50 -8.6 L50 8.6 Q0 1.4 -50 8.6 Z");
    c.fill(band);
    c.stroke(band);
    c.fillStyle = "#ecd2a0";
    c.font = 'italic 16.5px "Fell"';
    c.textAlign = "center";
    const word = "Wormfood";
    const total = c.measureText(word).width;
    let along = -total / 2;
    for (const ch of word) {
      const cw = c.measureText(ch).width;
      const x = along + cw / 2;
      c.save();
      c.translate(x, 0.9 + (x / 50) ** 2 * 7.2 - 0.4);
      c.rotate((x / 50) * 0.24);
      c.fillText(ch, 0, 0);
      c.restore();
      along += cw;
    }
    c.restore();
  });
  return <canvas ref={ref} aria-hidden className="eve-prowler" />;
}
'''
open(p,'w',encoding='utf8').write(s)
p='src/eve/eve.css'; s=open(p,encoding='utf8').read()
s=s.replace('.eve-stage { background: radial-gradient(62% 50% at 50% 40%, #37251b, rgb(45 32 25 / 0.55) 45%, transparent); }','''.eve-stage::before { content: ""; position: absolute; z-index: -2; inset: -64px -160px 0; background: radial-gradient(50% 52% at 50% 43%, rgb(66 42 28 / 0.95), rgb(48 32 24 / 0.55) 42%, rgb(30 21 18 / 0.25) 72%, transparent), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 .85 0 0 0 0 .65 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E"); mask: radial-gradient(62% 62% at 50% 45%, #000 40%, transparent); }
.eve-prowler { position: absolute; left: calc(50% + 384px); top: 230px; width: 320px; height: 440px; max-width: none; pointer-events: none; }''')
s=s.replace('left: -8px; top: -13px; width: 276px;','left: -3.5px; top: -13px; width: 267px;')
open(p,'w',encoding='utf8').write(s)
p='patch.py'; s=open(p,encoding='utf8').read()
s=s.replace('place: 1, long: 76','place: 1, long: 68').replace('place: 0, long: 88','place: 0, long: 74').replace('place: 7, long: 82, at: "Mortal peril"','place: 5, long: 71, at: "Mortal peril"').replace('place: 3, long: 84, at: "Travelling"','place: 3, long: 66, at: "Lost"').replace('p.place === 7','p.place === 5')
s=s.replace('name: initials(w.name)','name: w.name === "Codex" ? "Cx" : w.name === "Claude" ? "Cl" : initials(w.name)')
s=s.replace('left-2 h-[34px] w-[644px]','left-[14px] h-[34px] w-[632px]').replace('gap-7 max-sm:flex-col','gap-6 max-sm:flex-col').replace('p-7 sm:w-[660px]','p-7 pl-6 sm:w-[660px]')
s=s.replace('Letters, Lights, Snow }','Letters, Lights, Prowler, Snow }').replace('{owls && <Lights />}\\n','{owls && <Lights />}\\n      {owls && !POUR && <Prowler />}\\n')
s=s.replace('height={900}','height={740}')
open(p,'w',encoding='utf8').write(s)
