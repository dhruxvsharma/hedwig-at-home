// node bake.mjs jobs.json  -> out/<name>.png
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const base = "http://127.0.0.1:" + (process.env.PORT ?? 9378);
const jobs = JSON.parse(readFileSync(process.argv[2]));
const t = await (await fetch(base + "/json/new?about:blank", { method: "PUT" })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const w = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); w.get(d.id)?.(d.result ?? d); };
const cdp = (method, params = {}) => new Promise((r) => { w.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => { const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.slice(0, 900)); return r.result?.value; };
await cdp("Page.enable"); await cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
await cdp("Page.navigate", { url: "file:///D:/temp/hedwig-owls/bake/bake.html" }); await new Promise((r) => setTimeout(r, 400));
const src = {}; for (const f of ["fir", "common", "set", "trace", "show"]) src[f] = readFileSync(f + ".glsl", "utf8"); for (const f of readdirSync("scenes")) src["scenes/" + f.replace(".glsl", "")] = readFileSync("scenes/" + f, "utf8");
for (const f of readdirSync("own")) src["own/" + f.replace(".glsl", "")] = readFileSync("own/" + f, "utf8");
for (const f of ["bona","im-fell-english-sc"]) src["font/" + f] = readFileSync("../eve/src/eve/" + f + ".woff2").toString("base64");
await ev("window.__src=" + JSON.stringify(src) + ";1");
const t0 = Date.now();
try { for (const j of jobs) { const s = Date.now(); const url = await ev(`bake(${JSON.stringify(j)})`); writeFileSync(`out/${j.name}.png`, Buffer.from(url.split(",")[1], "base64")); if (jobs.length < 12) console.log(j.name, Date.now() - s + "ms"); } } catch (e) { console.log(String(e)); }
console.log("total", Date.now() - t0); await fetch(base + "/json/close/" + t.id); process.exit(0);
