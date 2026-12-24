export default async ({ ev, nap, shot, cdp }) => {
await cdp("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]}); await cdp("Page.reload"); await nap(6000);
await ev(`document.querySelector('.eve-who').scrollIntoView({block:'center',behavior:'instant'})`); await nap(2500);
const rs = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('.eve-who li')].map(e=>{const r=e.getBoundingClientRect();return [r.x+60,r.y+r.height/2]}))`));
const a = JSON.parse(await ev(`(()=>{const r=document.querySelector('.eve-album').getBoundingClientRect();return JSON.stringify([r.x,r.y,r.width,r.height])})()`));
const w = await ev("innerWidth"); const clip = { x: Math.max(0, a[0]+(w>1100?300:0)), y: a[1]-60, width: Math.min(w, 620), height: 360, scale: 1 };
const go = (i) => cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: rs[i][0], y: rs[i][1] });
await go(0); await nap(1500); await shot("ma", clip); await go(3); await nap(900); await shot("mb", clip); await go(2); await nap(1500); await shot("mc", clip);

console.log(await ev("document.documentElement.scrollWidth-innerWidth"));
};
