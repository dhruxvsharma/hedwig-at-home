export default async ({ ev, nap, shot }) => {
const y = await ev(`(()=>{const e=document.querySelector('.eve-who');e.scrollIntoView({block:'center',behavior:'instant'});const c=e.closest('.card'),q=c.getBoundingClientRect(),r=e.getBoundingClientRect();return JSON.stringify([q.x,q.y,q.width,q.height,r.x,r.y,r.width,r.height,getComputedStyle(c).background.slice(0,160),getComputedStyle(c).overflow])})()`);
console.log(y); await nap(2500); await shot("h1"); };
