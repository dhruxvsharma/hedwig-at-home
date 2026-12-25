import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { HedwigAtHome, type HedwigAtHomeBird, type HedwigAtHomePaper } from "@/components/hedwig-at-home";
import { drawBird, drawFluff, PLUMAGE, prepareBird } from "@/components/hedwig-at-home-bird";
import { Pigeon, RIGHT, TEMPER } from "@/components/hedwig-at-home-life";
import { drawLetter, FLAT, prepareLetter, STATIONERY, type LetterPose, type Words } from "@/components/hedwig-at-home-letter";
import { sfx, sounds } from "@/components/hedwig-at-home-sound";
import { cn } from "@/lib/utils";
import papers from "./assets/papers.webp";
import { Bar } from "./bar";
import { useMischief } from "./owls/mischief";
import { unroll, useWool } from "./owls/owls";
import { Shower, sortPost } from "./eve/eve";
import { Clock, PLACES as AT } from "./eve/clock";
import { Photograph } from "./eve/photograph";
import { Prowler } from "./eve/map";
import { Title } from "./eve/title";
import { Ruled, Tag } from "./eve/cues";
import { Colophon } from "./eve/foot";
import { Decrees } from "./eve/decrees";
import { Diary } from "./eve/diary";
import { Erised, Geminio } from "./eve/extras";
import { Award } from "./eve/glass";
import { Tally } from "./eve/tray";
import { Turner } from "./eve/turner";
import helloOwl from "./assets/hello-owl.webp";
import helloPhone from "./assets/hello-owl-phone.webp";
import helloTablet from "./assets/hello-owl-tablet.webp";
import helloSealed from "./assets/hello-sealed.webp";
import helloPigeon from "./assets/hello-pigeon.webp";
import { find, set as tell, useCurtain, useEggs } from "./eve/store";
import { Perch } from "./eve/perch";
import { Practice } from "./eve/practice";
import { Prince } from "./eve/prince";
import { Sleeper } from "./eve/sleeper";
import { Scarf } from "./eve/scarf";
import { Drift, Lights, Snow } from "./eve/weather";
import { DailyPigeon, Margin, MARGINS, nox, Snitch, Sorted, Sorting, useSpells } from "./eve/eggs";
import { POST } from "./eve/flung";

const REPO = "https://github.com/dhruxvsharma/hedwig-at-home";
const INSTALL = "npx shadcn@latest add https://raw.githubusercontent.com/dhruxvsharma/hedwig-at-home/main/public/r/hedwig-at-home.json";
const away = { target: "_blank", rel: "noopener noreferrer" };

/** Each paper, the colour the page borrows from it, and what to say about it. */
const LETTERS: { paper: HedwigAtHomePaper; name: string; accent: string; bird: HedwigAtHomeBird; line: string }[] = [
  { paper: "ivory", name: "Ivory", accent: "#a5633f", bird: "blue", line: "Felted cotton, embossed, with a scalloped flap edged in gold. Oxblood wax, gilded. Dawn inside." },
  { paper: "parchment", name: "Parchment", accent: "#8a6236", bird: "red", line: "Parchment laid on wires, engraved in sepia all the way round. Late sun on the sea inside." },
  { paper: "bluebell", name: "Bluebell", accent: "#5c78b8", bird: "white", line: "Cornflower linen, embossed, with cream wax. First light on a field of bluebells inside." },
  { paper: "umber", name: "Umber", accent: "#8b5a45", bird: "brown", line: "Chocolate brown, addressed in white, with bronze wax. Hills in the evening inside." },
  { paper: "midnight", name: "Midnight", accent: "#3f7488", bird: "green", line: "Deep teal, foiled in gold that moves with the light. The moon’s out inside." },
];

/* ------------------------------------------------------------------ hooks */

type Bird = { bird: HedwigAtHomeBird; name: string; line: string; left?: boolean };
const FLOCK: Bird[] = [
  { bird: "blue", name: "Bluetooth", line: "Carries ivory" },
  { bird: "red", name: "Paprika", line: "Carries parchment" },
  { bird: "white", name: "Good News", line: "Carries bluebell", left: true },
  { bird: "brown", name: "Tiramisu", line: "Carries umber" },
  { bird: "green", name: "Disco", line: "Carries midnight", left: true },
];
const OWLS: Bird[] = [
  { bird: "snowy", name: "Almost Hedwig", line: "Borrowed everything" },
  { bird: "scruffy", name: "Error", line: "Lands. Eventually" },
  { bird: "tiny", name: "Pidge", line: "Still being sorted", left: true },
  { bird: "posh", name: "Malfly", line: "Has seen better letters" },
  { bird: "ember", name: "Faux", line: "Rises from the toast crumbs" },
];
const EVERYONE = [...FLOCK, ...OWLS];

function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains("dark"));
  useEffect(() => {
    const watch = new MutationObserver(() => setDark(document.documentElement.classList.contains("dark")));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, []);
  const toggle = () => {
    document.documentElement.classList.toggle("dark", !dark);
    try {
      localStorage.setItem("theme", !dark ? "dark" : "light");
    } catch {
      // private windows forget; that's fine
    }
  };
  return [dark, toggle] as const;
}

/** The button's own state, read from its data-state as it changes. */
function usePhase(ref: RefObject<HTMLButtonElement | null>) {
  const [phase, setPhase] = useState("ready");
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const read = () => setPhase(el.dataset.state ?? "ready");
    read();
    const watch = new MutationObserver(read);
    watch.observe(el, { attributes: true, attributeFilter: ["data-state"] });
    return () => watch.disconnect();
  }, [ref]);
  return phase;
}

/** A promise somebody else gets to settle. */
function useReply() {
  const settle = useRef<{ yes: () => void; no: () => void } | null>(null);
  const timer = useRef(0);
  const ask = (patience: number) =>
    new Promise<void>((yes, no) => {
      settle.current = { yes, no: () => no(new Error("declined")) };
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(yes, patience);
    });
  const answer = (kind: "yes" | "no") => {
    window.clearTimeout(timer.current);
    settle.current?.[kind]();
  };
  return [ask, answer] as const;
}

/* ------------------------------------------------------------------ pieces */

function Note({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("font-hand text-[21px] leading-[1.02] text-subtle", className)}>{children}</p>;
}

function Section({ id, title, lead, aside, children }: { id: string; title: string; lead: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="relative scroll-mt-16 border-t border-line px-6 py-16 sm:px-12">
      <h2 className="text-[26px] leading-tight font-semibold tracking-[-0.03em] text-balance">{title}</h2>
      <p className="mt-2.5 max-w-[56ch] text-[15.5px] leading-relaxed text-pretty text-muted">{lead}</p>
      {aside}
      <div className="mt-9">{children}</div>
    </section>
  );
}

const Tick = () => (
  <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m3.5 8.6 3 3 6-7" />
  </svg>
);

function Command({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="card snowed flex items-center gap-3 rounded-[13px] py-1.5 pr-1.5 pl-4">
      <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-muted">
        <span className="text-faint select-none">$ </span>
        {text}
      </code>
      <button
        type="button"
        onClick={() =>
          navigator.clipboard.writeText(text).then(
            () => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1600);
            },
            () => {},
          )
        }
        className="chip inline-flex h-8 w-20 cursor-pointer items-center justify-center gap-1.5 rounded-[9px] text-[12.5px] font-medium text-muted outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
      >
        {copied ? (
          <>
            <Tick /> Copied
          </>
        ) : (
          "Copy"
        )}
      </button>
    </div>
  );
}

/**
 * A small envelope: what you pick the paper by. Sealed until you hover it, and open once it's yours. They're the real
 * letters, drawn small and kept as a strip, fourteen steps from shut to open, with a row for each paper.
 */
function MiniLetter({ l }: { l: (typeof LETTERS)[number] }) {
  return <span aria-hidden className="mini" style={{ backgroundImage: `url(${papers})`, backgroundPositionY: `${LETTERS.indexOf(l) * 25}%` }} />;
}

function Papers({ letter, onLetter, className }: { letter: (typeof LETTERS)[number]; onLetter: (l: (typeof LETTERS)[number]) => void; className?: string }) {
  // The small one opens the moment you press it. Making the big one takes a beat, so that waits until the flap's back.
  const [picked, setPicked] = useState(letter);
  const later = useRef(0);
  useEffect(() => setPicked(letter), [letter]);
  useEffect(() => () => clearTimeout(later.current), []);
  const pick = (l: (typeof LETTERS)[number]) => {
    setPicked(l);
    clearTimeout(later.current);
    later.current = window.setTimeout(() => onLetter(l), 470);
  };
  return (
    <div role="group" aria-label="Paper" className={cn("flex gap-1.5", className)}>
      {LETTERS.map((l) => (
        <button
          key={l.paper}
          type="button"
          aria-label={l.name}
          aria-pressed={l.paper === picked.paper}
          onClick={() => pick(l)}
          className="group relative grid h-13 w-14 cursor-pointer place-items-center rounded-[11px] transition-[background-color,box-shadow,translate] duration-200 outline-none hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-(--segment,var(--well)) aria-pressed:shadow-[inset_0_0_0_1px_var(--rule)]"
        >
          <MiniLetter l={l} />
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------- stage */

const SAY: Record<string, string> = {
  ready: "signed, stamped, ready to go",
  sending: "turned over, sealed, and off",
  away: "somewhere over the rooftops",
  returning: "that’s the pigeon now",
  accepted: "delivered, and very pleased",
  returned: "nobody’s fault. try again",
  turning: "a fresh letter",
};
const SAY_OWLS: typeof SAY = {
  ready: "signed, sealed, about to be sat on",
  sending: "turned over, sealed, and off",
  away: "somewhere over the chimneys",
  returning: "that’ll be the owl",
  accepted: "ten points to the kitchen",
  returned: "nobody’s fault. try again",
  turning: "a fresh letter",
};

/** The letter always seems to know where you are. */
const [WHEREABOUTS, HELLO] = matchMedia("(max-width: 700px)").matches ? ["The Phone under the Pillow", helloPhone] : matchMedia("(pointer: coarse)").matches ? ["The Tablet in the Bath", helloTablet] : ["The Laptop on the Sofa", helloOwl];
const PLEADING = ["it came back. it brought a friend", "you did say no. they’ve sent some more", "it’s easier if you just say yes"];

/** After dark they answer to something grander. */
const grander = (words: string, owls: boolean) => (owls ? words.replace(/pigeon/g, "owl") : words);

/** Who's on the letter. One either way, and round again. */
function Carrier({ bird, onBird, among }: { bird: HedwigAtHomeBird; onBird: (b: HedwigAtHomeBird) => void; among: Bird[] }) {
  const at = among.findIndex((b) => b.bird === bird);
  const step = (by: number) => onBird(among[(at + by + among.length) % among.length].bird);
  const arrow = "grid size-9 cursor-pointer place-items-center rounded-[10px] text-subtle outline-none hover:bg-well hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.94]";
  return (
    <div role="group" aria-label="Bird" className="flex items-center justify-between">
      {([-1, 1] as const).map((by) => (
        <button key={by} type="button" aria-label={by < 0 ? "Previous bird" : "Next bird"} onClick={() => step(by)} className={cn(arrow, by > 0 && "order-last")}>
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d={by < 0 ? "m10 3-5 5 5 5" : "m6 3 5 5-5 5"} />
          </svg>
        </button>
      ))}
      <span aria-live="polite" className="text-[13.5px] font-medium">
        {among[at].name}
      </span>
    </div>
  );
}

type StageProps = { landed: HedwigAtHomeBird; onNear?: () => void; letter: (typeof LETTERS)[number]; onLetter: (l: (typeof LETTERS)[number]) => void; bird: HedwigAtHomeBird; onBird: (b: HedwigAtHomeBird) => void; sound: boolean; owls: boolean };
function Stage({ letter, onLetter, bird, landed, onNear, onBird, sound, owls }: StageProps) {
  const hero = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const phase = usePhase(button);
  const [ask, answer] = useReply();
  const [answered, setAnswered] = useState(false);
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
  const waiting = (phase === "away" || phase === "sending") && !answered;
  const up = useCurtain();
  const stage = (
    <div className={cn("relative isolate grid h-[640px] place-items-center", owls ? "eve-stage" : "bg-[radial-gradient(56%_52%_at_50%_50%,var(--pool),transparent),linear-gradient(to_bottom,transparent_60%,var(--edge))]")}>
      {owls && up && <Lights away={phase === "away"} />}
      {owls && <Prowler />}
      {(
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 max-sm:hidden">
          <div className="rule-x absolute inset-x-0 top-[calc(50%-50px)]" />
          <div className="rule-x absolute inset-x-0 top-[calc(50%+50px)]" />
          <div className="rule-y absolute inset-y-0 left-[calc(50%-130px)]" />
          <div className="rule-y absolute inset-y-0 left-[calc(50%+130px)]" />
        </div>
      )}
      {owls && <Tag />}
      {!owls && (
        <>
          <Note className="absolute top-[104px] left-9 -rotate-6 max-md:hidden">
            it likes its head stroked.
            <br />
            it doesn’t like being prodded
          </Note>
          <Note className="absolute right-9 bottom-[104px] rotate-3 text-right max-md:hidden">
            or Tab to it
            <br />
            and press Enter
          </Note>
        </>
      )}
      {owls && <Shower list={POST[Math.min(noes, 3)]} />}
      <div className="relative z-10">
      <HedwigAtHome
        ref={button}
        paper={letter.paper}
        bird={landed}
        sound={sound}
        className="w-65"
        poster={letter !== LETTERS[0] ? undefined : owls ? (landed === "snowy" ? HELLO : undefined) : landed === letter.bird ? helloPigeon : undefined}
        {...(owls && { smallPrint: { invite: WHEREABOUTS }, acceptedLabel: "They’re a wizard" })}
        onSend={() => {
          setAnswered(false);
          return ask(15000);
        }}
      />
      {owls && <Drift bare={phase !== "ready"} under={button} className="eve-drift is-perch" />}
      </div>
      <div className={cn("absolute inset-x-0 flex flex-col items-center px-6", "z-10 top-[calc(50%+84px)]", owls ? "gap-5" : "gap-6")}>
        <p key={phase} className={cn("rise text-subtle", owls ? "font-(family-name:--serif) text-[20px] italic" : "font-mono text-[12.5px]")}>
          {owls && noes > 0 && (phase === "returned" || phase === "ready") ? PLEADING[Math.min(noes, 3) - 1] : (owls ? SAY_OWLS : SAY)[phase]}
        </p>
        <div className="grid *:col-start-1 *:row-start-1 *:justify-self-center">
          <div className={cn("transition-[opacity,translate] duration-300", phase !== "ready" && "pointer-events-none translate-y-1 opacity-0")} inert={phase !== "ready"}>
            {/* Everything under the button keeps between the two guides, the way the button does. */}
            <Papers letter={letter} onLetter={onLetter} className="*:w-11" />
            <div className="mt-2" onPointerEnter={onNear} onFocus={onNear}>
              <Carrier bird={bird} onBird={onBird} among={owls ? OWLS : FLOCK} />
            </div>
          </div>
          {/* You get to play the teammate, too. */}
          <div className={cn("flex items-center gap-2 transition-[opacity,translate] duration-300", !waiting && "pointer-events-none -translate-y-1 opacity-0")} inert={!waiting}>
            <span className="mr-1 text-[13.5px] text-subtle">You decide:</span>
            {(
              [
                ["yes", "Accept"],
                ["no", "Decline"],
              ] as const
            ).map(([kind, label]) => (
              <button
                key={kind}
                type="button"
                onClick={() => {
                  setAnswered(true);
                  refused.current = kind === "no";
                  if (owls && kind === "no") void sortPost();
                  answer(kind);
                }}
                className="chip h-9 cursor-pointer rounded-[10px] px-3.5 text-[13.5px] font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
  return stage;
}

/* ------------------------------------------------------------------ in place */

const PEOPLE = [
  { name: "Dhruv Sharma", role: "Chief Button Pusher", tint: "#d9775a" },
  { name: "Vrindaa Talwar", role: "CEO of Good Taste", tint: "#4f8a78" },
  { name: "Claude", role: "Engineering", tint: "#6c6fb4" },
];
const initials = (n: string) =>
  n
    .split(" ")
    .map((w) => w[0])
    .join("");

const WHO = [
  { name: "Dhruv Sharma", tint: "#a9452f", place: 1, long: 51, at: "Making tea" },
  { name: "Vrindaa Talwar", tint: "#2f6354", place: 0, long: 53, at: "Home" },
  { name: "Claude", tint: "#4c4a8a", place: 5, long: 52, at: "Mortal peril" },
  { name: "Codex", tint: "#8a6420", place: 3, long: 50, at: "Lost" },
];
/** If you ask. */
function Household({ sound }: { sound: boolean }) {
  const [codex, setCodex] = useState(3);
  const [nudge, setNudge] = useState<{ i: number; n: number }>();
  // It's happened before. They were only on a ladder.
  const [peril, setPeril] = useState(false);
  useEffect(() => {
    if (!peril) return;
    const t = window.setTimeout(() => setPeril(false), 3400);
    return () => clearTimeout(t);
  }, [peril]);
  // Click one and they'll get up and go somewhere else. Codex you've got to write to.
  const [gone, setGone] = useState<Record<string, number>>({});
  const [look, setLook] = useState(-1);
  const album = useRef<HTMLDivElement>(null);
  // A finger doesn't leave. It just turns up somewhere else.
  useEffect(() => {
    if (look < 0) return;
    const away = (e: PointerEvent) => !(e.target as Element).closest(".eve-who") && setLook(-1);
    addEventListener("pointerdown", away);
    return () => removeEventListener("pointerdown", away);
  }, [look]);
  const who = WHO.map((w) => ({ ...w, place: peril ? 5 : w.name === "Codex" ? codex : (gone[w.name] ?? w.place) }));
  // If there's more than one of them somewhere, they shove up.
  const hands = who.map((w, i) => {
    const there = who.filter((o) => o.place === w.place);
    const off = there.length > 1 ? (there.indexOf(w) - (there.length - 1) / 2) * Math.min(0.48, 0.87 / (there.length - 1)) : 0;
    return { off, name: ["DS", "VT", "Cl", "Cx"][i], tint: w.tint, place: w.place, long: w.long };
  });
  return (
    <div ref={album} className="eve-album relative isolate mx-auto sm:w-[660px]">
      <Photograph row={look} place={look < 0 ? 0 : who[look].place} album={album} />
      <div className="card snowed relative rounded-[22px] p-7 pl-6 max-sm:p-5">
        <Drift seed={8} deep={11} loose className="eve-drift is-wide" />
        <div className="flex items-center gap-6 max-sm:flex-col">
          <Clock nudge={nudge} onPeril={() => setPeril(true)} hands={hands} />
          <div className="min-w-0 flex-1 max-sm:w-full">
            <h3 className="text-[25px] leading-none">The household</h3>
            <ul className="eve-who" onPointerLeave={(e) => e.pointerType === "mouse" && setLook(-1)}>
              {who.map((p, i) => (
                <li key={p.name}>
                  <button
                    type="button"
                    data-look={look === i || undefined}
                    aria-label={`${p.name}: ${AT[p.place]}`}
                    onPointerEnter={(e) => {
                      if (e.pointerType !== "mouse") return;
                      setLook(i);
                      setNudge({ i, n: Date.now() });
                    }}
                    onFocus={(e) => e.currentTarget.matches(":focus-visible") && setLook(i)}
                    onBlur={() => setLook(-1)}
                    onClick={() => {
                      if (look !== i) return setLook(i);
                      if (p.name !== "Codex" && !peril) setGone({ ...gone, [p.name]: (p.place + 1) % AT.length });
                      else setNudge({ i, n: Date.now() });
                    }}
                  >
                    <span className={cn("eve-who-name", i === 3 && codex && "text-muted")}>{p.name}</span>
                    <span key={p.place} className={cn("eve-who-at rise", p.place === 5 && "is-peril")}>
                      {AT[p.place]}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="relative mt-[84px]">
              <HedwigAtHome className="w-full" bird="scruffy" paper="parchment" disabled={codex === 0} acceptedLabel="Codex is home" smallPrint={{ invite: "Wherever They Are" }} sound={sound} onDepart={() => setCodex(2)} onArrive={() => setCodex(0)} onSend={() => new Promise((r) => setTimeout(r, 9000))}>
                Invite Codex
              </HedwigAtHome>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Team({ sound, owls }: { sound: boolean; owls: boolean }) {
  const [joined, setJoined] = useState(0);
  // A second letter's a lot to make while it's snowing. It can wait until you're nearly there.
  const slot = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "900px" });
    io.observe(slot.current!);
    return () => io.disconnect();
  }, []);
  const newest = ["Codex"];
  const people = [...PEOPLE, ...newest.slice(0, joined).map((name, i) => ({ name, role: "Just joined", tint: ["#3f7fae", "#b0567c", "#a98236"][i % 3] }))].slice(-4);
  return (
    <div className="card snowed low mx-auto w-full max-w-[400px] rounded-[22px] p-6 pb-7 max-[350px]:px-2.5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-[16px] font-semibold tracking-[-0.015em]">ClickBaitUI</h3>
        <span className="text-[13px] text-subtle tabular-nums">{PEOPLE.length + joined} people</span>
      </div>
      <ul className="mt-4 h-[176px] overflow-hidden">
        {people.map((p) => (
          <li key={p.name} className="rise flex h-11 items-center gap-3 text-[14.5px]">
            <span className="grid size-7 place-items-center rounded-full text-[10.5px] font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35),inset_0_0_0_1px_rgb(0_0_0/0.12)]" style={{ background: p.tint }}>
              {initials(p.name)}
            </span>
            <span className="flex flex-1 items-center justify-between gap-3 whitespace-nowrap max-[400px]:flex-col max-[400px]:items-start max-[400px]:gap-0 max-[400px]:leading-[1.25]">
              <span className="font-medium">{p.name}</span>
              <span className="text-[13px] text-subtle max-[400px]:text-[12px]">{p.role}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex h-[104px] justify-end border-t border-line pt-4 text-right">
        <p className="max-w-[20ch] text-[13px] leading-snug text-subtle">
          {joined < newest.length ? (
            <>
              Next up:
              <br />
              <span className="font-medium text-foreground">{newest[joined]}</span>
            </>
          ) : (
            grander("Full house. The pigeon’s earned a rest.", owls)
          )}
        </p>
      </div>
      <div ref={slot} className="h-[100px]">
        {(near || !owls) && (
          <HedwigAtHome
            className="w-full"
            {...(owls && { bird: "snowy" as const, smallPrint: { invite: "By owl, allegedly" } })}
            sound={sound}
            disabled={joined >= newest.length}
            acceptedLabel={`${newest[Math.min(joined, newest.length - 1)].split(" ")[0]} joined`}
            resetAfter={2600}
            onSend={() => new Promise((r) => setTimeout(r, 9000))}
            onArrive={() => setTimeout(() => setJoined((n) => Math.min(newest.length, n + 1)), 3000)}
          >
            Invite {newest[Math.min(joined, newest.length - 1)].split(" ")[0]}
          </HedwigAtHome>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- stationery */

const WORDS: Words = {
  address: "Invite a teammate",
  note: "There’s room on the perch",
  sent: "On its way",
  posted: "Certificate of posting",
  reply: "They’re in",
  pleasure: "Accepts with pleasure",
  refused: "Return to sender",
  font: '"Pinyon Script", cursive',
  size: 29,
  print: '"Libre Caslon Text", serif',
};
const SIDES: { name: string; pose: Partial<LetterPose> }[] = [
  { name: "Front", pose: {} },
  { name: "Sealed", pose: { flip: Math.PI, seal: 1 } },
  { name: "Open", pose: { flip: Math.PI, flap: Math.PI, card: 2 } },
];

/** One letter, large. The light follows your pointer, and a press turns it over. */
function Closeup({ letter, bird, sound }: { letter: (typeof LETTERS)[number]; bird: HedwigAtHomeBird; sound: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [side, setSide] = useState(1);
  /** Drawn, so the picture of it that was there instead can go. */
  const [drawn, setDrawn] = useState(false);
  const live = useRef({ side, letter, bird });
  live.current = { side, letter, bird };
  const wake = useRef(() => {});
  useEffect(() => wake.current(), [side, letter, bird]);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pose: LetterPose = { ...FLAT, ...SIDES[live.current.side].pose };
    const lamp = { x: 0.2, y: 0.2 };
    let raf = 0;
    let last = 0;
    let seen = false;
    let near = false;
    let ready = false;
    let gone = false;
    let made = "";
    let there = false;
    let making = "";
    // It's a lot of letter at this size. Made a sheet at a time as you come down the page, so nothing stops while it is.
    const idly = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 60));
    const make = (what: string, more: () => boolean) =>
      idly(() => {
        if (gone || making !== what) return;
        if (more()) return void window.setTimeout(() => make(what, more), 50);
        made = what;
        making = "";
        canvas.style.opacity = "1";
        wake.current();
      });
    const step = (t: number) => {
      raf = 0;
      if (!near || !ready) return;
      const box = canvas.getBoundingClientRect();
      const dpr = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1));
      const w = Math.round(box.width * dpr);
      const h = Math.round(box.height * dpr);
      const { letter: l, bird: who } = live.current;
      const view = { width: box.width, height: box.height, dpr, x: box.width / 2, y: box.height * 0.59, scale: box.width / 316, detail: 4.5 };
      const what = [l.paper, who, w, h].join();
      if (made !== what) {
        if (making !== what) {
          making = what;
          make(what, () => prepareLetter(STATIONERY[l.paper], who, 252, 100, WORDS, view));
        }
        return;
      }
      if (!seen) return;
      const dt = Math.min(40, t - last);
      last = t;
      let moving = false;
      const to = (k: keyof LetterPose, v: number, tau: number) => {
        const next = still || Math.abs(v - pose[k]) < 0.0015 ? v : pose[k] + (v - pose[k]) * (1 - Math.exp(-dt / tau));
        if (next !== pose[k]) moving = true;
        pose[k] = next;
      };
      const want = { ...FLAT, ...SIDES[live.current.side].pose };
      // One thing at a time: the card goes in before the flap comes down, and that before it turns.
      const shutting = want.card < pose.card - 0.05;
      const closing = want.flap < pose.flap - 0.15;
      to("card", pose.flap > 2.9 || want.card < pose.card ? want.card : pose.card, 190);
      to("flap", shutting || (want.flap > pose.flap && pose.flip < 2.9) ? pose.flap : want.flap, 130);
      to("flip", shutting || closing ? pose.flip : want.flip, 140);
      to("seal", want.seal && !closing && pose.flip > 3 ? 1 : 0, 60);
      pose.lift = Math.sin(pose.flip) * 14;
      to("lampX", lamp.x, 120);
      to("lampY", lamp.y, 120);
      to("tiltY", lamp.x * 0.05, 160);
      to("tiltX", -lamp.y * 0.05, 160);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      if (drawLetter(ctx, STATIONERY[l.paper], who, 252, 100, WORDS, pose, view) !== null && !there) {
        there = true;
        window.setTimeout(() => !gone && setDrawn(true), 340);
      }
      if (moving) wake.current();
    };
    wake.current = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      lamp.x = Math.max(-1, Math.min(1, ((e.clientX - box.left) / box.width - 0.5) * 2));
      lamp.y = Math.max(-1, Math.min(1, (0.5 - (e.clientY - box.top) / box.height) * 2));
      wake.current();
    };
    addEventListener("pointermove", move, { passive: true });
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) wake.current();
    });
    io.observe(canvas);
    const coming = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near = true;
        wake.current();
        coming.disconnect();
      },
      { rootMargin: "1800px 0px" },
    );
    coming.observe(canvas);
    const size = new ResizeObserver(() => wake.current());
    size.observe(canvas);
    Promise.allSettled([document.fonts.load(`29px ${WORDS.font}`), document.fonts.load(`8px ${WORDS.print}`), document.fonts.load(`700 8px ${WORDS.print}`)]).then(() => {
      ready = true;
      wake.current();
    });
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      io.disconnect();
      coming.disconnect();
      size.disconnect();
    };
  }, []);
  const turn = (to: number) => {
    if (sound && to !== side) sounds.fold(0);
    setSide(to);
  };
  return (
    <div>
      <button type="button" aria-label="Turn the letter over" onClick={() => turn((side + 1) % SIDES.length)} className="relative block w-full cursor-pointer rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-ring">
        {!drawn && letter === LETTERS[0] && <img src={helloSealed} alt="" aria-hidden loading="lazy" className="absolute inset-0 size-full" />}
        <canvas ref={ref} aria-hidden className="relative block aspect-[316/206] w-full opacity-0 transition-opacity duration-300" />
      </button>
      <div role="group" aria-label="Side" className="mx-auto mt-1 flex w-fit gap-1">
        {SIDES.map((s, i) => (
          <button key={s.name} type="button" aria-pressed={i === side} onClick={() => turn(i)} className="h-8 cursor-pointer rounded-[9px] px-3 text-[13px] text-subtle outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-well aria-pressed:text-foreground">
            {s.name}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- flock */

/** How tall they stand on the wire, and the square each is drawn in, with room for its wings. */
const BIG = 112;
const FRAME = 300;
const STAND = 214;

/** One of the birds, on a wire, going about its day. Everything you can do to the one on the letter, you can do to it. */
function Portrait({ bird, at, left = false, sound }: { bird: HedwigAtHomeBird; at: number; left?: boolean; sound: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cellRef = useRef<HTMLDivElement>(null);
  const touchRef = useRef<HTMLSpanElement>(null);
  const aloud = useRef(sound);
  useEffect(() => void (aloud.current = sound));
  useEffect(() => {
    const canvas = canvasRef.current!;
    const cell = cellRef.current!;
    const touch = touchRef.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pigeon = new Pigeon(BIG, (cue, much = 1) => {
      if (!aloud.current) return;
      if (cue === "flap") sounds.flap(Math.min(1, much), Math.min(1, much), at / 2.5 - 0.8);
      else if (cue === "land") sounds.drop();
      else sounds[cue](pigeon.temper.voice);
    });
    pigeon.temper = TEMPER[bird] ?? {};
    pigeon.post = 0;
    pigeon.clings = true;
    // Two of them are turned to face their neighbour: the same bird, in a mirror.
    const way = left ? -1 : 1;
    // They didn't all land at once.
    pigeon.nextWhim = 900 + ((at * 1700) % 4300);
    pigeon.nextLook = 300 + at * 410;
    const you = { x: 1e6, y: 1e6, fast: 0, at: 0, on: false };
    let hold: { x: number; y: number; timer: number; held: boolean; stroked: boolean } | null = null;
    let raf = 0;
    let last = 0;
    let drawn = 0;
    let pace = 16;
    let seen = false;
    const draw = (t: number) => {
      raf = 0;
      const dt = last ? Math.min(48, t - last) : 16;
      last = t;
      pace += (dt - pace) / 10;
      pigeon.slow = pace > 26;
      const box = cell.getBoundingClientRect();
      const { body } = pigeon;
      const x = (you.x - box.left - box.width / 2) * way;
      const y = you.y - box.bottom;
      if (t - you.at > 60) you.fast *= 0.85;
      pigeon.begin(dt);
      if (still) {
        body.face = RIGHT;
        pigeon.gaze(0.5, 0, 0.05);
        pigeon.still();
        pigeon.end(0);
      } else {
        pigeon.idle(dt, { px: x - body.x - 11, py: y - body.y + BIG * 0.8, fast: you.fast, on: you.on, keen: false, pressed: 0, mood: "about", room: [0, 0] });
        pigeon.end(dt);
      }
      if (still || pigeon.stirring || t - drawn > 30) {
        drawn = t;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const px = Math.round(FRAME * dpr);
        if (canvas.width !== px || canvas.height !== px) canvas.width = canvas.height = px;
        ctx.clearRect(0, 0, px, px);
        const { shown, blur } = pigeon;
        const there = drawBird(ctx, PLUMAGE[bird], [shown, ...blur], px, px / 2, STAND * dpr, BIG * dpr, {
          drift: Math.max(-1, Math.min(1, x / 320)) * (Math.abs(x) < 1e5 ? 1 : 0),
        });
        drawFluff(ctx, PLUMAGE[bird], pigeon.fluff, (f) => [(f.x - body.x + FRAME / 2) * dpr, (f.y - body.y + STAND) * dpr], dpr);
        canvas.style.transform = `translate(${(body.x * way - FRAME / 2).toFixed(1)}px, ${(body.y - STAND).toFixed(1)}px) scaleX(${way})`;
        touch.style.transform = `translate(${(body.x * way - 50).toFixed(1)}px, ${(body.y - BIG - 2).toFixed(1)}px)`;
        cell.style.zIndex = pigeon.loose ? "10" : "";
        // Holding still, it's drawn the once. But it has to have been made first.
        if (still && !there) raf = requestAnimationFrame(draw);
      }
      if (seen && !still) raf = requestAnimationFrame(draw);
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || hold) {
        const gap = Math.max(1, e.timeStamp - you.at);
        if (gap < 120 && you.x < 1e5) you.fast += (Math.hypot(e.clientX - you.x, e.clientY - you.y) / gap - you.fast) / 2;
        Object.assign(you, { x: e.clientX, y: e.clientY, at: e.timeStamp });
      }
      if (!hold) return;
      if (!hold.held && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 9) {
        hold.held = true;
        clearTimeout(hold.timer);
      }
      const box = cell.getBoundingClientRect();
      if (hold.held && !still) pigeon.grab({ x: (e.clientX - box.left - box.width / 2) * way, y: e.clientY - box.bottom });
    };
    const enter = (e: PointerEvent) => e.pointerType === "mouse" && (you.on = true);
    const leave = () => hold || (you.on = false);
    const press = (e: PointerEvent) => {
      if (e.button !== 0) return;
      if (aloud.current) sfx();
      touch.setPointerCapture(e.pointerId);
      hold = {
        x: e.clientX,
        y: e.clientY,
        held: false,
        stroked: false,
        timer: window.setTimeout(() => {
          if (hold) hold.stroked = you.on = true;
          Object.assign(you, { x: e.clientX, y: e.clientY });
        }, 320),
      };
    };
    const release = (e: PointerEvent) => {
      if (!hold) return;
      clearTimeout(hold.timer);
      if (hold.held) pigeon.letGo([0, 0]);
      else if (!hold.stroked && e.type === "pointerup" && !still) pigeon.poke();
      hold = null;
      if (e.pointerType !== "mouse") you.on = false;
    };
    window.addEventListener("pointermove", move, { passive: true });
    touch.addEventListener("pointerenter", enter);
    touch.addEventListener("pointerleave", leave);
    touch.addEventListener("pointerdown", press);
    touch.addEventListener("pointerup", release);
    touch.addEventListener("pointercancel", release);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      last = 0;
      if (seen && !raf) raf = requestAnimationFrame(draw);
    });
    io.observe(cell);
    pigeon.begin(0);
    pigeon.body.face = RIGHT;
    pigeon.gaze(0.5, 0);
    pigeon.still();
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(hold?.timer);
      window.removeEventListener("pointermove", move);
      touch.removeEventListener("pointerenter", enter);
      touch.removeEventListener("pointerleave", leave);
      touch.removeEventListener("pointerdown", press);
      touch.removeEventListener("pointerup", release);
      touch.removeEventListener("pointercancel", release);
      io.disconnect();
    };
  }, [bird, at, left]);
  return (
    <div ref={cellRef} aria-hidden className="relative h-[136px]">
      <canvas ref={canvasRef} className="pointer-events-none absolute left-1/2 max-w-none" style={{ width: FRAME, height: FRAME, top: "100%" }} />
      <span ref={touchRef} className="absolute top-full left-1/2 h-[116px] w-[100px] cursor-grab touch-none active:cursor-grabbing" />
    </div>
  );
}

/* --------------------------------------------------------------------- api */

const PROPS: [string, string, string, string][] = [
  ["children", "ReactNode", "“Invite a teammate”", "Written on the envelope, by hand. It names the button, too."],
  ["onSend", "() => void | Promise", "–", "Sends the invite. Return a promise and the pigeon waits on it: home when it resolves, back to sender if it rejects."],
  ["status", "“idle” | “sent” | “accepted” | “returned”", "–", "Set it yourself when the answer comes later, from a webhook or a reload."],
  ["sentLabel", "ReactNode", "“On its way”", "Written on the slip that’s left behind while the pigeon’s away."],
  ["acceptedLabel", "ReactNode", "“They’re in”", "Written on the card inside, when it’s accepted."],
  ["returnedLabel", "ReactNode", "“Return to sender”", "Stamped across the envelope when it comes back unopened."],
  ["smallPrint", "{ invite, sent, accepted }", "–", "The small line under each. An empty string leaves one off."],
  ["resetAfter", "number", "4200", "Milliseconds before a fresh letter is turned over. 0 keeps the reply."],
  ["paper", "“ivory” | “parchment” | “bluebell” | “umber” | “midnight”", "“ivory”", "The stationery: paper, ornament, ink, wax and lining, and the bird that suits it."],
  ["bird", "“blue” | “red” | “white” | “brown” | “green” | “snowy” | “scruffy” | “tiny” | “posh” | “ember”", "from paper", "Send a different pigeon. The last five have opinions, and glasses."],
  ["sound", "boolean", "false", "Plays the paper, the wax, the wings and the coo."],
  ["onDepart", "() => void", "–", "The pigeon has left with the letter."],
  ["onArrive", "(status) => void", "–", "The pigeon is back, and the reply is open."],
];

const CODE = `<HedwigAtHome
  sound
  onSend={() => invite(email)}
  onArrive={(status) => refresh()}
>
  Invite a teammate
</HedwigAtHome>`;

const NOTES = [
                ["It has a mind of its own", "It preens, stretches a wing, strolls along the edge, pecks at crumbs, and stands on one leg for no reason. Leave it alone and it nods off."],
                ["And it has moods", "Hover the letter and it can’t keep its feet still. Prod it once and it jumps. Twice and it pecks back. Three times and it turns its back on you. None of that sends the letter."],
                ["Keyboard and screen readers", "It’s a real button. Focus it and the pigeon gets ready to go. What happens to the invite is announced as text."],
                ["Reduced motion", "Nothing flies. The letter goes, the letter comes back, and the pigeon stays to look pleased about it."],
                ["Long waits", "The slip can lie there for days. Set status to sent on load, then accepted when it’s true, and the pigeon flies in."],
                ["Room to fly", "It’s 100px tall and at least 252px wide. Leave about 150px clear above it, for the wings."],
              ];

/* -------------------------------------------------------------------- page */

/**
 * The second wire's a good deal more work than a pigeon, so they're made ahead of time, a piece at a time. With snow
 * falling you'd see every hitch, so after dark they wait until you've set off down the page, or gone near the arrows.
 * Whoever you've asked for goes first. Returns the last one that was asked for and is ready to be seen.
 */
function useRoost(owls: boolean, want: HedwigAtHomeBird) {
  const [landed, setLanded] = useState(want);
  const queue = useRef(OWLS.map((b) => b.bird));
  const wanted = useRef(want);
  const work = useRef<() => void>(() => {});
  useEffect(() => {
    wanted.current = want;
    if (!queue.current.includes(want)) return setLanded(want);
    queue.current = [want, ...queue.current.filter((b) => b !== want)];
    if (want !== "snowy") work.current();
  }, [want]);
  useEffect(() => {
    const idly = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 120));
    let gone = false;
    let busy = false;
    const next = () => {
      if (gone || !queue.current.length) return;
      const [bird] = queue.current;
      if (!prepareBird(PLUMAGE[bird])) {
        queue.current.shift();
        if (bird === wanted.current) setLanded(bird);
        idly(next);
      } else window.setTimeout(next, 60);
    };
    work.current = () => {
      if (busy) return;
      busy = true;
      idly(next);
    };
    const start = owls ? 0 : window.setTimeout(() => work.current(), 1200);
    const off = () => scrollY > 200 && work.current();
    if (owls) addEventListener("scroll", off, { passive: true });
    return () => {
      gone = true;
      clearTimeout(start);
      removeEventListener("scroll", off);
    };
  }, [owls]);
  return [landed, () => work.current()] as const;
}

export function App() {
  const [dark, toggle] = useTheme();
  const up = useCurtain();
  const [letter, setLetter] = useState(LETTERS[0]);
  // The bird that suits the paper, until you pick one yourself.
  const [chosen, setChosen] = useState<HedwigAtHomeBird | null>(null);
  const [owls, swear] = useMischief();
  const [owl, setOwl] = useState<HedwigAtHomeBird>("snowy");
  const bird = owls ? owl : (chosen ?? letter.bird);
  useWool();
  useSpells(owls);
  const { nox: dim } = useEggs();
  const [landed, rouse] = useRoost(owls, owl);
  const [sound, setSound] = useState(false);
  return (
    <div className={cn("relative min-h-dvh overflow-x-clip", !owls && "bg-background")} style={{ "--accent": letter.accent } as CSSProperties}>
      {owls && up && <Snow />}
      {owls && up && <Snitch />}
      {owls && <Award />}
      <div className={cn("relative z-[1] mx-auto max-w-[768px] border-x border-line max-sm:border-x-0")}>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-2 max-sm:hidden">
          <div className="ruler h-full" />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-2 -scale-x-100 max-sm:hidden">
          <div className="ruler h-full" />
        </div>

        {owls && <Ruled />}
        <Bar
          owls={owls}
          sound={sound}
          night={owls ? dim : dark}
          onSound={() => {
            if (!sound) {
              sfx();
              window.setTimeout(() => sounds.coo(), 60);
            }
            setSound(!sound);
            tell({ sound: !sound });
          }}
          onNight={() => (owls ? nox() : toggle())}
          onSwear={(from) => swear(!owls, from)}
        />

        <main>
          <Stage letter={letter} onLetter={setLetter} bird={bird} landed={owls ? landed : bird} onNear={owls ? rouse : undefined} onBird={owls ? setOwl : setChosen} sound={sound} owls={owls} />

          <section className={cn("border-t border-line px-6 py-14 sm:px-12", owls && "eve-intro")}>
            {owls && <Title />}
            {!owls && <h1 className="text-[clamp(40px,8vw,60px)] leading-none font-semibold tracking-[-0.045em]">Hedwig at Home</h1>}
            <p className="mt-5 text-[18px] leading-relaxed text-pretty text-subtle">“Can we get Hedwig?” {owls && <br className="sm:hidden" />}“We have Hedwig at home.”</p>
            <p className="mt-2 max-w-[50ch] text-[18px] leading-relaxed text-pretty text-muted">
              A button for inviting a teammate. Press it and {owls ? "an owl" : "a pigeon"} kicks the envelope over, rides the flap shut, stamps on the wax and hauls it away. When they say yes, <span className="text-foreground">it flies home to tell you.</span>
            </p>
            <div className="mt-8">
              {owls ? <Geminio text={INSTALL} /> : <Command text={INSTALL} />}
            </div>
          </section>
          {owls ? <Scarf seed={1} tape="KNITTED BY MUM" /> : <div aria-hidden className="airmail h-2.5" />}

          <Section id="stationery" title="The stationery" lead="Five papers. Each is felted, embossed, letterpressed and lined with a painting, all in code, and lit by the same lamp as the bird. Move over it to move the light. Press to turn it over.">
            <div className="-mt-4">
              <div className={cn(owls && "max-sm:-mt-11")}>
                <Closeup letter={letter} bird={owls ? landed : bird} sound={sound} />
              </div>
              <Papers letter={letter} onLetter={setLetter} className="mt-6 justify-center" />
              <p className="mx-auto mt-4 min-h-[3lh] max-w-[46ch] text-center text-[14.5px] leading-relaxed text-balance text-muted">
                <span className="font-semibold text-foreground">{letter.name}.</span> {letter.line}
              </p>
              {owls && <Diary />}
            </div>
          </Section>

          <Section id="in-place" title="Where it belongs" lead={grander("At the bottom of a members list, where an invite is sent and then nothing seems to happen. Here, the slip it leaves behind is the pending state, and the pigeon is the notification.", owls)}>
            {owls ? <Household sound={sound} /> : <Team sound={sound} owls={owls} />}
          </Section>

          <Section id="flock" title="Meet the flock" lead={<>{`${owls ? "Five owls, on a generous definition of owl." : "Five pigeons, one for each paper."} Stroke one and it settles down. Prod one and see how far you get. Pick one up and it’ll have something to say.`}{owls && <Sorted />}</>}>
            {[owls ? OWLS : FLOCK].map((wire, row) => (
              <div key={row} className={cn("eve-perch", "grid grid-cols-6 gap-y-10 sm:grid-cols-5", row > 0 && "mt-20")}>
                {owls && <Perch />}
                {wire.map((f, i) => (
                  <figure key={f.bird} className={cn("relative max-sm:col-span-2", !owls && i === 3 && "max-sm:col-start-2", owls && (i === 4 ? "max-sm:order-1 max-sm:col-start-2" : i === 3 && "max-sm:order-2"))}>
                    <Portrait bird={f.bird} at={i} left={f.left} sound={sound} />
                    <div aria-hidden className="wire h-[3px]" style={{ "--perch": i } as CSSProperties} />
                    <figcaption className="mt-4 px-1 text-center">
                      <span className="block text-[14.5px] font-semibold tracking-[-0.01em]">{f.name}</span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-balance text-subtle">{f.bird === "tiny" ? <Sorting>{f.line}</Sorting> : f.line}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            ))}
          </Section>

          {owls && (
            <Section id="charms" title="Charms, first year" lead="There’s a parcel, and a wand to wave at it. Draw in the air and it does as it’s told. Mostly. There’s something in it, too.">
              <Practice />
            </Section>
          )}

          <Section
            id="props"
            title="Props"
            lead="Hand onSend a promise and the rest looks after itself. Every other button attribute is passed straight through."
          >
            <div className="relative">
              <pre className="card overflow-x-auto rounded-[14px] p-5 font-mono text-[13px] leading-[1.7] text-muted">{CODE}</pre>
              {owls && <Prince />}
            </div>
            <dl className="mt-8">
              {PROPS.map(([name, type, initial, what]) => (
                <div key={name} className="grid gap-x-6 gap-y-1.5 border-t border-line py-4 sm:grid-cols-[132px_1fr]">
                  <dt className="font-mono text-[13px] text-foreground">{name}</dt>
                  <dd>
                    <p className="text-[14.5px] leading-relaxed text-pretty text-muted">{grander(what, owls)}</p>
                    <p className="mt-1 font-mono text-[12px] leading-relaxed text-subtle">
                      {type}
                      {initial !== "–" && <span> · {owls && MARGINS[name]?.scrub ? <s className="eve-scrub">{initial}</s> : initial}</span>}
                      {owls && <Margin name={name} />}
                    </p>
                  </dd>
                </div>
              ))}
            </dl>
          </Section>

          {owls ? (
            <section id="notes" className="relative scroll-mt-16 border-t border-line px-6 py-16 max-sm:px-3 sm:px-12">
              <Decrees />
              <DailyPigeon notes={NOTES.map(([h, b]) => [h, grander(b, true)])} photo={<Portrait bird="posh" at={2} sound={sound} />} />
            </section>
          ) : (
          <Section id="notes" title="Good to know" lead="The parts you’d only find out by using it.">
            <ul className="grid gap-x-10 gap-y-7 text-[14.5px] leading-relaxed text-muted sm:grid-cols-2">
              {NOTES.map(([head, body]) => (
                <li key={head}>
                  <h3 className="mb-1 font-semibold text-foreground">{head}</h3>
                  <p className="text-pretty">{grander(body, owls)}</p>
                </li>
              ))}
            </ul>
          </Section>
          )}
          {owls ? <Scarf seed={2} tape="LOST PROPERTY" /> : <div aria-hidden className="airmail h-2.5" />}
        </main>

        
        {owls ? <Colophon /> : (
        <footer className="flex flex-wrap items-center justify-between gap-4 px-6 py-10 text-[13.5px] text-subtle sm:px-12">
          <p>
            Designed and built by{" "}
            <a className="font-medium text-foreground underline decoration-line underline-offset-4 hover:decoration-current" href="https://x.com/dhruxvsharma" {...away}>
              Dhruv Sharma
            </a>
          </p>
        </footer>
        )}
        {owls && (
          <div className="eve-end px-6 sm:px-12">
            <Tally />
            <Turner />
            <Erised />
          </div>
        )}
        {owls && (
          // Never tickle a sleeping pigeon.
          <Sleeper />
        )}
      </div>
    </div>
  );
}
