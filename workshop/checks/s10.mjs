export default async ({ ev, nap, shot, top, press }) => {
  await nap(3500);
  const fps = (ms = 2500) => ev(`new Promise(r=>{let n=0,w=0,l=performance.now(),s=l;const f=t=>{n++;w=Math.max(w,t-l);l=t;t-s<${ms}?requestAnimationFrame(f):r(Math.round(n/((t-s)/1000))+' fps, worst '+Math.round(w)+'ms')};requestAnimationFrame(f)})`);
  console.log("hero", await fps());
  await press(".eve-ruled button"); await nap(700); await shot("h-steam");
  await top("#flock", 60); await nap(1200); console.log("flock", await fps(1500)); await press(".eve-ask"); await nap(5700); await shot("h-hat");
  await top(".eve-news", 40); await nap(1200); console.log("newspaper", await fps()); await shot("h-news");
};
