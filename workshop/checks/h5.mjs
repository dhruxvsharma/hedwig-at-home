export default async ({ ev, nap, shot, cdp }) => {
await ev(`document.querySelector('.eve-who').scrollIntoView({block:'center',behavior:'instant'})`); await nap(2000);
const rs = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('.eve-who li')].map(e=>{const r=e.getBoundingClientRect();return [r.x+60,r.y+r.height/2]}))`));
const a = JSON.parse(await ev(`(()=>{const r=document.querySelector('.eve-album').getBoundingClientRect();return JSON.stringify([r.x,r.y,r.width,r.height])})()`));
const clip = { x: a[0]+560, y: a[1]-20, width: 360, height: 290, scale: 1 };
const go = (i) => cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: rs[i][0], y: rs[i][1] });
const tap = (i) => ev(`document.querySelectorAll('.eve-who li button')[${i}].click()`);
await go(1); await nap(500); await shot("qa", clip); await nap(500); await shot("qb", clip); await nap(1800); await shot("qc", clip);
await go(2); await nap(1400); await shot("qd", clip); await nap(700); await shot("qe", clip);
await go(0); await nap(200); await tap(0); await nap(150); await tap(0); await nap(150); await tap(0); await nap(900); await shot("qf", clip); await nap(500); await shot("qg", clip);
await tap(0); await nap(900); await shot("qh", clip);
};
