// node bar-look.mjs owls|pigeons : stills of every state
import { ev, nap, go, size, mouse, clip, bye, logs } from "./bar-lib.mjs";
const m = process.argv[2]; await size(1440, 900, 1); await go("http://localhost:5221/?" + m, 3500);
const at = async (q, dx = 0) => { const b = JSON.parse(await ev(`JSON.stringify(document.querySelector('${q}').getBoundingClientRect())`)); return [b.x + b.width / 2 + dx, b.y + b.height / 2]; };
const to = async (q, dx) => { const [x, y] = await at(q, dx); await mouse("mouseMoved", x - 3, y); await mouse("mouseMoved", x, y); };
const c = [540, 0, 360, 100]; const s = (n, box = c) => clip(m + "-" + n, box, 2);
await s("a-rest"); await to(".bar-tool"); await nap(700); await s("b-sound"); await to(".bar-tool:nth-child(2)"); await nap(90); await s("c-glide"); await nap(600); await s("d-light");
await to(".bar-tool:nth-child(3)"); await nap(700); await s("e-git"); await to(".bar-birds", m === "owls" ? -16 : 16); await nap(700); await s("f-bird");
const [x, y] = await at(".bar-birds", m === "owls" ? 16 : -16); await mouse("mouseMoved", x, y); await mouse("mousePressed", x, y, { button: "left", clickCount: 1 }); for (let i = 1; i <= 5; i++) await mouse("mouseMoved", x + i * 3.6 * (m === "owls" ? -1 : 1), y, { button: "left", buttons: 1 }); await nap(300); await s("g-drag");
await mouse("mouseMoved", x, y, { button: "left", buttons: 1 }); await nap(120); await mouse("mouseReleased", x, y, { button: "left", clickCount: 1 }); await nap(400);
await to(".bar-name"); await nap(500); { const [X, Y] = await at(".bar-name"); for (const type of ["mousePressed", "mouseReleased"]) await mouse(type, X, Y, { button: "left", clickCount: 1 }); } await nap(900); await s("h-open", [540, 0, 360, 330]);
await to(".bar-list li:nth-child(5) a"); await nap(400); await s("i-row", [540, 0, 360, 330]);
await mouse("mousePressed", ...(await at(".bar-list li:nth-child(5) a")), { button: "left", clickCount: 1 }); await mouse("mouseReleased", ...(await at(".bar-list li:nth-child(5) a")), { button: "left", clickCount: 1 }); await nap(240); await s("j-walk", [540, 0, 360, 330]);
await mouse("mouseMoved", 200, 600); await nap(2600); await s("k-lean"); console.log(await ev("document.querySelector('.bar-pill').outerHTML.slice(0,90)+' '+scrollY+' '+document.getElementById('" + (m === "owls" ? "charms" : "props") + "').getBoundingClientRect().top"));
console.log("LOGS", logs.slice(0, 3).join("|") || "none"); await bye();
