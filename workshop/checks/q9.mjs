export default async ({ nap, shot, top }) => { await nap(900); await top('.eve-charms',100); await nap(6500); await shot('p0',{x:400,y:60,width:640,height:460}); };
