import { ev, nap, go, size, mouse, bye, cdp, ws } from "./bar-lib.mjs";
const [tag, css = ""] = process.argv.slice(2); await size(1440, 900, 1.25); await go("http://localhost:5221/bar-bench.html?owls", 3000);
await ev(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(css)};document.head.append(s)})()`); await nap(500);
const at = async (q) => { const b = JSON.parse(await ev(`JSON.stringify(document.querySelector('${q}').getBoundingClientRect())`)); return [b.x + b.width / 2, b.y + b.height / 2]; };
const all = []; let fin; const over = new Promise((r) => (fin = r)); ws.addEventListener("message", (e) => { const d = JSON.parse(e.data); if (d.method === "Tracing.dataCollected") all.push(...d.params.value); if (d.method === "Tracing.tracingComplete") fin(); });
const pts = []; for (const q of [".bar-name", ".bar-tool", ".bar-tool:nth-child(2)", ".bar-tool:nth-child(3)"]) pts.push(await at(q));
await cdp("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "gpu"] } }); await ev("console.timeStamp('go')"); for (const p of pts) { await mouse("mouseMoved", ...p); await nap(450); } await cdp("Tracing.end"); await over;
const g = all.find((e) => e.name === "TimeStamp")?.ts ?? 0; const big = all.filter((e) => e.ph === "X" && e.name === "GPUTask" && e.dur > 12000 && e.ts > g).sort((a, b) => a.ts - b.ts); console.log(tag.padEnd(12), big.map((e) => `${((e.ts - g) / 1000).toFixed(0)}:${(e.dur / 1000).toFixed(0)}ms`).join("  ") || "no freeze"); await bye();
