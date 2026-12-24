export default async ({ ev, nap, shot, press, type, top, click }) => { const f = `[...document.querySelectorAll('.eve-tally li[data-found]')].map(l=>l.querySelector("button").ariaLabel)`; await nap(600);
  await ev(`document.querySelector('.eve-ask').click()`); await type('leviosa'); await nap(1500); await shot('x-levi');
  await nap(5200); console.log(await ev(f));
  console.log('snitch', await ev(`(()=>{const s=document.querySelector('.eve-snitch'); const b=s.matches('button')?s:s.querySelector('button')??s; b.click(); b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true})); return s.tagName})()`)); await nap(600);
  for (let i = 0; i < 2; i++) { await ev(`[...document.querySelectorAll('button')].find(b=>b.getAttribute('aria-label')?.startsWith('Invite')||/Invite/.test(b.textContent))?.click()`); await nap(5200); await ev(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Decline')?.click()`); await nap(3500); }
  await shot('x-letters'); console.log(await ev(f)); };
