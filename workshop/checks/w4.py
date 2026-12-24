import re
def ed(p,prs):
    s=open(p,encoding='utf8').read()
    for a,b in prs:
        assert a in s,(p,a[:70]); s=s.replace(a,b)
    open(p,'w',encoding='utf8',newline='\n').write(s)
C='src/eve/charms.ts'
ed(C,[('act?: (s: Stage) => Act; gone?: boolean };','act?: (s: Stage) => Act; gone?: boolean; /** Only the best of them get written on the other page. */ write?: string; note?: string };'),
('  { id: "protego",','  { id: "protego", write: "Protego", note: "mind your elbows",'),
('  { id: "serpensortia",','  { id: "serpensortia", write: "Serpensortia", note: "he’s called Nigel",'),
('  { id: "glacius",','  { id: "glacius", write: "Glacius", note: "as if it’s not cold enough",'),
('  { id: "accio",','  { id: "periculum", write: "Periculum", note: "fireworks, indoors", test: /pericul|firework|sparks/i, takes: 6500, act: periculum, says: "My eyebrows. I’m a book, and you’ve singed my eyebrows." },\n  { id: "accio",'),
('Don’t worry. He’s only going for a walk.','Don’t mind Nigel. He’s only going for a walk.'),
('import { hush, ping } from "./store";','import { periculum } from "./sparks";\nimport { hush, ping } from "./store";')])
D='src/eve/diary.tsx'
ed(D,[
('const ANSWERS: [RegExp, string][] = [','''/** Somebody was bound to ask. */
const AUTHOR = /\\bwho(?:['’]?s| is| was| has)?\\b.*\\b(?:made|makes|make|created?|creator|built|builds?|designed|coded|wrote|did|responsible|to blame|behind|author)\\b|dhruv|sharma|\\b(?:creator|author|maker|developer|designer)\\b/i;
const ABOUT = [
  "Dhruv Sharma made this. Also a button that’s bubble wrap, one that’s a seal, and one that’s a match. Still hasn’t made a normal one.",
  "Dhruv Sharma spends weeks on a button so that you can press it for one second. Do take your time.",
  "Why did Dhruv Sharma cross the road? There was a button on the other side.",
  "Dhruv asked for an owl. There was a pigeon at home. You’re looking at what happened next.",
  "Find Dhruv at @dhruxvsharma. Knock first. The doorbell is a button, and it’s not finished.",
];
const ANSWERS: [RegExp, string][] = ['''),
('/who are you|your name|dhruv|sharma/i','/who are you|your name/i'),
('useState<Spell[]>([])','useState<string[]>([])'),
('      find("secret");\n','      find(q.write ? "spell" : "secret");\n      if (q.write) setDone((d) => (d.includes(q.id) ? d : [...d, q.id]));\n'),
('    const hit = ANSWERS.find(([r]) => r.test(said));','''    // If it's really him, or says it is.
    const me = /(?:i am|i['’]?m|name(?:['’]?s| is)) dhruv/i.test(said);
    const author = !me && AUTHOR.test(said);
    if (author) find("author");
    const hit = me ? [0, "No, I’m Dhruv Sharma. …Oh. It’s you. You’re supposed to be working on the button."] : author ? [0, ABOUT[asked.current++ % ABOUT.length]] : ANSWERS.find(([r]) => r.test(said));'''),
('const answer = (hit?.[1] ?? OTHER','const answer = (String(hit?.[1] ?? "") || OTHER'),
('  const turn = useRef(0);','  const turn = useRef(0);\n  const asked = useRef(0);'),
('      {SPELLS.filter((s) => s.note).map((s) => (','      {LISTED.map((s) => ('),
('import { cast, SPELLS, type Spell } from "./spells";','import { cast, SPELLS } from "./spells";'),
('type Page = { who:','/** Lumos first, and the loud ones last. */\nconst LISTED = [...SPELLS.filter((s) => s.note), ...["protego", "glacius", "serpensortia", "periculum"].flatMap((id) => CHARMS.filter((q) => q.id === id))].map((s) => ({ id: s.id, write: s.write!, note: s.note! }));\n\ntype Page = { who:'),
('Other famous ones work too. Try a few.','Other famous ones work too. Or ask who made me.'),
])
s=open(D,encoding='utf8').read()
s=s.replace(' || OTHERWISE[turn.current++ % OTHERWISE.length])',' || OTHERWISE[turn.current++ % OTHERWISE.length])')
open(D,'w',encoding='utf8',newline='\n').write(s)
s=open('src/eve/eve.css',encoding='utf8').read()
s+='''
/* ten of them, in a neater hand */
.eve-diary .is-owner { top: 25px; }
.eve-diary .is-spells { top: 103px; }
.eve-diary .is-spells > p { margin-bottom: 4px; }
.eve-diary .is-spells li b { font-size: 17.5px; line-height: 21.6px; background-position: 0 calc(100% - 2px); }
.eve-diary .is-spells li i { font-size: 13px; }
.eve-diary .is-spells li svg { top: 5px; }
.eve-diary .is-spells > .is-more { margin-top: 5px; }
.eve-diary .is-spells > .is-unseen { margin-top: 2px; }
'''
open('src/eve/eve.css','w',encoding='utf8',newline='\n').write(s)
