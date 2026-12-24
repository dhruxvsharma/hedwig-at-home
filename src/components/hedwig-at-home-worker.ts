import { makePart, type BirdAsk } from "./hedwig-at-home-bird";
import { makeSheet, type Face, type LetterAsk } from "./hedwig-at-home-letter";

/* The other side of the bench. */

const here = self as unknown as { postMessage: (m: unknown, move?: Transferable[]) => void; fonts?: FontFaceSet; onmessage: ((e: MessageEvent<BirdAsk | LetterAsk>) => void) | null };
const had = new Set<string>();
const learn = async (faces: Face[], tries: [string, string][]) => {
  for (const f of faces) {
    const key = JSON.stringify(f);
    if (had.has(key)) continue;
    had.add(key);
    here.fonts?.add(new FontFace(f.family, f.src, f.about));
  }
  await Promise.all(tries.map(([font, text]) => here.fonts?.load(font, text)));
};
const buffers = (x: unknown): ArrayBuffer[] => (ArrayBuffer.isView(x) ? [x.buffer as ArrayBuffer] : x && typeof x === "object" ? Object.values(x).flatMap(buffers) : []);

here.onmessage = async ({ data: ask }) => {
  try {
    if (ask.kind === "sheet") await learn(ask.faces, ask.tries);
    const out = ask.kind === "sheet" || ask.kind === "felt" ? makeSheet(ask) : makePart(ask);
    here.postMessage({ out }, buffers(out));
  } catch (e) {
    here.postMessage({ why: String(e) });
  }
};
