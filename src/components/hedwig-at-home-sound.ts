/* ------------------------------------------------------------------------------------ */
/* Sound for Hedwig at Home. All synthesized, so there are no files to load.              */
/* Kept soft: paper is filtered noise with a grain to it, wings are felt more than heard,  */
/* and the coo is a round, breathy tone with a purr in it, low in the throat.              */
/* ------------------------------------------------------------------------------------ */

let audio: AudioContext | null = null;
let bus: GainNode | null = null;
let noise: AudioBuffer | null = null;

/** The shared audio context, woken up if the browser had it suspended. Call it from a gesture. */
export function sfx() {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
    return audio;
  } catch {
    return null; // no audio: the button still works, silently
  }
}

function out(ctx: AudioContext) {
  if (bus) return bus;
  bus = ctx.createGain();
  bus.gain.value = 0.8;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 3;
  bus.connect(comp).connect(ctx.destination);
  return bus;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

type Burst = { at?: number; dur: number; freq: number; to?: number; q?: number; gain: number; attack?: number; type?: BiquadFilterType; pan?: number };

/** One breath of noise through a filter. */
function breath({ at = 0, dur, freq, to, q = 0.8, gain, attack = 0.01, type = "bandpass", pan = 0 }: Burst) {
  const ctx = sfx();
  if (!ctx) return;
  if (!noise) {
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(freq, t);
  if (to) filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  const level = ctx.createGain();
  level.gain.setValueAtTime(0.0001, t);
  level.gain.linearRampToValueAtTime(gain, t + attack);
  level.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const place = ctx.createStereoPanner();
  place.pan.value = Math.max(-1, Math.min(1, pan));
  src.connect(filter).connect(level).connect(place).connect(out(ctx));
  src.start(t, Math.random() * 0.8);
  src.stop(t + dur + 0.02);
}

/** A soft, low knock that drops in pitch. */
function knock({ at = 0, dur, freq, to, gain }: { at?: number; dur: number; freq: number; to: number; gain: number }) {
  const ctx = sfx();
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  const level = ctx.createGain();
  level.gain.setValueAtTime(0.0001, t);
  level.gain.linearRampToValueAtTime(gain, t + 0.004);
  level.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(level).connect(out(ctx));
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** One syllable of a coo: a tone that swells and bends, with a purr through it. */
function syllable(at: number, dur: number, f0: number, f1: number, gain: number, purr: number) {
  const ctx = sfx();
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const level = ctx.createGain();
  level.gain.setValueAtTime(0.0001, t);
  level.gain.linearRampToValueAtTime(gain, t + dur * 0.3);
  level.gain.setValueAtTime(gain, t + dur * 0.55);
  level.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const throat = ctx.createBiquadFilter();
  throat.type = "lowpass";
  throat.frequency.value = 720;
  // The purr: loudness fluttering quickly.
  const flutter = ctx.createGain();
  flutter.gain.value = 1 - purr / 2;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 26;
  const deep = ctx.createGain();
  deep.gain.value = purr / 2;
  lfo.connect(deep).connect(flutter.gain);
  for (const [mult, amp, type] of [
    [1, 1, "sine"],
    [2, 0.16, "sine"],
    [1.004, 0.14, "triangle"],
  ] as const) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f0 * mult, t);
    osc.frequency.linearRampToValueAtTime(f1 * mult, t + dur * 0.4);
    osc.frequency.linearRampToValueAtTime(f0 * 0.94 * mult, t + dur);
    const a = ctx.createGain();
    a.gain.value = amp;
    osc.connect(a).connect(flutter);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  flutter.connect(throat).connect(level).connect(out(ctx));
  lfo.start(t);
  lfo.stop(t + dur + 0.02);
}

export const sounds = {
  /** One panel of paper folding over: a swish, a few grains of crackle, and the crease. */
  fold(pan = 0) {
    breath({ dur: 0.2, freq: 1500, to: 3200, q: 0.7, gain: 0.07, attack: 0.09, pan });
    for (let i = 0; i < 4; i++) breath({ at: rand(0.03, 0.2), dur: 0.018, freq: rand(2600, 4600), q: 2, gain: rand(0.02, 0.06), attack: 0.001, pan });
    breath({ at: 0.23, dur: 0.05, freq: 2200, to: 1200, q: 1, gain: 0.1, attack: 0.002, pan });
  },
  /** Paper drawn along paper: a dry hiss, with a catch in it. */
  slide(long: number, pan: number) {
    breath({ dur: long, freq: 2100, to: 3600, q: 0.8, gain: 0.06, attack: long * 0.35, pan });
    for (let i = 0; i < 3; i++) breath({ at: rand(0.01, long * 0.7), dur: 0.02, freq: rand(2800, 4400), q: 2, gain: rand(0.015, 0.035), attack: 0.001, pan });
  },
  /** The seal going down into warm wax. */
  seal() {
    knock({ dur: 0.13, freq: 190, to: 74, gain: 0.42 });
    breath({ dur: 0.07, freq: 700, to: 300, type: "lowpass", gain: 0.12, attack: 0.003 });
  },
  /** The seal breaking. */
  snap() {
    breath({ dur: 0.03, freq: 2600, q: 1.4, gain: 0.2, attack: 0.001 });
    knock({ dur: 0.05, freq: 420, to: 190, gain: 0.14 });
  },
  /** One downstroke. `effort` is 0 to 1; a hard one claps, the way pigeons do as they take off. */
  flap(effort: number, near: number, pan: number) {
    breath({ dur: 0.11, freq: 340, to: 170, q: 0.6, gain: 0.34 * near * (0.5 + effort * 0.5), attack: 0.022, pan });
    breath({ dur: 0.07, freq: 1500, to: 800, q: 0.6, gain: 0.05 * near, attack: 0.02, pan });
    if (effort > 0.8) breath({ at: 0.015, dur: 0.03, freq: 1250, q: 1.1, gain: 0.14 * near, attack: 0.001, pan });
  },
  /** Something going past you, quite close. */
  rush(pan: number) {
    breath({ dur: 0.62, freq: 380, to: 1150, q: 0.5, gain: 0.1, attack: 0.3, pan });
    breath({ at: 0.3, dur: 0.5, freq: 1100, to: 420, q: 0.5, gain: 0.05, attack: 0.05, pan });
  },
  /** Feet on the rim. */
  step() {
    knock({ dur: 0.035, freq: 520, to: 300, gain: 0.07 });
  },
  /** The bill, on paper. */
  peck() {
    knock({ dur: 0.03, freq: 900, to: 420, gain: 0.12 });
    breath({ dur: 0.022, freq: 3200, q: 1.6, gain: 0.07, attack: 0.001 });
  },
  /** Every feather shaken out, and settling. */
  ruffle() {
    for (let i = 0; i < 9; i++) breath({ at: i * 0.052 + rand(0, 0.012), dur: 0.06, freq: rand(900, 1900), to: 700, q: 0.7, gain: 0.075 * Math.sin(((i + 1) / 10) * Math.PI), attack: 0.014 });
  },
  /** Surprised: a short coo, going the wrong way. */
  squawk(voice = 1) {
    syllable(0, 0.13, 430 * voice, 640 * voice, 0.17, 0.25);
    syllable(0.12, 0.1, 560 * voice, 480 * voice, 0.09, 0.5);
  },
  /** The letter landing in the tray. */
  drop() {
    knock({ dur: 0.08, freq: 240, to: 110, gain: 0.24 });
    breath({ dur: 0.08, freq: 1500, to: 700, q: 0.7, gain: 0.12, attack: 0.002 });
  },
  /** A rubber stamp: down, and up. */
  stamp() {
    knock({ dur: 0.1, freq: 260, to: 88, gain: 0.4 });
    breath({ dur: 0.04, freq: 1100, q: 0.8, gain: 0.14, attack: 0.001 });
    breath({ at: 0.09, dur: 0.05, freq: 2400, q: 1, gain: 0.03, attack: 0.004 });
  },
  /** Good news: coo-ROO-coo. */
  coo(voice = 1) {
    syllable(0, 0.24, 330 * voice, 372 * voice, 0.2, 0.3);
    syllable(0.27, 0.46, 372 * voice, 452 * voice, 0.27, 0.62);
    syllable(0.8, 0.34, 356 * voice, 384 * voice, 0.18, 0.4);
  },
  /** Bad news, or being stroked: one low murmur. */
  murmur(voice = 1) {
    syllable(0, 0.42, 320 * voice, 296 * voice, 0.15, 0.6);
  },
};
