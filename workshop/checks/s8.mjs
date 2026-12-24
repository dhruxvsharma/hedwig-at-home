export default async ({ ev, nap }) => {
  await nap(6000);
  const fps = () => ev("new Promise(r=>{let n=0,w=0,l=performance.now(),s=l;const f=t=>{n++;w=Math.max(w,t-l);l=t;t-s<2500?requestAnimationFrame(f):r(Math.round(n/((t-s)/1000))+' fps, worst '+Math.round(w))};requestAnimationFrame(f)})");
  const css = (t) => ev(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(t)};document.head.append(s)})()`);
  console.log("all", await fps());
  for (const [n, c] of [["no blend modes", ".eve-news .is-photo::after{mix-blend-mode:normal!important}"], ["no news", ".eve-news-shade{display:none!important}"], ["no snow", ".eve-snow{display:none!important}"], ["no snitch", ".eve-snitch{display:none!important}"], ["no string", ".eve-string{display:none!important}"], ["no stage glow", ".eve-stage::before{display:none!important}"], ["no diary", ".eve-diary{display:none!important}"], ["no drift", ".eve-drift{display:none!important}"]]) { await css(c); await nap(300); console.log(n, await fps()); }
};
