import { readFileSync } from "node:fs";
const ph = (n) => readFileSync("D:/Work/Claudeee/evil-buttons/node_modules/@phosphor-icons/react/dist/defs/" + n + ".es.js", "utf8");
export default async ({ ev, nap, shot }) => {
await nap(1200);
const P = {};
for (const f of ["SpeakerSimpleSlash","Moon","GithubLogo","SpeakerSlash","MoonStars","GithubLogo"]) { const s = ph(f); P[f] = [...s.split('"light"')[1].split('"regular"')[0].matchAll(/d: "([^"]+)"/g)].map((m) => m[1]); }
const ic = (n, s = 18) => `<svg viewBox="0 0 256 256" width="${s}" height="${s}" fill="currentColor">${P[n].map((d) => `<path d="${d}"/>`).join("")}</svg>`;
const sw = (h, on = 1) => `<span class="sw" style="--h:${h}px"><i></i><img src="/src/nav-pigeon.webp" class="${on ? "off" : ""}"><img src="/src/nav-owl.webp" class="${on ? "" : "off"}"></span>`;
const css = `.sw{position:relative;display:inline-flex;height:var(--h);width:calc(var(--h)*1.86);border-radius:99px;background:rgb(255 240 214/.06);box-shadow:inset 0 0 0 1px rgb(255 240 214/.1),inset 0 1px 3px rgb(0 0 0/.4)}.sw i{position:absolute;top:3px;bottom:3px;right:3px;aspect-ratio:1;border-radius:50%;background:linear-gradient(#5b4432,#3d2c20);box-shadow:inset 0 .5px 0 rgb(255 235 200/.35),0 1px 3px rgb(0 0 0/.5)}.sw img{position:absolute;top:4px;height:calc(100% - 8px);aspect-ratio:1;max-width:none}.sw img:nth-of-type(1){left:4px}.sw img:nth-of-type(2){right:4px}.sw .off{filter:grayscale(1) brightness(.75);opacity:.55}`;
const V = {
A: [`<div style="display:flex;height:56px;border-bottom:1px solid rgb(255 236 200/.1);color:#b9aa95;font:500 13.5px/1 var(--font-sans)">
 <a style="display:flex;align-items:center;gap:10px;padding:0 28px;color:#f4e9d6;font-size:15px;letter-spacing:-.02em">Hedwig</a><span style="flex:1"></span>
 ${["SpeakerSimpleSlash","Moon","GithubLogo"].map((n) => `<span style="display:grid;place-items:center;width:56px;border-left:1px solid rgb(255 236 200/.1)">${ic(n)}</span>`).join("")}
 <span style="display:grid;place-items:center;padding:0 18px;border-left:1px solid rgb(255 236 200/.1)">${sw(34)}</span></div>`, ""],
B: [`<div style="display:flex;align-items:center;height:48px;margin:14px auto 0;width:fit-content;padding:0 7px 0 20px;border-radius:99px;background:rgb(44 33 26/.72);box-shadow:inset 0 0 0 1px rgb(255 236 200/.09),inset 0 1px 0 rgb(255 240 214/.08),0 10px 30px rgb(0 0 0/.45);color:#b9aa95;font:500 13.5px/1 var(--font-sans);gap:4px">
 <a style="color:#f4e9d6;font-size:14.5px;letter-spacing:-.02em;margin-right:18px">Hedwig at Home</a>
 ${["SpeakerSimpleSlash","Moon","GithubLogo"].map((n) => `<span style="display:grid;place-items:center;width:34px;height:34px">${ic(n)}</span>`).join("")}<span style="width:8px"></span>${sw(34)}</div>`, ""],
C: [`<div style="display:flex;align-items:center;height:64px;padding:0 48px;color:#a4957f;font:450 13.5px/1 var(--font-sans);gap:26px">
 <a style="color:#f4e9d6;font-size:15px;font-weight:550;letter-spacing:-.02em">Hedwig</a><span style="flex:1"></span>
 <span>Birds</span><span>Props</span><span>GitHub</span><span style="display:flex;gap:18px;margin-left:10px">${ic("SpeakerSimpleSlash",17)}${ic("Moon",17)}</span>${sw(32)}</div>`, ""],
};
await ev(`document.head.insertAdjacentHTML('beforeend',${JSON.stringify(`<style>${css}</style>`)})`);
for (const [k, [h]] of Object.entries(V)) { await ev(`document.querySelector('.bar').style.cssText='display:block;height:64px;padding:0';document.querySelector('.bar').innerHTML=${JSON.stringify(h)}`); await nap(500); await shot("nv" + k, { x: 290, y: 0, width: 860, height: 190, scale: 1 }); }
};
