import { ev, nap, go, size, bye, cdp, logs, writeFileSync } from "./bar-lib.mjs";
await size(1440, 900); if (process.argv[2] === "lost") await cdp("Page.addScriptToEvaluateOnNewDocument", { source: "const p=Worker.prototype.postMessage;window.threw=0;Worker.prototype.postMessage=function(m,...a){if(m&&m.sitter){window.threw++;throw new DOMException('An ImageBitmap could not be read successfully.','DataCloneError')}return p.call(this,m,...a)}" });
await go("http://localhost:5221/?pigeons", 1500); const t0 = Date.now(); let live = false;
while (Date.now() - t0 < 32000 && !live) { live = await ev("(()=>{const b=document.querySelector('button[data-state]');return !b.querySelector('img[src*=hello]')||[...b.querySelectorAll('span[aria-hidden]')].filter(x=>x.style.opacity==='1').length>0})()"); await nap(250); }
await nap(800); const { data } = await cdp("Page.captureScreenshot", { format: "png", clip: { x: 480, y: 200, width: 480, height: 300, scale: 1 } }); writeFileSync(`out/bar/lost-${process.argv[2]}.png`, Buffer.from(data, "base64"));
console.log(process.argv[2], "live", live, "after", Date.now() - t0, "threw", await ev("window.threw"), logs[0] ?? "no errors"); await bye();
