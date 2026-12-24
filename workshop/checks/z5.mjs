export default async ({ ev, nap, shot, top }) => { const w=[]; for (const [s,n] of [['.eve-charms','k0'],['.eve-news','k1'],['.eve-colophon','k2']]) { await top(s,60); await nap(3000); await shot(n); w.push(await ev('document.documentElement.scrollWidth-innerWidth')); }
 // Leviosa, with the letter as well.
 console.log('overflow', w.join()); };
