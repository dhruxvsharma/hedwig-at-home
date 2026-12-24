export default async ({ ev, nap, shot, cdp, top }) => { await nap(1500);
await shot("fnav", { x: 420, y: 0, width: 600, height: 90 }); await shot("fowl", { x: 470, y: 180, width: 500, height: 260 });
await top(".eve-diary", 60); await nap(3000); await shot("fcov", { x: 440, y: 60, width: 660, height: 500 });
await ev(`document.querySelector('.eve-who').scrollIntoView({block:'center',behavior:'instant'})`); await nap(2600);
const rs = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('.eve-who li')].map(e=>{const r=e.getBoundingClientRect();return [r.x+60,r.y+r.height/2]}))`));
const fps = (ms) => ev(`new Promise(r=>{let n=0,w=0,l=0,s=performance.now();const f=t=>{n++;l&&(w=Math.max(w,t-l));l=t;t-s<${ms}?requestAnimationFrame(f):r(Math.round(n/((t-s)/1000))+' fps, worst '+Math.round(w)+' ms')};requestAnimationFrame(f)})`);
for (const i of [1, 2, 3, 0]) { const m = fps(1800); await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: rs[i][0], y: rs[i][1] }); console.log("leaf", i, await m); await shot("fl" + i, { x: 960, y: 120, width: 400, height: 420 }); }
console.log("overflow", await ev("document.documentElement.scrollWidth-innerWidth")); };
