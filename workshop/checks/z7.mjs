import {ready,b,clip} from './common.mjs';
const said=async(d,re,ms=9000)=>{ const t=Date.now(); while(Date.now()-t<ms){ if(re.test(await d.ev("document.querySelector('.eve-charms .is-says').textContent"))) return Date.now()-t; await d.nap(60);} return 'never'; };
export default async (d) => { const {ev,nap,shot}=d; await ready(d); await b(ev,3); console.log('opened after', await said(d,/^(?!Hold)/)); await nap(1500); await shot('o0',clip); await nap(1300); await shot('o1',clip); await nap(4300);
 for (const re of [/hat|gran/,/^(?!.*gran)/,/balloon/]) { const t=Date.now(); let r; do { await b(ev,2); r=await said(d,re,1500);} while(r==='never'&&Date.now()-t<9000); await nap(2600);} await shot('o2',clip); };
