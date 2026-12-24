// click to pick it up, two strokes with a lift between, click off to drop it
export default async ({ cdp, ev, nap, shot, top, press }) => {
await top(".eve-diary", 60); await nap(3000); await press(".eve-diary .is-out"); await nap(3200); 
const clip={x:300,y:40,width:840,height:640}; (await shot("v0",clip),console.log("v0",Date.now()%100000));
const b = await ev(`(()=>{const b=document.querySelector('.is-pen > button').getBoundingClientRect();return [b.x+b.width*.4,b.y+b.height/2]})()`);
const m = (type,x,y,on)=>cdp("Input.dispatchMouseEvent",{type,x,y,button:type==="mouseMoved"&&!on?"none":"left",buttons:type==="mouseReleased"||!on?0:1,clickCount:type==="mouseMoved"?0:1});
await m("mouseMoved",...b); await m("mousePressed",...b,1); await m("mouseReleased",...b); 
const go=async(x0,y0,x1,y1,n,on)=>{for(let i=1;i<=n;i++){await m("mouseMoved",x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,on);await nap(12)}};
await go(...b,850,240,14); await nap(200); (await shot("v1",clip),console.log("v1",Date.now()%100000));
await m("mousePressed",850,240,1); for(let i=0;i<=50;i++){const a=i/50*6.28-1.57;await m("mouseMoved",850+Math.cos(a)*40,280+Math.sin(a)*40,1);await nap(12);} await m("mouseReleased",850,240);
await go(850,240,836,272,6); (await shot("v2",clip),console.log("v2",Date.now()%100000)); for(const x of [836,864]){await m("mouseMoved",x,272);await nap(120);await m("mousePressed",x,272,1);await go(x,272,x+4,276,4,1);await go(x+4,276,x,280,4,1);await m("mouseReleased",x,280);await nap(60)}
(await shot("v3",clip),console.log("v3",Date.now()%100000)); await go(864,280,1000,560,12); await m("mousePressed",1000,560,1); await m("mouseReleased",1000,560);
await nap(500); (await shot("v4",clip),console.log("v4",Date.now()%100000)); await nap(700); (await shot("v5",clip),console.log("v5",Date.now()%100000)); await nap(4500); (await shot("v6",clip),console.log("v6",Date.now()%100000)); console.log(await ev("document.querySelector('.is-tom')?.innerText+' '+document.querySelector('.eve-diary').outerHTML.slice(0,90)"));
const a0=await ev("document.querySelector('.is-pen > button').getBoundingClientRect().y"); 
await ev("document.querySelector('.is-pen > button').focus()"); await cdp("Input.dispatchKeyEvent",{type:"keyDown",key:"Enter",text:"\r",code:"Enter",windowsVirtualKeyCode:13}); await cdp("Input.dispatchKeyEvent",{type:"keyUp",key:"Enter",code:"Enter",windowsVirtualKeyCode:13}); await nap(700); (await shot("v7",clip),console.log("v7",Date.now()%100000)); console.log(a0, await ev("document.querySelector('.is-pen > button').getBoundingClientRect().y"));
};
