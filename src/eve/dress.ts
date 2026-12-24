import { hash, sat } from "./eve";
import { sheet, TAU, type C } from "./light";
import { bez, rope, type At, type V } from "./parcel";
import { pillow, relief } from "./relief";

/* Riddikulus. What it's most afraid of, in somebody's grandmother's hat. */

export type Look = "plain" | "gran" | "skates" | "balloon" | "loud";
export type Wardrobe = { hat: HTMLCanvasElement; bag: HTMLCanvasElement; specs: HTMLCanvasElement; lips: HTMLCanvasElement; pearl: HTMLCanvasElement; skate: HTMLCanvasElement; wheel: HTMLCanvasElement; balloon: HTMLCanvasElement };

const ball = (g: C, x: number, y: number, r: number, top = 255) => {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  for (let i = 0; i <= 10; i++) q.addColorStop(i / 10, `rgb(${[0, 1, 2].map(() => top * Math.sqrt(1 - (i / 10) ** 2)).join(" ")})`);
  g.fillStyle = q;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
};

export function* wardrobe(): Generator<undefined, Wardrobe> {
  // The hat. It was somebody's best, and there's a bird on it. The bird isn't pleased either.
  const brim = new Path2D("M8 96 C18 78 60 70 104 70 C150 70 190 78 200 96 C206 110 160 122 104 122 C48 122 2 110 8 96 Z");
  const crown = new Path2D("M52 92 C48 56 60 34 104 32 C148 34 160 56 156 92 C150 104 58 104 52 92 Z");
  const band = new Path2D("M50.6 78 C70 90 138 90 157.4 78 L156.6 93 C146 105 62 105 51.6 93 Z");
  const body = new Path2D("M122 58 C112 62 96 56 94 40 C93 28 98 22 97 14 C98 4 114 4 115 14 C116 24 134 30 146 42 C152 48 166 54 174 60 C160 64 140 62 122 58 Z");
  const wing = new Path2D("M106 34 C114 30 130 36 142 46 C150 52 160 56 166 60 C146 62 116 58 106 34 Z");
  const hat = relief(
    210, 128, 3,
    (g) => {
      g.fillStyle = "#2d4a37";
      g.fill(brim);
      // Under the brim's dark, and the crown sits down into it.
      g.save();
      g.clip(brim);
      g.filter = "blur(9px)";
      g.fillStyle = "rgb(6 14 8 / 0.7)";
      g.fillRect(44, 88, 120, 18);
      g.restore();
      g.fillStyle = "#35563f";
      g.fill(crown);
      // Felt.
      g.save();
      const both = new Path2D(brim);
      both.addPath(crown);
      g.clip(both);
      for (let i = 0; i < 1500; i++) {
        g.strokeStyle = hash(i, 1) > 0.5 ? "rgb(150 190 150 / 0.12)" : "rgb(0 10 0 / 0.16)";
        g.lineWidth = 0.5;
        const [x, y] = [hash(i, 2) * 210, hash(i, 3) * 128];
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (hash(i, 4) - 0.5) * 5, y + (hash(i, 5) - 0.5) * 3);
        g.stroke();
      }
      g.restore();
      g.fillStyle = "#7a2338";
      g.fill(band);
      for (const [x, y, r, c1, c2] of [[62, 86, 8, "#b5506a", "#7d2b44"], [74, 91, 6.4, "#d9a25a", "#9a6426"]] as const) {
        for (let p = 0; p < 7; p++) {
          g.fillStyle = p % 2 ? c1 : c2;
          g.beginPath();
          g.ellipse(x + Math.cos((p / 7) * TAU) * r * 0.55, y + Math.sin((p / 7) * TAU) * r * 0.55, r * 0.56, r * 0.42, (p / 7) * TAU, 0, TAU);
          g.fill();
        }
        g.fillStyle = "#f0d28a";
        g.beginPath();
        g.arc(x, y, r * 0.26, 0, TAU);
        g.fill();
      }
      g.save();
      g.shadowColor = "rgb(0 0 0 / 0.6)";
      g.shadowBlur = 14;
      g.shadowOffsetY = 9;
      g.fillStyle = "#6d7686";
      g.fill(body);
      g.restore();
      g.save();
      g.clip(body);
      g.fillStyle = "#4d7464";
      g.fillRect(92, 20, 32, 14);
      g.fillStyle = "#74587e";
      g.fillRect(92, 30, 32, 7);
      g.restore();
      g.fillStyle = "#8a94a4";
      g.fill(wing);
      g.strokeStyle = "#2c323c";
      g.lineWidth = 2.4;
      g.stroke(new Path2D("M124 46 C134 54 144 57 152 58 M118 43 C124 51 132 56 140 58"));
      g.fillStyle = "#2b2f38";
      g.fill(new Path2D("M97.4 13 L88 16.6 L97.4 18.4 Z"));
      g.fillStyle = "#e08a3c";
      g.beginPath();
      g.arc(103, 13, 3, 0, TAU);
      g.fill();
      g.fillStyle = "#120c08";
      g.beginPath();
      g.arc(102.4, 13.4, 1.4, 0, TAU);
      g.fill();
      // Half shut. It's had a long day of it.
      g.strokeStyle = "#5b6372";
      g.lineWidth = 2.4;
      g.stroke(new Path2D("M99.6 10.6 L106.6 11.4"));
      g.strokeStyle = "#b0525c";
      g.lineWidth = 1.7;
      g.stroke(new Path2D("M116 60 L115 68 M124 60 L125 68"));
    },
    (g) => {
      pillow(g, brim, 12, 86);
      const q = g.createRadialGradient(94, 58, 6, 104, 74, 62);
      q.addColorStop(0, "rgb(205 205 205)");
      q.addColorStop(0.7, "rgb(150 150 150)");
      q.addColorStop(1, "rgb(70 70 70)");
      g.fillStyle = q;
      g.fill(crown);
      g.save();
      g.clip(band);
      g.fillStyle = "rgb(176 176 176)";
      g.fill(band);
      g.strokeStyle = "rgb(120 120 120)";
      g.lineWidth = 2;
      for (let i = 0; i < 4; i++) g.stroke(new Path2D(`M50 ${81 + i * 4} C70 ${93 + i * 4} 138 ${93 + i * 4} 158 ${81 + i * 4}`));
      g.restore();
      for (const [x, y, r] of [[62, 86, 9], [74, 91, 7]]) ball(g, x, y, r, 235);
      pillow(g, body, 13, 240);
      pillow(g, wing, 5, 255);
      g.strokeStyle = "rgb(150 150 150)";
      g.lineWidth = 0.9;
      g.stroke(new Path2D("M112 40 C124 50 140 56 156 59 M110 37 C124 42 142 50 160 59 M114 46 C124 54 134 58 146 59.6"));
    },
    { bump: 17, gloss: 0.12, sharp: 10, soft: 3, grain: 0.03, shade: 0.4, warm: 0.12 },
  );
  yield;
  const purse = new Path2D("M10 40 C8 34 14 30 20 30 L62 30 C68 30 74 34 72 40 L76 72 C76 80 70 82 62 82 L20 82 C12 82 6 80 6 72 Z");
  const bag = relief(
    82, 90, 3,
    (g) => {
      g.strokeStyle = "#7d1420";
      g.lineWidth = 4;
      g.stroke(new Path2D("M20 32 C18 -4 64 -4 62 32"));
      g.fillStyle = "#a51c2a";
      g.fill(purse);
      g.fillStyle = "#c99a45";
      g.fill(new Path2D("M14 28 H68 C71 28 71 35 68 35 H14 C11 35 11 28 14 28 Z"));
      for (const x of [38, 44]) {
        g.beginPath();
        g.arc(x, 26, 3.4, 0, TAU);
        g.fill();
      }
      g.strokeStyle = "rgb(60 4 10 / 0.6)";
      g.lineWidth = 0.8;
      for (let i = -3; i < 9; i++) g.stroke(new Path2D(`M${i * 11} 36 L${i * 11 + 34} 84 M${i * 11 + 34} 36 L${i * 11} 84`));
    },
    (g) => {
      g.strokeStyle = "rgb(150 150 150)";
      g.lineWidth = 3;
      g.stroke(new Path2D("M20 32 C18 -4 64 -4 62 32"));
      pillow(g, purse, 15, 215);
      g.save();
      g.clip(purse);
      g.strokeStyle = "rgb(60 60 60 / 0.5)";
      g.lineWidth = 1.4;
      for (let i = -3; i < 9; i++) g.stroke(new Path2D(`M${i * 11} 36 L${i * 11 + 34} 84 M${i * 11 + 34} 36 L${i * 11} 84`));
      g.restore();
      pillow(g, new Path2D("M14 28 H68 C71 28 71 35 68 35 H14 C11 35 11 28 14 28 Z"), 3, 255);
      for (const x of [38, 44]) ball(g, x, 26, 3.6);
    },
    { bump: 15, gloss: 0.42, sharp: 20, soft: 2, shade: 0.4 },
  );
  yield;
  const eyes = new Path2D("M4 8 C14 2 40 4 46 14 C48 26 38 34 26 33 C14 32 6 24 4 8 Z M116 8 C106 2 80 4 74 14 C72 26 82 34 94 33 C106 32 114 24 116 8 Z");
  const specs = relief(
    120, 40, 4,
    (g) => {
      g.fillStyle = "rgb(255 250 235 / 0.3)";
      g.fill(eyes);
      // She isn't angry. She's disappointed.
      for (const x of [27, 93]) {
        g.fillStyle = "#fbf4e2";
        g.beginPath();
        g.ellipse(x, 19, 10, 8.6, 0, 0, TAU);
        g.fill();
        g.fillStyle = "#1c1210";
        g.beginPath();
        g.arc(x, 21, 4.2, 0, TAU);
        g.fill();
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(x - 1.6, 19.4, 1.3, 0, TAU);
        g.fill();
        g.fillStyle = "#8a7a9c";
        g.fill(new Path2D(`M${x - 11} 19 C${x - 9} 8 ${x + 9} 8 ${x + 11} 19 C${x + 4} 15 ${x - 4} 15 ${x - 11} 19 Z`));
      }
      g.strokeStyle = "#6b1d3a";
      g.lineWidth = 4;
      g.stroke(eyes);
      g.stroke(new Path2D("M46 15 C54 9 66 9 74 15"));
      g.fillStyle = "#ffe9b8";
      for (const [x, y] of [[8, 9], [13, 7.6], [112, 9], [107, 7.6]]) {
        g.beginPath();
        g.arc(x, y, 1.1, 0, TAU);
        g.fill();
      }
    },
    (g) => {
      g.fillStyle = "#666";
      g.fill(eyes);
      g.strokeStyle = "rgb(230 230 230)";
      g.lineWidth = 3;
      g.stroke(eyes);
      g.stroke(new Path2D("M46 15 C54 9 66 9 74 15"));
    },
    { bump: 9, gloss: 0.5, sharp: 26, soft: 2, grain: 0, shade: 0.56 },
  );
  const mouth = new Path2D("M2 9 C6 4 11 2 14 5 C17 2 22 4 26 9 C22 15 18 16 14 16 C10 16 6 15 2 9 Z");
  const lips = relief(
    28, 18, 5,
    (g) => {
      g.fillStyle = "#c22a48";
      g.fill(mouth);
      g.strokeStyle = "#5c0c1e";
      g.lineWidth = 1;
      g.stroke(new Path2D("M4 9.2 C9 8 12 10.4 14 9.4 C16 10.4 19 8 24 9.2"));
    },
    (g) => (pillow(g, mouth, 5, 230), (g.strokeStyle = "#333"), (g.lineWidth = 1.2), g.stroke(new Path2D("M4 9.2 C9 8 12 10.4 14 9.4 C16 10.4 19 8 24 9.2"))),
    { bump: 9, gloss: 0.45, sharp: 16, soft: 3, grain: 0, shade: 0.5 },
  );
  const pearl = relief(12, 12, 5, (g) => ((g.fillStyle = "#efe6da"), g.beginPath(), g.arc(6, 6, 5, 0, TAU), g.fill()), (g) => ball(g, 6, 6, 5), { bump: 6, gloss: 0.55, sharp: 24, warm: 0.3, grain: 0, soft: 2, shade: 0.5 });
  yield;

  // One skate. There are four, and they've never agreed about anything.
  const boot = new Path2D("M14 2 L34 2 C35 10 35 16 38 20 C46 23 58 22 60 32 L60 37 L11 37 C9 26 14 14 14 2 Z");
  const skate = relief(
    68, 54, 3.4,
    (g) => {
      g.fillStyle = "#e9dfca";
      g.fill(boot);
      g.save();
      g.clip(boot);
      g.fillStyle = "#b3242f";
      g.fillRect(10, 1, 28, 5);
      g.fill(new Path2D("M8 24 C14 24 18 30 18 40 H6 Z M50 20 C46 26 46 32 48 40 H66 V20 Z"));
      g.restore();
      g.fillStyle = "#5a3018";
      g.fillRect(9, 36, 53, 4);
      g.fillStyle = "#8d929b";
      g.fill(new Path2D("M12 40 H60 L56 44 H49 L46 41 H27 L24 44 H16 Z"));
      g.strokeStyle = "#a51c28";
      g.lineWidth = 1.7;
      g.stroke(new Path2D("M29 9 L36 7 M30 13.6 L37 11.6 M31.6 18 L39 16 M35 21.6 L42 18.6"));
    },
    (g) => {
      pillow(g, boot, 12, 230);
      g.fillStyle = "rgb(200 200 200)";
      g.fillRect(9, 36, 53, 4);
      g.fillStyle = "rgb(150 150 150)";
      g.fillRect(12, 40, 48, 4);
      g.strokeStyle = "#fff";
      g.lineWidth = 1.8;
      g.stroke(new Path2D("M29 9 L36 7 M30 13.6 L37 11.6 M31.6 18 L39 16 M35 21.6 L42 18.6"));
    },
    { bump: 11, gloss: 0.24, sharp: 16, soft: 2, shade: 0.42 },
  );
  const wheel = relief(
    16, 16, 5,
    (g) => {
      for (const [r, colour] of [[7, "#d99a2e"], [3, "#a8adb5"], [1.2, "#2a2c30"]] as const) {
        g.fillStyle = colour;
        g.beginPath();
        g.arc(8, 8, r, 0, TAU);
        g.fill();
      }
      g.fillStyle = "#8a5a14";
      for (let i = 0; i < 5; i++) {
        g.beginPath();
        g.arc(8 + Math.cos((i / 5) * TAU) * 4.9, 8 + Math.sin((i / 5) * TAU) * 4.9, 0.9, 0, TAU);
        g.fill();
      }
    },
    (g) => (ball(g, 8, 8, 7.2), (g.fillStyle = "#777"), g.beginPath(), g.arc(8, 8, 3.8, 0, TAU), g.fill(), ball(g, 8, 8, 3)),
    { bump: 8, gloss: 0.34, sharp: 20, soft: 2, grain: 0.01 },
  );
  yield;

  // It thinks it's still a parcel.
  const skin = new Path2D("M110 6 C168 6 208 48 208 104 C208 158 160 204 118 218 L110 222 L102 218 C60 204 12 158 12 104 C12 48 52 6 110 6 Z");
  const balloon = relief(
    220, 236, 2.4,
    (g) => {
      g.fillStyle = "#b5472e";
      g.fill(skin);
      g.save();
      g.clip(skin);
      const q = g.createRadialGradient(84, 70, 10, 110, 110, 128);
      q.addColorStop(0, "#e0875a");
      q.addColorStop(0.5, "#bf5334");
      q.addColorStop(0.86, "#8c2c1e");
      q.addColorStop(1, "#c25a3c");
      g.fillStyle = q;
      g.fill(skin);
      // The label's gone round with it.
      g.save();
      g.translate(86, 136);
      g.rotate(-0.07);
      const label = new Path2D("M-50 -24 C-20 -31 20 -31 50 -24 C53 -8 53 8 50 26 C20 34 -20 34 -50 26 C-53 8 -53 -8 -50 -24 Z");
      g.fillStyle = "#f0dfba";
      g.fill(label);
      g.strokeStyle = "rgb(150 34 40 / 0.75)";
      g.lineWidth = 1.2;
      g.stroke(new Path2D("M-46 -20 C-20 -27 20 -27 46 -20 C49 -8 49 8 46 22 C20 30 -20 30 -46 22 C-49 8 -49 -8 -46 -20 Z"));
      g.fillStyle = "#2b2256";
      g.textAlign = "center";
      g.font = '18px "Tom"';
      g.fillText("To whoever’s", 0, -3);
      g.fillText("still scrolling", 0, 17);
      g.restore();
      rope(g, bez([[109, 4], [184, 56], [184, 166], [110, 220]], 60), 4);
      rope(g, bez([[10, 92], [60, 72], [160, 72], [210, 92]], 60), 4);
      g.restore();
      g.fillStyle = "#8c2c1e";
      g.fill(new Path2D("M110 217 L118 231 C113 234 107 234 102 231 Z"));
    },
    (g) => {
      g.save();
      g.clip(skin);
      const q = g.createRadialGradient(110, 104, 0, 110, 108, 116);
      for (let i = 0; i <= 14; i++) q.addColorStop(i / 14, `rgb(${[0, 1, 2].map(() => 30 + 225 * Math.sqrt(1 - (i / 14.4) ** 2)).join(" ")})`);
      g.fillStyle = q;
      g.fillRect(0, 0, 220, 236);
      g.restore();
      g.fillStyle = "#999";
      g.fill(new Path2D("M110 217 L118 231 C113 234 107 234 102 231 Z"));
    },
    { bump: 62, gloss: 0.3, sharp: 40, soft: 14, warm: 0.3, grain: 0.006, shade: 0.5 },
  );
  const g = balloon.getContext("2d")!;
  g.globalCompositeOperation = "source-atop";
  // The window, bent round it.
  g.fillStyle = "rgb(255 246 230 / 0.42)";
  g.filter = "blur(2px)";
  g.fill(new Path2D("M52 62 C58 44 70 32 84 27 C90 34 88 42 80 50 C70 58 62 66 58 76 C52 74 50 70 52 62 Z"));
  g.fillStyle = "rgb(255 210 170 / 0.18)";
  g.fill(new Path2D("M176 158 C166 176 150 190 134 198 C146 184 160 166 168 146 C174 146 178 150 176 158 Z"));
  g.filter = "none";
  return { hat, bag, specs, lips, pearl, skate, wheel, balloon };
}

/** What she's wearing. `sway` is how much she's just been moved. */
export function gran(c: C, at: At, w: Wardrobe, [bw, bh, bd]: number[], sway: number) {
  const on = (im: HTMLCanvasElement, wide: number, high: number, u: number, v: number) => {
    // Flat on the front, wherever the front's facing.
    const p = (x: number, y: number): V => [(x - 0.5) * 2 * bw, bh * (1 - y), bd + 1];
    const [o, r, d] = [at(p(u, v)), at(p(u + 0.1, v)), at(p(u, v + 0.1))];
    c.save();
    c.transform((r[0] - o[0]) / (0.2 * bw), (r[1] - o[1]) / (0.2 * bw), (d[0] - o[0]) / (0.1 * bh), (d[1] - o[1]) / (0.1 * bh), o[0], o[1]);
    c.shadowColor = "rgb(20 4 20 / 0.55)";
    c.shadowBlur = 8;
    c.shadowOffsetY = 5;
    c.drawImage(im, -wide / 2, -high / 2, wide, high);
    c.restore();
  };
  on(w.specs, 118, 39, 0.5, 0.42);
  on(w.lips, 27, 17, 0.5, 0.72);
  // Pearls. Not real ones.
  for (let i = 0; i <= 25; i++) {
    const u = i / 25;
    const [x, y] = at([(u - 0.5) * 1.9 * bw, bh * (0.27 - Math.sin(u * Math.PI) * 0.17) + 6, bd + 5]);
    c.save();
    c.shadowColor = "rgb(20 4 20 / 0.5)";
    c.shadowBlur = 5;
    c.shadowOffsetX = 2;
    c.shadowOffsetY = 4;
    c.drawImage(w.pearl, x - 5.4 + sway * 5 * Math.sin(u * Math.PI), y - 5.4, 10.8, 10.8);
    c.restore();
  }
  const [hx, hy] = at([-4, bh, 0]);
  c.save();
  c.translate(hx, hy + 13);
  c.rotate(-0.07 + sway * 0.12);
  c.shadowColor = "rgb(8 4 10 / 0.6)";
  c.shadowBlur = 22;
  c.shadowOffsetX = 8;
  c.shadowOffsetY = 12;
  c.drawImage(w.hat, -118, -112, 236, 144);
  c.restore();
  const [gx, gy] = at([bw + 5, bh * 0.76, bd * 0.35]);
  c.save();
  c.translate(gx, gy);
  c.rotate(-sway * 0.5);
  c.shadowColor = "rgb(8 2 6 / 0.55)";
  c.shadowBlur = 12;
  c.shadowOffsetX = 4;
  c.shadowOffsetY = 8;
  c.drawImage(w.bag, -29, -3, 58, 64);
  c.restore();
}

/** Four of them, under the corners. The ones at the back go on first. `lag` is how far they've got ahead of it. */
export function skates(c: C, at: At, w: Wardrobe, [bw, , bd]: number[], lag: number[], spin: number, back: boolean) {
  const feet = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => ({ i, p: at([x * bw * 0.74, 0, z * bd * 0.7]) }));
  feet.sort((a, b) => a.p[1] - b.p[1]);
  for (const { i, p } of back ? feet.slice(0, 2) : feet.slice(2)) {
    c.save();
    c.translate(p[0] + lag[i], p[1] + 33);
    c.rotate(sat(Math.abs(lag[i]) / 60) * Math.sign(lag[i]) * -0.5);
    c.drawImage(w.skate, -30, -48, 62, 49);
    for (const x of [-12, 16]) {
      c.save();
      c.translate(x, -4.4);
      c.rotate(spin + i);
      c.drawImage(w.wheel, -7.6, -7.6, 15.2, 15.2);
      c.restore();
    }
    c.restore();
  }
}
/** Under a skate, where it touches. */
export const treads = (c: C, at: At, [bw, , bd]: number[], lag: number[], k: number) => {
  c.save();
  c.filter = `blur(${2.4 * k}px)`;
  c.fillStyle = "rgb(6 2 0 / 0.75)";
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, z], i) => {
    const p = at([x * bw * 0.74, 0, z * bd * 0.7]);
    c.beginPath();
    c.ellipse(p[0] + lag[i] + 4, p[1] + 35, 30, 4.4, 0, 0, TAU);
    c.fill();
  });
  c.restore();
};
