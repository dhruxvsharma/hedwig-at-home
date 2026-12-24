export default async ({ ev, nap, shot }) => {
  await nap(3000); console.log("pigeon mode, owl leftovers:", await ev("document.querySelectorAll('[class*=eve-]:not(.eve-perch)').length")); await shot("g-pigeon");
  await ev("[...document.querySelectorAll('button')].find(b=>/up to no good/i.test(b.innerText)).click()"); await nap(3500);
  const fps = "new Promise(r=>{let n=0,w=0,l=performance.now(),s=l;const f=t=>{n++;w=Math.max(w,t-l);l=t;t-s<4000?requestAnimationFrame(f):r(Math.round(n/((t-s)/1000))+' fps, worst '+Math.round(w)+'ms')};requestAnimationFrame(f)})";
  console.log("owl mode idle:", await ev(fps));
  await ev("[...document.querySelectorAll('button')].find(b=>/mischief managed/i.test(b.innerText)).click()"); await nap(2500);
  console.log("back, leftovers:", await ev("document.querySelectorAll('[class*=eve-]:not(.eve-perch)').length"), await ev("document.documentElement.className"));
};
