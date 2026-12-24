// how smooth is each spell, with nobody filming
export default async ({ ev, nap, top, press }) => {
await top(".eve-diary", 60); await nap(3500); await press(".eve-diary .is-out"); await nap(2200);
for (const W of process.env.W.split(",")) {
await ev(`[...document.querySelectorAll('.eve-diary .is-spells button')].find(b=>b.textContent.includes('${W}')).click()`);
await ev(`new Promise(r=>{const q=()=>document.querySelector('.eve-diary').dataset.spell?r(1):requestAnimationFrame(q);q()})`);
console.log(W, await ev(`new Promise(r=>{const a=[];let l=0,s=performance.now();const f=n=>{l&&a.push(n-l);l=n;n-s<5000?requestAnimationFrame(f):(a.sort((x,y)=>x-y),r('fps '+Math.round(a.length/(a.reduce((x,y)=>x+y,0)/1000))+' worst '+Math.round(a.at(-1))+' p95 '+Math.round(a[Math.floor(a.length*.95)])+' over34 '+a.filter(x=>x>34).length))};requestAnimationFrame(f)})`));
await ev(`new Promise(r=>{const q=()=>document.querySelector('.eve-diary').dataset.spell?requestAnimationFrame(q):r(1);q()})`); await nap(400); }
};
