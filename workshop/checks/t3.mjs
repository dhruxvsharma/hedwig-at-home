const found = `[...document.querySelectorAll('.eve-tally li[data-found]')].map(l=>l.querySelector("button").ariaLabel)`;
export default async ({ ev, nap, shot, top, press, cdp }) => { await nap(1200);
  await cdp('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'], origin: 'http://localhost:5221' });
  await ev(`navigator.clipboard.writeText = async (t) => { window.__copied = t }`);
  await top('.eve-ticket', 300); await nap(300); await press('.eve-ticket button'); await nap(1000); await shot('t-gem', { x: 330, y: 220, width: 780, height: 260 }); console.log('copied', await ev('window.__copied'));
  await top('.eve-news', 520); await nap(180); await shot('t-news1'); await nap(1100); await shot('t-news2');
  await top('.eve-erised', 700); await nap(300); await press('.eve-erised'); await nap(1300); await shot('t-end');
  for (let i = 0; i < 3; i++) { await press('.eve-turner canvas'); await nap(i < 2 ? 350 : 150); }
  await shot('t-turn', { x: 520, y: 300, width: 400, height: 460 }); await nap(1500); const mid = await ev('scrollY'); await shot('t-rewind'); await nap(3200);
  console.log('mid', mid, 'end', await ev('scrollY'), await ev(found)); };
