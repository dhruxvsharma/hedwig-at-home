import { ev, nap, go, size, bye } from "./bar-lib.mjs"; await size(1440, 900, 1.25); await go("http://localhost:5221/?owls", 1500);
await ev("window.__f=[];window.__n=0;(()=>{let l=performance.now();const g=t=>{__n++;if(t-l>45)__f.push([Math.round(t/100)/10,Math.round(t-l)]);l=t;requestAnimationFrame(g)};requestAnimationFrame(g)})()");
for (let i = 0; i < 3; i++) { await nap(8000); console.log("by", await ev("(performance.now()/1000).toFixed(0)+'s: '+__n+' frames, stalls [when s, ms] '+JSON.stringify(__f);")); await ev("__n=0;__f=[]"); } await bye();
