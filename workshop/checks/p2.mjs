import {ready,film,b} from './common.mjs';
export default async (d) => { await ready(d); await film(d,1,'e',[600,2000]); await d.nap(3600); await film(d,2,'r',[60,200,320,420,550,800]); await d.nap(800); await b(d.ev,2); await d.nap(3000); await film(d,2,'s',[150,300,450,550,700,1000]); await d.nap(700); await film(d,2,'t',[200,500,800,1100,1350,1550,1800,2200]); };
