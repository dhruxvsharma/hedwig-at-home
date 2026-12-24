import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { fbm, hash, rnd, sat, useCanvas } from "./eve";
import { CHARMS, type Charm } from "./charms";
import table from "./orn/desk.webp";
import cover from "./orn/cover.webp";
import { warmBolt, warmDome } from "./duel";
import { warmFrost } from "./frost";
import { paintRibbon } from "./desk";
import { paintQuill } from "./quill";
import { feather, type Quill } from "./feather";
import { scrawl } from "./scrawl";
import { soak } from "./soak";
import { nox } from "./eggs";
import { cast, SPELLS } from "./spells";
import { calm, find, hush, ping } from "./store";

/** Somebody was bound to ask. */
const AUTHOR = /\bwho(?:['’]?s| is| was| has)?\b.*\b(?:made|makes|make|created?|creator|built|builds?|designed|coded|wrote|did|responsible|to blame|behind|author)\b|dhruv|sharma|\b(?:creator|author|maker|developer|designer)\b/i;
const ABOUT = [
  "Dhruv Sharma made this. Also a button that’s bubble wrap, one that’s a seal, and one that’s a match. Still hasn’t made a normal one.",
  "Dhruv Sharma spends weeks on a button so that you can press it for one second. Do take your time.",
  "Why did Dhruv Sharma cross the road? There was a button on the other side.",
  "Dhruv asked for an owl. There was a pigeon at home. You’re looking at what happened next.",
  "Find Dhruv at @dhruxvsharma. Knock first. The doorbell is a button, and it’s not finished.",
];
const ANSWERS: [RegExp, string][] = [
  [/chamber|secret|pantry/i, "I can’t tell you about the pantry. But I can show you."],
  [/my name(?:['’]?s| is)|i am |i['’]?m /i, "Hello, NAME. My name is Dhruv Sharma. How did you come by my diary?"],
  [/\bnox\b/i, "Better. I was kept in a drawer."],
  [/who are you|your name/i, "Dhruv Sharma. What’s left of him. Some paper, and some glue."],
  [/\btom\b|riddle/i, "Wrong diary. He presses much harder."],
  [/spell|magic|wand/i, "They’re on the other page. Do try not to point it at me."],
  [/^\s*(hello|hi|hey|namaste)\b/i, "Hello. Nobody has written to me in fifty years. It has been very damp."],
  [/christmas|xmas|present|sock/i, "I was given a sock once. I’m told that means a great deal to some people."],
  [/hedwig|owl|pigeon|bird/i, "Is it still standing on the letter? It has been spoken to about that."],
  [/harry|potter/i, "Never heard of him. Go on. Where does he sleep?"],
  [/snape|always/i, "Always."],
  [/voldemort|you.know.who|lord/i, "What an interesting name. Have you tried moving the letters about?"],
  [/snake|parsel|hiss/i, "Ssssorry. Old habit."],
  [/love|like you/i, "That’s how it starts."],
  [/secret|sad|lonely|tired|bad day/i, "Tell me everything. I have a great many pages."],
  [/bye|goodnight|good night/i, "You can’t leave. No, it’s all right. You can leave."],
  [/\?/, "I would so much rather hear about you. Any interesting pipes?"],
];
const OTHERWISE = ["Do go on.", "How interesting. And nobody else knows this?", "I’m a very good listener. It’s the paper.", "I see. And where do you keep the spare key?"];
/** What he makes of it, going by how much ink there was and whether the ends met. */
const DRAWN = {
  dot: ["That’s a full stop. You’re supposed to put some words in front of it.", "A dot. Bold."],
  round: ["A circle. Or it’s an owl, from above.", "Very round. Is it an owl? It’s usually an owl."],
  some: ["Is that an owl? I’m going to say it’s an owl.", "I’m a diary, not a sketchbook. …Do another one.", "Lovely. Which way up does it go?"],
  lots: ["That was rather a lot of ink. I drank all of it.", "I’ve had whole years with less in them."],
};
const STAB = /fang|stab|sword|basilisk|destroy|burn/i;

/** Lumos first, and the loud ones last. */
const LISTED = [...SPELLS.filter((s) => s.note), ...["expelliarmus", "protego", "glacius", "avada", "periculum"].flatMap((id) => CHARMS.filter((q) => q.id === id))].map((s) => ({ id: s.id, write: s.write!, note: s.note! }));

type Page = { who: "you" | "tom" | "ink"; text: string; at: number };
/** Nothing to see. It's how you find out where a page has got to, when it isn't lying straight. */
const corners = [0, 1, 2, 3].map((n) => <i key={n} aria-hidden className="is-corner" style={{ left: n === 1 || n === 2 ? "100%" : 0, top: n > 1 ? "100%" : 0 }} />);
const pause = (ch: string) => (/[.?]/.test(ch) ? 420 : /,/.test(ch) ? 210 : ch === " " ? 58 : 46);

/** Writing that turns up one letter at a time, wet, and dries as you watch. */
export function Ink({ text, sink = false, from = 0 }: { text: string; sink?: boolean; from?: number }) {
  let wait = from;
  let n = 0;
  return (
    <span aria-hidden data-sink={sink || undefined}>
      {text.split(/(\s+)/).map((word, w) => (
        <span key={w} className="is-word">
          {[...word].map((ch, i) => {
            const at = wait;
            wait += pause(ch);
            return (
              <span key={i} className="is-ink" style={{ "--at": `${at}ms`, "--n": n++, "--j": `${(hash(n, 3) - 0.5) * 7}px` } as React.CSSProperties}>
                {ch}
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}
const takes = (text: string) => [...text].reduce((n, ch) => n + pause(ch), 0);

/** A small black book, not much used. You write in it. It writes back. This has never gone wrong. */
export function Diary() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [page, setPage] = useState<Page | null>(null);
  const [sink, setSink] = useState(false);
  const [hurt, setHurt] = useState(false);
  const [spell, setSpell] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const sheet = useRef<HTMLCanvasElement>(null);
  const halt = useRef(() => {});
  const turn = useRef(0);
  const asked = useRef(0);
  const field = useRef<HTMLTextAreaElement>(null);
  const blood = useRef<HTMLCanvasElement>(null);
  const timers = useRef<number[]>([]);
  const plume = useRef<HTMLCanvasElement>(null);
  const grip = useRef<HTMLButtonElement>(null);
  const draw = useRef<HTMLCanvasElement>(null);
  const pen = useRef<Quill | null>(null);
  const opened = useRef(false);
  const [drawn, setDrawn] = useState(false);
  const wet = useRef<HTMLCanvasElement>(null);
  // Tom's writing comes up through the page, and everybody's goes back down into it.
  useEffect(() => {
    if (calm() || !page || (page.who !== "tom" && !sink) || (sink && (spell === "avis" || spell === "incendio" || CHARMS.some((q) => q.gone && q.id === spell)))) return;
    const words = wet.current!.parentElement!.querySelector<HTMLElement>(".is-page p");
    if (words) return soak(wet.current!, words, sink ? "out" : "in");
  }, [page, sink]);
  const later = (ms: number, f: () => void) => timers.current.push(window.setTimeout(f, ms));
  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    halt.current();
    halt.current = () => {};
    setSpell(null);
  };
  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      halt.current();
    },
    [],
  );

  // The spells need their light reading in, and that's a second's work. So it gets done while you're looking at the cover.
  useEffect(() => {
    if (calm()) return;
    const jobs = [warmBolt, warmDome, warmFrost];
    let id = 0;
    const next = () => {
      jobs.shift()?.();
      if (jobs.length) id = window.setTimeout(next, 700);
      else io.disconnect();
    };
    const io = new IntersectionObserver(([e]) => {
      window.clearTimeout(id);
      if (e.isIntersecting) id = window.setTimeout(next, 700);
    });
    io.observe(sheet.current!.parentElement!);
    return () => {
      io.disconnect();
      window.clearTimeout(id);
    };
  }, []);

  const flip = (to: boolean) => {
    stop();
    opened.current = to;
    setDrawn(false);
    window.setTimeout(() => pen.current?.act(null), 30);
    setOpen(to);
    setPage(null);
    setSink(false);
    setText("");
    hush(1500, 0.05, 0.3);
    if (to && !calm()) [warmBolt, warmDome, warmFrost].forEach((f) => f());
    if (to) later(1000, () => field.current?.focus({ preventScroll: true }));
  };

  /** Back to a clean page, with whatever you'd started saying already on it. */
  const write = (said = "") => {
    stop();
    setSink(false);
    setPage(null);
    setText(said);
    if (said) later(2100, () => send(said));
    requestAnimationFrame(() => {
      field.current?.focus({ preventScroll: true });
      field.current?.setSelectionRange(said.length, said.length);
    });
  };
  // Keeps the keyboard on the page while there's nothing to type into, or the space bar scrolls you off it.
  const hold = useCallback((el: HTMLParagraphElement | null) => el?.focus({ preventScroll: true }), []);

  const stab = () => {
    setHurt(true);
    hush(300, 0.12, 0.5);
    ping(96, 0.08, 1.4, "triangle");
    find("fang");
    if (!calm()) bleed(blood.current!);
    later(4600, () => {
      opened.current = false;
      setOpen(false);
      pen.current?.act(null);
    });
    later(6200, () => {
      setHurt(false);
      setPage(null);
      setText("");
      blood.current?.getContext("2d")?.clearRect(0, 0, 9999, 9999);
    });
  };

  /** Writes it in for you, if you'd rather point. */
  const say = (what: string) => {
    if (hurt) return;
    stop();
    setSink(false);
    setPage(null);
    setText("");
    [...what].forEach((_, i) =>
      later(120 + i * 62, () => {
        setText(what.slice(0, i + 1));
        hush(3600, 0.02, 0.05);
      }),
    );
    later(420 + what.length * 62, () => send(what));
  };

  const magic = (s: (typeof SPELLS)[number]) => {
    // The ink goes gold first. Then it goes.
    later(260, () => setSpell(s.id));
    later(1050, () => {
      find("spell");
      setDone((d) => (d.includes(s.id) ? d : [...d, s.id]));
      if (s.id === "aparecium") find("aparecium");
      if (s.id === "leviosa") find("leviosa");
      if (!calm()) halt.current = cast(s.id, sheet.current!, sheet.current!.parentElement!, blood.current!, leaf.current!);
      else if (s.id === "lumos") nox(false);
      if (s.id !== "leviosa" && s.id !== "aparecium" && s.id !== "lumos") later(60, () => setSink(true));
    });
    const wait = calm() ? 1600 : 1050 + s.takes;
    if (s.id === "lumos") later(wait - 1400, () => setSink(true));
    if (s.id === "aparecium") later(1900, () => setSink(true));
    later(wait, () => {
      setSpell(null);
      setSink(false);
      reply(s.says);
    });
  };

  /** One that isn't on the list. He knows more than he's written down, too. */
  const charm = (q: Charm, said: string) => {
    later(260, () => setSpell(q.id));
    later(800, () => {
      find(q.write ? "spell" : "secret");
      if (q.write) setDone((d) => (d.includes(q.id) ? d : [...d, q.id]));
      if (q.act && !calm()) halt.current = cast(q.id, sheet.current!, sheet.current!.parentElement!, blood.current!, leaf.current!);
      hush(1900, 0.05, 0.2);
    });
    const wait = 800 + (calm() ? 900 : q.takes);
    if (q.gone) later(calm() ? 1200 : 860, () => setSink(true));
    else later(wait, () => setSink(true));
    later(wait + (q.gone ? 0 : 2300), () => {
      setSpell(null);
      setSink(false);
      reply(typeof q.says === "string" ? q.says : q.says(said.match(q.test)?.[1] ?? ""));
    });
  };

  const reply = (answer: string) => {
    setPage({ who: "tom", text: answer, at: Date.now() });
    find("diary");
    for (let i = 0; i < answer.length; i += 3) later(takes(answer.slice(0, i)), () => hush(3800, 0.012, 0.05));
    const read = takes(answer) + 3800;
    later(read, () => setSink(true));
    later(read + 2700, () => {
      setSink(false);
      setPage(null);
      if (document.activeElement === document.body || document.activeElement?.classList.contains("is-hand")) requestAnimationFrame(() => field.current?.focus({ preventScroll: true }));
    });
  };

  const send = (said: string) => {
    if (!said.trim()) return;
    stop();
    setPage({ who: "you", text: said, at: Date.now() });
    setText("");
    const known = SPELLS.find((c) => c.test.test(said));
    if (known) return magic(known);
    const other = CHARMS.find((q) => q.test.test(said));
    if (other) return charm(other, said);
    if (STAB.test(said)) return later(500, stab);
    // If it's really him, or says it is.
    const me = /(?:i am|i['’]?m|name(?:['’]?s| is)) dhruv/i.test(said);
    const author = !me && AUTHOR.test(said);
    if (author) find("author");
    const hit = me ? [0, "No, I’m Dhruv Sharma. …Oh. It’s you. You’re supposed to be working on the button."] : author ? [0, ABOUT[asked.current++ % ABOUT.length]] : ANSWERS.find(([r]) => r.test(said));
    const name = said.match(/(?:my name(?:['’]?s| is)|i am|i['’]?m)\s+([\p{L}]+)/iu)?.[1] ?? "you";
    const answer = (String(hit?.[1] ?? "") || OTHERWISE[turn.current++ % OTHERWISE.length]).replace("NAME", name[0].toUpperCase() + name.slice(1));
    // It sits there for a second. Then the page drinks it.
    later(650, () => setSink(true));
    later(3300, () => setPage(null));
    later(3700, () => {
      setSink(false);
      reply(answer);
    });
    if (/\bnox\b/i.test(said)) later(900, () => nox(true));
  };

  const leaf = useCanvas((c, w, h) => paintPage(c, w, h, false));
  const inside = useCanvas((c, w, h) => paintPage(c, w, h, true));
  const quill = useCanvas((c, w, h) => {
    paintQuill(c, w, h);
    pen.current?.fresh();
  });
  // Said again every time, or the quill goes on talking to a page that's been turned.
  const drew = useRef({ on: () => {}, off: () => {} });
  const paper = useRef<ReturnType<typeof scrawl> | null>(null);
  drew.current = {
    on: () => {
      if (hurt) return;
      stop();
      setSink(false);
      setPage(null);
      setText("");
      setDrawn(true);
    },
    off: () =>
      later(1300, () => {
        const [ink, round] = [paper.current!.ink(), paper.current!.shut()];
        const says = DRAWN[ink < 12 ? "dot" : ink > 1500 ? "lots" : round ? "round" : "some"];
        find("diary");
        paper.current!.drink(() => {
          setDrawn(false);
          reply(says[turn.current++ % says.length]);
        });
      }),
  };
  useEffect(() => {
    const el = plume.current!;
    paper.current = scrawl(draw.current!, [...draw.current!.parentElement!.querySelectorAll<HTMLElement>(".is-corner")]);
    let wet = false;
    const q = feather({
      el,
      art: quill.current!,
      grip: grip.current!,
      open: () => opened.current,
      nib: (x, y) => {
        if (!opened.current) return;
        const b = el.getBoundingClientRect();
        const on = paper.current!.to(b.left + b.width / 2 + x, b.top + 300 + y);
        if (on && !wet) drew.current.on();
        wet ||= on;
      },
      over: (x, y) => {
        const b = el.getBoundingClientRect();
        return opened.current && paper.current!.over(b.left + b.width / 2 + x, b.top + 300 + y);
      },
      lift: () => {
        paper.current!.lift();
        if (wet) drew.current.off();
        wet = false;
      },
    });
    pen.current = q;
    const toss = () => q.toss();
    grip.current!.addEventListener("quill:toss", toss);
    const el2 = grip.current!;
    return () => {
      el2.removeEventListener("quill:toss", toss);
      q.stop();
      pen.current = null;
    };
  }, []);
  useEffect(() => {
    if (spell === "leviosa") {
      const id = window.setTimeout(() => pen.current?.act("leviosa"), 900);
      return () => window.clearTimeout(id);
    }
    if (spell === "accio") pen.current?.act("accio");
  }, [spell]);
  const ribbon = useCanvas(paintRibbon);
  const list = (
    <ul>
      {LISTED.map((s) => (
        <li key={s.id} data-done={done.includes(s.id) || undefined}>
          <button type="button" tabIndex={open ? 0 : -1} onClick={() => say(s.write)}>
            <svg viewBox="0 0 14 12" aria-hidden>
              <path pathLength={1} d="M1.5 6.4 C3 7.4 4 9 4.8 10.6 C6.4 6.6 9 3.2 13 1" />
            </svg>
            <b>{s.write}</b>
            <i>{s.note}</i>
          </button>
        </li>
      ))}
    </ul>
  );
  const seen = done.includes("aparecium");

  return (
    <div className="eve-diary" data-open={open || undefined} data-hurt={hurt || undefined} data-drawn={drawn || undefined} data-spell={spell ?? undefined}>
      <img src={table} alt="" className="is-desk" draggable={false} decoding="async" />
      <canvas ref={quill} aria-hidden className="is-quill" />
      <div className="is-book">
        <i aria-hidden className="is-shade" />
        <i aria-hidden className="is-back" />
        <canvas ref={ribbon} aria-hidden className="is-ribbon" />
        <i aria-hidden className="is-edge" />
        <i aria-hidden className="is-side" />
        <div className="is-block">
          <canvas ref={leaf} aria-hidden />
          <div className="is-page" inert={!open} onClick={() => field.current?.focus({ preventScroll: true })}>
            {page ? (
              <p
                key={page.at}
                ref={hold}
                tabIndex={-1}
                role={page.who === "tom" ? "status" : undefined}
                className={cn("is-hand", page.who === "tom" && "is-tom")}
                onKeyDown={(e) => {
                  if (e.key === "Escape") return flip(false);
                  if (e.key.length > 1 || e.ctrlKey || e.metaKey || e.altKey) return;
                  // Talking over him is allowed. He can't talk over you, though.
                  e.preventDefault();
                  if (page.who === "tom" && !hurt) write(e.key.trim());
                }}
              >
                <span className="sr-only">{page.text}</span>
                {page.who === "tom" ? (
                  <Ink text={page.text} sink={sink} />
                ) : (
                  <span aria-hidden data-sink={sink || undefined}>
                    {[...page.text].map((ch, i) => (
                      <span key={i} className="is-dry" style={{ "--n": i, "--j": `${(hash(i, 8) - 0.5) * 9}px`, "--r": `${(hash(i, 5) - 0.5) * 90}deg` } as React.CSSProperties}>
                        {ch}
                      </span>
                    ))}
                  </span>
                )}
              </p>
            ) : (
              <textarea
                ref={field}
                className="is-hand"
                aria-label="Write in the diary"
                placeholder={drawn ? "" : "write something…"}
                maxLength={90}
                spellCheck={false}
                value={text}
                onChange={(e) => {
                  const v = e.target.value.replace(/\n/g, "");
                  setText(v);
                  stop();
                  setSink(false);
                  later(2100, () => send(v));
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") return flip(false);
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  send(text);
                }}
              />
            )}
          </div>
          <canvas ref={draw} aria-hidden className="is-scrawl" />
          {corners}
          <canvas ref={wet} aria-hidden className="is-wet" />
          <canvas ref={blood} aria-hidden className="is-blood" />
          <button type="button" className="is-shut" tabIndex={open ? 0 : -1} aria-label="Close the diary" onClick={() => flip(false)}>
            shut it
          </button>
        </div>
        <div className="is-cover">
          <button type="button" className="is-out" aria-label="Open the diary" tabIndex={open ? -1 : 0} onClick={() => flip(true)}>
            {/* Black calf, a gilt border, and a brass snake round a keyhole. Modelled and lit, like the ornaments. Nobody's got the key. */}
            <img src={cover} alt="" draggable={false} decoding="async" />
          </button>
          <div className="is-in" inert={!open}>
            <canvas ref={inside} aria-hidden />
            {corners}
            <div className="is-owner">
              <span>This is the diary of</span>
              <b>Dhruv Sharma</b>
              <svg viewBox="0 0 190 12" aria-hidden>
                <path d="M4 7 C50 1 110 2 184 4 C150 5 128 7 112 10" />
              </svg>
            </div>
            <div className="is-spells">
              <p>Spells that work in here. Write one opposite.</p>
              {list}
              <p className="is-more">Others work too. Or ask who made me.</p>
              <p className="is-unseen" data-seen={seen || undefined}>
                {seen ? <Ink text="Well read. Now go and find the mirror. — D.S." from={300} /> : "aparecium"}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="is-pen">
        <canvas ref={plume} aria-hidden />
        <button ref={grip} type="button" aria-label="Pick up the quill" />
      </div>
      <canvas ref={sheet} aria-hidden className="is-sheet" />
      <div className="is-below" inert={!open}>
        <p>Spells that work in here:</p>
        {list}
        <p className="is-more">Others work too. Or ask who made me.</p>
      </div>
    </div>
  );
}

/** Fifty years in a drawer. Darker towards the edges, damp once, and the last one's writing nearly showing through. */
function paintPage(c: CanvasRenderingContext2D, w: number, h: number, left: boolean) {
  const el = c.canvas;
  const k = 2;
  const px = c.createImageData(el.width, el.height);
  for (let y = 0; y < el.height; y++)
    for (let x = 0; x < el.width; x++) {
      const [u, v] = [left ? w - x / k : x / k, y / k];
      const out = Math.min(w - u, v, h - v);
      const fibre = fbm(u / 1.6, v / 5) * 0.05 + (hash(x, y) - 0.5) * 0.035;
      const age = sat(1 - (out + fbm(u / 17 + (left ? 30 : 0), v / 17) * 26 - 8) / 30);
      const blot = sat((fbm(u / 58 + (left ? 12 : 2), v / 58) - 0.5) * 2.6) * 0.075;
      const tide = Math.exp(-(((Math.hypot(u - w * 0.92, v - h * 0.94) + fbm(u / 15, v / 15) * 20 - 84) / 2.4) ** 2)) * (left ? 0 : 0.12);
      const gutter = Math.exp(-u / 9) * 0.52 + Math.exp(-u / 42) * 0.17;
      const swell = Math.exp(-(((u - 58) / 44) ** 2)) * 0.035;
      const l = 0.965 - age * 0.3 - blot - tide - gutter + swell + fibre - 0.02;
      const i = (y * el.width + x) * 4;
      px.data[i] = 243 * sat(l);
      px.data[i + 1] = 226 * sat(l - age * 0.055 - tide * 0.4 - gutter * 0.03 - blot * 0.35);
      px.data[i + 2] = 189 * sat(l - age * 0.19 - tide - gutter * 0.1 - blot * 1.1);
      px.data[i + 3] = 255;
    }
  c.putImageData(px, 0, 0);
  if (left) return;
  c.fillStyle = "rgb(70 52 40 / 0.6)";
  c.font = 'italic 14px "Fell"';
  c.textAlign = "right";
  c.fillText("23 December", w - 26, 33);
  c.strokeStyle = "rgb(84 72 104 / 0.17)";
  c.lineWidth = 0.7;
  for (let y = 68; y < h - 24; y += 34) {
    c.beginPath();
    c.moveTo(24, y + 0.5);
    c.lineTo(w - 22, y + 0.5);
    c.stroke();
  }
}

/** It isn't blood. It's rather a lot of ink. */
function bleed(el: HTMLCanvasElement) {
  const k = 1.5;
  const [w, h] = [Math.round(el.offsetWidth * k), Math.round(el.offsetHeight * k)];
  el.width = w;
  el.height = h;
  const c = el.getContext("2d")!;
  const px = c.createImageData(w, h);
  const r = rnd(Math.floor(performance.now()) % 9999);
  const [cx, cy, seed] = [el.offsetWidth * 0.5, 138, r() * 90];
  const runs = Array.from({ length: 9 }, (_, i) => ({ x: cx + (i - 4) * 23 + (r() - 0.5) * 16, wide: 0.9 + r() ** 2 * 2.3, v: 34 + r() * 62, wait: 1 + Math.abs(i - 4) * 0.16 + r() * 0.8, lean: r() * 9 }));
  // How far the ink has to have got before it reaches each bit of paper. It goes quicker along the fibres.
  const far = new Float32Array(w * h);
  const side = new Float32Array(w * h);
  const which = new Uint8Array(w * h);
  for (let y = 0, i = 0; y < h; y++)
    for (let x = 0; x < w; x++, i++) {
      const [u, v] = [x / k, y / k];
      const d = Math.hypot(u - cx, (v - cy) * 1.12);
      far[i] = d * (0.62 + fbm(u / 46 + seed, v / 46) * 0.76) + (fbm(u / 9, v / 9 + seed) - 0.5) * 17 + (hash(x, y) - 0.5) * 1.6;
      side[i] = 99;
      runs.forEach((q, n) => {
        const off = Math.abs(u - q.x - Math.sin(v / 31 + q.lean) * 2.2 - Math.sin(v / 9 + q.lean * 3) * 0.6) - q.wide * (0.8 + 0.35 * Math.sin(v / 17 + q.lean));
        if (off < side[i]) [side[i], which[i]] = [off, n];
      });
    }
  const start = performance.now();
  const step = (now: number) => {
    const t = (now - start) / 1000;
    // Three goes, like a heart.
    const R = 46 * sat(t / 0.3) ** 0.5 + 34 * sat((t - 0.8) / 0.45) ** 0.5 + 40 * sat((t - 1.7) / 0.8) ** 0.5 + t * 6;
    const heads = runs.map((q) => (t < q.wait ? -99 : cy + 20 + (t - q.wait) * q.v));
    for (let i = 0, o = 0; i < far.length; i++, o += 4) {
      const v = i / w / k;
      const past = v - heads[which[i]];
      const run = v < cy ? -9 : -(past > 0 ? Math.hypot(Math.max(0, side[i] + 2), past) - 2 : side[i]);
      const deep = Math.max(R - far[i], run * 1.6);
      if (deep < -13) {
        px.data[o + 3] = 0;
        continue;
      }
      const core = sat(deep / 3.4 + 0.4);
      const damp = sat((deep + 13) / 13) ** 2 * 0.42;
      // It stands up a little at the edge while it's wet, and catches the light on that side only.
      let shine = 0;
      if (deep > 0.5 && deep < 9 && i > w) {
        const [nx, ny] = [far[i] - far[i - 1], far[i] - far[i - w]];
        shine = sat((-nx - ny * 1.3) / (Math.hypot(nx, ny) + 0.3) - 0.5) * (1 - Math.abs(deep - 3.6) / 5.4) * 88;
      }
      px.data[o] = 74 - core * 62 + Math.max(0, shine);
      px.data[o + 1] = 58 - core * 49 + Math.max(0, shine);
      px.data[o + 2] = 118 - core * 97 + Math.max(0, shine * 1.2);
      px.data[o + 3] = 255 * Math.max(damp, core * 0.975);
    }
    c.putImageData(px, 0, 0);
    if (t < 6 && el.isConnected) requestAnimationFrame(step);
    else c.clearRect(0, 0, w, h);
  };
  requestAnimationFrame(step);
}
