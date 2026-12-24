import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { fetchMap } from "./owls/fold";
import { unroll } from "./owls/owls";
import { calm } from "./eve/store";
import owl from "./nav-owl.webp";
import pigeon from "./nav-pigeon.webp";
import { Drop } from "./bar-drop";
import "./bar.css";

const REPO = "https://github.com/dhruxvsharma/hedwig-at-home";

/* Three small things that show you how they are, rather than telling you. */
const Sound = () => (
  <svg viewBox="0 0 18 18" aria-hidden className="is-sound">
    {[2.75, 6.25, 9.75, 13.25].map((x, i) => (
      <rect key={x} x={x} y="3" width="2" height="12" rx="1" style={{ "--i": i, "--s": [0.24, 0.5, 0.36, 0.2][i] } as React.CSSProperties} />
    ))}
  </svg>
);
const Light = () => (
  <svg viewBox="0 0 18 18" aria-hidden className="is-light">
    <mask id="bar-bite">
      <rect width="18" height="18" fill="#fff" />
      <circle className="is-bite" cx="12.4" cy="5.7" r="5.4" fill="#000" />
    </mask>
    <circle className="is-disc" cx="9" cy="9" r="6.6" mask="url(#bar-bite)" />
    <g>
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x="8.25" y="0.6" width="1.5" height="2.7" rx="0.75" transform={`rotate(${i * 45} 9 9)`} />
      ))}
    </g>
  </svg>
);
/* The mark, as GitHub draws it. */
const Git = () => (
  <svg viewBox="0 0 16 16" aria-hidden>
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
  </svg>
);

const Caret = () => (
  <svg viewBox="0 0 10 10" aria-hidden>
    <path d="M2 3.7 5 6.7 8 3.7" />
  </svg>
);

/** One footprint, toes down the page. A shoe if it's the owls' night, and a pigeon's if it isn't. */
const Foot = ({ owls }: { owls: boolean }) => (
  <svg viewBox="0 0 10 14" aria-hidden>
    {owls ? (
      <path d="M2.4 2.7C2.4 1.3 3.4.4 4.7.4s2.3.9 2.3 2.3v1.1c0 .5-.3.8-.8.8h-3c-.5 0-.8-.3-.8-.8ZM2.2 6.1c0-.4.3-.7.7-.7h3.7c.4 0 .7.2.8.6.5 1.5.9 2.9.9 4.2 0 2.2-1.3 3.5-3.1 3.5-1.9 0-3-1.3-3-3.3Z" />
    ) : (
      <path d="M5 1.2v11.6M5 4.9.9 9.3M5 4.9l4.1 4.4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    )}
  </svg>
);

/** Words that change where they are. The old ones leave the way you're going, and the new ones come in after them. */
function Roll({ text, way = 1, still = false, axis = "Y" }: { text: string; way?: number; still?: boolean; axis?: "X" | "Y" }) {
  const box = useRef<HTMLSpanElement>(null);
  const was = useRef({ text, wide: 0, run: null as Animation | null });
  useLayoutEffect(() => {
    const [el, w] = [box.current!, was.current];
    const from = w.run?.playState === "running" ? el.getBoundingClientRect().width : w.wide;
    w.run?.cancel();
    w.run = null;
    const word = el.firstElementChild as HTMLElement;
    const wide = word.offsetWidth;
    if (w.text !== text && from && !still && !calm()) {
      el.querySelectorAll("b").forEach((b) => b.remove());
      const old = document.createElement("b");
      old.textContent = w.text;
      old.setAttribute("aria-hidden", "true");
      el.append(old);
      const out = { duration: 140, easing: "cubic-bezier(0.3, 0, 0.8, 0.6)", fill: "both" as const };
      old.animate([{ opacity: 1 }, { opacity: 0, transform: `translate${axis}(${-9 * way}px)` }], out).finished.then(
        () => old.remove(),
        () => {},
      );
      word.animate([{ opacity: 0, transform: `translate${axis}(${10 * way}px)` }, { opacity: 1, transform: "none" }], { duration: 300, delay: 100, easing: "cubic-bezier(0.2, 0.9, 0.3, 1)", fill: "backwards" });
      w.run = el.animate([{ width: `${from}px` }, { width: `${wide}px` }], { duration: 340, delay: wide < from ? 80 : 0, easing: "cubic-bezier(0.25, 1, 0.35, 1)", fill: "backwards" });
    }
    Object.assign(w, { text, wide });
  }, [text, way, still, axis]);
  return (
    <span ref={box} className="bar-roll">
      <span>{text}</span>
    </span>
  );
}

/** Which part of the page you're in, going by what's a bit above the middle of the screen. */
function useWhereabouts(parts: readonly (readonly [string, string])[]) {
  const [at, setAt] = useState(0);
  const going = useRef(0);
  useEffect(() => {
    const els = parts.map(([id]) => document.getElementById(id));
    const look = () => {
      if (going.current) return;
      const n = els.reduce((was, el, i) => (el && el.getBoundingClientRect().top < innerHeight * 0.4 + 1 ? i : was), 0);
      setAt(n);
    };
    const io = new IntersectionObserver(look, { rootMargin: "0px 0px -60% 0px" });
    els.forEach((el) => el && io.observe(el));
    // You've got there, or you've changed your mind on the way.
    const done = () => {
      if (!going.current) return;
      clearTimeout(going.current);
      going.current = 0;
      look();
    };
    const how = { passive: true } as const;
    document.addEventListener("scrollend", done);
    addEventListener("wheel", done, how);
    addEventListener("touchstart", done, how);
    return () => {
      io.disconnect();
      document.removeEventListener("scrollend", done);
      removeEventListener("wheel", done);
      removeEventListener("touchstart", done);
    };
  }, [parts]);
  const go = (n: number) => {
    const el = document.getElementById(parts[n][0]);
    clearTimeout(going.current);
    // It says where you're off to, and not everywhere you pass.
    going.current = window.setTimeout(() => (going.current = 0), 2500);
    setAt(n);
    const behavior = calm() ? "instant" : "smooth";
    if (!n || !el) return window.scrollTo({ top: 0, behavior });
    el.scrollIntoView({ behavior, block: "start" });
    el.tabIndex = -1;
    el.style.outline = "none";
    el.focus({ preventScroll: true });
  };
  return [at, go] as const;
}

const PARTS = {
  owls: [["top", "Hedwig at Home"], ["stationery", "The stationery"], ["in-place", "Where it belongs"], ["flock", "Meet the flock"], ["charms", "Charms"], ["props", "Props"], ["notes", "The Daily Pigeon"]],
  pigeons: [["top", "Hedwig at Home"], ["stationery", "The stationery"], ["in-place", "Where it belongs"], ["flock", "Meet the flock"], ["props", "Props"], ["notes", "Good to know"]],
} as const;

/** How far it is from one bird to the other. */
const APART = 32;
const sat = (v: number) => Math.max(0, Math.min(1, v));

/** The two birds. It's a real switch: push the light across, or just press it. Whoever's off comes up for a look as you get near. */
function Birds({ owls, lean, onSwear, onOpen, near, ...on }: { owls: boolean; lean: boolean; onSwear: (from: Element | null) => void; onOpen: () => void; near: React.RefObject<(x: number | null) => void> } & Pick<React.ComponentProps<"button">, "onPointerEnter" | "onFocus">) {
  const el = useRef<HTMLSpanElement>(null);
  const it = useRef({ t: +owls, v: 0, to: +owls, up: 0, upV: 0, want: 0, tilt: 0, face: 0, raf: 0, last: 0, late: 0, on: owls });
  const hand = useRef<{ x: number; t: number; at: number; moved: boolean } | null>(null);
  const spent = useRef(false);
  const run = useRef(() => {});
  useEffect(() => {
    const s = it.current;
    const show = () => {
      const style = el.current!.style;
      style.setProperty("--t", s.t.toFixed(4));
      style.setProperty("--up", s.up.toFixed(4));
      style.setProperty("--tilt", `${s.tilt.toFixed(2)}deg`);
    };
    const frame = (now: number) => {
      s.raf = 0;
      let dt = Math.min(0.12, (now - s.last) / 1000);
      s.last = now;
      if (calm()) Object.assign(s, { t: s.to, v: 0, up: s.want, upV: 0, tilt: 0 });
      else
        for (; dt > 0; dt -= 0.004) {
          const h = Math.min(dt, 0.004);
          if (!hand.current?.moved) {
            s.v += ((s.to - s.t) * 460 - s.v * 31) * h;
            s.t += s.v * h;
          }
          s.upV += ((s.want - s.up) * 380 - s.upV * 24) * h;
          s.up += s.upV * h;
          s.tilt += (s.face * s.want - s.tilt) * Math.min(1, h * 14);
        }
      const moving = Math.abs(s.v) + Math.abs(s.to - s.t) + Math.abs(s.upV) + Math.abs(s.want - s.up) > 0.004 || Math.abs(s.face * s.want - s.tilt) > 0.05;
      if (!moving) Object.assign(s, { t: hand.current?.moved ? s.t : s.to, v: 0, up: s.want, upV: 0 });
      show();
      if (moving) s.raf = requestAnimationFrame(frame);
    };
    run.current = () => {
      if (s.raf) return;
      s.last = performance.now() - 16;
      s.raf = requestAnimationFrame(frame);
    };
    near.current = (x) => {
      const box = el.current!.getBoundingClientRect();
      const gap = x === null ? 1e3 : x - (box.left + 17 + (s.on ? 0 : APART));
      s.want = hand.current?.moved ? 0 : sat(1 - (Math.abs(gap) - 12) / 74) ** 1.4;
      // It's you it's looking at.
      s.face = Math.max(-9, Math.min(9, gap * 0.3));
      run.current();
    };
    show();
    return () => (cancelAnimationFrame(s.raf), void (s.raf = 0));
  }, [near]);
  useEffect(() => {
    const s = it.current;
    clearTimeout(s.late);
    Object.assign(s, { on: owls, to: +owls, want: 0 });
    run.current();
  }, [owls]);

  const ready = () => {
    void fetchMap().catch(() => {});
    if (!owls) void unroll();
  };
  const swear = (to: number) => {
    const s = it.current;
    Object.assign(s, { to, want: 0 });
    run.current();
    if (!!to === owls) return;
    onSwear(el.current);
    // If nothing came of it, it goes back to where it was.
    clearTimeout(s.late);
    s.late = window.setTimeout(() => ((s.to = +s.on), run.current()), 3500);
  };
  return (
    <button
      type="button"
      role="switch"
      aria-checked={owls}
      aria-label="Owls"
      className="bar-birds"
      {...on}
      onPointerEnter={(e) => (ready(), on.onPointerEnter?.(e))}
      onFocus={(e) => {
        ready();
        on.onFocus?.(e);
        if (e.currentTarget.matches(":focus-visible")) (it.current.want = 1), run.current();
      }}
      onBlur={() => near.current(null)}
      onPointerDown={(e) => {
        spent.current = false;
        if (e.button || lean) return;
        hand.current = { x: e.clientX, t: it.current.t, at: e.timeStamp, moved: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const [h, s] = [hand.current, it.current];
        if (!h) return;
        const by = e.clientX - h.x;
        if (!h.moved && Math.abs(by) < 4) return;
        h.moved = true;
        const t = h.t + by / APART;
        // There's a bit of give at either end.
        const now = t < 0 ? -0.06 * (1 - Math.exp(t * 2)) : t > 1 ? 1 + 0.06 * (1 - Math.exp((1 - t) * 2)) : t;
        const gap = Math.max(4, e.timeStamp - h.at) / 1000;
        s.v += ((now - s.t) / gap - s.v) * 0.5;
        h.at = e.timeStamp;
        s.t = now;
        s.to = +(now > 0.5);
        s.want = 0;
        run.current();
      }}
      onPointerUp={(e) => {
        const [h, s] = [hand.current, it.current];
        hand.current = null;
        if (!h?.moved) return;
        spent.current = true;
        if (e.timeStamp - h.at > 80) s.v = 0;
        swear(+(s.t + s.v * 0.08 > 0.5));
      }}
      onPointerCancel={() => {
        hand.current = null;
        it.current.to = +owls;
        run.current();
      }}
      onClick={() => {
        if (spent.current) return void (spent.current = false);
        if (lean) return onOpen();
        swear(+!owls);
      }}
    >
      <span ref={el} aria-hidden>
        <span>
          <i />
          <b>
            <img src={pigeon} alt="" draggable={false} />
          </b>
          <b>
            <img src={owl} alt="" draggable={false} />
          </b>
        </span>
      </span>
    </button>
  );
}

type Props = { owls: boolean; sound: boolean; night: boolean; onSound: () => void; onNight: () => void; onSwear: (from: Element | null) => void };
export function Bar({ owls, sound, night, onSound, onNight, onSwear }: Props) {
  const parts = PARTS[owls ? "owls" : "pigeons"];
  const [at, go] = useWhereabouts(parts);
  const pill = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const name = useRef<HTMLButtonElement>(null);
  const near = useRef<(x: number | null) => void>(() => {});
  const [lean, setLean] = useState(false);
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState({ what: "", tag: false, way: 1 });
  const live = useRef({ inside: false, was: false, wait: 0, leave: 0, walk: 0, open });
  live.current.open = open;

  const last = useRef(at);
  const way = at >= last.current ? 1 : -1;
  useEffect(() => void (last.current = at), [at]);

  // Down the page it gets out of your way, but it doesn't leave: it draws itself in round the name of wherever you are.
  useEffect(() => {
    let was = scrollY;
    let opened = scrollY;
    const roll = () => {
      const l = live.current;
      if (!l.open) opened = scrollY;
      else if (Math.abs(scrollY - opened) > 60 && !l.walk) setOpen(false);
      const by = scrollY - was;
      if (Math.abs(by) < 6) return;
      was = scrollY;
      l.was = scrollY > 160;
      if (!l.inside && !l.open) setLean(by > 0 && scrollY > 160 && !pill.current!.querySelector(":focus-visible"));
    };
    addEventListener("scroll", roll, { passive: true });
    return () => removeEventListener("scroll", roll);
  }, []);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => pill.current!.contains(e.target as Node) || setOpen(false);
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      name.current!.focus({ preventScroll: true });
    };
    addEventListener("pointerdown", out);
    addEventListener("keydown", key);
    return () => {
      removeEventListener("pointerdown", out);
      removeEventListener("keydown", key);
    };
  }, [open]);

  // One drop of light for the lot, and it runs along to whatever you're on.
  const skin = useRef<HTMLCanvasElement>(null);
  const spill = useRef<HTMLElement>(null);
  const tag = useRef<HTMLSpanElement>(null);
  const drop = useRef<Drop>(null);
  useEffect(() => {
    const d = (drop.current = new Drop({ row: row.current!, canvas: skin.current!, spill: spill.current!, tag: tag.current! }));
    const ro = new ResizeObserver(() => d.carry());
    ro.observe(row.current!);
    const up = () => d.press(false);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    return () => {
      d.stop();
      ro.disconnect();
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
    };
  }, []);
  useEffect(() => drop.current!.look(), [owls, night, sound, at, open, on.what]);
  const ORDER = ["", "sound", "light", "git", "birds"];
  const reach = (what: string) => (e: React.PointerEvent | React.FocusEvent) => {
    const l = live.current;
    const el = e.currentTarget as HTMLElement;
    const key = e.type === "focus";
    if (key ? !el.matches(":focus-visible") : (e as React.PointerEvent).pointerType !== "mouse") return;
    if (key) setLean(false);
    drop.current!.reach(el, key ? undefined : (e as React.PointerEvent).clientX);
    clearTimeout(l.wait);
    // The first one takes a moment. After that you're obviously looking for something.
    setOn((o) => ({ what, tag: o.tag && !!what, way: ORDER.indexOf(what) < ORDER.indexOf(o.what) ? -1 : 1 }));
    if (what) l.wait = window.setTimeout(() => setOn((o) => ({ ...o, tag: true })), on.tag ? 0 : 240);
  };
  const leave = () => {
    drop.current!.leave();
    clearTimeout(live.current.wait);
    setOn({ what: "", tag: false, way: 1 });
  };
  /** There's nothing to hover on a phone, so it tells you what you've just done. */
  const tapped = (what: string, e: React.MouseEvent) => {
    if ((e.nativeEvent as PointerEvent).pointerType !== "touch") return;
    const l = live.current;
    drop.current!.reach(e.currentTarget as HTMLElement);
    clearTimeout(l.wait);
    setOn({ what, tag: true, way: 1 });
    l.wait = window.setTimeout(leave, 1300);
  };

  const pick = (n: number) => {
    const l = live.current;
    const rows = [...list.current!.querySelectorAll<HTMLElement>("li")];
    const step = Math.sign(n - at);
    list.current!.dataset.up = step < 0 ? "yes" : "no";
    let ms = 0;
    if (step && !calm())
      // Somebody walks down the list to it. You only ever see the feet.
      for (let k = at; k !== n; k += step) {
        const feet = [...rows[k].querySelectorAll("svg")];
        if (step < 0) feet.reverse();
        feet.forEach((f) => {
          if (k !== at) f.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 0.8, offset: 0.4 }, { opacity: 0 }], { duration: 520, delay: ms });
          ms += 46;
        });
      }
    list.current!.style.setProperty("--late", `${ms}ms`);
    go(n);
    clearTimeout(l.walk);
    l.walk = window.setTimeout(() => ((l.walk = 0), setOpen(false)), calm() ? 0 : ms + 230);
  };
  const across = (e: React.KeyboardEvent) => {
    const to = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!to) return;
    const all = [...list.current!.querySelectorAll("a")];
    const n = all.indexOf(document.activeElement as HTMLAnchorElement);
    e.preventDefault();
    all[(n + to + all.length) % all.length].focus();
  };
  const glide = (e: React.PointerEvent | React.FocusEvent) => list.current!.style.setProperty("--y", `${(e.currentTarget as HTMLElement).parentElement!.offsetTop}px`);

  const light = owls ? (night ? "Lumos" : "Nox") : night ? "Light" : "Dark";
  const tags: Record<string, string> = { sound: sound ? "Turn sound off" : "Turn sound on", light, git: "GitHub", birds: owls ? "Mischief managed" : "Up to no good?" };
  const said = useRef("");
  if (on.what) said.current = tags[on.what];
  const tool = (what: string) => ({ onPointerEnter: reach(what), onFocus: reach(what) });
  return (
    <header className="bar" id="top">
      <div
        ref={pill}
        className="bar-pill"
        data-lean={(lean && !open) || undefined}
        data-open={open || undefined}
        onPointerEnter={(e) => {
          if (e.pointerType !== "mouse") return;
          clearTimeout(live.current.leave);
          live.current.inside = true;
          setLean(false);
        }}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          near.current(e.clientX);
          drop.current!.follow(e.clientX, e.clientY);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse") return;
          near.current(null);
          leave();
          live.current.inside = false;
          live.current.leave = window.setTimeout(() => live.current.was && !live.current.open && setLean(true), 700);
        }}
        onBlur={(e) => e.currentTarget.contains(e.relatedTarget) || leave()}
      >
        <div ref={row} className="bar-row" data-fed={on.what === "birds" || undefined} onPointerDown={() => drop.current!.press(true)}>
          <i ref={spill} aria-hidden className="bar-spill" />
          <button
            ref={name}
            type="button"
            className="bar-name"
            aria-expanded={open}
            aria-controls="bar-list"
            aria-label={`${parts[at][1]}. Parts of this page`}
            onClick={() => {
              setLean(false);
              setOpen(!open);
              list.current!.style.setProperty("--y", `${list.current!.querySelectorAll("li")[at].offsetTop}px`);
            }}
            onKeyDown={(e) => {
              if (e.key !== "ArrowDown") return;
              e.preventDefault();
              setOpen(true);
              requestAnimationFrame(() => list.current!.querySelectorAll("a")[at].focus());
            }}
            {...tool("")}
          >
            <Roll text={parts[at][1]} way={way} />
            <Caret />
          </button>
          <div className="bar-tools" role="group" aria-label="Settings">
            <button type="button" className="bar-tool" data-under={on.what === "sound" || undefined} aria-pressed={sound} aria-label="Sound" onClick={(e) => (onSound(), tapped("sound", e))} {...tool("sound")}>
              <Sound />
            </button>
            <button type="button" className="bar-tool" data-under={on.what === "light" || undefined} data-night={night || undefined} aria-label={owls ? `${light}: lights ${night ? "on" : "off"}` : light} onClick={(e) => (onNight(), tapped("light", e))} {...tool("light")}>
              <Light />
            </button>
            <a className="bar-tool" href={REPO} target="_blank" rel="noreferrer" aria-label="GitHub" {...tool("git")}>
              <Git />
            </a>
          </div>
          <canvas ref={skin} aria-hidden className="bar-drop" />
          <Birds owls={owls} lean={lean && !open} onSwear={onSwear} onOpen={() => setLean(false)} near={near} {...tool("birds")} />
          <span ref={tag} aria-hidden className="bar-tag" data-on={(on.tag && !!on.what && !open) || undefined}>
            <Roll text={said.current} still={!on.tag} way={on.way} axis="X" />
          </span>
        </div>
        <nav id="bar-list" className="bar-list" aria-label="This page" inert={!open}>
          <ol ref={list} onKeyDown={across}>
            {parts.map(([id, label], n) => (
              <li key={id} style={{ "--n": n } as React.CSSProperties} data-here={n === at || undefined}>
                <a
                  href={`#${id}`}
                  aria-current={n === at ? "location" : undefined}
                  onPointerEnter={glide}
                  onFocus={glide}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                    e.preventDefault();
                    pick(n);
                  }}
                >
                  {n ? label : "Top"}
                  <span aria-hidden>
                    <Foot owls={owls} />
                    <Foot owls={owls} />
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </header>
  );
}
