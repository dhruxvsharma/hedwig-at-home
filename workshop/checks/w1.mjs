// pick up the quill, draw on the page, let go
export default async ({ cdp, ev, nap, shot, top, press }) => {
await top(".eve-diary", 60); await nap(3000); await shot("w0",{x:300,y:40,width:840,height:640}); await press(".eve-diary .is-out"); await nap(2600); await shot("w1",{x:300,y:40,width:840,height:640});
const clip={x:300,y:40,width:840,height:640};
const b = await ev(`(()=>{const b=document.querySelector('.is-pen > button').getBoundingClientRect();return [b.x+b.width*.4,b.y+b.height/2]})()`);
const m = (type,x,y)=>cdp("Input.dispatchMouseEvent",{type,x,y,button:type==="mouseMoved"?"none":"left",buttons:type==="mouseReleased"?0:1,clickCount:1});
await cdp("Input.dispatchMouseEvent",{type:"mouseMoved",x:b[0],y:b[1],button:"none"}); await m("mousePressed",...b);
const go=async(x0,y0,x1,y1,n)=>{for(let i=1;i<=n;i++){await cdp("Input.dispatchMouseEvent",{type:"mouseMoved",x:x0+(x1-x0)*i/n,y:y0+(y1-y0)*i/n,button:"left",buttons:1});await nap(12)}};
await go(b[0],b[1],800,260,14); await shot("w2",clip); 
for(let i=0;i<=70;i++){const a=i/70*6.4-1.5;await cdp("Input.dispatchMouseEvent",{type:"mouseMoved",x:850+Math.cos(a)*62,y:300+Math.sin(a)*70,button:"left",buttons:1});await nap(12); if(i===36)await shot("w3",clip)}
for(let i=0;i<=50;i++){await cdp("Input.dispatchMouseEvent",{type:"mouseMoved",x:800+i*3,y:420+Math.sin(i/3)*18,button:"left",buttons:1});await nap(12)}
await shot("w4",clip);
await cdp("Input.dispatchMouseEvent",{type:"mouseReleased",x:950,y:420,button:"left",buttons:0,clickCount:1});
for(let i=5;i<12;i++){await nap(i<9?420:900);await shot("w"+i,clip)}
await nap(3000); await shot("w12",clip);
console.log(await ev("document.querySelector('.is-tom')?.innerText"));
};
