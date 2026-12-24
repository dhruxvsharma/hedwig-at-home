import { calm } from "./eve/store";

/* A drop of light, about as thick as honey. Its two ends go separately: the one in front sets off, the other hangs on to where
   it was, and it draws out thin between them till that one lets go. Whatever's under it is lit, and only what's under it.

   It's painted by hand on a small canvas that the graphics card has nothing to do with. Cut out of the page instead, it made
   the card stop and think the first time it went anywhere, and everything had to be styled again for every frame. */

/** How big round it is. */
const R = 17;
const GIT = "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z";

/** `goal` comes round to `to` instead of jumping there, so nothing ever sets off with a jerk. */
type S = { at: number; v: number; to: number; goal: number };
const s = (at = 0): S => ({ at, v: 0, to: at, goal: at });
const put = (o: S, at: number) => Object.assign(o, { at, goal: at, v: 0 });
const step = (o: S, k: number, z: number, h: number, ease = 0.02) => {
  o.goal += (o.to - o.goal) * (1 - Math.exp(-h / ease));
  o.v += ((o.goal - o.at) * k - o.v * 2 * z * Math.sqrt(k)) * h;
  o.at += o.v * h;
};
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

type Parts = { row: HTMLElement; canvas: HTMLCanvasElement; spill: HTMLElement; tag: HTMLElement };
type Tool = { x: number; kind: "sound" | "light" | "git"; bits: Element[] };

export class Drop {
  private left = s();
  private right = s();
  /** Half as long as it is when it's sat still. Any longer than that and it's being pulled. */
  private rest = s();
  private fat = s();
  private y = s();
  private tag = s();
  private sway = s();
  /** Which way it's going: 1 is right. It comes round, too, if you change your mind. */
  private way = s(1);
  private under: HTMLElement | null = null;
  private lean = 0;
  private home = 0;
  private half = 0;
  private raf = 0;
  private last = 0;
  private busy = 0;
  private shown = false;
  private box = { x: 0, y: 0, w: 0, h: 46 };
  private dpr = 1;
  private tools: Tool[] = [];
  private word = { text: "", x: 0, y: 0, font: "", gap: "0px", caret: 0 };
  private git = new Path2D(GIT);
  private c: CanvasRenderingContext2D;
  private all = [this.left, this.right, this.rest, this.fat, this.y, this.tag, this.sway, this.way];
  constructor(private el: Parts) {
    this.c = el.canvas.getContext("2d", { willReadFrequently: true })!;
  }

  /** Where everything is. It's only looked at when something's moved, never in the middle of a frame. */
  private measure() {
    const { row, canvas } = this.el;
    const b = row.getBoundingClientRect();
    this.box = { x: b.left, y: b.top, w: b.width, h: b.height };
    const dpr = (this.dpr = Math.max(1, window.devicePixelRatio || 1));
    const [w, h] = [Math.ceil(b.width * dpr), Math.ceil(b.height * dpr)];
    if (canvas.width !== w || canvas.height !== h) {
      Object.assign(canvas, { width: w, height: h });
      // One of its dots to one of the screen's, or the words go soft.
      Object.assign(canvas.style, { width: `${w / dpr}px`, height: `${h / dpr}px` });
    }
    this.tools = [...row.querySelectorAll<HTMLElement>(".bar-tool")].map((t, i) => {
      const a = t.getBoundingClientRect();
      return { x: a.left - b.left + a.width / 2, kind: (["sound", "light", "git"] as const)[i], bits: [...t.querySelectorAll(i ? ".is-disc, .is-bite, g" : "rect")] };
    });
    const [name, caret] = [row.querySelector<HTMLElement>(".bar-roll > span")!, row.querySelector(".bar-name svg")!.getBoundingClientRect()];
    const [a, look] = [name.getBoundingClientRect(), getComputedStyle(name)];
    this.word = { text: name.textContent!, x: a.left - b.left, y: a.top - b.top + a.height / 2, font: `${look.fontWeight} ${look.fontSize} ${look.fontFamily}`, gap: look.letterSpacing === "normal" ? "0px" : look.letterSpacing, caret: caret.width ? caret.left - b.left + caret.width / 2 : -99 };
  }
  /** Where it ought to be for this one. The birds have got a light of their own, so it runs in at their door and joins it. */
  private aim() {
    const a = this.under!.getBoundingClientRect();
    const birds = this.under!.classList.contains("bar-birds");
    const mid = a.left - this.box.x + a.width / 2;
    this.home = birds ? a.left - this.box.x + 12 : mid;
    this.half = birds || a.width < 60 ? 0 : a.width / 2 - R;
    this.rest.to = this.half;
    this.fat.to = birds ? 0 : 1;
    this.tag.to = mid;
    this.send();
  }
  private send() {
    this.left.to = this.home + this.lean - this.half;
    this.right.to = this.home + this.lean + this.half;
  }
  reach(el: HTMLElement, from?: number) {
    const fresh = !this.under && this.fat.at < 0.3;
    this.under = el;
    this.lean = 0;
    this.measure();
    const was = (this.left.to + this.right.to) / 2;
    const still = Math.abs(this.right.at - this.left.at - this.rest.at * 2) < 10;
    this.aim();
    if (fresh) {
      // It wells up from under the cursor, or right where it's wanted if there isn't one.
      const x = from === undefined || !this.fat.to ? this.home : clamp(from - this.box.x, this.home - this.half - 8, this.home + this.half + 8);
      put(this.left, mix(x, this.left.to, 0.5));
      put(this.right, mix(x, this.right.to, 0.5));
      put(this.rest, this.rest.to * 0.5);
      put(this.tag, this.tag.to);
      put(this.y, 0);
    } else if (Math.abs(this.home - was) > 1) {
      this.way.to = Math.sign(this.home - was);
      // Sat still it hasn't got a front, so whichever end's nearer is it, from the start.
      if (still) put(this.way, this.way.to);
    }
    this.run();
  }
  /** It leans after the cursor a bit before it goes. */
  follow(x: number, y: number) {
    if (!this.under) return;
    this.lean = clamp((x - this.box.x - this.home) * 0.2, -4, 4);
    this.y.to = clamp((y - this.box.y - this.box.h / 2) * 0.12, -2, 2);
    this.send();
    this.run();
  }
  leave() {
    this.under = null;
    this.fat.to = this.y.to = 0;
    this.run();
  }
  press(down: boolean) {
    if (!this.under || !this.fat.to) return;
    this.fat.to = down ? 0.88 : 1;
    this.run();
  }
  /** The bar's changed size under it, so it's carried along. */
  carry() {
    if (!this.under) return;
    const [was, tag] = [this.home, this.tag.to];
    this.measure();
    this.aim();
    for (const o of [this.left, this.right]) (o.at += this.home - was), (o.goal += this.home - was);
    this.tag.at += this.tag.to - tag;
    this.tag.goal += this.tag.to - tag;
    this.run();
  }
  /** Something it's sat on has changed, and it'll take a moment to finish. */
  look() {
    if (!this.under) return;
    this.measure();
    this.run();
  }
  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  private run() {
    this.busy = performance.now() + 700;
    if (this.raf) return;
    this.last = 0;
    this.raf = requestAnimationFrame(this.frame);
  }
  private frame = (now: number) => {
    // If the page is slow it takes a little longer about it. It doesn't jump.
    let dt = this.last ? Math.min(0.05, Math.max(0, (now - this.last) / 1000)) : 0.008;
    this.last = now;
    if (calm()) this.all.forEach((o) => put(o, o.to));
    else
      for (; dt > 1e-6; dt -= 0.004) {
        const h = Math.min(dt, 0.004);
        step(this.way, 500, 1, h, 0.01);
        const go = clamp((this.way.at + 1) / 2, 0, 1);
        step(this.right, mix(150, 540, go), mix(1, 0.88, go), h);
        step(this.left, mix(540, 150, go), mix(0.88, 1, go), h);
        step(this.rest, 170, 1, h);
        step(this.fat, 340, this.fat.to ? 0.78 : 1, h, 0.012);
        step(this.y, 180, 1, h);
        step(this.tag, 260, 0.95, h);
        // The label hangs off it, so it swings.
        this.sway.to = clamp(this.tag.v * -0.01, -4, 4);
        step(this.sway, 220, 0.62, h);
      }
    const moving = this.all.some((o) => Math.abs(o.v) > 0.05 || Math.abs(o.to - o.at) > 0.01);
    if (!moving) this.all.forEach((o) => put(o, o.to));
    this.show();
    // The bars go on going up and down for as long as you're on them.
    const humming = this.under?.matches('[aria-pressed="true"]') && !calm();
    this.raf = moving || humming || (this.under && now < this.busy) ? requestAnimationFrame(this.frame) : 0;
  };

  private show() {
    const { tag, spill, canvas } = this.el;
    const fat = Math.max(0, this.fat.at);
    const [l, r] = [Math.min(this.left.at, this.right.at), Math.max(this.left.at, this.right.at)];
    tag.style.transform = `translate(${this.tag.at.toFixed(2)}px) translateX(-50%) rotate(${this.sway.at.toFixed(2)}deg)`;
    spill.style.transform = `translate(${((l + r) / 2).toFixed(2)}px) scaleX(${((r - l + 2 * R + 44) / 100).toFixed(3)})`;
    spill.style.opacity = Math.min(1, fat).toFixed(3);
    const c = this.c;
    const { dpr } = this;
    if (this.shown) {
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, canvas.width, canvas.height);
    }
    this.shown = fat > 0.04;
    if (!this.shown) return;
    const look = getComputedStyle(this.el.row);
    const ink = look.getPropertyValue("--by");
    const cy = this.box.h / 2;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.save();
    this.outline(l, r, cy + this.y.at, fat);
    const g = c.createLinearGradient(0, cy - R, 0, cy + R);
    g.addColorStop(0, look.getPropertyValue("--drop-a"));
    g.addColorStop(1, look.getPropertyValue("--drop-b"));
    c.fillStyle = g;
    c.fill();
    c.clip();
    c.fillStyle = c.strokeStyle = ink;
    const [from, to] = [l - R - 12, r + R + 12];
    for (const t of this.tools) if (t.x > from && t.x < to) this.tool(t, cy);
    const w = this.word;
    if (from < w.caret + 6) {
      c.font = w.font;
      c.letterSpacing = w.gap;
      c.textBaseline = "alphabetic";
      const m = c.measureText(w.text);
      c.fillText(w.text, w.x, w.y + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
      c.lineWidth = 1.4;
      c.lineCap = c.lineJoin = "round";
      const up = this.el.row.parentElement!.hasAttribute("data-open") ? -1 : 1;
      c.beginPath();
      c.moveTo(w.caret - 3, cy - 1.5 * up);
      c.lineTo(w.caret, cy + 1.5 * up);
      c.lineTo(w.caret + 3, cy - 1.5 * up);
      c.stroke();
    }
    c.restore();
  }

  /** The same icon as is on the page, doing whatever that one's doing at the moment. */
  private tool({ x, kind, bits }: Tool, cy: number) {
    const c = this.c;
    c.save();
    c.translate(x, cy);
    const by = 17 * 1.1;
    if (kind === "git") {
      c.scale(by / 16, by / 16);
      c.translate(-8, -8);
      c.fill(this.git);
      return c.restore();
    }
    c.scale(by / 18, by / 18);
    const now = (el: Element) => new DOMMatrix(getComputedStyle(el).transform);
    if (kind === "sound")
      bits.forEach((b, i) => {
        const tall = 12 * now(b).d;
        c.beginPath();
        c.roundRect(-6.25 + i * 3.5, -tall / 2, 2, tall, Math.min(1, tall / 2));
        c.fill();
      });
    else {
      const [disc, bite, rays] = ["is-disc", "is-bite", ""].map((n) => bits.find((b) => (n ? b.classList.contains(n) : b.tagName === "g"))!);
      const [size, off, turn] = [now(disc).a, now(bite), now(rays)];
      c.save();
      c.beginPath();
      c.rect(-9, -9, 18, 18);
      // The bite's cut out in the disc's own measure.
      c.arc((3.4 + off.e) * size, (-3.3 + off.f) * size, 5.4 * size, 0, Math.PI * 2);
      c.clip("evenodd");
      c.beginPath();
      c.arc(0, 0, 6.6 * size, 0, Math.PI * 2);
      c.fill();
      c.restore();
      const seen = +getComputedStyle(rays).opacity;
      if (seen > 0.01) {
        c.globalAlpha = seen;
        c.transform(turn.a, turn.b, turn.c, turn.d, 0, 0);
        for (let i = 0; i < 8; i++) {
          c.beginPath();
          c.roundRect(-0.75, -8.4, 1.5, 2.7, 0.75);
          c.fill();
          c.rotate(Math.PI / 4);
        }
      }
    }
    c.restore();
  }

  /** Round at both ends and drawn in between them, all in the one curve. */
  private outline(l: number, r: number, cy: number, fat: number) {
    const c = this.c;
    const long = Math.max(0, r - l - this.rest.at * 2);
    const soft = (t: number) => t * t * (3 - 2 * t);
    const far = soft(clamp(long / 70, 0, 1));
    const go = clamp((this.way.at + 1) / 2, 0, 1);
    // There's only so much of it. Most of it's gone on ahead.
    const [front, back] = [R * fat * (1 - 0.08 * far), R * fat * (1 - 0.42 * far)];
    const [rl, rr] = [mix(front, back, go), mix(back, front, go)];
    // Only a long pull thins it in the middle. A short one just makes an egg of it.
    const waist = 0.52 * soft(clamp((long - 16) / 46, 0, 1));
    const pts: [number, number][] = [];
    // The ends are round, and the middle leaves each of them dead level, so there's nowhere for it to crease.
    const [CAP, MID] = [16, 40];
    for (let i = 0; i <= CAP; i++) {
      const t = ((Math.PI / 2) * i) / CAP;
      pts.push([l - rl * Math.cos(t), rl * Math.sin(t)]);
    }
    for (let i = 1; i < MID && r - l > 0.5; i++) {
      const u = i / MID;
      pts.push([mix(l, r, u), mix(rl, rr, soft(u)) * (1 - waist * Math.sin(Math.PI * u) ** 2)]);
    }
    for (let i = CAP; i >= 0; i--) {
      const t = ((Math.PI / 2) * i) / CAP;
      pts.push([r + rr * Math.cos(t), rr * Math.sin(t)]);
    }
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, cy - y) : c.moveTo(x, cy - y)));
    for (let i = pts.length - 1; i >= 0; i--) c.lineTo(pts[i][0], cy + pts[i][1]);
    c.closePath();
  }
}
