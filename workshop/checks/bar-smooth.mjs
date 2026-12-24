// node bar-smooth.mjs url label : frames and who spent them, resting then sweeping the icons
import { ev, nap, go, size, mouse, bye, cdp } from "./bar-lib.mjs"; import { ws } from "./bar-lib.mjs";
const [url, label] = process.argv.slice(2); await size(1440, 900, 1.25); await go(url, 11000);
const at = async (q) => { const b = JSON.parse(await ev(`JSON.stringify(document.querySelector('${q}').getBoundingClientRect())`)); return [b.x + b.width / 2, b.y + b.height / 2]; };
const pts = []; for (const q of [".bar-tool", ".bar-tool:nth-child(2)", ".bar-tool:nth-child(3)"]) pts.push(await at(q));
const ev2 = []; ws.addEventListener("message", (e) => { const d = JSON.parse(e.data); if (d.method === "Tracing.dataCollected") ev2.push(...d.params.value); });
await ev("window.__f=[];(()=>{let l=performance.now();const g=t=>{__f.push(t-l);l=t;requestAnimationFrame(g)};requestAnimationFrame(g)})()");
const sweep = async (move) => { for (let k = 0; k < 6; k++) for (const p of k % 2 ? [...pts].reverse() : pts) { if (move) await mouse("mouseMoved", ...p); await nap(200); } };
const stat = () => ev("(()=>{const f=__f.splice(0).slice(3).sort((a,b)=>a-b);return f.length+' frames, middle '+f[f.length>>1].toFixed(1)+', 95% '+f[Math.floor(f.length*.95)].toFixed(1)+', worst '+f.at(-1).toFixed(0)})()");
for (const move of [false, true]) { await stat(); await sweep(move); console.log(label, move ? "moving " : "resting", await stat()); }
if (!process.env.NOTRACE) { let done; const end = new Promise((r) => (done = r)); ws.addEventListener("message", (e) => JSON.parse(e.data).method === "Tracing.tracingComplete" && done());
for (const move of [false, true]) { ev2.length = 0; const over = new Promise((r) => ws.addEventListener("message", function f(e) { if (JSON.parse(e.data).method === "Tracing.tracingComplete") { ws.removeEventListener("message", f); r(); } })); await cdp("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "disabled-by-default-devtools.timeline"] } }); await sweep(move); await cdp("Tracing.end"); await over;
  const t = {}; ev2.forEach((e) => { if (e.ph === "X" && ["FunctionCall", "FireAnimationFrame", "UpdateLayoutTree", "Layout", "Paint", "PrePaint", "Layerize", "Commit", "RasterTask", "GPUTask", "CompositeLayers", "EventDispatch"].includes(e.name)) { t[e.name] ??= [0, 0]; t[e.name][0] += e.dur / 1000; t[e.name][1]++; } });
  console.log(label, move ? "moving " : "resting", Object.entries(t).sort((a, b) => b[1][0] - a[1][0]).map(([k, [ms, n]]) => `${k} ${ms.toFixed(0)}ms/${n}`).join("  ")); } }
await bye();
