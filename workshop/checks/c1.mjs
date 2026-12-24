export default async ({ ev, nap }) => { console.log(await ev(`(async()=>{const u=n=>import(performance.getEntriesByType('resource').map(e=>e.name).find(e=>e.includes('/eve/'+n+'.ts'))??'/src/eve/'+n+'.ts');const d=await u('duel'),f=await u('frost'),g=await u('gl');
let worst=0,l=performance.now(),go=1;const tick=n=>{worst=Math.max(worst,n-l);l=n;go&&requestAnimationFrame(tick)};requestAnimationFrame(tick);
const s=performance.now();d.warmDuel();f.warmFrost();const issue=performance.now()-s;const out=[];const ls=[...g.__progs()];
while(performance.now()-s<9000){const n=ls.map(q=>g.__ready(q));out.push([Math.round(performance.now()-s),n.join()]);if(n.every(Boolean))break;await new Promise(r=>setTimeout(r,30))}go=0;
return JSON.stringify({issue,worst,first:out.filter((o,i)=>!i||out[i-1][1]!==o[1])})})()`)); };
