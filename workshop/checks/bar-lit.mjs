import { ev, nap, go, size, mouse, clip, bye, logs } from "./bar-lib.mjs"; const btn = { button: "left", clickCount: 1 };
await size(1440, 900, 1.25); const at = async (q) => { const b = JSON.parse(await ev(`JSON.stringify(document.querySelector('${q}').getBoundingClientRect())`)); return [b.x + b.width / 2, b.y + b.height / 2]; };
const press = async (p) => { await mouse("mousePressed", ...p, btn); await mouse("mouseReleased", ...p, btn); };
for (const m of ["owls", "pigeons&light"]) { await go("http://localhost:5221/bar-bench.html?" + m, 1300); const n = m.slice(0, 4), c = [540, 0, 360, 100]; const a = await at(".bar-tool"), l = await at(".bar-tool:nth-child(2)"), w = await at(".bar-name");
  await mouse("mouseMoved", ...a); await nap(500); await press(a); await nap(1100); await clip(`lit-${n}-0`, c, 2); await mouse("mouseMoved", ...l); await nap(500); await press(l); await nap(1100); await clip(`lit-${n}-1`, c, 2); await mouse("mouseMoved", ...w); await nap(700); await press(w); await nap(900); await clip(`lit-${n}-2`, c, 2); await press(w); await mouse("mouseMoved", 100, 600); await nap(900); await clip(`lit-${n}-3`, c, 2); }
console.log(logs[0] ?? "no errors"); await bye();
