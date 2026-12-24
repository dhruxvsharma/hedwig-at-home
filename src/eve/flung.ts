import { rnd, type Flung } from "./eve";
const r = rnd(77);
const some = (a: number, b: number) => a + r() * (b - a);
const passing: Flung[] = Array.from({ length: 14 }, (_, i) => ({ x: some(-660, 660), y: 0, r: 0, s: some(0.34, 0.5), back: false, w: i, passing: true }));
const heap: (Flung & { row: number; i: number })[] = [];
for (const side of [-1, 1])
  for (let row = 0; row < 5; row++)
    for (let i = 0; i < 6 - row; i++) {
      const s = some(0.62, 0.72);
      const a = some(-0.3, 0.3) * (row ? 1 : 0.55);
      const x = side * (240 + i * 98 + row * 34 + some(-14, 14));
      heap.push({ row, i, x, y: 704 - (Math.abs(Math.sin(a)) * 126 + Math.cos(a) * 49) * s - row * 31 - some(0, 5), r: a, s, back: r() > 0.42, w: Math.floor(r() * 6), plain: r() > 0.7 });
    }
heap.sort((a, b) => a.row - b.row);
/** One no, two noes, and after that you've only yourself to blame. */
export const POST: Flung[][] = [[], heap.filter((h) => !h.row && h.i < 2), [...passing.slice(0, 6), ...heap.filter((h) => h.row < 2)], [...passing, ...heap]];
