const found = `[...document.querySelectorAll('.eve-tally li[data-found]')].map(l=>l.querySelector("button").ariaLabel)`;
export default async ({ ev, nap, shot, top }) => { await nap(2600);
  const c = (s) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(s)}); if(!e) return 'MISSING'; e.click(); return 'ok'})()`);
  console.log('mend', await c('.eve-mend')); await nap(700); await shot('t-mend', { x: 330, y: 50, width: 800, height: 220 });
  console.log('tag', await c('.eve-tag button')); await nap(900); await shot('t-tag', { x: 990, y: 150, width: 200, height: 330 });
  console.log('rat', await c('.eve-prowler button')); await nap(1500); await shot('t-rat', { x: 1140, y: 60, width: 300, height: 600 });
  await top('#flock', 40); await nap(500);
  for (let i = 0; i < 3; i++) { console.log('decree', await ev(`(()=>{const e=[...document.querySelectorAll('.eve-decree')].at(-1); e?.click(); return document.querySelectorAll('.eve-decree').length})()`)); await nap(600); }
  await shot('t-decrees', { x: 0, y: 60, width: 340, height: 420 });
  for (let i = 0; i < 3; i++) { await ev(`[...document.querySelectorAll('.eve-decree')].at(-1)?.click()`); await nap(450); }
  await nap(1500); await shot('t-decrees2', { x: 0, y: 60, width: 340, height: 420 });
  console.log(await ev(found), await ev(`document.documentElement.scrollWidth - innerWidth`)); };
