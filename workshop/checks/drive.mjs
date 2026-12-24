// node drive.mjs w h scale steps.mjs
import { writeFileSync } from "node:fs";
const [w, h, scale, file, query = "?owls"] = process.argv.slice(2);
const base = "http://127.0.0.1:9378";
const t = await (await fetch(base + "/json/new?about:blank", { method: "PUT" })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const w4 = new Map(); const logs = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) w4.get(d.id)?.(d.result ?? d); else if (d.method === "Runtime.exceptionThrown") logs.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text); else if (d.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(d.params.type)) logs.push(d.params.args.map((a) => a.value ?? a.description).join(" ")); };
const cdp = (method, params = {}) => new Promise((r) => { w4.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (e) => { const r = await cdp("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true }); return r.exceptionDetails ? "ERR " + r.exceptionDetails.exception?.description : r.result?.value; };
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (name, clip) => { if (clip) clip = { ...clip, y: clip.y + (await ev("scrollY")) }; const { data } = await cdp("Page.captureScreenshot", { format: "png", ...(clip && { clip: { ...clip, scale: 1 } }) }); writeFileSync(`out/${name}.png`, Buffer.from(data, "base64")); };
const top = (sel, off = 40) => ev(`window.scrollTo({top: document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect().top + scrollY - ${off}, behavior:'instant'}); 1`);
const click = async (x, y) => { for (const type of ["mouseMoved", "mousePressed", "mouseReleased"]) await cdp("Input.dispatchMouseEvent", { type, x, y, button: type === "mouseMoved" ? "none" : "left", clickCount: 1 }); };
const press = async (sel) => { const p = await ev(`(()=>{const b=(${sel.startsWith("(") ? sel : `document.querySelector(${JSON.stringify(sel)})`}).getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()`); if (!Array.isArray(p)) return console.log("no", sel, p); await click(...p); };
const type = async (s) => { for (const ch of s) { await cdp("Input.dispatchKeyEvent", { type: "keyDown", text: ch, key: ch }); await cdp("Input.dispatchKeyEvent", { type: "keyUp", key: ch }); await nap(20); } };
await cdp("Emulation.setFocusEmulationEnabled", { enabled: true }); await cdp("Runtime.enable"); await cdp("Page.enable");
await cdp("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: +scale, mobile: +w < 700 });
await cdp("Page.navigate", { url: "http://localhost:5221/" + query });
for (let i = 0; i < 80; i++) { await nap(250); if (await ev("!!document.querySelector('main')")) break; }
await ev("document.fonts.ready.then(()=>1)");
const kill = setTimeout(() => { console.log("too long", logs.join("\n")); process.exit(1); }, 75000);
try { await (await import("./" + file)).default({ cdp, ev, nap, shot, top, click, press, type }); } catch (e) { console.log(e); }
if (logs.length) console.log([...new Set(logs)].join("\n").slice(0, 1500));
await fetch(base + "/json/close/" + t.id); clearTimeout(kill); process.exit(0);
