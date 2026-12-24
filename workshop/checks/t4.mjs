export default async ({ ev, nap, shot, top, press }) => { await nap(2600); await shot('p-hero'); const wide = [await ev('document.documentElement.scrollWidth - innerWidth')];
  console.log('sign', await ev(`(()=>{const e=document.querySelector('.eve-sign');e.click();const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round)+''})()`)); await nap(2600); await shot('p-train');
  await top('.eve-diary', 180); await nap(300); await press('.eve-diary .is-out'); await nap(1500); await shot('p-diary'); wide.push(await ev('document.documentElement.scrollWidth - innerWidth'));
  await top('.eve-tally', 20); await nap(900); await shot('p-end'); await top('#in-place', 10); await nap(700); await shot('p-place');
  console.log('overflow', wide, 'hidden count line', await ev(`document.querySelector('.eve-tally p').textContent`), await ev(`document.querySelectorAll('.eve-tally li').length`)); };
