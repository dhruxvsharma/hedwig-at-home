import * as React from "react";
import { drawBird, drawFluff, PLUMAGE, REST, type Pose } from "@/components/hedwig-at-home-bird";
import { Pigeon, TEMPER, type Act, type Senses } from "@/components/hedwig-at-home-life";
import { HedwigAtHome, type HedwigAtHomeBird, type HedwigAtHomePaper } from "@/components/hedwig-at-home";

const NEW: { bird: HedwigAtHomeBird; name: string; paper: HedwigAtHomePaper; pose: Partial<Pose> }[] = [
  { bird: "snowy", name: "Almost Hedwig", paper: "ivory", pose: { lid: 0.12, turn: 0.35 } },
  { bird: "scruffy", name: "Error", paper: "parchment", pose: { lid: 0.16, slant: 0.1, turn: 0.4, tilt: 0.16, puff: 0.5 } },
  { bird: "tiny", name: "Pidge", paper: "bluebell", pose: { lid: 0.0, turn: 0.4, smile: 0.2, iris: 1.1, puff: 0.6 } },
  { bird: "posh", name: "Malfly", paper: "midnight", pose: { lid: 0.14, slant: -0.15, turn: 0.4, nod: -0.08 } },
  { bird: "ember", name: "Faux", paper: "umber", pose: { lid: 0.12, turn: 0.2 } },
];
const OLD: HedwigAtHomeBird[] = ["blue", "red", "white", "brown", "green"];

export function Still({ bird, pose = {}, tall }: { bird: HedwigAtHomeBird; pose?: Partial<Pose>; tall: number }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const size = tall * 1.9;
  React.useEffect(() => {
    const px = Math.round(size * 2);
    const canvas = ref.current!;
    canvas.width = canvas.height = px;
    const ctx = canvas.getContext("2d")!;
    drawBird(ctx, PLUMAGE[bird], [{ ...REST, ...pose }], px, px * (bird === "ember" ? 0.66 : 0.55), px * (bird === "ember" ? 0.6 : 0.8), tall * 2);
  });
  return <canvas ref={ref} data-bird={bird} style={{ width: size, height: size }} />;
}

const NOBODY: Senses = { px: 1e6, py: 1e6, fast: 0, on: false, keen: false, pressed: 0, mood: "about", room: [0, 0] };
/** Things that happen to it, beside what it does by itself. */
const TIMES: Record<string, [Partial<Senses>, number]> = {
  land: [{}, 2300],
  waiting: [{ keen: true }, 4200],
  stroked: [{ on: true, px: 4, py: 0, fast: 0.1 }, 3600],
  yes: [{ mood: "proud" }, 4600],
  no: [{ mood: "sorry" }, 4600],
};
const BIG = new URLSearchParams(location.search).has("big") ? 2 : 1;
const SHOTS = BIG > 1 ? 6 : 11;
/** One thing a bird does, a few moments of it. */
function Film({ bird, act }: { bird: HedwigAtHomeBird; act: string }) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const [w, h] = [128 * BIG * 0.92, 142 * BIG];
  React.useEffect(() => {
    const canvas = ref.current!;
    canvas.width = w * 2 * SHOTS;
    canvas.height = h * 2;
    const ctx = canvas.getContext("2d")!;
    const cell = document.createElement("canvas");
    cell.width = cell.height = w * 2 * 1.8;
    const pen = cell.getContext("2d")!;
    const pigeon = new Pigeon(84 * BIG);
    pigeon.temper = TEMPER[bird] ?? {};
    pigeon.post = 0;
    pigeon.nextWhim = 1e9;
    pigeon.begin(0);
    pigeon.gaze(0.5, 0);
    pigeon.still();
    const time = TIMES[act];
    if (act === "land") pigeon.flyIn(-60 * BIG, -100 * BIG, 0);
    else if (!time) pigeon.start(act as Act);
    const long = time ? time[1] : pigeon.act!.long / (0.84 * (pigeon.temper.pace ?? 1));
    let n = 0;
    for (let t = 0; n < SHOTS; t += 16) {
      pigeon.begin(16);
      pigeon.idle(16, { ...NOBODY, ...time?.[0] });
      pigeon.end(16);
      if (time) pigeon.nextWhim = 1e9;
      if (t < ((n + 0.5) / SHOTS) * long) continue;
      pen.clearRect(0, 0, cell.width, cell.height);
      const [x, y] = [cell.width / 2, cell.width * 0.78];
      drawBird(pen, PLUMAGE[bird], [pigeon.shown], cell.width, x + pigeon.body.x * 2, y + pigeon.body.y * 2, 168 * BIG);
      drawFluff(pen, PLUMAGE[bird], pigeon.fluff, (f) => [x + f.x * 2, y + f.y * 2], 2);
      ctx.drawImage(cell, n++ * w * 2 + w - x, h * 2 * 0.86 - y);
    }
  });
  return (
    <div className="relative">
      <span className="absolute left-1 top-0 text-[11px] opacity-60">{act}</span>
      <canvas ref={ref} style={{ width: w * SHOTS, height: h }} />
    </div>
  );
}

/** One that answers itself. */
const Sent = ({ bird, paper, no }: { bird: HedwigAtHomeBird; paper: HedwigAtHomePaper; no: boolean }) => (
  <HedwigAtHome bird={bird} paper={paper} resetAfter={0} onSend={() => new Promise<void>((yes, nope) => setTimeout(no ? nope : yes, 500))} />
);

/** All of them, standing still: open /?stills. ?stills&close is nearer, ?stills&letters puts them to work (&letters=no turns them down), and ?stills&bird=snowy shows one, and ?stills&bird=snowy&acts=peer,nip what it does, or how it takes things if you leave them out. */
export function Stills() {
  const query = new URLSearchParams(location.search);
  const one = [...NEW, ...OLD.map((bird) => ({ bird, name: bird, paper: "ivory" as const, pose: {} }))].find((b) => b.bird === query.get("bird"));
  if (one && query.has("acts"))
    return (
      <main className="min-h-dvh bg-background">
        {(query.get("acts") || "land,waiting,stroked,yes,no").split(",").map((act) => (
          <Film key={act} bird={one.bird} act={act} />
        ))}
      </main>
    );
  if (one)
    return (
      <main className="grid min-h-dvh place-items-center bg-background">
        {query.has("letters") ? <Sent {...one} no={query.get("letters") === "no"} /> : <Still bird={one.bird} pose={{ ...one.pose, turn: +(query.get("turn") ?? (one.pose as Partial<Pose>).turn ?? 0), heading: +(query.get("heading") ?? 0.42), open: +(query.get("open") ?? 0), arm: 0.45, hand: 0.35 }} tall={one.bird === "ember" ? 330 : 400} />}
      </main>
    );
  if (query.has("close"))
    return (
      <main className="flex min-h-dvh flex-wrap content-center justify-center overflow-hidden bg-background">
        {NEW.map((b) => (
          <div key={b.bird} className="-mx-16 -my-10">
            <Still bird={b.bird} pose={b.pose} tall={215} />
          </div>
        ))}
      </main>
    );
  return (
    <main className="min-h-dvh bg-background px-4 py-6">
      <div className="flex flex-wrap justify-center">
        {NEW.map((b) => (
          <figure key={b.bird} className="-mx-[22px] text-center">
            <Still bird={b.bird} pose={b.pose} tall={122} />
            <figcaption className="-mt-10 text-[15px] font-semibold">{b.name}</figcaption>
          </figure>
        ))}
      </div>
      {query.has("letters") ? (
        <div className="mt-24 flex flex-wrap justify-center gap-x-16 gap-y-28">
          {NEW.map((b) => (
            <Sent key={b.bird} {...b} no={query.get("letters") === "no"} />
          ))}
        </div>
      ) : (
        <div className="mt-4 flex justify-center *:-mx-3">
          {OLD.map((b) => (
            <Still key={b} bird={b} tall={98} />
          ))}
        </div>
      )}
    </main>
  );
}
