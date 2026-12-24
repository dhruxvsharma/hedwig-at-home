export default async ({ ev, nap, shot, top, press }) => { await nap(900); await top('.eve-decrees',20); await nap(2600); const clip={x:0,y:0,width:340,height:900};
 await press('.eve-decrees button:last-of-type'); for(let i=0;i<4;i++){ await shot('w1'+i,clip); await nap(60);}
 for(let i=0;i<3;i++){ await ev(`[...document.querySelectorAll('.eve-decrees button')].at(-1).click()`); await nap(500);} await nap(1500); await shot('w2',clip);
 await ev(`[...document.querySelectorAll('.eve-decrees button')].at(-1).click()`); for(let i=0;i<7;i++){ await nap(70); await shot('w3'+i,clip);} await nap(2200); await shot('w4',clip); };
