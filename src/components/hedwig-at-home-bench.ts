import { hireForBirds, type BirdAsk } from "./hedwig-at-home-bird";
import { hireForLetters, type LetterAsk } from "./hedwig-at-home-letter";

/* Somewhere to do the slow sums that isn't the page: the shape of a bird, and every sheet of a letter. Each gets a bench to
   itself, so neither waits for the other. Without workers it all still gets made, on the page, the way it used to be. */

type Ask = BirdAsk | LetterAsk;
type Job = { ask: Ask; rank: number; done: (out: unknown) => void; fail: (why: unknown) => void };

function bench() {
  const queue: Job[] = [];
  let doing: Job | null = null;
  let worker: Worker | null = null;
  const next = () => {
    if (doing || !queue.length) return;
    // What somebody's looking at goes first.
    let at = 0;
    queue.forEach((q, i) => q.rank < queue[at].rank && (at = i));
    [doing] = queue.splice(at, 1);
    if (!worker) {
      worker = new Worker(new URL("./hedwig-at-home-worker.ts", import.meta.url), { type: "module" });
      worker.onmessage = ({ data }: MessageEvent<{ out?: unknown; why?: string }>) => {
        const job = doing;
        doing = null;
        if (data.why !== undefined) job?.fail(data.why);
        else job?.done(data.out);
        next();
      };
      worker.onerror = (e) => {
        e.preventDefault();
        const all = doing ? [doing, ...queue.splice(0)] : queue.splice(0);
        doing = null;
        worker?.terminate();
        worker = null;
        all.forEach((job) => job.fail(e.message));
      };
    }
    try {
      worker.postMessage(doing.ask);
    } catch (why) {
      // It wouldn't be handed over: a picture that's been lost, say. That one's made on the page, and the rest carry on.
      const job = doing;
      doing = null;
      job.fail(why);
      next();
    }
  };
  return <T,>(ask: Ask, rank = 0) =>
    new Promise<T>((done, fail) => {
      queue.push({ ask, rank, done: done as (out: unknown) => void, fail });
      // Not until everybody who's asking at once has asked.
      queueMicrotask(next);
    });
}

if (typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" && typeof document !== "undefined") {
  hireForBirds(bench());
  hireForLetters(bench());
}
