import re
s=open('src/eve/cues.tsx',encoding='utf8').read()
i=s.index('/* ----------------------------------------------------------------- so many rules */')
s=s[:i].rstrip()+'\n'
open('src/eve/cues.tsx','w',encoding='utf8',newline='\n').write(s)
s=open('src/App.tsx',encoding='utf8').read()
s=s.replace('import { Decrees, Ruled, Tag } from "./eve/cues";','import { Ruled, Tag } from "./eve/cues";\nimport { Decrees } from "./eve/decrees";')
open('src/App.tsx','w',encoding='utf8',newline='\n').write(s)
p='src/eve/eve.css'
L=open(p,encoding='utf8').read().split('\n'); out=[]; skip=False
for l in L:
    if l.startswith('.eve-decree') or l.startswith('@keyframes eve-nail') or l.startswith('@keyframes eve-fall ') or l.startswith('@media (max-width: 1329px) { .eve-decrees') or l.startswith('  background: radial-gradient(80% 70% at 50% 45%, transparent 50%, rgb(110 66 24 / 0.36))'): continue
    out.append(l)
s='\n'.join(out)+'''
/* rules, on a wall */
.eve-decrees { position: absolute; right: calc(100% + 1px); top: 12px; width: 330px; height: 1060px; pointer-events: none; }
.eve-decrees canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.eve-decrees .is-press { width: 1px; height: 1px; opacity: 0; }
.eve-decrees button { position: absolute; cursor: pointer; pointer-events: auto; outline: none; border-radius: 3px; }
.eve-decrees button:focus-visible { box-shadow: 0 0 0 2px var(--gold); }
.eve-decrees p { position: absolute; inset: 214px 24px auto 60px; text-align: center; rotate: -4deg; font: 500 25px/1 var(--hand); color: #d8c39c; opacity: 0; }
.eve-decrees[data-down] p { opacity: 1; transition: opacity 700ms 2200ms; }
@media (max-width: 1329px) { .eve-decrees { display: none; } }
'''
open(p,'w',encoding='utf8',newline='\n').write(s)
# sorting: a bag
p='src/eve/eggs.tsx'
s=open(p,encoding='utf8').read()
a='''      const names = (Object.keys(HOUSES) as House[]).filter((h) => h !== state.house);
      const pick = names[Math.floor(Math.random() * names.length)];
'''
assert a in s
s=s.replace(a,'      const pick = sorted();\n')
s=s.replace('export function Sorting(','''/**
 * Names in a bag: everybody comes out once before anybody comes out twice, and it remembers, so coming back tomorrow
 * doesn't mean being told the same thing again.
 */
const sorted = (): House => {
  const all = Object.keys(HOUSES) as House[];
  let bag: House[] = [];
  let last: string | null = state.house;
  try {
    bag = (JSON.parse(localStorage.getItem("hat") ?? "[]") as House[]).filter((h) => all.includes(h));
    last ??= localStorage.getItem("hat-last");
  } catch {}
  if (!bag.length) {
    bag = [...all];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    if (bag[0] === last) bag.push(bag.shift()!);
  }
  const pick = bag.shift()!;
  try {
    localStorage.setItem("hat", JSON.stringify(bag));
    localStorage.setItem("hat-last", pick);
  } catch {}
  return pick;
};
export function Sorting(''',1)
open(p,'w',encoding='utf8',newline='\n').write(s)
