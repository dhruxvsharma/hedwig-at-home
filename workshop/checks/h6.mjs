export default async ({ ev, nap, shot, cdp }) => {
await ev(`document.querySelector('.eve-who').scrollIntoView({block:'center',behavior:'instant'})`); await nap(2500);
const rs = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('.eve-who li')].map(e=>{const r=e.getBoundingClientRect();return [r.x+60,r.y+r.height/2]}))`));
const a = JSON.parse(await ev(`(()=>{const r=document.querySelector('.eve-album').getBoundingClientRect();return JSON.stringify([r.x,r.y,r.width,r.height])})()`));
const clip = { x: a[0]+560, y: a[1]-20, width: 360, height: 290, scale: 1 };
const go = (i) => cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: rs[i][0], y: rs[i][1] });
const tap = (i) => ev(`document.querySelectorAll('.eve-who li button')[${i}].click()`);
const fps = () => ev(`new Promise(r=>{let n=0,w=0,l=performance.now(),s=l;const f=t=>{n++;w=Math.max(w,t-l);l=t;t-s<2000?requestAnimationFrame(f):r(Math.round(n/((t-s)/1000))+'fps worst '+Math.round(w)+'ms')};requestAnimationFrame(f)})`);
console.log("rest", await fps());
await go(3); await nap(250); await shot("ra", clip); await nap(1700); await shot("rb", clip); console.log("lost", await fps());
await go(0); await nap(150); await shot("rc", clip); await nap(2600); await shot("rd", clip);
await tap(0); await nap(1200); await shot("re", clip); console.log("car", await fps()); await go(1); await nap(1900); await shot("rf", clip); console.log("home", await fps());
await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: a[0]+100, y: 20 }); await nap(900); await shot("rg", clip); await ev("document.querySelectorAll('.eve-who li button')[2].focus()"); 
await cdp("Input.dispatchKeyEvent",{type:"keyDown",key:"Tab",code:"Tab",windowsVirtualKeyCode:9}); await nap(900); await shot("rh", clip);
console.log("over", await ev("document.documentElement.scrollWidth-innerWidth"));
};
