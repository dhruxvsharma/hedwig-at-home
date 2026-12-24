export default async ({ cdp, ev, nap, shot, top }) => { const b=async(n,m=0)=>{const r=await ev("(()=>{const b=document.querySelector('.eve-colophon').getBoundingClientRect();return [b.x,b.y,b.width,b.height]})()");await shot(n,{x:r[0]-(innerW-0>800?40:0),y:r[1],width:r[2]+(innerW>800?80:0),height:r[3]})};const innerW=await ev("innerWidth");
await top("#notes", 20); await nap(6500); await shot("n0"); await top(".eve-colophon", 200); 
for (let i=1;i<7;i++){await nap(i<2?1500:900);await b("c"+i);} await nap(1800); await b("c7");
const p=await ev("(()=>{const b=document.querySelector('.eve-colophon a').getBoundingClientRect();return [b.x+b.width/2,b.y+40]})()");
await cdp("Input.dispatchMouseEvent",{type:"mouseMoved",x:p[0],y:p[1]}); await nap(420); await b("c8"); await nap(250); await b("c9"); await nap(1800); await b("c10"); await cdp("Input.dispatchMouseEvent",{type:"mouseMoved",x:10,y:10}); await nap(2200); await b("c11"); };
