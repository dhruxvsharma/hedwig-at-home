const found = `[...document.querySelectorAll('.eve-tally li[data-found]')].map(l=>l.querySelector("button").ariaLabel)`;
export default async ({ ev, nap, shot, top, press, type }) => { await nap(1200);
  const clip = { x: 340, y: 120, width: 760, height: 480 };
  await top('.eve-diary', 180); await nap(400); await press('.eve-diary .is-out'); await nap(1500);
  await type('who are you'); await nap(6200); await shot('t-d3', clip); const y = await ev('scrollY');
  await type(' the basilisk fang'); console.log('typed over him:', await ev(`document.querySelector('.eve-diary textarea')?.value`), 'scrolled', await ev('scrollY') - y);
  await nap(3500); await shot('t-d4', clip); await nap(2300); await shot('t-d5', clip); await nap(2800); await shot('t-d6', clip);
  console.log('open?', await ev(`document.querySelector('.eve-diary').dataset.open ?? 'shut'`), await ev(found)); };
