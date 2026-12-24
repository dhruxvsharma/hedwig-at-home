export default async ({ cdp, ev, nap, shot, top, press }) => { await nap(600); const wide = []; const o = async () => wide.push(await ev('document.documentElement.scrollWidth - innerWidth'));
  await ev("document.querySelector('.eve-sign').click()"); await nap(5200); await shot('p-1'); await o();
  await top('#flock', 40); await nap(700); await shot('p-2'); await o();
  await top('.eve-diary', 60); await nap(700); await shot('p-3'); await press('.eve-diary .is-out'); await nap(1900); await shot('p-4'); await o();
  await ev("document.querySelectorAll('.is-below button')[5].click()"); await nap(4300); await shot('p-5'); await o(); await nap(3000);
  await top('.eve-prince', 120); await nap(4200); await shot('p-6'); await top('.eve-tally', 40); await nap(1000); await shot('p-7'); await o(); console.log('overflow', wide.join()); };
