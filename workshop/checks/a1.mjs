export default async ({ ev, nap, shot, top }) => {
await nap(1200); await shot("nav0", { x: 200, y: 0, width: 1040, height: 260 });
await top(".eve-diary", 60); await nap(2500); await shot("dia0");
console.log(await ev(`JSON.stringify([...document.querySelectorAll('.eve-diary, .eve-diary *')].slice(0,14).map(e=>[e.tagName,e.className&&String(e.className),...Object.values(e.getBoundingClientRect().toJSON()).slice(0,4).map(Math.round)]))`));
};
