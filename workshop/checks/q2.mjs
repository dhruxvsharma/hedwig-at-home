export default async ({ ev, nap, shot, top }) => { await nap(1500); await shot("p0", { x: 0, y: 0, width: 390, height: 90 });
const bar = () => ev("Math.round(document.querySelector('.bar-pill').getBoundingClientRect().top)");
for (let i = 0; i < 10; i++) { await ev("scrollBy({top:80,behavior:'instant'})"); await nap(40); } await nap(900); const d = await bar();
for (let i = 0; i < 5; i++) { await ev("scrollBy({top:-50,behavior:'instant'})"); await nap(40); } await nap(900); console.log("bar down", d, "up", await bar());
await top(".eve-diary", 120); await nap(3200); await ev("document.querySelector('.eve-diary .is-out').click()"); await nap(2000); let n = 1;
for (const [w, a, b] of [["Protego", 2500, 700], ["Glacius", 3300, 1050], ["Expelliarmus", 850, 300], ["Avada", 1250, 500]]) {
await ev(`[...document.querySelectorAll('.eve-diary .is-spells button')].find(b=>b.textContent.includes('${w}'))?.click()`); await ev(`new Promise(r=>{const q=()=>document.querySelector('.eve-diary').dataset.spell?r(1):requestAnimationFrame(q);q()})`);
await nap(a); await shot("p" + n++); await nap(b); await shot("p" + n++); await ev(`new Promise(r=>{const q=()=>document.querySelector('.eve-diary').dataset.spell?requestAnimationFrame(q):r(1);q()})`); await nap(300); } };
