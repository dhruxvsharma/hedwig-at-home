// node shot.mjs name query w h [scale] [selector to scroll to] [offset]
import { writeFileSync } from "node:fs";
const [name, query, w, h, scale = "1.5", sel = "", off = "0", wait = "2500"] = process.argv.slice(2);
const t = await (await fetch("http://127.0.0.1:9377/json/new?about:blank", { method: "PUT" })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const wait4 = new Map(); const logs = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) wait4.get(d.id)?.(d.result ?? d); else if (d.method === "Runtime.exceptionThrown") logs.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); };
const cdp = (method, params = {}) => new Promise((r) => { wait4.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (e) => (await cdp("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true })).result?.value;
await cdp("Runtime.enable"); await cdp("Page.enable");
await cdp("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: +scale, mobile: false });
await cdp("Page.navigate", { url: "http://localhost:5213/" + query });
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 60; i++) { await nap(250); if (await ev("!!document.querySelector('main')")) break; }
await ev("document.fonts.ready.then(()=>1)");
if (sel) await ev(`window.scrollTo({top: document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect().top + scrollY - ${off}, behavior:'instant'}); 1`);
await nap(+wait);
const { data } = await cdp("Page.captureScreenshot", { format: "png" });
writeFileSync(`out/${name}.png`, Buffer.from(data, "base64"));
if (logs.length) console.log(logs.join("\n").slice(0, 900));
await fetch("http://127.0.0.1:9377/json/close/" + t.id); process.exit(0);
