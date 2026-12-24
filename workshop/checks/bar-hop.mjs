// frames of the drop with the page's own clock slowed, so every one is caught
import { ev, nap, go, size, mouse, bye, cdp, logs, writeFileSync } from "./bar-lib.mjs";
const m = process.argv[2]; await cdp("Page.addScriptToEvaluateOnNewDocument", { source: "(()=>{const q=[];let c=0;const real=performance.now.bind(performance);let man=false;const raf=window.requestAnimationFrame.bind(window);performance.now=()=>man?c:real();window.requestAnimationFrame=f=>man?(q.push(f),q.length):raf(f);window.__hold=()=>{c=real();man=true};window.__tick=(ms)=>{c+=ms;const a=q.splice(0);a.forEach(f=>f(c))};window.__free=()=>{man=false;q.splice(0).forEach(f=>raf(f))}})()" });
await size(1440, 900, 1); await go("http://localhost:5221/bar-bench.html?" + m, 1500);
const at = async (q, dx = 0) => { const b = JSON.parse(await ev(`JSON.stringify(document.querySelector('${q}').getBoundingClientRect())`)); return [b.x + b.width / 2 + dx, b.y + b.height / 2]; };
const T = ":nth-child"; const moves = { a: [".bar-tool", `.bar-tool${T}(2)`], b: [".bar-tool", `.bar-tool${T}(3)`], c: [".bar-name", `.bar-tool${T}(2)`], d: [`.bar-tool${T}(3)`, "button.bar-birds"], e: ["button.bar-birds", `.bar-tool${T}(3)`] };
for (const [k, [p, q]] of Object.entries(moves)) { await mouse("mouseMoved", ...(await at(p))); await nap(900); await ev("__hold()"); await mouse("mouseMoved", ...(await at(q))); await nap(30);
  for (let i = 0; i < 12; i++) { await ev(`__tick(${i < 10 ? 24 : 50})`); const { data } = await cdp("Page.captureScreenshot", { format: "png", clip: { x: 540, y: 0, width: 360, height: 90, scale: 1.5 } }); writeFileSync(`out/bar/hop-${m}-${k}-${String(i).padStart(2, "0")}.png`, Buffer.from(data, "base64")); }
  await ev("__free()"); }
console.log(logs[0] ?? "no errors"); await bye();
