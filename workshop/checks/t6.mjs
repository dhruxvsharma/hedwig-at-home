export default async ({ ev, nap, shot }) => { await nap(700); await ev(`document.querySelector('.eve-sign').click()`); await nap(2300); await shot('p-train'); };
