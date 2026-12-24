export default async ({ ev, nap, shot, top, press }) => {
  await nap(2500);
  const until = async (e, n = 90) => { for (let i = 0; i < n; i++) { if (await ev(e)) return true; await nap(200); } return "never"; };
  await top("#in-place", 20); await nap(1200);
  const b = "document.querySelector('#in-place button[data-state]')";
  await press(`(${b})`);
  console.log("away", await until(`document.querySelector('#in-place').innerText.includes('Travelling')`)); await nap(1500); await shot("e-travel");
  console.log("home", await until(`!document.querySelector('#in-place').innerText.includes('Travelling')`)); await nap(3500); await shot("e-home");
  await top("#flock", 60); await press(".eve-ask"); await nap(5700); await shot("e-hat"); await top(".eve-news", 40); await nap(1500); await shot("e-news");
};
