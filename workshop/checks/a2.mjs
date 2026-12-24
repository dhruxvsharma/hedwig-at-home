export default async ({ ev, nap, shot, cdp }) => {
await nap(1500);
const b = JSON.parse(await ev(`(()=>{const r=document.querySelector('[data-pigeon]').getBoundingClientRect();return JSON.stringify([r.x+28,r.y+32])})()`));
const m = (type, x, y, buttons = 1) => cdp("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons, clickCount: 1 });
const clip = { x: b[0] - 60, y: b[1] - 50, width: 220, height: 130, scale: 1 };
await shot("w0", clip);
await m("mouseMoved", ...b, 0); await m("mousePressed", ...b);
for (let i = 1; i <= 14; i++) { await m("mouseMoved", b[0] + i * 5, b[1] - i * 7); await nap(24); }
await nap(700); await shot("w1", clip);
await m("mouseReleased", b[0] + 70, b[1] - 98, 0);
for (let i = 2; i < 12; i++) { await shot("w" + i, clip); await nap(i > 8 ? 220 : 10); }
await nap(1500); await shot("w12", clip); await nap(2500); await shot("w13", clip);
};
