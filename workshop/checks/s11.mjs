export default async ({ ev, nap, shot, press }) => {
  await nap(3000);
  const btn = (t) => `([...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='${t}'))`;
  const main = "document.querySelector('.eve-stage button[data-state]')";
  const until = async (e, n = 100) => { for (let i = 0; i < n; i++) { if (await ev(e)) return true; await nap(150); } return "never"; };
  const ink = "(()=>{const c=document.querySelector('.eve-letters');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=400)if(d[i])n++;return n})()";
  await press(`(${main})`); console.log("away", await until(`${main}.dataset.state==='away'`)); await nap(900);
  await press(btn("Decline")); console.log("returned", await until(`${main}.dataset.state==='returned'`)); await nap(2500); console.log("letters drawn:", await ev(ink));
  await until(`${main}.dataset.state==='ready'`); await press(`(${main})`); await until(`${main}.dataset.state==='away'`); await nap(900);
  await press(btn("Accept")); console.log("accepted", await until(`${main}.dataset.state==='accepted'`)); await nap(1200); console.log("letters left after yes:", await ev(ink)); await shot("h-yes");
};
