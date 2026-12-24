export default async ({ ev, nap, shot, top, cdp }) => {
  await top('#charms', 30); await nap(3200); await shot('x');
  const box = await ev("(()=>{const r=document.querySelector('.is-stage').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height*.52]})()");
  const m = (type, p, b) => cdp("Input.dispatchMouseEvent", { type, x: box[0] + p[0], y: box[1] + p[1], button: b ? "left" : "none", buttons: b ? 1 : 0, clickCount: b ? 1 : 0 });
  const draw = async (pts, mid) => { await m("mouseMoved", pts[0], 0); await nap(120); await m("mousePressed", pts[0], 1); for (let i = 0; i < pts.length - 1; i++) for (let j = 1; j <= 7; j++) { const u = j / 7; await m("mouseMoved", [pts[i][0] + (pts[i+1][0]-pts[i][0])*u + Math.random()*3, pts[i][1] + (pts[i+1][1]-pts[i][1])*u + Math.random()*3], 1); await nap(9); } if (mid) await shot(mid, C); await m("mouseReleased", pts.at(-1), 1); };
  const C = { x: 380, y: 150, width: 680, height: 500 };
  const says = () => ev("document.querySelector('.eve-charms .is-says').textContent");
  await draw([[-80,0],[-40,-50],[0,40],[40,-50],[80,40]]); await nap(700); console.log('scribble:', await says());
  await draw([[-90,-20],[-70,40],[-35,55],[0,10],[30,-50],[60,0]], 'v1'); await nap(2100); await shot('v2', C); console.log('leviosa:', await says()); await nap(2900);
  await draw([[-70,-50],[70,-60],[-60,50],[80,45]]); await nap(1050); await shot('v3', C); await nap(1500); await shot('v4', C); console.log('riddikulus:', await says());
  const S = [[50,-60],[0,-80],[-45,-50],[0,-5],[45,35],[0,75],[-50,55]];
  for (let i = 0; i < 5; i++) { await draw(S); await nap(3400); await shot('v' + (5 + i), C); console.log('gift', i, await says()); await nap(3500); }
};
