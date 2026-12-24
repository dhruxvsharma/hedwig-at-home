import { useEffect, useState, useSyncExternalStore } from "react";
import { sfx } from "@/components/hedwig-at-home-sound";

/**
 * Opens once the page has been on the screen. Lights, snow and gilding all wait behind it, because the first time a browser
 * draws them it stops to think, and it used to do that with nothing showing.
 */
export const curtain = new Promise<void>((open) => {
  if (typeof PerformanceObserver === "undefined") return open();
  let late = 0;
  const up = () => {
    clearTimeout(late);
    // It says so a moment before you'd see it.
    setTimeout(open, 60);
  };
  late = window.setTimeout(up, 1500);
  try {
    new PerformanceObserver((l, o) => l.getEntries().some((e) => e.name === "first-contentful-paint") && (o.disconnect(), up())).observe({ type: "paint", buffered: true });
  } catch {
    up();
  }
});

/** For whatever only hangs in front of the page: it isn't there till the page is. */
export const useCurtain = () => {
  const [up, setUp] = useState(false);
  useEffect(() => {
    let gone = false;
    void curtain.then(() => gone || setUp(true));
    return () => void (gone = true);
  }, []);
  return up;
};

/** One wind for the whole page, so whatever moves the snow moves the lights as well. `flow` runs backwards now and then. */
export const air = { wind: 0, flow: 1, gust: 0 };

export const HOUSES = {
  Gryffincoop: { wool: ["#7d1c22", "#a8363a", "#4a0d12"], trim: ["#b98324", "#e0b052", "#744c10"], ink: "#e08a72", gem: ["#ff9a86", "#d3283a", "#6d0a1a"], why: "brave, loud, and first to the bread" },
  Slytherwing: { wool: ["#1d5238", "#2f7452", "#0d2c1d"], trim: ["#8f979b", "#c9d0d3", "#565d61"], ink: "#7fbf9b", gem: ["#a6f5c6", "#1f9a5f", "#08402a"], why: "cunning. has already got your crisps" },
  Ravenperch: { wool: ["#1f3866", "#35568f", "#0f1d3a"], trim: ["#8a5d34", "#bb8856", "#523418"], ink: "#93b1e4", gem: ["#b5d2ff", "#3366c4", "#10235a"], why: "clever. knows which sill has the crumbs" },
  Hufflefluff: { wool: ["#c08d1e", "#e5b646", "#7a560d"], trim: ["#2a2422", "#47403c", "#120f0e"], ink: "#efc765", gem: ["#fff0a8", "#e6ab21", "#7c5006"], why: "loyal, patient, and mostly feathers" },
} as const;
export type House = keyof typeof HOUSES;
/** Nobody's sorted the kitchen. It keeps its points in marmalade. */
export const KITCHEN_GEM = ["#ffc470", "#d8691a", "#6d2805"] as const;

/** What each one's for, once you've had it, and what we're prepared to say before that. */
export const EGGS = {
  platform: { points: 10, why: "for running at a wall", hint: "a platform that isn’t there" },
  frog: { points: 10, why: "for catching one that got out of the window", hint: "somebody on the train’s left a window open" },
  reparo: { points: 10, why: "for mending a bulb without a wand", hint: "one of the lights has gone" },
  tag: { points: 10, why: "for reading the back of the evidence", hint: "something tied to the plug" },
  nargle: { points: 10, why: "for believing in nargles", hint: "a plant you’re meant to stand under" },
  remembrall: { points: 10, why: "for forgetting something important", hint: "a glass ball, on the lights, with smoke in it" },
  sock: { points: 10, why: "for freeing somebody", hint: "one odd sock, on the string of lights" },
  map: { points: 10, why: "for reading somebody else’s map", hint: "footsteps, and nobody in them" },
  letters: { points: 10, why: "for refusing, repeatedly", hint: "what happens if you keep saying no" },
  label: { points: 10, why: "for looking under the label", hint: "something’s been taped over" },
  geminio: { points: 10, why: "for having a valid ticket", hint: "a ticket nobody’s punched yet" },
  diary: { points: 10, why: "for telling a strange book your secrets", hint: "an old diary, hardly used" },
  spell: { points: 10, why: "for practising out of school", hint: "a page of spells, and one opposite to write on" },
  author: { points: 10, why: "for asking who’s to blame", hint: "ask the diary who made all this" },
  secret: { points: 10, why: "for knowing one we didn’t write down", hint: "a famous spell that isn’t on the list" },
  aparecium: { points: 10, why: "for reading what wasn’t there", hint: "something in very pale ink" },
  fang: { points: 10, why: "for services to the school", hint: "the one thing a diary can’t stand" },
  hat: { points: 10, why: "for sitting still under a hat", hint: "a hat that hasn’t made up its mind" },
  leviosa: { points: 10, why: "for the pronunciation", hint: "it’s not levio-SA" },
  nox: { points: 10, why: "for saving on candles", hint: "somebody should turn the lights out" },
  decree: { points: 10, why: "for ignoring every single rule", hint: "a great many rules, on a wall" },
  prince: { points: 10, why: "for defacing a school book", hint: "a prince who can’t settle on a name" },
  snitch: { points: 150, why: "for catching it", hint: "something small and gold, just passing" },
  charm: { points: 10, why: "for wandwork, near enough", hint: "a parcel that wants a wand waving at it" },
  gift: { points: 10, why: "for opening it before Christmas", hint: "whatever’s in that parcel" },
  erised: { points: 10, why: "for wanting what you’ve already got", hint: "a line that’s meant for a mirror" },
  turner: { points: 10, why: "for being here twice at once", hint: "three turns should do it" },
} as const;
export type Egg = keyof typeof EGGS;
/** Two of them live out in the margins, and there's only a margin on a wide screen. */
export const within = () => (Object.keys(EGGS) as Egg[]).filter((e) => (innerWidth >= 1330 || (e !== "map" && e !== "decree")) && (innerWidth >= 900 || e !== "tag") && (innerWidth >= 700 || (e !== "nargle" && e !== "sock" && e !== "remembrall")));

type State = { found: Egg[]; house: House | null; nox: boolean; sound: boolean; note: { egg: Egg; n: number } | null };
export let state: State = { found: [], house: null, nox: false, sound: false, note: null };
const ears = new Set<() => void>();
export const set = (next: Partial<State>) => {
  state = { ...state, ...next };
  ears.forEach((f) => f());
};
export const useEggs = () => useSyncExternalStore((f) => (ears.add(f), () => void ears.delete(f)), () => state);

/** Somebody's found something. Points are only given the once. */
export function find(egg: Egg) {
  if (state.found.includes(egg)) return;
  set({ found: [...state.found, egg], note: { egg, n: Date.now() } });
}
export const points = (found: readonly Egg[]) => found.reduce((n, e) => n + EGGS[e].points, 0);
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ------------------------------------------------------------------- small noises */

/** A struck note: glass, a gem, a nail. */
export function ping(freq: number, loud = 0.03, long = 0.35, type: OscillatorType = "sine") {
  if (!state.sound) return;
  const ctx = sfx();
  if (!ctx) return;
  const t = ctx.currentTime + 0.005;
  for (const [m, v] of [[1, 1], [2.76, 0.32], [5.4, 0.12]]) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq * m;
    g.gain.setValueAtTime(loud * v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + long / m ** 0.5);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + long + 0.05);
  }
}
/** A bit of hiss: paper, snow, steam. */
export function hush(freq: number, loud = 0.05, long = 0.2, wait = 0) {
  if (!state.sound) return;
  const ctx = sfx();
  if (!ctx) return;
  const t = ctx.currentTime + 0.01 + wait;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * long, ctx.sampleRate);
  const d = buffer.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const s = ctx.createBufferSource();
  s.buffer = buffer;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = freq;
  f.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.value = loud;
  s.connect(f).connect(g).connect(ctx.destination);
  s.start(t);
}

/** Runs while it can be seen, and not otherwise. */
export function loop(el: Element, frame: (t: number, dt: number) => boolean | void) {
  let raf = 0;
  let last = 0;
  let seen = false;
  const step = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.04, (now - last) / 1000) : 0.016;
    last = now;
    if (frame(now, dt) !== false && seen) raf = requestAnimationFrame(step);
    else last = 0;
  };
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen) raf ||= requestAnimationFrame(step);
  });
  let over = false;
  void curtain.then(() => over || io.observe(el));
  return {
    wake: () => {
      if (seen) raf ||= requestAnimationFrame(step);
    },
    stop: () => {
      over = true;
      io.disconnect();
      seen = false;
      cancelAnimationFrame(raf);
    },
  };
}
