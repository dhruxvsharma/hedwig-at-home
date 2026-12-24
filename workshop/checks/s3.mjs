export default async ({ ev, nap, shot, top, press }) => {
  await nap(3000);
  const btn = (t) => `([...document.querySelectorAll('button')].find(b=>b.innerText==='${t}'))`;
  const until = async (e, n = 60) => { for (let i = 0; i < n; i++) { if (await ev(e)) return true; await nap(200); } return false; };
  const main = "document.querySelector('.eve-stage button[data-state]')";
  for (let k = 1; k <= 3; k++) {
    await press(`(${main})`);
    await until(`${main}.dataset.state === 'away'`); await nap(500);
    if (k === 1) await shot("c-away");
    await press(btn("Decline"));
    await until(`${main}.dataset.state === 'returned'`);
    await nap(k === 3 ? 1500 : 2600); await shot("c-no" + k);
    if (k === 3) { await nap(5200); await shot("c-pile"); }
    await until(`${main}.dataset.state === 'ready'`);
    console.log(k, await ev("document.querySelector('.eve-tally').innerText"));
  }
};
