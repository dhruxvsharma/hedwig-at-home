// node bar-film.mjs name mode w h : frames of one move, straight from the screen
import { ev, nap, go, size, mouse, bye, cdp, logs, writeFileSync } from "./bar-lib.mjs";
const [name, m, w = "1440", h = "900"] = process.argv.slice(2); await size(+w, +h, 1); await go("http://localhost:5221/bar-bench.html?" + m, 1500);
const at = async (q, dx = 0) => { const b = JSON.parse(await ev(`JSON.stringify(document.querySelector('${q}').getBoundingClientRect())`)); return [b.x + b.width / 2 + dx, b.y + b.height / 2]; };
const press = async (q) => { const [x, y] = await at(q); await mouse("mouseMoved", x, y); for (const type of ["mousePressed", "mouseReleased"]) await mouse(type, x, y, { button: "left", clickCount: 1 }); };
const slide = async (x0, x1, y, ms) => { const t0 = performance.now(); let t; while ((t = (performance.now() - t0) / ms) < 1) { await mouse("mouseMoved", x0 + (x1 - x0) * t, y); await nap(8); } };
const frames = []; let zero = 0; const { default: _ } = { default: 0 };
const film = async (act, ms, every, box) => { const t0 = performance.now(); const p = act(); let n = 0; while (performance.now() - t0 < ms) { const t = Math.round(performance.now() - t0); const r = await cdp("Page.captureScreenshot", { format: "png", optimizeForSpeed: true, clip: { x: 0, y: 0, width: 1, height: 1, scale: 1 } }).catch(() => null); void r; } await p; };
// pictures are slow and make the page wait, so the clock is slowed down instead: everything's timed by the page's own animations
const cast = []; const { ws } = await import("./bar-lib.mjs");
ws.addEventListener("message", (e) => { const d = JSON.parse(e.data); if (d.method !== "Page.screencastFrame") return; cast.push([d.params.metadata.timestamp * 1000, d.params.data]); void cdp("Page.screencastFrameAck", { sessionId: d.params.sessionId }); });
const shoot = async (tag, act, ms) => { cast.length = 0; await cdp("Page.startScreencast", { format: "jpeg", quality: 92, everyNthFrame: 1 }); const t0 = Date.now(); const p = act(); await nap(ms); await p; await cdp("Page.stopScreencast"); cast.forEach(([t, d]) => writeFileSync(`out/bar/film-${tag}-${String(Math.round(t - t0) + 1000).padStart(5, "0")}.jpg`, Buffer.from(d, "base64"))); console.log(tag, cast.length, "frames"); };
if (name === "hover") { await cdp("Emulation.setCPUThrottlingRate",{rate:1}); const [a, y] = await at(".bar-name"); const [b] = await at(".bar-birds"); await mouse("mouseMoved", a, y); await nap(500); await shoot("hover", () => slide(a, b - 16, y, 900), 1500); }
if (name === "lean") { await shoot("lean", async () => { for (let i = 0; i < 14; i++) { await mouse("mouseWheel", 700, 600, { deltaX: 0, deltaY: 90 }); await nap(40); } }, 1700); const [x, y] = await at(".bar-pill"); await nap(300); await shoot("back", () => mouse("mouseMoved", x, y), 800); }
if (name === "open") { const [x, y] = await at(".bar-name"); await mouse("mouseMoved", x, y); await nap(500); await shoot("open", () => press(".bar-name"), 900); await nap(300); await shoot("walk", () => press(".bar-list li:nth-child(4) a"), 1900); }
console.log(logs[0] ?? "no errors"); await bye();
