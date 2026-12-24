import {ready,film,b} from './common.mjs';
export default async (d) => { await ready(d); await b(d.ev,3); await d.nap(8600); await film(d,3,'o',[300,600,900,1050,1200,1400,1600,1800,2600,4700,5000,5300,5600,6000]); };
