import { BUTTONS, ME } from "../words";
import { inkMask, paintNews } from "./newsprint";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { knit } from "../owls/owls";
import { fbm, useCanvas } from "./eve";
import { useArrival } from "./extras";
import { find, HOUSES, type House, ping, set, state, useEggs } from "./store";

/* ---------------------------------------------------------------------- spells */

export const nox = (to = !state.nox) => {
  set({ nox: to });
  document.documentElement.classList.toggle("nox", to);
  if (to) find("nox");
};
let down = 0;
export const leviosa = () => {
  const root = document.documentElement;
  root.classList.remove("aloft");
  void root.offsetWidth;
  root.classList.add("aloft");
  clearTimeout(down);
  down = window.setTimeout(() => root.classList.remove("aloft"), 5200);
  find("leviosa");
};
export const accio = () => dispatchEvent(new Event("eve:accio"));

/** Said out loud, on a keyboard. */
export function useSpells(on: boolean) {
  useEffect(() => {
    if (!on) return;
    let typed = "";
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest?.("input, textarea") || e.key.length !== 1 || e.ctrlKey || e.metaKey) return;
      typed = (typed + e.key.toLowerCase()).slice(-12);
      if (typed.endsWith("nox")) nox(true);
      if (typed.endsWith("lumos")) nox(false);
      if (typed.endsWith("leviosa")) leviosa();
      if (typed.endsWith("accio")) accio();
    };
    addEventListener("keydown", key);
    return () => {
      removeEventListener("keydown", key);
      document.documentElement.classList.remove("nox", "aloft");
      if (state.nox) set({ nox: false });
    };
  }, [on]);
}

/* ------------------------------------------------------------------- the snitch */

/** Small, gold, and only ever just passing. */
export function Snitch() {
  const ref = useRef<HTMLButtonElement>(null);
  const pen = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const c = pen.current!.getContext("2d")!;
    const [W, H] = [76, 44];
    pen.current!.width = W * 2;
    pen.current!.height = H * 2;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw = (beat: number) => {
      c.setTransform(2, 0, 0, 2, 0, 0);
      c.clearRect(0, 0, W, H);
      c.translate(W / 2, H / 2 + 4);
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        c.translate(4, -3);
        c.rotate(-0.5 + beat * 0.62);
        const g = c.createLinearGradient(0, 0, 30, 0);
        g.addColorStop(0, "#e0b45c");
        g.addColorStop(0.35, "rgb(255 240 200 / 0.92)");
        g.addColorStop(1, "rgb(255 246 222 / 0.5)");
        c.fillStyle = g;
        c.fill(new Path2D("M0 0 C6 -8 18 -11 30 -9 C27 -7 25.5 -6 23 -5.2 C25 -4.8 26 -4.6 27 -4 C23.5 -2.6 21 -2 18.5 -1.8 C20 -1.4 20.6 -1 21.4 -0.4 C14 2 5 2.6 0 0 Z"));
        c.strokeStyle = "rgb(150 100 34 / 0.55)";
        c.lineWidth = 0.4;
        for (const [a, b, d, e] of [[4, -3.4, 24, -8], [5, -2, 21, -4.6], [5, -0.6, 17, -1.4]]) {
          c.beginPath();
          c.moveTo(a, b);
          c.quadraticCurveTo((a + d) / 2, (b + e) / 2 - 2, d, e);
          c.stroke();
        }
        c.restore();
      }
      const g = c.createRadialGradient(-2.2, -2.8, 0.3, 0, 0, 7);
      g.addColorStop(0, "#fffbe4");
      g.addColorStop(0.25, "#f8d983");
      g.addColorStop(0.65, "#c98f2e");
      g.addColorStop(1, "#6b4210");
      c.fillStyle = g;
      c.beginPath();
      c.arc(0, 0, 6.2, 0, 7);
      c.fill();
      c.strokeStyle = "rgb(94 56 10 / 0.7)";
      c.lineWidth = 0.5;
      c.beginPath();
      c.ellipse(0, 0, 6, 2.1, 0.3, 0, 7);
      c.moveTo(-1, -6);
      c.bezierCurveTo(3.4, -3, 2, 3, -1.4, 6);
      c.stroke();
    };
    let raf = 0;
    let timer = 0;
    let from = 0;
    let seed = 0;
    const away = () => {
      el.style.visibility = "hidden";
      cancelAnimationFrame(raf);
      raf = 0;
      if (!state.found.includes("snitch")) timer = window.setTimeout(come, 26000);
    };
    const step = (now: number) => {
      const t = (now - from) / 1000;
      const long = 11;
      if (t > long) return away();
      // It hangs about, then it's somewhere else.
      const hop = Math.floor(t / 1.35);
      const k = Math.min(1, ((t / 1.35) % 1) * 3.2);
      const e = 1 - (1 - k) ** 3;
      const spot = (n: number) => {
        if (n < 0) return [-0.1, 0.3];
        if (n >= Math.floor(long / 1.35)) return [1.12, 0.1];
        const r = (q: number) => Math.abs(Math.sin((n + 1) * q + seed)) % 1;
        return [0.12 + r(12.9) * 0.76, 0.16 + r(78.2) * 0.62];
      };
      const [a, b] = [spot(hop - 1), spot(hop)];
      const x = (a[0] + (b[0] - a[0]) * e) * innerWidth + Math.sin(t * 5.1) * 5;
      const y = (a[1] + (b[1] - a[1]) * e) * innerHeight + Math.cos(t * 6.3) * 6;
      el.style.transform = `translate(${x - W / 2}px, ${y - H / 2}px) rotate(${(b[0] - a[0]) * (1 - e) * 40}deg)`;
      draw(Math.sin(now / 13));
      raf = requestAnimationFrame(step);
    };
    const come = () => {
      clearTimeout(timer);
      seed = Math.random() * 9;
      el.style.visibility = "visible";
      if (still) {
        el.style.transform = `translate(${innerWidth * 0.72}px, ${innerHeight * 0.3}px)`;
        draw(0.2);
        timer = window.setTimeout(away, 11000);
        return;
      }
      from = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(step);
    };
    const caught = () => {
      find("snitch");
      away();
    };
    el.addEventListener("pointerdown", caught);
    addEventListener("eve:accio", come);
    timer = window.setTimeout(come, 14000);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerdown", caught);
      removeEventListener("eve:accio", come);
    };
  }, []);
  return (
    <button ref={ref} type="button" tabIndex={-1} aria-hidden className="eve-snitch">
      <canvas ref={pen} />
    </button>
  );
}

/* ---------------------------------------------------------------------- the hat */

const HUMS = ["hmm.", "difficult. very difficult…", "plenty of crumbs, i see", "and a thirst to press things…"];

/** Pidge's hat has been making its mind up for years. It'll do yours, though. */
/**
 * Names in a bag: everybody comes out once before anybody comes out twice, and it remembers, so coming back tomorrow
 * doesn't mean being told the same thing again.
 */
const sorted = (): House => {
  const all = Object.keys(HOUSES) as House[];
  let bag: House[] = [];
  let last: string | null = state.house;
  try {
    bag = (JSON.parse(localStorage.getItem("hat") ?? "[]") as House[]).filter((h) => all.includes(h));
    last ??= localStorage.getItem("hat-last");
  } catch {}
  if (!bag.length) {
    bag = [...all];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    if (bag[0] === last) bag.push(bag.shift()!);
  }
  const pick = bag.shift()!;
  try {
    localStorage.setItem("hat", JSON.stringify(bag));
    localStorage.setItem("hat-last", pick);
  } catch {}
  return pick;
};
export function Sorting({ children }: { children: ReactNode }) {
  const { house } = useEggs();
  const [says, setSays] = useState<string | null>(null);
  const [loud, setLoud] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const ask = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setLoud(false);
    const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
    HUMS.forEach((h, i) => later(i * 1250, () => setSays(h)));
    later(HUMS.length * 1250, () => {
      const pick = sorted();
      set({ house: pick });
      const { wool, trim } = HOUSES[pick];
      const root = document.documentElement.style;
      root.setProperty("--knit", knit([[...wool], [...trim]]));
      root.setProperty("--house", HOUSES[pick].ink);
      setLoud(true);
      setSays(`${pick}!`);
      find("hat");
    });
    later(HUMS.length * 1250 + 3600, () => setSays(null));
  };
  return (
    <>
      {says && (
        <span key={says} role="status" className={cn("eve-hat", loud && "is-loud")}>
          {says}
        </span>
      )}
      <button type="button" className="eve-ask" onClick={ask}>
        {house ? "Sorted you, at least" : children}
      </button>
    </>
  );
}
export function Sorted() {
  const { house } = useEggs();
  return house ? (
    <>
      {" "}
      You’re <span style={{ color: HOUSES[house].ink }}>{house}</span>: {HOUSES[house].why}.
    </>
  ) : null;
}

/* -------------------------------------------------------------- the newspaper */

const today = () => new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

const Cutting = ({ to }: { to: keyof typeof BUTTONS }) => (
  <a href={BUTTONS[to].url} title={`${BUTTONS[to].name}: ${BUTTONS[to].what}`} target="_blank" rel="noopener">
    one you {to}
  </a>
);

export function DailyPigeon({ notes, photo }: { notes: string[][]; photo: ReactNode }) {
  const [lead, second, ...rest] = notes;
  const drop = useArrival<HTMLDivElement>();
  const worn = useRef<HTMLElement>(null);
  // The paper's drawn once and left alone, so the photograph can move without redoing all of it.
  const paper = useCanvas((c, W, H) => {
    paintNews(c, W, H);
    worn.current?.style.setProperty("--worn", inkMask());
  });
  return (
    <div ref={drop} className="eve-news-shade">
      <canvas ref={paper} aria-hidden />
      <article ref={worn} className="eve-news">
        <header>
          <p className="is-ear">
            Weather
            <br />
            <em>Snow. Again</em>
          </p>
          <h3>The Daily Pigeon</h3>
          <p className="is-ear">
            Price
            <br />
            <em>One crumb</em>
          </p>
        </header>
        <p className="is-date">
          <span>
            No. 9<i className="is-part"><sup>3</sup>⁄<sub>4</sub></i>
          </span>
          <span suppressHydrationWarning>{today()}</span>
          <span>Late, by owl</span>
        </p>
        <div className="is-lead">
          <figure>
            <div className="is-photo">{photo}</div>
            <figcaption>The accused, who would not keep still for our photographer.</figcaption>
          </figure>
          <div>
            <h4>{lead[0]}</h4>
            <p className="is-by">By our correspondent on the windowsill</p>
            <p className="is-drop">{lead[1]}</p>
            <h5>{second[0]}</h5>
            <p>{second[1]}</p>
          </div>
        </div>
        <div className="is-columns">
          {rest.map(([head, body]) => (
            <section key={head}>
              <h4>{head}</h4>
              <p>{body}</p>
            </section>
          ))}
          <section>
            <h4>Dhruv Sharma makes another button</h4>
            <p>
              There’s <Cutting to="pop" />, <Cutting to="peel" />, <Cutting to="strike" />, and now one with an owl in it. Asked when there would be a normal one,{" "}
              <a href={ME.home} target="_blank" rel="me noopener">
                Dhruv Sharma
              </a>{" "}
              went a bit quiet.
            </p>
          </section>
          <aside>
            <h5>Wanted</h5>
            <p>Owl. Must be white. Must be able to say it isn’t famous. Own glasses.</p>
          </aside>
          <aside>
            <h5>Lost</h5>
            <p>One toad. Again. Please check your pockets.</p>
          </aside>
          <aside>
            <h5>A joke</h5>
            <p>What do you call a pigeon in a nice jumper? An owl, if you’re quick about it.</p>
          </aside>
        </div>
      </article>
    </div>
  );
}

/* ---------------------------------------------------------------- the margins */

/** What the last person to own this book thought of it. */
export const MARGINS: Record<string, { says: string; cast?: () => void; scrub?: string }> = {
  children: { says: "it’s levi-O-sa", cast: leviosa },
  onSend: { says: "never promise an owl anything" },
  status: { says: "nox", cast: () => nox() },
  returnedLabel: { says: "for enemies" },
  resetAfter: { says: "3000. trust me", scrub: "4200" },
  paper: { says: "green ink. ALWAYS green ink" },
  bird: { says: "accio, if it won’t come", cast: accio },
  sound: { says: "sonorus!" },
};
export function Margin({ name }: { name: string }) {
  const m = MARGINS[name];
  if (!m) return null;
  return m.cast ? (
    <button type="button" className="eve-margin is-spell" onClick={m.cast}>
      {m.says}
    </button>
  ) : (
    <span className="eve-margin">{m.says}</span>
  );
}

