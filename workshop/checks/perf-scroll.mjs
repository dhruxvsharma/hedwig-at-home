// node perf.mjs url [cpuSlowdown] [w] [h]  -> load milestones, long tasks, heaviest functions; then a steady scroll to the bottom
const [url, slow = "1", w = "1440", h = "900", prof = "1"] = process.argv.slice(2);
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
await cdp("Emulation.setDeviceMetricsOverride", { width: +w, height: +h, deviceScaleFactor: +w < 700 ? 3 : 1, mobile: +w < 700 }); await cdp("Emulation.setCPUThrottlingRate", { rate: +slow });
await cdp("Page.addScriptToEvaluateOnNewDocument", { source: "window.__l=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>__l.push([Math.round(e.startTime),Math.round(e.duration)]))).observe({type:'longtask',buffered:true});window.__p={};new PerformanceObserver(l=>l.getEntries().forEach(e=>__p[e.name]=Math.round(e.startTime))).observe({type:'paint',buffered:true});new PerformanceObserver(l=>l.getEntries().forEach(e=>__p.lcp=Math.round(e.startTime))).observe({type:'largest-contentful-paint',buffered:true});" });
if (+prof) { await cdp("Profiler.enable"); await cdp("Profiler.setSamplingInterval", { interval: 1000 }); await cdp("Profiler.start"); }
const top = (p, n) => { const by = new Map(p.nodes.map((x) => [x.id, x])); const par = new Map(); p.nodes.forEach((x) => x.children?.forEach((c) => par.set(c, x.id))); const self = {}, tot = {}; p.samples.forEach((s, i) => { const dt = p.timeDeltas[i] / 1000; const k = (x) => x.callFrame.functionName + " " + x.callFrame.url.split("/").pop().split("?")[0] + ":" + (x.callFrame.lineNumber + 1); let x = by.get(s); self[k(x)] = (self[k(x)] ?? 0) + dt; const seen = new Set(); while (x) { if (!seen.has(k(x))) { seen.add(k(x)); tot[k(x)] = (tot[k(x)] ?? 0) + dt; } x = by.get(par.get(x.id)); } }); const f = (o, skip) => Object.entries(o).filter(([k]) => !skip || (/\.tsx?:/.test(k) )).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => Math.round(v) + " " + k).join("\n  "); return "SELF\n  " + f(self) + "\nTOTAL\n  " + f(tot, true); };
await cdp("Page.navigate", { url }); await nap(+(process.env.LOAD ?? 9000));
const sum = (a) => a.reduce((n, [, d]) => n + d, 0);
let l = JSON.parse(await ev("JSON.stringify(__l)")); console.log("paints", await ev("JSON.stringify(__p)"), "KB", Math.round(bytes / 1024), "reqs", reqs, "\nload tasks sum", sum(l), JSON.stringify(l));
if (+prof) { await cdp("Profiler.stop"); await cdp("Profiler.start"); }
await ev("__l.length=0"); const r = await ev("new Promise(r=>{const H=document.documentElement.scrollHeight-innerHeight;let y=0,l=performance.now(),g=[];const q=n=>{g.push(n-l);y+=Math.min(60,n-l)*.75;l=n;scrollTo({top:y,behavior:'instant'});y<H?requestAnimationFrame(q):r([Math.round(H),g.length,g.filter(x=>x>50).length,Math.round(Math.max(...g))].join(' '))};requestAnimationFrame(q)})");
l = JSON.parse(await ev("JSON.stringify(__l)")); console.log("scroll (height, frames, over 50ms, worst):", r, "tasks sum", sum(l), JSON.stringify(l), "KB", Math.round(bytes / 1024));
if (+prof) { const { profile } = await cdp("Profiler.stop"); console.log(top(profile, 46)); }
if (logs.length) console.log("ERR", logs.slice(0, 3)); await bye();
