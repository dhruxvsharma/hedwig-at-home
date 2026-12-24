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

for (const [mode, name, w, h, mobile] of [["owls", "owl-phone", 390, 844, true], ["owls", "owl-tablet", 820, 1100, true]]) {
  await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2.5, mobile }); await cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await cdp("Page.navigate", { url: "http://localhost:5221/?" + mode });
  const out = await ev(`new Promise((done) => { const q = () => { const b = document.querySelector('button[data-state]'); const st = b && [...b.querySelectorAll('span[aria-hidden]')].find(x => x.querySelector('canvas')); if (!st || st.style.opacity !== '1') return requestAnimationFrame(q);
    const [slip, letter, bird] = st.querySelectorAll('canvas'); const B = b.getBoundingClientRect(); const X = 60, T = 130, W = B.width + 120, H = B.height + 170, K = 2.5; const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    for (const e of [letter, bird]) { const w = e.offsetWidth, h = e.offsetHeight; const m = new DOMMatrix(getComputedStyle(e).transform); g.drawImage(e, (e.offsetLeft + m.e + X) * K, (e.offsetTop + m.f + T) * K, w * K, h * K); }
    done(JSON.stringify({ w: B.width, h: B.height, W, H, url: c.toDataURL('image/webp', 0.86) })); }; q(); })`);
  const o = JSON.parse(out); writeFileSync("src/assets/hello-" + name + ".webp", Buffer.from(o.url.split(",")[1], "base64")); console.log(name, o.w, o.h, o.W, o.H, Math.round(o.url.length * 0.75 / 1024) + " KB");
}
await bye();