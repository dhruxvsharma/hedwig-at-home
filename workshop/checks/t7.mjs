export default async ({ ev, nap, shot, cdp, top }) => { await nap(1500); await shot('w-tab'); console.log('tablet overflow', await ev('document.documentElement.scrollWidth - innerWidth')); };
