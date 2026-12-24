import { writeFileSync } from "node:fs";
export default async ({ ev, nap }) => {
  const d = await ev(`(async()=>{const u=performance.getEntriesByType('resource').map(r=>r.name).find(n=>/eve\\/eve\\.tsx/.test(n));const m=await import(u);const p=await m.sortPost();const all=[...p.front,...p.back];const w=all[0].width,h=all[0].height;const c=document.createElement('canvas');c.width=w;c.height=h*all.length;const x=c.getContext('2d');all.forEach((a,i)=>x.drawImage(a,0,i*h));return JSON.stringify({w,h,n:all.length,f:p.front.length,url:c.toDataURL('image/webp',0.88)})})()`);
  if (!d || d.startsWith("ERR")) return console.log(d);
  const o = JSON.parse(d); const b = Buffer.from(o.url.split(",")[1], "base64"); writeFileSync("src/eve/post.webp", b); console.log(o.w, o.h, o.n, o.f, b.length);
};
