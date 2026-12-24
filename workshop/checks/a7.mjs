export default async ({ cdp, ev, nap, shot }) => { await nap(300); await ev("document.querySelector('.eve-sign').click()"); await nap(5200);
  const box = await ev("(()=>{const b=document.querySelector('.eve-express').getBoundingClientRect();return [b.top,b.height]})()"); const y = box[0] + 326 - 40;
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 520, y }); await nap(1500);
  await shot('q-t1', { x: 0, y: box[0] + 190, width: 720, height: 165 }); await nap(3000); await shot('q-t2', { x: 0, y: box[0] + 190, width: 720, height: 165 }); await nap(400); await shot('q-t3', { x: 640, y: box[0] + 190, width: 720, height: 165 }); 
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 700, y: 200 }); await nap(5200); await shot('q-t4', { x: 300, y: box[0] + 60, width: 1140, height: 290 }); await nap(1500); await shot('q-t5', { x: 700, y: box[0] + 60, width: 740, height: 290 }); };
