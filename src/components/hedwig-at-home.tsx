"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import "@fontsource/pinyon-script/400.css";
import "@fontsource/libre-caslon-text/400.css";
import "@fontsource/libre-caslon-text/700.css";
import { drawBird, drawFluff, PLUMAGE, type Foot, type Plumage } from "./hedwig-at-home-bird";
import { Departure, LEFT, Pigeon, RIGHT, Spring, TEMPER } from "./hedwig-at-home-life";
import { bend, drawLetter, FLAT, flapDepth, flapTip, prepareLetter, resetType, STATIONERY, type LetterPose, type Words } from "./hedwig-at-home-letter";
import { sfx, sounds } from "./hedwig-at-home-sound";
import "./hedwig-at-home-bench";

/** Where the invite is. This is what you set; the pigeon catches up in its own time. */
export type HedwigAtHomeStatus = "idle" | "sent" | "accepted" | "returned";
/** What the button is doing about it. */
type Phase = "ready" | "sending" | "away" | "returning" | "accepted" | "returned" | "turning";
export type HedwigAtHomePaper = keyof typeof STATIONERY;
export type HedwigAtHomeBird = keyof typeof PLUMAGE;

/** The bird that suits each paper. */
const SUITS: Record<HedwigAtHomePaper, HedwigAtHomeBird> = { ivory: "blue", parchment: "red", bluebell: "white", umber: "brown", midnight: "green", school: "snowy" };

export interface HedwigAtHomeProps extends Omit<React.ComponentProps<"button">, "children"> {
  /** Written on the envelope, by hand. Its text is what's used, and it names the button. */
  children?: React.ReactNode;
  /**
   * Sends the invite. Called once per press, as the envelope starts to turn. Return a promise and the
   * pigeon waits on it: it comes back when the promise resolves, and returns to sender if it rejects.
   */
  onSend?: () => void | Promise<unknown>;
  /** Take control of where the invite is, for when the answer arrives later (a webhook, a poll, a reload). */
  status?: HedwigAtHomeStatus;
  /** Written on the slip that's left behind while the pigeon's away. */
  sentLabel?: React.ReactNode;
  /** Written on the card inside, when it's accepted. */
  acceptedLabel?: React.ReactNode;
  /** Stamped across the envelope when it comes back unopened. */
  returnedLabel?: React.ReactNode;
  /** The small line under each: on the envelope, on the slip, on the reply. An empty string leaves it off. */
  smallPrint?: { invite?: string; sent?: string; accepted?: string };
  /** Milliseconds the reply stays before a fresh letter is turned over. 0 keeps it. Ignored while `status` is set. */
  resetAfter?: number;
  /** The stationery: its paper, ornament, ink, wax, the painting that lines it, and the bird that goes with it. */
  paper?: HedwigAtHomePaper;
  /** Send a different pigeon. */
  bird?: HedwigAtHomeBird;
  /** Play the paper, the wings and the coo. */
  sound?: boolean;
  /** A picture of it to be going on with, until it's been made. 60px wider each side than the button, 130 above it and 40 below. */
  poster?: string;
  /** The pigeon has left with the letter. */
  onDepart?: () => void;
  /** The pigeon is back, and the reply is open. */
  onArrive?: (status: "accepted" | "returned") => void;
}

/* ------------------------------------------------------------------------------------ */
/* Easing and small maths                                                               */
/* ------------------------------------------------------------------------------------ */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** How far through a stretch of time we are, 0 to 1. */
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const smooth = (t: number) => t * t * (3 - 2 * t);
const outCubic = (t: number) => 1 - (1 - t) ** 3;
const outBack = (t: number, s = 1.5) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;
/** Gets going gently, goes a little too far, and settles. For things with some weight and some spring. */
const settle = (t: number, s = 0.7) => lerp(smooth(t), outBack(t, s), smooth(t));
/** Up and back down again. */
const hump = (t: number) => Math.sin(Math.PI * clamp(t));
/** The same, but it leaves and arrives gently. */
const bump = (t: number) => hump(t) ** 2;
/** Comes on, stays, and goes off. */
const hold = (t: number, a: number, b: number, c: number, d: number) => smooth(seg(t, a, b)) * (1 - smooth(seg(t, c, d)));
const bezier = (a: number, b: number, c: number, d: number, t: number) =>
  (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
/** Closes a share of the gap each frame, the same at any frame rate. */
const ease = (from: number, to: number, tau: number, dt: number) => lerp(from, to, 1 - Math.exp(-dt / tau));

/* ------------------------------------------------------------------------------------ */
/* The timetable, in milliseconds                                                       */
/* ------------------------------------------------------------------------------------ */

// Sending. Each of these is something the pigeon does. Between them, it has time to land.
const KICK = 300; // it goes down, and pushes off
const FLIP = [KICK, 1200] as const; // the envelope turns over under it
const FLING = [600, 1400] as const; // the turn flings the flap open
const TUCK = [1190, 1330, 1450, 1760] as const; // it settles on the card, and treads it in: once, and once more
const CLIMB = [1900, 2400] as const; // up onto the tip of the flap
const RIDE = [2480, 3180] as const; // it takes the tip over with it, and the rest of the flap follows
const HOP = [3270, 3560] as const; // a little hop, to come down harder
const SEAL = HOP[1]; // onto the wax
const LEAN = 330; // and it leans on that
const BACK = [3960, 4440] as const;
const HOLD = [4500, 4680, 4730, 4920] as const; // one foot over the edge, and then the other
const LIFT = 5220;
const HEAVE = 860; // two of them, before it's off the ground
const OFF = 260; // and how far into those the flight itself begins. It's a slow start
const AWAY_MIN = 650;
/** How far the card's sticking out before it's stood on. */
const PEEK = 0.2;
/** And how far it comes up after the flap, when that's peeled back: far enough to see there's a card in there, with something written on it. */
const STIR = 0.24;
/** The card going in, for how long it's been stood on. Paper doesn't slide on paper until you mean it. */
const treading = (t: number) => PEEK * (1 - 0.45 * smooth(seg(t, TUCK[0], TUCK[1])) - 0.55 * smooth(seg(t, TUCK[2], TUCK[3])));
/** And coming out. It gives a little, slips back, gives again, and then it's free. */
const tugging = (u: number) => 0.1 * smooth(seg(u, 0, 0.15)) - 0.035 * smooth(seg(u, 0.16, 0.25)) + 0.145 * smooth(seg(u, 0.27, 0.42)) - 0.03 * smooth(seg(u, 0.43, 0.5)) + 0.82 * smooth(seg(u, 0.5, 1));

const HOME = 2700; // how long the flight home takes, to touchdown. The rest are counted from there.
const DIVE = [780, 1240] as const; // down beside the wax
const TAP = 1470;
const SNAP = 1930;
const PRISE = [2220, 3060] as const; // it peels the flap up by the tip, and over
const DROP = 3420;
const RISE = [3880, 4780] as const; // and the card out: a tug, another, and it comes
const LAY = [4820, 5480] as const;
// Or, if it was turned down:
const OVER = [1100, 2000] as const;
const DOWN = [2240, 2820] as const;
const UP = [3220, 3860] as const;

const AGAIN = [720, 1600] as const; // a fresh one turned over

/** How tall the pigeon stands, in pixels. */
const TALL = 60;
/** How much smaller the letter gets as it's carried off, beside the pigeon. The rest is distance. */
const CARRIED = 0.58;
/** The canvas it's drawn on, and where its feet stand on it. */
const BOX = 188;
const GROUND = 122;
/* ------------------------------------------------------------------------------------ */
/* Drawings                                                                             */
/* ------------------------------------------------------------------------------------ */

/** What the pigeon leaves behind. */
function Feather({ bird }: { bird: HedwigAtHomeBird }) {
  const k: Plumage = PLUMAGE[bird];
  const id = React.useId();
  return (
    <svg viewBox="0 0 34 12" className="h-[12px] w-[34px] overflow-visible">
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={k.under} />
          <stop offset="0.45" stopColor={k.wing} />
          <stop offset="0.78" stopColor={k.quill} />
          <stop offset="1" stopColor={k.bar} />
        </linearGradient>
      </defs>
      {/* Down at the quill end, then the vane, split in one place where the barbs have come apart. */}
      <path d="M6 7.500c-1.500-.9-1.700-2.200-.8-3M7.500 7c-1.200-1.200-1-2.600.2-3.200M6 7.900c-1.300.6-1.500 1.700-.7 2.500" fill="none" stroke={k.under} strokeWidth="0.700" strokeLinecap="round" />
      <path d="M6.500 7.700C9 3.800 14 1.200 21 .9c5-.2 9.300 1 12.300 3.100-3 3-7.300 4.900-12 5.500l-1.500-1.300.2 1.500C14.500 10.300 9.800 9.800 6.500 7.700z" fill={`url(#${id})`} />
      <path d="M9.500 5.600l2.300 1.100M12.300 3.900l2.900 2M16 2.500l3 2.600M20 1.700l3 2.700M24.300 1.500l2.500 2.500M12 9.300l3.200-2.800M16.300 9.500l3-3.300M23.500 8.700l2.400-3.500" stroke="rgb(20 28 46 / 0.17)" strokeWidth="0.450" />
      <path d="M1 9.400C8 7.900 19 6.200 32.500 4" fill="none" stroke={k.cere} strokeWidth="0.800" strokeLinecap="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------------------------ */
/* The button                                                                           */
/* ------------------------------------------------------------------------------------ */

/** The canvas the letter's drawn on is larger than the letter: room for the flap, the card, and its shadow. */
const ROOM = { x: 58, top: 122, bottom: 72 };
/** The writing, and the type for the small print. Both can be swapped for your own with a CSS variable. */
const HAND = 'var(--hedwig-at-home-hand, "Pinyon Script", "Snell Roundhand", cursive)';
const PRINT = 'var(--hedwig-at-home-print, "Libre Caslon Text", Georgia, serif)';
const SMALL = { invite: "There’s room on the perch", sent: "Certificate of posting", accepted: "Accepts with pleasure" };

export function HedwigAtHome({
  children = "Invite a teammate",
  onSend,
  status,
  sentLabel = "On its way",
  acceptedLabel = "They’re in",
  returnedLabel = "Return to sender",
  smallPrint,
  resetAfter = 4200,
  paper = "ivory",
  bird,
  sound = false,
  poster,
  onDepart,
  onArrive,
  onClick,
  onPointerDown,
  disabled,
  className,
  type = "button",
  ref,
  ...props
}: HedwigAtHomeProps) {
  const reduce = useReducedMotion() ?? false;
  const plumage = bird ?? SUITS[paper];

  const [phase, setPhaseState] = React.useState<Phase>(() => (status === "sent" ? "away" : status === "accepted" || status === "returned" ? status : "ready"));
  const [size, setSize] = React.useState({ width: 252, height: 100 });
  /** No WebGL here, so it has to be a plainer button. */
  const [plain, setPlain] = React.useState(false);
  /** The real one's there, so the picture of it can go. */
  const [shown, setShown] = React.useState(false);

  const buttonRef = React.useRef<HTMLButtonElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const letterRef = React.useRef<HTMLCanvasElement | null>(null);
  const slipRef = React.useRef<HTMLCanvasElement | null>(null);
  const handRef = React.useRef<HTMLSpanElement | null>(null);
  const printRef = React.useRef<HTMLSpanElement | null>(null);
  const stage = React.useRef<HTMLSpanElement | null>(null);
  const wordsRef = React.useRef<Words | null>(null);
  const featherRef = React.useRef<HTMLSpanElement | null>(null);
  // The engine reads the latest of everything through here, and never restarts because a prop changed.
  const live = React.useRef({ phase, status, sound, resetAfter, onDepart, onArrive, plumage, paper, size, disabled: !!disabled });
  Object.assign(live.current, { status, sound, resetAfter, onDepart, onArrive, plumage, paper, size, disabled: !!disabled });
  /** Where the invite should be. The clock below works toward it. */
  const want = React.useRef<HedwigAtHomeStatus>(status ?? "idle");
  const wake = React.useRef<() => void>(() => {});
  const press = React.useRef({ down: false, over: false, bird: false });
  const touchRef = React.useRef<HTMLSpanElement | null>(null);
  /** What your hands can do to the pigeon. */
  const hands = React.useRef({ poke: () => {}, hold: (_x: number, _y: number) => {}, drop: () => {} });

  React.useEffect(() => {
    if (status === undefined) return;
    want.current = status;
    wake.current();
  }, [status]);
  React.useEffect(() => wake.current(), [plumage, paper, size, reduce]);

  React.useLayoutEffect(() => {
    const el = buttonRef.current;
    if (!el) return;
    const measure = () => setSize({ width: el.offsetWidth, height: el.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Everything written on it is set on canvas, so it's read back from the page: the words, and the faces they're in.
  const small = { ...SMALL, ...smallPrint };
  React.useEffect(() => {
    const hand = handRef.current;
    const print = printRef.current;
    if (!hand || !print) return;
    const [address, sent, reply, refused] = [...hand.children].map((el) => el.textContent?.trim() ?? "");
    const style = getComputedStyle(hand);
    const next: Words = { address, sent, reply, refused, note: small.invite, posted: small.sent, pleasure: small.accepted, font: style.fontFamily, size: parseFloat(style.fontSize), print: getComputedStyle(print).fontFamily };
    if (JSON.stringify(next) === JSON.stringify(wordsRef.current)) return;
    let gone = false;
    // Wait for the hand it's written in, but not for ever.
    const fonts = Promise.all([document.fonts.load(`29px ${next.font}`, address), document.fonts.load(`8px ${next.print}`), document.fonts.load(`700 8px ${next.print}`)]).then(
      () => true,
      () => false,
    );
    const write = () => {
      if (gone) return;
      wordsRef.current = next;
      wake.current();
    };
    let late = false;
    const timer = setTimeout(() => {
      late = true;
      write();
    }, 1500);
    fonts.then((came) => {
      clearTimeout(timer);
      if (late && came) resetType();
      write();
    });
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  });

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const button = buttonRef.current;
    if (!canvas || !ctx || !button) return;

    let raf = 0;
    let last = 0;
    let seen = true;
    let gone = false;
    let phase: Phase = live.current.phase;
    /** Milliseconds into this phase. */
    let t = phase === "ready" ? 0 : 1e6;
    /** Things that happen once, at a moment in a phase. */
    let done = new Set<string>();
    const say = (play: () => void) => live.current.sound && play();
    const buzz = (ms: number) => {
      try {
        navigator.vibrate?.(ms);
      } catch {
        // vibration is a nicety
      }
    };
    const at = (key: string, ms: number, run: () => void) => {
      if (t < ms || done.has(key)) return;
      done.add(key);
      run();
    };
    const go = (next: Phase) => {
      phase = next;
      live.current.phase = next;
      t = 0;
      done = new Set();
      setPhaseState(next);
    };

    const pigeon = new Pigeon(TALL, (cue, much = 1) => {
      if (cue === "step") kick(5);
      if (cue === "peck") kick(34);
      if (cue === "land") kick(95);
      say(() => {
        if (cue === "flap") sounds.flap(Math.min(1, much), Math.min(1, much), clamp((body.x / live.current.size.width) * 2 - 1, -1, 1));
        else if (cue === "land") sounds.drop();
        else sounds[cue](pigeon.temper.voice);
      });
    });
    const { pose, body } = pigeon;
    body.alpha = phase === "away" ? 0 : 1;
    const letter: LetterPose = { ...FLAT };
    /** What the letter looked like when it was last drawn. */
    let pressed = "";
    let slipped = "";
    let made = "";
    /** The last one that was made all the way through, and whether this one still has to be. */
    let whole = "";
    let waiting = true;
    let ahead = 0;
    /** Makes the rest of the letter while nothing else is happening. */
    const prepare = (more: () => boolean) => {
      const idly = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 60));
      ahead = idly(() => {
        ahead = 0;
        if (gone || !more()) return;
        // Somebody else is making it, most likely. No need to keep asking.
        ahead = window.setTimeout(() => prepare(more), 40);
      });
    };
    let turnedFrom: Phase = "accepted";
    const tilt = { x: 0, y: 0, lx: 0, ly: 0 };
    let clock = 0;
    let drawn = 0;
    /** How long frames are taking, lately. */
    let pace = 16;
    let hover = 0;
    let down = 0;
    // The letter isn't nailed down. What lands on it knocks it, and it springs back.
    const seat = new Spring();
    const rock = new Spring();
    const dip = new Spring();
    const kick = (hard: number) => {
      seat.v += hard * 0.42;
      dip.v -= hard * 0.0032;
      rock.v += (hard * clamp((body.x - live.current.size.width / 2) / live.current.size.width, -0.5, 0.5)) / 520;
    };
    // And once it's off the ground, it swings from the pigeon's feet.
    const swing = { a: 0, v: 0, x: 0, vx: 0 };
    // On the way out it hangs in every direction: across, toward you, and twisting to follow the bird round.
    const hang = { across: new Spring(), near: new Spring(), twist: new Spring(), sag: new Spring() };
    /** How far the last wingbeats have thrown it up, and how fast. */
    const buoy = { y: 0, v: 0 };
    let way: Departure | null = null;
    // The slip under it, dragged up a little as the letter comes away.
    const flop = new Spring();
    // Paper bends before it moves. How bent the flap is, and how far the card's ends are hanging.
    const curl = new Spring();
    const droop = new Spring();
    const sway = new Spring();
    let lay = 0;
    let envelope = 1; // its scale as it's carried
    /** Where it was standing when it set off. */
    const start = { x: 0, y: 0 };
    /** How far down the letter the paper under its feet is. */
    let floor = 0;
    // The feather, once it's been dropped.
    const plume = { on: phase === "away", t: phase === "away" ? 1e6 : 0, x: 0, y: 0, blow: 0 };
    const pointer = { x: 1e6, y: 1e6, fast: 0, at: 0 };

    const perch = () => Math.min(50, live.current.size.width * 0.2);
    const middle = () => live.current.size.width / 2 - 2;
    const room = () => [24, live.current.size.width - 28] as const;
    pigeon.post = perch();

    /** How far down the letter the tip of the flap is, however it's lying and however it's bent. It comes toward you on the way. */
    const tip = () => {
      const { height } = live.current.size;
      const [down, out] = flapTip(height, letter.flap, bend(letter.flap, letter.curl));
      const near = 760 / (760 - out);
      return { y: height / 2 + (down - height / 2) * near, near };
    };
    /** And the top edge of the card, for how far out it is. */
    const cardTop = (c: number) => 6.5 - (c < 1 ? c : 2 - c) * (live.current.size.height - 2);
    /** Kicked over: it goes a hair too far before it lies down. */
    const tumble = (u: number) => settle(u, 0.6);

    /* ---- the letter ---- */

    const paint = () => {
      const { width, height } = live.current.size;
      const el = letterRef.current;
      const slip = slipRef.current;
      const words = wordsRef.current;
      if (!el || !slip) return;
      const carried = (phase === "sending" && t > LIFT) || (phase === "returning" && t < HOME);
      el.style.opacity = phase === "away" ? "0" : carried ? String(body.alpha) : "1";
      // Tipped back, or further off, its top edge would drop away from the feet that are holding it.
      const slack = (height / 2) * (1 - (Math.cos(letter.tiltX) * 760) / (760 - letter.lift - (height / 2) * Math.sin(letter.tiltX)));
      el.style.transform = carried
        ? // Hung from the pigeon's feet by the middle of its top edge.
          `translate(${(body.x - width / 2).toFixed(2)}px, ${(body.y + seat.x + (1.2 - slack * envelope) * body.scale).toFixed(2)}px) rotate(${swing.a.toFixed(4)}rad) scale(${(envelope * body.scale).toFixed(4)})`
        : Math.abs(seat.x) > 0.01 || Math.abs(rock.x) > 1e-4
          ? `translateY(${seat.x.toFixed(2)}px) rotate(${rock.x.toFixed(5)}rad)`
          : "none";
      const under = (phase === "sending" && t > SEAL) || phase === "away" || (phase === "returning" && t < HOME + 160);
      slip.style.opacity = under ? "1" : "0";
      slip.style.transform = Math.abs(flop.x) > 0.02 ? `translateY(${(-flop.x).toFixed(2)}px) rotate(${(flop.x * 0.0016).toFixed(5)}rad)` : "none";

      if (words) {
        const dpr = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1));
        const view = { width: width + ROOM.x * 2, height: height + ROOM.top + ROOM.bottom, dpr, x: ROOM.x + width / 2, y: ROOM.top + height / 2 };
        const kit = STATIONERY[live.current.paper];
        const fit = (c: HTMLCanvasElement) => {
          const w = Math.round(view.width * dpr);
          const h = Math.round(view.height * dpr);
          if (c.width !== w || c.height !== h) {
            c.width = w;
            c.height = h;
          }
          return c.getContext("2d")!;
        };
        const what = [live.current.paper, live.current.plumage, width, height, dpr, JSON.stringify(words)].join();
        // It's only drawn when something about it has changed.
        const now = `${what}|${Object.values(letter).map((v: number) => v.toFixed(3)).join()}`;
        const { plumage } = live.current;
        if (now !== pressed && phase !== "away") {
          const drew = drawLetter(fit(el), kit, plumage, width, height, words, letter, view);
          if (drew !== null) pressed = now;
          if (drew === false) {
            setPlain(true);
            whole = what;
          }
          if (drew !== null && stage.current && stage.current.style.opacity !== "1") {
            stage.current.style.opacity = "1";
            // It comes in over the picture, and only then does the picture go.
            window.setTimeout(() => !gone && setShown(true), 340);
          }
        }
        if (!ahead && made !== what) {
          made = what;
          prepare(() => {
            const more = what === made && prepareLetter(kit, plumage, width, height, words, view);
            if (!more) whole = what;
            return more;
          });
        }
        waiting = whole !== what;
        if (under && slipped !== what && drawLetter(fit(slip), kit, plumage, width, height, words, FLAT, view, true) !== null) slipped = what;
      }
      if (featherRef.current) {
        const f = featherRef.current;
        if (!plume.on) f.style.opacity = "0";
        else {
          // It falls the way feathers do: side to side, tipping into each swing, slower as it settles.
          const u = clamp(plume.t / 2300);
          const swingWide = Math.cos(u * Math.PI * 4.5) * 26 * (1 - u) ** 0.8;
          const restX = width - 52;
          const x = lerp(plume.x, restX, 1 - (1 - u) ** 1.7) + swingWide;
          const y = lerp(plume.y, height * 0.73, u ** 1.25) - Math.abs(Math.sin(u * Math.PI * 4.5)) * 5 * (1 - u);
          const stir = u >= 1 ? Math.sin(clock / 900) * 1.4 : 0;
          const lean = lerp(Math.sin(u * Math.PI * 4.5) * -34, -13 + stir, u ** 3);
          const b = plume.blow;
          f.style.opacity = String(clamp(plume.t / 120) * (1 - seg(b, 0.45, 1)));
          f.style.transform = `translate(${(x - 17 + b * 70).toFixed(2)}px, ${(y - 6 - hump(b * 0.8) * 34).toFixed(2)}px) rotate(${(lean + b * 210).toFixed(2)}deg)`;
        }
      }
    };

    const calm = () => phase === "ready" || phase === "accepted" || phase === "returned";
    const draw = () => {
      // Standing still needs only every other frame.
      if (calm() && !pigeon.stirring && clock - drawn < 30 && drawn <= clock) return;
      drawn = clock;
      const dpr = Math.min(2.5, Math.max(1.5, window.devicePixelRatio || 1));
      const px = Math.round(BOX * dpr);
      if (canvas.width !== px) canvas.width = canvas.height = px;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, px, px);
      if (body.alpha <= 0.002) {
        canvas.style.visibility = "hidden";
        return;
      }
      // Standing on the letter, it goes where the letter goes.
      const ride = Math.max(letter.weight, body.y > -0.5 ? 1 : 0) * (seat.x + rock.x * (body.x - live.current.size.width / 2));
      canvas.style.visibility = "visible";
      canvas.style.opacity = body.alpha.toFixed(3);
      canvas.style.transform = `translate(${(body.x - BOX / 2).toFixed(2)}px, ${(body.y + ride - GROUND).toFixed(2)}px) scale(${body.scale.toFixed(4)})`;
      const { shown, blur } = pigeon;
      drawBird(ctx, PLUMAGE[live.current.plumage], [shown, ...blur], px, (BOX / 2) * dpr, GROUND * dpr, TALL * dpr, {
        ground: STATIONERY[live.current.paper].paper,
        drift: tilt.lx,
      });
      drawFluff(ctx, PLUMAGE[live.current.plumage], pigeon.fluff, (f) => [(f.x - body.x + BOX / 2) * dpr, (f.y - body.y + GROUND) * dpr], dpr);
      if (touchRef.current) touchRef.current.style.transform = `translate(${(body.x - 30).toFixed(1)}px, ${(body.y - 62).toFixed(1)}px)`;
    };

    /** The envelope hanging from its feet, dragged about by them. */
    const pendulum = (dt: number, x: number) => {
      const s = Math.min(dt, 34) / 1000;
      const vx = (x - swing.x) / Math.max(s, 0.001);
      const ax = clamp((vx - swing.vx) / Math.max(s, 0.001), -5200, 5200);
      swing.x = x;
      swing.vx = vx;
      swing.v += (-52 * swing.a - 5.2 * swing.v + ax * 0.0105) * s;
      swing.a = clamp(swing.a + swing.v * s, -0.5, 0.5);
    };

    /** How the letter lies when nothing's happening to it. */
    const rest = () => {
      envelope = 1;
      if (phase === "accepted") Object.assign(letter, { flip: Math.PI, flap: Math.PI, card: 2 });
      if (phase === "returned") letter.refused = 1;
    };

    /** The pigeon's side of sending it. Every single thing that happens to the letter is the pigeon's doing. */
    const send = (dt: number) => {
      const cx = middle();
      const f = flapDepth(live.current.size.height);
      const mid = f - 1; // where the wax goes
      body.face = RIGHT;
      pigeon.feel(0.06, 0, 0);
      if (t < KICK) {
        // Down on its legs. If you've been holding the button, it's there already. And it turns to face where it's going.
        if (start.x > cx + 24) body.face = LEFT;
        body.x = start.x;
        body.y = start.y;
        pigeon.crouch(1.15);
        pose.open = 0.3;
        pose.arm = pose.hand = -0.3;
        pose.flex = 1;
        pigeon.gaze(0.2, 0.3, 0, 0.3, 0.7);
      } else if (t < FLIP[1]) {
        // It kicks off so hard that the envelope goes over underneath it, and it hangs there to watch.
        at("kick", KICK, () => {
          pigeon.raise();
          kick(120);
          say(() => sounds.fold(-0.2));
        });
        pigeon.leap(seg(t, ...FLIP), [start.x, start.y], [cx, cardTop(PEEK)], 62);
        pigeon.gaze(0.15, 0.36, 0, 0.3, 0.8);
      } else if (t < CLIMB[0]) {
        // It comes down on the card, and its weight takes that in the last of the way.
        at("tuck", FLIP[1], () => {
          pigeon.jolt(0.7);
          kick(70);
          say(() => sounds.drop());
        });
        body.x = cx;
        body.y = Math.min(0, cardTop(treading(t)));
        pose.open = 0.5 * (1 - smooth(seg(t, FLIP[1], TUCK[1] + 120)));
        pose.arm = pose.hand = 0.4;
        // That's as far as it goes by itself. So it gets its weight over it, and pushes with its legs.
        const tread = hold(t, TUCK[1], TUCK[2], TUCK[2] + 60, TUCK[3]);
        pose.up += 0.045 * bump(seg(t, TUCK[1] - 20, TUCK[2] + 40));
        pose.stretch += 0.05 * bump(seg(t, TUCK[1] - 20, TUCK[2] + 40)) - 0.08 * smooth(seg(t, TUCK[2], TUCK[2] + 110)) * (1 - smooth(seg(t, TUCK[3] - 60, TUCK[3] + 120)));
        pose.wag += 0.16 * tread * Math.sin((t - TUCK[2]) / 38);
        at("tread", TUCK[2] + 40, () => {
          kick(46);
          say(() => sounds.slide(0.3, 0));
        });
        // It glances up behind it. There's still the flap.
        if (t > TUCK[3] - 70) pigeon.gaze(1.7, -0.32, 0, -0.4, -0.6);
        else {
          pigeon.gaze(0.2, 0.5, 0, 0.2, 0.8);
          pigeon.feel(lerp(0.06, 0.34, tread), -0.5 * tread, 0);
        }
        pigeon.crouch(smooth(seg(t, CLIMB[0] - 200, CLIMB[0] - 20)));
      } else if (t < CLIMB[1]) {
        at("climb", CLIMB[0], () => {
          pigeon.raise();
          kick(40);
        });
        pigeon.leap(seg(t, ...CLIMB), [cx, 0], [cx, -f], 20);
        pigeon.gaze(0.3, -0.1, 0, 0, -0.3);
      } else if (t < SEAL) {
        at("catch", CLIMB[1], () => {
          pigeon.jolt(0.35);
          kick(14);
        });
        const p = tip();
        const on = CLIMB[1] <= t && t < RIDE[1];
        body.x = cx;
        if (on || t < HOP[0]) {
          // Up on the tip of it, and over. It leans out, the tip goes with it, and it's let down slowly on its wings.
          const u = seg(t, ...RIDE);
          const lean = bump(seg(t, CLIMB[1] + 20, RIDE[0] + 150));
          const down = smooth(seg(t, RIDE[1] - 40, RIDE[1] + 120));
          body.y = p.y;
          body.scale = p.near;
          body.face = RIGHT + 0.45 * bump(u);
          const push = pigeon.flap(lerp(3, 3.7, u), lerp(0.3, 0.62, bump(u)) * (1 - down * 0.7), lerp(0.62, 0.86, smooth(u)), 0.35 * (1 - down));
          pose.open = 1 - 0.5 * down;
          // Back a little first, and then its weight goes forward and takes the paper with it.
          pose.pitch = 0.14 * lean + lerp(-0.12, 0.2, smooth(seg(u, 0.15, 0.95))) - 0.2 * bump(seg(u, 0.05, 0.6)) - 0.1 * down;
          pose.up = lerp(-0.03, 0.05, smooth(u)) + push * 0.02 - 0.06 * down;
          pose.stretch += 0.05 * bump(seg(u, 0.2, 1)) - 0.05 * down;
          pose.grip = pose.gripFar = u < 0.9 ? 1 : 0;
          pose.fan = lerp(1, 0.6, down);
          pose.drop = 0.35 * (1 - down);
          pigeon.gaze(0.3, lerp(0.25, 0.6, smooth(u)), 0, 0.2, 0.9);
          pigeon.feel(0.02, 0, 0.3);
          pigeon.crouch(smooth(seg(t, RIDE[1] + 10, HOP[0])));
          at("over", RIDE[0] + 170, () => say(() => sounds.fold(0.1)));
          at("down", RIDE[1] - 20, () => {
            kick(38);
            say(() => sounds.step());
          });
        } else {
          // It won't stay down by itself. So: up, and this time with both feet together.
          at("hop", HOP[0], () => pigeon.raise());
          const u = seg(t, ...HOP);
          // It pushes off, hangs for a moment, and drops.
          body.y = lerp(p.y, mid, smooth(u)) - 21 * (u < 0.5 ? smooth(u / 0.5) : 1 - ((u - 0.5) / 0.5) ** 2);
          pigeon.flap(4, 0.5 * (1 - u), lerp(0.5, 1.05, smooth(u)), 0.3);
          pose.up += 0.03 * (1 - u);
          pose.stretch += 0.08 * bump(u);
          pose.pitch = 0.06;
          pose.near = [0, 0.05 * bump(u), 0, -0.6 * u];
          pose.far = [0, 0.05 * bump(u), 0, -0.6 * u];
          pigeon.gaze(0.25, 0.62, 0, 0.1, 0.9);
          pigeon.feel(0.02, -0.4, 0);
        }
        floor = t < HOP[0] ? body.y : mid;
      } else if (t < BACK[0]) {
        // Both feet, right on the wax. It leans on it for a moment, to be sure.
        at("seal", SEAL, () => {
          pigeon.jolt(1.5);
          kick(190);
          say(() => sounds.seal());
          buzz(14);
        });
        const press = hold(t, SEAL, SEAL + 90, SEAL + LEAN - 60, BACK[0] - 10);
        // A little twist each way, as you do with a signet, so that it takes.
        pigeon.quick.heading = 0.17 * press * Math.sin(((t - SEAL) / LEAN) * Math.PI * 2);
        pose.wag -= 0.2 * press * Math.sin(((t - SEAL) / LEAN) * Math.PI * 2);
        body.x = cx;
        body.y = floor = mid;
        pose.open = 0.5 * (1 - smooth(seg(t, SEAL, SEAL + 280)));
        pose.arm = pose.hand = 0.2;
        pigeon.crouch(0.55 + 0.6 * press);
        pigeon.feel(lerp(0.2, 0.85, press), -0.7 * press, 0);
        pigeon.gaze(0.35, 0.3);
      } else if (t < BACK[1]) {
        at("off", BACK[0], () => {
          pigeon.raise();
          kick(50);
        });
        const u = seg(t, ...BACK);
        pigeon.leap(u, [cx, mid], [cx, 0], 26);
        pigeon.gaze(0.4, 0.5, 0, 0.1, 0.9);
        floor = u < 0.42 ? mid : 0;
      } else if (t < LIFT) {
        // It admires that, and lets you know. Then it takes hold.
        at("rim", BACK[1], () => {
          pigeon.jolt(0.6);
          kick(55);
          say(() => sounds.step());
        });
        body.x = cx;
        body.y = floor = 0;
        const c = smooth(seg(t, LIFT - 340, LIFT - 20));
        clutch(t, HOLD);
        // It has a good look at that wax first. Then it watches its own feet.
        if (t < HOLD[3] - 60) pigeon.gaze(0.34, 0.6, 0.12, 0.1, 0.9);
        else pigeon.gaze(1.02, c * 0.16, 0.2);
        pigeon.feel(0.1, 0, t > HOLD[3] - 60 ? 0.6 : 0);
        pigeon.crouch(c * 1.05 + 0.25 * bump(seg(t, HOLD[3], HOLD[3] + 220)));
        // Its wings go up and stop at the top, so the first beat's a whole one.
        if (c > 0) {
          at("wind", LIFT - 340, () => pigeon.raise());
          pigeon.flap(0.7, 0.6 * c, 0.75 * c, 0);
        }
        else pose.arm = pose.hand = -0.3;
        pose.open = c;
        swing.x = body.x;
      } else haul(dt);
    };

    /** Takes hold of an edge: each foot lifted, opened wide, set down over it, and shut. */
    const clutch = (now: number, [a, b, c, d]: readonly [number, number, number, number]) => {
      const foot = (u: number): Foot => [0.012 * bump(u), 0.075 * bump(u), 0.5 * bump(u), -1.1 * bump(clamp(u * 1.1))];
      pose.near = foot(seg(now, a, b));
      pose.far = foot(seg(now, c, d));
      pose.grip = now > lerp(a, b, 0.55) ? 1 : 0;
      pose.gripFar = now > lerp(c, d, 0.55) ? 1 : 0;
      for (const [key, ms] of [["hold", b], ["hold2", d]] as const)
        if (now >= ms && !done.has(key)) {
          done.add(key);
          kick(24);
          say(() => sounds.step());
        }
    };
    /** And lets go, the same way round. */
    const unclutch = (now: number, a: number) => {
      const foot = (u: number): Foot => [0, 0.06 * bump(u), 0.2 * bump(u), -0.9 * bump(u)];
      pose.near = foot(seg(now, a, a + 210));
      pose.far = foot(seg(now, a + 170, a + 380));
      pose.grip = now < a + 60 ? 1 : 0;
      pose.gripFar = now < a + 230 ? 1 : 0;
    };

    /** Up, with something four times its size. */
    const haul = (dt: number) => {
      const { width, height } = live.current.size;
      const cx = middle();
      const f = t - LIFT;
      at("lift", LIFT, () => {
        const box = button.getBoundingClientRect();
        // As much room as there is, but never so far to the right that it makes the page scroll.
        way = new Departure(window.innerWidth - box.left - cx - width * 0.45 - 8, box.left + cx - 40, Math.max(0, box.top));
        for (const k in hang) hang[k as "sag"].set(0);
        hang.across.set(rock.x);
        Object.assign(buoy, { y: 0, v: 0 });
        Object.assign(plume, { x: cx - 8, y: -34, t: 0, blow: 0, on: false });
      });
      at("pluck", LIFT + HEAVE * 0.62, () => (plume.on = true));
      if (!way) return;
      const go_ = way.at(Math.max(0, f - OFF));
      const { s } = go_;
      // Hard, whole beats to get it up. Easier once it's moving. On the far side it holds its wings up and lets the turn
      // carry it, then a few good strokes past you, and away.
      const work = 1 - smooth(seg(s, 5, 7.5));
      const glide = hold(s, 8.1, 8.9, 10, 10.8);
      const off = smooth(seg(s, 13, 15));
      const amp = lerp(lerp(lerp(0.86, 1.2, work), 1.02, off), 0.07, glide);
      const push = pigeon.flap(lerp(lerp(3.7, 3.4, work), 4.1, off), amp, lerp(lerp(0.16, 0.3, work), 0.62, glide), 1 - 0.95 * smooth(seg(f, HEAVE, way.long)));
      // The first beat only gets as far as its legs. The second gets it off the ground, just. Then it has it.
      const try_ = Math.max(0, push) * (1 - smooth(seg(f, HEAVE * 0.55, HEAVE)));
      const free = smooth(seg(f, HEAVE * 0.4, HEAVE * 0.95));
      // A downstroke throws it upward, and it's still rising when the stroke is over. That's the bob you see in a bird that's working.
      const h = Math.min(dt, 34) / 1000;
      buoy.v += (push * lerp(1000, 2000, work) - 80 * buoy.y - 7 * buoy.v) * h;
      buoy.y += buoy.v * h;
      body.x = cx + go_.x;
      body.y = go_.y - Math.max(buoy.y, -go_.s * 3) * free * go_.scale - try_ * 2.4;
      body.scale = go_.scale;
      body.face = go_.heading;
      envelope = lerp(1, CARRIED, smooth(seg(s, 4.5, 12)));

      // The bird.
      const flown = smooth(seg(s, 3.4, 6.4));
      pose.grip = 1;
      pose.roll = go_.bank * flown;
      // Its legs are pulled out long before anything else moves, and it rides up on every beat.
      pose.up = 0.075 + try_ * 0.075 + push * lerp(0.028, 0.05, work);
      pose.stretch = 0.05 + try_ * 0.05 + 0.03 * off;
      // Upright and scrabbling at first, then laid out flat, and tipped up again to climb.
      pose.pitch = lerp(0.16, -0.74 + go_.climb * 0.3, flown) + push * 0.035 - try_ * 0.08 + 0.1 * glide;
      pose.headFwd = 0.055 * flown;
      pose.fan = lerp(lerp(1, 0.42, flown), 0.85, Math.max(glide, 0));
      pose.drop = lerp(0.5, 0.2, flown) - push * 0.06;
      pose.wag = go_.bank * 0.4 * flown;
      pose.fwd = 0.05 * flown;

      // And what it makes of it all.
      const you = clamp(((((Math.PI / 2 - go_.heading) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI, -1.4, 1.4);
      if (f < HEAVE) {
        // Eyes shut, with the effort.
        const strain = smooth(seg(f, 0, 120)) * (1 - smooth(seg(f, HEAVE * 0.62, HEAVE * 0.9)));
        pigeon.feel(lerp(0.12, 0.95, strain), -0.9 * strain, 0);
        pigeon.gaze(0.12, -0.14);
      } else if (s < 4.9) {
        // It's up. It's going down again.
        const sinking = s > 2.7;
        pigeon.feel(sinking ? -0.06 : 0.1, sinking ? 0.5 : 0, 0);
        pigeon.gaze(0.3, sinking ? 0.5 : 0.05, 0, 0.2, sinking ? 0.9 : 0);
      } else if (s < 7.4) {
        // Not today.
        pigeon.feel(0.26, -0.75, 0);
        pigeon.gaze(0.05, -0.06, 0, 0.2, -0.1);
      } else if (s < 11.2) {
        // Which way's which?
        pigeon.feel(0.1, 0, 0.1);
        pigeon.gaze(you * 0.55, 0.12, 0, 0, 0.2);
      } else if (s < 13.4) {
        // It's got this.
        pigeon.gaze(you, 0.02, 0.16);
        pigeon.feel(0.12, 0, 0.6, s > 11.9 && s < 12.7 ? 1 : 0);
      } else {
        pigeon.gaze(0.03, -0.06, 0, 0.2, -0.1);
        pigeon.feel(0.2, -0.35, 0.1);
      }

      // The letter. It hangs from the turn, not from the ceiling, and it's always a little late.
      swing.a = hang.across.step(go_.hang[0] * free + push * 0.012 * free, 1.35, 0.36, dt);
      const trail = hang.near.step(-go_.hang[1] * free, 1.35, 0.4, dt);
      letter.tiltX = dip.x * (1 - free) - 0.05 * try_ - trail + push * 0.03 * free;
      letter.tiltY = pose.edge = hang.twist.step(go_.heading * smooth(seg(s, 3.2, 6)), 1.9, 0.6, dt);
      letter.sag = hang.sag.step(smooth(seg(f, 60, HEAVE)) * 3 + push * 3.4 + try_ * 3, 4.2, 0.4, dt);
      letter.ripple = clamp(go_.fast / 420) * 2.6 * free;
      letter.wave = f / 74;
      letter.hung = s > 3 ? 1 : 0;
      // It leaves its shadow on the page.
      letter.lift = 26 * smooth(seg(s, 0.8, 4));
      letter.shadow = 1 - smooth(seg(s, 1.4, 4.6));
      at("away", LIFT + HEAVE * 0.7, () => {
        flop.v += 95;
        say(() => sounds.fold(0));
      });
      if (s > 11)
        at("past", t, () => say(() => sounds.rush(clamp((body.x / width) * 2 - 1, -1, 1))));
      floor = -1e3;
      // Gone when the last corner of the letter is over the top, or it's come to the end of the way.
      if (f - OFF >= way.long || (s > 13 && body.y + (height * envelope + 12) * go_.scale < -way.above)) {
        way = null;
        // It'll come back from somewhere else, facing some other way.
        body.face = RIGHT;
        pose.roll = pose.edge = 0;
        pigeon.still();
        go("away");
        live.current.onDepart?.();
      }
    };

    /** And its side of the answer. */
    const bring = (dt: number, good: boolean) => {
      const { width, height } = live.current.size;
      const cx = middle();
      const f = flapDepth(height);
      const h = t - HOME;
      if (h < 0) {
        // In from the far side, all the way round. A long glide on still wings, then deep, slow beats to brake.
        const u = t / HOME;
        const p = 1 - (1 - u) ** 2.3;
        const box = button.getBoundingClientRect();
        const inX = Math.max(-150, -box.left + 40);
        const brake = smooth(seg(u, 0.4, 0.8));
        const push = pigeon.flap(lerp(2.6, 4, brake), lerp(0.16, 1.05, brake), lerp(0.22, 0.42, brake), 0.15 + u * 0.75);
        const near = 1 - smooth(seg(u, 0.84, 1));
        body.x = bezier(inX, lerp(inX, cx, 0.45), cx + 30, cx, p);
        body.y = bezier(-212, -150, -52, 0, p) - push * 2 * near;
        body.scale = lerp(0.34, 1, smooth(seg(u, -0.12, 0.8)));
        body.alpha = smooth(seg(u, 0, 0.18));
        envelope = lerp(CARRIED, 1, smooth(seg(u, 0.12, 0.96)));
        pose.grip = 1;
        pose.up = 0.075 + push * 0.03;
        pose.pitch = lerp(-0.56, 0.34, brake) - smooth(seg(u, 0.9, 1)) * 0.2;
        pose.headFwd = lerp(0.055, 0, brake);
        pose.fan = lerp(0.35, 1, brake);
        pose.drop = brake * 0.5 - push * 0.05;
        pose.fwd = 0.05 * (1 - brake) - 0.035 * brake;
        body.face = lerp(0.2, 0.52, brake);
        pigeon.feel(brake > 0.5 ? 0.02 : 0.14, good ? 0 : 0.7, 0);
        pigeon.gaze(0.05, brake * 0.42, 0, 0.2, brake * 0.7);
        pendulum(dt, body.x);
        // It stops swinging as it's lined up with where it goes.
        swing.a *= 1 - smooth(seg(u, 0.86, 1)) * 0.2;
        letter.flip = Math.PI;
        letter.seal = 1;
        letter.shadow = smooth(seg(u, 0.7, 1));
        letter.tiltX = -0.32 * (1 - smooth(seg(u, 0.45, 0.98)));
        letter.tiltY = -0.52 * (1 - smooth(seg(u, 0.12, 0.88))) + swing.a * 0.5 * near;
        // The draught from its wings sends the feather off.
        if (plume.on) plume.blow = seg(u, 0.5, 0.92);
        floor = -1e3;
        return;
      }
      at("land", HOME, () => {
        pigeon.land();
        kick(120);
        rock.x = swing.a;
        say(() => sounds.drop());
        buzz(10);
        plume.on = false;
      });
      body.x = cx;
      body.y = floor = 0;
      body.face = RIGHT;
      pigeon.feel(good ? 0.1 : 0.34, good ? 0 : 1, 0);
      if (h < 680) {
        // It rocks forward and back as the weight comes off its wings, and folds them away.
        const k = 1 - smooth(seg(h, 0, 620));
        if (h < 300) pigeon.flap(3.6, 0.6 * k, 0.5, k * 0.4);
        pose.open = k;
        pose.arm = pose.hand = 0.3;
        pose.pitch = Math.sin(h / 118) * -0.17 * k;
        pose.fan = k;
        pose.drop = 0.3 * k;
        // The toes come off the edge, one foot and then the other.
        unclutch(h, 230);
        if (good) pigeon.feel(0.12, 0, 0.5 * (1 - k));
        pigeon.gaze(k > 0.4 ? 0.2 : 1, k > 0.4 ? 0.2 : 0, k > 0.4 ? 0 : 0.16);
        return;
      }
      if (good) open(h, cx, f);
      else refuse(h, cx);
    };

    /** Good news. It breaks the wax, carries the flap up, and pulls the card out. */
    const open = (h: number, cx: number, f: number) => {
      const beside: [number, number] = [cx - 21, f + 13];
      if (h < DIVE[1]) {
        const u = seg(h, ...DIVE);
        if (u <= 0) pigeon.crouch(smooth(seg(h, DIVE[0] - 200, DIVE[0] - 20)));
        else {
          at("dive", HOME + DIVE[0], () => pigeon.raise());
          pigeon.leap(u, [cx, 0], beside, 16);
          body.face = 1.2;
          if (u > 0.5) floor = beside[1];
        }
        pigeon.gaze(0.3, 0.6, 0, 0.2, 0.9);
      } else if (h < PRISE[0]) {
        at("beside", HOME + DIVE[1], () => {
          pigeon.jolt(0.5);
          kick(40);
          say(() => sounds.step());
        });
        [body.x, body.y] = beside;
        floor = beside[1];
        body.face = 0.3;
        // Once to loosen it, and once to mean it.
        pigeon.brisk = lerp(1, 1.7, smooth(seg(h, DIVE[1], DIVE[1] + 90)));
        pigeon.gaze(0.05, 0.42, 0.06, 0.3, 0.7);
        pigeon.peck((h - TAP + 150) / 360, 0.85);
        pigeon.peck((h - SNAP + 190) / 460, 1.2);
        at("tap", HOME + TAP, () => {
          kick(34);
          say(() => sounds.peck());
        });
        at("snap", HOME + SNAP, () => {
          kick(80);
          say(() => sounds.snap());
          buzz(8);
        });
        // It has a look at what it's done, with its head on one side.
        const look = hold(h, TAP + 120, TAP + 220, SNAP - 260, SNAP - 190);
        if (look > 0) {
          pigeon.gaze(0.16, 0.5, 0.34 * look, 0.35, 0.8);
          pigeon.feel(0.06, 0, 0, 0, { cock: 0.5 * look });
        }
        pigeon.crouch(0.8 * smooth(seg(h, PRISE[0] - 120, PRISE[0])));
      } else if (h < PRISE[1]) {
        // The flap comes up with it.
        at("prise", HOME + PRISE[0], () => {
          pigeon.raise();
          say(() => sounds.fold(0));
        });
        const p = tip();
        const u = seg(h, ...PRISE);
        const on = smooth(seg(u, 0, 0.3));
        const work = 1 - smooth(seg(u, 0.35, 0.75));
        const push = pigeon.flap(lerp(3.4, 3.9, work), lerp(0.5, 1.08, work), lerp(0.55, 0.3, work), 0.8 * (0.35 + 0.65 * work));
        body.x = lerp(beside[0], cx, smooth(seg(u, 0, 0.36)));
        body.y = lerp(beside[1], p.y, on) - 5 * bump(seg(u, 0, 0.28));
        body.scale = lerp(1, p.near, on);
        floor = u < 0.2 ? body.y : -1e3;
        // It has the flap by the tip, and leans back on it until it gives.
        pose.grip = u > 0.1 ? 1 : 0;
        pose.gripFar = u > 0.2 ? 1 : 0;
        const strain = hold(u, 0.12, 0.26, 0.42, 0.62);
        pose.up = 0.05 + push * 0.035 + 0.05 * strain;
        pose.stretch += 0.05 * strain;
        pose.pitch = lerp(0.1, 0.26, strain) - 0.3 * bump(seg(u, 0.55, 1));
        pose.fan = 1;
        pose.drop = 0.4;
        pigeon.gaze(0.3, lerp(0.45, 0.1, smooth(seg(u, 0.4, 0.9))), 0, 0.2, 0.6);
        pigeon.feel(lerp(0.06, 0.5, strain), -0.6 * strain, 0);
        at("flat", HOME + PRISE[1] - 90, () => {
          kick(26);
          say(() => sounds.step());
        });
      } else if (h < DROP) {
        pigeon.leap(seg(h, PRISE[1], DROP), [cx, -f], [cx, cardTop(STIR)], 12);
        pigeon.gaze(0.35, 0.6, 0, 0.2, 0.9);
      } else if (h < RISE[0]) {
        at("rim", HOME + DROP, () => {
          pigeon.jolt(0.6);
          kick(50);
          say(() => sounds.step());
        });
        body.x = cx;
        body.y = floor = cardTop(letter.card);
        // There's something in it.
        pigeon.feel(-0.05, 0, 0.3);
        pigeon.gaze(0.4, 0.75, 0.1, 0.1, 0.9);
        const c = smooth(seg(h, RISE[0] - 170, RISE[0]));
        pigeon.crouch(c);
        clutch(h + HOME, [HOME + DROP + 40, HOME + DROP + 200, HOME + DROP + 190, HOME + DROP + 360]);
        pigeon.flap(3, 0.5, 0.6, 0);
        pose.open = 0.5 + c * 0.5;
      } else if (h < LAY[1]) {
        // Up it comes, out it goes, and down in front, with the pigeon standing on it.
        at("rise", HOME + RISE[0], () => {
          pigeon.raise();
          say(() => sounds.fold(0.25));
        });
        const rise = seg(h, ...RISE);
        const up = smooth(rise);
        const lay = smooth(seg(h, ...LAY));
        // Two good tugs before it comes.
        const tug = bump(seg(rise, 0, 0.2)) + bump(seg(rise, 0.26, 0.47));
        at("tug", HOME + RISE[0] + 30, () => {
          kick(20);
          say(() => sounds.slide(0.16, 0));
        });
        at("tug2", HOME + lerp(RISE[0], RISE[1], 0.28), () => {
          kick(26);
          say(() => sounds.slide(0.18, 0));
        });
        at("free", HOME + lerp(RISE[0], RISE[1], 0.5), () => say(() => sounds.slide(0.42, 0.4)));
        const push = pigeon.flap(lerp(4.1, 3.6, lay), lerp(1.08, 0.6, lay), lerp(0.26, 0.55, lay), 0.9 - lay * 0.5);
        body.y = Math.min(0, cardTop(letter.card));
        body.scale = 1 + bump(lay) * 0.03;
        pose.grip = 1;
        pose.up = 0.05 + bump(up) * 0.03 + tug * 0.05 + push * 0.035;
        pose.stretch += 0.05 * tug;
        pose.pitch = lerp(0.12, 0.2, lay) + 0.1 * tug;
        pose.fan = 1;
        pose.drop = lerp(0.4, 0.55, lay);
        floor = body.y;
        if (rise < 0.5) pigeon.feel(0.12 + 0.5 * clamp(tug), -0.6 * clamp(tug), 0);
        else pigeon.feel(0.04, 0, 0.6);
        pigeon.gaze(rise < 0.5 ? 0.3 : lay > 0 ? 0.35 : 1, lay > 0 ? 0.5 : -0.05, 0.1);
      } else {
        at("laid", HOME + LAY[1], () => {
          pigeon.jolt(0.8);
          kick(100);
          say(() => sounds.drop());
          buzz(12);
          pigeon.post = perch();
        });
        // Then back to its own end, without a word, until it gets there.
        unclutch(h, LAY[1] + 120);
        const home = perch();
        const long = clamp(Math.abs(cx - home) * 11, 700, 2000);
        const from = LAY[1] + 560;
        const u = seg(h, from, from + long);
        pose.open = 0.4 * (1 - smooth(seg(h, LAY[1], LAY[1] + 260)));
        if (h < from - 260) {
          pigeon.gaze(1.02, 0, 0.24);
          pigeon.feel(0.1, 0, 0.7);
        } else {
          body.face = u < 0.96 ? LEFT : RIGHT;
          pigeon.gaze(0, 0.02);
        }
        if (u > 0) pigeon.strut(u, cx, home);
        if (u >= 1) {
          go("accepted");
          t = 600;
          pigeon.attend();
          pigeon.start("coo");
          live.current.onArrive?.("accepted");
        }
      }
    };

    /** Bad news. Nobody opened it. It turns the letter face up, and stamps it. */
    const refuse = (h: number, cx: number) => {
      const on = live.current.size.height * 0.6;
      if (h < OVER[0]) {
        pose.pitch = -0.08;
        pose.stretch = -0.05;
        pigeon.gaze(1, 0.16, 0.2, 0, -0.5);
        pigeon.crouch(smooth(seg(h, OVER[0] - 240, OVER[0] - 20)));
      } else if (h < OVER[1]) {
        at("over", HOME + OVER[0], () => {
          pigeon.raise();
          kick(100);
          say(() => sounds.fold(-0.2));
        });
        pigeon.leap(seg(h, ...OVER), [cx, 0], [cx, 0], 50);
        pigeon.gaze(0.2, 0.4, 0, 0.2, 0.7);
      } else if (h < DOWN[1]) {
        at("rim", HOME + OVER[1], () => {
          pigeon.jolt(0.7);
          kick(60);
          say(() => sounds.step());
        });
        const u = seg(h, ...DOWN);
        if (u <= 0) pigeon.crouch(smooth(seg(h, DOWN[0] - 190, DOWN[0] - 10)));
        else {
          at("jump", HOME + DOWN[0], () => pigeon.raise());
          pigeon.leap(u, [cx, 0], [cx, on], 40, true);
          if (u > 0.6) floor = on;
        }
        pigeon.gaze(0.35, 0.5, 0, 0.2, 0.9);
      } else if (h < UP[0]) {
        at("refused", HOME + DOWN[1], () => {
          pigeon.jolt(1.5);
          kick(190);
          say(() => sounds.stamp());
          buzz(14);
        });
        const press = smooth(seg(h, DOWN[1], DOWN[1] + 90)) * (1 - smooth(seg(h, DOWN[1] + 220, UP[0] - 20)));
        body.x = cx;
        body.y = floor = on;
        pose.open = 0.5 * (1 - smooth(seg(h, DOWN[1], DOWN[1] + 280)));
        pose.arm = pose.hand = 0.3;
        pigeon.crouch(0.5 + 0.6 * press);
        pigeon.feel(lerp(0.3, 0.85, press), 0.6, 0);
      } else {
        at("off", HOME + UP[0], () => pigeon.raise());
        const u = seg(h, ...UP);
        pigeon.leap(u, [cx, on], [perch(), 0], 30);
        body.face = LEFT;
        floor = u < 0.42 ? on : 0;
        pigeon.gaze(0.2, 0.3);
        if (u >= 1) {
          go("returned");
          t = 600;
          pigeon.attend();
          pigeon.post = perch();
          pigeon.jolt(0.7);
          kick(55);
          say(() => sounds.murmur());
          live.current.onArrive?.("returned");
        }
      }
    };

    /** Nothing bent, nothing hanging. */
    const flat = () => {
      lay = 0;
      for (const it of [curl, droop, sway]) it.set(0);
    };
    /** The flap, thrown back past flat, comes up off the page again. It can't go through it. */
    const lying = (a: number) => Math.PI - Math.abs(Math.PI - a);
    /**
     * Bends it. Pulled by the tip, the tip leads and the rest comes after. Thrown from the crease, the tip's left behind.
     * `lead` is how much, and `held` is how much it's being bent by hand, or by foot.
     */
    const fold = (dt: number, lead: number, held = 0) => {
      const s = Math.max(dt, 4) / 1000;
      const going = clamp((letter.flap - lay) / s, -9, 9);
      lay = letter.flap;
      letter.curl = curl.step(clamp(going * lead, -1.2, 1.2) + held, 4.6, 0.46, dt);
      if (Math.abs(letter.curl) < 0.004 && Math.abs(curl.v) < 0.02) letter.curl = 0;
    };
    /** What the letter's doing while all that goes on. */
    const follow = (dt: number) => {
      if (phase === "sending" && t < LIFT) {
        const over = seg(t, ...FLIP);
        letter.flip = Math.PI * tumble(over);
        letter.lift = Math.max(letter.lift * (1 - smooth(seg(t, 0, 260))), bump(over) * 34);
        // Kicked near one end, it doesn't go over quite square, and it flexes as it goes.
        letter.tiltY += 0.13 * bump(over) * Math.sign(live.current.size.width / 2 - start.x || 1);
        letter.sag = 5 * Math.sin(Math.PI * 2 * over) * (1 - over);
        letter.flap = lying(Math.PI * settle(seg(t, ...FLING), 0.9));
        // It gives under the pigeon as it lands on it, and leans back. Then it goes over, and it's let down gently.
        letter.flap -= bump(seg(t, CLIMB[1] - 20, RIDE[0] + 60)) * 0.16;
        letter.flap = Math.max(0, letter.flap - Math.PI * smooth(seg(t, ...RIDE) ** 1.35));
        letter.card = t < TUCK[0] ? PEEK * smooth(clamp(over * 3)) : treading(t);
        letter.blank = 1;
        // Down at the tip isn't down in the middle. There's a belly of air under it until it's stamped flat.
        const belly = 0.95 * smooth(seg(t, RIDE[1] - 330, RIDE[1])) + 0.25 * bump(seg(t, HOP[0], SEAL + 40));
        fold(dt, t > CLIMB[1] ? 0.13 : -0.075, -belly * (1 - smooth(seg(t, SEAL - 20, SEAL + 70))));
        letter.seal = t < SEAL ? 0 : 1;
        // The wax goes out from under its feet, a bit too far, and draws in as it sets. The print comes up as it cools.
        letter.spread = lerp(0.42, 1, settle(seg(t, SEAL - 10, SEAL + 380), 1.1));
        letter.molten = 1 - smooth(seg(t, SEAL + LEAN * 0.8, SEAL + 1250));
      } else if (phase === "sending") {
        letter.flip = Math.PI;
        letter.seal = 1;
        letter.blank = 1;
      } else if (phase === "returning" && t >= HOME) {
        const h = t - HOME;
        letter.flip = Math.PI;
        letter.seal = 1;
        if (want.current !== "returned") {
          letter.hair = h < TAP ? 0 : h < SNAP ? 0.62 * smooth(seg(h, TAP, TAP + 130)) : 1;
          letter.crack = h < SNAP ? 0 : Math.max(0.001, seg(h, SNAP, SNAP + 900));
          // With the wax gone it springs up a hair by itself. Then it's peeled, slowly, and it goes over in its own time.
          const u = seg(h, PRISE[0] + 40, PRISE[1]);
          letter.flap = lying(0.1 * settle(seg(h, SNAP, SNAP + 200), 2) + (Math.PI - 0.1) * settle(u ** 1.25, 0.55));
          fold(dt, h < PRISE[1] - 120 ? 0.15 : -0.08, 1.15 * bump(seg(h, PRISE[0] + 20, PRISE[0] + 520)));
          // You see the card as soon as the flap's off it. It eases up after it, and gives when it's landed on.
          const stir = STIR * settle(seg(h, PRISE[0] + 400, PRISE[1] + 300), 0.45) - 0.045 * bump(seg(h, DROP - 20, DROP + 260));
          letter.card = h < LAY[0] ? stir + (0.9999 - STIR) * tugging(seg(h, ...RISE)) : 1 + smooth(seg(h, ...LAY) ** 0.9);
          // It hangs by the middle, so the ends come after: down when it's pulled up, up when it's put down.
          const out = smooth(seg(h, RISE[0] + 300, RISE[1] - 100)) * (1 - smooth(seg(h, LAY[1] - 90, LAY[1])));
          letter.droop = droop.step(3.4 * out + 2.6 * bump(seg(h, RISE[0] + 430, RISE[1])) - 3.4 * bump(seg(h, LAY[0] + 120, LAY[1])), 3.6, 0.34, dt);
          letter.sway = sway.step(out * 0.022 * Math.sin((h - RISE[0]) / 125), 2.4, 0.4, dt) * smooth(seg(letter.card, 0.45, 0.8));
          if (h > LAY[1] + 700) letter.droop = letter.sway = 0;
        } else {
          const u = seg(h, ...OVER);
          letter.flip = Math.PI * (1 + tumble(u));
          letter.lift = bump(u) * 22;
          letter.refused = seg(h, DOWN[1] - 10, DOWN[1] + 40);
        }
      }
    };

    const step = (now: number) => {
      raf = 0;
      if (gone) return;
      // Coming back to a sleeping tab picks up where it left off.
      const dt = last ? Math.min(48, now - last) : 16;
      pace = ease(pace, dt, 160, dt);
      last = now;
      t += dt;
      clock += dt;
      const { width } = live.current.size;

      const on = press.current.bird;
      const keen = press.current.over && !on;
      hover = ease(hover, keen && phase === "ready" ? 1 : 0, 130, dt);
      down = ease(down, press.current.down && phase === "ready" ? 1 : 0, press.current.down ? 55 : 150, dt);
      pigeon.slow = pace > 26;
      pigeon.temper = TEMPER[live.current.plumage] ?? {};
      pigeon.begin(dt);
      Object.assign(letter, FLAT);
      floor = 0;
      seat.step(down * 1.7, 3.6, 0.5, dt);
      rock.step(0, 3, 0.42, dt);
      dip.step(0, 2.6, 0.44, dt);
      flop.step(0, 2.4, 0.3, dt);
      const box = button.getBoundingClientRect();
      // It leans toward your finger a little, and the light slides over it as you move.
      {
        const lean = keen && pointer.x < 1e5 && calm();
        const px = clamp((pointer.x - box.left) / box.width - 0.5, -0.5, 0.5) * 2;
        const py = clamp((pointer.y - box.top) / box.height - 0.5, -0.5, 0.5) * 2;
        const close = pointer.x < 1e5 ? clamp(1.6 - Math.hypot(pointer.x - box.left - box.width / 2, pointer.y - box.top - box.height / 2) / 420) : 0;
        const give = phase === "ready" ? 1 + down * 0.7 : 0.5;
        tilt.x = ease(tilt.x, lean && !reduce ? py * 0.085 * give : 0, 110, dt);
        tilt.y = ease(tilt.y, lean && !reduce ? px * 0.06 * give : 0, 110, dt);
        tilt.lx = ease(tilt.lx, reduce ? 0 : clamp((pointer.x - box.left - box.width / 2) / 260, -1, 1) * close, 140, dt);
        tilt.ly = ease(tilt.ly, reduce ? 0 : clamp((box.top + box.height / 2 - pointer.y) / 220, -1, 1) * close, 140, dt);
        letter.tiltX = tilt.x + dip.x;
        letter.tiltY = tilt.y;
        letter.lampX = tilt.lx;
        letter.lampY = tilt.ly;
        letter.lift = hover * 5 * (1 - down);
      }
      if (clock - pointer.at > 60) pointer.fast = ease(pointer.fast, 0, 80, dt);

      if (reduce) {
        // Nothing flies. The letter goes, the letter comes back.
        const to = want.current;
        const next: Phase = to === "sent" ? "away" : to === "idle" ? "ready" : to;
        if (phase !== next) {
          if (next === "away") {
            live.current.onDepart?.();
            plume.on = true;
            plume.t = 1e6;
          } else plume.on = false;
          go(next);
          if (next === "accepted" || next === "returned") live.current.onArrive?.(next);
        }
        body.x = perch();
        body.y = 0;
        body.alpha = phase === "away" ? 0 : 1;
        body.face = RIGHT;
        rest();
        const timed = (phase === "accepted" || phase === "returned") && live.current.status === undefined;
        if (timed && live.current.resetAfter > 0 && t > live.current.resetAfter) want.current = "idle";
        pigeon.feel(phase === "returned" ? 0.36 : 0.18, phase === "returned" ? 1 : 0, phase === "accepted" ? 0.6 : 0);
        pigeon.gaze(phase === "returned" ? 0.3 : 0.5, phase === "returned" ? 0.4 : 0, 0.05);
        drawn = -1e9;
        seat.set(0);
        pigeon.still();
        pigeon.end(0);
        letter.feet = body.x - width / 2;
        letter.weight = body.alpha;
        paint();
        draw();
        if (timed || waiting) tick();
        return;
      }

      if (calm()) {
        rest();
        const free = live.current.disabled;
        pigeon.idle(dt, {
          px: pointer.x - box.left - body.x - 6,
          py: pointer.y - box.top - body.y + TALL * 0.8,
          fast: pointer.fast,
          on: on && !free,
          keen: keen && !free,
          pressed: down,
          mood: phase === "accepted" ? "proud" : phase === "returned" ? "sorry" : "about",
          room: room(),
        });
        button.style.zIndex = pigeon.loose ? "20" : "";
        // It sets off when there's a whole letter to go with.
        if (phase === "ready" && want.current !== "idle" && !waiting) {
          Object.assign(start, { x: body.x, y: body.y });
          pigeon.attend();
          go("sending");
          flat();
          swing.a = swing.v = 0;
          button.style.zIndex = "";
        } else if (phase !== "ready") {
          if (live.current.status === undefined && live.current.resetAfter > 0 && t > live.current.resetAfter && !pigeon.loose) want.current = "idle";
          // Sent again straight from the reply, or not, it's turned over first.
          if ((want.current === "idle" || want.current === "sent") && !pigeon.loose) {
            turnedFrom = phase;
            Object.assign(start, { x: body.x, y: 0 });
            pigeon.attend();
            go("turning");
          }
        }
      } else if (phase === "turning") {
        // Everything goes back where it was, and it's kicked over again.
        const u = seg(t, ...AGAIN);
        body.x = pigeon.post;
        if (turnedFrom === "accepted") {
          letter.card = 2 * (1 - inOut(seg(t, 0, 620)));
          letter.flap = Math.PI * (1 - smooth(seg(t, 380, 860)));
          fold(dt, 0.09);
          letter.flip = Math.PI * (1 + tumble(u));
        } else {
          letter.flip = Math.PI * 2 * tumble(u);
          letter.refused = 1 - seg(u, 0.1, 0.24);
        }
        letter.lift = bump(u) * 22;
        at("hush", 60, () => say(() => sounds.fold(0)));
        if (u <= 0) {
          pigeon.crouch(smooth(seg(t, AGAIN[0] - 280, AGAIN[0] - 40)));
          pigeon.gaze(0.3, 0.5, 0, 0.3, 0.8);
        } else {
          at("over", AGAIN[0], () => {
            pigeon.raise();
            kick(90);
            say(() => sounds.fold(0.2));
          });
          pigeon.leap(u, [start.x, 0], [pigeon.post, 0], 46);
          pigeon.gaze(0.3, 0.3);
        }
        if (u >= 1) {
          pigeon.jolt(0.8);
          kick(90);
          say(() => sounds.step());
          go("ready");
          pigeon.nextWhim = Math.max(pigeon.nextWhim, 1800);
        }
      } else if (phase === "sending") {
        follow(dt);
        send(dt);
      } else if (phase === "away") {
        body.alpha = 0;
        seat.set(0);
        if (t > AWAY_MIN && plume.t > 1500 && (want.current === "accepted" || want.current === "returned")) {
          go("returning");
          flat();
          pigeon.raise();
          swing.a = swing.v = swing.vx = 0;
        } else if (want.current === "idle") {
          // Called off: the letter's simply back where it was, and so is the pigeon, a moment later.
          plume.on = false;
          go("ready");
          pigeon.attend();
          pigeon.flyIn(perch() + 40, -120, perch());
        }
      } else if (phase === "returning") {
        follow(dt);
        const fresh = !done.has("in");
        done.add("in");
        bring(dt, want.current !== "returned");
        if (fresh) {
          swing.x = body.x;
          pigeon.still();
        }
      }
      pigeon.end(dt, calm() ? 1 : 1.12);

      if (plume.on) plume.t += dt;
      // Its weight on the paper, and its shadow down the front.
      // Carried, it's held by the middle, wherever that's got to.
      letter.feet = (phase === "sending" && t > LIFT ? middle() : body.x) - width / 2;
      letter.feetY = Math.max(0, floor);
      // Its toes are on the letter itself, unless it's the flap or the card it's got hold of.
      const has = calm() || (phase === "returning" && t > HOME + PRISE[0] && want.current !== "returned") ? 0 : 1;
      letter.holdA = pigeon.shown.grip * has;
      letter.holdB = pigeon.shown.gripFar * has;
      letter.hand = 1 / envelope;
      letter.weight = body.alpha * smooth(clamp(1 - Math.abs(body.y - floor) / 34));
      paint();
      draw();
      if (seen) tick();
    };
    const tick = () => {
      if (!raf && !gone) raf = requestAnimationFrame(step);
    };
    wake.current = tick;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !pigeon.held) return;
      const gap = Math.max(1, e.timeStamp - pointer.at);
      if (gap < 120 && pointer.x < 1e5) pointer.fast = lerp(pointer.fast, Math.hypot(e.clientX - pointer.x, e.clientY - pointer.y) / gap, 0.5);
      pointer.at = e.timeStamp;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    };
    window.addEventListener("pointermove", move, { passive: true });
    hands.current = {
      poke: () => {
        if (calm() && !live.current.disabled) pigeon.poke();
      },
      hold: (x, y) => {
        if (!calm() || live.current.disabled) return;
        const box = button.getBoundingClientRect();
        pigeon.grab({ x: x - box.left, y: y - box.top });
      },
      drop: () => pigeon.letGo(room()),
    };
    // Off screen, it rests, unless it's halfway through something.
    const watch = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting || !(calm() || phase === "away");
      if (seen) {
        last = 0;
        tick();
      }
    }, { rootMargin: "120px" });
    watch.observe(button);
    // The first frame, already settled.
    pigeon.begin(0);
    body.x = pigeon.post;
    pigeon.gaze(0.5, 0);
    pigeon.still();
    tick();
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      watch.disconnect();
    };
  }, [reduce]);

  const send = () => {
    want.current = "sent";
    wake.current();
    let result: void | Promise<unknown>;
    try {
      result = onSend?.();
    } catch {
      result = Promise.reject();
    }
    if (result && typeof (result as Promise<unknown>).then === "function") {
      (result as Promise<unknown>).then(
        () => live.current.status === undefined && ((want.current = "accepted"), wake.current()),
        () => live.current.status === undefined && ((want.current = "returned"), wake.current()),
      );
    }
  };

  // The pigeon can be stroked, prodded and picked up, and none of that sends the letter.
  const grip = React.useRef<{ x: number; y: number; timer: number; held: boolean; stroked: boolean } | null>(null);
  const release = (kept: boolean) => {
    const g = grip.current;
    grip.current = null;
    if (!g) return;
    clearTimeout(g.timer);
    if (g.held) hands.current.drop();
    else if (kept && !g.stroked) hands.current.poke();
  };
  React.useEffect(() => () => clearTimeout(grip.current?.timer), []);
  const touch: React.ComponentProps<"span"> = {
    onPointerEnter: (e) => {
      if (e.pointerType === "mouse") press.current.bird = true;
    },
    onPointerLeave: () => {
      if (!grip.current) press.current.bird = false;
    },
    onPointerDown: (e) => {
      e.stopPropagation();
      if (e.button !== 0) return;
      if (sound) sfx();
      e.currentTarget.setPointerCapture(e.pointerId);
      const g = { x: e.clientX, y: e.clientY, timer: 0, held: false, stroked: false };
      // A finger can't hover, so resting one there counts as a stroke.
      g.timer = window.setTimeout(() => {
        g.stroked = true;
        press.current.bird = true;
      }, 320);
      grip.current = g;
    },
    onPointerMove: (e) => {
      const g = grip.current;
      if (!g) return;
      if (!g.held && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 9) {
        g.held = true;
        clearTimeout(g.timer);
      }
      if (g.held) hands.current.hold(e.clientX, e.clientY);
    },
    onPointerUp: (e) => {
      e.stopPropagation();
      release(true);
      if (e.pointerType !== "mouse") press.current.bird = false;
    },
    onPointerCancel: (e) => {
      e.stopPropagation();
      release(false);
      press.current.bird = false;
    },
    onClick: (e) => {
      e.stopPropagation();
      e.preventDefault();
    },
  };

  const ready = phase === "ready";
  const busy = phase === "sending" || phase === "returning";
  const out = phase === "sending" || phase === "away";
  const text = (node: React.ReactNode) => (typeof node === "string" ? node : "");
  const news = out ? text(sentLabel) : phase === "accepted" ? text(acceptedLabel) : phase === "returned" ? text(returnedLabel) : "";

  const sheet: React.CSSProperties = {
    left: -ROOM.x,
    top: -ROOM.top,
    width: size.width + ROOM.x * 2,
    height: size.height + ROOM.top + ROOM.bottom,
    transformOrigin: `${ROOM.x + size.width / 2}px ${ROOM.top}px`,
  };
  return (
    <>
      <button
        ref={(node) => {
          buttonRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        type={type}
        disabled={disabled}
        data-state={phase}
        aria-disabled={!ready || undefined}
        onPointerDown={(e) => {
          onPointerDown?.(e);
          if (sound) sfx(); // audio may only start from a gesture
          if (e.pointerType !== "mouse" || e.button === 0) press.current.down = true;
        }}
        onClick={(e) => {
          if (sound) sfx();
          if (live.current.phase !== "ready" || want.current !== "idle") {
            e.preventDefault();
            return;
          }
          onClick?.(e);
          if (!e.defaultPrevented) send();
        }}
        {...props}
        onPointerEnter={(e) => {
          props.onPointerEnter?.(e);
          if (e.pointerType === "mouse" && !disabled) press.current.over = true;
        }}
        onPointerLeave={(e) => {
          props.onPointerLeave?.(e);
          press.current.over = press.current.down = false;
        }}
        onPointerUp={(e) => {
          props.onPointerUp?.(e);
          press.current.down = false;
        }}
        onPointerCancel={(e) => {
          props.onPointerCancel?.(e);
          press.current.down = false;
        }}
        onFocus={(e) => {
          props.onFocus?.(e);
          if (e.currentTarget.matches(":focus-visible")) press.current.over = true;
        }}
        onBlur={(e) => {
          props.onBlur?.(e);
          press.current.over = false;
        }}
        className={cn(
          "relative isolate inline-flex h-25 min-w-63 touch-manipulation items-center justify-center rounded-[3px] outline-none select-none",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
          "disabled:cursor-not-allowed disabled:opacity-55 disabled:saturate-60",
          ready ? "cursor-pointer" : "cursor-default",
          busy && "z-20",
          className,
        )}
      >
        {/* Holds the button open to the width of its words, gives it its name, and says which hand to write it in. */}
        <span
          className={cn("px-9 text-[29px] leading-none whitespace-nowrap", plain ? "rounded-[3px] py-8 shadow-[0_1px_2px_rgb(0_0_0/0.3)]" : "opacity-0")}
          style={{ fontFamily: HAND, ...(plain && { background: STATIONERY[paper].paper, color: STATIONERY[paper].address }) }}
        >
          {plain && news ? news : children}
        </span>
        <span ref={handRef} hidden className="text-[29px]" style={{ fontFamily: HAND }}>
          {[children, sentLabel, acceptedLabel, returnedLabel].map((node, i) => (
            <span key={i}>{node}</span>
          ))}
        </span>
        <span ref={printRef} hidden style={{ fontFamily: PRINT }} />

        {poster && !shown && !plain && phase === "ready" && (
          <img src={poster} alt="" aria-hidden decoding="sync" className="pointer-events-none absolute -top-[130px] -left-[60px] h-[calc(100%+170px)] w-[calc(100%+120px)] max-w-none" />
        )}
        <span ref={stage} aria-hidden className="pointer-events-none absolute inset-0 transition-opacity duration-300" style={{ opacity: 0 }}>
          {/* The slip it leaves behind, then the letter lying on it. */}
          <canvas ref={slipRef} className="absolute max-w-none opacity-0" style={sheet} />
          <canvas ref={letterRef} className="absolute max-w-none" style={sheet} />
          <span ref={featherRef} className="absolute top-0 left-0 opacity-0 drop-shadow-[0_1.5px_1px_rgb(20_26_40/0.28)]">
            <Feather bird={plumage} />
          </span>
          <canvas ref={canvasRef} className="absolute top-0 left-0 max-w-none" style={{ width: BOX, height: BOX, transformOrigin: `${BOX / 2}px ${GROUND}px` }} />
          {/* Where your hand meets it. */}
          {!plain && !reduce && !disabled && (ready || phase === "accepted" || phase === "returned") && (
            <span ref={touchRef} data-pigeon className="pointer-events-auto absolute top-0 left-0 h-[61px] w-[56px] cursor-grab touch-none active:cursor-grabbing" {...touch} />
          )}
        </span>
      </button>
      <span role="status" className="sr-only">
        {news}
      </span>
    </>
  );
}
