export default async ({ ev, nap, shot, top, press, type }) => {
  await nap(3500);
  const found = () => ev("document.querySelector('.eve-tally').innerText");
  console.log("start:", await found());
  await top("#flock", 60); await nap(1200); await press(".eve-ask"); await nap(1600); await shot("b-hum"); await nap(4100); await shot("b-hat"); console.log("hat:", await found());
  await top(".eve-diary", 200); await nap(400); await press(".eve-diary textarea"); await type("hello my name is Dhruv"); await nap(300); await shot("b-diary1"); await nap(2700); await nap(1900); await nap(2200); await shot("b-diary2"); console.log("diary:", await found(), await ev("document.querySelector('.eve-diary-page').innerText.slice(0,90)"));
};
