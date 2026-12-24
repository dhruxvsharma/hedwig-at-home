import { useEffect, useRef, useState } from "react";
import { fbm, hash, sat, useCanvas } from "./eve";
import { Hourglass, stones } from "./glass";
import { calm, EGGS, type Egg, hush, loop, ping, points, useEggs, within } from "./store";
import { EDGE, frame, type Tray, velvet } from "./velvet";

/* The points, and what they're for. One hole for everything there is to find, and a stone in it once you have. */

/** Whereabouts to start looking. */
const NEAR: Record<Egg, string> = {
  platform: ".eve-sign", frog: ".eve-express", reparo: ".eve-string", tag: ".eve-string", nargle: ".eve-string", sock: ".eve-string", remembrall: ".eve-string", author: ".eve-diary", map: "main", letters: ".owls-lift", label: ".eve-title", geminio: ".eve-ticket",
  diary: ".eve-diary", spell: ".eve-diary", secret: ".eve-diary", aparecium: ".eve-diary", fang: ".eve-diary", hat: ".eve-ask", leviosa: ".eve-diary", nox: ".eve-diary", decree: ".eve-decrees", prince: ".eve-prince", snitch: "main", erised: ".eve-erised", turner: ".eve-turner", charm: ".eve-charms", gift: ".eve-charms",
};
/** Ordinary Wizarding Levels. Nobody's ever proud of these. */
const GRADES: [number, string, string][] = [
  [0, "T", "Troll"],
  [0.05, "D", "Dreadful"],
  [0.25, "P", "Poor"],
  [0.5, "A", "Acceptable"],
  [0.75, "E", "Exceeds Expectations"],
  [1, "O", "Outstanding"],
];

const CELL = 50;
/** You can ask for it to be marked again. */
const REMARK = (g: string) => ["Re-marked, as requested. Still " + g + ".", "Marked a third time, by somebody else. They laughed.", "The examiner has gone to lunch.", "You could always find something."];

export function Tally() {
  const { found, house } = useEggs();
  const all = within();
  const [at, setAt] = useState<Egg | null>(null);
  const [cols, setCols] = useState(innerWidth < 640 ? 6 : 9);
  useEffect(() => {
    const on = () => setCols(innerWidth < 640 ? 6 : 9);
    addEventListener("resize", on);
    return () => removeEventListener("resize", on);
  }, []);
  const rows = Math.ceil(all.length / cols);
  const [w, h] = [cols * CELL + EDGE * 2, rows * CELL + EDGE * 2];
  const spot = (i: number) => {
    const row = Math.floor(i / cols);
    const inRow = row === rows - 1 ? all.length - row * cols : cols;
    return [EDGE + (i % cols) * CELL + CELL / 2 + ((cols - inRow) * CELL) / 2, EDGE + row * CELL + CELL / 2];
  };
  const tray = useCanvas(
    function* (c) {
      const el = c.canvas;
      const k = el.width / (w + 40);
      const px = c.createImageData(el.width, el.height);
      const holes = all.map((_, i) => spot(i));
      const some = Math.ceil(el.height / 7);
      for (let y = 0, i = 0; y < el.height; y++) {
        if (y && y % some === 0) yield;
        for (let x = 0; x < el.width; x++, i += 4) {
          const [u, v] = [x / k - 20, y / k - 14];
          if (u < 0 || v < 0 || u > w || v > h) continue;
          // A rounded box, and how far in from the edge of it you are.
          const [cx, cy] = [Math.max(9 - Math.min(u, w - u), 0), Math.max(9 - Math.min(v, h - v), 0)];
          const e = cx && cy ? 9 - Math.hypot(cx, cy) : Math.min(u, w - u, v, h - v);
          if (e < 0) continue;
          let [r, g, b] = [0, 0, 0];
          {
            // Velvet: it's darker where it's been stroked one way than the other.
            const nap = (fbm(u / 26, v / 19 + 5) - 0.5) * 0.5 + (hash(x, y) - 0.5) * 0.2 + (fbm(u / 2.2, v / 0.9) - 0.5) * 0.2;
            const under = sat(1 - (v - 14) / 11) * 0.5 + sat(1 - (u - 14) / 7) * 0.25;
            let l = 0.62 + nap - under;
            for (const [hx, hy] of holes) {
              const d = Math.hypot(u - hx, v - hy);
              if (d > 24) continue;
              // Each hole's a dimple, with a soft roll of cloth round it.
              if (d < 15.5) l = 0.09 + (sat((v - hy) / 15.5) * 0.46 + 0.06) * sat(d / 15.5) ** 2.4 + nap * 0.3;
              else l += Math.exp(-(((d - 17.4) / 2.2) ** 2)) * ((hy - v) / 17) * -0.02 + Math.exp(-(((d - 17.2) / 1.8) ** 2)) * (0.13 + ((hy - v) / 17) * 0.24);
            }
            [r, g, b] = [116 * l, 22 * l + 2, 36 * l + 5];
          }
          px.data[i] = r;
          px.data[i + 1] = g;
          px.data[i + 2] = b;
          px.data[i + 3] = 255 * sat(e * k);
        }
      }
      yield;
      const flat = document.createElement("canvas");
      [flat.width, flat.height] = [el.width, el.height];
      flat.getContext("2d")!.putImageData(px, 0, 0);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.shadowColor = "rgb(0 0 0 / 0.6)";
      c.shadowBlur = 14 * k;
      c.shadowOffsetY = 7 * k;
      c.drawImage(flat, 0, 0);
      c.restore();
      c.drawImage(frame(w, h, 3), 20, 14, w, h);
    },
    [cols, all.length],
  );
  // Everything that moves is on the one canvas, over the top of that.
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
  const score = points(found);
  const left = all.filter((e) => !found.includes(e)).length;
  const share = 1 - left / all.length;
  const [, letter, grade] = GRADES.filter(([n]) => share >= n).at(-1)!;
  const say = at ?? null;
  const go = (e: Egg) => {
    if (found.includes(e)) {
      box.current?.flip(all.indexOf(e));
      return ping(1800 + all.indexOf(e) * 60, 0.03, 0.6);
    }
    hush(1500, 0.04, 0.2);
    const to = NEAR[e] === "main" ? document.querySelector("main") : (document.querySelector(NEAR[e]) ?? document.querySelector("main"));
    if (!to) return;
    const area = to.getBoundingClientRect();
    const y = NEAR[e] === "main" ? 0 : area.top + scrollY - Math.max(90, (innerHeight - area.height) / 2);
    scrollTo({ top: y, behavior: calm() ? "instant" : "smooth" });
  };
  return (
    <section aria-label="House points" className="eve-tally">
      <Hourglass from={0} to={stones(found)} sound={false} />
      <div className="is-card">
        <header>
          <h3>
            <span key={score} className="is-score">
              {score || "No"}
            </span>
            <span className="is-to">
              points to
              <b>{house ?? "the Kitchen"}</b>
            </span>
          </h3>
          <button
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
          </button>
        </header>
        <div className="is-tray" style={{ width: w, height: h }} onPointerLeave={() => {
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
          <canvas ref={live} aria-hidden className="is-live" style={{ width: w + PAD * 2, height: h + PAD * 2, left: -PAD, top: -PAD }} />
          <ol>
            {all.map((e, i) => {
              const has = found.includes(e);
              const [x, y] = spot(i);
              return (
                <li key={e} data-found={has || undefined} style={{ left: x, top: y }}>
                  <button type="button" aria-label={has ? `Found: ${EGGS[e].why}` : `Not found yet: ${EGGS[e].hint}. Go and look`} onPointerEnter={() => setAt(e)} onFocus={() => setAt(e)} onBlur={() => setAt(null)} onClick={() => go(e)}>
                    {!has && <i aria-hidden>?</i>}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
        <p className="is-says" data-found={aside || (say && found.includes(say)) || undefined}>
          <span key={aside ?? say ?? "none"}>
            {aside ? aside : say
              ? found.includes(say)
                ? `${EGGS[say].points}, ${EGGS[say].why}`
                : EGGS[say].hint
              : left === 0
                ? "That’s everything. Go to bed."
                : found.length
                  ? `${left} still to find. Poke an empty one for a hint.`
                  : `${all.length} things are hidden on this page. Poke one for a hint.`}
          </span>
        </p>
      </div>
    </section>
  );
}
