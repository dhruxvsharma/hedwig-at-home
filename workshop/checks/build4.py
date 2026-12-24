import re
def load(p): return open(p,encoding='utf8').read()
def save(p,s): open(p,'w',encoding='utf8').write(s)
# --- wool
p='src/owls/owls.tsx'; s=load(p)
s=s.replace('function knit() {','export function knit(wools = [["#7d1c22", "#a8363a", "#4a0d12"], ["#b98324", "#e0b052", "#744c10"]]) {',1)
s=re.sub(r'  const wools = \[\n.*?\n  \];\n','',s,1,re.S); save(p,s)

p='src/eve/eve.tsx'; s=load(p)
i=s.index('/* ---------------------------------------------------------------- the candles */'); s=s[:i]
# --- clock: the face once, the hands whenever they move
a='''export type Hand = { name: string; tint: string; place: number; long: number; off?: number };'''
assert a in s
s=s.replace("    for (const h of hands) {\n","    c.restore();\n  });\n  return <canvas ref={ref} aria-hidden className=\"absolute inset-0\" style={{ width: size, height: size, filter: \"drop-shadow(0 3px 3px rgb(0 0 0 / .5)) drop-shadow(0 18px 18px rgb(0 0 0 / .5))\" }} />;\n}\n\nfunction drawHands(c: CanvasRenderingContext2D, w: number, hands: Hand[], at: number[]) {\n    const step = (Math.PI * 2) / PLACES.length;\n    c.setTransform(K, 0, 0, K, 0, 0);\n    c.clearRect(0, 0, w, w);\n    c.save();\n    c.translate(w / 2, w / 2);\n    hands.forEach((h, n) => {\n",1)
j=s.index('function drawHands'); head,tail=s[:j],s[j:]
tail=tail.replace('c.rotate(h.place * step + (h.off ?? 0));','c.rotate(at[n] * step);',1).replace('const turn = h.place * step + (h.off ?? 0);','const turn = at[n] * step;',1)
tail=tail.replace('      c.fillText(h.name, 0, 0.8);\n      c.restore();\n    }\n','      c.fillText(h.name, 0, 0.8);\n      c.restore();\n    });\n',1)
k=tail.index('    c.restore();\n  });\n  return <canvas ref={ref}'); e=tail.index('}\n',tail.index('return <canvas ref={ref}',k)+10)
# end of component line
e=tail.index('\n}\n',k)+3
tail=tail[:k]+'''    c.restore();
}

/** Nobody in this house has ever used it to tell the time. */
export function Clock({ hands, size = 318 }: { hands: Hand[]; size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef(hands);
  live.current = hands;
  const spin = useRef<{ at: number[]; v: number[]; raf: number; go: () => void } | null>(null);
  useEffect(() => {
    const el = ref.current!;
    el.width = el.height = size * K;
    const c = el.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const want = () => live.current.map((h) => h.place + (h.off ?? 0));
    const s = { at: want(), v: hands.map(() => 0), raf: 0, go: () => {} };
    spin.current = s;
    const frame = () => {
      s.raf = 0;
      let busy = false;
      want().forEach((to, i) => {
        // Heavy brass on a loose pin: it swings past, and thinks better of it.
        const n = PLACES.length;
        const gap = ((((to - s.at[i]) % n) + n * 1.5) % n) - n / 2;
        s.v[i] = (s.v[i] + gap * 0.012) * 0.93;
        s.at[i] += s.v[i];
        if (still || (Math.abs(gap) < 0.002 && Math.abs(s.v[i]) < 0.0008)) [s.at[i], s.v[i]] = [to, 0];
        else busy = true;
      });
      drawHands(c, size, live.current, s.at);
      if (busy) s.raf = requestAnimationFrame(frame);
    };
    s.go = () => {
      s.raf ||= requestAnimationFrame(frame);
    };
    let gone = false;
    document.fonts.load('14px "Fell SC"').then(() => gone || drawHands(c, size, live.current, s.at));
    return () => {
      gone = true;
      cancelAnimationFrame(s.raf);
    };
  }, [size]);
  const where = hands.map((h) => h.place + (h.off ?? 0)).join();
  useEffect(() => spin.current?.go(), [where]);
  return (
    <div aria-hidden className="relative shrink-0" style={{ width: size, height: size }}>
      <Face size={size} />
      <canvas ref={ref} className="absolute inset-0" style={{ width: size, height: size }} />
    </div>
  );
}
'''+tail[e:]
s=head+tail
s=s.replace('/** Nobody in this house has ever used it to tell the time. */\nexport function Clock({ hands, size = 318 }: { hands: Hand[]; size?: number }) {\n  const ref = useCanvas','function Face({ size }: { size: number }) {\n  const ref = useCanvas',1)
# --- snow that falls
i=s.index('/** Falling, and in no hurry. */'); j=s.index('/* ------------------------------------------------------------------ the clock */')
s=s[:i]+'''/** Falling, and in no hurry. */
export function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const c = el.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = rnd(29);
    const flake = document.createElement("canvas");
    flake.width = flake.height = 32;
    const f = flake.getContext("2d")!;
    const g = f.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "rgb(255 247 232 / 1)");
    g.addColorStop(0.4, "rgb(255 245 228 / 0.8)");
    g.addColorStop(1, "rgb(255 245 228 / 0)");
    f.fillStyle = g;
    f.fillRect(0, 0, 32, 32);
    let [w, h] = [0, 0];
    let flakes: { x: number; y: number; s: number; a: number; v: number; p: number }[] = [];
    const size = () => {
      w = innerWidth;
      h = innerHeight;
      const k = Math.min(1.5, devicePixelRatio || 1);
      el.width = w * k;
      el.height = h * k;
      c.setTransform(k, 0, 0, k, 0, 0);
      const many = Math.min(190, Math.round((w * h) / 7600));
      flakes = Array.from({ length: many }, () => {
        const near = r() ** 2.4;
        return { x: r() * w, y: r() * h, s: 0.8 + near * 2.7, a: 0.26 + r() * 0.55, v: 9 + near * 30 + r() * 6, p: r() * 7 };
      });
    };
    size();
    let raf = 0;
    let last = 0;
    let lastY = scrollY;
    const frame = (t: number) => {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      // It's the page's weather, so it goes by as you do, a little.
      const by = (scrollY - lastY) * 0.35;
      lastY = scrollY;
      c.clearRect(0, 0, w, h);
      for (const q of flakes) {
        q.y += q.v * dt - by * (0.4 + q.s * 0.25);
        q.x += Math.sin(t / 1900 + q.p) * q.s * 4 * dt;
        if (q.y > h + 6) q.y -= h + 12;
        if (q.y < -6) q.y += h + 12;
        c.globalAlpha = q.a;
        c.drawImage(flake, q.x - q.s, q.y - q.s, q.s * 2, q.s * 2);
      }
      if (!still) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const resized = () => {
      size();
      if (still) raf = requestAnimationFrame(frame);
    };
    addEventListener("resize", resized);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resized);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="eve-snow" />;
}

'''+s[j:]
# --- letters that fall
i=s.index('type Flung ='); j=s.index("/* ------------------------------------------------------------- somebody's about */")
s=s[:i]+'''export type Flung = { x: number; y: number; r: number; s: number; back: boolean; w: number; passing?: boolean; plain?: boolean };
const pause = () => new Promise<void>((r) => (window.requestIdleCallback ? window.requestIdleCallback(() => r(), { timeout: 200 }) : window.setTimeout(r, 30)));
let sorted: Promise<{ front: HTMLCanvasElement[]; back: HTMLCanvasElement[]; far: HTMLCanvasElement[] }> | null = null;
/** A few letters, made once and used over and over. One at a time, whenever nothing else is going on. */
export const sortPost = () =>
  (sorted ??= (async () => {
    await Promise.all([document.fonts.load('29px "Pinyon Script"'), document.fonts.load('8px "Libre Caslon Text"')]);
    const S = 0.72;
    const [vw, vh] = [320 * S, 180 * S];
    const make = async (note: string, paper: "school" | "parchment", back: boolean) => {
      const one = document.createElement("canvas");
      one.width = vw * K;
      one.height = vh * K;
      const view = { width: vw, height: vh, dpr: K, x: vw / 2, y: vh / 2, scale: S };
      const say = words(note);
      do await pause();
      while (prepareLetter(STATIONERY[paper], "snowy", 260, 100, say, view));
      drawLetter(one.getContext("2d")!, STATIONERY[paper], "snowy", 260, 100, say, { ...FLAT, flip: back ? Math.PI : 0, seal: back ? 1 : 0, shadow: 0 }, view);
      const out = document.createElement("canvas");
      out.width = one.width;
      out.height = one.height;
      const c = out.getContext("2d")!;
      c.shadowColor = "rgb(0 0 0 / 0.5)";
      c.shadowBlur = 22;
      c.shadowOffsetY = 9;
      c.drawImage(one, 0, 0);
      return out;
    };
    const front: HTMLCanvasElement[] = [];
    for (const note of WHERE) front.push(await make(note, "school", false));
    const back = [await make(WHERE[0], "school", true), await make(WHERE[0], "parchment", true)];
    const far = [front[0], back[0], front[3]].map((src) => {
      const out = document.createElement("canvas");
      out.width = src.width / 2;
      out.height = src.height / 2;
      const c = out.getContext("2d")!;
      c.filter = "blur(1.6px) brightness(0.5)";
      c.drawImage(src, 0, 0, out.width, out.height);
      return out;
    });
    return { front, back, far };
  })());

const FLOOR = 704;
/** You did say no. It has been noted, and sent again. How many is up to how often you've said it. */
export function Shower({ list }: { list: Flung[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const kept = useRef<{ f: Flung; t0: number; x0: number; r0: number; p: number; fall: number }[]>([]);
  const kick = useRef(() => {});
  useEffect(() => {
    const el = ref.current!;
    const c = el.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let gone = false;
    let post: Awaited<ReturnType<typeof sortPost>> | null = null;
    const [bw, bh] = [320 * 0.72, 180 * 0.72];
    const frame = () => {
      raf = 0;
      if (gone || !post) return;
      const now = performance.now();
      const w = el.offsetWidth;
      const k = Math.min(2, devicePixelRatio || 1);
      if (el.width !== Math.round(w * k)) [el.width, el.height] = [Math.round(w * k), FLOOR * k];
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, w, FLOOR);
      let busy = false;
      for (const l of kept.current) {
        const { f } = l;
        const t = still ? 1 : (now - l.t0) / l.fall;
        if (t < 0) {
          busy = true;
          continue;
        }
        if (f.passing && (t > 1 || still)) continue;
        let [x, y, r] = [f.x, f.y, f.r];
        let squash = 1;
        if (f.passing) {
          y = -90 + t * (FLOOR + 180);
          x += Math.sin(t * 7 + l.p) * 34;
          r = l.r0 + Math.sin(t * 6 + l.p) * 0.7 + t * 1.4;
          squash = 0.35 + 0.65 * Math.abs(Math.cos(t * 9 + l.p));
        } else if (t < 1) {
          // Paper doesn't drop. It slides about on its way down, less and less.
          const e = t ** 1.55;
          const left = 1 - t;
          y = -110 + (f.y + 110) * e;
          x = f.x + (l.x0 + Math.sin(t * 8 + l.p) * 58) * left;
          r = f.r + (l.r0 + Math.sin(t * 8 + l.p + 1) * 0.55) * left;
          squash = 1 - left * 0.6 * Math.abs(Math.sin(t * 9 + l.p));
        } else {
          const since = (now - l.t0 - l.fall) / 1000;
          if (!still && since < 0.35) y -= Math.abs(Math.sin(since * 9)) * 4 * (1 - since / 0.35);
        }
        if (f.passing || (!still && now - l.t0 - l.fall < 400)) busy = true;
        const img = f.passing ? post.far[f.w % 3] : f.back ? post.back[f.plain ? 1 : 0] : post.front[f.w % post.front.length];
        const s = f.s / 0.72;
        c.save();
        c.translate(w / 2 + x, y);
        c.rotate(r);
        c.scale(s, s * squash);
        c.drawImage(img, -bw / 2, -bh / 2, bw, bh);
        c.restore();
      }
      if (busy) raf = requestAnimationFrame(frame);
    };
    kick.current = () => {
      raf ||= requestAnimationFrame(frame);
    };
    sortPost().then((p) => {
      post = p;
      kick.current();
    });
    const resized = () => kick.current();
    addEventListener("resize", resized);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      removeEventListener("resize", resized);
    };
  }, []);
  useEffect(() => {
    const now = performance.now();
    const old = kept.current.filter((l) => !l.f.passing && list.includes(l.f));
    const fresh = list.filter((f) => !old.some((l) => l.f === f));
    kept.current = [...old, ...fresh.map((f, i) => ({ f, t0: now + 200 + i * (f.passing ? 90 : 62) + Math.random() * 120, x0: (Math.random() - 0.5) * 260, r0: (Math.random() - 0.5) * 2.4, p: Math.random() * 7, fall: 1350 + Math.random() * 700 }))];
    kick.current();
  }, [list]);
  return <canvas ref={ref} aria-hidden className="eve-letters" style={{ height: FLOOR }} />;
}

'''+s[j:]
# prowler is a button now
s=s.replace('  return <canvas ref={ref} aria-hidden className="eve-prowler" />;','''  return (
    <div className="eve-prowler" data-off={off || undefined}>
      <canvas ref={ref} aria-hidden />
      <button
        type="button"
        aria-label="Wormfood"
        onClick={() => {
          setOff(true);
          onFound();
          window.setTimeout(() => setOff(false), 9000);
        }}
      />
      <p>it was the rat. it’s always the rat</p>
    </div>
  );''').replace('export function Prowler() {','export function Prowler({ onFound }: { onFound: () => void }) {\n  const [off, setOff] = useState(false);')
s+='''
/* -------------------------------------------------------------------- the name */

/** The name, flat, in one ink. Tall at both ends, and the I's been struck by something. */
export function Wordmark({ className }: { className?: string }) {
  const ref = useCanvas((c, w, h) => {
    const text = "HEDWIG AT HOME";
    const small = (i: number) => i === 7 || i === 8;
    const tall = (i: number) => i === 0 || i === text.length - 1;
    const lay = (S: number, draw: boolean) => {
      let x = 0;
      const line = h * 0.7;
      [...text].forEach((ch, i) => {
        const size = tall(i) ? S * 1.34 : i === 10 ? S * 1.14 : small(i) ? S * 0.6 : S;
        c.font = `${size}px "Bona"`;
        if (ch === " ") return void (x += S * 0.2);
        if (ch === "I") {
          if (draw) {
            c.fillStyle = "#e0b45f";
            c.beginPath();
            for (const [px, py] of [[0.4, -0.93], [0.03, -0.345], [0.17, -0.375], [-0.06, 0.36], [0.37, -0.485], [0.215, -0.455], [0.52, -0.93]]) c.lineTo(x + (px + 0.05) * S, line + py * S);
            c.closePath();
            c.fill();
          }
          return void (x += S * 0.47);
        }
        const wide = c.measureText(ch).width * 0.84;
        if (draw) {
          c.save();
          c.translate(x, line + (tall(i) ? S * 0.17 : i === 10 ? S * 0.07 : small(i) ? -S * 0.1 : 0));
          c.scale(0.84, 1);
          c.fillStyle = small(i) ? "#c9b48c" : "#f4e8cd";
          c.fillText(ch, 0, 0);
          c.restore();
        }
        x += wide + S * (small(i) ? 0.035 : 0.012);
      });
      return x;
    };
    const S = Math.min(h * 0.6, (100 * w) / (lay(100, false) + 2));
    lay(S, true);
  });
  return (
    <h1 className={className}>
      <span className="sr-only">Hedwig at Home</span>
      <canvas ref={ref} aria-hidden className="block h-full w-full" />
    </h1>
  );
}
'''
save(p,s)

# --- which letters
save('src/eve/flung.ts','''import { rnd, type Flung } from "./eve";
const r = rnd(77);
const some = (a: number, b: number) => a + r() * (b - a);
const passing: Flung[] = Array.from({ length: 14 }, (_, i) => ({ x: some(-660, 660), y: 0, r: 0, s: some(0.34, 0.5), back: false, w: i, passing: true }));
const heap: (Flung & { row: number; i: number })[] = [];
for (const side of [-1, 1])
  for (let row = 0; row < 5; row++)
    for (let i = 0; i < 6 - row; i++) {
      const s = some(0.62, 0.72);
      const a = some(-0.3, 0.3) * (row ? 1 : 0.55);
      const x = side * (240 + i * 98 + row * 34 + some(-14, 14));
      heap.push({ row, i, x, y: 704 - (Math.abs(Math.sin(a)) * 126 + Math.cos(a) * 49) * s - row * 31 - some(0, 5), r: a, s, back: r() > 0.42, w: Math.floor(r() * 6), plain: r() > 0.7 });
    }
heap.sort((a, b) => a.row - b.row);
/** One no, two noes, and after that you've only yourself to blame. */
export const POST: Flung[][] = [[], heap.filter((h) => !h.row && h.i < 2), [...passing.slice(0, 6), ...heap.filter((h) => h.row < 2)], [...passing, ...heap]];
''')
