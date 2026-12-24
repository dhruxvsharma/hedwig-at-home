const base = "http://127.0.0.1:9378";
for (let i = 0; i < 40; i++) { try { await fetch(base + "/json/version"); break; } catch { await new Promise((r) => setTimeout(r, 250)); } }
const run = async (url, detail) => {
  const t = await (await fetch(base + "/json/new?about:blank", { method: "PUT" })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const w = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); w.get(d.id)?.(d.result ?? d); };
  const cdp = (method, params = {}) => new Promise((r) => { w.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
  await cdp("Page.enable"); await cdp("Profiler.enable"); await cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1.25, mobile: false });
  if (detail) { await cdp("Profiler.setSamplingInterval", { interval: 1000 }); await cdp("Profiler.start"); }
  await cdp("Page.navigate", { url }); await new Promise((r) => setTimeout(r, 9000));
  const prof = detail && (await cdp("Profiler.stop")).profile;
  const { result } = await cdp("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression: `new Promise(r=>{const o=new PerformanceObserver(l=>{const e=l.getEntries();r({fcp:Math.round(performance.getEntriesByType('paint')[0]?.startTime),long:e.filter(x=>x.duration>90).map(x=>[Math.round(x.startTime),Math.round(x.duration)]),total:Math.round(e.reduce((n,x)=>n+x.duration,0))})});o.observe({type:'longtask',buffered:true});setTimeout(()=>r('none'),1500)})` });
  console.log(url, JSON.stringify(result.value));
  if (prof) {
    const nodes = new Map(prof.nodes.map((n) => [n.id, n])); for (const n of prof.nodes) for (const c of n.children ?? []) nodes.get(c).up = n;
    const inc = new Map(), self = new Map();
    prof.samples.forEach((s, i) => { const ms = (prof.timeDeltas[i + 1] ?? 0) / 1000; const seen = new Set(); let n = nodes.get(s); const sk = n.callFrame.functionName + " " + n.callFrame.url.split("/").pop().split("?")[0]; self.set(sk, (self.get(sk) ?? 0) + ms);
      for (; n; n = n.up) { const f = n.callFrame; if (!/src\//.test(f.url)) continue; const k = (f.functionName || "(anon)") + " " + f.url.split("/").pop().split("?")[0] + ":" + (f.lineNumber + 1); if (!seen.has(k)) { seen.add(k); inc.set(k, (inc.get(k) ?? 0) + ms); } } });
    const show = (m, n) => [...m].sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => "  " + Math.round(v) + "ms " + k).join("\n");
    console.log("inclusive\n" + show(inc, 34) + "\nself\n" + show(self, 10));
  }
  await fetch(base + "/json/close/" + t.id);
};
await run("http://localhost:5221/?owls", false);
if (process.env.DEEP) await run("http://localhost:5221/?owls", true);
process.exit(0);
