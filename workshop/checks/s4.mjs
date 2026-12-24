export default async ({ ev, nap, shot }) => {
  await nap(3000);
  await ev("document.querySelector('.eve-ruled button').click()"); await nap(650); await shot("d-steam");
  await ev("dispatchEvent(new Event('eve:accio'))"); await nap(1500);
  const seen = await ev("getComputedStyle(document.querySelector('.eve-snitch')).visibility");
  // Aim at where it is this very moment, as a hand would.
  const hit = await ev("(()=>{const e=document.querySelector('.eve-snitch'),b=e.getBoundingClientRect();const t=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return !!t.closest('.eve-snitch')})()");
  await nap(500); await shot("d-snitch");
  console.log("snitch", seen, "on top:", hit, await ev("document.querySelector('.eve-tally').innerText"), "after:", await ev("getComputedStyle(document.querySelector('.eve-snitch')).visibility"));
};
