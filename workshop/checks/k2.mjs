import { writeFileSync } from "node:fs";
export default async ({ ev, nap, cdp }) => {
await ev(`document.querySelector('.eve-who').scrollIntoView({block:'center',behavior:'instant'})`); await nap(2800);
const rs = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('.eve-who li')].map(e=>{const r=e.getBoundingClientRect();return [r.x+60,r.y+r.height/2]}))`));
const a = JSON.parse(await ev(`(()=>{const r=document.querySelector('.eve-album').getBoundingClientRect();return JSON.stringify([r.x,r.y+scrollY,r.width,r.height])})()`));
const clip = { x: a[0]+600, y: a[1]-10, width: 400, height: 330, scale: 1 };
const film = async (name, ms, n) => { const s = Date.now(), got = []; while (Date.now() - s < ms) { const at = Date.now() - s; const { data } = await cdp("Page.captureScreenshot", { format: "jpeg", quality: 90, optimizeForSpeed: true, clip }); got.push([at, data]); }
 const out=[]; for (let i = 0; i < n; i++) { const w = (ms * i) / (n - 1); const g = got.reduce((p, b) => Math.abs(b[0] - w) < Math.abs(p[0] - w) ? b : p); out.push(g[0]); writeFileSync(`out/${name}${i}.png`, Buffer.from(g[1], "base64")); } console.log(name, got.length, out.join(" ")); };
const go = (x, y) => cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
await go(...rs[1]); await film("ko", 900, 10); await nap(900);
await go(...rs[2]); await film("kn", 1000, 10); await nap(500);
await go(200, 40); await film("kc", 450, 5);
};
