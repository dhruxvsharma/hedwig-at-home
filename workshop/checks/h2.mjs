export default async ({ ev, nap, shot, cdp }) => {
await ev(`document.querySelector('.eve-who').scrollIntoView({block:'center',behavior:'instant'})`); await nap(2500);
const rs = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('.eve-who li')].map(e=>{const r=e.getBoundingClientRect();return [r.x+60,r.y+r.height/2]}))`));
const a = JSON.parse(await ev(`(()=>{const r=document.querySelector('.eve-album').getBoundingClientRect();return JSON.stringify([r.x,r.y,r.width,r.height])})()`));
const w = await ev("innerWidth"); const clip = { x: Math.max(0, a[0]+(w>1100?300:0)), y: a[1]-60, width: Math.min(w, 620), height: 360, scale: 1 };
const go = (i) => cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: rs[i][0], y: rs[i][1] });
await go(0); for (const [n, ms] of [["a0", 60], ["a1", 60], ["a2", 100], ["a3", 1300]]) { await nap(ms); await shot("h2" + n, clip); }
await go(2); for (const [n, ms] of [["b0", 60], ["b1", 80], ["b2", 900]]) { await nap(ms); await shot("h2" + n, clip); }
await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: a[0]+100, y: 20 }); await nap(80); await shot("h2c0", clip);
console.log(await ev("document.documentElement.scrollWidth-innerWidth"));
};
