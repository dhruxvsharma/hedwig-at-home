import * as React from "react";
import { HedwigAtHome, type HedwigAtHomePaper, type HedwigAtHomeStatus } from "@/components/hedwig-at-home";

const PAPERS: HedwigAtHomePaper[] = ["ivory", "parchment", "bluebell", "umber", "midnight"];

function Specimen({ paper, sound }: { paper: HedwigAtHomePaper; sound: boolean }) {
  const [status, setStatus] = React.useState<HedwigAtHomeStatus>("idle");
  const [log, setLog] = React.useState("› ready");
  return (
    <div className="flex flex-col items-center gap-5 pt-28">
      <HedwigAtHome
        paper={paper}
        sound={sound}
        status={status}
        onSend={() => {
          setStatus("sent");
          setLog("› sent");
        }}
        onDepart={() => setLog("› departed")}
        onArrive={(s) => setLog(`› ${s}`)}
      />
      <p className="font-mono text-xs text-subtle">
        {paper} {log}
      </p>
      <div className="flex gap-2 font-mono text-xs text-muted">
        {(["idle", "sent", "accepted", "returned"] as const).map((s) => (
          <button key={s} className="cursor-pointer rounded-md border border-line px-2 py-1 hover:text-foreground aria-pressed:bg-well" aria-pressed={status === s} onClick={() => setStatus(s)}>
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

/** A bare specimen page for tuning the feel: open /?tune. ?tune&only=umber shows one. */
export function Tune() {
  const [sound, setSound] = React.useState(false);
  const [dark, setDark] = React.useState(() => document.documentElement.classList.contains("dark"));
  const only = new URLSearchParams(location.search).get("only");
  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  return (
    <main className="grid min-h-dvh place-items-center bg-background p-6">
      <div className="flex flex-col items-center gap-14">
        <div className="grid gap-x-24 gap-y-10 sm:grid-cols-2">
          {PAPERS.filter((p) => !only || p === only).map((p) => (
            <Specimen key={p} paper={p} sound={sound} />
          ))}
        </div>
        <div className="flex gap-2 font-mono text-xs text-muted">
          <button className="cursor-pointer rounded-md border border-line px-2.5 py-1 hover:text-foreground" onClick={() => setSound((s) => !s)}>
            sound {sound ? "on" : "off"}
          </button>
          <button className="cursor-pointer rounded-md border border-line px-2.5 py-1 hover:text-foreground" onClick={() => setDark((v) => !v)}>
            {dark ? "light" : "dark"}
          </button>
        </div>
      </div>
    </main>
  );
}
