import { useEffect, useRef, useState } from "react";
import { Ink } from "./diary";
import { hash, useCanvas } from "./eve";
import { paper, pressed } from "./paper";
import { find, hush } from "./store";

const NAMES = ["Blood", "Price", "Baked", "Asleep", "Term", "Time", "Price"];
const SCRATCHES = ["M2 11 C22 4 40 15 60 7 S88 13 98 6 M4 14 C30 8 54 17 97 10", "M1 8 C20 14 34 4 52 12 S84 5 99 12 M96 6 C64 12 40 9 3 13", "M3 12 L30 6 L42 14 L66 5 L78 13 L98 8"];

/** An old school book, second-hand. It's had a name in the front, and then another one. */
export function Prince() {
  const ref = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState(1);
  const [wait, setWait] = useState(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setWait(false), io.disconnect()), { rootMargin: "0px 0px -18% 0px" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  const [old, now] = [NAMES[at - 1], NAMES[at]];
  // The first time, there's a whole line to be written before anyone gets to cross any of it out.
  const start = at === 1 ? 1500 : 0;
  // The printed bit. Every second-hand book's got one of these in the front.
  const plate = useCanvas((c, W, H) => {
    const pad = 14;
    const [w, h] = [W - pad * 2, H - pad * 2];
    const sheet = paper(w, h, { tone: [238, 224, 190], seed: 23, k: 3, creases: [{ x: w * 0.93, y: h * 0.1, a: 0.9 }], grime: 1.2 });
    const g = sheet.getContext("2d")!;
    g.setTransform(3, 0, 0, 3, 0, 0);
    pressed(g, w, h, 0.55, 5, (p) => {
      p.strokeStyle = p.fillStyle = "#4d2320";
      p.lineWidth = 1.5;
      p.strokeRect(7, 7, w - 14, h - 14);
      p.lineWidth = 0.6;
      p.strokeRect(10, 10, w - 20, h - 20);
      for (const [x, y] of [[8.5, 8.5], [w - 8.5, 8.5], [8.5, h - 8.5], [w - 8.5, h - 8.5]]) {
        p.save();
        p.translate(x, y);
        p.rotate(Math.PI / 4);
        p.fillRect(-3, -3, 6, 6);
        p.restore();
      }
      p.textAlign = "center";
      p.font = '15.5px "Fell SC"';
      p.letterSpacing = "0.4px";
      p.fillText("This book is the property of", w / 2, 29);
      p.fillRect(26, h - 27, w - 52, 0.6);
      p.font = 'italic 12px "Fell"';
      p.letterSpacing = "0.2px";
      p.fillText("if found, please don’t read the margins", w / 2, h - 15.5);
    });
    // Stuck in by hand, and one corner's coming away.
    c.translate(pad, pad);
    const edge = new Path2D();
    for (let i = 0; i <= 60; i++) edge.lineTo((i / 60) * w, hash(i, 1) * 0.7);
    for (let i = 0; i <= 30; i++) edge.lineTo(w - hash(i, 2) * 0.7, (i / 30) * h);
    for (let i = 60; i >= 0; i--) edge.lineTo((i / 60) * w, h - hash(i, 3) * 0.7);
    for (let i = 30; i >= 0; i--) edge.lineTo(hash(i, 4) * 0.7, (i / 30) * h);
    c.save();
    c.shadowColor = "rgb(0 0 0 / 0.55)";
    c.shadowBlur = 9 * (c.canvas.width / W);
    c.shadowOffsetY = 4 * (c.canvas.width / W);
    c.fillStyle = "#e6d6ae";
    c.fill(edge);
    c.restore();
    c.save();
    c.clip(edge);
    c.drawImage(sheet, 0, 0, w, h);
    const lift = c.createLinearGradient(w - 30, 0, w, 30);
    lift.addColorStop(0.42, "rgb(80 50 20 / 0)");
    lift.addColorStop(0.5, "rgb(80 50 20 / 0.2)");
    lift.addColorStop(0.56, "rgb(255 250 230 / 0.5)");
    lift.addColorStop(1, "rgb(255 250 230 / 0.1)");
    c.fillStyle = lift;
    c.fillRect(w - 40, 0, 40, 40);
    c.restore();
  });
  return (
    <button
      ref={ref}
      type="button"
      className="eve-prince"
      data-wait={wait || undefined}
      aria-label={`This book is the property of the Half-${now} Prince. Change it`}
      onClick={() => {
        setAt(at + 1 < NAMES.length ? at + 1 : 1);
        for (const ms of [0, 90, 190, 620, 700, 790]) hush(3600, 0.03, 0.08, ms / 1000);
        if (at > 1) find("prince");
      }}
    >
      <canvas ref={plate} aria-hidden />
      <span aria-hidden className="is-hand">
        <Ink text="the Half-" from={300} />
        <span key={at} className="is-name">
          <span className="is-old">{at === 1 ? <Ink text={old} from={750} /> : old}</span>
          <svg className="is-scratch" viewBox="0 0 100 20" preserveAspectRatio="none" style={{ "--at": `${start + 120}ms` } as React.CSSProperties}>
            <path pathLength={1} d={SCRATCHES[at % 3]} vectorEffect="non-scaling-stroke" />
          </svg>
          <span className="is-new">
            <Ink text={now} from={start + 620} />
          </span>
        </span>
        <Ink text=" Prince" from={1000} />
      </span>
    </button>
  );
}
