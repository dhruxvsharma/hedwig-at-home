import re
def load(p): return open(p,encoding='utf8').read()
def save(p,s): open(p,'w',encoding='utf8').write(s)
def r(a,b):
    global s
    assert a in s,a
    s=s.replace(a,b,1)
# eggs.tsx: drop what's moved
p='src/eve/eggs.tsx'; s=load(p)
i=s.index('/* ------------------------------------------------------------------ keeping count */'); j=s.index('/* ---------------------------------------------------------------------- spells */')
s='''import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { knit } from "../owls/owls";
import { fbm, useCanvas } from "./eve";
import { useArrival } from "./extras";
import { find, HOUSES, type House, ping, set, state, useEggs } from "./store";

'''+s[j:]
i=s.index('/* -------------------------------------------------------------- the ruler, 9¾ */'); j=s.index('/* ------------------------------------------------------------------- the snitch */'); s=s[:i]+s[j:]
i=s.index('/* -------------------------------------------------------------------- the diary */'); j=s.index('/* -------------------------------------------------------------- the newspaper */'); s=s[:i]+s[j:]
i=s.index('/* ---------------------------------------------------------------- the last line */'); s=s[:i]
s=s.replace('find("snitch", 150)','find("snitch")')
r('    <div className="eve-news-shade">','    <div ref={drop} className="eve-news-shade">')
r('  // The paper\'s drawn once','  const drop = useArrival<HTMLDivElement>();\n  // The paper\'s drawn once')
save(p,s)
# clock: a hand can be nudged, and one of them's never quite steady
p='src/eve/eve.tsx'; s=load(p)
r('export function Clock({ hands, size = 318 }: { hands: Hand[]; size?: number }) {','export function Clock({ hands, size = 318, nudge }: { hands: Hand[]; size?: number; nudge?: { i: number; n: number } }) {')
r('  useEffect(() => spin.current?.go(), [where]);','''  useEffect(() => spin.current?.go(), [where]);
  useEffect(() => {
    if (!nudge || !spin.current) return;
    spin.current.v[nudge.i] += 0.03;
    spin.current.go();
  }, [nudge]);
  // Whoever's in mortal peril is having a worse time of it than the others.
  useEffect(() => {
    const t = window.setInterval(() => {
      const i = live.current.findIndex((h) => h.place === 5);
      const s = spin.current;
      if (i < 0 || !s || document.hidden) return;
      const box = ref.current!.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      s.v[i] += (Math.random() > 0.5 ? 1 : -1) * 0.012;
      s.go();
    }, 2600);
    return () => clearInterval(t);
  }, []);''')
save(p,s)
p='src/App.tsx'; s=load(p)
s=re.sub(r'import \{ Clock, Drift, Lights[^\n]*\n','import { Clock, Shower, sortPost, Wordmark } from "./eve/eve";\nimport { Annotated, Decrees, Prowler, Ruled, Tag } from "./eve/cues";\nimport { Diary } from "./eve/diary";\nimport { Erised, Geminio, Turner } from "./eve/extras";\nimport { Award, Tally } from "./eve/glass";\nimport { find, set as tell, useEggs } from "./eve/store";\nimport { Drift, Lights, Snow } from "./eve/weather";\n',s,count=1)
s=re.sub(r'import \{ Award, DailyPigeon[^\n]*\n','import { DailyPigeon, Margin, MARGINS, nox, Snitch, Sorted, Sorting, useSpells } from "./eve/eggs";\n',s,count=1)
r('<Prowler onFound={() => find("map")} />','<Prowler />')
i=s.index('      {owls && (\n        <>\n          <Note className="absolute top-[176px]'); j=s.index('      {!owls && (\n        <>\n          <Note',i)
s=s[:i]+'      {owls && <Annotated />}\n      {owls && <Tag />}\n'+s[j:]
r('      {owls && <Drift />}','      {owls && <Drift bare={phase !== "ready"} />}')
r('<Drift seed={8} deep={11} className="pointer-events-none absolute -top-[13px] left-[14px] h-[34px] w-[632px] max-w-none max-sm:hidden" />','<Drift seed={8} deep={11} loose className="eve-drift is-wide" />')
r('  const [codex, setCodex] = useState(3);','  const [codex, setCodex] = useState(3);\n  const [nudge, setNudge] = useState<{ i: number; n: number }>();')
r('<Clock hands={','<Clock nudge={nudge} hands={')
r('<li key={p.name} className="flex h-9 items-center justify-between gap-3 whitespace-nowrap text-[14.5px]">','<li key={p.name} onPointerEnter={() => setNudge({ i, n: Date.now() })} className="flex h-9 items-center justify-between gap-3 whitespace-nowrap text-[14.5px]">')
r('<Command text={INSTALL} />','{owls ? <Geminio text={INSTALL} /> : <Command text={INSTALL} />}')
r('{owls && <Ruled sound={sound} />}','{owls && <Ruled />}')
r('              setSound(!sound);','              setSound(!sound);\n              tell({ sound: !sound });')
r('            {[owls ? OWLS : FLOCK].map((wire, row) => (','            {owls && <Decrees />}\n            {[owls ? OWLS : FLOCK].map((wire, row) => (')
r('          <div className="px-6 pb-12 sm:px-12">\n            <Tally />','          <div className="eve-end px-6 sm:px-12">\n            <Tally />\n            <Turner />\n            <Erised />')
r('className="text-[12.5px] text-faint italic"','className="text-center text-[13.5px] text-faint italic"')
save(p,s)
