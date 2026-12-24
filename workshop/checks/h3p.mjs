export default async ({ ev, nap, shot, cdp }) => {
await ev(`document.querySelector('.eve-who').scrollIntoView({block:'center',behavior:'instant'})`); await nap(1800);
const tap = (i) => ev(`(()=>{const b=document.querySelectorAll('.eve-who li button')[${i}];b.click()})()`);
await tap(0); await nap(1300); await shot("pa"); await tap(3); await nap(900); await shot("pb"); await tap(2); await nap(1200); await shot("pc");
console.log(await ev("document.documentElement.scrollWidth-innerWidth"));
};
