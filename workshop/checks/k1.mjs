export default async ({ ev, nap, shot, cdp }) => {
await ev(`document.querySelector('.eve-who').scrollIntoView({block:'center',behavior:'instant'})`); await nap(2600);
const rs = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('.eve-who li')].map(e=>{const r=e.getBoundingClientRect();return [r.x+60,r.y+r.height/2]}))`));
await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: rs[1][0], y: rs[1][1] }); await nap(2600);
const a = JSON.parse(await ev(`(()=>{const r=document.querySelector('.eve-album').getBoundingClientRect();return JSON.stringify([r.x,r.y,r.width,r.height])})()`));
await shot("k"+process.env.N, { x: a[0]+260, y: a[1]-30, width: 720, height: a[3]+60 });
};
