import { useEffect, useRef, useState } from "react";
import { useCanvas } from "./eve";
import { Bracket, type Push } from "./platform";
import { sfx } from "@/components/hedwig-at-home-sound";
import { paintBack, paintFront, paintTwine } from "./tag";
import { Express } from "./train";
import { flexEnd } from "./weather";
import { air, calm, find, hush, loop, ping, state } from "./store";

/* ----------------------------------------------------------------- the evidence */

/** Somebody at the Ministry has been round. It's tied to the flex, so it goes where that goes, and it's got a back. */
export function Tag() {
  const ref = useRef<HTMLDivElement>(null);
  const push = useRef<(v: number) => void>(() => {});
  const [over, setOver] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const place = () => (el.style.transform = `translate(${(flexEnd.x - 374).toFixed(2)}px, ${(flexEnd.y - 243.8).toFixed(2)}px) rotate(${s.a.toFixed(4)}rad)`);
    const s = { a: 0.03, v: 0, turn: 0, tv: 0 };
    if (calm()) return;
    push.current = (v) => {
      s.v += v;
      s.tv += v * 2;
    };
    const run = loop(el, (_, dt) => {
      // Card on a string: it swings, and it can't help twisting round a bit as well.
      s.v += (-15 * (s.a - 0.03) - 0.8 * s.v + air.wind * 0.62) * dt;
      s.a += s.v * dt;
      s.tv += (-9 * s.turn - 0.7 * s.tv + air.wind * 1.5) * dt;
      s.turn += s.tv * dt;
      place();
      el.style.setProperty("--twist", `${(Math.max(-0.45, Math.min(0.45, s.turn)) * 57.3).toFixed(2)}deg`);
    });
    return run.stop;
  }, []);
  const front = useCanvas(paintFront);
  const back = useCanvas(paintBack);
  const twine = useCanvas(paintTwine);
  return (
    <div ref={ref} className="eve-tag">
      <button
        type="button"
        data-over={over || undefined}
        aria-label={over ? "Evidence tag, the back. My best one. Please give it back. I was so close. A. Weaselby. There’s a drawing of a plug." : "Evidence tag from the Misuse of Muggle Artefacts Office. Item: fairy lights. Seized from: a sofa. Action taken: we don’t ask."}
        onPointerEnter={(e) => e.pointerType === "mouse" && push.current(e.movementX < 0 ? 1 : -1)}
        onClick={() => {
          setOver(!over);
          push.current(0.8);
          hush(2600, 0.04, 0.12);
          if (!over) find("tag");
        }}
      >
        <canvas ref={front} className="is-front" />
        <canvas ref={back} className="is-back" />
      </button>
      <canvas ref={twine} aria-hidden className="is-twine" />
    </div>
  );
}

/* -------------------------------------------------------------- the ruler, 9¾ */

function whistle() {
  if (!state.sound) return;
  const ctx = sfx();
  if (!ctx) return;
  const t = ctx.currentTime + 0.02;
  const all = ctx.createGain();
  all.gain.setValueAtTime(0, t);
  for (const [at, v] of [[0.05, 0.05], [0.32, 0.045], [0.4, 0], [0.5, 0.055], [1.15, 0.05], [1.5, 0]]) all.gain.linearRampToValueAtTime(v, t + at);
  all.connect(ctx.destination);
  for (const f of [587, 740, 880, 1109]) {
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(f * 0.97, t);
    o.frequency.linearRampToValueAtTime(f, t + 0.12);
    o.frequency.setValueAtTime(f, t + 1.1);
    o.frequency.linearRampToValueAtTime(f * 0.94, t + 1.5);
    o.connect(all);
    o.start(t);
    o.stop(t + 1.6);
  }
}

/** The ruler's numbered, like any ruler. There's a sign up where there oughtn't to be a number. */
export function Ruled() {
  const [train, setTrain] = useState(0);
  const push = useRef<Push>(() => {});
  return (
    <>
      <div className="eve-ruled" aria-hidden>
        {[6, 7, 8, 9, 10, 11, 12].map((n) => (
          <span key={n} style={{ top: n * 64 }}>
            {n}
          </span>
        ))}
      </div>
      <Bracket push={push} />
      <button
        type="button"
        className="eve-sign"
        aria-label="Platform nine and three quarters"
        disabled={train > 0}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const box = e.currentTarget.getBoundingClientRect();
          push.current(e.movementX * 0.02, (e.clientX - box.left) / box.width - 0.5);
        }}
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          push.current(-1.7, e.clientX ? (e.clientX - box.left) / box.width - 0.5 : 0.3, true);
          whistle();
          find("platform");
          if (calm()) return;
          setTrain(Date.now());
        }}
      />
      {train > 0 && <Express key={train} onGone={() => setTrain(0)} onPass={() => push.current(2.2, -0.2, true)} />}
    </>
  );
}

