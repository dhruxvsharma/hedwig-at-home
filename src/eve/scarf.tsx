import { fbm, hash, sat, useCanvas } from "./eve";
import { HOUSES, useEggs } from "./store";
import { laid } from "./weather";

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const GRYFF = { wool: ["#7d1c22", "#a8363a", "#4a0d12"], trim: ["#b98324", "#e0b052", "#744c10"] };

/** Between one part of the page and the next, somebody's put down their scarf. It has its name sewn in, like everything. */
export function Scarf({ seed, tape }: { seed: number; tape: string }) {
  const { house } = useEggs();
  const ref = useCanvas(
    (c, w, h) => {
      const k = c.canvas.width / w;
      const { wool, trim } = house ? HOUSES[house] : GRYFF;
      const yarn = [wool, trim].map((y) => y.map(rgb));
      // It goes off both sides. Nobody's ever found the end of one of these.
      const [x0, x1] = [-20, w + 20];
      const mid = (x: number) => h / 2 - 3 + Math.sin((x - w / 2) / 262 + seed * 1.6) * 11 + Math.sin(x / 97 + seed * 3) * 2.6;
      const half = (x: number) => 17.4 + Math.sin(x / 83 + seed * 2) * 2.1;
      const [COURSE, WALE] = [6.7, 5.4];
      // Two pale, two red, and round again, and the odd one's allowed to be a stitch out.
      const stripe = (i: number) => ([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1][((i % 20) + 20) % 20] as 0 | 1);
      const [W, H] = [c.canvas.width, c.canvas.height];
      const tall = new Float32Array(W * H);
      const kind = new Int8Array(W * H).fill(-1);
      const pit = new Float32Array(W * H);
      for (let py = 0; py < H; py++)
        for (let px = 0; px < W; px++) {
          const [x, y] = [px / k, py / k];
          if (x < x0 - 3 || x > x1 + 3) continue;
          const fuzz = (fbm(x / 1.7, y / 1.7 + seed) - 0.5) * 2;
          const v = (y - mid(x)) / half(x);
          const edge = (1 - Math.abs(v)) * half(x) + fuzz;
          const end = Math.min(x - x0, x1 - x) + fuzz;
          if (edge < 0 || end < 0) continue;
          const across = (v * 16) / WALE + 40;
          const q = Math.abs(across - Math.floor(across) - 0.5) * 2; // 0 in the middle of a stitch, 1 between two
          const p = (x + Math.sin(across * 1.7 + x / 60) * 0.5) / COURSE + (1 - q) * 0.62;
          const i = Math.floor(p);
          const f = (p - i - 0.5) * 2;
          const leg = Math.sqrt(Math.max(0, 1 - f * f * 0.92)) * Math.sqrt(Math.max(0, 1 - ((q - 0.5) * 2) ** 2 * 0.9));
          const ply = Math.sin((f * 3.4 + q * 4.2) * 2.1) * 0.16;
          // It rolls under at the edges, and it isn't lying quite flat.
          const roll = Math.sqrt(sat(1 - Math.max(0, 1 - edge / 6) ** 2)) * 4.6;
          const fold = Math.sin(x / 31 + v * 1.5 + fbm(x / 70, seed) * 8) * 1.7 + (fbm(x / 34 + seed * 5 + v * 0.5, v * 0.7 + 3) - 0.5) * 10;
          const at = py * W + px;
          tall[at] = roll + fold + (leg + ply) * 1.05;
          pit[at] = leg;
          kind[at] = stripe(i + seed * 7 + (hash(i, Math.floor(across)) > 0.985 ? 1 : 0));
        }
      const img = c.createImageData(W, H);
      for (let py = 1; py < H - 1; py++)
        for (let px = 1; px < W - 1; px++) {
          const at = py * W + px;
          if (kind[at] < 0) continue;
          const nx = (tall[at - 1] - tall[at + 1]) * k * 0.5;
          const ny = (tall[at - W] - tall[at + W]) * k * 0.5;
          const long = Math.sqrt(nx * nx + ny * ny + 1);
          const light = sat((nx * -0.34 + ny * -0.62 + 0.62) / long);
          const [base, hot, dark] = yarn[kind[at]];
          const shade = sat(light * 1.32 - (1 - pit[at]) * 0.42);
          const hair = (hash(px * 0.7, py * 1.3) - 0.5) * 13;
          for (let i = 0; i < 3; i++) {
            const tone = shade < 0.55 ? dark[i] * 0.42 + (base[i] - dark[i] * 0.42) * (shade / 0.55) : base[i] + (hot[i] - base[i]) * ((shade - 0.55) / 0.45) * 1.1;
            img.data[at * 4 + i] = tone * 0.94 + hair;
          }
          img.data[at * 4 + 3] = 255;
        }
      const flat = document.createElement("canvas");
      flat.width = W;
      flat.height = H;
      flat.getContext("2d")!.putImageData(img, 0, 0);
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(flat, 0, 0);
      c.restore();
      // It's been out here a while.
      for (let x = 20, n = 0; x < w - 60; x += 47, n++) {
        const run = Array.from({ length: 13 }, (_, i) => ({ x: x + (i / 12) * 47, y: mid(x + (i / 12) * 47) - half(x + (i / 12) * 47) + 1.8 }));
        if (hash(n, seed + 3) > 0.26) laid(c, run, 0.75 + hash(n, seed) * 0.35, n + seed * 11);
      }
      if (w < 420) return;
      // A name tape. Four corners of red cotton, one of them coming away.
      const tx = w / 2 + (seed % 2 ? Math.min(w / 2 - 170, 190) : -Math.min(w / 2 - 40, 330));
      c.save();
      c.translate(tx, mid(tx) + 0.4);
      c.rotate(Math.atan2(mid(tx + 60) - mid(tx), 60));
      c.font = '8.8px "Fell SC"';
      c.letterSpacing = "1.1px";
      const wide = c.measureText(tape).width + 15;
      c.shadowColor = "rgb(0 0 0 / 0.6)";
      c.shadowBlur = 2.5 * k;
      c.shadowOffsetY = 1.2 * k;
      const linen = c.createLinearGradient(0, -7, 0, 7);
      linen.addColorStop(0, "#f7eedb");
      linen.addColorStop(1, "#d3c4a6");
      c.fillStyle = linen;
      c.beginPath();
      for (let i = 0; i <= 26; i++) c.lineTo((i / 26) * wide, -6.6 + Math.sin(i * 0.8) * 0.3);
      for (let i = 26; i >= 0; i--) c.lineTo((i / 26) * wide, 6.4 + Math.sin(i * 0.7 + 1) * 0.3);
      c.fill();
      c.shadowColor = "transparent";
      c.strokeStyle = "rgb(120 92 60 / 0.16)";
      c.lineWidth = 0.35;
      for (let y = -5.8; y < 6; y += 0.95) {
        c.beginPath();
        c.moveTo(0.5, y);
        c.lineTo(wide - 0.5, y);
        c.stroke();
      }
      c.fillStyle = "#9c2228";
      c.textAlign = "left";
      c.fillText(tape, 8, 3);
      c.strokeStyle = "#a02a2e";
      c.lineWidth = 0.75;
      for (const [sx, sy] of [[2.2, -4.6], [2.2, 4.4], [wide - 2.2, -4.6], [wide - 2.2, 4.4]]) {
        c.beginPath();
        c.moveTo(sx - 1.6, sy - 1.4);
        c.lineTo(sx + 1.6, sy + 1.4);
        c.moveTo(sx + 1.6, sy - 1.4);
        c.lineTo(sx - 1.6, sy + 1.4);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(wide - 1.4, 5.4);
      c.bezierCurveTo(wide + 3, 8, wide + 1, 12, wide + 6, 13);
      c.stroke();
      c.restore();
    },
    [house],
  );
  return (
    <div aria-hidden className="eve-scarf">
      <canvas ref={ref} />
    </div>
  );
}
