// node perf.mjs url [cpuSlowdown] [w] [h]  -> load milestones, long tasks, heaviest functions; then a steady scroll to the bottom
let [url, slow = "1", w = "1440", h = "900", prof = "1"] = process.argv.slice(2);
import { spawn } from "node:child_process"; import { rmSync, writeFileSync } from "node:fs"; process.on("uncaughtException", (e) => { console.log(String(e.stack)); try { bye(); } catch { chrome.kill(); process.exit(1); } });
const port = 9400 + Math.floor(Math.random() * 400), dir = "D:/temp/hedwig-owls/cold/" + port, base = "http://127.0.0.1:" + port;
const chrome = spawn("C:/Program Files/Google/Chrome/Application/chrome.exe", ["--headless=new", "--user-data-dir=" + dir, "--no-first-run", "--disable-component-update", "--disable-background-networking", "--disable-default-apps", "--disable-sync", "--no-default-browser-check", "--hide-scrollbars", "--use-angle=d3d11", "--enable-gpu", "--remote-debugging-port=" + port, "about:blank"], { stdio: "ignore", env: { ...process.env, TEMP: "D:\\temp\\hedwig-owls\\tmp", TMP: "D:\\temp\\hedwig-owls\\tmp" } });
for (let i = 0; i < 60; i++) { try { await fetch(base + "/json/version"); break; } catch { await new Promise((r) => setTimeout(r, 150)); } } await new Promise((r) => setTimeout(r, 1500));
const bye = async () => { try { await Promise.race([cdp("Browser.close"), new Promise((r) => setTimeout(r, 1500))]); } catch {} chrome.kill(); await new Promise((r) => setTimeout(r, 700)); try { rmSync(dir, { recursive: true, force: true }); } catch {} process.exit(0); };
setTimeout(() => { console.log("too long"); bye(); }, +(process.env.MAX ?? 55000));
const t = await (await fetch(base + "/json/new?about:blank", { method: "PUT" })).json();
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const W = new Map(); const logs = []; let bytes = 0, reqs = 0;
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) W.get(d.id)?.(d.result ?? d); else if (d.method === "Runtime.exceptionThrown") logs.push(d.params.exceptionDetails.exception?.description); else if (d.method === "Network.loadingFinished") { bytes += d.params.encodedDataLength; reqs++; } };
const cdp = (method, params = {}) => new Promise((r) => { W.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const ev = async (e) => (await cdp("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true })).result?.value;
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
await cdp("Emulation.setFocusEmulationEnabled", { enabled: true }); await cdp("Runtime.enable"); await cdp("Page.enable"); await cdp("Network.enable"); await cdp("Network.setCacheDisabled", { cacheDisabled: true });

await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2.5, mobile: false });
await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
for (const mode of ["owls", "pigeons"]) { await cdp("Page.navigate", { url: "http://localhost:5221/?" + mode }); await nap(4000); await ev("document.querySelector('[aria-label=\"Turn the letter over\"]').scrollIntoView({block:'center'})"); 
  for (let i = 0; i < 80; i++) { await nap(250); if (await ev("getComputedStyle(document.querySelector('[aria-label=\"Turn the letter over\"] canvas')).opacity") === "1") break; } await nap(2500);
  const o = JSON.parse(await ev("(()=>{const c=document.querySelector('[aria-label=\"Turn the letter over\"] canvas');return JSON.stringify({w:c.width,h:c.height,cw:c.offsetWidth,ch:c.offsetHeight,url:c.toDataURL('image/webp',.84)})})()"));
  writeFileSync("out/close-" + mode + ".webp", Buffer.from(o.url.split(",")[1], "base64")); console.log(mode, o.w, o.h, o.cw, o.ch, Math.round(o.url.length * .75 / 1024) + " KB"); }
await bye();