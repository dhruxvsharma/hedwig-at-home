// one width: navbar at top, hidden on scroll, back on scroll up, diary cover, open, a spell, photo cards, mode switch
export default async ({ ev, nap, shot, cdp, top }) => { const P = process.env.P;
if (process.env.RM) { await cdp("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]}); await cdp("Page.reload"); await nap(5000); }
const of = () => ev("document.documentElement.scrollWidth-innerWidth"); const bar = () => ev("Math.round(document.querySelector('.bar-pill').getBoundingClientRect().top)");
await nap(1500); await shot(P + "0"); const r = [["top", await bar()]];
for (let i = 0; i < 12; i++) { await ev("scrollBy({top:60,behavior:'instant'})"); await nap(30); } await nap(600); r.push(["down", await bar()]);
for (let i = 0; i < 5; i++) { await ev("scrollBy({top:-50,behavior:'instant'})"); await nap(30); } await nap(600); r.push(["up", await bar()]);
await top(".eve-diary", 90); await nap(2600); await shot(P + "1");
await ev("document.querySelector('.eve-diary .is-out').click()"); await nap(2000);
const say = async (w, ms, n) => { await ev(`[...document.querySelectorAll('.eve-diary .is-spells button')].find(b=>b.textContent.includes('${w}'))?.click()`); await ev(`Promise.race([new Promise(r=>setTimeout(r,4000)),new Promise(r=>{const q=()=>document.querySelector('.eve-diary').dataset.spell?r(1):requestAnimationFrame(q);q()})])`); await nap(ms); await shot(P + n); };
await say("Protego", 2300, 2); await nap(process.env.RM ? 2500 : 6500); await say("Glacius", 2900, 3); await nap(process.env.RM ? 2500 : 5500); await say("Expelliarmus", 900, 4);
await ev(`document.querySelector('.eve-who').scrollIntoView({block:'center',behavior:'instant'})`); await nap(2200);
await ev("document.querySelectorAll('.eve-who li button')[1].click()"); await nap(1800); await shot(P + "5");
await ev("scrollTo({top:0,behavior:'instant'})"); await nap(500); await ev("document.querySelector('.bar-birds').click()"); await nap(500); await shot(P + "6"); await nap(3000); await shot(P + "7");
r.push(["overflow", await of()], ["dark", await ev("document.documentElement.className")]); console.log(P, JSON.stringify(r)); };
