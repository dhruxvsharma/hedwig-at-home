import { useEffect, useRef } from "react";
import { fbm, hash, rnd, sat } from "./eve";
import { air, find, hush, ping } from "./store";

/* ------------------------------------------------------------- the eleven o'clock */

const M = 4; // sharpness it's drawn at
const make = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const el = document.createElement("canvas");
  el.width = w * M;
  el.height = h * M;
  const c = el.getContext("2d")!;
  c.scale(M, M);
  draw(c);
  return el;
};
const RED = ["#e0574e", "#a3202a", "#7c141e", "#4a0a12"];
const roll = (c: CanvasRenderingContext2D, top: number, bottom: number, tones: string[]) => {
  const g = c.createLinearGradient(0, top, 0, bottom);
  tones.forEach((t, i) => g.addColorStop([0, 0.22, 0.6, 1][i], t));
  return g;
};
const GOLD = "#e3b35a";

/** Side on, facing right, with the rail along the bottom. Everything but the wheels and the rods. */
const engine = () =>
  make(236, 66, (c) => {
    c.translate(88, 62);
    const line = (d: string, colour: string, width: number) => {
      c.strokeStyle = colour;
      c.lineWidth = width;
      c.stroke(new Path2D(d));
    };
    // Tender: a box of coal with a crest on.
    c.fillStyle = "#17110f";
    c.fillRect(-82, -19, 80, 6);
    c.fillStyle = roll(c, -42, -18, RED);
    c.beginPath();
    c.roundRect(-82, -40, 78, 22, [3, 3, 0, 0]);
    c.fill();
    line("M-79 -37.4 H-7 V-20.6 H-79 Z", GOLD, 0.45);
    c.fillStyle = "#120e0d";
    const r = rnd(4);
    for (let i = 0; i < 46; i++) {
      const x = -74 + r() * 56;
      c.fillStyle = ["#0d0b0b", "#1b1716", "#2c2624"][Math.floor(r() * 3)];
      c.beginPath();
      c.arc(x, -40.4 - r() * 4 * Math.sin(((x + 78) / 64) * 3.1), 1.4 + r() * 1.3, 0, 7);
      c.fill();
    }
    c.fillStyle = roll(c, -42, -36, RED);
    c.fillRect(-82, -40.4, 78, 2.4);
    c.fillStyle = "#f3d489";
    c.font = '7.4px "Fell SC"';
    c.textAlign = "center";
    c.fillText("Hedwig at Home", -43, -26.6);
    // Frames, then the running plate over them.
    c.fillStyle = "#14100f";
    c.fillRect(2, -21, 124, 8);
    // Boiler: fatter at the firebox end.
    const boiler = new Path2D("M27 -47.6 C32 -48.4 38 -48.2 44 -47.6 L99 -43.8 L99 -24 L27 -24 Z");
    c.fillStyle = roll(c, -48, -23, ["#f08a72", "#b52a30", "#861722", "#3f0910"]);
    c.fill(boiler);
    c.save();
    c.clip(boiler);
    for (const x of [44, 62, 80, 97]) {
      line(`M${x} -50 V-22`, "#1a1010", 1.5);
      line(`M${x - 0.95} -50 V-22 M${x + 0.95} -50 V-22`, GOLD, 0.38);
    }
    c.restore();
    line("M46 -39.2 L112 -37.4", "#d8c9b4", 0.6);
    // Smokebox, and its door.
    c.fillStyle = roll(c, -44, -23, ["#77716c", "#2b2726", "#191615", "#0c0a0a"]);
    c.fillRect(98, -43.8, 15, 20);
    c.beginPath();
    c.ellipse(113, -33.8, 2.8, 9.4, 0, -1.6, 1.6);
    c.fill();
    c.fillStyle = "#c9b38c";
    c.fillRect(115, -34.6, 2.4, 1.2);
    // Chimney with a copper cap; brass over the safety valves.
    c.fillStyle = "#171313";
    c.fill(new Path2D("M101.4 -43.4 C102.8 -45 103 -47 103 -50.4 L109.6 -50.4 C109.6 -47 109.8 -45 111.2 -43.4 Z"));
    const copper = c.createLinearGradient(101.6, 0, 111, 0);
    copper.addColorStop(0, "#5a2814");
    copper.addColorStop(0.32, "#ffc08c");
    copper.addColorStop(0.6, "#b9622f");
    copper.addColorStop(1, "#4a1f10");
    c.fillStyle = copper;
    c.beginPath();
    c.roundRect(101.8, -53.6, 9, 3.6, [1.6, 1.6, 0.6, 0.6]);
    c.fill();
    const brass = c.createLinearGradient(59, 0, 68, 0);
    brass.addColorStop(0, "#6d4714");
    brass.addColorStop(0.34, "#fff0b8");
    brass.addColorStop(0.62, "#d09a3c");
    brass.addColorStop(1, "#5b3a10");
    c.fillStyle = brass;
    c.fill(new Path2D("M59.6 -46 C60.6 -48 60.8 -50 61 -52.4 C61.2 -54 66.6 -54 66.8 -52.4 C67 -50 67.2 -48 68.2 -45.8 Z"));
    // Cab, with the fire going.
    c.fillStyle = roll(c, -52, -20, RED);
    c.fill(new Path2D("M6 -50 L29 -50 L29 -21 L6 -21 L6 -28 C10 -31 10 -40 6 -43 Z"));
    const fire = c.createLinearGradient(0, -47, 0, -35);
    fire.addColorStop(0, "#ffe2a0");
    fire.addColorStop(1, "#f08a35");
    c.fillStyle = fire;
    c.beginPath();
    c.roundRect(14.5, -46.6, 10.5, 10, [2, 2, 0.6, 0.6]);
    c.fill();
    c.fillStyle = "#1c1210";
    c.beginPath();
    c.arc(18, -38.6, 2.6, 0, 7);
    c.arc(18, -42, 1.7, 0, 7);
    c.fill();
    line("M14.5 -46.6 h10.5 v10 h-10.5 Z", GOLD, 0.5);
    line("M12.4 -33.6 H26.6 V-23 H12.4 Z", GOLD, 0.45);
    c.fillStyle = "#e6c06c";
    c.font = '6.4px "Bona"';
    c.fillText("5972½", 19.6, -26.2);
    c.fillStyle = "#1b1615";
    c.fill(new Path2D("M0 -49.4 C10 -53.4 24 -53.4 32 -50 L32 -48.8 L0 -48.2 Z"));
    // Splashers over the driving wheels, one with a name on.
    for (const x of [30, 57, 84]) {
      c.fillStyle = roll(c, -33, -20, RED);
      c.beginPath();
      c.arc(x, -13, 13.6, Math.PI * 1.14, Math.PI * 1.86);
      c.fill();
      c.strokeStyle = GOLD;
      c.lineWidth = x === 57 ? 1.8 : 0.5;
      c.beginPath();
      c.arc(x, -13, x === 57 ? 13 : 12.8, Math.PI * 1.17, Math.PI * 1.83);
      c.stroke();
    }
    c.fillStyle = "#5b0e17";
    c.fillRect(2, -23, 122, 2.4);
    line("M2 -20.7 H124", GOLD, 0.4);
    // Cylinder, steam pipe, buffer beam, lamp.
    c.fillStyle = "#151111";
    c.fill(new Path2D("M103 -24 L110 -24 L113 -17 L101 -17 Z"));
    c.fillStyle = roll(c, -18, -8, RED);
    c.beginPath();
    c.roundRect(99, -18, 16, 9.4, 2);
    c.fill();
    line("M101.6 -17.6 V-9 M112.4 -17.6 V-9", GOLD, 0.5);
    c.fillStyle = "#c22a2c";
    c.fillRect(122.6, -24.4, 3.4, 9);
    c.fillStyle = "#2a2422";
    c.fillRect(126, -21.6, 4.6, 2.4);
    c.fillRect(130.4, -23.6, 1.5, 6.4);
    c.fillStyle = "#17110f";
    c.fillRect(119.6, -30, 4, 6);
    c.fillStyle = "#fff3c8";
    c.beginPath();
    c.arc(124, -27, 1.7, 0, 7);
    c.fill();
    // Rivets, a rail to hold on to, and the door you'd clean it out by.
    c.fillStyle = "rgb(255 220 190 / 0.4)";
    for (let x = 30; x < 97; x += 3.1) c.fillRect(x, -24.6, 0.5, 0.5);
    for (let y = -41; y < -25; y += 2.6) c.fillRect(99.4, y, 0.5, 0.5);
    for (let x = -79; x < -6; x += 3.4) c.fillRect(x, -19.8, 0.5, 0.5);
    line("M48 -40.2 v1.4 M66 -39.7 v1.4 M84 -39.2 v1.4 M102 -38.6 v1.4", "#d8c9b4", 0.7);
    line("M115.4 -40 v12.6", "#8d8178", 0.5);
    // Holly round the lamp iron, and a bow, because it's the 23rd.
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      c.fillStyle = ["#1f4a2c", "#2f6b3d", "#16361f"][i % 3];
      c.beginPath();
      c.ellipse(116.6 + Math.cos(a) * 1.5, -34 + Math.sin(a) * 6.6, 1.5, 0.9, a + i, 0, 7);
      c.fill();
    }
    c.fillStyle = "#d8332f";
    for (const [x, y] of [[117.6, -39], [118, -34.6], [117.4, -30]]) {
      c.beginPath();
      c.arc(x, y, 0.75, 0, 7);
      c.fill();
    }
    c.fill(new Path2D("M116.6 -28 l-2.6 -1.7 v3.2 Z M116.6 -28 l2.8 -1.5 v3.1 Z M116.2 -28 l-1.4 4.4 l1.6 -0.7 l0.6 1.3 l0.6 -4.8 Z"));
    // The tender crest, very small, for whoever's looking.
    c.fillStyle = "#e7c06a";
    c.fill(new Path2D("M-12.6 -36.4 h5 v3 q0 2.4 -2.5 3.4 q-2.5 -1 -2.5 -3.4 Z"));
    c.fillStyle = "#7c141e";
    c.fillRect(-12.2, -36, 2.1, 2.2);
    c.fillStyle = "#1d5238";
    c.fillRect(-10, -36, 2.1, 2.2);
    // It's been out in it.
    line("M-79 -44 C-60 -46.6 -40 -46.4 -24 -43", "rgb(238 240 250 / 0.85)", 1.2);
    line("M2 -50.6 C10 -53.8 22 -53.8 31 -50.8", "rgb(238 240 250 / 0.9)", 1.3);
    line("M70 -46 L94 -44.4", "rgb(238 240 250 / 0.6)", 0.8);
  });

const puffs = () =>
  Array.from({ length: 5 }, (_, n) => {
    const el = document.createElement("canvas");
    el.width = el.height = 96;
    const c = el.getContext("2d")!;
    const px = c.createImageData(96, 96);
    const thick = (x: number, y: number) => {
      const [u, v] = [(x - 48) / 48, (y - 48) / 48];
      return sat(1.12 - Math.hypot(u, v) * 1.5 + (fbm(x / 17 + n * 11, y / 17 + 3) - 0.5) * 1.7);
    };
    for (let y = 0; y < 96; y++)
      for (let x = 0; x < 96; x++) {
        const d = thick(x, y);
        // Thick bits stand up, and catch light from above and in front.
        const lit = sat(0.56 + (d - thick(x + 3, y - 5)) * 1.5 - (y - 48) / 190);
        px.data.set([128 + 124 * lit, 116 + 126 * lit, 116 + 116 * lit, sat(d * 1.35) ** 1.25 * 235], (y * 96 + x) * 4);
      }
    c.putImageData(px, 0, 0);
    return el;
  });


/* ------------------------------------------------------------------ who's aboard */

const [CAR, WIN, FIRST, PITCH] = [264, 27, 20, 32.6]; // a coach, a window, and where they go
const [HEAD, SILL] = [-41, -24.6];
type C = CanvasRenderingContext2D;
type Who = { hair: string; cut: "mop" | "long" | "bush" | "bun" | "flat"; scarf?: string; specs?: boolean; hat?: boolean; faces?: 1 | -1; reads?: string; skin?: string };

const blob = (c: C, colour: string, ...at: [number, number, number, number, number?][]) => {
  c.fillStyle = colour;
  for (const [x, y, rx, ry, a = 0] of at) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, 7);
    c.fill();
  }
};
const shape = (c: C, colour: string, d: string) => {
  c.fillStyle = colour;
  c.fill(new Path2D(d));
};
/** Head and shoulders, from the platform. They're lit from behind, so they're mostly hair. */
function person(c: C, x: number, w: Who, nod = 0) {
  const f = w.faces ?? 1;
  c.save();
  c.translate(x, SILL + nod);
  c.scale(f, 1);
  shape(c, "#1d1413", "M-5.6 1 C-5.4 -3.4 -3 -4.6 0 -4.8 C3 -4.6 5 -3.4 5.4 1 Z");
  if (w.cut === "bush") blob(c, w.hair, [-1.1, -8, 4.4, 4.4], [-2.6, -5.6, 3.1, 3.4], [1, -10.2, 3, 2.1]);
  if (w.cut === "long") shape(c, w.hair, "M-3.6 -8.6 C-4.6 -4 -4.4 -2 -4 0 L0.6 0 L0 -9 Z");
  if (w.scarf) {
    shape(c, w.scarf, "M-3.4 -5.2 C-1.6 -4 1.6 -4 3.2 -5.1 L3.4 -3 C1.4 -2 -1.6 -2 -3.6 -3 Z M0.6 -3.2 h2.2 v4.2 h-2.2 Z");
    shape(c, "#e0b052", "M-1.6 -4.4 h1.2 v2 h-1.2 Z M0.6 -1.6 h2.2 v0.9 h-2.2 Z");
  }
  blob(c, w.skin ?? "#c98f66", [0.35, -7.9, 2.75, 3.1]);
  blob(c, "rgb(70 28 12 / 0.35)", [-1, -7.7, 1.7, 2.9]);
  if (w.cut === "mop") shape(c, w.hair, "M-3.3 -7 C-4 -11.2 -1.6 -12.4 0.6 -12.2 C2.8 -12.2 3.9 -10.8 3.4 -9 L2.5 -10 L2 -8.8 L1.2 -9.9 L0.2 -8.9 L-0.7 -9.8 C-1.8 -8.6 -1.9 -7.4 -2 -6.2 Z M-1 -12 l-1.7 -1.2 l2.6 0.5 l1.5 -1 l0.2 1.5 Z");
  if (w.cut === "flat") shape(c, w.hair, "M-3 -6.6 C-3.6 -10.8 -1.4 -11.6 0.8 -11.5 C2.8 -11.4 3.4 -10.2 3 -9 C1 -9.8 -1 -9.4 -1.9 -6.6 Z");
  if (w.cut === "bush") shape(c, w.hair, "M-3.4 -7 C-4 -11.4 -1 -12.2 1 -11.8 C3.2 -11.5 3.7 -10 3 -8.9 C1.4 -10.1 -0.4 -9.6 -1.7 -6.8 Z");
  if (w.cut === "long") shape(c, w.hair, "M-3.4 -5.6 C-4 -11 -1.6 -11.9 0.6 -11.7 C2.8 -11.6 3.4 -10.2 2.9 -9 C1 -9.8 -0.6 -9.2 -1.6 -5 Z");
  if (w.cut === "bun") {
    blob(c, w.hair, [-1.6, -12, 1.9, 1.7]);
    shape(c, w.hair, "M-3.1 -6.8 C-3.6 -11 -1.4 -11.9 0.8 -11.6 C3 -11.4 3.3 -10 2.9 -9 C1 -9.8 -1 -9.4 -1.9 -6.8 Z");
  }
  if (w.specs) {
    c.strokeStyle = "#0f0a08";
    c.lineWidth = 0.42;
    c.beginPath();
    c.arc(0.7, -8, 0.98, 0, 7);
    c.moveTo(3.6, -8);
    c.arc(2.75, -8, 0.85, 0, 7);
    c.moveTo(-0.3, -8.1);
    c.lineTo(-1.7, -8.4);
    c.stroke();
    blob(c, "rgb(255 250 220 / 0.8)", [0.5, -8.3, 0.35, 0.3], [2.6, -8.3, 0.3, 0.3]);
  } else blob(c, "#1a0f0b", [1.2, -8, 0.36, 0.45], [2.6, -8, 0.3, 0.42]);
  if (w.hat) shape(c, "#17120f", "M-5 -10.2 C-2 -11.4 2.4 -11.4 5 -10.2 L3 -11.4 C2.4 -13.6 0.8 -15 -0.8 -17.6 C-1.8 -15.6 -2.4 -13 -3 -11.4 Z");
  if (w.reads) {
    shape(c, w.reads, "M2.6 -4.8 L7 -6 L7.6 -0.4 L3 0.6 Z");
    shape(c, "#efe2c0", "M7 -6 L7.8 -5.8 L8.3 -0.3 L7.6 -0.4 Z");
  }
  c.restore();
}

/** What's in each window before anybody starts walking about. `t` is seconds. */
const SEATS: ((c: C, x: number, t: number) => void)[][] = [
  [
    // The two who met on the train, and everything off the trolley.
    (c, x, t) => {
      person(c, x + 6.4, { hair: "#17100d", cut: "mop", specs: true, scarf: "#96242a" }, Math.sin(t * 2.1) * 0.25);
      person(c, x + 21, { hair: "#c4561f", cut: "mop", scarf: "#96242a", faces: -1, skin: "#e0a880" }, Math.sin(t * 2.6 + 1) * 0.3);
      for (const [i, colour] of ["#c8a13a", "#7a3fa0", "#d8d0bd", "#3b8c66", "#c4452c"].entries()) blob(c, colour, [x + 11 + i * 1.5, SILL - 0.9 - (i % 2) * 1.3, 1.1, 0.9]);
    },
    // Bushy, and three chapters ahead.
    (c, x, t) => person(c, x + 10, { hair: "#7b4722", cut: "bush", scarf: "#96242a", reads: "#25456e" }, Math.sin(t * 0.8) * 0.15),
    // Somebody's owl.
    (c, x, t) => {
      const [cx, y] = [x + 13.5, SILL];
      const turn = Math.sin(t * 0.7) > 0.4 ? 1 : 0;
      blob(c, "#f4f1ea", [cx, y - 4.6, 3.1, 4.3], [cx + turn * 0.3, y - 9.6, 2.6, 2.3]);
      blob(c, "rgb(60 50 50 / 0.5)", [cx - 1.4, y - 4, 0.4, 0.3], [cx + 1, y - 2.8, 0.4, 0.3], [cx + 0.3, y - 5.4, 0.35, 0.3], [cx + 1.8, y - 5, 0.4, 0.3]);
      blob(c, "#f0a52b", [cx - 0.9 + turn, y - 9.7, 0.66, 0.7], [cx + 0.9 + turn * 0.7, y - 9.7, 0.62, 0.7]);
      blob(c, "#120d0a", [cx - 0.9 + turn, y - 9.7, 0.34, 0.36], [cx + 0.9 + turn * 0.7, y - 9.7, 0.32, 0.36]);
      c.strokeStyle = "#d9ab55";
      c.lineWidth = 0.42;
      c.beginPath();
      for (let i = -3; i <= 3; i++) {
        c.moveTo(cx + i * 1.75, y);
        c.lineTo(cx + i * 1.75, y - 10.5);
        c.quadraticCurveTo(cx + i * 1.5, y - 14, cx, y - 15.2);
      }
      c.moveTo(cx - 5.3, y - 6);
      c.lineTo(cx + 5.3, y - 6);
      c.stroke();
    },
    // A toad, on the sill. He's been looking for it for an hour.
    (c, x, t) => {
      person(c, x + 7, { hair: "#4a3020", cut: "flat", scarf: "#96242a", skin: "#dca780" }, Math.abs(Math.sin(t * 1.4)) * 0.8);
      blob(c, "#5d6b2c", [x + 20, SILL - 1.5, 3, 1.9 + Math.sin(t * 3) * 0.14], [x + 22, SILL - 2.9, 1.5, 1.2]);
      blob(c, "#e3c84a", [x + 22.4, SILL - 3.7, 0.5, 0.45]);
      blob(c, "#17100b", [x + 22.5, SILL - 3.7, 0.22, 0.3]);
    },
    // Practising. It's not going to go well.
    (c, x, t) => {
      person(c, x + 8, { hair: "#2b1c16", cut: "long", scarf: "#35568f" });
      c.strokeStyle = "#7a5230";
      c.lineWidth = 0.6;
      c.beginPath();
      c.moveTo(x + 13, SILL - 2);
      c.lineTo(x + 18.6, SILL - 9.6);
      c.stroke();
      const beat = 0.7 + Math.sin(t * 5) * 0.16;
      const g = c.createRadialGradient(x + 18.8, SILL - 10, 0, x + 18.8, SILL - 10, 13);
      g.addColorStop(0, `rgb(240 248 255 / ${beat})`);
      g.addColorStop(0.16, `rgb(190 220 255 / ${beat * 0.7})`);
      g.addColorStop(1, "rgb(150 190 255 / 0)");
      c.fillStyle = g;
      c.fillRect(x, HEAD, WIN, SILL - HEAD);
    },
    (c, x) => person(c, x + 17, { hair: "#e8d9ad", cut: "flat", scarf: "#1f7a4d", faces: -1, skin: "#ecc9a8" }),
    (c, x) => {
      // Trunks. The label's come round to the front for once.
      shape(c, "#5a3420", `M${x + 3} ${SILL} v-6.4 h13 v6.4 Z`);
      shape(c, "#3d2a4d", `M${x + 5} ${SILL - 6.4} v-4.8 h10 v4.8 Z`);
      c.fillStyle = "#d6a94c";
      for (const a of [6, 12]) c.fillRect(x + a, SILL - 6.4, 0.8, 6.4);
      c.fillStyle = "#efe2c0";
      c.fillRect(x + 7.6, SILL - 4.8, 3.4, 2.4);
      blob(c, "#2c201c", [x + 21.4, SILL - 2.6, 3, 2.9], [x + 22.6, SILL - 6.4, 1.8, 1.6]);
      shape(c, "#2c201c", `M${x + 21.1} ${SILL - 7} l0.3 -2.6 l1.2 1.4 l1.2 -1.4 l0.4 2.6 Z`);
    },
  ],
  [
    (c, x) => {
      // Asleep under his coat since the station. Nobody's sure he's not dead.
      shape(c, "#5b4a38", `M${x + 4} ${SILL} C${x + 4} ${SILL - 8} ${x + 9} ${SILL - 9.4} ${x + 14} ${SILL - 8} C${x + 19} ${SILL - 6.8} ${x + 20} ${SILL - 3} ${x + 20.6} ${SILL} Z`);
      blob(c, "#b99a78", [x + 7.2, SILL - 8.8, 2.4, 2.1, -0.5]);
      blob(c, "#7d6a55", [x + 5.9, SILL - 10, 2.6, 1.6, -0.6]);
      c.fillStyle = "#8c7558";
      c.fillRect(x + 12, SILL - 6, 2.6, 2.6);
    },
    (c, x) => person(c, x + 18, { hair: "#a83f1c", cut: "long", scarf: "#96242a", faces: -1, skin: "#e6b08a" }),
    () => {},
    (c, x, t) => {
      // The magazine's the right way up. It's everything else that isn't.
      c.save();
      c.translate(x + 9, 0);
      person(c, 0, { hair: "#eadfb8", cut: "long", scarf: "#35568f", skin: "#f0cdac" });
      c.restore();
      const m = [x + 13, SILL - 7];
      shape(c, "#b8328a", `M${m[0]} ${m[1]} l8.6 -0.8 l0.6 7 l-8.8 0.8 Z`);
      shape(c, "#f3dc62", `M${m[0] + 1.2} ${m[1] + 1} l6.2 -0.6 l0.1 1.3 l-6.2 0.6 Z`);
      blob(c, "#3fc4b8", [m[0] + 4.4, m[1] + 4.2, 1.7, 1.4]);
    },
    (c, x) => person(c, x + 8, { hair: "#2a1a12", cut: "bun", scarf: "#c08d1e", hat: true, skin: "#8d5a3a" }),
    (c, x) => {
      blob(c, "#b8622a", [x + 14, SILL - 3, 5, 3.4], [x + 18.2, SILL - 6, 2.7, 2.4]);
      shape(c, "#b8622a", `M${x + 16.2} ${SILL - 7} l0.2 -3.4 l1.8 1.9 l1.7 -1.8 l0.4 3.3 Z`);
      blob(c, "#e8c14a", [x + 17.6, SILL - 6.3, 0.5, 0.35], [x + 19.2, SILL - 6.3, 0.5, 0.35]);
    },
    (c, x) => person(c, x + 13, { hair: "#1a1310", cut: "bun", specs: true, faces: -1 }),
  ],
  [
    (c, x) => {
      person(c, x + 7, { hair: "#33231a", cut: "flat", scarf: "#c08d1e" });
      person(c, x + 20, { hair: "#5b3a20", cut: "long", scarf: "#c08d1e", faces: -1 });
    },
    () => {},
    (c, x, t) => {
      // Wizard chess. She's losing a bishop.
      person(c, x + 5.6, { hair: "#1b1411", cut: "long", scarf: "#96242a" });
      person(c, x + 22, { hair: "#c4561f", cut: "flat", scarf: "#96242a", faces: -1, skin: "#e0a880" });
      for (let i = 0; i < 4; i++) blob(c, i % 2 ? "#efe6d2" : "#241a17", [x + 10.8 + i * 1.9, SILL - 1.2 - (i === 2 ? Math.max(0, Math.sin(t * 3)) * 2.4 : 0), 0.6, 1.4]);
    },
    (c, x) => person(c, x + 15, { hair: "#c9c2b8", cut: "bun", specs: true, hat: true, faces: -1, skin: "#d9b091" }),
    () => {},
    (c, x, t) => {
      // Nobody asked them to sit by the back door. They like it there.
      person(c, x + 7, { hair: "#cf5d20", cut: "mop", scarf: "#96242a", skin: "#e8b48c" }, Math.abs(Math.sin(t * 4)) * 0.8);
      person(c, x + 20.4, { hair: "#cf5d20", cut: "mop", scarf: "#96242a", skin: "#e8b48c", faces: -1 }, Math.abs(Math.cos(t * 4)) * 0.8);
    },
    (c, x, t) => {
      shape(c, "#a3352a", `M${x + 7} ${SILL} v-7 h12 v7 Z`);
      blob(c, "#f2c14b", [x + 13, SILL - 3.4, 2, 2]);
      const g = c.createRadialGradient(x + 20, SILL - 6, 0, x + 20, SILL - 6, 9);
      g.addColorStop(0, `rgb(255 170 230 / ${0.5 + Math.sin(t * 19) * 0.3})`);
      g.addColorStop(1, "transparent");
      c.fillStyle = g;
      c.fillRect(x, HEAD, WIN, SILL - HEAD);
    },
  ],
];
const windowAt = (n: number) => FIRST + n * PITCH;

/** The outside of one, with holes where the windows go. */
const coach = (n: number) =>
  make(CAR + 2, 62, (c) => {
    c.translate(1, 58);
    // Underneath: trusses, a battery box, bogies.
    c.fillStyle = "#241b17";
    c.fillRect(6, -15.6, CAR - 12, 3.6);
    for (const [x, w, h] of [[74, 26, 6], [106, 16, 4.6], [150, 30, 5.6]]) c.fillRect(x, -12.4, w, h);
    c.strokeStyle = "#3e3029";
    c.lineWidth = 0.9;
    c.stroke(new Path2D(`M60 -12 L78 -5.6 H${CAR - 78} L${CAR - 60} -12`));
    c.fillStyle = "#5a493e";
    c.fillRect(6, -12.4, CAR - 12, 0.5);
    for (const b of [19, CAR - 51]) {
      c.fillStyle = "#352a24";
      c.beginPath();
      c.roundRect(b, -11.4, 32, 3.4, 1);
      c.fill();
      c.fillStyle = "#6b5a4c";
      c.fillRect(b, -11.4, 32, 0.5);
    }
    // Side: two reds, lined out in gold.
    const side = new Path2D();
    side.roundRect(0, -45, CAR, 31.4, [4, 4, 1.4, 1.4]);
    c.fillStyle = roll(c, -46, -13, ["#c04a48", "#971f2a", "#771620", "#45090f"]);
    c.fill(side);
    c.save();
    c.clip(side);
    c.fillStyle = "rgb(40 4 8 / 0.3)";
    c.fillRect(0, -22.4, CAR, 10);
    for (let x = 4; x < CAR; x += 3.4) {
      c.fillStyle = `rgb(255 200 180 / ${0.02 + hash(x, n) * 0.035})`;
      c.fillRect(x, -22, 0.4, 8);
    }
    c.fillStyle = "rgb(255 236 220 / 0.22)";
    c.fillRect(0, -44.6, CAR, 0.6);
    c.restore();
    c.fillStyle = GOLD;
    for (const y of [-22.7, -15.4]) c.fillRect(1, y, CAR - 2, 0.42);
    c.fillStyle = "#1a0e0c";
    c.fillRect(1, -22.2, CAR - 2, 0.35);
    // Doors at both ends, with handles you have to lean out of the window for.
    for (const x of [4.6, CAR - 16.6]) {
      c.strokeStyle = "rgb(28 4 8 / 0.85)";
      c.lineWidth = 0.55;
      c.strokeRect(x, -42, 12, 27.4);
      c.fillStyle = "#f0a648";
      c.beginPath();
      c.roundRect(x + 2, -39.6, 8, 14, 1);
      c.fill();
      c.fillStyle = "rgb(60 20 8 / 0.35)";
      c.fillRect(x + 2, -39.6, 8, 2);
      c.strokeStyle = GOLD;
      c.lineWidth = 0.45;
      c.beginPath();
      c.roundRect(x + 1.3, -40.3, 9.4, 15.4, 1.5);
      c.stroke();
      c.fillStyle = "#ffe2a0";
      c.fillRect(x + 9.6, -21, 1.6, 0.7);
      c.beginPath();
      c.arc(x + 9.4, -20.6, 0.6, 0, 7);
      c.fill();
    }
    for (let i = 0; i < 7; i++) {
      const x = windowAt(i);
      c.save();
      c.globalCompositeOperation = "destination-out";
      c.beginPath();
      c.roundRect(x, HEAD, WIN, SILL - HEAD, 1.8);
      c.fill();
      c.restore();
      c.strokeStyle = "#2b0a0c";
      c.lineWidth = 1.1;
      c.beginPath();
      c.roundRect(x - 0.4, HEAD - 0.4, WIN + 0.8, SILL - HEAD + 0.8, 2.1);
      c.stroke();
      c.strokeStyle = GOLD;
      c.lineWidth = 0.5;
      c.beginPath();
      c.roundRect(x - 1.3, HEAD - 1.3, WIN + 2.6, SILL - HEAD + 2.6, 2.8);
      c.stroke();
      // The little one along the top that slides.
      c.fillStyle = "#3a0f10";
      c.fillRect(x, HEAD + 3.5, WIN, 0.65);
      c.fillRect(x + WIN / 2 - 0.3, HEAD, 0.6, 3.6);
    }
    c.fillStyle = "#f0cf86";
    c.textAlign = "center";
    c.font = '5.6px "Fell SC"';
    c.letterSpacing = "0.5px";
    c.fillText(["Hedwig at Home", "Kitchen to Windowsill", "All stations to Hogsmeadow"][n], CAR / 2, -17.4);
    c.letterSpacing = "0px";
    c.font = '5px "Bona"';
    c.fillText(["1", "2", "3"][n], 24, -17.5);
    c.fillText(["1", "2", "3"][n], CAR - 24, -17.5);
    // Roof, its ventilators, and the weather it's been through.
    c.fillStyle = "#1d1715";
    for (let x = 38; x < CAR - 20; x += 47) {
      c.beginPath();
      c.roundRect(x, -54.4, 7, 4.6, [2, 2, 0, 0]);
      c.fill();
    }
    c.fillStyle = roll(c, -52, -44, ["#4d433e", "#332a27", "#241d1b", "#15100f"]);
    c.fill(new Path2D(`M-1 -44.4 C2 -50.6 11 -51.8 20 -51.8 L${CAR - 20} -51.8 C${CAR - 11} -51.8 ${CAR - 2} -50.6 ${CAR + 1} -44.4 Z`));
    const snow = c.createLinearGradient(0, -57, 0, -48);
    snow.addColorStop(0, "#fffdf8");
    snow.addColorStop(0.6, "#dcdeeb");
    snow.addColorStop(1, "#9498b1");
    c.fillStyle = snow;
    c.beginPath();
    c.moveTo(5, -49.6);
    for (let x = 5; x <= CAR - 5; x += 2) {
      const vent = Math.max(0, 1 - Math.abs(((x - 41.5 + 23.5) % 47) - 23.5) / 5.4);
      c.lineTo(x, -51.4 - (0.7 + fbm(x / 19 + n * 7, 2) * 3.6) * Math.min(1, (x - 3) / 14, (CAR - 3 - x) / 14) - (x > 34 && x < CAR - 18 ? vent ** 0.5 * 1.7 : 0));
    }
    for (let x = CAR - 5; x >= 5; x -= 2) c.lineTo(x, -49.8 + fbm(x / 7 + n, 9) * 2.6 * Math.min(1, (x - 3) / 14, (CAR - 3 - x) / 14));
    c.fill();
  });

/** Second-hand, pale blue, and not where a car ought to be. */
const car = () =>
  make(76, 34, (c) => {
    c.translate(4, 27);
    const paint = c.createLinearGradient(0, -20, 0, 0);
    paint.addColorStop(0, "#d3ecf0");
    paint.addColorStop(0.45, "#86bccb");
    paint.addColorStop(1, "#3b6f83");
    c.fillStyle = paint;
    // The back window leans the wrong way. That's how you know.
    c.fill(new Path2D("M2 -4 C1 -9 2 -11.6 5 -12.2 L17.4 -12.8 L14.4 -20.6 C24 -22.6 33 -22.4 38.4 -20.8 L46 -12.6 C55 -12 62 -10.6 64.4 -8 L65 -3.4 L62 -2.6 L4 -2.6 Z"));
    c.fillStyle = "#ffdf9c";
    c.fill(new Path2D("M18.4 -18.8 C22 -19.8 25 -20.1 27.4 -20.1 L27.4 -13 L20.8 -12.8 Z M29.2 -20.1 C32.6 -20 35.4 -19.7 37.4 -19 L43 -12.8 L29.2 -13 Z"));
    c.save();
    c.translate(0, 11.6);
    c.scale(0.86, 0.86);
    person(c, 28.4, { hair: "#c4561f", cut: "mop", skin: "#e0a880" });
    person(c, 39.6, { hair: "#17100d", cut: "mop", specs: true });
    c.restore();
    c.fillStyle = paint;
    c.fill(new Path2D("M17.4 -12.8 L46 -12.6 C55 -12 62 -10.6 64.4 -8 L65 -3.4 L62 -2.6 L4 -2.6 L3 -9 Z"));
    c.strokeStyle = "rgb(24 52 66 / 0.75)";
    c.lineWidth = 0.45;
    c.stroke(new Path2D("M27.8 -12.6 L28.2 -3.2 M44 -12.4 C45 -9 44.6 -6 43.4 -3.2 M17.8 -12.6 L18.6 -6.4"));
    c.fillStyle = "#f3f6f4";
    c.fillRect(3, -8.4, 58, 0.7);
    c.fillStyle = "#e9eeec";
    c.beginPath();
    c.roundRect(60.4, -5, 6.4, 2, 1);
    c.roundRect(-1, -5, 6, 2, 1);
    c.fill();
    c.fillStyle = "#fff6d2";
    c.beginPath();
    c.arc(63, -8, 1.9, 0, 7);
    c.fill();
    c.fillStyle = "#d8362c";
    c.fillRect(1.8, -9.6, 1.4, 2.6);
    for (const x of [14.6, 51.6]) {
      blob(c, "#120f0f", [x, -2.4, 4.9, 4.9]);
      blob(c, "#d8dedc", [x, -2.4, 2.5, 2.5]);
      blob(c, "#5e7780", [x, -2.4, 1.1, 1.1]);
    }
    // Two trunks and a birdcage.
    c.fillStyle = "#5d3722";
    c.fillRect(17, -26, 9.4, 4.2);
    c.fillStyle = "#3d2a4d";
    c.fillRect(27.4, -25, 7, 3.2);
    c.fillStyle = "#d6a94c";
    c.fillRect(19, -26, 0.7, 4.2);
    c.fillRect(24, -26, 0.7, 4.2);
  });

/** Six legs of a journey it's only got one good one for. Chocolate, mostly. */
function frog(c: C, x: number, y: number, a: number, stretch: number) {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.strokeStyle = "#4a2410";
  c.lineWidth = 1.5;
  c.lineCap = "round";
  c.stroke(new Path2D(`M-3 1 L${-6 - stretch * 4} ${3 + stretch * 1.5} L${-4 - stretch * 7} 4.4 M3 1.4 L${5 + stretch * 2} 4.2`));
  const g = c.createLinearGradient(0, -4, 0, 4);
  g.addColorStop(0, "#c07a3e");
  g.addColorStop(0.5, "#7a4019");
  g.addColorStop(1, "#40200c");
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(0, 0, 5.2 + stretch, 3.3 - stretch * 0.4, -0.2, 0, 7);
  c.ellipse(4.2 + stretch, -1.8, 2.7, 2.2, 0, 0, 7);
  c.fill();
  blob(c, "#e8b06a", [4.8 + stretch, -3.6, 1.05, 1]);
  blob(c, "#1a0c05", [5.1 + stretch, -3.6, 0.5, 0.55]);
  blob(c, "rgb(255 232 196 / 0.8)", [-0.6, -2, 1.8, 0.5, -0.2]);
  c.restore();
}

/**
 * The line under the hero turns out to be a railway line. Put the pointer on the train and it slows right down, so you
 * can see who's on it.
 */
export function Express({ onGone, onPass }: { onGone: () => void; onPass: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const c = el.getContext("2d")!;
    const w = innerWidth;
    const H = 350;
    const RAIL = 326;
    const k = 2;
    el.width = w * k;
    el.height = H * k;
    c.imageSmoothingQuality = "high";
    const small = w < 700 ? 0.92 : 1.36;
    const step3 = CAR + 6;
    let raf = 0;
    let gone = false;
    let went = false;
    let slow = 0;
    const you = { x: -999, y: -999 };
    const root = document.documentElement;
    let catchable = false;
    const loco = engine();
    const cars = [0, 1, 2].map(coach);
    const cloud = puffs();
    const flyer = car();
    const long = 132 + 90 + 3 * step3;
    type Puff = { x: number; y: number; vx: number; vy: number; s: number; age: number; n: number; r: number; low: boolean };
    let steam: Puff[] = [];
    type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number; hue: string; s: number; fall: number };
    let sparks: Spark[] = [];
    let x = -20; // its nose, in page pixels
    let speed = 235;
    let turned = 0;
    let beat = 0;
    let clock = 0;
    let trolley = -40; // where she's got to, along the first two coaches
    let cold = 0;
    let rocket = 0.6;
    const leap = { on: false, done: false, x: 0, y: 0, vx: 0, vy: 0, a: 0, sat: 0, hops: 0 };
    const fly = { x: -140, y: RAIL - 214, a: 0 };
    const wheel = (cx: number, r: number, spokes: number, a: number, rim: string) => {
      c.save();
      c.translate(cx, -r);
      c.fillStyle = "#0f0b0a";
      c.beginPath();
      c.arc(0, 0, r, 0, 7);
      c.fill();
      c.strokeStyle = "#b9ada0";
      c.lineWidth = 0.9;
      c.stroke();
      c.strokeStyle = rim;
      c.lineWidth = 1.2;
      c.beginPath();
      c.arc(0, 0, r - 1.3, 0, 7);
      c.stroke();
      c.rotate(a);
      c.lineWidth = r > 9 ? 0.75 : 0.6;
      c.beginPath();
      for (let i = 0; i < spokes; i++) {
        const q = (i / spokes) * Math.PI * 2;
        c.moveTo(0, 0);
        c.lineTo(Math.cos(q) * (r - 1.5), Math.sin(q) * (r - 1.5));
      }
      c.stroke();
      if (r > 9) {
        // The heavy bit, opposite the pin.
        c.fillStyle = rim;
        c.beginPath();
        c.arc(0, 0, r - 2, Math.PI - 0.62, Math.PI + 0.62);
        c.fill();
      }
      c.fillStyle = "#d7b472";
      c.beginPath();
      c.arc(0, 0, r > 9 ? 1.8 : 1.2, 0, 7);
      c.fill();
      c.restore();
    };
    /** From coach pixels to page pixels. */
    const place = (car: number, along: number, up: number) => [x + (-132 - 90 - (car + 1) * step3 + 4 + along) * small, RAIL + up * small] as const;
    const crackle = (px: number, py: number, n: number, hues: string[], power: number, fall = 160) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = power * (0.35 + Math.random() * 0.65);
        sparks.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 0.6 + Math.random() * 0.7, hue: hues[i % hues.length], s: 0.8 + Math.random() * 1.1, fall });
      }
    };
    /** One coach's worth of lit windows, and whoever's in them just now. */
    const inside = (n: number, cx: number) => {
      const g = c.createLinearGradient(0, HEAD, 0, SILL);
      g.addColorStop(0, "#ffe9b0");
      g.addColorStop(0.55, "#f8bd66");
      g.addColorStop(1, "#c97834");
      c.fillStyle = g;
      c.fillRect(cx + 16, HEAD - 1, CAR - 32, SILL - HEAD + 2);
      for (let i = 0; i < 7; i++) {
        const wx = cx + windowAt(i);
        // Panelling, a lamp, a rack with somebody's case on it.
        c.fillStyle = "rgb(122 58 22 / 0.35)";
        c.fillRect(wx - 3, HEAD, 3, 20);
        c.fillRect(wx, HEAD + 11.4, WIN, 6);
        c.fillStyle = "rgb(90 40 14 / 0.55)";
        c.fillRect(wx, HEAD + 5.6, WIN, 0.5);
        if (hash(i, n) > 0.45) c.fillRect(wx + 4 + hash(n, i) * 9, HEAD + 3.8, 8, 1.9);
        c.fillStyle = "#fffbe8";
        c.beginPath();
        c.arc(wx + WIN / 2, HEAD + 4.4, 1, 0, 7);
        c.fill();
      }
      // The trolley goes down the corridor, behind the seats.
      if (n < 2) {
        const at = n === 0 ? cx + trolley : cx + trolley + step3;
        if (at > cx - 30 && at < cx + CAR + 30) {
          const bob = Math.abs(Math.sin(clock * 5)) * 0.5;
          c.save();
          c.translate(at, 0);
          c.scale(-1, 1);
          person(c, 0, { hair: "#cfc6bb", cut: "bun", skin: "#e2ac86" }, -1.4 - bob);
          shape(c, "#f3e8d4", `M-3 ${SILL + 0.4} L-2.6 ${SILL - 5.4 - bob} L2.8 ${SILL - 5.4 - bob} L3.2 ${SILL + 0.4} Z`);
          c.fillStyle = "#8a5a2c";
          c.fillRect(8, SILL - 5.4, 16, 0.9);
          c.fillRect(8, SILL - 1.4, 16, 0.9);
          c.fillStyle = "#d8a24a";
          for (const a of [8, 23.2]) c.fillRect(a, SILL - 7.4, 0.8, 9);
          const sweets = ["#c4452c", "#7a3fa0", "#3b8c66", "#e2b33c", "#d86a9a", "#3f79c4"];
          for (let i = 0; i < 11; i++) blob(c, sweets[(i * 5) % 6], [10 + (i % 6) * 2.4 + (i > 5 ? 1.2 : 0), SILL - 6.4 - (i > 5 ? 1.9 : 0) - bob * 0.4, 1.2, 1.1]);
          for (let i = 0; i < 5; i++) blob(c, sweets[(i * 3 + 1) % 6], [10.6 + i * 2.9, SILL - 2.4, 1.2, 0.9]);
          c.restore();
        }
      }
      SEATS[n].forEach((seat, i) => seat(c, cx + windowAt(i), clock + i * 1.3 + n));
      if (n === 1 && cold > 0.01) {
        // Something tall goes along the corridor, and the lamps don't care for it.
        const dx = cx + CAR - 20 - ((clock * 17) % (CAR + 40)) + 20;
        const chill = c.createRadialGradient(dx, SILL - 6, 0, dx, SILL - 6, 58);
        chill.addColorStop(0, `rgb(10 16 30 / ${0.9 * cold})`);
        chill.addColorStop(0.45, `rgb(16 26 46 / ${0.74 * cold})`);
        chill.addColorStop(1, "rgb(20 30 50 / 0)");
        c.fillStyle = chill;
        c.fillRect(cx + 16, HEAD - 1, CAR - 32, SILL - HEAD + 2);
        c.globalAlpha = cold;
        shape(c, "#05070c", `M${dx - 5} ${SILL + 1} C${dx - 6.6} ${SILL - 6} ${dx - 5} ${HEAD + 3} ${dx - 1.4} ${HEAD + 1.6} C${dx + 2.2} ${HEAD + 1} ${dx + 4.6} ${HEAD + 5} ${dx + 5.4} ${SILL - 5} C${dx + 7.6} ${SILL - 3} ${dx + 7} ${SILL} ${dx + 9} ${SILL + 1} Z`);
        blob(c, "#1c2536", [dx - 2.4, HEAD + 5.2, 1.5, 2.1, 0.2]);
        c.strokeStyle = "#8d98a8";
        c.lineWidth = 0.55;
        c.stroke(new Path2D(`M${dx - 4.6} ${SILL - 5} l-4 -1.6 l-2 0.7 M${dx - 8.6} ${SILL - 6.6} l-2.2 -0.8 M${dx - 8.6} ${SILL - 6.4} l-1.6 1.6`));
        c.globalAlpha = 1;
      }
    };
    /** Coloured bulbs along the gutter. They go round. */
    const fairy = (cx: number, n: number) => {
      const hues = ["#ff6a54", "#ffd36a", "#7fe08f", "#7fb8ff"];
      c.strokeStyle = "#143020";
      c.lineWidth = 0.6;
      c.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = cx + 8 + i * 20.7;
        c.moveTo(a, -44.8);
        c.quadraticCurveTo(a + 10.3, -41.4, a + 20.7, -44.8);
      }
      c.stroke();
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 48; i++) {
        const u = (i % 4) / 4 + 0.125;
        const [bx, by] = [cx + 8 + (Math.floor(i / 4) + u) * 20.7, -44.6 + 4 * u * (1 - u) * 1.7];
        const on = 0.55 + 0.45 * Math.sin(clock * 3.2 + i * 1.57 + n);
        blob(c, hues[i % 4], [bx, by + 0.6, 0.72, 0.95]);
        c.globalAlpha = on * 0.34;
        blob(c, hues[i % 4], [bx, by + 0.6, 2.7, 2.7]);
        c.globalAlpha = 1;
      }
      c.globalCompositeOperation = "source-over";
    };
    /** The tree's tied on with string, on top of the coal. */
    const tree = () => {
      c.save();
      c.translate(-58, -41);
      c.rotate(-0.09 + Math.sin(turned * 0.9) * 0.012);
      for (let t = 0; t < 4; t++) {
        const [y, half] = [-3 - t * 4.6, 9.2 - t * 2.1];
        shape(c, ["#17351f", "#1f4629", "#285733", "#33693f"][t], `M${-half} ${y} Q${-half * 0.4} ${y - 1.2} 0 ${y - 7.4} Q${half * 0.4} ${y - 1.2} ${half} ${y} Q${half * 0.5} ${y + 1.5} 0 ${y + 0.7} Q${-half * 0.5} ${y + 1.5} ${-half} ${y} Z`);
        blob(c, "rgb(244 246 255 / 0.8)", [-half * 0.62, y - 0.7, 1.7, 0.5, -0.3], [half * 0.4, y - 1.8, 1.3, 0.45, 0.5]);
      }
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 9; i++) {
        const y = -3.6 - i * 1.9;
        const px = Math.sin(i * 2.4) * (8 - i * 0.8);
        const on = 0.5 + 0.5 * Math.sin(clock * 2.4 + i * 2);
        blob(c, ["#ffcf66", "#ff7a5c", "#9fd0ff"][i % 3], [px, y, 0.75, 0.75]);
        c.globalAlpha = on * 0.35;
        blob(c, "#ffb45a", [px, y, 2.8, 2.8]);
        c.globalAlpha = 1;
      }
      blob(c, "#fff3c0", [0, -24.4, 1.1, 1.1]);
      c.globalAlpha = 0.4;
      blob(c, "#ffd67a", [0, -24.4, 4, 4]);
      c.restore();
    };
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.max(0, Math.min(0.04, (now - last) / 1000));
      last = now;
      clock += dt;
      const box = el.getBoundingClientRect();
      const over = you.y - box.top > RAIL - 78 * small && you.y - box.top < RAIL + 6 && you.x < x && you.x > x - long * small;
      slow += ((over ? 1 : 0) - slow) * Math.min(1, dt * 3);
      const v = (w < 700 ? 150 : speed) * (1 - slow * 0.84);
      x += v * dt;
      turned += (v * dt) / (12 * small);
      c.setTransform(k, 0, 0, k, 0, 0);
      c.clearRect(0, 0, w, H);
      // The rail, where there's a light on it.
      const g = c.createLinearGradient(x - long * small, 0, x + 130, 0);
      g.addColorStop(0, "rgb(255 196 116 / 0)");
      g.addColorStop(0.12, "rgb(255 196 116 / 0.55)");
      g.addColorStop(0.86, "rgb(255 206 130 / 0.75)");
      g.addColorStop(1, "rgb(255 206 130 / 0)");
      c.fillStyle = g;
      c.fillRect(x - long * small, RAIL - 0.5, long * small + 130, 1.3);
      if (Math.floor(turned / (Math.PI / 2)) !== beat) {
        beat = Math.floor(turned / (Math.PI / 2));
        if (x < w + 260) {
          steam.push({ x: x - 25 * small, y: RAIL - 54 * small, vx: v * 0.22, vy: -62 - Math.random() * 16, s: 13, age: 0, n: beat % 5, r: Math.random() * 7, low: false });
          if (beat % 2) steam.push({ x: x - 24 * small, y: RAIL - 9, vx: v * 0.45, vy: -8, s: 8, age: 0, n: (beat + 2) % 5, r: Math.random() * 7, low: true });
          hush(beat % 2 ? 420 : 520, 0.05 * (1 - slow * 0.6), 0.12);
          // Cinders.
          for (let i = 0; i < 2; i++) sparks.push({ x: x - 25 * small, y: RAIL - 55 * small, vx: v * 0.3 + Math.random() * 30, vy: -70 - Math.random() * 60, age: 0, life: 0.7 + Math.random() * 0.5, hue: "#ffa24a", s: 0.7, fall: 40 });
        }
        if (beat % 3 === 0 && x - long * small < w) hush(170, 0.04, 0.09);
      }
      for (const p of steam) {
        p.age += dt;
        p.vx += (air.wind * 26 - p.vx) * dt * 1.5;
        p.vy *= 1 - dt * 0.75;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.s += (p.low ? 24 : 38) * dt * (1 - p.age * 0.18);
        p.r += dt * 0.35 * (p.n % 2 ? 1 : -1);
      }
      steam = steam.filter((p) => p.age < (p.low ? 1.4 : 3));
      const draw = (low: boolean) => {
        for (const p of steam) {
          if (p.low !== low) continue;
          const life = p.age / (low ? 1.4 : 3);
          c.globalAlpha = sat(p.age * 9) * (1 - life) ** 1.4 * (low ? 0.5 : 0.62);
          c.save();
          c.translate(p.x, p.y);
          c.rotate(p.r);
          c.drawImage(cloud[p.n], -p.s, -p.s, p.s * 2, p.s * 2);
          c.restore();
        }
        c.globalAlpha = 1;
      };
      draw(false);
      // Late for it, and not on the rails at all.
      if (x > w * 0.42 || fly.x > -140) {
        const chase = x > w ? 260 : v * 1.05 + (Math.min(w * 0.72, x - 230) - fly.x) * 0.55;
        fly.x += Math.max(40, chase) * dt;
        const bob = Math.sin(clock * 1.7) * 7 + Math.sin(clock * 4.3) * 1.6;
        fly.a += (Math.cos(clock * 1.7) * 0.07 - 0.05 - fly.a) * dt * 4;
        const fy = fly.y + bob + (fly.x > w * 0.8 ? -(fly.x - w * 0.8) * 0.12 : 0);
        c.save();
        c.translate(fly.x, fy);
        c.rotate(fly.a);
        const s = w < 700 ? 0.8 : 1.15;
        c.scale(s, s);
        c.globalCompositeOperation = "lighter";
        c.save();
        c.translate(26, -7);
        c.scale(1, 0.2);
        const beam = c.createRadialGradient(0, 0, 0, 0, 0, 96);
        beam.addColorStop(0, "rgb(255 236 180 / 0.6)");
        beam.addColorStop(0.2, "rgb(255 228 160 / 0.2)");
        beam.addColorStop(1, "rgb(255 226 150 / 0)");
        c.fillStyle = beam;
        c.fillRect(0, -96, 100, 192);
        c.restore();
        c.globalCompositeOperation = "source-over";
        c.drawImage(flyer, -40, -28, 76, 34);
        c.restore();
        if (Math.random() < dt * 9) sparks.push({ x: fly.x - 38, y: fy + 1, vx: -20 - Math.random() * 40, vy: (Math.random() - 0.5) * 20, age: 0, life: 0.8, hue: "#cfd8dc", s: 1.4, fall: -14 });
      }
      c.save();
      c.translate(x, RAIL);
      c.scale(small, small);
      c.translate(-132, 0);
      const nod = (i: number) => Math.sin(turned * 0.9 + i * 1.7) * 0.28;
      const xs = [0, 1, 2].map((i) => -90 - (i + 1) * step3 + 4);
      // Light from the windows, on the snow by the track.
      c.save();
      c.globalCompositeOperation = "lighter";
      c.scale(1, 0.62);
      xs.forEach((cx, n) => {
        for (let i = 0; i < 7; i++) {
          const px = cx + windowAt(i) + WIN / 2;
          const wash = c.createRadialGradient(px, 0, 0, px, 0, 25);
          wash.addColorStop(0, `rgb(255 170 80 / ${0.2 * (n === 1 ? 1 - cold * 0.7 : 1)})`);
          wash.addColorStop(1, "rgb(255 150 60 / 0)");
          c.fillStyle = wash;
          c.fillRect(px - 25, 1.2, 50, 26);
        }
      });
      c.restore();
      c.globalCompositeOperation = "lighter";
      const lamp = c.createRadialGradient(125, -27, 0, 125, -27, 34);
      lamp.addColorStop(0, "rgb(255 240 196 / 0.75)");
      lamp.addColorStop(0.15, "rgb(255 214 140 / 0.26)");
      lamp.addColorStop(1, "rgb(255 190 110 / 0)");
      c.fillStyle = lamp;
      c.fillRect(90, -62, 70, 70);
      // A long soft reach ahead of it, not a searchlight.
      c.save();
      c.translate(125, -26);
      c.scale(1, 0.17);
      const reach = c.createRadialGradient(20, 0, 0, 20, 0, 190);
      reach.addColorStop(0, "rgb(255 220 150 / 0.2)");
      reach.addColorStop(0.4, "rgb(255 206 130 / 0.07)");
      reach.addColorStop(1, "rgb(255 200 120 / 0)");
      c.fillStyle = reach;
      c.fillRect(0, -190, 220, 380);
      c.restore();
      c.globalCompositeOperation = "source-over";
      // She works her way back from the engine, and stops at every window.
      trolley = CAR - 6 - clock * 15;
      const middle = place(1, CAR / 2, 0)[0];
      cold += ((middle > w * 0.12 && middle < w * 0.95 ? 1 : 0) - cold) * dt * 0.9;
      cars.forEach((car, i) => {
        const cx = xs[i];
        if (x + (cx + CAR - 132) * small < -20 || x + (cx - 132) * small > w + 20) return;
        for (const at of [25, 45, CAR - 45, CAR - 25]) wheel(cx + at, 5.6, 8, turned * 2.1, "#4a3c34");
        c.save();
        c.translate(0, nod(i + 1));
        inside(i, cx);
        c.drawImage(car, cx - 1, -58, CAR + 2, 62);
        // A bit of sky on the glass.
        c.save();
        c.beginPath();
        for (let n = 0; n < 7; n++) c.rect(cx + windowAt(n), HEAD, WIN, SILL - HEAD);
        c.clip();
        c.fillStyle = "rgb(255 255 255 / 0.1)";
        for (let n = 0; n < 7; n++) {
          const a = cx + windowAt(n);
          c.fill(new Path2D(`M${a + 3} ${HEAD} h5 l-7 17 h-5 Z M${a + 10} ${HEAD} h2 l-7 17 h-2 Z`));
        }
        c.restore();
        fairy(cx, i);
        c.restore();
        c.fillStyle = "#14100f";
        c.fillRect(cx + CAR, -20, 7, 3);
        for (let n = 0; n < 4; n++) {
          c.fillStyle = n % 2 ? "#241c19" : "#0f0b0a";
          c.fillRect(cx + CAR + 0.4 + n * 1.4, -41, 1.4, 25);
        }
      });
      // On the back: a red lamp, and some advice.
      const back = xs[2];
      c.fillStyle = "#1b1412";
      c.fillRect(back - 4, -21, 4, 3);
      blob(c, "#ff5a3c", [back - 2.2, -26, 1.7, 2]);
      c.globalCompositeOperation = "lighter";
      const red = c.createRadialGradient(back - 2.2, -26, 0, back - 2.2, -26, 22);
      red.addColorStop(0, "rgb(255 70 40 / 0.55)");
      red.addColorStop(1, "rgb(255 40 20 / 0)");
      c.fillStyle = red;
      c.fillRect(back - 25, -49, 46, 46);
      c.globalCompositeOperation = "source-over";
      tree();
      for (const at of [-70, -45, -18]) wheel(at, 8, 10, turned * 1.5, "#6b1219");
      for (const at of [103, 119]) wheel(at, 6, 8, turned * 2, "#6b1219");
      for (const at of [30, 57, 84]) wheel(at, 12, 14, turned, "#7c141e");
      c.drawImage(loco, -88, -62 + nod(0), 236, 66);
      // The fire, seen from the side of it.
      c.globalCompositeOperation = "lighter";
      const fire = c.createRadialGradient(16, -32, 0, 16, -32, 26);
      fire.addColorStop(0, `rgb(255 140 50 / ${0.26 + Math.sin(clock * 13) * 0.05 + Math.sin(clock * 31) * 0.04})`);
      fire.addColorStop(1, "rgb(255 110 30 / 0)");
      c.fillStyle = fire;
      c.fillRect(-12, -60, 56, 56);
      c.globalCompositeOperation = "source-over";
      // Rods.
      const [px, py] = [Math.cos(turned) * 5.4, -12 + Math.sin(turned) * 5.4];
      const steel = (x0: number, y0: number, x1: number, y1: number, wide: number) => {
        c.lineCap = "round";
        c.strokeStyle = "#1a1513";
        c.lineWidth = wide + 0.9;
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1, y1);
        c.stroke();
        c.strokeStyle = "#cfc6ba";
        c.lineWidth = wide;
        c.stroke();
      };
      const head = 57 + px + Math.sqrt(1140 - (py + 13.4) ** 2);
      steel(head, -13.4, 100, -13.4, 1.1);
      steel(30 + px, py, 84 + px, py, 1.7);
      steel(57 + px, py, head, -13.4, 1.5);
      c.fillStyle = "#e7c988";
      for (const at of [30, 57, 84]) {
        c.beginPath();
        c.arc(at + px, py, 1.3, 0, 7);
        c.fill();
      }
      c.restore();
      draw(true);
      // The one that got away.
      const [fx, fy] = place(1, windowAt(2) + 13, SILL - 1);
      if (!leap.done && !leap.on && fx > w * (w < 700 ? 0.3 : 0.36)) Object.assign(leap, { on: true, x: fx, y: fy, vx: v * 0.5 + 70, vy: -330, a: -0.6 });
      if (leap.on) {
        if (leap.sat > 0) leap.sat -= dt;
        else {
          leap.vy += 780 * dt;
          leap.x += leap.vx * dt;
          leap.y += leap.vy * dt;
          leap.a = Math.atan2(leap.vy, leap.vx * 2.4) * 0.8;
          if (leap.y > RAIL - 5 && leap.vy > 0 && leap.hops < 5) {
            leap.y = RAIL - 5;
            leap.hops++;
            leap.sat = 0.34 + Math.random() * 0.3;
            leap.vx = 92 + Math.random() * 60;
            leap.vy = -250 - Math.random() * 90;
            leap.a = 0;
            ping(210, 0.03, 0.1, "triangle");
          }
          if (leap.y > H + 30 || leap.x > w + 30) Object.assign(leap, { on: false, done: true });
        }
        const near = Math.hypot(you.x - leap.x, you.y - box.top - leap.y) < 30;
        if (near !== catchable) root.style.cursor = (catchable = near) ? "pointer" : "";
        if (leap.on) frog(c, leap.x, leap.y, leap.sat > 0 ? 0 : leap.a, leap.sat > 0 ? 0 : 0.8);
      } else if (catchable) {
        catchable = false;
        root.style.cursor = "";
      }
      // The back door's open, and there's a box marked Do Not.
      rocket -= dt * (1 - slow * 0.5);
      const [bx, by] = place(2, -4, -34);
      if (rocket < 0 && bx > -60 && bx < w + 40) {
        rocket = 0.55 + Math.random() * 0.8;
        const [px, py] = [bx - 26 - Math.random() * 70, by - 46 - Math.random() * 76];
        const hues = [["#ffd36a", "#fff3c0", "#ff9a4a"], ["#ff7ac0", "#ffd0ea", "#c46bff"], ["#8fe6a0", "#e8ffd8", "#5cc4ff"]][Math.floor(Math.random() * 3)];
        for (let i = 0; i < 10; i++) sparks.push({ x: bx + (px - bx) * (i / 10), y: by + (py - by) * (i / 10) ** 0.8, vx: 0, vy: 8, age: -i * 0.022, life: 0.32, hue: hues[0], s: 0.9, fall: 10 });
        window.setTimeout(() => {
          if (gone) return;
          crackle(px, py, 42, hues, 118);
          hush(1500, 0.05, 0.3);
        }, 230);
      }
      c.globalCompositeOperation = "lighter";
      for (const s of sparks) {
        s.age += dt;
        if (s.age < 0) continue;
        s.vx *= 1 - dt * 1.9;
        s.vy = s.vy * (1 - dt * 1.9) + s.fall * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const life = sat(1 - s.age / s.life);
        c.globalAlpha = life;
        c.strokeStyle = s.hue;
        c.lineWidth = s.s;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(s.x, s.y);
        c.lineTo(s.x - s.vx * 0.045, s.y - s.vy * 0.045);
        c.stroke();
        c.globalAlpha = life * 0.22;
        blob(c, s.hue, [s.x, s.y, s.s * 3.2, s.s * 3.2]);
      }
      sparks = sparks.filter((s) => s.age < s.life);
      c.globalAlpha = 1;
      c.globalCompositeOperation = "source-over";
      if (!went && x > w / 2 - 384) {
        went = true;
        onPass();
        air.gust = 1;
      }
      if (x - long * small > w + 90 && !steam.length && !leap.on && fly.x > w + 120) return onGone();
      raf = requestAnimationFrame(step);
    };
    const look = (e: PointerEvent) => Object.assign(you, { x: e.clientX, y: e.clientY });
    const grab = (e: PointerEvent) => {
      look(e);
      const y = e.clientY - el.getBoundingClientRect().top;
      if (!leap.on || Math.hypot(e.clientX - leap.x, y - leap.y) > 34) return;
      e.preventDefault();
      e.stopPropagation();
      Object.assign(leap, { on: false, done: true });
      crackle(leap.x, leap.y, 26, ["#ffdf9a", "#c07a3e", "#fff3d0"], 90);
      [0, 80, 170].forEach((ms, i) => window.setTimeout(() => ping(900 + i * 320, 0.03, 0.4), ms));
      find("frog");
    };
    addEventListener("pointermove", look, { passive: true });
    addEventListener("pointerdown", grab, true);
    // Give the whistle a moment. It's only polite.
    const t = window.setTimeout(() => {
      last = performance.now();
      raf = requestAnimationFrame(step);
    }, 500);
    return () => {
      gone = true;
      root.style.cursor = "";
      clearTimeout(t);
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", look);
      removeEventListener("pointerdown", grab, true);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="eve-express" />;
}
