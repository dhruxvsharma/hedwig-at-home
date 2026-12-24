export default async ({ ev, nap, shot, cdp, press }) => { await nap(4500); await shot('l0',{x:300,y:60,width:840,height:200});
 const mv=(x,y)=>cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x,y}); await mv(560,130); 
 for(let i=0;i<14;i++){ await mv(560+i*12,172+Math.sin(i/4)*8); await nap(12);} const f=async(n)=>shot(n,{x:520,y:120,width:260,height:180}); for(let i=0;i<6;i++){ await f('s'+i); await nap(i<2?20:110);} };
