import { useEffect, useRef, useState } from "react";
import { useCanvas } from "./eve";
import { paper, pressed } from "./paper";
import { Drift } from "./weather";
import { air, calm, find, hush, loop, ping } from "./store";

/* ---------------------------------------------------------------- the mirror line */

/** Carved round the top of a mirror, so it only makes sense from the other side. */
export function Erised() {
  const [seen, setSeen] = useState(false);
  const says = "you already have what you want at home";
  return (
    <button
      type="button"
      className="eve-erised"
      data-seen={seen || undefined}
      aria-label={says}
      onClick={() => {
        setSeen(!seen);
        if (!seen) find("erised");
      }}
    >
      {[...says].map((ch, i) => (
        <span key={i} aria-hidden style={{ "--i": Math.abs(i - says.length / 2) } as React.CSSProperties}>
          {ch === " " ? "\u00a0" : ch}
        </span>
      ))}
    </button>
  );
}

/* ------------------------------------------------------------------ the ticket */

const STUB = 124;
/** Buff card, two inks, a hole bitten out each end of the line you tear along. */
function paintTicket(c: CanvasRenderingContext2D, W: number, H: number) {
  const pad = 14;
  const [w, h] = [W - pad * 2, H - pad * 2];
  const tear = w - STUB;
  c.translate(pad, pad);
  const shape = new Path2D();
  const bite = (x: number, y: number, r: number, from: number, to: number) => shape.arc(x, y, r, from, to, true);
  shape.moveTo(7, 0);
  shape.lineTo(tear - 7, 0);
  bite(tear, 0, 7, Math.PI, 0);
  shape.lineTo(w - 7, 0);
  bite(w, 0, 7, Math.PI, Math.PI / 2);
  shape.lineTo(w, h - 7);
  bite(w, h, 7, -Math.PI / 2, Math.PI);
  shape.lineTo(tear + 7, h);
  bite(tear, h, 7, 0, Math.PI);
  shape.lineTo(7, h);
  bite(0, h, 7, 0, -Math.PI / 2);
  shape.lineTo(0, 7);
  bite(0, 0, 7, Math.PI / 2, 0);
  shape.closePath();
  c.save();
  c.shadowColor = "rgb(0 0 0 / 0.6)";
  c.shadowBlur = 24;
  c.shadowOffsetY = 14;
  c.fillStyle = "#d9c394";
  c.fill(shape);
  c.restore();
  c.save();
  c.clip(shape);
  c.drawImage(paper(w, h, { tone: [240, 221, 176], seed: 12, creases: w > 500 ? [{ x: w * 0.41, y: h / 2, a: 1.545 }] : [] }), 0, 0, w, h);
  c.strokeStyle = "rgb(110 66 22 / 0.4)";
  c.lineWidth = 1;
  c.stroke(shape);
  c.restore();
  pressed(c, w, h, 0.55, 31, (g) => {
    const red = "#93262a";
    const ink = "#3a2517";
    g.strokeStyle = red;
    g.lineWidth = 1.3;
    g.strokeRect(9, 9, tear - 18, h - 18);
    g.lineWidth = 0.5;
    g.strokeRect(11.6, 11.6, tear - 23.2, h - 23.2);
    g.fillStyle = red;
    g.font = '15.5px "Fell SC"';
    g.letterSpacing = "0.6px";
    g.fillText("Owl Post", 23, 31);
    const at = 23 + g.measureText("Owl Post").width + 9;
    g.letterSpacing = "0px";
    g.fillStyle = ink;
    g.font = 'italic 14.5px "Fell"';
    if (tear > 380) {
      g.fillText("one owl, delivered to your components folder", at, 31);
      g.textAlign = "right";
      g.font = '13px "Bona"';
      g.fillStyle = red;
      g.fillText("No. 0934", tear - 23, 31);
      g.textAlign = "left";
    }
    g.fillStyle = ink;
    g.font = 'italic 13px "Fell"';
    g.fillText(tear > 380 ? "Works in any React project. Feathers not included." : "Feathers not included.", 23, h - 19);
    // The line you tear along.
    g.fillStyle = "rgb(58 34 16 / 0.75)";
    for (let y = 12; y < h - 10; y += 4.6) {
      g.beginPath();
      g.arc(tear, y, 0.95, 0, 7);
      g.fill();
    }
    g.strokeStyle = red;
    g.lineWidth = 1.3;
    g.strokeRect(tear + 9, 9, STUB - 18, h - 18);
  });
}
/** What the conductor's nippers take out of it. */
const OWL = "M-5.6 -5.2 L-6.2 -10.4 L-2.6 -7.8 C-1 -8.4 1 -8.4 2.6 -7.8 L6.2 -10.4 L5.6 -5.2 C8 1.6 5.4 8.4 0 8.4 C-5.4 8.4 -8 1.6 -5.6 -5.2 Z";
/** Along the bottom of the stub, and round the corner once it's getting silly. */
const HOLES: [number, number, number][] = [[30, 88, -0.14], [62, 91, 0.1], [94, 87, -0.05], [27, 24, 0.2], [96, 25, -0.2], [62, 21, 0.06]];
const SAID = ["Copied", "Copied", "Again", "Still valid", "All yours", "That’ll do"];

/** You don't get a second ticket. You get the one you've got punched. */
export function Geminio({ text }: { text: string }) {
  const [times, setTimes] = useState(0);
  const [on, setOn] = useState(false);
  const card = useCanvas(paintTicket);
  const box = useRef<HTMLDivElement>(null);
  const air_ = useRef<HTMLCanvasElement>(null);
  const holes = useRef(0);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  /** The bit that comes out. It's the same card, both sides, and it takes its time. */
  const chad = (x: number, y: number, lean: number) => {
    const el = air_.current!;
    const k = 2;
    const [w, h] = [el.offsetWidth, el.offsetHeight];
    [el.width, el.height] = [w * k, h * k];
    const c = el.getContext("2d")!;
    const owl = new Path2D(OWL);
    const bits = [
      { x, y, vx: -16, vy: -46, r: lean, vr: -1.7, tip: 0, vt: 6.4, s: 1, dust: false },
      ...Array.from({ length: 9 }, () => ({ x: x + (Math.random() - 0.5) * 12, y: y + (Math.random() - 0.5) * 14, vx: (Math.random() - 0.5) * 60, vy: -30 - Math.random() * 50, r: 0, vr: 0, tip: 0, vt: 0, s: 0.4 + Math.random() * 0.7, dust: true })),
    ];
    const t0 = performance.now();
    let last = t0;
    const step = (now: number) => {
      const dt = Math.min(0.045, (now - last) / 1000);
      last = now;
      const t = (now - t0) / 1000;
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, w, h);
      for (const b of bits) {
        // Card's light. Flat on, it hangs; edge on, it drops, and slides off sideways while it does.
        const face = Math.abs(Math.cos(b.tip));
        b.vy += (b.dust ? 300 : 640 - b.vy * (1.6 + face * 4)) * dt;
        b.vx += b.dust ? 0 : (Math.sin(b.tip * 2) * 150 + air.wind * 30 - b.vx * 1.5) * dt;
        b.tip += b.vt * dt;
        b.r += b.vr * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        c.save();
        c.globalAlpha = Math.max(0, Math.min(1, b.dust ? 1 - t * 1.6 : (h - 12 - b.y) / 60));
        c.translate(b.x, b.y);
        c.rotate(b.r);
        if (b.dust) {
          c.fillStyle = "#e8d3a2";
          c.fillRect(-b.s, -b.s, b.s * 2, b.s * 1.4);
        } else {
          c.scale(1, Math.max(0.07, face));
          c.shadowColor = "rgb(0 0 0 / 0.5)";
          c.shadowBlur = 8;
          c.shadowOffsetY = 8;
          c.fillStyle = Math.cos(b.tip) > 0 ? "#ead4a0" : "#cfb47c";
          c.fill(owl);
          c.shadowColor = "transparent";
          c.strokeStyle = "rgb(110 66 22 / 0.5)";
          c.lineWidth = 0.7;
          c.stroke(owl);
          if (Math.cos(b.tip) > 0) {
            c.fillStyle = "#3a2517";
            for (const s of [-1, 1]) {
              c.beginPath();
              c.arc(s * 2.6, -2.8, 1.2, 0, 7);
              c.fill();
            }
          }
        }
        c.restore();
      }
      if (t < 4 && bits[0].y < h && el.isConnected) requestAnimationFrame(step);
      else c.clearRect(0, 0, w, h);
    };
    requestAnimationFrame(step);
  };
  const punch = () => {
    const at = HOLES[holes.current++];
    const el = card.current;
    if (!at || !el) return;
    const c = el.getContext("2d")!;
    const k = el.width / el.offsetWidth;
    const [x, y] = [el.offsetWidth - 14 - STUB + at[0], 5 + at[1]];
    const owl = new Path2D(OWL);
    c.save();
    c.setTransform(k, 0, 0, k, 0, 0);
    c.translate(x, y);
    c.rotate(at[2]);
    // The jaws leave a dent round it, and the edge you can see is the thickness of the card.
    c.shadowColor = "rgb(70 36 10 / 0.55)";
    c.shadowBlur = 5 * k;
    c.fillStyle = "#b99a62";
    c.fill(owl);
    c.shadowColor = "transparent";
    c.lineWidth = 1.7;
    c.strokeStyle = "rgb(255 246 218 / 0.7)";
    c.translate(0.5, 0.8);
    c.stroke(owl);
    c.translate(-0.5, -0.8);
    c.strokeStyle = "rgb(110 70 26 / 0.7)";
    c.lineWidth = 0.8;
    c.stroke(owl);
    c.globalCompositeOperation = "destination-out";
    c.fillStyle = "#000";
    c.fill(owl);
    c.restore();
    if (!calm()) chad(x - 14 + 60, y - 14 + 40, at[2]);
  };
  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => {
        clearTimeout(timer.current);
        const stub = box.current!;
        // It gives, then there's the crunch, then it springs back.
        stub.removeAttribute("data-nip");
        void stub.offsetWidth;
        stub.setAttribute("data-nip", "");
        hush(900, 0.06, 0.07);
        const bite = calm() ? 0 : 95;
        window.setTimeout(() => {
          punch();
          setTimes((n) => n + 1);
          setOn(true);
          hush(2600, 0.2, 0.05);
          ping(420, 0.05, 0.08, "triangle");
        }, bite);
        timer.current = window.setTimeout(() => setOn(false), 2600);
        find("geminio");
      },
      () => {},
    );
  return (
    <div ref={box} className="eve-ticket">
      <div className="is-one">
        <canvas ref={card} aria-hidden />
        <code title={text}>
          <span>$ </span>
          {text}
        </code>
        <button type="button" aria-label="Copy the install command" onClick={copy}>
          <b key={on ? times : "copy"} data-on={on || undefined}>
            {on ? SAID[Math.min(times, SAID.length) - 1] : "Copy"}
          </b>
        </button>
        <Drift seed={5} deep={9} loose className="eve-drift is-ticket" />
      </div>
      <canvas ref={air_} aria-hidden className="is-air" />
      <span role="status" className="sr-only">
        {on ? "Copied" : ""}
      </span>
    </div>
  );
}

/** Lands once, when you get to it. */
export function useArrival<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current!;
    if (calm() || el.getBoundingClientRect().top < innerHeight * 0.7) return;
    el.dataset.due = "";
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        delete el.dataset.due;
        el.dataset.landed = "";
        window.setTimeout(() => hush(420, 0.1, 0.22), 330);
        io.disconnect();
      },
      { rootMargin: "0px 0px -22% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}
