export const ready = async ({ ev, nap, top }) => { await nap(500); await top('.eve-charms',60); for(let i=0;i<50;i++){ await nap(200); if(await ev(`(()=>{const c=document.querySelector('.eve-charms .is-stage');const x=c.getContext('2d').getImageData(c.width/2,c.height*0.6,1,1).data;return x[3]>200})()`)) break;} await nap(300); };
export const b=(ev,n)=>ev(`document.querySelectorAll('.eve-charms li button')[${n}].click()`);
export const clip={x:440,y:40,width:560,height:420};
/** Shots at these many ms after the spell lands. */
export const film = async ({ev,shot,nap},n,name,times,lead=1500)=>{ await b(ev,n); const t0=Date.now(); let i=0; for(const t of times){ const w=t0+lead+t-Date.now(); if(w>0) await nap(w); await shot(name+(i++),clip);} };
