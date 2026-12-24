// node poster.mjs  -> src/assets/hello-owl.webp, hello-pigeon.webp : the first frame each mode draws on its letter
import { readFileSync, writeFileSync } from "node:fs";
let s = readFileSync("perf-load.mjs", "utf8"); s = s.slice(0, s.indexOf("await cdp(\"Emulation.setDeviceMetricsOverride\"")).replace("const [url", "let [url");
s += `
await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2.5, mobile: false });
for (const [mode, name] of [["owls", "owl"], ["pigeons", "pigeon"]]) {
  await cdp("Page.navigate", { url: "http://localhost:5221/?" + mode });
  const out = await ev(\`new Promise((done) => { const q = () => { const b = document.querySelector('button[data-state]'); const st = b && [...b.querySelectorAll('span[aria-hidden]')].find(x => x.querySelector('canvas')); if (!st || st.style.opacity !== '1') return requestAnimationFrame(q);
    const [slip, letter, bird] = st.querySelectorAll('canvas'); const B = b.getBoundingClientRect(); const X = 60, T = 130, W = B.width + 120, H = B.height + 170, K = 2.5; const c = document.createElement('canvas'); c.width = W * K; c.height = H * K; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    for (const e of [letter, bird]) { const w = e.offsetWidth, h = e.offsetHeight; const m = new DOMMatrix(getComputedStyle(e).transform); g.drawImage(e, (e.offsetLeft + m.e + X) * K, (e.offsetTop + m.f + T) * K, w * K, h * K); }
    done(JSON.stringify({ w: B.width, h: B.height, W, H, url: c.toDataURL('image/webp', 0.86) })); }; q(); })\`);
  const o = JSON.parse(out); writeFileSync("src/assets/hello-" + name + ".webp", Buffer.from(o.url.split(",")[1], "base64")); console.log(name, o.w, o.h, o.W, o.H, Math.round(o.url.length * 0.75 / 1024) + " KB");
}
await bye();`;
writeFileSync("poster-run.mjs", s);
