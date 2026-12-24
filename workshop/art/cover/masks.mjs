import { writeFileSync } from "node:fs";
const base="http://127.0.0.1:9378";const t=await(await fetch(base+"/json/new?about:blank",{method:"PUT"})).json();const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const w=new Map();ws.onmessage=m=>{const d=JSON.parse(m.data);w.get(d.id)?.(d.result??d)};const cdp=(method,params={})=>new Promise(r=>{w.set(++id,r);ws.send(JSON.stringify({id,method,params}))});
await cdp("Page.enable");await cdp("Page.navigate",{url:"file:///D:/temp/hedwig-owls/bake/cover/masks.html"});await new Promise(r=>setTimeout(r,700));
for(const k of["gilt","plate","cut","pins"]){const r=await cdp("Runtime.evaluate",{expression:`draw('${k}')`,awaitPromise:true,returnByValue:true});if(!r.result?.value)console.log(JSON.stringify(r).slice(0,600));writeFileSync(`cover/${k}.png`,Buffer.from(r.result.value.split(",")[1],"base64"))}
await fetch(base+"/json/close/"+t.id);process.exit(0);
