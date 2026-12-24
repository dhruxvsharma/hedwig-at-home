// what stalls the page after it's settled, and whether it ever stops
import { ev, nap, go, size, bye, cdp, ws } from "./bar-lib.mjs";
await size(1440, 900, 1.25); await go("http://localhost:5221/?owls", 2000);
await ev("window.__f=[];(()=>{let l=performance.now();const g=t=>{if(t-l>45)__f.push([Math.round(t),Math.round(t-l)]);l=t;requestAnimationFrame(g)};requestAnimationFrame(g)})()");
const all = []; let fin; const over = new Promise((r) => (fin = r)); ws.addEventListener("message", (e) => { const d = JSON.parse(e.data); if (d.method === "Tracing.dataCollected") all.push(...d.params.value.filter((x) => x.dur > 30000 || x.name === "TimeStamp" || x.name === "thread_name")); if (d.method === "Tracing.tracingComplete") fin(); });
await cdp("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline"] } }); const base = await ev("console.timeStamp('go');performance.now()"); await nap(32000); await cdp("Tracing.end"); await over;
console.log("stalls [at ms, long]:", await ev("JSON.stringify(__f)")); const g = all.find((e) => e.name === "TimeStamp")?.ts ?? 0;
all.filter((e) => e.ph === "X" && e.ts > g && ["GPUTask", "FunctionCall", "TimerFire", "FireAnimationFrame", "FireIdleCallback", "HandlePostMessage", "Commit", "Layout", "UpdateLayoutTree"].includes(e.name)).sort((a, b) => a.ts - b.ts).slice(0, 60).forEach((e) => console.log(((e.ts - g) / 1000 + base).toFixed(0), (e.dur / 1000).toFixed(0) + "ms", e.name, (e.args?.data?.functionName ?? "") + " " + (e.args?.data?.url ?? "").split("/").pop().split("?")[0] + ":" + (e.args?.data?.lineNumber ?? "")));
await bye();
