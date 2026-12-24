export default async ({ cdp, ev, nap }) => {
  await cdp("Profiler.enable"); await cdp("Profiler.setSamplingInterval", { interval: 1000 });
  for (const label of ["0-4s", "4-8s", "8-12s"]) {
    await cdp("Profiler.start"); 
    const f = await ev("new Promise(r=>{let n=0,w=0,l=performance.now(),s=l;const f=t=>{n++;w=Math.max(w,t-l);l=t;t-s<4000?requestAnimationFrame(f):r(Math.round(n/((t-s)/1000))+' fps, worst '+Math.round(w))};requestAnimationFrame(f)})");
    const { profile: p } = await cdp("Profiler.stop");
    const by = new Map(p.nodes.map((n) => [n.id, n])); const self = {}; const parent = new Map(); for (const n of p.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
    const incl = {};
    p.samples.forEach((id, i) => { const dt = p.timeDeltas[i] / 1000; const n = by.get(id).callFrame; const k = `${n.functionName || "anon"} ${n.url.split("/").pop().split("?")[0]}:${n.lineNumber}`; self[k] = (self[k] ?? 0) + dt; const seen = new Set(); for (let q = id; q; q = parent.get(q)) { const f = by.get(q).callFrame; if (!f.url.includes("/src/")) continue; const kk = `${f.functionName || "anon"} ${f.url.split("/").pop().split("?")[0]}:${f.lineNumber}`; if (!seen.has(kk)) { seen.add(kk); incl[kk] = (incl[kk] ?? 0) + dt; } } });
    const show = (o, n) => Object.entries(o).filter(([k]) => !k.includes("(idle)")).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${Math.round(v)}ms ${k}`).join("\n  ");
    console.log(label, f, "\n self:\n  " + show(self, 7), "\n inclusive:\n  " + show(incl, 12));
  }
};
