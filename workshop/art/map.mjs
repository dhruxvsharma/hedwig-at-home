// node bake.mjs jobs.json  -> out/<name>.png
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const base = "http://127.0.0.1:9378";

const t = await (await fetch(base + "/json/new?about:blank", { method: "PUT" })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const w = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); w.get(d.id)?.(d.result ?? d); };
const cdp = (method, params = {}) => new Promise((r) => { w.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (expression) => { const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description?.slice(0, 900)); return r.result?.value; };
await cdp("Page.enable"); await cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
await cdp("Page.navigate", { url: "file:///D:/temp/hedwig-owls/bake/bake.html" }); await new Promise((r) => setTimeout(r, 400));
const src = {}; for (const f of ["common", "trace", "show"]) src[f] = readFileSync(f + ".glsl", "utf8"); for (const f of readdirSync("scenes")) src["scenes/" + f.replace(".glsl", "")] = readFileSync("scenes/" + f, "utf8");
await cdp("Page.enable"); await cdp("Page.navigate", { url: "file:///D:/temp/hedwig-owls/bake/map.html" }); await new Promise((r) => setTimeout(r, 400));
const f = { fell: readFileSync("../eve/src/eve/im-fell-english.woff2").toString("base64"), "im-fell-english-sc": readFileSync("../eve/src/eve/im-fell-english-sc.woff2").toString("base64"), tom: readFileSync("../eve/src/eve/tom.woff2").toString("base64") };
await ev("window.__f=" + JSON.stringify(f) + ";1"); const u = await ev("go()"); const b = Buffer.from(u.split(",")[1], "base64"); writeFileSync("../eve/src/owls/map.webp", b); console.log(Math.round(b.length / 1024) + "KB"); await fetch(base + "/json/close/" + t.id); process.exit(0);
