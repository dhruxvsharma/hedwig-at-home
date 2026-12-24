import { line } from "@/eve/eve";
import { Fragment, useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { fallNight, type Night } from "./night";
import bank from "../assets/owls/bank.webp";
import books from "../assets/owls/books.webp";
import booksDark from "../assets/owls/books-dark.webp";
import booksSmall from "../assets/owls/books-small.webp";
import booksSmallDark from "../assets/owls/books-small-dark.webp";
import castle from "../assets/owls/castle.webp";
import castleDark from "../assets/owls/castle-dark.webp";
import edge from "../assets/owls/edge.webp";
import fir from "../assets/owls/fir.webp";
import slope from "../assets/owls/slope.webp";
import sky from "../assets/owls/sky.webp";
import tree from "../assets/owls/tree.webp";
import walker from "../assets/owls/walker.webp";
import wood from "../assets/owls/wood.webp";
import "@fontsource/libre-caslon-text/400-italic.css";

const fetched = (list: string[]) =>
  Promise.all(
    list.map((src) => {
      const img = new Image();
      img.src = src;
      return img.decode().catch(() => {});
    }),
  );
/** On a phone the lantern's had to budge up behind the books. */
const NARROW = "(max-width: 700px)";
const narrow = () => matchMedia(NARROW).matches;
/** Worth starting on before anyone's actually pressed the button. */
export const unroll = () => Promise.all([fetched([sky, castle, wood, fir, slope, narrow() ? booksSmall : books]), document.fonts.load('700 100px "Almendra"').catch(() => {})]);

/** The painting, back to front, and how much each piece hangs back when you scroll past it. */
const LAYERS = [
  { name: "sky", src: sky, far: 0.42 },
  { name: "castle", src: castle, dark: castleDark, far: 0.26 },
  { name: "wood", src: wood, far: 0.17 },
  { name: "fir", src: fir, far: -0.05 },
  { name: "bank", src: slope, far: 0 },
  { name: "books", src: books, small: booksSmall, dark: booksDark, smallDark: booksSmallDark, far: 0 },
];

function Sized({ src, small, className }: { src: string; small?: string; className?: string }) {
  if (!small) return <img src={src} alt="" className={className} />;
  return (
    <picture>
      <source media={NARROW} srcSet={small} />
      <img src={src} alt="" className={className} />
    </picture>
  );
}

/** A winter's night to put a letter down in, and the few things in it that answer back. */
export function Winter({ hero, phase }: { hero: RefObject<HTMLElement | null>; phase: string }) {
  const scene = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const lamp = useRef<HTMLButtonElement>(null);
  const night = useRef<Night | null>(null);
  const [won, setWon] = useState<{ x: number; y: number; n: number } | null>(null);
  const [hung, setHung] = useState(false);
  const [out, setOut] = useState(false);
  // The unlit versions aren't fetched until somebody wants the lights off.
  const [spare, setSpare] = useState(false);

  const douse = useCallback(async (to: boolean) => {
    if (to) {
      await fetched([castleDark, narrow() ? booksSmallDark : booksDark]);
      setSpare(true);
    }
    setOut(to);
    night.current?.lamp(!to);
  }, []);

  useEffect(() => {
    let gone = false;
    unroll().then(() => gone || setHung(true));
    // A canvas of its own each time, so the old one can be handed straight back.
    const canvas = document.createElement("canvas");
    host.current!.append(canvas);
    night.current = fallNight(canvas, {
      hero: hero.current!,
      lantern: lamp.current!,
      layers: [...scene.current!.querySelectorAll<HTMLElement>("[data-far]")],
      caught: (x, y) => setWon({ x, y, n: Date.now() }),
    });
    return () => {
      gone = true;
      night.current?.stop();
      canvas.getContext("webgl2")?.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, [hero]);

  // An owl leaving is a draught.
  useEffect(() => {
    if (phase === "away") night.current?.gust(90);
    if (phase === "returning") night.current?.gust(-60);
  }, [phase]);

  useEffect(() => {
    let typed = "";
    const key = (e: KeyboardEvent) => {
      if (e.key.length !== 1 || e.ctrlKey || e.metaKey) return;
      typed = (typed + e.key.toLowerCase()).slice(-16);
      if (typed.endsWith("nox")) douse(true);
      if (typed.endsWith("lumos")) douse(false);
      if (typed.replace(/ /g, "").endsWith("expectopatronum")) night.current?.expecto();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [douse]);

  useEffect(() => {
    if (!won) return;
    const done = window.setTimeout(() => setWon(null), 3200);
    return () => clearTimeout(done);
  }, [won]);

  return (
    <>
      <div ref={scene} aria-hidden className="owls-scene" data-hung={hung || undefined} data-out={out || undefined}>
        {LAYERS.map((l) => (
          <Fragment key={l.name}>
            {l.name === "bank" && <div className="owls-ground" />}
            <div data-far={l.far} className={`owls-layer is-${l.name}`}>
              {spare && l.dark && <Sized src={l.dark} small={l.smallDark} />}
              <Sized src={l.src} small={l.small} className={l.dark && "lit"} />
            </div>
          </Fragment>
        ))}
      </div>
      <div ref={host} aria-hidden className="owls-night" />
      <button ref={lamp} type="button" className="owls-lantern" data-out={out || !hung || undefined} aria-pressed={!out} aria-label="Lantern" onClick={() => douse(!out)} />
      <p role="status" className="sr-only">
        {won && "You caught it. A hundred and fifty points."}
      </p>
      {won && (
        <p key={won.n} aria-hidden className="owls-points" style={{ left: Math.max(90, Math.min(innerWidth - 90, won.x)), top: won.y }}>
          150 points
        </p>
      )}
    </>
  );
}

/** The last page of the book. Somebody has volunteered to fetch another tree. */
export function Closing() {
  const box = useRef<HTMLDivElement>(null);
  const [here, setHere] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setHere(true), { threshold: 0.45 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={box} aria-hidden className="owls-closing" data-here={here || undefined}>
      <img src={sky} alt="" className="is-sky" loading="lazy" />
      <img src={wood} alt="" className="is-wood" loading="lazy" />
      <img src={bank} alt="" className="is-bank" loading="lazy" />
      <div className="is-glow" />
      <div className="is-warmth" />
      <img src={tree} alt="" className="is-tree" loading="lazy" />
      <div className="is-haul">
        <div className="is-drag" />
        <img src={walker} alt="" loading="lazy" />
      </div>
      <img src={edge} alt="" className="is-edge" />
    </div>
  );
}

const ruffle = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Somebody's mother knitted this. Four gold, two red, four gold, and red until you’re tired of it. */
export function knit(wools = [["#7d1c22", "#a8363a", "#4a0d12"], ["#b98324", "#e0b052", "#744c10"]]) {
  const W = 9;
  const H = 8;
  const rows = 4;
  const pattern = [9, 4, 2, 4, 9].flatMap((n, i) => Array<number>(n).fill(i % 2));
  const k = 2;
  const canvas = document.createElement("canvas");
  canvas.width = pattern.length * W * k;
  canvas.height = rows * H * k;
  const c = canvas.getContext("2d")!;
  c.scale(k, k);
  c.fillStyle = "#160507";
  c.fillRect(0, 0, 999, 99);
  // Lying on its side, so the stitches run along it.
  pattern.forEach((which, i) => {
    for (let j = -1; j <= rows; j++)
      for (const side of [-1, 1]) {
        const [mid, hi, lo] = wools[which];
        const wob = ruffle(i, j * 2 + side) - 0.5;
        c.save();
        c.translate(i * W + W / 2 + wob * 0.5, j * H + H / 2 + side * H * 0.25);
        c.rotate(side * 0.5 + wob * 0.12);
        const g = c.createLinearGradient(0, -2.6, 0, 2.6);
        g.addColorStop(0, hi);
        g.addColorStop(0.5, mid);
        g.addColorStop(1, lo);
        c.fillStyle = g;
        c.beginPath();
        c.ellipse(0, 0, W * 0.64, H * 0.29, 0, 0, 7);
        c.fill();
        // Two-ply, and a bit hairy.
        c.lineWidth = 0.35;
        for (let f = 0; f < 5; f++) {
          const y = (f - 2) * 0.8;
          c.strokeStyle = f % 2 ? "rgb(255 225 190 / 0.2)" : "rgb(0 0 0 / 0.26)";
          c.beginPath();
          c.moveTo(-W * 0.5, y + 0.9);
          c.quadraticCurveTo(0, y + (ruffle(i + f, j) - 0.5), W * 0.5, y - 0.9);
          c.stroke();
        }
        c.restore();
      }
  });
  return `url(${canvas.toDataURL()})`;
}

/** The end of a scarf. */
function fringe() {
  const canvas = document.createElement("canvas");
  canvas.width = 60;
  canvas.height = 80;
  const c = canvas.getContext("2d")!;
  c.scale(2, 2);
  c.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const y = 6 + i * 3.4;
    for (let f = 0; f < 5; f++) {
      const r = ruffle(i, f) - 0.5;
      c.strokeStyle = ["#5a1217", "#7d1c22", "#a8363a", "#8a2229", "#430b10"][f];
      c.lineWidth = 0.95;
      c.beginPath();
      c.moveTo(30, y + (f - 2) * 0.55);
      c.bezierCurveTo(21, y + (f - 2) * 0.35, 14, y + 1.6 + r * 2, 5 + ruffle(f, i) * 6, y + 2.4 + (f - 2) * 0.75 + r * 2.4);
      c.stroke();
    }
    c.fillStyle = "#6a161c";
    c.beginPath();
    c.ellipse(26.5, y, 1.7, 2, 0, 0, 7);
    c.fill();
  }
  return `url(${canvas.toDataURL()})`;
}

/** Snow that's had time to settle: a strip that repeats, to lie along the top of things. */
function drift() {
  const w = 720;
  const h = 20;
  const k = 2;
  const canvas = document.createElement("canvas");
  canvas.width = w * k;
  canvas.height = h * k;
  const c = canvas.getContext("2d")!;
  const px = c.createImageData(w * k, h * k);
  const bumps = [
    [2, 1.7, 1.3],
    [5, 1.3, 4.1],
    [11, 0.8, 0.4],
    [23, 0.4, 2.2],
    [61, 0.18, 5],
  ];
  for (let x = 0; x < w * k; x++) {
    const a = (x / (w * k)) * Math.PI * 2;
    const top = 8 - bumps.reduce((s, [n, m, p]) => s + m * Math.sin(a * n + p), 0);
    // It hangs over the edge a little where it's deepest.
    const foot = 16.4 + Math.max(0, 8 - top) * 0.32 + 0.35 * Math.sin(a * 9 + 1);
    for (let y = 0; y < h * k; y++) {
      const v = y / k;
      const cover = Math.max(0, Math.min(1, (v - top) * 1.6)) * Math.max(0, Math.min(1, (foot - v) * 1.6));
      const deep = Math.max(0, Math.min(1, (v - top) / (foot - top)));
      const grain = (ruffle(x, y) - 0.5) * 9;
      const light = 1 - deep ** 1.7 * 0.2;
      const i = (y * w * k + x) * 4;
      px.data[i] = 247 * light + grain;
      px.data[i + 1] = 249 * light + 3 + grain;
      px.data[i + 2] = 247 * light + 8 + grain;
      px.data[i + 3] = cover * 255;
    }
  }
  c.putImageData(px, 0, 0);
  return `url(${canvas.toDataURL()})`;
}

/** Made once, the first time they're wanted. */
let made = false;
export function useWool() {
  useEffect(() => {
    if (made) return;
    made = true;
    // None of it's on the first screen, so none of it holds that up.
    const make: [string, () => string][] = [["--drift", drift], ["--knit", knit], ["--fringe", fringe]];
    for (const [name, how] of make) line(() => {
      const root = document.documentElement.style;
      // Once you've been sorted, the wool's already yours.
      if (!root.getPropertyValue(name)) root.setProperty(name, how());
    });
  }, []);
}
