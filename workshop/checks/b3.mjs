export default async ({ ev, nap, shot, cdp, press }) => {
await nap(1200); const c = { x: 460, y: 0, width: 520, height: 150, scale: 1 };
const O = process.env.O;
await shot(O + "a", c);
const hov = async (s) => { const p = await ev(`(()=>{const r=document.querySelector('${s}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`); await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: p[0], y: p[1] }); };
await hov('.bar-tool'); await press('.bar-tool'); await nap(900); await shot(O + "b", c);
await hov('.bar-birds'); await nap(800); await shot(O + "c", c);
if (O != "np") { await press('.bar-tool:nth-child(2)'); await nap(1200); await shot(O + "d", c); }
};
