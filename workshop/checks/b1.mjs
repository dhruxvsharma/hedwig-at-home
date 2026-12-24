import { writeFileSync } from "node:fs";
export default async ({ ev, nap, top }) => {
await top("#flock", 40); await nap(2500);
const o = JSON.parse(await ev(`JSON.stringify([...document.querySelectorAll('#flock figure canvas')].map(c=>[c.width,c.height,c.offsetWidth,c.offsetHeight,c.toDataURL()]))`));
o.forEach((x,i)=>{console.log(i,x.slice(0,4).join());writeFileSync(`out/bird_${process.env.B}${i}.png`,Buffer.from(x[4].split(",")[1],"base64"))});
};
