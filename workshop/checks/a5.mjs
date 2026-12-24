// close-ups of a spell at given seconds: W=Name AT=2,3.5
export default async ({ ev, nap, shot, top, press }) => {
const W = process.env.W; await top(".eve-diary", 60); await nap(3200); await press(".eve-diary .is-out"); await nap(1700);
await ev(`[...document.querySelectorAll('.eve-diary .is-spells button')].find(b=>b.textContent.includes('${W}')).click()`);
await ev(`new Promise(r=>{const q=()=>document.querySelector('.eve-diary').dataset.spell?r(1):requestAnimationFrame(q);q()})`);
const s = Date.now(); let i = 0; for (const at of process.env.AT.split(",")) { await nap(Math.max(0, at * 1000 - (Date.now() - s))); await shot("z" + W.slice(0, 4) + i++, { x: +(process.env.X||400), y: +(process.env.Y||80), width: +(process.env.CW||640), height: +(process.env.CH||500) }); }
};
