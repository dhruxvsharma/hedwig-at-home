import "./fold.css";
import map from "./map.webp";
import { rest, settled } from "@/eve/eve";
import { hush } from "@/eve/store";

/* You don't just switch it over. There's a map, and you've got to say the words to it. */

const WORDS = { up: "I solemnly swear that I am up to no good", done: "Mischief managed" };
let art: Promise<HTMLImageElement> | null = null;
/** Worth having out before anybody asks for it. */
export const fetchMap = () => {
  art ??= new Promise((ok, no) => {
    const im = new Image();
    im.src = map;
    im.decode().then(() => ok(im), no);
  });
  return art;
};

const sat = (v: number) => Math.max(0, Math.min(1, v));
const soft = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const land = (t: number) => 1 - (1 - t) ** 4;
let busy = false;

/** Out of the button, open over everything, and once you can't see the page it's a different page. Then it folds itself up again. */
export async function fold(to: boolean, from: Element | null, turn: () => void) {
  if (busy) return;
  busy = true;
  const im = await Promise.race([fetchMap(), new Promise<null>((r) => setTimeout(r, 900, null))]).catch(() => null);
  if (!im) {
    turn();
    busy = false;
    return;
  }
  const [W, H] = [document.documentElement.clientWidth + 6, innerHeight + 6];
  const n = W < 640 ? 4 : W < 1100 ? 6 : 8;
  const wide = W / n;
  const root = document.createElement("div");
  root.className = "fold";
  root.setAttribute("role", "status");
  root.setAttribute("aria-label", to ? WORDS.up : WORDS.done);
  const big = Math.max(W / im.width, H / im.height);
  const [bw, bh] = [im.width * big, im.height * big];
  const sheet = document.createElement("div");
  sheet.className = "fold-sheet";
  Object.assign(sheet.style, { width: `${W}px`, height: `${H}px` });
  const leaves = Array.from({ length: n }, (_, i) => {
    const el = document.createElement("div");
    el.className = "fold-leaf";
    Object.assign(el.style, { width: `${wide + 0.6}px`, backgroundImage: `url(${map})`, backgroundSize: `${bw}px ${bh}px`, backgroundPosition: `${(W - bw) / 2 - i * wide}px ${(H - bh) / 2}px` });
    const dark = document.createElement("i");
    dark.className = i % 2 ? "is-far" : "is-near";
    const crease = document.createElement("b");
    crease.className = i % 2 ? "is-up" : "is-down";
    el.append(dark, crease);
    sheet.append(el);
    return { el, dark };
  });
  const ink = document.createElement("p");
  ink.className = "fold-ink";
  ink.setAttribute("aria-hidden", "true");
  const words = (to ? WORDS.up : WORDS.done).split(" ");
  const letters: HTMLElement[] = [];
  words.forEach((w, i) => {
    const word = document.createElement("span");
    for (const ch of w) {
      const s = document.createElement("i");
      s.textContent = ch;
      word.append(s);
      letters.push(s);
    }
    ink.append(word, i < words.length - 1 ? " " : "");
  });
  if (!to) ink.dataset.done = "";
  const shade = document.createElement("div");
  shade.className = "fold-shade";
  root.append(shade, sheet, ink);
  document.body.append(root);

  /** `open` is how flat it is, and `out` is how far it's come from the button. */
  const pose = (open: number, out: number) => {
    const b = from?.isConnected ? from.getBoundingClientRect() : { left: W - 80, top: 20, width: 20, height: 20 };
    const [x, y] = [b.left + b.width / 2 - W / 2 + 3, b.top + b.height / 2 - H / 2 + 3];
    const a = (1 - open) * 1.49;
    const [cos, sin] = [Math.cos(a), Math.sin(a)];
    const k = 0.045 + 0.955 * out;
    sheet.style.transform = `translate3d(${x * (1 - out)}px, ${y * (1 - out) - Math.sin(out * Math.PI) * 26}px, 0) rotate(${(1 - out) * -9}deg) scale(${k})`;
    const span = n * wide * cos;
    leaves.forEach(({ el, dark }, i) => {
      const left = (W - span) / 2 + i * wide * cos;
      el.style.transform = `translate3d(${left}px, 0, ${i % 2 ? -wide * sin : 0}px) rotateY(${i % 2 ? -a : a}rad)`;
      dark.style.opacity = `${Math.min(1, sin * 1.15)}`;
    });
    shade.style.opacity = `${sat(out * 1.2) * 0.62}`;
  };
  const play = (ms: number, frame: (t: number) => void) =>
    new Promise<void>((done) => {
      const start = performance.now();
      const step = () => {
        const t = sat((performance.now() - start) / ms);
        frame(t);
        if (t < 1) requestAnimationFrame(step);
        else done();
      };
      step();
      // Nobody's watching, so there aren't any frames.
      setTimeout(done, ms + 400);
    });
  const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

  try {
    hush(2400, 0.05, 0.4);
    hush(1500, 0.07, 0.5, 0.3);
    // It's got one leaf open before it's all the way here.
    await play(860, (t) => pose(soft(sat((t - 0.22) / 0.78)), land(sat(t / 0.62))));
    const each = to ? 19 : 34;
    letters.forEach((s, i) => s.animate([{ opacity: 0, transform: "translateY(2px)" }, { opacity: 1, transform: "none" }], { duration: 260, delay: i * each, fill: "both", easing: "ease-out" }));
    const written = wait(letters.length * each + 420);
    await wait(60);
    rest(false);
    turn();
    await written;
    // If the new page hasn't got its first screen drawn yet, it gets a moment. Not a long one.
    await settled(1500);
    rest(true);
    ink.animate([{ opacity: 1, filter: "blur(0)" }, { opacity: 0, filter: "blur(3px)" }], { duration: 240, fill: "forwards", easing: "ease-in" });
    await wait(130);
    hush(1500, 0.07, 0.45);
    hush(2600, 0.05, 0.3, 0.45);
    await play(820, (t) => pose(1 - soft(sat(t / 0.7)), 1 - soft(sat((t - 0.34) / 0.66))));
  } finally {
    rest(false);
    root.remove();
    busy = false;
  }
}
