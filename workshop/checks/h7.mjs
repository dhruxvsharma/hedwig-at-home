export default async ({ nap, shot, press }) => { await nap(1500); await press(".eve-sign"); await nap(900); await shot("s1"); await nap(1300); await shot("s2"); };
