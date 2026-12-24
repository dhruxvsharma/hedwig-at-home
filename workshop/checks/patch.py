import re
p='App.tsx'; s=open('../cover.tsx',encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
r('import { Closing, unroll, useWool, Winter } from "./owls/owls";','import { unroll, useWool } from "./owls/owls";\nimport { Candles, Clock, Drift, Letters, Prowler, Snow, Title } from "./eve/eve";\nimport { FAR, NEAR } from "./eve/flung";\nconst POUR = new URLSearchParams(location.search).has("pour");')
# stage
r('owls ? "pointer-events-none h-[660px] *:pointer-events-auto" : "bg-[','owls ? "eve-stage h-[700px]" : "bg-[')
r('{!owls && (\n        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 max-sm:hidden">','{owls && <Candles />}\n      {owls && <Title />}\n      {owls && !POUR && <Prowler />}\n      {(\n        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 max-sm:hidden">')
r('''      {!owls && (
        <>
          <Note className="absolute top''','''      {owls && !POUR && (
        <>
          <Note className="absolute top-[336px] left-9 -rotate-6 max-md:hidden">
            it likes its head stroked.
            <br />
            it doesn’t like being asked
            <br />
            about the glasses
          </Note>
          <Note className="absolute top-[352px] right-9 rotate-3 text-right max-md:hidden">
            nobody’s found the wires.
            <br />
            we’ve stopped looking
          </Note>
        </>
      )}
      {!owls && (
        <>
          <Note className="absolute top''')
r('      <HedwigAtHome\n        ref={button}','      {owls && POUR && <Letters list={FAR} height={800} z={0} />}\n      <div className="relative z-10">\n      <HedwigAtHome\n        ref={button}')
r('smallPrint: { invite: "By owl, allegedly" }, acceptedLabel','smallPrint: { invite: POUR ? "The Other End of the Sofa" : "The Cupboard under the Sink" }, acceptedLabel')
r('''          return ask(15000);
        }}
      />''','''          return ask(15000);
        }}
      />
      {owls && <Drift />}
      </div>
      {owls && POUR && <Letters list={NEAR} height={800} z={12} />}''')
r('owls ? "top-[calc(50%+66px+122*var(--k))] gap-3" : "top-[calc(50%+84px)] gap-6"','"z-10 top-[calc(50%+84px)]", owls ? "gap-5" : "gap-6"')
r('owls ? "font-(family-name:--serif) text-[14px] italic"','owls ? "font-(family-name:--serif) text-[20px] italic"')
r('{(owls ? SAY_OWLS : SAY)[phase]}','{owls && POUR ? "you did say no. they’ve sent some more" : (owls ? SAY_OWLS : SAY)[phase]}')
r('among={owls ? OWLS : EVERYONE}','among={owls ? OWLS : FLOCK}')
i=s.index('  if (!owls) return stage;'); j=s.index('/* ------------------------------------------------------------------ in place */')
s=s[:i]+'  return stage;\n}\n\n'+s[j:]
# team card
r('function Team({ sound, owls }','''const WHO = [
  { name: "Dhruv Sharma", tint: "#a9452f", place: 1, long: 68, at: "Making tea" },
  { name: "Vrindaa Talwar", tint: "#2f6354", place: 0, long: 74, at: "Home" },
  { name: "Claude", tint: "#4c4a8a", place: 5, long: 71, at: "Mortal peril" },
  { name: "Codex", tint: "#8a6420", place: 3, long: 66, at: "Lost" },
];
function Household({ sound }: { sound: boolean }) {
  return (
    <div className="card snowed relative mx-auto rounded-[22px] p-7 pl-6 sm:w-[660px] sm:max-w-none">
      <Drift seed={8} deep={11} className="pointer-events-none absolute -top-[13px] left-[14px] h-[34px] w-[632px] max-w-none max-sm:hidden" />
      <div className="flex items-center gap-6 max-sm:flex-col">
        <Clock hands={WHO.map((w) => ({ name: w.name === "Codex" ? "Cx" : w.name === "Claude" ? "Cl" : initials(w.name), tint: w.tint, place: w.place, long: w.long }))} />
        <div className="min-w-0 flex-1">
          <h3 className="text-[25px] leading-none">The household</h3>
          <ul className="mt-3">
            {WHO.map((p, i) => (
              <li key={p.name} className="flex h-9 items-center justify-between gap-3 whitespace-nowrap text-[14.5px]">
                <span className={cn("font-medium", i === 3 && "text-muted")}>{p.name}</span>
                <span className={cn("font-(family-name:--serif) text-[17px] italic", p.place === 5 ? "text-[#e0826c]" : "text-subtle")}>{p.at}</span>
              </li>
            ))}
          </ul>
          <div className="relative mt-[84px]">
            <HedwigAtHome className="w-full" bird="scruffy" paper="school" smallPrint={{ invite: "Wherever They Are" }} sound={sound} onSend={() => new Promise((r) => setTimeout(r, 9000))}>
              Invite Codex
            </HedwigAtHome>
          </div>
        </div>
      </div>
    </div>
  );
}

function Team({ sound, owls }''')
r('<Team sound={sound} owls={owls} />','{owls ? <Household sound={sound} /> : <Team sound={sound} owls={owls} />}')
r('"relative min-h-dvh overflow-x-clip", !owls && "bg-background"','"relative min-h-dvh overflow-x-clip", !owls && "bg-background"')
r('"relative mx-auto max-w-[768px]", !owls && "border-x border-line max-sm:border-x-0"','"relative z-[1] mx-auto max-w-[768px] border-x border-line max-sm:border-x-0"')
r('<div className={cn("relative z-[1]','{owls && <Snow />}\n      {owls && <Snow near />}\n      <div className={cn("relative z-[1]')
r('''            {!owls && (
              <>
                Hedwig<span className="max-sm:hidden"> at Home</span>
              </>
            )}''','''            Hedwig<span className="max-sm:hidden"> at Home</span>''')
r('''          {!owls && (
            <button type="button" className={tool} onClick={toggle}>
              {dark ? "Light" : "Dark"}
            </button>
          )}''','''          <button type="button" className={tool} onClick={toggle}>
            {owls ? "Lumos" : dark ? "Light" : "Dark"}
          </button>''')
r('"border-line px-6 py-14 sm:px-12", !owls && "border-t"','"border-t border-line px-6 py-14 sm:px-12"')
#r('{!owls && <h1 className="text-[clamp(40px,8vw,60px)]','{<h1 className="text-[clamp(40px,8vw,60px)]')
r('Five pigeons, one for each paper, and five more doing impressions.','Five pigeons, one for each paper.')
r('(owls ? [OWLS] : [FLOCK, OWLS])','[owls ? OWLS : FLOCK]')
r('{owls && <Closing />}','')
r('paper={letter.paper}\n        bird={landed}','paper={owls && letter.paper === "ivory" ? "school" : letter.paper}\n        bird={landed}')
r('if (canvas.width !== px) canvas','if (canvas.width !== px || canvas.height !== px) canvas')
open(p,'w',encoding='utf8').write(s)
