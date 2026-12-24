export default async ({ ev, nap, shot, top, press, type }) => {
  await nap(3500);
  const found = () => ev("document.querySelector('.eve-tally').innerText");
  console.log("start:", await found());
  await top("#props", 60); await nap(300); await press(".eve-margin.is-spell"); await nap(1700); await shot("b-lev"); console.log("leviosa:", await found());
  await ev("dispatchEvent(new Event('eve:accio'))"); await nap(1300);
  await press("(document.querySelector('.eve-snitch'))"); await nap(300); await shot("b-snitch"); console.log("snitch:", await found());
};
