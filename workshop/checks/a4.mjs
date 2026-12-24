// films a spell: W=Name N=frames T=secs S=start
import { writeFileSync } from "node:fs";
export default async ({ cdp, ev, nap, shot, top, press }) => {
const W = process.env.W, N = +(process.env.N || 9), T = +(process.env.T || 5), S = +(process.env.S || 0.2);
await top(".eve-diary", 60); await nap(1500); if (process.env.C) await shot("cov"); await press(".eve-diary .is-out"); await nap(1700);
if (W === "none") return shot("g0");
await ev(`[...document.querySelectorAll('.eve-diary .is-spells button')].find(b=>b.textContent.includes('${W}')).click()`);
await ev(`new Promise(r=>{const q=()=>document.querySelector('.eve-diary').dataset.spell?r(1):requestAnimationFrame(q);q()})`);
const gaps = ev(`new Promise(r=>{const a=[];let l=performance.now(),s=l;const f=n=>{a.push(n-l);l=n;n-s<${T * 1000}?requestAnimationFrame(f):r(JSON.stringify({n:a.length,max:Math.max(...a.slice(1)),slow:a.filter(x=>x>34).length}))};requestAnimationFrame(f)})`);
const s = Date.now(); const got = [];
while ((Date.now() - s) / 1000 < T + S) { const at = (Date.now() - s) / 1000; const { data } = await cdp("Page.captureScreenshot", { format: "jpeg", quality: 92, optimizeForSpeed: true }); got.push([at, data]); }
console.log(W, got.length, await gaps);
for (let i = 0; i < N; i++) { const want = S + (T * i) / (N - 1); const g = got.reduce((a, b) => (Math.abs(b[0] - want) < Math.abs(a[0] - want) ? b : a)); writeFileSync(`out/g${W.slice(0,4)}${i}.png`, Buffer.from(g[1], "base64")); process.stdout.write(g[0].toFixed(2) + " "); }
await nap(5200); await shot("g" + W.slice(0,4) + "z");
};
