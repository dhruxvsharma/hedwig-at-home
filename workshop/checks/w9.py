p='src/eve/velvet.ts'
s=open(p,encoding='utf8').read()
s=s.replace('      void out;\n      void air;\n','').replace('import { ease, glow, out, sheet, TAU, type C }','import { ease, glow, sheet, TAU, type C }').replace('import { air, calm,','import { calm,')
open(p,'w',encoding='utf8',newline='\n').write(s)
p='src/eve/tray.tsx'
s=open(p,encoding='utf8').read()
def rep(a,b):
    global s
    assert a in s,a[:80]; s=s.replace(a,b,1)
rep('import { colours, Hourglass, stone, stones } from "./glass";\nimport { TAU } from "./light";\n','import { Hourglass, stones } from "./glass";\n')
rep('import { calm, EGGS, type Egg, hush, ping, points, useEggs, within } from "./store";','import { calm, EGGS, type Egg, hush, loop, ping, points, useEggs, within } from "./store";\nimport { EDGE, frame, type Tray, velvet } from "./velvet";')
rep('const CELL = 50;\nconst EDGE = 17;\n','const CELL = 50;\n/** You can ask for it to be marked again. */\nconst REMARK = (g: string) => ["Re-marked, as requested. Still " + g + ".", "Marked a third time, by somebody else. They laughed.", "The examiner has gone to lunch.", "You could always find something."];\n')
i=s.index('          let [r, g, b] = [0, 0, 0];\n          if (e < 12.4) {'); j=s.index('            // Velvet: it',i)
s=s[:i]+'          let [r, g, b] = [0, 0, 0];\n          {\n'+s[j:]
rep('if (d < 15.5) l = 0.13 + sat((v - hy) / 15.5) * 0.34 * sat(d / 15.5) ** 2 + nap * 0.3;','if (d < 15.5) l = 0.09 + (sat((v - hy) / 15.5) * 0.46 + 0.06) * sat(d / 15.5) ** 2.4 + nap * 0.3;')
rep('      c.drawImage(flat, 0, 0);\n      c.restore();','      c.drawImage(flat, 0, 0);\n      c.restore();\n      c.drawImage(frame(w, h, 3), 20, 14, w, h);')
rep('  const score = points(found);','''  // Everything that moves is on the one canvas, over the top of that.
  const live = useRef<HTMLCanvasElement>(null);
  const box = useRef<Tray | null>(null);
  const wake = useRef(() => {});
  const [aside, setAside] = useState<string | null>(null);
  const hush_ = useRef(0);
  const tell = (text: string, ms = 3200) => {
    clearTimeout(hush_.current);
    setAside(text);
    hush_.current = window.setTimeout(() => setAside(null), ms);
  };
  useEffect(() => () => clearTimeout(hush_.current), []);
  const PAD = 60;
  useEffect(() => {
    const el = live.current!;
    const k = Math.min(3, (devicePixelRatio || 1) * 1.5);
    [el.width, el.height] = [(w + PAD * 2) * k, (h + PAD * 2) * k];
    const c = el.getContext("2d")!;
    const t = velvet(w, h, all.map((_, i) => spot(i)));
    box.current = t;
    const run = loop(el, (now, dt) => {
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, w + PAD * 2, h + PAD * 2);
      c.translate(PAD, PAD);
      t.draw(c, now, dt);
      return !calm();
    });
    wake.current = run.wake;
    return () => {
      box.current = null;
      run.stop();
    };
  }, [cols, all.length]);
  useEffect(() => {
    const t = box.current;
    if (!t) return;
    t.s.house = house;
    t.have(all.map((e) => ({ on: found.includes(e), big: EGGS[e].points > 100 })));
    if (all.every((e) => found.includes(e))) t.all();
    wake.current();
  }, [cols, all.length, found, house]);
  useEffect(() => {
    if (box.current) box.current.s.at = at ? all.indexOf(at) : -1;
    wake.current();
  }, [at]);
  const marks = useRef(0);
  const [marked, setMarked] = useState(0);
  const score = points(found);''')
rep('    if (found.includes(e)) return ping(1800 + all.indexOf(e) * 60, 0.03, 0.6);','''    if (found.includes(e)) {
      box.current?.flip(all.indexOf(e));
      return ping(1800 + all.indexOf(e) * 60, 0.03, 0.6);
    }''')
rep('''          <p key={letter} className="is-grade" aria-label={`Grade: ${grade}`}>
            <b aria-hidden>{letter}</b>
            <span aria-hidden>{grade}</span>
          </p>''','''          <button
            type="button"
            className="is-grade"
            aria-label={`Grade: ${grade}. Ask for it to be marked again`}
            onClick={() => {
              const lines = REMARK(grade);
              tell(left === 0 ? "It can’t go any higher. We’ve looked." : lines[marks.current++ % lines.length]);
              setMarked(marked + 1);
              hush(500, 0.12, 0.1, 0.12);
              window.setTimeout(() => ping(130, 0.07, 0.12, "triangle"), 130);
            }}
          >
            <b key={`${letter}${marked}`} aria-hidden>
              {letter}
            </b>
            <span aria-hidden>{grade}</span>
          </button>''')
rep('''onPointerLeave={() => setAt(null)}>
          <canvas ref={tray} aria-hidden style={{ width: w + 40, height: h + 40 }} />''','''onPointerLeave={() => {
          setAt(null);
          if (box.current) box.current.s.brush = null;
        }} onPointerMove={(e) => {
          const t = box.current;
          if (!t) return;
          const r = e.currentTarget.getBoundingClientRect();
          const went = t.stroke(((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h);
          if (went > 6 && Math.random() < 0.3) hush(5200, 0.012, 0.09);
          // Stroke it for long enough and it makes a noise.
          if (t.s.worn > 2600 && t.s.purr <= 0) {
            t.s.worn = 0;
            t.s.purr = 2.6;
            for (let i = 0; i < 26; i++) hush(120, 0.16, 0.07, i * 0.1);
            tell("It’s purring. That’s not normal, for a box.", 4200);
          }
          wake.current();
        }}>
          <canvas ref={tray} aria-hidden style={{ width: w + 40, height: h + 40 }} />
          <canvas ref={live} aria-hidden className="is-live" style={{ width: w + PAD * 2, height: h + PAD * 2, left: -PAD, top: -PAD }} />''')
rep('{has ? <Stone key={house ?? "k"} n={i} big={EGGS[e].points > 100} /> : <i aria-hidden>?</i>}','{!has && <i aria-hidden>?</i>}')
rep('data-found={(say && found.includes(say)) || undefined}>\n          <span key={say ?? "none"}>\n            {say','data-found={aside || (say && found.includes(say)) || undefined}>\n          <span key={aside ?? say ?? "none"}>\n            {aside ? aside : say')
i=s.index('function Stone(')
s=s[:i].rstrip()+'\n'
open(p,'w',encoding='utf8',newline='\n').write(s)
p='src/eve/eve.css'
s=open(p,encoding='utf8').read()
out=[l for l in s.split('\n') if not l.startswith('.eve-tally li canvas') and not l.startswith('.eve-tally li button:hover canvas')]
s='\n'.join(out)+'''
/* the points, polished */
.eve-tally .is-tray > .is-live { pointer-events: none; }
.eve-tally .is-tray { touch-action: pan-y; }
.eve-tally .is-grade { cursor: pointer; outline: none; }
.eve-tally .is-grade b { transition: rotate 240ms cubic-bezier(0.3, 1.5, 0.5, 1), scale 240ms cubic-bezier(0.3, 1.5, 0.5, 1); }
.eve-tally .is-grade:is(:hover, :focus-visible) b { rotate: 2deg; scale: 1.1; }
.eve-tally .is-grade:focus-visible { border-radius: 24px; box-shadow: 0 0 0 1.5px var(--gold); }
.eve-tally .is-score { background-image: linear-gradient(105deg, transparent 42%, rgb(255 255 255 / 0.95) 50%, transparent 58%), linear-gradient(174deg, #fff3cd 8%, #e9bd66 38%, #a8752a 60%, #f0cd84 88%); background-size: 260% 100%, 100% 100%; background-position: 120% 0, 0 0; background-repeat: no-repeat; }
@media (prefers-reduced-motion: no-preference) {
  .eve-tally .is-score { animation: eve-shout 520ms cubic-bezier(0.2, 1.2, 0.4, 1) both, eve-gleam 7.4s 1s infinite; }
}
@keyframes eve-gleam { 0% { background-position: 120% 0, 0 0; } 22%, 100% { background-position: -40% 0, 0 0; } }
'''
open(p,'w',encoding='utf8',newline='\n').write(s)
