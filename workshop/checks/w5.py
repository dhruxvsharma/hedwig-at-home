def ed(p,prs):
    s=open(p,encoding='utf8').read()
    for a,b in prs:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
s=open('src/eve/eve.tsx',encoding='utf8').read()
a=s.index('/* ------------------------------------------------------------------ the clock */'); b=s.index("/* ----------------------------------------------------------------- no, thank you */")
s=s[:a]+s[b:]
open('src/eve/eve.tsx','w',encoding='utf8',newline='\n').write(s)
s=open('src/App.tsx',encoding='utf8').read()
import re
m=re.search(r'import \{[^}]*Clock[^}]*\} from "./eve/eve";',s); print(m.group(0))
new=m.group(0).replace('Clock, ','').replace(', Clock','')
s=s.replace(m.group(0),new+'\nimport { Clock, PLACES as AT } from "./eve/clock";')
s=s.replace('const AT = ["Home", "Making tea", "Travelling", "Lost", "On a call", "Mortal peril"];\n','')
for x in ('long: 68','long: 74','long: 71','long: 66'): s=s.replace(x,'long: '+{'68':'51','74':'53','71':'52','66':'50'}[x[-2:]])
s=s.replace('''  const who = WHO.map((w) => (w.name === "Codex" ? { ...w, place: codex, at: AT[codex] } : w));''','''  // It's happened before. They were only on a ladder.
  const [peril, setPeril] = useState(false);
  useEffect(() => {
    if (!peril) return;
    const t = window.setTimeout(() => setPeril(false), 3400);
    return () => clearTimeout(t);
  }, [peril]);
  const who = WHO.map((w) => (w.name === "Codex" ? { ...w, place: codex, at: AT[codex] } : w)).map((w) => (peril ? { ...w, place: 5, at: AT[5] } : w));''')
s=s.replace('<Clock nudge={nudge} hands={who.map((w) => ({ off: codex','<Clock nudge={nudge} onPeril={() => setPeril(true)} hands={who.map((w, i) => ({ off: peril ? (i - 1.5) * 0.29 : codex')
s=s.replace('(w.name === "Codex" ? 0.2 : -0.2)','(w.name === "Codex" ? 0.24 : -0.24)')
open('src/App.tsx','w',encoding='utf8',newline='\n').write(s)
s=open('src/eve/eve.css',encoding='utf8').read()
s+='''
/* the clock */
.eve-clock { position: relative; flex: none; margin: -4px -6px; border-radius: 50%; cursor: pointer; outline: none; }
.eve-clock canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.eve-clock .is-face { filter: drop-shadow(0 3px 3px rgb(0 0 0 / 0.55)) drop-shadow(0 20px 20px rgb(0 0 0 / 0.55)); }
.eve-clock:focus-visible { box-shadow: 0 0 0 2px var(--gold); }
/* The glass: you only know it's there because the window's in it. */
.eve-clock i { position: absolute; inset: 32px; border-radius: 50%; overflow: hidden; pointer-events: none; box-shadow: inset 0 0 0 0.5px rgb(255 240 210 / 0.25), inset 0 -10px 22px -10px rgb(255 214 150 / 0.24); }
.eve-clock i::before { content: ""; position: absolute; inset: -12% 8% 46% -6%; border-radius: 50%; translate: calc(var(--gx, 0) * -9px) calc(var(--gy, 0) * -7px); background: linear-gradient(150deg, rgb(255 252 240 / 0.3), rgb(255 252 240 / 0.05) 62%, transparent 74%); -webkit-mask: radial-gradient(80% 92% at 72% 116%, transparent 70%, #000 71%); mask: radial-gradient(80% 92% at 72% 116%, transparent 70%, #000 71%); transition: translate 500ms cubic-bezier(0.2, 0.8, 0.2, 1); }
'''
open('src/eve/eve.css','w',encoding='utf8',newline='\n').write(s)
