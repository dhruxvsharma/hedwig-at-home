def load(p): return open(p,encoding='utf8').read()
p='src/App.tsx'; s=load(p)
def r(a,b,n=1):
    global s
    assert a in s,a
    s=s.replace(a,b,n)
r('import { Candles, Clock, Drift, Letters, Prowler, Snow, Title } from "./eve/eve";','import { Clock, Drift, Lights, Prowler, Shower, Snow, sortPost, Wordmark } from "./eve/eve";\nimport { Award, DailyPigeon, Diary, find, Margin, MARGINS, nox, Ruled, Snitch, Sorted, Sorting, Tally, useEggs, useSpells } from "./eve/eggs";')
r('import { FAR, NEAR } from "./eve/flung";\nconst POUR = new URLSearchParams(location.search).has("pour");','import { POST } from "./eve/flung";')
r('"eve-stage h-[700px]"','"eve-stage"')
r('      {owls && <Candles />}\n      {owls && <Title />}\n      {owls && !POUR && <Prowler />}','      {owls && <Lights away={phase === "away"} />}\n      {owls && <Prowler onFound={() => find("map")} />}')
r('{owls && !POUR && (','{owls && (')
r('top-[336px] left-9','top-[176px] left-9'); r('top-[352px] right-9','top-[232px] right-9')
r('nobody’s found the wires.','not plugged in.'); r('we’ve stopped looking','we don’t ask')
r('      {owls && POUR && <Letters list={FAR} height={800} z={0} />}','      {owls && <Shower list={POST[Math.min(noes, 3)]} />}')
r('      {owls && POUR && <Letters list={NEAR} height={800} z={12} />}\n','')
r('paper={owls && letter.paper === "ivory" ? "school" : letter.paper}','paper={letter.paper}')
r('smallPrint: { invite: POUR ? "The Other End of the Sofa" : "The Cupboard under the Sink" }','smallPrint: { invite: WHEREABOUTS }')
r('{owls && POUR ? "you did say no. they’ve sent some more" : (owls ? SAY_OWLS : SAY)[phase]}','{owls && noes > 0 && (phase === "returned" || phase === "ready") ? PLEADING[Math.min(noes, 3) - 1] : (owls ? SAY_OWLS : SAY)[phase]}')
r('  const [answered, setAnswered] = useState(false);\n','''  const [answered, setAnswered] = useState(false);
  // How often you've said no since you last said yes.
  const [noes, setNoes] = useState(0);
  const refused = useRef(false);
  useEffect(() => {
    if (phase !== "returned" && phase !== "accepted") return;
    if (phase === "accepted") return setNoes(0);
    if (!refused.current) return;
    refused.current = false;
    setNoes((n) => n + 1);
  }, [phase]);
  useEffect(() => {
    if (owls && noes > 1) find("letters");
  }, [owls, noes]);
''')
r('                  setAnswered(true);\n                  answer(kind);','                  setAnswered(true);\n                  refused.current = kind === "no";\n                  if (owls && kind === "no") void sortPost();\n                  answer(kind);')
r('/** After dark they answer to something grander. */','''/** The letter always seems to know where you are. */
const WHEREABOUTS = matchMedia("(max-width: 700px)").matches ? "The Phone under the Pillow" : matchMedia("(pointer: coarse)").matches ? "The Tablet in the Bath" : "The Laptop on the Sofa";
const PLEADING = ["it came back. it brought a friend", "you did say no. they’ve sent some more", "it’s easier if you just say yes"];

/** After dark they answer to something grander. */''')
# clock
r('function Household({ sound }: { sound: boolean }) {\n','''const AT = ["Home", "Making tea", "Travelling", "Lost", "On a call", "Mortal peril"];
function Household({ sound }: { sound: boolean }) {
  const [codex, setCodex] = useState(3);
  const who = WHO.map((w) => (w.name === "Codex" ? { ...w, place: codex, at: AT[codex] } : w));
''')
i=s.index('function Household'); h=s[i:]; e=h.index('\n}\n'); body=h[:e]
body=body.replace('WHO.map((w) => ({ name: w.name === "Codex"','who.map((w) => ({ off: codex === 0 && w.place === 0 ? (w.name === "Codex" ? 0.2 : -0.2) : 0, name: w.name === "Codex"').replace('{WHO.map((p, i)','{who.map((p, i)').replace('i === 3 && "text-muted"','i === 3 && codex && "text-muted"')
body=body.replace('className="w-full" bird="scruffy" paper="school"','className="w-full" bird="scruffy" paper="parchment" disabled={codex === 0} acceptedLabel="Codex is home"').replace('onSend={() => new Promise((r) => setTimeout(r, 9000))}','onDepart={() => setCodex(2)} onArrive={() => setCodex(0)} onSend={() => new Promise((r) => setTimeout(r, 9000))}')
body=body.replace('<span className={cn("font-(family-name','<span key={p.at} className={cn("rise font-(family-name')
s=s[:i]+body+h[e:]
# page
r('      {owls && <Snow />}\n      {owls && <Snow near />}\n','      {owls && <Snow />}\n      {owls && <Snitch />}\n      {owls && <Award />}\n')
r('          <button type="button" className={tool} onClick={toggle}>\n            {owls ? "Lumos" :','          <button type="button" className={tool} onClick={() => (owls ? nox() : toggle())}>\n            {owls ? (dim ? "Lumos" : "Nox") :')
r('{!owls && <>Hedwig<span className="max-sm:hidden"> at Home</span></>}','Hedwig<span className="max-sm:hidden"> at Home</span>')
r('            {!owls && <h1','            {owls && <Wordmark className="eve-name" />}\n            {!owls && <h1')
r('  useWool();','  useWool();\n  useSpells(owls);\n  const { nox: dim } = useEggs();')
r('        <header className="relative z-10','        {owls && <Ruled sound={sound} />}\n        <header className="relative z-10')
r('{letter.name}.</span> {letter.line}\n              </p>','{letter.name}.</span> {letter.line}\n              </p>\n              {owls && <Diary />}')
# flock
i=s.index('<Section id="flock"'); a=s.index('lead={`',i); b=s.index('`}>',a)
lead=s[a+7:b]; s=s[:a]+'lead={<>{`'+lead+'`}{owls && <Sorted />}</>}>'+s[b+3:]
r('<span className="mt-0.5 block text-[13px] leading-snug text-balance text-subtle">{f.line}</span>','<span className="mt-0.5 block text-[13px] leading-snug text-balance text-subtle">{f.bird === "tiny" ? <Sorting>{f.line}</Sorting> : f.line}</span>')
# props
r('{initial !== "–" && <span> · {initial}</span>}','{initial !== "–" && <span> · {owls && MARGINS[name]?.scrub ? <s className="eve-scrub">{initial}</s> : initial}</span>}\n                      {owls && <Margin name={name} />}')
# notes
i=s.index('          <Section id="notes"'); j=s.index('</Section>',i)+len('</Section>\n')
block=s[i:j]; k=block.index('{['); m=block.index('].map(([head, body])')
arr=block[k+1:m+1]
block=block.replace(arr,'NOTES',1)
block='          {owls ? (\n            <section id="notes" className="scroll-mt-16 border-t border-line px-6 py-16 max-sm:px-3 sm:px-12">\n              <DailyPigeon notes={NOTES.map(([h, b]) => [h, grander(b, true)])} photo={<Portrait bird="posh" at={2} sound={sound} />} />\n            </section>\n          ) : (\n'+block+'          )}\n'
s=s[:i]+block+s[j:]
r('/* -------------------------------------------------------------------- page */','const NOTES = '+arr+';\n\n/* -------------------------------------------------------------------- page */')
r('            {/* Never tickle a sleeping pigeon. */}','            <Tally />\n            {/* Never tickle a sleeping pigeon. */}')
open(p,'w',encoding='utf8').write(s)

# lights take a prop
p='src/eve/eve.tsx'; s=load(p)
r('export function Lights() {','export function Lights({ away = false }: { away?: boolean }) {')
r('className="eve-string" />','className="eve-string" data-away={away || undefined} />')
open(p,'w',encoding='utf8').write(s)

p='src/eve/eve.css'; s=load(p)
i=s.index('.eve-candles {'); s=s[:i]
s=s.replace('.eve-prowler { position: absolute; left: calc(50% + 384px); top: 230px; width: 320px; height: 440px; max-width: none; pointer-events: none; }','')
s=s.replace('.eve-letters { position: absolute; left: 50%; top: -64px; margin-left: -50vw; width: 100vw; pointer-events: none; }','.eve-letters { position: absolute; z-index: 5; left: 50%; top: -64px; margin-left: -50vw; width: 100vw; max-width: none; pointer-events: none; }')
s+='''
:root.owls { --house: #ecd2a0; --hand: "Caveat", cursive; }
.eve-stage::before, .eve-string { transition: opacity 700ms, filter 700ms; }
.nox .eve-stage::before { opacity: 0.12; }
.nox .eve-string { filter: brightness(0.24) saturate(0.35); transition-duration: 90ms; }
.eve-string { transform-origin: 50% 86px; }
.eve-prowler { position: absolute; left: calc(50% + 384px); top: 230px; width: 320px; height: 440px; }
.eve-prowler canvas { width: 100%; height: 100%; max-width: none; pointer-events: none; transition: opacity 900ms; }
.eve-prowler button { position: absolute; left: 40px; top: 4px; width: 146px; height: 44px; cursor: pointer; border-radius: 8px; outline: none; }
.eve-prowler button:focus-visible { box-shadow: 0 0 0 2px var(--gold); }
.eve-prowler p { position: absolute; left: 44px; top: 12px; rotate: -4deg; font: 400 21px/1.02 var(--hand); color: var(--subtle); max-width: 17ch; opacity: 0; transition: opacity 500ms; pointer-events: none; }
.eve-prowler[data-off] canvas, .eve-prowler[data-off] button { opacity: 0; pointer-events: none; }
.eve-prowler[data-off] p { opacity: 1; transition-delay: 700ms; }
@media (max-width: 1330px) { .eve-prowler { display: none; } }

.eve-name { width: 100%; aspect-ratio: 672 / 122; margin: -14px 0 0 -2px; }

.eve-award { position: fixed; z-index: 60; pointer-events: none; translate: -50% -50%; white-space: nowrap; font: 700 27px/1 var(--hand); color: #f3cf7c; text-shadow: 0 1px 3px #000, 0 0 18px rgb(20 12 8 / 0.9); animation: eve-award 3.2s cubic-bezier(0.22, 1, 0.36, 1) both; }
@keyframes eve-award { 0% { opacity: 0; transform: translateY(8px) scale(0.92); } 12%, 76% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateY(-26px); } }

.eve-ruled { position: absolute; inset: 0 auto auto 0; z-index: 4; }
.eve-ruled > span, .eve-ruled > button { position: absolute; left: 11px; translate: 0 -50%; font: 400 9.5px/1 "Fragment Mono", monospace; color: var(--faint); }
.eve-ruled > button { left: 3px; padding: 9px 8px; color: var(--gold); font-size: 11px; cursor: pointer; border-radius: 6px; outline: none; transition: color 150ms; }
.eve-ruled > button:hover { color: #ffe3a6; }
.eve-ruled > button:focus-visible { box-shadow: 0 0 0 2px var(--gold); }
.eve-ruled > i { position: absolute; left: 18px; pointer-events: none; }
.eve-ruled b { position: absolute; width: 30px; height: 30px; margin: -15px; border-radius: 50%; background: radial-gradient(closest-side, rgb(246 236 222 / 0.62), rgb(240 228 212 / 0.26) 55%, transparent); opacity: 0; animation: eve-steam 2.5s calc(var(--i) * 75ms) cubic-bezier(0.15, 0.7, 0.3, 1) both; }
@keyframes eve-steam { 0% { opacity: 0; transform: scale(0.3); } 12% { opacity: 0.9; } 100% { opacity: 0; transform: translate(var(--dx), var(--dy)) scale(calc(var(--s) * 1.7)); } }
@media (max-width: 639px) { .eve-ruled > span { display: none; } .eve-ruled > button { left: 0; } }

.eve-snitch { position: fixed; z-index: 50; top: 0; left: 0; width: 76px; height: 44px; visibility: hidden; cursor: pointer; will-change: transform; filter: drop-shadow(0 0 9px rgb(255 190 90 / 0.4)); outline: none; }
.eve-snitch canvas { display: block; width: 76px; height: 44px; }

.eve-ask { cursor: pointer; text-decoration: underline dotted; text-underline-offset: 3px; text-decoration-color: var(--faint); outline: none; border-radius: 4px; transition: color 150ms; }
.eve-ask:hover { color: var(--foreground); }
.eve-ask:focus-visible { box-shadow: 0 0 0 2px var(--gold); }
.eve-hat { position: absolute; z-index: 12; left: 50%; top: -34px; width: max-content; max-width: 210px; text-align: center; translate: -50% 0; font: 400 21px/1.02 var(--hand); color: var(--muted); animation: rise 380ms cubic-bezier(0.22, 1, 0.36, 1) both; pointer-events: none; }
.eve-hat.is-loud { top: -44px; font: 400 40px/1 "Fell SC", serif; color: var(--house); max-width: none; animation: eve-shout 620ms cubic-bezier(0.2, 1.7, 0.4, 1) both; }
@keyframes eve-shout { 0% { opacity: 0; transform: scale(0.4) rotate(-4deg); } 40% { opacity: 1; } 100% { transform: none; } }

.eve-diary { position: relative; max-width: 640px; aspect-ratio: 640 / 292; margin: 56px auto 0; color: #3b2f56; filter: drop-shadow(0 16px 18px rgb(0 0 0 / 0.55)); }
.eve-diary canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.eve-diary-front { position: absolute; inset: 21% 54% auto 6%; text-align: center; font: italic 17px/1.2 var(--serif); color: #5b4322; }
.eve-diary-front .is-name { margin: 12px 0 20px; font: 400 31px/1 "Pinyon Script", cursive; color: #2f2447; }
.eve-diary-front .is-small { font-size: 14px; color: #7a6038; }
.eve-diary-page { position: absolute; top: 9.6%; bottom: 10%; left: 54.4%; right: 6%; font: 400 25px/32px var(--hand); }
.eve-diary-page textarea { display: block; width: 100%; height: 100%; padding: 0; border: 0; resize: none; overflow: hidden; background: none; font: inherit; color: #2e2350; caret-color: #2e2350; outline: none; }
.eve-diary-page textarea::placeholder { color: #8f7a55; opacity: 1; }
.eve-diary-page:focus-within { box-shadow: -10px 0 0 -8px rgb(46 35 80 / 0.4); }
.eve-diary-page[data-soak] textarea { animation: eve-soak 1.5s ease-in both; }
@keyframes eve-soak { 25% { filter: blur(0); opacity: 1; } 60% { filter: blur(1.6px); opacity: 0.65; } 100% { filter: blur(5px); opacity: 0; } }
.eve-diary-page p { color: #2e2350; cursor: pointer; }
.is-ink { opacity: 0; animation: eve-ink 520ms ease-out forwards; }
@keyframes eve-ink { from { opacity: 0; filter: blur(3px); } to { opacity: 1; filter: none; } }

.eve-news-shade { filter: drop-shadow(0 1px 1px rgb(0 0 0 / 0.5)) drop-shadow(0 20px 22px rgb(0 0 0 / 0.5)); rotate: -0.5deg; margin-inline: -14px; }
.eve-news { position: relative; padding: 22px 28px 34px; color: #2a2018; font-family: var(--serif);
  background: linear-gradient(180deg, transparent 49.6%, rgb(70 42 14 / 0.17) 49.9%, rgb(255 244 214 / 0.3) 50.2%, transparent 52%), radial-gradient(120% 90% at 50% 45%, transparent 55%, rgb(116 74 28 / 0.38)), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.035 .05' numOctaves='5' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .4 0 0 0 0 .25 0 0 0 0 .08 0 0 0 .55 -.16'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E"), #dcc79b; }
.eve-news header { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 14px; }
.owls .eve-news h3 { font: 400 clamp(34px, 8.6vw, 62px)/0.95 "Bona", serif; letter-spacing: -0.025em; text-align: center; white-space: nowrap; color: #1f1711; transform: scaleX(0.9); }
.eve-news .is-ear { width: 66px; padding: 5px 2px; border: 1px solid rgb(42 32 24 / 0.55); text-align: center; font: 400 11px/1.25 "Fell SC", serif; }
.eve-news .is-ear em { font: italic 12.5px/1.2 var(--serif); }
.eve-news .is-date { display: flex; justify-content: space-between; margin-top: 8px; padding: 4px 2px; border-block: 1px solid #2a2018; box-shadow: 0 2.5px 0 -1.5px #2a2018, inset 0 0 0 transparent; font-size: 14px; font-style: italic; }
.eve-news .is-lead { display: grid; grid-template-columns: 250px 1fr; gap: 20px; margin-top: 18px; }
.eve-news h4 { font: 400 21px/1.02 var(--serif); letter-spacing: -0.01em; text-wrap: balance; }
.eve-news .is-lead h4 { font: 400 39px/0.95 "Fell SC", serif; }
.eve-news .is-by { margin: 9px 0 7px; padding-bottom: 7px; border-bottom: 1px solid rgb(42 32 24 / 0.4); font-size: 14px; font-style: italic; color: #59452e; }
.eve-news p { font-size: 16.5px; line-height: 1.24; }
.eve-news .is-drop::first-letter { float: left; padding: 3px 6px 0 0; font: 400 49px/0.76 "Bona", serif; }
.eve-news .is-photo { position: relative; height: 216px; overflow: hidden; padding: 64px 20px 0 70px; border: 1px solid #2a2018; background: radial-gradient(70% 60% at 50% 40%, #e6ddcc, #9c9180 70%, #6d6353); filter: grayscale(1) sepia(0.38) contrast(1.18); }
.eve-news .is-photo::before { content: ""; position: absolute; inset: auto 0 0; height: 17px; background: linear-gradient(#4b4336, #2c261d); }
.eve-news .is-photo::after { content: ""; position: absolute; inset: 0; pointer-events: none; z-index: 20; background: radial-gradient(circle, rgb(20 14 6 / 0.5) 0.5px, transparent 0.9px) 0 0 / 3px 3px; mix-blend-mode: multiply; box-shadow: inset 0 0 34px rgb(24 16 6 / 0.55); }
.eve-news figcaption { margin-top: 5px; font-size: 14px; line-height: 1.15; font-style: italic; color: #4c3a26; }
.eve-news .is-columns { columns: 3; column-gap: 26px; column-rule: 1px solid rgb(42 32 24 / 0.4); margin-top: 18px; padding-top: 14px; border-top: 1px solid #2a2018; }
.eve-news .is-columns > * { break-inside: avoid; margin-bottom: 15px; }
.eve-news .is-columns h4 { margin-bottom: 4px; }
.eve-news .is-columns p { font-size: 15px; line-height: 1.22; hyphens: auto; }
.eve-news aside { padding: 9px 10px 10px; border: 2px double #2a2018; text-align: center; }
.eve-news h5 { font: 400 25px/1 "Fell SC", serif; letter-spacing: 0.02em; }
.eve-news aside p { margin-top: 3px; font-style: italic; }
@media (max-width: 639px) {
  .eve-news-shade { margin-inline: 0; }
  .eve-news { padding: 18px 16px 28px; }
  .eve-news .is-ear { display: none; }
  .eve-news header { grid-template-columns: 1fr; }
  .eve-news .is-date span:last-child { display: none; }
  .eve-news .is-lead { grid-template-columns: 1fr; }
  .eve-news .is-columns { columns: 1; }
  .eve-diary { aspect-ratio: auto; height: 250px; overflow: hidden; }
  .eve-diary canvas { width: 640px; height: 292px; left: auto; right: 0; max-width: none; }
  .eve-diary-front { display: none; }
  .eve-diary-page { left: auto; right: 38px; width: min(254px, calc(100% - 60px)); top: 28px; }
}

.eve-margin { display: inline-block; margin-left: 16px; rotate: -2deg; font: 400 20px/1 var(--hand); color: #c79b5c; vertical-align: -1px; }
.eve-margin.is-spell { cursor: pointer; text-decoration: underline wavy rgb(199 155 92 / 0.45) 1px; text-underline-offset: 4px; outline: none; border-radius: 4px; transition: color 150ms; }
.eve-margin.is-spell:hover { color: #f3cf7c; }
.eve-margin.is-spell:focus-visible { box-shadow: 0 0 0 2px var(--gold); }
.eve-scrub { text-decoration: line-through #c79b5c 1.5px; }
.eve-tally { margin-bottom: 14px; font: 400 21px/1.1 var(--hand); color: var(--muted); }
.eve-tally b { color: #f3cf7c; font-weight: 700; }
.eve-tally span { color: var(--subtle); }

@media (prefers-reduced-motion: no-preference) {
  .eve-string[data-away] { animation: eve-sway 3.4s ease-out both; }
  .aloft .owls-lift, .aloft .card, .aloft .eve-news-shade, .aloft .eve-diary { animation: eve-aloft 5.2s cubic-bezier(0.4, 0, 0.3, 1) both; }
}
@keyframes eve-sway { 0%, 100% { transform: none; } 10% { transform: skewX(2.6deg); } 28% { transform: skewX(-1.9deg); } 46% { transform: skewX(1.2deg); } 64% { transform: skewX(-0.7deg); } 82% { transform: skewX(0.3deg); } }
@keyframes eve-aloft { 0%, 100% { transform: none; } 16% { transform: translateY(-24px) rotate(-1.4deg); } 34% { transform: translateY(-34px) rotate(1.1deg); } 54% { transform: translateY(-27px) rotate(-0.9deg); } 74% { transform: translateY(-35px) rotate(0.8deg); } 92% { transform: translateY(3px) rotate(0); } }
@media (prefers-reduced-motion: reduce) { .eve-award, .eve-hat, .is-ink, .eve-diary-page[data-soak] textarea { animation-duration: 1ms !important; } .eve-ruled b { display: none; } }
'''
s=s.replace('[aria-label="Ivory"] .mini','[data-none]')
open(p,'w',encoding='utf8').write(s)
