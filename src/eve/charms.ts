import { fbm, hash, sat } from "./eve";
import { dim, ease, glow, mix, out, sheet, TAU, through, type Act, type Stage } from "./light";
import { avada, expelliarmus, shield } from "./duel";
import { frost } from "./frost";
import { periculum } from "./sparks";
import { hush, ping } from "./store";

/* The ones that aren't on the list. People will write them anyway, so they'd better do something. */

/** Something bright comes in from your side of the table, and hits the word. */
export const bolt =
  (rgb: string, dark = "8 6 10", hard = 1) =>
  ({ c, page, book, ink }: Stage): Act => {
    const to = ink[Math.floor(ink.length / 2)];
    const from = { x: page.x + page.w * 1.05, y: book.y + book.h + 130 };
    const bits = Array.from({ length: 54 }, (_, i) => ({ a: hash(i, 1) * TAU, v: 60 + hash(i, 2) ** 2 * 340, s: 0.6 + hash(i, 3) * 1.6, long: 0.5 + hash(i, 4) * 0.8 }));
    hush(1700, 0.12, 0.25);
    setTimeout(() => ping(190, 0.05, 0.7, "triangle"), 170);
    return (t) => {
      const u = out(t / 0.2);
      const hit = t - 0.17;
      const after = Math.exp(-Math.max(0, hit) * 3.2);
      dim(c, to.x, to.y, 0.72 * sat(t * 9) * sat((1.7 - t) * 1.2), dark);
      c.globalCompositeOperation = "lighter";
      if (hit > 0) {
        glow(c, to.x, to.y, 620, rgb, 0.62 * after * hard);
        glow(c, to.x, to.y, 90 + hit * 160, "255 255 255", 0.9 * after ** 3, 0.3);
        // The air goes out across the paper, once.
        const far = 40 + out(hit / 0.8) * 230;
        const g = c.createRadialGradient(to.x, to.y, far * 0.55, to.x, to.y, far);
        g.addColorStop(0, `rgb(${rgb} / 0)`);
        g.addColorStop(0.82, `rgb(${rgb} / ${0.34 * after})`);
        g.addColorStop(1, `rgb(${rgb} / 0)`);
        c.fillStyle = g;
        c.fillRect(to.x - far, to.y - far, far * 2, far * 2);
        for (const b of bits) {
          const k = 1 - hit / b.long;
          if (k <= 0) continue;
          const d = b.v * (1 - Math.exp(-hit * 3.4)) * 0.62;
          const [x, y] = [to.x + Math.cos(b.a) * d, to.y + Math.sin(b.a) * d * 0.8 + hit * hit * 130];
          c.strokeStyle = `rgb(${k > 0.6 ? "255 255 255" : rgb} / ${k})`;
          c.lineWidth = b.s * k;
          c.beginPath();
          c.moveTo(x, y);
          c.lineTo(x - Math.cos(b.a) * 12 * k, y - Math.sin(b.a) * 10 * k);
          c.stroke();
        }
      }
      // The streak, crooked in the way light isn't.
      const fade = sat(1 - Math.max(0, hit) / 0.3);
      if (fade)
        for (const [wide, colour, a] of [[15, rgb, 0.24], [5, rgb, 0.8], [1.8, "255 255 255", 1]] as const) {
          c.strokeStyle = `rgb(${colour} / ${a * fade})`;
          c.lineWidth = wide * (0.5 + fade * 0.5);
          c.lineCap = c.lineJoin = "round";
          c.beginPath();
          for (let i = 0; i <= 60; i++) {
            const s = (i / 60) * u;
            const j = ((fbm(i * 0.09, t * 5) - 0.5) * 70 + (fbm(i * 0.4, t * 14 + 9) - 0.5) * 9) * Math.sin(Math.PI * (i / 60));
            c.lineTo(mix(from.x, to.x, s) + j, mix(from.y, to.y, s) + j * 0.4);
          }
          c.stroke();
        }
      return t < 1.9;
    };
  };

/** The Prince's one. Three of them, quick. The page shuts up again after. */
export const slash = ({ c, page }: Stage): Act => {
  const cuts = [[0.16, 0.2, 0.86, 0.52, 0], [0.88, 0.24, 0.22, 0.68, 0.16], [0.14, 0.56, 0.8, 0.8, 0.32]].map(([a, b, d, e, at]) => ({ x0: page.x + page.w * a, y0: page.y + page.h * b, x1: page.x + page.w * d, y1: page.y + page.h * e, at }));
  cuts.forEach((q) => setTimeout(() => hush(3400, 0.13, 0.12), q.at * 1000));
  return (t) => {
    const heal = ease(sat((t - 2.5) / 1.3));
    cuts.forEach((q, n) => {
      const u = out((t - q.at) / 0.13);
      if (t < q.at) return;
      const gape = (0.5 + out((t - q.at - 0.1) / 0.5) * 0.5) * (1 - heal);
      const l = Math.hypot(q.x1 - q.x0, q.y1 - q.y0);
      c.save();
      c.translate(q.x0, q.y0);
      c.rotate(Math.atan2(q.y1 - q.y0, q.x1 - q.x0));
      const side = (s: number, wide: number) => {
        for (let i = 0; i <= 40; i++) {
          const k = s > 0 ? i / 40 : 1 - i / 40;
          c.lineTo(k * l * u, s * Math.sin(Math.PI * k) ** 0.7 * wide * gape * (0.8 + fbm(k * 14 + n * 9, s) * 0.5));
        }
      };
      for (const [wide, fill] of [[8.4, "#f7ebcb"], [6, "#4d0c1c"], [3.6, "#160208"]] as const) {
        c.fillStyle = fill;
        c.beginPath();
        side(1, wide);
        side(-1, wide);
        c.fill();
      }
      c.restore();
      for (let i = 0; i < 4; i++) {
        const k = 0.24 + i * 0.17 + hash(i, n) * 0.08;
        const run = Math.max(0, t - q.at - 0.35 - hash(n, i) * 0.6) * (16 + hash(i, n + 4) * 30) * (1 - heal);
        if (!run) continue;
        const [x, y] = [mix(q.x0, q.x1, k), mix(q.y0, q.y1, k)];
        c.strokeStyle = "#4d0c1c";
        c.lineCap = "round";
        c.lineWidth = 1.7;
        c.globalAlpha = 1 - heal;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + Math.sin(run / 14) * 1.2, y + Math.min(60, run));
        c.stroke();
        c.globalAlpha = 1;
      }
    });
    return t < 4;
  };
};

export type Charm = { id: string; test: RegExp; says: string | ((what: string) => string); takes: number; act?: (s: Stage) => Act; gone?: boolean; /** Only the best of them get written on the other page. */ write?: string; note?: string };
/** Off the list. `gone`: the words don't come back, so there's nothing left to sink. */
export const CHARMS: Charm[] = [
  { id: "periculum", write: "Periculum", note: "fireworks, indoors", test: /pericul|firework|sparks/i, takes: 6500, act: periculum, says: "My eyebrows. I’m a book, and you’ve singed my eyebrows." },
  { id: "accio", test: /\bacc?io\b\s*(?:a |an |my |the )?([\p{L} ]*)/iu, takes: 2400, says: (it) => (it && !/quill|pen|feather/i.test(it) ? `Your ${it.trim().toLowerCase()} is on its way. Mind the window.` : "That’s my quill. Put it back.") },
  { id: "expelliarmus", write: "Expelliarmus", note: "hold on to your quill", test: /expel+iar/i, takes: 4300, act: expelliarmus, says: "I was using that." },
  { id: "avada", write: "Avada Kedavra", note: "not at the owls", test: /avada|kedavra/i, takes: 3500, gone: true, act: avada, says: "How rude. I’m already paper." },
  { id: "crucio", test: /crucio|imperio|cruciatus/i, takes: 1500, says: "Not in this house. There are owls present." },
  { id: "stupefy", test: /stup[ei]f/i, takes: 2600, act: bolt("255 60 60"), says: "…                    …sorry. Where were we?" },
  { id: "protego", write: "Protego", note: "mind your elbows", test: /protego/i, takes: 4950, act: shield, says: "Very sensible. Some of the pigeons bite." },
  { id: "sectumsempra", test: /sectum/i, takes: 4200, act: slash, says: "That’s one of the Prince’s. He’s further down the page." },
  { id: "glacius", write: "Glacius", note: "as if it’s not cold enough", test: /glaciu?s|immobulus/i, takes: 5300, act: frost, says: "It’s December. Did you have to?" },
  { id: "riddikulus", test: /rid+ik+ul/i, takes: 3100, says: "I look ridiculous. That’s the point, is it?" },
  { id: "engorgio", test: /engorg|sonorus/i, takes: 2700, says: "WHY ARE WE SHOUTING" },
  { id: "reducio", test: /reducio|diminuendo/i, takes: 2700, says: "Speak up. I can hardly read that." },
  { id: "petrificus", test: /petrif/i, takes: 2900, gone: true, says: "Stiff as a board. I’m bound in boards, so I’d know." },
  { id: "confundo", test: /confund/i, takes: 2900, says: "Is this the front page or the back one?" },
  { id: "levicorpus", test: /levicorp|liberacorp/i, takes: 2900, says: "Put me the right way up. My pages are showing." },
  { id: "rictusempra", test: /rictus|tarantal|tickl/i, takes: 2700, says: "Stop it. Stop. I’ve a very sensitive spine." },
  { id: "aguamenti", test: /aguament/i, takes: 2700, gone: true, says: "Well, that was Tuesday’s entry." },
  { id: "geminio", test: /gem[ie]ni?o/i, takes: 2700, says: "Two of you. Marvellous. Marvellous." },
  { id: "bombarda", test: /bombarda|confringo|reducto|expulso/i, takes: 2400, act: bolt("255 168 70"), says: "That was load-bearing." },
  { id: "alohomora", test: /al+oh[ao]mora/i, takes: 1500, says: "It wasn’t locked. Nobody had tried the handle." },
  { id: "reparo", test: /rep[ae]ro|episkey/i, takes: 1500, says: "Oh, that’s better. The spine’s been bad since 1961." },
  { id: "obliviate", test: /obliviat/i, takes: 1200, says: "Hello. Nobody has written to me in fifty years. Have we met?" },
  { id: "silencio", test: /silencio|quietus|muffliato/i, takes: 1300, says: "(…)" },
  { id: "legilimens", test: /legilimen|oc+lumen/i, takes: 1500, says: "You’re thinking about lunch." },
  { id: "morsmordre", test: /morsmord/i, takes: 2400, act: bolt("80 240 130", "2 14 6", 0.7), says: "Take that down before the neighbours see." },
  { id: "revelio", test: /revelio|reveal/i, takes: 1500, says: "Try the older word for it. Bottom of the other page, very faint." },
  { id: "finite", test: /finite/i, takes: 1200, says: "Fine. Everything’s stopped. Happy?" },
  { id: "mischief", test: /mischief managed/i, takes: 1200, says: "That one’s for the button at the top of the page." },
  { id: "solemnly", test: /solemnly swear|no good/i, takes: 1200, says: "I had gathered that, yes." },
];
