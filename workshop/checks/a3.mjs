export default async ({ ev, nap, shot, top, press }) => {
await top(".eve-diary", 60); await nap(1500); await press(".eve-diary .is-out"); await nap(1500); await shot("g0");
const say = (w) => ev(`[...document.querySelectorAll('.eve-diary .is-spells button')].find(b=>b.textContent.includes('${w}')).click()`);
await say(process.env.W); await nap(process.env.W.length*62+420+800); for (let i = 0; i < 7; i++) { await nap(420); await shot("g" + process.env.W + i, { x: 0, y: 0, width: 1440, height: 800, scale: 1 }); }
};
