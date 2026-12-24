/* ------------------------------------------------------------------------------------ */
/* What makes it a pigeon and not a model of one.                                         */
/*                                                                                        */
/* Two things. Nothing about it is ever set, only aimed for: every joint is on a spring   */
/* with its own weight, so the tail arrives after the body, a landing goes down through   */
/* the knees, and one movement runs into the next. And it has a mind. It preens,          */
/* stretches, wanders along the edge, nods off if it's left alone, likes its head being   */
/* stroked, and doesn't like being poked.                                                 */
/* ------------------------------------------------------------------------------------ */

import { PLUMAGE, REST, SHOTS, type Pose, type Fluff, type Foot } from "./hedwig-at-home-bird";

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** How far through a stretch of time we are, 0 to 1. */
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
/** Up and back down again. */
const hump = (t: number) => Math.sin(Math.PI * clamp(t));
/** The same, but it leaves and arrives gently. */
const bump = (t: number) => hump(t) ** 2;
/** Comes on, stays, and goes off. */
const hold = (t: number, a: number, b: number, c: number, d: number) => smooth(seg(t, a, b)) * (1 - smooth(seg(t, c, d)));
const ease = (from: number, to: number, tau: number, dt: number) => lerp(from, to, 1 - Math.exp(-dt / tau));
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/** Facing right, turned a little toward you, and the same to the left. */
export const RIGHT = 0.42;
export const LEFT = Math.PI - 0.36;

/** A foot on its way up or down again, `k` of the way: the toes come off last, and close. */
const lifted = (k: number, forward = 0): Foot => [forward, 0.058 * k, -0.42 * k, 0.8 * k];

/** A weight on a spring: how many times a second it would swing, and how soon it stops. */
export class Spring {
  v = 0;
  constructor(public x = 0) {}
  step(to: number, hz: number, damp: number, dt: number) {
    const w = hz * Math.PI * 2;
    const n = Math.max(1, Math.ceil(dt / 8));
    const h = dt / n / 1000;
    for (let i = 0; i < n; i++) {
      this.v += (w * w * (to - this.x) - 2 * damp * w * this.v) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
  /** Puts it somewhere, at rest. */
  set(x: number) {
    this.x = x;
    this.v = 0;
  }
}

/** How each part gives. The heavy parts are slow, the loose ones swing a little past, and none of them can start or stop dead. */
const GIVE = {
  pitch: [2.7, 0.78],
  fwd: [3.4, 0.9],
  up: [4, 0.74],
  stretch: [3.6, 0.58],
  headFwd: [6.2, 0.86],
  headUp: [3.8, 0.75],
  puff: [2.3, 0.85],
  // Unfolding takes a moment. There are two joints and forty feathers to it.
  open: [2.7, 0.88],
  lop: [5, 1],
  fan: [2.8, 0.72],
  drop: [2.5, 0.6],
  wag: [3.4, 0.5],
  // It takes hold with one foot, and then the other.
  grip: [4.6, 0.95],
  gripFar: [3.8, 0.95],
  beak: [9, 0.9],
  roll: [2.6, 0.82],
  // A pigeon's head doesn't drift round. It goes, and it's there.
  turn: [4.4, 0.88],
  nod: [4.4, 0.84],
  tilt: [3.6, 0.76],
  // What it's wearing has its own ideas.
  slip: [3.1, 0.5],
  prick: [4.4, 0.6],
  sway: [1.8, 0.26],
  glow: [2.2, 0.85],
  size: [2.1, 0.5],
} as const satisfies Partial<Record<keyof Pose, readonly [number, number]>>;
type Part = keyof typeof GIVE;
const PARTS = Object.keys(GIVE) as Part[];

/** Things you might hear. */
export type Cue = "flap" | "step" | "peck" | "ruffle" | "murmur" | "coo" | "squawk" | "land";
export type Mood = "about" | "proud" | "sorry";
export type Act = "ruffle" | "preen" | "stretch" | "stroll" | "peck" | "stork" | "coo" | "nap" | "duck" | "startle" | "retort" | "sulk" | "swivel" | "peer" | "nip" | "shun" | "topple" | "keel" | "doze" | "sneeze" | "bounce" | "twirl" | "hide" | "snub" | "swoon" | "tidy" | "blaze" | "flare" | "rebirth";

/** What it knows about you. */
export interface Senses {
  /** Where the pointer is from its head, in pixels, and how fast it's going, in pixels a millisecond. */
  px: number;
  py: number;
  fast: number;
  /** The pointer's on it. */
  on: boolean;
  /** You're over the letter, and might be about to send it. */
  keen: boolean;
  /** You're pressing, 0 to 1. */
  pressed: number;
  mood: Mood;
  /** How far along the edge it may go. */
  room: readonly [number, number];
}

const LONG: Record<Act, number> = { ruffle: 1300, preen: 3400, stretch: 2500, stroll: 1200, peck: 1500, stork: 5200, coo: 1900, nap: 1e9, duck: 620, startle: 1500, retort: 1700, sulk: 4600, swivel: 3600, topple: 3700, bounce: 3000, snub: 2900, blaze: 3300, peer: 3300, nip: 1300, shun: 4300, keel: 4700, doze: 2300, sneeze: 2900, twirl: 1500, hide: 3900, swoon: 4700, tidy: 1900, flare: 1700, rebirth: 5600 };
/** What it won't be talked out of. */
const BENT = new Set<Act>(["startle", "retort", "sulk", "duck", "nap", "snub", "peer", "nip", "shun", "keel", "doze", "sneeze", "twirl", "hide", "swoon", "tidy", "flare", "rebirth"]);
/** How fast it does them. Nothing's chasing it. */
const TEMPO = 0.84;
/** What it does with itself, and how often. */
const WHIMS: [Act, number][] = [
  ["preen", 3],
  ["ruffle", 2],
  ["stretch", 2],
  ["stroll", 4],
  ["peck", 2],
  ["stork", 1.5],
  ["coo", 1],
];

/** What sort of bird it is. Leave it all out and it's a pigeon. */
export interface Temper {
  /** What it does with itself, and how often, if it isn't the usual. */
  whims?: [Act, number][];
  /** How fast it goes about things. */
  pace?: number;
  /** How long it's content to do nothing, and to look at one thing, beside the others. */
  rest?: number;
  /** What it does when it's prodded: the first time, the second, and once it's had enough. */
  pokes?: readonly [Act, Act, Act];
  /** And when somebody's said yes. */
  glee?: [Act, number][];
  /** How it carries itself, for everything in between. */
  manner?: "grand" | "dozy" | "giddy" | "haughty" | "fiery";
  /** It lands on its face. */
  clumsy?: boolean;
  /** How high its voice is. */
  voice?: number;
}
export const TEMPER: Partial<Record<keyof typeof PLUMAGE, Temper>> = {
  // Nothing hurries it. It turns its head right round, because it can, and it looks at you over its glasses.
  snowy: { manner: "grand", whims: [["swivel", 4], ["peer", 3], ["preen", 2.5], ["stretch", 1.5], ["ruffle", 1.5], ["stroll", 1.5], ["coo", 0.7]], pokes: ["peer", "nip", "shun"], glee: [["coo", 2], ["peer", 1], ["swivel", 1]], pace: 0.86, rest: 1.35, voice: 0.86 },
  // It's been a long flight. They've all been long flights.
  scruffy: { manner: "dozy", whims: [["topple", 4], ["sneeze", 3], ["ruffle", 1.5], ["stork", 1], ["stroll", 1.5], ["peck", 1]], pokes: ["keel", "doze", "sulk"], glee: [["topple", 2], ["sneeze", 1]], pace: 0.8, rest: 1.3, clumsy: true, voice: 0.76 },
  // It's got a letter! Has it got a letter? It might get a letter!
  tiny: { manner: "giddy", whims: [["bounce", 5], ["twirl", 2.5], ["stroll", 3], ["peck", 2], ["ruffle", 1], ["coo", 1.5]], pokes: ["twirl", "bounce", "hide"], glee: [["bounce", 3], ["twirl", 2]], pace: 1.3, rest: 0.42, voice: 1.55 },
  // It's seen better letters.
  posh: { manner: "haughty", whims: [["snub", 4], ["tidy", 3], ["preen", 2.5], ["stretch", 1], ["stroll", 1.5]], pokes: ["snub", "swoon", "sulk"], glee: [["tidy", 2], ["snub", 1]], pace: 0.9, rest: 1.15, voice: 0.94 },
  // It knows exactly how it looks.
  ember: { manner: "fiery", whims: [["blaze", 4], ["rebirth", 1.5], ["preen", 2], ["ruffle", 1.5], ["stretch", 1], ["stroll", 1.5]], pokes: ["flare", "rebirth", "sulk"], glee: [["blaze", 1]], pace: 0.92, rest: 1.1, voice: 1.16 },
};

/* ------------------------------------------------------------------------------------ */
/* The way out                                                                          */
/* ------------------------------------------------------------------------------------ */

type Point = readonly [right: number, up: number, near: number];
/** How far off your eye is, and how high above the letter, in pixels. */
const EYE = 560;
const LEVEL = 130;
/** A tenth of a second or so ahead: how long it takes the bird to come round to where it's pointed. */
const AHEAD = 0.13;
/** How hard everything's pulled down, for a pigeon sixty pixels tall. */
const PULL = 1750;

/**
 * The flight away, as a real path through the room in front of the page. It gets up, sinks under the weight, and catches
 * it; swings out toward you; goes once round, the way a homing pigeon does to get its bearings; then it knows, and it's
 * off over the top of the window.
 *
 * It's one curve with no corners in its speed or its turning, so which way the bird faces, how far it banks and how the
 * letter hangs from it can all be read off the curve, and are never at odds with where it's going.
 */
export class Departure {
  /** How long it takes, in milliseconds. */
  readonly long: number;
  private readonly way: Point[];
  private readonly turned: number[] = [];

  /** `right` and `left` are how far it may go to either side, and `above` is how far it is to the top of the window. */
  constructor(right: number, left: number, readonly above: number, private readonly beat = 280) {
    const r = clamp(right / 190, 0.3, 1);
    const l = clamp(left / 190, 0.3, 1);
    const h = clamp((above - 96) / 215, 0.3, 1);
    const way: Point[] = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
      [-1, 20, 3],
      [-5, 27, 12],
      [2, 12, 34],
      [40 * r, 7, 70],
      [102 * r, 30 * h, 78],
      [146 * r, 86 * h, 22],
      [122 * r, 146 * h, -84],
      [30 * r, 184 * h, -168],
      [-82 * l, 200 * h, -168],
      [-140 * l, 202 * h, -78],
      [-104 * l, 202 * h, 26],
      [4, 212 * h, 84],
    ];
    // Then the rest of the way up, each stretch longer than the last. From low down on a tall page it takes a little longer.
    const from = way[way.length - 1];
    const small = 0.56;
    const to: Point = [(Math.min(right, 330) / small) * 0.92, LEVEL + (above + 84 - LEVEL) / small, EYE - EYE / small];
    const steps = 3 + Math.round(clamp((above - 300) / 300, 0, 2));
    for (let i = 1; i <= steps + 1; i++) {
      const k = (i / steps) ** 1.45;
      way.push([lerp(from[0], to[0], k), lerp(from[1], to[1], k ** 1.12), lerp(from[2], to[2], k)]);
    }
    this.way = way;
    this.long = (way.length - 3) * beat;
    // Which way it's facing, followed all the way along, so that once round is once round and not back to nothing.
    let was = RIGHT;
    for (let i = 0; i <= (way.length - 3) * 16; i++) {
      const s = i / 16;
      const [, v] = this.on(s);
      const fast = Math.hypot(v[0], v[2]);
      // Leaving, it shows you its side for as long as it can.
      const course = Math.atan2(v[2] * lerp(1, 0.45, smooth(seg(s, 11.5, 13.5))), v[0] + fast * 0.25 * smooth(seg(s, 11.5, 13.5)));
      const by = course - was - Math.round((course - was) / (Math.PI * 2)) * Math.PI * 2;
      // While it's barely moving, it faces the way it was. Going up more than along, it keeps an eye on you.
      was += by * smooth(seg(fast, 40, 150));
      this.turned.push(was);
    }
  }

  /** Where it is, how fast it's going and how that's changing, `s` stretches along. */
  private on(s: number) {
    const i = Math.min(Math.floor(clamp(s, 0, this.way.length - 3)), this.way.length - 4);
    const t = clamp(s, 0, this.way.length - 3) - i;
    const n = 1000 / this.beat;
    const weigh = (a: number, b: number, c: number, d: number, k: number) => [0, 1, 2].map((e) => (this.way[i][e] * a + this.way[i + 1][e] * b + this.way[i + 2][e] * c + this.way[i + 3][e] * d) * k);
    return [
      weigh((1 - t) ** 3, 3 * t ** 3 - 6 * t * t + 4, -3 * t ** 3 + 3 * t * t + 3 * t + 1, t ** 3, 1 / 6),
      weigh(-((1 - t) ** 2), 3 * t * t - 4 * t, -3 * t * t + 2 * t + 1, t * t, n / 2),
      weigh(1 - t, 3 * t - 2, 1 - 3 * t, t, n * n),
    ];
  }

  /** Everything about it at `ms`. */
  at(ms: number) {
    const s = ms / this.beat;
    const [p, v, a] = this.on(s);
    const scale = EYE / (EYE - p[2]);
    const at = clamp((s + (AHEAD * 1000) / this.beat) * 16, 0, this.turned.length - 1);
    const i = Math.min(Math.floor(at), this.turned.length - 2);
    const heading = lerp(this.turned[i], this.turned[i + 1], at - i);
    const along = Math.hypot(v[0], v[2]);
    return {
      /** Which stretch of it this is. */
      s,
      /** On the page, from where it started, and how much larger or smaller that makes it. */
      x: p[0] * scale,
      y: -(LEVEL + (p[1] - LEVEL) * scale),
      scale,
      heading,
      /** How steeply it's climbing, in radians, and how fast it's going in all. */
      climb: Math.atan2(v[1], along + 90),
      fast: Math.hypot(along, v[1]),
      /** It leans into a turn just as far as the turn asks. */
      bank: Math.atan2(-Math.sin(heading) * a[0] + Math.cos(heading) * a[2], PULL + a[1] * 0.5),
      /** And whatever's hanging from it is left behind, across the page and toward you, in radians. */
      hang: [-0.5 * Math.tanh(a[0] / PULL * 2 + v[0] * 0.00084), -0.5 * Math.tanh(a[2] / PULL * 2 + v[2] * 0.00084)] as const,
    };
  }
}

export class Pigeon {
  /** What it's aiming for. It's cleared every frame, and whatever's happening writes to it. */
  pose: Pose = { ...REST };
  /** What you see. */
  shown: Pose = { ...REST };
  /** Where the wings were a moment ago, for the blur. */
  blur: Pose[] = [];
  /** How sharply it moves, for now. Pecking is sharper than looking about. */
  brisk = 1;
  /** Shivers, too quick for a spring to follow. */
  quick = { heading: 0, nod: 0, tilt: 0, wag: 0 };
  /** Where its feet are. */
  body = { x: 0, y: 0, face: RIGHT, scale: 1, alpha: 1 };
  /** Where along the edge it's decided to stand. */
  post = 50;
  clock = 0;
  /** What it's up to, if it's up to anything. */
  act: { name: Act; t: number; long: number; from: number; to: number } | null = null;
  /** Things are still settling, so keep drawing. */
  stirring = true;
  /** You've got hold of it. */
  held: { x: number; y: number } | null = null;
  /** Down it's lost, still on the air. */
  fluff: Fluff[] = [];
  /** Frames are slow, so it does without the blur. */
  slow = false;
  /** What sort of bird it is. */
  temper: Temper = {};

  private part = Object.fromEntries(PARTS.map((k) => [k, new Spring(REST[k])])) as Record<Part, Spring>;
  private facing = new Spring(RIGHT);
  private look = { turn: 0.5, nod: 0, tilt: 0, gx: 0, gy: 0 };
  private eye = { x: 0, y: 0 };
  private face = { lid: REST.lid, slant: 0, smile: 0, wink: 0, cock: 0, wet: 0, iris: 1, swell: 0 };
  private want = { lid: 0.18, slant: 0, smile: 0, wink: 0, cock: 0, wet: 0, iris: 1 };
  /** Eyes are never quite still. They hop about, a very little, even when it's staring. */
  private hop = { x: 0, y: 0, toX: 0, toY: 0, next: 0 };
  /** How giddy it is, 0 to 1, from being swung about. */
  private giddy = 0;
  private swung = 0;
  private reeling = false;
  /** Milliseconds until it looks at something else, and until it thinks of something to do. */
  nextLook = 700;
  private nextBlink = 1700;
  private blinkAt = -1e9;
  nextWhim = rand(2200, 4200);
  private lastWhim: Act | null = null;
  private alone = 0;
  /** How long it can be left before it's bored. They're not all the same. */
  private patience = rand(11000, 24000);
  private ducked = -1e9;
  private keen = 0;
  private keenFor = 0;
  private stroke = 0;
  private stroked = 0;
  private loaf = 0;
  private murmured = -1e9;
  private pokes = 0;
  private pokedAt = -1e9;
  private done = new Set<string>();
  private foot = 0;
  /** How long ago it fell over. */
  private tripped = 1e9;
  /** How long ago it started working out how far off you are. Owls do it by moving their heads, since their eyes won't. */
  private gauging = 1e9;
  /** You've been making a fuss of it, and it'll need to put itself straight. */
  private mussed = false;
  private flaked = 0;
  /** Its wings: how far round the beat they are, how much they're beating, and what's being asked of them. */
  private wing = 0;
  private stroke_ = 0;
  private wasOpen = 0;
  private gust = 0;
  private aloft = 0;
  private beating = { hz: 4, amp: 0, raise: 0.4, loud: 0 };
  private drive: { hz: number; amp: number; raise: number; loud: number } | null = null;
  private limb = { arm: 0, hand: 0, flex: 1, sweep: 0 };
  /** It's been flying, and will want to settle its wings: ready to, or how long it's been at it. */
  private settling = { due: false, t: 1e9 };
  private was = { x: 0, y: 0 };
  private hand = { x: new Spring(), y: new Spring(), for: 0 };
  private fall: { x: number; y: number; vx: number; vy: number; to: number; t: number; long: number } | null = null;
  /** Which way it's been going, 1 for right, while it's off its feet. */
  private bound = 1;
  /** It's on something narrow enough to hold on to, like a wire. */
  clings = false;

  constructor(
    readonly tall: number,
    private say: (cue: Cue, much?: number) => void = () => {},
  ) {}

  /* ---- each frame: begin, then whatever's happening, then end ---- */

  begin(dt: number) {
    this.clock += dt;
    Object.assign(this.pose, REST, { heading: 0, near: [0, 0, 0, 0], far: [0, 0, 0, 0], gripFar: -1 });
    Object.assign(this.quick, { heading: 0, nod: 0, tilt: 0, wag: 0 });
    this.body.scale = 1;
    this.body.alpha = 1;
    this.blur = [];
    this.brisk = 1;
    this.drive = null;
    this.feel(0.18, 0, 0);
  }

  /**
   * How it feels: the upper lid, its slant (above zero is sorry, below is stern), and a smile. The pupils follow from those,
   * unless it's told otherwise: wide for what it likes, small for what it doesn't, and pinpricks for a fright.
   * `cock` raises one lid and lowers the other. `wet` is how near it is to tears.
   */
  feel(lid: number, slant: number, smile: number, wink = 0, { iris = -1, cock = 0, wet = 0 } = {}) {
    const fright = clamp((0.05 - lid) * 10) * (1 - clamp(smile * 4));
    if (iris < 0) iris = 1 + 0.3 * clamp(smile) + 0.14 * clamp(slant) - 0.2 * clamp(-slant) - 0.45 * fright;
    Object.assign(this.want, { lid, slant, smile, wink, cock, wet, iris });
  }
  /** Where it's looking: the head, turned toward you, nodded down, cocked over; then the eyes, across and down. */
  gaze(turn: number, nod: number, tilt = 0, gx = 0, gy = 0) {
    // Something new to look at, and it blinks on the way there.
    if (Math.abs(turn - this.look.turn) > 0.75 && this.clock - this.blinkAt > 700 && this.want.lid > 0) this.blinkAt = this.clock + 20;
    Object.assign(this.look, { turn, nod, tilt, gx, gy });
  }
  /** Knocks it down onto its knees: a landing, or a fright. The springs do the rest. */
  jolt(hard = 1) {
    this.part.stretch.v -= 1.5 * hard;
    this.part.up.v -= 0.75 * hard;
    this.part.nod.v += 1.9 * hard;
    this.part.fan.v += 3 * hard;
    this.part.drop.v += 1.5 * hard;
    this.part.puff.v += 2.6 * hard;
    this.part.slip.v -= 6 * hard;
    this.part.sway.v += 7 * hard;
  }
  /** Down safely. Or, for some of them, down. */
  land(hard = 0.8) {
    this.jolt(hard);
    if (!this.temper.clumsy) return;
    this.tripped = 0;
    this.shed(5, 1.2);
  }
  /** Loses a little down. `hard` is how suddenly. */
  shed(n: number, hard = 1) {
    const { tall, body } = this;
    if (this.temper.manner === "fiery") {
      // Sparks go up. They're in no hurry to come down.
      for (let i = 0; i < n * 2 && this.fluff.length < 34; i++) {
        const go = rand(0.02, 0.1) * hard * (tall / 60);
        const way = rand(-2.7, -0.45);
        this.fluff.push({ x: body.x + rand(-0.3, 0.24) * tall, y: body.y - rand(0.2, 0.85) * tall, vx: Math.cos(way) * go, vy: Math.sin(way) * go, size: rand(0.018, 0.045) * tall, a: rand(0, 6), spin: rand(-0.006, 0.006), sway: rand(0, 6), t: -i * 28, long: rand(700, 1700), hot: rand(0.7, 1.1) });
      }
      return;
    }
    if (this.fluff.length > 9) return;
    for (let i = 0; i < n; i++) {
      const way = i % 2 ? rand(-0.75, -0.2) : rand(-2.95, -2.3);
      const go = rand(0.09, 0.2) * hard * (tall / 60);
      this.fluff.push({ x: body.x + (i % 2 ? rand(0.12, 0.24) : rand(-0.36, -0.2)) * tall, y: body.y - rand(0.35, 0.6) * tall, vx: Math.cos(way) * go, vy: Math.sin(way) * go, size: rand(0.05, 0.085) * tall, a: rand(0, 6), spin: rand(-0.004, 0.004), sway: rand(0, 6), t: 0, long: rand(1500, 2600) });
    }
  }
  /** Forgets what it was doing. The body carries on from where it is. */
  attend() {
    this.act = null;
    this.fall = null;
    this.held = null;
    this.alone = this.stroke = this.loaf = 0;
    this.nextWhim = rand(2600, 5200);
  }

  end(dt: number, sharp = 1) {
    const { pose, shown, part, body, look, want, face, clock } = this;
    // The loose parts feel it move: the tail's left behind, and swings through when it stops.
    const s = Math.max(dt, 1) / 1000;
    const vx = clamp((body.x - this.was.x) / s, -900, 900) / this.tall;
    const vy = clamp((body.y - this.was.y) / s, -900, 900) / this.tall;
    this.was.x = body.x;
    this.was.y = body.y;
    pose.drop += clamp(-vy * 0.045, -0.3, 0.35);
    pose.headUp += clamp(vy * 0.006, -0.04, 0.05);
    if (pose.gripFar < 0) pose.gripFar = pose.grip;
    pose.turn += look.turn;
    pose.nod += look.nod;
    pose.tilt += look.tilt;
    if (this.tripped < 1000) {
      // Its feet stopped. The rest of it hadn't been told. Bill down, tail up, wings anywhere, and then it's as if nothing happened.
      const k = hold(this.tripped, 0, 150, 430, 860);
      pose.pitch -= 1.05 * k;
      pose.nod += 0.3 * k;
      pose.turn *= 1 - k;
      pose.up -= 0.035 * k;
      pose.fan += k;
      pose.drop -= 0.6 * k;
      pose.puff += k;
      pose.open = Math.max(pose.open, 0.5 * k);
      pose.flex = lerp(pose.flex, 0.5, k);
      pose.arm = lerp(pose.arm, 0.35, k);
      pose.hand = lerp(pose.hand, -0.2, k);
      if (k > 0.3) this.feel(1, 0.3, 0);
      this.tripped += dt;
    }

    // Loose ends hang back from wherever it's going, and fly up when it drops.
    const ahead = vx * Math.cos(this.facing.x);
    pose.sway += clamp(vy * 0.07 - ahead * 0.05 - part.turn.v * 0.02 + part.pitch.v * -0.04, -0.6, 0.75) + Math.sin(clock / 62) * 0.16 * this.gust;
    pose.slip += clamp(-vy * 0.012, -0.06, 0.05);
    // Ears say what the lids say, only sooner. Flat back for cross, up for a fright.
    pose.prick += 0.95 * clamp((0.06 - want.lid) * 9) - 0.85 * clamp(-want.slant) - 0.3 * clamp(want.slant) - 0.3 * clamp((want.lid - 0.45) * 2);
    if (this.temper.manner === "fiery") {
      pose.glow += 0.16 + 0.06 * Math.sin(clock / 800) + this.aloft * 0.5 - want.wet * 1.05;
      if (this.aloft > 0.5 && Math.random() < dt / 120) this.shed(1, 0.6);
    }

    let stir = Math.abs(vx) + Math.abs(vy);
    for (const k of PARTS) {
      const [hz, damp] = GIVE[k];
      shown[k] = part[k].step(pose[k], hz * sharp * this.brisk, damp, dt);
      stir += Math.abs(part[k].v);
    }
    shown.open = clamp(shown.open);
    shown.lop = clamp(shown.lop, -1, 1);
    // Wings never go back quite right the first time. Down on its feet, it lifts one and tucks it in, and then the other.
    const { settling } = this;
    if (shown.open > 0.6) settling.due = true;
    if (settling.due && shown.open < 0.05 && pose.open < 0.05 && !this.drive) {
      settling.due = false;
      settling.t = 0;
    }
    if (pose.open > 0.05) settling.t = 1e9;
    if (settling.t < 1100) {
      const a = bump(seg(settling.t, 60, 520));
      const b = bump(seg(settling.t, 400, 860));
      if (settling.t < 140 && settling.t + dt >= 140) this.say("ruffle", 0.35);
      settling.t += dt;
      shown.lop = a > b ? 1 : -1;
      shown.open = Math.max(shown.open, Math.max(a, b) * 0.46);
      this.quick.tilt += (a - b) * 0.05;
      shown.wag += (b - a) * 0.1;
      shown.stretch -= (a + b) * 0.012;
      stir += 1;
    }
    shown.grip = clamp(shown.grip);
    shown.gripFar = clamp(shown.gripFar);
    shown.beak = Math.max(0, shown.beak);
    shown.fan = clamp(shown.fan, 0, 1.25);
    shown.slip = clamp(shown.slip, -0.8, 1.12);
    shown.prick = clamp(shown.prick, -1.15, 1.25);
    shown.sway = clamp(shown.sway, -1, 1);
    shown.glow = Math.max(-1, shown.glow);
    shown.size = clamp(shown.size, 0.3, 1.12);
    shown.up = Math.max(shown.up, -0.125);

    // Turning round, it has to move its feet.
    const swing = body.face - this.facing.x;
    this.facing.step(body.face, 2.1 * sharp * Math.min(1.4, this.brisk), 0.86, dt);
    if (Math.abs(swing) > 0.3 && body.y > -1 && this.aloft < 0.2) {
      const k = clamp(Math.abs(swing));
      const up = Math.sin(clock / 48);
      pose.near = lifted(Math.max(0, up) * k, pose.near[0]);
      pose.far = lifted(Math.max(0, -up) * k, pose.far[0]);
    }
    shown.heading = this.facing.x + pose.heading + this.quick.heading;
    shown.edge = pose.edge;
    stir += Math.abs(this.facing.v);

    // The wings. They come up to speed and die away, so a beat never starts or stops in the middle.
    const { beating, drive, limb } = this;
    this.aloft = ease(this.aloft, drive ? 1 : 0, drive ? 70 : 150, dt);
    if (drive) for (const k of ["hz", "amp", "raise", "loud"] as const) beating[k] = ease(beating[k], drive[k], 95, dt);
    else beating.amp = ease(beating.amp, 0, 120, dt);
    this.wing += (dt / 1000) * beating.hz * Math.PI * 2 * (drive ? 1 : this.aloft);
    for (const k of ["arm", "hand", "flex", "sweep"] as const) limb[k] = ease(limb[k], pose[k], 70, dt);
    const beat = this.beat();
    const before = { arm: shown.arm, hand: shown.hand, flex: shown.flex, sweep: shown.sweep, open: this.wasOpen };
    this.wasOpen = shown.open;
    const fly = smooth(clamp(this.aloft));
    for (const k of ["arm", "hand", "flex", "sweep"] as const) shown[k] = lerp(limb[k], beat[k], fly);
    // Air through the feathers: as much as the wings are moving, or as it is.
    const quick_ = ((Math.abs(shown.arm - before.arm) + Math.abs(shown.hand - before.hand)) * shown.open) / s;
    this.gust = ease(this.gust, clamp(quick_ / 26 + (Math.abs(vx) + Math.abs(vy)) / 16) * shown.open, quick_ > 8 ? 60 : 220, dt);
    shown.gust = this.gust;
    shown.air = (clock / 26) % 1e4;
    // The blur is the way they've really come, for as long as a shutter's open. That's the same time on a fast screen as a
    // slow one, and only as many moments of it as they moved through.
    const shutter = Math.min(1, 15 / Math.max(dt, 1));
    const swept = (Math.abs(shown.arm - before.arm) + Math.abs(shown.hand - before.hand) + Math.abs(shown.open - before.open) * 2) * shown.open * shutter;
    const n = this.slow || dt === 0 ? 0 : Math.min(SHOTS - 1, Math.floor(swept / 0.055));
    for (let i = 1; i <= n; i++) {
      const back = (i / n) * shutter;
      const w = { ...shown };
      for (const k of ["arm", "hand", "flex", "sweep", "open"] as const) w[k] = lerp(shown[k], before[k], back);
      w.open = clamp(w.open);
      this.blur.push(w);
    }
    const stroke = Math.floor((this.wing - 0.4) / (Math.PI * 2));
    if (stroke !== this.stroke_) {
      this.stroke_ = stroke;
      if (drive && beating.loud * beating.amp > 0.12) this.say("flap", beating.loud * beating.amp);
    }
    for (const k of ["near", "far"] as const) shown[k] = shown[k].map((v, n) => ease(v, pose[k][n], [34, 30, 46, 54][n], dt)) as Foot;

    // The eyes get there first.
    this.eye.x = ease(this.eye.x, look.gx, 34, dt);
    this.eye.y = ease(this.eye.y, look.gy, 34, dt);
    const { hop } = this;
    hop.next -= dt;
    if (hop.next <= 0) {
      const far = Math.random() < 0.25 ? 0.13 : 0.05;
      hop.toX = rand(-far, far);
      hop.toY = rand(-far, far) * 0.7;
      hop.next = rand(260, 1100);
    }
    hop.x = ease(hop.x, hop.toX, 14, dt);
    hop.y = ease(hop.y, hop.toY, 14, dt);
    shown.gazeX = this.eye.x + hop.x;
    shown.gazeY = this.eye.y + hop.y;
    // Giddy, they roll, and not together.
    this.giddy = Math.max(0, this.giddy - dt / 2600);
    const reel = smooth(clamp(this.giddy * 1.6));
    shown.lollX = Math.cos(clock / 118) * 0.62 * reel;
    shown.lollY = Math.sin(clock / 118) * 0.62 * reel;
    shown.gazeX *= 1 - reel * 0.8;
    shown.gazeY *= 1 - reel * 0.8;
    this.nextBlink -= dt;
    // Nobody blinks in the middle of a fright.
    if (face.swell > 0.6 && face.iris < 0.8) this.nextBlink = Math.max(this.nextBlink, 260);
    if (this.nextBlink <= 0) {
      this.blinkAt = clock;
      this.nextBlink = Math.random() < 0.2 ? 250 : rand(1900, 4800);
    }
    for (const k of ["lid", "slant", "smile", "wink", "cock", "wet"] as const) face[k] = ease(face[k], want[k], k === "wink" ? 60 : k === "wet" ? 420 : 95, dt);
    // Pupils pinch in an instant and take their time to open again. The eye itself starts a little at a fright, or a treat.
    face.iris = ease(face.iris, want.iris, want.iris < face.iris ? 50 : 300, dt);
    const start = clamp((0.09 - want.lid) * 7);
    face.swell = ease(face.swell, start, start > face.swell ? 45 : 200, dt);
    // A blink shuts faster than it opens, and the slower it's feeling, the slower the blink. The lower lid comes up to meet it.
    const nod_ = (clock - this.blinkAt) / (150 + 190 * clamp(face.lid * 1.4));
    const blink = nod_ < 0.36 ? smooth(clamp(nod_ / 0.36)) : 1 - smooth(clamp((nod_ - 0.36) / 0.64));
    // The lid rides on the eye: looking down brings it down, looking up takes it up.
    const ride = clamp(shown.gazeY, -0.8, 0.8) * 0.11 * (1 - clamp(face.lid));
    shown.lid = lerp(face.lid + ride, 1, blink);
    shown.slant = face.slant * (1 - blink * 0.6);
    shown.smile = Math.max(face.smile, blink * 0.34);
    shown.wink = face.wink;
    shown.cock = (face.cock + Math.sin(clock / 260) * 0.2 * reel) * (1 - blink);
    shown.iris = face.iris * (1 + 0.012 * Math.sin(clock / 610) + 0.008 * Math.sin(clock / 233)) + 0.12 * reel;
    shown.swell = face.swell * (1 - blink);
    shown.wet = face.wet * (1 + 0.12 * Math.sin(clock / 95) + 0.08 * Math.sin(clock / 57));

    shown.nod += this.quick.nod;
    shown.tilt += this.quick.tilt;
    shown.wag += this.quick.wag;
    for (const k in this.quick) stir += Math.abs(this.quick[k as "nod"]) * 20;
    // Down hangs, sways, and comes down when it feels like it.
    this.fluff = this.fluff.filter((f) => (f.t += dt) < f.long);
    for (const f of this.fluff) {
      if (f.hot !== undefined) {
        // Up on its own heat, wandering, until there isn't any. Then it's ash, and comes down like ash.
        const warm = clamp(f.hot * (1 - (f.t / f.long) * 1.5));
        f.vx = ease(f.vx, Math.sin(f.sway) * 0.012, 260, dt);
        f.vy = ease(f.vy, lerp(0.02, -0.05, warm), 240, dt);
        f.sway += dt / 150;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        f.a += f.spin * dt;
        continue;
      }
      f.vx *= Math.exp(-dt / 210);
      f.vy = ease(f.vy, 0.017, 230, dt);
      f.sway += dt / 330;
      f.x += (f.vx + Math.sin(f.sway) * 0.016) * dt;
      f.y += (f.vy + Math.cos(f.sway * 2) * 0.004) * dt;
      f.a += f.spin * dt * Math.exp(-f.t / 700);
    }
    this.stirring = this.fluff.length > 0 || stir > 0.05 || this.aloft > 0.02 || clock - this.blinkAt < 340 || this.giddy > 0 || Math.abs(this.eye.x - look.gx) > 0.04 || Math.abs(this.face.iris - want.iris) > 0.03;
  }

  /** Straight to where it's going: for the first frame, and for when nothing should move. */
  still() {
    const { pose, look } = this;
    for (const k of PARTS) this.part[k].set(pose[k]);
    this.part.turn.set(pose.turn + look.turn);
    this.part.nod.set(pose.nod + look.nod);
    this.part.tilt.set(pose.tilt + look.tilt);
    this.facing.set(this.body.face);
    Object.assign(this.face, this.want, { swell: 0 });
    this.was.x = this.body.x;
    this.was.y = this.body.y;
  }

  /* ---- ways of moving ---- */

  /** Where the wings are in the beat. Down slowly, stretched, reaching forward; up quicker with the wrist folded; the hand trailing the arm all the way. */
  private beat() {
    const { amp, raise } = this.beating;
    const q = this.wing + 0.2 * Math.cos(this.wing);
    return {
      arm: raise + Math.cos(q) * 0.94 * amp,
      hand: raise + 0.06 + Math.cos(q - 0.78) * 1.2 * amp,
      flex: ((1 - Math.sin(q - 0.2)) / 2) ** 2.2 * 0.8 * Math.min(1, amp * 1.3),
      sweep: -Math.sin(q) * 0.24 * amp,
    };
  }
  /** Asks for wingbeats: how many a second, how big, and round what height. No size at all is a glide. Returns how hard they're pushing, 1 at the middle of the downstroke, below 0 on the way up. */
  flap(hz: number, amp: number, raise = 0.2, loud = 1) {
    this.drive = { hz, amp, raise, loud };
    this.pose.open = 1;
    return Math.sin(this.wing + 0.2 * Math.cos(this.wing) - 0.25) * this.beating.amp * smooth(clamp(this.aloft));
  }
  /** Starts the next beat on the way up, unless its wings are already going. */
  raise() {
    if (this.aloft > 0.15) return;
    this.wing = -1.5;
    this.stroke_ = -1;
  }

  /** Gathers itself: down on its legs, tail up, weight forward. */
  crouch(k: number) {
    const { pose } = this;
    pose.up -= 0.055 * k;
    pose.stretch -= 0.13 * k;
    pose.pitch -= 0.16 * k;
    pose.headFwd -= 0.012 * k;
    pose.fan += 0.35 * k;
    pose.drop -= 0.12 * k;
  }

  /**
   * Through the air, from one place to another. `u` runs from the push to the landing. It rises, hangs there,
   * and is let down on its wings, so it's hardly moving when its feet touch. `drop` lets go of it at the top instead.
   */
  leap(u: number, from: readonly [number, number], to: readonly [number, number], high: number, drop = false) {
    const { pose, body } = this;
    const a = clamp(u);
    const top = drop ? 0.56 : 0.46;
    const rise = smooth(seg(a, 0, top) ** 0.86);
    const fall = drop ? seg(a, top, 1) ** 2 : smooth(seg(a, top - 0.04, 1));
    const along = smooth(seg(a, 0, drop ? 0.8 : 1));
    // Up from where it was, over the top, and down to where it's going.
    const peak = Math.min(from[1], to[1]) - high;
    body.x = lerp(from[0], to[0], along);
    body.y = lerp(lerp(from[1], peak, rise), to[1], fall);
    const push = this.flap(4.3, lerp(1, drop ? 0.16 : 0.62, smooth(seg(a, 0.35, 0.8))), lerp(0.26, drop ? 1.05 : 0.5, smooth(a)), 0.8);
    if (a > 0.93 && !drop) this.pose.open = 0.5;
    // Long as it leaves, legs trailing; then it leans back, spreads its tail, and reaches for the ground.
    pose.stretch += 0.08 * bump(seg(a, 0, 0.45)) + (drop ? 0.05 * bump(seg(a, 0.45, 1)) : 0);
    pose.pitch = lerp(-0.2, 0.24, smooth(a));
    pose.up += 0.04 * bump(a) + push * 0.022;
    pose.fan = lerp(0.3, 1, smooth(a));
    pose.drop += 0.4 * smooth(a);
    this.legs(seg(a, 0, 0.3), seg(a, 0.5, 0.86), 1 - seg(a, 0.93, 1));
    pose.grip = 0;
    // It goes the way it's facing. For a small shuffle it needn't bother.
    const along_ = to[0] - from[0];
    if (Math.abs(along_) > 24) body.face = along_ > 0 ? RIGHT : LEFT;
  }

  /** Its legs in the air: pushed out behind it, drawn up with the toes closed, then swung forward and spread for the landing. Each part runs 0 to 1. */
  private legs(tuck: number, reach: number, air = 1) {
    const t = smooth(tuck) * (1 - smooth(reach)) * air;
    const r = smooth(reach) * air;
    const push = bump(tuck) * air;
    const foot = (late: number): Foot => [
      -0.06 * push - 0.035 * t + (0.055 - late * 0.018) * r,
      0.052 * t + 0.004 * r + late * 0.008 * t,
      -0.75 * push - 0.5 * t + 0.5 * r,
      0.95 * t - 1 * r,
    ];
    this.pose.near = foot(0);
    this.pose.far = foot(1);
  }

  /** A strut along the edge. Each foot stays where it's put while the body passes over it, and the head holds still, then catches up: how a pigeon walks. */
  strut(u: number, from: number, to: number) {
    const { pose, body } = this;
    const strides = Math.max(1, Math.round(Math.abs(to - from) / (this.tall * 0.4)));
    const e = u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;
    body.x = lerp(from, to, e);
    const a = Math.abs(to - from) / this.tall / strides / 4;
    const foot = (c: number): Foot => {
      const f = c - Math.floor(c);
      if (f < 0.5) return [a * (1 - 4 * f), 0, 0, 0];
      // It peels off from the heel, closes as it comes through, and opens again to be put down.
      const s = (f - 0.5) * 2;
      return [a * (4 * f - 3), hump(s) * 0.062, lerp(-0.95, 0.5, s) * hump(s), lerp(1.3, -0.9, s) * hump(s)];
    };
    const c = e * strides + 0.25;
    const live = hump(clamp(Math.min(u, 1 - u) * 5) / 2);
    pose.near = foot(c).map((v) => v * live) as Foot;
    pose.far = foot(c + 0.5).map((v) => v * live) as Foot;
    const h = c * 2 - Math.floor(c * 2);
    pose.headFwd += (h < 0.6 ? lerp(0.075, -0.07, h / 0.6) : lerp(-0.07, 0.075, inOut((h - 0.6) / 0.4))) * live;
    pose.up += Math.abs(Math.sin(c * Math.PI * 2)) * 0.018 * live;
    pose.pitch -= 0.1 * live;
    pose.wag += Math.sin(c * Math.PI * 2) * 0.12 * live;
    this.quick.tilt += Math.sin(c * Math.PI * 2) * 0.04 * live;
    const n = Math.floor(c * 2);
    if (n !== this.foot) {
      this.foot = n;
      if (live > 0.3) this.say("step");
    }
  }

  /** The bill, straight down and back up. `u` is one peck. Hits at about a third of the way. */
  peck(u: number, deep = 1) {
    if (u <= 0 || u >= 1) return;
    const { pose } = this;
    const k = (u < 0.34 ? (u / 0.34) ** 2 : 1 - smooth((u - 0.34) / 0.66)) * deep;
    pose.pitch -= 0.72 * k;
    pose.nod += 0.62 * k;
    pose.up -= 0.02 * k;
    pose.fan += 0.3 * k;
    pose.beak += u < 0.3 ? 0.35 : 0;
  }

  /* ---- you ---- */

  /** Prodded. It puts up with this less and less. */
  poke() {
    if (this.held || this.fall) return;
    this.pokes = this.clock - this.pokedAt < 5200 ? this.pokes + 1 : 1;
    this.pokedAt = this.clock;
    const next: Act = (this.temper.pokes ?? (["startle", "retort", "sulk"] as const))[Math.min(this.pokes, 3) - 1];
    if (this.act?.name === "sulk" && this.act.t < 3300) {
      // Not turning round. It ruffles, and that's all you're getting.
      this.part.puff.v += 9;
      this.part.wag.v += 7;
      this.act.t = Math.min(this.act.t, 700);
      return;
    }
    this.start(next);
  }
  /** Picked up, moved about, and let go of. */
  grab(at: { x: number; y: number }) {
    if (!this.held) {
      this.act = this.fall = null;
      this.hand.x.set(this.body.x);
      this.hand.y.set(this.body.y);
      this.hand.for = 0;
      this.swung = 0;
      this.raise();
      this.say("squawk");
      this.shed(4);
    }
    this.held = at;
  }
  letGo(room: readonly [number, number]) {
    if (!this.held) return;
    this.held = null;
    const { x, y } = this.body;
    const to = clamp(x, ...room);
    // It leaves your hand at whatever speed your hand was going.
    const vx = clamp(this.hand.x.v, -520, 520);
    const vy = clamp(this.hand.y.v, -420, 420);
    this.fall = { x, y, vx, vy, to, t: 0, long: clamp(720 + Math.hypot(to - x, y) * 4 + Math.hypot(vx, vy) * 0.5, 860, 2400) };
  }
  /** Comes down from somewhere else to the edge. */
  flyIn(x: number, y: number, to: number) {
    Object.assign(this.body, { x, y });
    this.raise();
    this.bound = to >= x ? 1 : -1;
    this.facing.set(this.bound > 0 ? RIGHT : LEFT);
    this.fall = { x, y, vx: 0, vy: 0, to, t: 0, long: 1250 };
  }
  /** Anywhere but standing where it should be. */
  get loose() {
    return !!(this.held || this.fall);
  }

  start(name: Act, to = this.body.x) {
    this.act = { name, t: 0, long: LONG[name], from: this.body.x, to };
    this.done.clear();
    if (name === "stroll") this.act.long = Math.max(700, Math.abs(to - this.body.x) * 14) + 240;
  }
  private once(key: string, ms: number, cue: Cue, much = 1) {
    if (this.act && this.act.t >= ms && !this.done.has(key)) {
      this.done.add(key);
      this.say(cue, much);
    }
  }

  /** Standing about, with a mind of its own. */
  idle(dt: number, you: Senses) {
    const { pose, body, clock } = this;
    if (this.held) return this.dangle(dt);
    if (this.fall) return this.home(dt);

    const near = Math.hypot(you.px, you.py);
    const asleep = this.act?.name === "nap" && this.act.t > 2600;
    this.alone = near < 330 || you.keen || you.pressed > 0.1 ? 0 : this.alone + dt;
    body.x = this.post;
    body.y = 0;
    body.face = RIGHT;
    if (this.clings) pose.grip = 1;

    // Breathing. Slow and deep when it's asleep.
    const breath = Math.sin(clock / (asleep ? 980 : 600));
    pose.puff += 0.12 + breath * (asleep ? 0.3 : 0.12);
    pose.stretch += breath * (asleep ? 0.012 : 0.006);

    // Your hand on its head. It leans into it, shuts its eyes, and after a while it sits right down.
    const liked = you.on && (!this.act || this.act.name === "nap" || this.act.name === "startle");
    this.stroke = ease(this.stroke, liked && clock - this.pokedAt > (this.pokes > 1 ? 3400 : 1300) ? 1 : 0, 240, dt);
    this.stroked = this.stroke > 0.5 ? this.stroked + dt : 0;
    this.loaf = ease(this.loaf, this.stroked > 2300 ? 1 : 0, this.stroked > 0 ? 260 : 620, dt);
    if (this.stroke > 0.6 && clock - this.murmured > 2500) {
      this.murmured = clock;
      this.say("murmur");
    }

    const busy = this.stroke > 0.3 || you.keen || you.pressed > 0.1;
    this.keen = ease(this.keen, you.keen && you.mood === "about" ? 1 : 0, 170, dt);
    this.keenFor = you.keen ? this.keenFor + dt : 0;

    // Something came at it.
    if (you.fast > 2 && near < 120 && !busy && clock - this.ducked > 2400 && you.mood !== "sorry" && (!this.act || this.act.name !== "sulk")) {
      this.ducked = clock;
      this.start(asleep ? "startle" : "duck");
    }
    if (this.act?.name === "nap" && (near < 110 || busy)) {
      if (asleep && this.stroke < 0.2) this.start("startle");
      else if (!asleep) this.act = null;
    }
    // It drops what it was doing for you, unless it's cross with you.
    if (busy && this.act && !BENT.has(this.act.name)) this.act = null;

    if (!this.act && !busy) {
      this.nextWhim -= dt;
      if (you.mood === "about" && this.alone > this.patience + 15000) this.start("nap");
      else if (this.nextWhim <= 0) this.whim(you);
    }

    this.glance(dt, you, near);

    // What it makes of you. It's interested when you come close, and wide awake to it. If you've been prodding, it isn't:
    // it keeps its head where it is and watches you out of the corner of its eye. And nobody at all is a bore.
    const { manner } = this.temper;
    const game = manner === "giddy" || manner === "dozy"; // it doesn't hold it against you
    const wary = !game && clock - this.pokedAt < 6500 ? 1 - smooth(seg(clock - this.pokedAt, 5000, 6500)) : 0;
    const close = 1 - smooth(seg(near, 70, 260));
    if (you.mood === "about") {
      if (wary > 0 && near < 300) this.feel(lerp(0.18, 0.46, wary), -0.42 * wary, 0, 0, { iris: lerp(1, 0.76, wary), cock: 0.07 * wary });
      else if (close > 0.02) this.feel(lerp(0.18, 0.1, close), 0, 0, 0, { iris: 1 + 0.17 * close, cock: clamp(this.look.tilt * 0.75, -0.12, 0.15) * close });
      else if (this.alone > this.patience) this.feel(lerp(0.18, 0.34, smooth(seg(this.alone, this.patience, this.patience + 6000))), 0.06, 0);
      else this.feel(0.18, 0, 0, 0, { cock: clamp((this.look.tilt - 0.12) * 0.5, 0, 0.1) });
    }

    if (you.mood === "sorry") {
      this.feel(0.27, 1, 0, 0, { iris: 1.24, wet: 1 });
      // A long breath in, and the shoulders come down.
      const sigh = hold(clock % 4300, 0, 700, 800, 1500);
      pose.pitch -= 0.1;
      pose.stretch += sigh * 0.045 - 0.055;
      pose.headUp -= 0.02;
      pose.puff += sigh * 0.4;
      pose.drop += 0.16;
    } else if (you.mood === "proud") {
      // Every so often, a wink.
      const wink = hold(clock % 5200, 2600, 2680, 2860, 3000);
      this.feel(0.22, 0.1, 0.56, wink);
      pose.puff += 0.4;
      pose.stretch += 0.02;
      pose.pitch += 0.05;
    }

    if (manner && you.mood !== "about") this.hear(dt, you.mood === "proud");

    // You're over the letter. It stands up, looks at the letter, looks at you, and can't keep its feet still.
    if (this.keen > 0.01) {
      const k = this.keen;
      const beatOf = this.keenFor % 1700;
      const patter = hold(beatOf, 950, 1010, 1420, 1520) * (this.keenFor > 900 ? 1 : 0) * (1 - you.pressed) * (manner && manner !== "giddy" ? 0 : 1);
      const p = clock / 58;
      this.feel(0.05, 0, 0.26 * k, 0, { iris: 1 + 0.28 * k, cock: clamp(this.look.tilt * 0.4, 0, 0.1) * k });
      pose.stretch += 0.03 * k;
      pose.headUp += 0.015 * k;
      pose.near = lifted(Math.max(0, Math.sin(p)) * patter);
      pose.far = lifted(Math.max(0, -Math.sin(p)) * patter);
      pose.up += Math.abs(Math.sin(p)) * 0.014 * patter;
      this.quick.wag += Math.sin(p * 0.9) * 0.2 * patter;
      pose.fan += patter * 0.4;
      pose.open = Math.max(pose.open, patter * 0.16);
      pose.flex = 1;
      if (manner) this.await_(k * (1 - you.pressed), clock);
    }
    // You're pressing. It's ready to go, and trembling with it.
    if (you.pressed > 0.01) {
      this.crouch(you.pressed * 0.95);
      pose.open = Math.max(pose.open, 0.24 * you.pressed);
      pose.arm = -0.3;
      pose.hand = -0.3;
      pose.flex = 1;
      this.quick.heading += Math.sin(clock / 13) * 0.014 * you.pressed;
      this.gaze(0.34, 0.34, 0, 0.3, 0.6);
      // All business.
      const p = you.pressed;
      this.feel(lerp(0.05, 0.34, p), -0.62 * p, 0, 0, { iris: lerp(1.28, 0.84, p) });
    }

    if (this.stroke > 0.02 || this.loaf > 0.02) {
      const k = this.stroke;
      const { want } = this;
      // First it's surprised at how nice that is. Then the lids go, from the bottom as much as the top. Later on it opens
      // one eye a crack, to see that you're still there.
      const melt = smooth(seg(this.stroked, 350, 1500));
      const peep = hold(this.stroked % 5600, 3600, 3760, 4500, 4760);
      this.feel(lerp(want.lid, lerp(0.22, lerp(0.95, 0.72, peep), melt), k), lerp(want.slant, 0.2, k), lerp(want.smile, lerp(0.34, lerp(0.78, 0.5, peep), melt), k), 0, { iris: lerp(1, 1.3, k), cock: 0.26 * peep * k });
      pose.puff += k * 0.75 + this.loaf * 0.7;
      // It pushes up into your hand, to whichever side it's on.
      pose.tilt += clamp(you.px / 26, -1, 1) * -0.3 * k;
      pose.headUp += 0.026 * k;
      pose.turn += clamp(-you.px / 40, -0.4, 0.4) * k;
      pose.up -= this.loaf * 0.115;
      pose.stretch -= this.loaf * 0.05;
      this.quick.nod += Math.sin(clock / 58) * 0.02 * k * clamp(you.fast * 6);
      if (manner) this.fondled(k, you);
    }
    if (this.mussed && this.stroke < 0.1 && !this.act) {
      this.mussed = false;
      this.start("tidy");
    }

    // Down, but the room's still going round. It sways after it, and then shakes it off.
    if (this.reeling) {
      const k = smooth(clamp(this.giddy * 1.6));
      this.gaze(0.7, 0.02, 0);
      this.nextLook = 300;
      this.nextWhim = Math.max(this.nextWhim, 1500);
      this.quick.tilt += Math.sin(clock / 190) * 0.16 * k;
      this.quick.nod += Math.cos(clock / 190) * 0.07 * k;
      pose.pitch += Math.sin(clock / 190) * 0.05 * k;
      this.feel(0.2, 0.25, 0, 0, { iris: 1.1 });
      if (this.act || this.giddy < 0.2) {
        this.reeling = false;
        if (!this.act) this.start("ruffle");
      }
    }

    if (this.gauging < 1e5) this.gauging += dt;
    if (this.gauging < 1050 && !this.act && this.stroke < 0.2) {
      // Side to side and round, eyes fixed on you the whole time.
      const g = (this.gauging / 1050) * Math.PI * 4;
      const k = hold(this.gauging, 0, 160, 800, 1050);
      this.brisk = 1.5;
      this.quick.tilt += Math.sin(g) * 0.2 * k;
      pose.headFwd += Math.sin(g) * 0.034 * k;
      pose.headUp += (Math.cos(g) - 1) * 0.02 * k;
      this.nextLook = Math.max(this.nextLook, 200);
    }

    if (this.act) this.perform(dt, you);
  }
  private get owlish() {
    const { manner } = this.temper;
    return !!manner && manner !== "fiery" && manner !== "dozy";
  }

  /** You're over the letter, and it's waiting, each in its own way. */
  private await_(k: number, clock: number) {
    const { pose, keenFor: t } = this;
    if (this.temper.manner === "grand") {
      // It holds out a leg for the letter, as it was taught to.
      const leg = hold(t % 3600, 500, 900, 2700, 3100) * k;
      pose.near = [0.15 * leg, 0.105 * leg, 0.45 * leg, -0.5 * leg];
      pose.pitch += 0.09 * leg;
      pose.up += 0.012 * leg;
      this.feel(0.14, 0, 0.2 * k, 0, { iris: 1.12 });
    } else if (this.temper.manner === "dozy") {
      // It's awake. It's awake. It's
      const c = t % 3000;
      const off = smooth(seg(c, 700, 2200)) * (1 - smooth(seg(c, 2260, 2360))) * k;
      this.feel(lerp(0.04, 0.95, off), 0.2, 0.1 * k, 0, { iris: 1.1 });
      this.gaze(lerp(0.9, 0.4, off), 0.45 * off, 0.1 + 0.2 * off);
      this.nextLook = 200;
      pose.pitch -= 0.2 * off ** 2;
      pose.up -= 0.02 * off;
      this.quick.tilt += Math.sin(clock / 240) * 0.05 * off;
    } else if (this.temper.manner === "giddy") {
      // On the spot, wings going, hat going.
      const c = (t % 1500) / 260;
      const air = c < 4 ? hump(c % 1) * k : 0;
      pose.up += 0.12 * air;
      pose.near = lifted(1.6 * air, 0);
      pose.far = lifted(1.6 * air, 0.01);
      pose.open = Math.max(pose.open, (0.17 + 0.09 * Math.sin(clock / 21)) * clamp(air * 4));
      pose.arm = 0.35;
      pose.slip -= 0.4 * air;
      this.feel(-0.02, 0, 0.45 * k, 0, { iris: 1.3 });
    } else if (this.temper.manner === "haughty") {
      // Down its bill, and tapping its foot.
      const c = t % 1500;
      const tap = c < 1050 && t > 500 ? hump((c % 350) / 350) * k : 0;
      pose.near = [0.01, 0.02 * tap, 0.4 * tap, 0.1 * tap];
      pose.pitch += 0.07 * k;
      pose.headUp += 0.02 * k;
      this.feel(lerp(0.18, 0.4, k), -0.32 * k, 0, 0, { iris: 0.86, cock: 0.16 * k });
    } else {
      // It warms up.
      pose.glow += (0.5 + 0.12 * Math.sin(clock / 260)) * k;
      pose.prick += 0.8 * k;
      pose.open = Math.max(pose.open, 0.2 * k);
      pose.puff += 0.4 * k;
      if (Math.random() < 0.012 * k) this.shed(1, 0.5);
    }
  }

  /** Somebody's answered. */
  private hear(dt: number, yes: boolean) {
    const { pose, clock } = this;
    switch (this.temper.manner) {
      case "grand": {
        if (yes) {
          // A slow blink, from a cat or an owl, is as good as it gets.
          const slow = hold(clock % 5200, 2300, 2700, 3100, 3600);
          this.feel(lerp(0.2, 1, slow), 0, 0.5);
          pose.nod += 0.16 * slow;
        } else pose.slip += 0.75;
        break;
      }
      case "dozy":
        if (yes) this.feel(0.4 + 0.12 * Math.sin(clock / 900), 0.1, 0.6);
        else {
          // It sits down in it.
          pose.up -= 0.1;
          pose.puff += 0.5;
          this.feel(0.5, 1, 0, 0, { iris: 1.15, wet: 0.8 });
        }
        break;
      case "giddy": {
        if (yes) return;
        // It can't look. Then it looks. Then it can't.
        const look = hold(clock % 4200, 2300, 2600, 3500, 3800);
        pose.slip += lerp(0.95, 0.12, look);
        pose.up -= 0.045 * (1 - look);
        break;
      }
      case "haughty":
        if (yes) {
          // All its own doing.
          pose.pitch += 0.08;
          pose.headUp += 0.02;
          this.feel(0.42, -0.25, 0.5, 0, { iris: 0.95, cock: 0.14 });
        } else {
          // It isn't upset. It's got something in its eye. It's telling its father.
          const side = clock % 5200 > 3600;
          this.feel(side ? 0.36 : 0.62, -0.55, 0, 0, { iris: 0.8, wet: 0.35, cock: side ? 0.16 : 0 });
          this.gaze(side ? 0.95 : 0.05, side ? 0 : -0.2, -0.04, side ? 0.2 : 0, 0);
          this.nextLook = 200;
          pose.pitch += 0.16;
          pose.stretch += 0.05;
          pose.slip += 0.35;
        }
        break;
      case "fiery":
        if (yes) {
          pose.glow += 0.55 + 0.12 * Math.sin(clock / 420);
          pose.prick += 0.5;
          if (Math.random() < dt / 700) this.shed(1, 0.4);
        } else {
          // It's gone out.
          pose.prick -= 0.7;
          this.flaked += dt;
          if (this.flaked > 900) {
            this.flaked = 0;
            const { tall, body } = this;
            this.fluff.push({ x: body.x + rand(-0.25, 0.2) * tall, y: body.y - rand(0.3, 0.6) * tall, vx: 0, vy: 0, size: rand(0.03, 0.05) * tall, a: rand(0, 6), spin: rand(-0.003, 0.003), sway: rand(0, 6), t: 0, long: 1900, hot: 0 });
          }
        }
        break;
    }
  }

  /** Your hand's on it. They don't all take it the same way. `k` is how much. */
  private fondled(k: number, you: Senses) {
    const { pose, clock, stroked } = this;
    switch (this.temper.manner) {
      case "grand":
        pose.slip += 0.35 * k;
        break;
      case "dozy": {
        // Gone, straight away, with its whole weight on your hand.
        const off = smooth(seg(stroked, 300, 1200)) * k;
        this.feel(lerp(0.4, 1, off), 0.25, 0.5 * k);
        pose.pitch -= 0.14 * off;
        pose.puff += (0.2 + 0.25 * Math.sin(clock / 700)) * off;
        break;
      }
      case "giddy":
        // It's trying to keep still. It's really trying.
        this.quick.heading += Math.sin(clock / 15) * 0.035 * k;
        this.quick.wag += Math.sin(clock / 24) * 0.22 * k;
        pose.slip += 0.3 * k + 0.1 * clamp(you.fast * 4);
        break;
      case "haughty": {
        // It would rather you didn't. It would rather you didn't stop.
        const no = (1 - smooth(seg(stroked, 900, 1900))) * k;
        pose.slip += 0.8 * k;
        pose.turn -= 0.5 * no;
        pose.pitch += 0.16 * no;
        pose.up += 0.045 * no;
        pose.prick -= 0.5 * no;
        if (no > 0.3) this.feel(0.42, -0.75 * no, 0, 0, { iris: 0.76, cock: 0.12 });
        if (stroked > 1200) this.mussed = true;
        break;
      }
      case "fiery":
        // It hasn't got a purr. This is what it has.
        pose.glow += (0.4 + 0.3 * Math.sin(clock / 380)) * k;
        pose.prick -= 0.5 * k;
        break;
    }
  }

  private whim(you: Senses) {
    this.nextWhim = rand(1700, 5200) * (this.temper.rest ?? 1);
    if (you.mood === "sorry") return;
    const menu = you.mood === "proud" ? (this.temper.glee ?? ([["coo", 2], ["ruffle", 1]] as [Act, number][])) : (this.temper.whims ?? WHIMS).filter(([name]) => name !== this.lastWhim);
    let pick = Math.random() * menu.reduce((n, [, w]) => n + w, 0);
    const [name] = menu.find(([, w]) => (pick -= w) <= 0) ?? menu[0];
    this.lastWhim = name;
    if (name !== "stroll") return this.start(name);
    // Somewhere else along the edge, and far enough to be worth it.
    const [a, b] = you.room;
    if (b - a < 40) return this.start("ruffle");
    const spots = [a, lerp(a, b, 0.32), lerp(a, b, 0.66), b].filter((x) => Math.abs(x - this.post) > 34);
    this.start("stroll", spots[Math.floor(Math.random() * spots.length)]);
  }

  /** Where it's looking, when nothing else has a claim on it. Quick, exact turns, then quite still. */
  private glance(dt: number, you: Senses, near: number) {
    const { look } = this;
    this.nextLook -= dt;
    if (this.stroke > 0.4) {
      this.gaze(0.5, -0.12, 0.1);
      this.nextLook = 260;
    } else if (you.keen && you.mood === "about") {
      // The letter. You. The letter.
      if (this.nextLook <= 0) {
        const down = look.nod > 0.3;
        if (down) this.gaze(rand(0.95, 1.12), -0.04, rand(0.14, 0.32));
        else this.gaze(0.36, 0.52, 0.08, 0.35, 0.8);
        this.nextLook = down ? rand(700, 1000) : rand(420, 700);
      }
    } else if (near < 280 && you.mood === "about" && this.pokes > 1 && this.temper.manner !== "giddy" && this.temper.manner !== "dozy" && this.clock - this.pokedAt < 5600) {
      // Not looking. Definitely looking.
      const left = you.px < 0;
      if (this.nextLook <= 0) {
        this.gaze(left ? 0.95 : 0.25, -0.12, left ? 0.06 : -0.08);
        this.nextLook = rand(900, 1700);
      }
      look.gx = clamp(you.px / 60, -1.1, 1.1);
      look.gy = clamp(you.py / 70, -0.5, 0.8);
    } else if (near < 280 && you.mood !== "sorry") {
      // It watches the pointer a snap at a time, right round to its left, if that's where you are.
      const way = Math.atan2(70, you.px);
      look.gx = clamp((look.turn + RIGHT - way) * 1.2, -0.9, 0.9);
      look.gy = clamp(you.py / 70 - look.nod, -0.8, 0.9);
      if (this.nextLook <= 0) {
        this.gaze(clamp(way * 0.86 - RIGHT, -0.3, 1.9), clamp(Math.atan2(you.py, 110) * 0.8, -0.38, 0.45), rand(-0.12, 0.2), look.gx, look.gy);
        this.nextLook = rand(170, 460);
        if (this.owlish && this.gauging > 5000 && Math.random() < 0.3) this.gauging = 0;
      }
    } else if (this.nextLook <= 0) {
      const pick = Math.random();
      if (you.mood === "sorry") {
        // Mostly at its feet. Now and then, up at you.
        if (pick < 0.62) this.gaze(0.3, 0.5, 0.06, 0.2, 0.7);
        else this.gaze(0.95, 0.2, 0.2, 0, -0.6);
        this.nextLook = rand(1100, 2600);
        return;
      }
      if (pick < 0.26) this.gaze(rand(-0.1, 0.2), rand(-0.1, 0.05), 0, 0.2, 0);
      else if (pick < 0.6) this.gaze(rand(0.85, 1.15), rand(-0.05, 0.08), rand(-0.05, 0.34)); // at you, head cocked
      else if (pick < 0.76) this.gaze(1.8, 0, 0, -0.3, 0);
      else if (pick < 0.88) this.gaze(0.5, -0.3, 0.14, 0, -0.55);
      else this.gaze(0.3, 0.44, 0, 0.2, 0.6);
      // Often two in a row, the second one small: it's making sure.
      this.nextLook = Math.random() < 0.3 ? rand(150, 260) : rand(620, 2300) * (this.temper.rest ?? 1);
    }
  }

  private perform(dt: number, you: Senses) {
    const { pose, body, quick, clock, act } = this;
    if (!act) return;
    act.t += dt * TEMPO * (this.temper.pace ?? 1);
    const { t } = act;
    switch (act.name) {
      case "ruffle": {
        // It starts at the head and runs down to the tail, and then every feather finds its place.
        const a = bump(seg(t, 60, 640));
        const b = bump(seg(t, 160, 860));
        const c = bump(seg(t, 700, 1150));
        if (!this.done.has("down") && t > 300) {
          this.done.add("down");
          this.shed(2, 0.7);
        }
        this.once("shake", 80, "ruffle");
        pose.puff += b * 2 + a * 0.4;
        quick.tilt += Math.sin(t / 19) * 0.24 * a;
        quick.heading += Math.sin(t / 21 + 1) * 0.12 * b;
        quick.wag += Math.sin(t / 23) * 0.4 * c;
        pose.fan += b * 0.6 + c * 0.35;
        pose.open = b * 0.2;
        pose.flex = 1;
        pose.stretch -= b * 0.03;
        this.feel(lerp(0.18, 0.95, Math.max(a, b)), 0, 0.3 * c);
        this.gaze(0.6, 0);
        break;
      }
      case "preen": {
        // Right round to its own shoulder, and through the feathers one at a time.
        const k = hold(t, 0, 260, act.long - 420, act.long - 80);
        const busy = k * (Math.sin(t / 310) > -0.35 ? 1 : 0);
        if (k > 0.5) this.gaze(2.15, 0.74 + Math.sin(t / 520) * 0.12, 0.08, 0.4, 0.4);
        else if (t > act.long - 420) this.gaze(0.95, 0, 0.16);
        quick.nod += Math.sin(t / 21) * 0.055 * busy;
        pose.beak += Math.max(0, Math.sin(t / 21)) * 0.5 * busy;
        pose.puff += k * 0.75;
        pose.pitch += k * 0.05;
        pose.open = k * 0.12;
        pose.lop = 1;
        pose.flex = 1;
        this.feel(lerp(0.18, 0.62, k), 0, 0.2 * k);
        break;
      }
      case "stretch": {
        // One wing and one leg, out and back, as far as they'll go. It feels as good as it looks.
        const k = hold(t, 80, 760, 1500, 2050);
        pose.lop = 1;
        pose.open = k;
        pose.arm = lerp(-0.95, -0.34, k);
        pose.hand = lerp(-1.1, -0.46, k) + Math.sin(t / 24) * 0.025 * hold(t, 800, 1000, 1300, 1500);
        pose.flex = 1 - k;
        pose.near = [-0.15 * k, 0.016 * k, -0.8 * k, 0.35 * k];
        pose.pitch -= 0.13 * k;
        pose.headUp += 0.03 * k;
        pose.fan += 0.9 * k;
        pose.wag += 0.22 * k;
        this.feel(lerp(0.18, 0.72, k), 0.1, 0.4 * k);
        this.gaze(0.3, -0.12 * k, -0.12 * k);
        break;
      }
      case "stroll": {
        const left = act.to < act.from;
        const u = seg(t, 190, act.long - 50);
        body.face = left ? LEFT : RIGHT;
        if (u > 0) this.strut(u, act.from, act.to);
        this.gaze(left ? -0.1 : 0, 0.02, 0, 0.2, 0);
        this.post = body.x;
        break;
      }
      case "peck":
        // There might have been a crumb.
        this.brisk = 1.75;
        this.gaze(0.2, t < 280 ? 0.4 : 0.1, t < 280 ? 0.2 : 0, 0.3, 0.8);
        this.peck((t - 280) / 430, 1.5);
        this.peck((t - 660) / 430, 1.35);
        this.once("one", 460, "peck");
        this.once("two", 840, "peck");
        if (t > 1090) this.gaze(0.9, 0, 0.2);
        break;
      case "stork": {
        // One foot tucked up, for no reason.
        const k = hold(t, 0, 320, act.long - 400, act.long);
        pose.far = [0.03 * k, 0.092 * k, -0.9 * k, 1.1 * k];
        pose.up -= 0.012 * k;
        pose.puff += 0.35 * k;
        quick.tilt += Math.sin(clock / 700) * 0.02 * k;
        this.feel(lerp(0.18, 0.4, k), 0, 0.15 * k);
        break;
      }
      case "coo":
        this.once("coo", 60, "coo");
        this.bow(t / 1000);
        break;
      case "nap": {
        // The lids go first. It catches itself once. Then it sits, and that's it.
        const doze = seg(t, 0, 1500);
        const jerk = hold(t, 1560, 1600, 2050, 2500);
        const down = smooth(seg(t, 2500, 3500));
        this.feel(t < 1560 ? lerp(0.2, 0.92, doze) : lerp(0.96, 0.05, jerk), 0.15, 0.2 * down);
        if (jerk > 0.4) this.gaze(0.8, -0.05, 0);
        else this.gaze(0.35, 0.1 + 0.26 * Math.max(doze * (t < 1560 ? 1 : 0), down * 0.75), 0.1 * down, 0, 0.4);
        this.nextLook = 400;
        pose.up -= down * 0.118;
        pose.puff += down * 1.25 + doze * 0.25;
        pose.headUp -= down * 0.055;
        pose.stretch -= down * 0.05;
        break;
      }
      case "duck": {
        this.brisk = 1.7;
        const k = hold(t, 0, 90, 200, 560);
        this.crouch(k * 1.15);
        pose.headUp -= 0.05 * k;
        // Shut tight. Then one eye, then the other.
        const squint = hold(t, 0, 40, 270, 460);
        this.feel(lerp(0.12, 1.15, squint), 0.45 * squint, 0.5 * squint, 0, { iris: 0.8, cock: 0.3 * hold(t, 250, 330, 450, 620) });
        break;
      }
      case "startle": {
        // Straight up, all wings. Then it lands, looks at you, and puts its feathers back.
        if (!this.done.has("squawk")) this.shed(3);
        this.once("squawk", 0, "squawk");
        if (t < 620) {
          this.brisk = 1.5;
          this.leap(t / 620, [this.post, 0], [this.post, 0], 24);
          pose.beak += 0.7 * (1 - seg(t, 160, 340));
        } else if (!this.done.has("down")) {
          this.done.add("down");
          this.land();
          this.say("land");
        }
        pose.puff += hold(t, 620, 740, 1000, 1400) * 1.5;
        quick.tilt += Math.sin(t / 19) * 0.14 * bump(seg(t, 740, 1200));
        // Saucers, then two quick blinks: did that just happen?
        if (t > 860 && !this.done.has("blink")) {
          this.done.add("blink");
          this.blinkAt = clock;
          this.nextBlink = 230;
        }
        this.feel(t < 940 ? -0.05 : 0.1, 0.12, 0, 0, { iris: t < 940 ? 0.55 : 0.74, cock: 0.12 * smooth(seg(t, 1000, 1250)) });
        this.at(you, 0.24);
        break;
      }
      case "retort": {
        // Two can play at that.
        this.brisk = 1.7;
        const side = you.px < -6 && Math.abs(you.px) < 1e4 ? LEFT : RIGHT;
        body.face = side;
        const up = clamp(-you.py / 40, -0.2, 0.9);
        for (const [i, ms] of [190, 520, 830].entries()) {
          const u = (t - ms) / 310;
          if (u > 0 && u < 1) {
            const k = u < 0.36 ? (u / 0.36) ** 2 : 1 - smooth((u - 0.36) / 0.64);
            pose.headFwd += 0.12 * k;
            pose.pitch -= lerp(0.5, 0.12, up) * k;
            pose.nod += 0.2 * k;
            pose.beak += u < 0.34 ? 0.6 : 0;
          }
          this.once(`p${i}`, ms + 125, "peck");
        }
        pose.puff += 1.2 * hold(t, 0, 200, 1200, 1650);
        pose.fan += 0.7 * hold(t, 0, 200, 1200, 1650);
        pose.open = 0.22 * hold(t, 0, 180, 1100, 1500);
        pose.flex = 1;
        this.gaze(t < 1160 ? 0.1 : 0.8, t < 1160 ? -up * 0.5 : 0, 0, 0.2, 0);
        this.feel(0.4, -1, 0.12, 0, { iris: 0.7 });
        break;
      }
      case "sulk": {
        // It turns its back on you. After a bit it looks to see if you're sorry.
        const back = t < act.long - 900;
        const peek = t > 2100 && t < 2950;
        body.face = back ? RIGHT - 1.75 : RIGHT;
        pose.puff += back ? 0.9 : 0.2;
        pose.pitch += back ? 0.08 : 0;
        quick.wag += Math.sin(t / 27) * 0.34 * bump(seg(t, 240, 640));
        if (!back) this.gaze(0.95, 0.08, 0.26);
        else if (peek) this.gaze(2.35, 0.02, 0, -0.9, 0);
        else this.gaze(-0.35, -0.22, 0);
        // One eye, narrowed, to see how you're taking it.
        this.feel(peek ? 0.4 : back ? 0.5 : 0.24, back ? -0.6 : 0.4, 0, 0, { iris: peek ? 0.8 : back ? 0.9 : 1.1, cock: back ? 0 : 0.1 });
        this.once("hmph", 260, "murmur");
        break;
      }
      case "swivel": {
        // Round to look at whatever's behind it, without troubling the rest of the bird. Then back, and at you.
        const k = t > 200 && t < 2300;
        if (t < 200) this.gaze(0.4, 0);
        else if (k) this.gaze(t < 420 ? 1.6 : 3.25, -0.03, t > 1200 && t < 1700 ? 0.16 : 0, 0.1, 0);
        else this.gaze(0.98, 0, t > 2800 ? 0.2 : 0);
        pose.stretch += 0.02 * hold(t, 100, 400, 2200, 2600);
        // The glasses don't quite keep up.
        pose.slip += 0.5 * hold(t, 420, 700, 2700, 2900);
        if (t > 2900) pose.nod -= 0.16 * bump(seg(t, 2700, 3200));
        this.feel(k ? 0.1 : 0.22, 0, k ? 0 : 0.2);
        break;
      }
      case "topple": {
        // It nods off on its feet, and leans, and leans.
        const lean = smooth(seg(t, 0, 1900));
        const caught = hold(t, 1900, 1990, 2350, 2900);
        const over = lean * (1 - smooth(seg(t, 1900, 2060)));
        this.brisk = t > 1880 && t < 2500 ? 1.6 : 1;
        this.feel(t < 1900 ? lerp(0.3, 1, smooth(seg(t, 0, 900))) : caught > 0.3 ? -0.05 : 0.32, 0.3, 0, 0, caught > 0.3 ? { iris: 0.6 } : {});
        this.gaze(0.5, 0.4 * over, 0.12 * over);
        pose.pitch -= 0.66 * over ** 2;
        pose.puff += 0.4 * lean;
        if (t > 1880 && !this.done.has("caught")) {
          this.done.add("caught");
          this.raise();
          this.shed(3);
          this.jolt(0.7);
        }
        this.once("oh", 1890, "squawk", 0.7);
        if (caught > 0.02) this.flap(5, 0.9 * caught, 0.3, 0.6 * caught);
        pose.pitch += 0.16 * caught;
        pose.fan += caught;
        break;
      }
      case "bounce": {
        // Three, because two wasn't enough. The hat's a beat behind, and then it's ahead.
        const each = 360;
        const n = Math.floor((t - 80) / each);
        const u = (t - 80 - n * each) / each;
        const dark = hold(t, 1120, 1210, 2330, 2400);
        if (t < 1300) this.brisk = 1.7;
        if (n >= 0 && n < 3) {
          const air = hump(u);
          const high = [0.17, 0.2, 0.26][n];
          pose.up += high * air;
          pose.stretch += 0.05 * air - 0.1 * (1 - air) ** 3;
          pose.open = 0.55 * air;
          pose.arm = lerp(-0.2, 0.75, air);
          pose.hand = 0.2 + Math.sin(t / 18) * 0.3 * air;
          pose.flex = 0.55;
          pose.near = [0, 0.15 * air, -0.5 * air, 0.7 * air];
          pose.far = [0.02 * air, 0.16 * air, -0.5 * air, 0.7 * air];
          pose.slip -= 0.55 * hump(clamp(u * 1.1 - 0.1));
          quick.wag += Math.sin(t / 22) * 0.3;
          this.gaze([0.95, 0.3, 1.2][n], -0.1, [0.2, -0.1, 0.1][n]);
          if (n > 0 && !this.done.has(`hop${n}`)) {
            this.done.add(`hop${n}`);
            this.say("step");
          }
        } else if (n >= 3) {
          if (!this.done.has("last")) {
            this.done.add("last");
            this.jolt(0.55);
            this.say("step");
          }
          // Who turned the lights out?
          if (t < 1480) this.gaze(0.8, 0, 0);
          else if (t < 1780) this.gaze(0.05, 0.06, 0.2);
          else if (t < 2080) this.gaze(1.35, -0.06, -0.2);
          else if (t < 2330) this.gaze(0.7, 0.2, 0);
          else this.gaze(0.95, -0.14, 0.16);
          pose.up -= 0.02 * dark;
          quick.tilt += Math.sin(t / 17) * 0.2 * bump(seg(t, 2140, 2420));
          pose.stretch += 0.06 * bump(seg(t, 2300, 2620));
          this.once("found", 2360, "coo");
        }
        pose.slip += 1.02 * dark - 0.5 * bump(seg(t, 2330, 2620));
        this.feel(-0.02, 0, 0.5, 0, { iris: 1.24 });
        break;
      }
      case "twirl": {
        // Right round, on tiptoe, for no reason at all.
        const u = smooth(seg(t, 90, 960));
        const live = bump(seg(t, 60, 1000));
        pose.heading += u * Math.PI * 2;
        const p = t / 34;
        pose.near = lifted(Math.max(0, Math.sin(p)) * live);
        pose.far = lifted(Math.max(0, -Math.sin(p)) * live);
        pose.stretch += 0.06 * live;
        pose.open = 0.16 * live;
        pose.arm = 0.1;
        pose.hand = -0.1;
        pose.flex = 0.6;
        pose.slip -= 0.25 * live;
        pose.sway += 0.7 * live;
        this.gaze(0.55 + 0.5 * live, -0.06, 0.1);
        if (t > 960) quick.tilt += Math.sin(t / 55) * 0.13 * (1 - seg(t, 960, 1450));
        this.feel(0, 0, 0.6, 0, { iris: 1.28 });
        this.once("wee", 120, "coo");
        if (t > 960 && !this.done.has("stop")) {
          this.done.add("stop");
          this.jolt(0.4);
        }
        break;
      }
      case "hide": {
        // If it can't see you, you can't see it. A look, to check. No, you're still there.
        const in_ = hold(t, 0, 130, 3200, 3420);
        const peep = hold(t, 1500, 1720, 2250, 2330);
        this.brisk = 1.5;
        pose.slip += in_ * lerp(1.08, 0.3, peep);
        pose.up -= 0.085 * in_ * (1 - 0.35 * peep);
        pose.stretch -= 0.05 * in_;
        pose.puff += 0.9 * in_;
        quick.heading += Math.sin(t / 14) * 0.016 * in_ * (1 - peep);
        if (peep > 0.3) this.gaze(0.98, -0.16, 0.14);
        else if (in_ > 0.5) this.gaze(0.62, 0.22, 0);
        else this.at(you, 0.2);
        this.feel(-0.04, 0.35, 0, 0, { iris: peep > 0.3 ? 0.9 : 0.6 });
        this.once("eep", 0, "squawk", 0.6);
        break;
      }
      case "peer": {
        // Down come the glasses. It looks at you over the top of them for as long as it takes.
        const over = hold(t, 260, 980, 2350, 2520);
        const toss = bump(seg(t, 2320, 2760));
        pose.slip += 0.95 * over - 0.35 * toss;
        this.at(you, 0.03);
        pose.nod += 0.12 * over - 0.3 * toss;
        pose.headFwd += 0.03 * over;
        this.look.gy = -0.5 * over;
        // One blink, taken slowly.
        const blink = hold(t, 1500, 1680, 1800, 2020);
        this.feel(lerp(lerp(0.18, 0.24, over), 1, blink), -0.3 * over, t > 2500 ? 0.2 : 0, 0, { iris: 0.88, cock: 0.12 * over });
        break;
      }
      case "nip": {
        // Once, not hard, and then nothing happened.
        this.brisk = t < 640 ? 1.8 : 1;
        body.face = you.px < -6 && Math.abs(you.px) < 1e4 && t < 700 ? LEFT : RIGHT;
        const u = seg(t, 150, 480);
        const k = u <= 0 || u >= 1 ? 0 : u < 0.36 ? (u / 0.36) ** 2 : 1 - smooth((u - 0.36) / 0.64);
        pose.headFwd += 0.14 * k;
        pose.pitch -= 0.4 * k;
        pose.nod += 0.2 * k;
        pose.beak += u > 0 && u < 0.34 ? 0.7 : 0;
        pose.slip += 0.4 * k;
        this.once("nip", 270, "peck");
        this.gaze(t < 560 ? 0.1 : 0.5, t < 560 ? 0 : -0.12, 0, 0.2, 0);
        this.feel(t < 560 ? 0.32 : 0.55, t < 560 ? -0.8 : -0.15, 0, 0, { iris: 0.75 });
        break;
      }
      case "shun": {
        // It needn't turn its back on you. Only its face.
        const peek = t > 2350 && t < 3050;
        if (t < 3500) this.gaze(peek ? 2.05 : 3.2, peek ? 0.02 : -0.1, 0, peek ? -0.7 : 0, 0);
        else this.gaze(0.95, 0, 0.14);
        pose.stretch += 0.03 * hold(t, 0, 300, 3400, 3700);
        pose.puff += 0.4 * hold(t, 0, 300, 3400, 3700);
        this.feel(peek ? 0.38 : t < 3500 ? 0.4 : 0.2, t < 3500 ? -0.5 : 0, 0, 0, { iris: 0.82 });
        this.once("hmph", 300, "murmur");
        break;
      }
      case "keel": {
        // Over it goes, all in one piece, feet in the air. It isn't dead. It's just had a long day.
        const down = seg(t, 230, 760) ** 2;
        const up = smooth(seg(t, 3300, 3800));
        const k = down * (1 - up);
        pose.pitch += 1.78 * k - 0.14 * bump(seg(t, 740, 1050));
        pose.up += 0.1 * k + 0.1 * bump(seg(t, 3300, 3900));
        pose.fwd += 0.08 * k;
        pose.puff += 0.6 * k;
        pose.drop += 1.35 * k;
        // One foot gives a twitch, to show willing.
        const twitch = Math.sin(t / 26) * 0.2 * bump(seg(t, 1500, 1900));
        pose.near = [(0.24 + twitch * 0.12) * k, 0.6 * k, (0.9 + twitch) * k, 0.5 * k];
        pose.far = [0.15 * k, 0.63 * k, (1.1 - twitch * 0.4) * k, 0.8 * k];
        pose.nod -= 1.15 * k;
        if (t > 750 && !this.done.has("thud")) {
          this.done.add("thud");
          this.shed(6, 1.1);
          this.part.puff.v += 5;
          this.say("land");
        }
        const spy = hold(t, 2300, 2500, 3000, 3200);
        if (t < 230) this.feel(-0.05, 0.3, 0, 0, { iris: 0.55 });
        else this.feel(k > 0.5 ? lerp(1, 0.45, spy) : 0.36, 0.3, 0, 0, { iris: 1, cock: 0.4 * spy });
        this.gaze(0.7, k > 0.5 ? 0 : 0.05, 0.1, 0, 0);
        this.once("oh", 0, "squawk", 0.6);
        if (t > 3260) {
          if (!this.done.has("rise")) {
            this.done.add("rise");
            this.raise();
          }
          if (t < 3950) this.flap(5, 0.85, 0.3, 0.6);
        }
        pose.puff += 1.4 * bump(seg(t, 3950, 4650));
        quick.tilt += Math.sin(t / 19) * 0.2 * bump(seg(t, 3950, 4500));
        break;
      }
      case "doze": {
        // One eye. You. No.
        const open = hold(t, 260, 620, 1350, 1800);
        this.gaze(lerp(0.5, 0.95, open), lerp(0.3, 0.1, open), 0.18);
        this.feel(lerp(1, 0.62, open), 0.15, 0, 0, { iris: 0.95, cock: 0.55 * open });
        pose.up -= 0.05;
        pose.pitch -= 0.06;
        pose.puff += 0.7;
        this.once("mm", 1400, "murmur");
        break;
      }
      case "sneeze": {
        // It's coming. It's coming. It's
        const hitch = [0, 380, 760].reduce((n, at) => n + smooth(seg(t, 120 + at, 340 + at)) / 3, 0);
        const go = t > 1330;
        const build = go ? 0 : hitch;
        const out = hold(t, 1330, 1390, 1560, 2050);
        this.brisk = go && t < 1700 ? 2.2 : 1;
        pose.nod += -0.42 * build + 0.75 * out;
        pose.pitch += 0.2 * build - 0.42 * out;
        pose.headUp += 0.03 * build - 0.03 * out;
        pose.stretch += 0.07 * build - 0.09 * out;
        pose.beak += 0.55 * build + 0.5 * bump(seg(t, 1300, 1480));
        pose.fan += 0.9 * out;
        pose.drop -= 0.5 * out;
        pose.puff += 0.3 * build + 1.7 * out;
        pose.open = 0.3 * out;
        pose.arm = 0.1;
        if (go && !this.done.has("choo")) {
          this.done.add("choo");
          this.say("squawk", 0.8);
          this.shed(8, 1.6);
          this.part.fwd.v -= 0.9;
        }
        // And then it has a look round, to see who that was.
        if (t < 1700) this.gaze(0.55, 0, 0);
        else if (t < 2150) this.gaze(0.0, 0, 0);
        else this.gaze(1.15, 0, 0.16);
        this.feel(t < 1330 ? lerp(0.24, 0.92, hitch) : t < 1650 ? 1.1 : 0.02, 0.35, 0, 0, { iris: 0.8, cock: 0.2 * build });
        break;
      }
      case "snub": {
        // A look, up and down. Then it finds something better to look at, with its eyes shut.
        const away = t > 1000 && t < 2500;
        const chin = hold(t, 900, 1200, 2300, 2700);
        if (t < 520) this.at(you, 0.05);
        else if (!away) this.gaze(t < 1000 ? 0.85 : 0.9, t < 1000 ? 0.3 : 0, 0, 0, 0.5);
        else this.gaze(0.12, -0.24, -0.06);
        pose.stretch += 0.055 * chin;
        pose.headUp += 0.03 * chin;
        pose.pitch += 0.13 * chin;
        pose.puff += 0.5 * chin;
        pose.prick += away ? 0 : 0.5;
        this.feel(away ? 1 : 0.36, -0.5, 0, 0, { iris: 0.82, cock: away ? 0 : 0.14 });
        this.once("hmph", 1050, "murmur");
        break;
      }
      case "tidy": {
        // Not a strand out of place. There was one. It's been dealt with.
        const loose = 1 - smooth(seg(t, 640, 860));
        const flick = bump(seg(t, 560, 1040));
        this.brisk = 1.4;
        pose.slip += 0.7 * loose * smooth(seg(t, 0, 160)) - 0.2 * flick;
        quick.tilt += Math.sin(t / 20) * 0.13 * bump(seg(t, 60, 520));
        pose.nod += 0.22 * hold(t, 60, 260, 520, 640) - 0.42 * flick;
        pose.headUp += 0.025 * flick;
        pose.pitch += 0.12 * hold(t, 620, 900, 1500, 1850);
        pose.prick += 0.6 * hold(t, 800, 950, 1500, 1850);
        this.gaze(t < 700 ? 0.55 : 0.92, 0, t < 700 ? 0 : -0.1);
        this.feel(t < 900 ? 1 : 0.4, -0.2, t < 900 ? 0 : 0.35, 0, { iris: 0.95, cock: t < 900 ? 0 : 0.12 });
        break;
      }
      case "swoon": {
        // You've killed it. It's dying. Is anyone watching?
        const gone = hold(t, 120, 620, 3500, 3700);
        const spy = hold(t, 1750, 1880, 2350, 2450);
        const worse = hold(t, 2450, 2700, 3400, 3600);
        this.brisk = t < 500 || t > 3500 ? 1.6 : 1;
        pose.pitch += (0.4 + 0.12 * worse) * gone;
        pose.up -= 0.055 * gone;
        pose.fwd += 0.03 * gone;
        // One wing held out, quite useless.
        pose.lop = 1;
        pose.open = 0.82 * gone;
        pose.arm = lerp(-0.6, -0.2 + Math.sin(t / 30) * 0.03, gone);
        pose.hand = lerp(-0.6, -1.15 + Math.sin(t / 34) * 0.06, gone);
        pose.flex = lerp(1, 0.22, gone);
        pose.beak += 0.4 * bump(seg(t, 80, 900)) + 0.4 * worse * (0.5 + 0.5 * Math.sin(t / 120));
        pose.slip += 0.9 * hold(t, 120, 400, 3900, 4100);
        pose.puff += 0.4 * gone;
        quick.tilt += Math.sin(t / 210) * 0.05 * gone;
        if (spy > 0.3) this.at(you, 0.1);
        else if (gone > 0.4) this.gaze(0.45, -0.42 - 0.14 * worse, 0.26);
        else this.gaze(t < 1000 ? 0.8 : 0.3, t < 1000 ? 0 : -0.18, 0);
        if (spy > 0.3) this.feel(0.6, -0.1, 0, 0, { iris: 0.85, cock: 0.5 });
        else if (gone > 0.4) this.feel(1, 1, 0);
        else this.feel(t < 1000 ? -0.05 : 0.5, t < 1000 ? 0.6 : -0.5, 0);
        // Right. Moving on.
        pose.nod -= 0.3 * bump(seg(t, 3880, 4300));
        this.once("ow", 60, "squawk");
        this.once("oh", 2480, "murmur", 1);
        break;
      }
      case "flare": {
        // It doesn't jump. It gets brighter.
        const k = hold(t, 0, 110, 620, 1600);
        this.brisk = 1.6;
        pose.glow += 1.05 * k + 0.45 * bump(seg(t, 0, 420));
        pose.prick += 1.2 * k;
        pose.open = 0.55 * k;
        pose.arm = lerp(-0.3, 0.3, k);
        pose.hand = 0.1 * k;
        pose.flex = lerp(1, 0.35, k);
        pose.fan += k;
        pose.puff += 1.3 * k;
        pose.stretch += 0.05 * k;
        pose.beak += 0.6 * bump(seg(t, 40, 420));
        this.at(you, 0);
        this.feel(lerp(0.18, 0.26, k), -0.75 * k, 0, 0, { iris: 0.7 });
        for (const ms of [30, 160, 330])
          if (t > ms && !this.done.has(`s${ms}`)) {
            this.done.add(`s${ms}`);
            this.shed(5, 1.5);
          }
        this.once("cry", 40, "squawk");
        break;
      }
      case "rebirth": {
        // It burns down to a chick, has a look at the world, and grows back. It takes it very calmly. It does this a lot.
        const lit = seg(t, 0, 1150);
        const burn = hold(t, 700, 1180, 1420, 1850);
        const small = t > 1200 && t < 3650;
        const back = hold(t, 3600, 4100, 4700, 5400);
        pose.glow += 0.9 * smooth(lit) * (t < 1850 ? 1 : 0) + 1.25 * burn + 0.8 * back;
        pose.size = small ? 0.5 : 1;
        pose.puff += 0.9 * lit * (t < 1300 ? 1 : 0) + (small ? 0.9 : 0) + 0.7 * back;
        if (t < 1300) {
          pose.up -= 0.07 * lit;
          pose.nod += 0.42 * lit;
          this.gaze(0.5, 0.1, 0);
          this.feel(lerp(0.3, 1, smooth(lit)), 0.35, 0);
          quick.heading += Math.sin(t / 15) * 0.02 * lit;
        } else if (small) {
          const look = t < 2100 ? 0 : t < 2500 ? 1 : t < 2950 ? 2 : 3;
          this.gaze([0.5, 1.25, 0.2, 0.98][look], [0.2, -0.05, -0.05, -0.2][look], [0, 0.2, -0.16, 0.22][look]);
          this.feel(t < 1900 ? 0.9 : -0.02, 0.2, t > 2950 ? 0.4 : 0, 0, { iris: 1.32 });
          pose.prick -= 0.6;
          this.once("peep", 2980, "coo");
        } else {
          pose.open = back;
          pose.arm = lerp(-0.7, 0.55, back);
          pose.hand = lerp(-0.9, 0.42, back) + Math.sin(t / 26) * 0.03 * back;
          pose.flex = 1 - back;
          pose.fan += back;
          pose.pitch += 0.16 * back;
          pose.prick += back;
          this.gaze(0.9, -0.16 * back, 0);
          this.feel(0.24, 0, 0.35);
        }
        for (const [i, ms] of [500, 800, 1000, 1150, 1300, 3650, 3900].entries())
          if (t > ms && !this.done.has(`s${i}`)) {
            this.done.add(`s${i}`);
            this.shed(i < 2 ? 2 : 4, 1.2);
          }
        this.once("whoosh", 1080, "ruffle");
        this.once("open", 3700, "ruffle");
        break;
      }
      case "blaze": {
        // Both wings, all the way, and held there until everyone's seen.
        const k = hold(t, 150, 900, 2250, 3000);
        pose.lop = 0;
        pose.open = k;
        pose.arm = lerp(-0.7, 0.62, k);
        pose.hand = lerp(-0.9, 0.5, k) + Math.sin(t / 26) * 0.03 * k;
        pose.flex = 1 - k;
        pose.fan += 1.1 * k;
        pose.drop += 0.35 * k;
        pose.pitch += 0.2 * k;
        pose.stretch += 0.05 * k;
        pose.headUp += 0.03 * k;
        pose.puff += 0.7 * k;
        pose.glow += (0.75 + 0.16 * Math.sin(t / 130)) * k;
        pose.prick += k;
        if (k > 0.5 && Math.random() < dt / 160) this.shed(1, 0.8);
        this.gaze(lerp(0.5, 0.95, k), -0.2 * k, 0);
        this.feel(lerp(0.18, 0.34, k), 0, 0.3 * k);
        this.once("open", 200, "ruffle");
        this.once("song", 950, "coo");
        break;
      }
    }
    if (this.act === act && t >= act.long) {
      this.act = null;
      if (act.name === (this.temper.pokes?.[2] ?? "sulk")) this.pokes = 0;
      if (act.name === "startle" || act.name === "retort") this.nextLook = 700;
    }
  }

  /** Straight at you. */
  private at(you: Senses, tilt = 0) {
    if (Math.abs(you.px) > 1e4) return this.gaze(1.0, 0, tilt);
    this.gaze(clamp(Math.atan2(80, you.px) * 0.86 - RIGHT, -0.2, 1.9), clamp(Math.atan2(you.py, 90) * 0.7, -0.4, 0.4), tilt);
  }

  /** Bowing as it coos, chest out, turning as it goes: what a pigeon does when it's pleased with itself. `b` is in seconds. */
  bow(b: number) {
    if (b <= 0) return;
    const { pose } = this;
    const k = Math.max(0, Math.sin(b * Math.PI * 2.3)) * clamp((1.55 - b) * 2);
    const swell = clamp(b * 5) * clamp((1.75 - b) * 2.4);
    pose.puff += 1.35 * swell;
    pose.nod += k * 0.6;
    pose.headFwd += k * 0.035;
    pose.pitch -= k * 0.16;
    pose.up += swell * 0.012;
    pose.fan += k * 1.1;
    pose.drop += k * 0.3;
    pose.beak += k * 0.35;
    pose.heading += Math.sin(clamp(b / 1.7) * Math.PI * 2) * 0.42 * swell;
    this.quick.wag += Math.sin(b * 40) * 0.08 * k;
    this.gaze(0.7, 0.04, 0.1);
    this.feel(0.3, 0, 0.7);
  }

  /** Held by the back of the neck. It makes a fuss, and then it gives up. */
  private dangle(dt: number) {
    const { pose, body, hand } = this;
    const at = this.held!;
    hand.for += dt;
    body.x = hand.x.step(at.x, 3.4, 0.7, dt);
    body.y = hand.y.step(at.y + this.tall * 0.72, 3.4, 0.74, dt);
    const rush = clamp(Math.hypot(hand.x.v, hand.y.v) / 420);
    // Swung one way and then the other, it gets giddy.
    if (Math.abs(hand.x.v) > 200 && Math.sign(hand.x.v) !== this.swung) {
      if (this.swung) this.giddy = Math.min(1.25, this.giddy + 0.3);
      this.swung = Math.sign(hand.x.v);
    }
    const fuss = Math.max(1 - smooth(seg(hand.for, 1300, 1900)), rush);
    // It faces the way you're taking it, and hangs back from your hand a little.
    if (Math.abs(hand.x.v) > 110) this.bound = Math.sign(hand.x.v);
    const swing = clamp((hand.x.v / 700) * this.bound, -0.75, 0.75);
    if (fuss > 0.12) this.flap(5, 0.95 * lerp(0.35, 1, fuss), 0.3, 0.7 * fuss);
    else {
      pose.open = 0.3;
      pose.arm = pose.hand = -0.9;
      pose.flex = 0.7;
    }
    pose.pitch = 0.22 - swing * 0.9;
    pose.stretch = 0.09;
    pose.up = 0.075;
    pose.sway += 0.3 * fuss;
    // Its legs paddle, one and then the other, each reaching out with its toes spread and closing on nothing.
    // When it's given up they just hang there, toes down, and swing.
    const limp = Math.sin(this.clock / 620) * 0.012;
    const paddle = (p: number): Foot => {
      const c = Math.sin(p);
      const r = Math.cos(p);
      return [
        lerp(limp, 0.075 * c, fuss) - swing * 0.13,
        lerp(-0.035, 0.012 + 0.03 * Math.max(0, r), fuss),
        lerp(-1.12, -0.45 + 0.6 * c, fuss) - swing * 0.3,
        lerp(0.45, 0.25 - 1.05 * c, fuss),
      ];
    };
    const p = this.clock / 82;
    pose.near = paddle(p);
    pose.far = paddle(p + Math.PI * 0.9);
    pose.drop = 0.5;
    pose.fan = fuss;
    pose.beak = fuss * 0.45 * Math.max(0, Math.sin(this.clock / 130));
    // Slow enough, and it comes round to look at you.
    const pace = clamp(Math.abs(hand.x.v) / 260);
    body.face = this.bound > 0 ? lerp(RIGHT + 0.3, 0.22, pace) : lerp(LEFT - 0.36, Math.PI - 0.22, pace);
    if (fuss > 0.4) {
      this.gaze(0.5 + Math.sin(this.clock / 210) * 0.5, -0.05, 0);
      this.feel(-0.05, 0.55, 0, 0, { iris: 0.58 });
    } else {
      // Resigned to it.
      this.gaze(0.85, 0.06, 0);
      this.feel(0.52, -0.1, 0, 0, { iris: 0.94, cock: 0.06 });
    }
  }

  /** Let go of, it flaps back down to the edge, wherever along it that happens to be. */
  private home(dt: number) {
    const f = this.fall!;
    f.t += dt;
    const u = clamp(f.t / f.long);
    const { body, pose } = this;
    // One curve, from the speed it left your hand at to a standstill on the edge, coming in from above.
    const far = Math.abs(f.to - f.x);
    const from = Math.sign(f.x - f.to);
    const away = f.long / 1000 / 5.7;
    const curve = (when: number, a: number, b: number, c: number, d: number) => {
      const p = 1 - (1 - when) ** 1.9;
      return (1 - p) ** 3 * a + 3 * (1 - p) ** 2 * p * b + 3 * (1 - p) * p * p * c + p ** 3 * d;
    };
    const across = (when: number) => curve(clamp(when), f.x, f.x + f.vx * away, f.to + from * Math.min(74, far * 0.45), f.to);
    body.x = across(u);
    body.y = curve(u, f.y, f.y + f.vy * away + 14, -30 - Math.min(38, far * 0.14) - clamp(f.y, 0, 60) * 0.5, 0);
    // It turns to go where it's going, and starts to a moment before it gets going, as you would. So it never flies
    // backward: let go on the wrong side, or thrown the wrong way, it comes about first.
    const soon = u + 130 / f.long;
    const speed = ((across(soon + 0.01) - across(soon)) / (0.01 * f.long)) * 1000;
    if (u < 0.86 && Math.abs(speed) > 34) this.bound = Math.sign(speed);
    const quick = clamp(Math.abs(speed) / 260) * (1 - smooth(seg(u, 0.6, 0.92)));
    body.face = this.bound > 0 ? lerp(RIGHT, 0.18, quick) : lerp(LEFT, Math.PI - 0.18, quick);
    const land = smooth(seg(u, 0.55, 0.9));
    const push = this.flap(lerp(4.6, 4, u), lerp(1.05, 0.78, land), lerp(0.26, 0.5, land), 0.8);
    pose.pitch = lerp(-0.42 * quick, 0.26, land);
    pose.fan = lerp(0.45, 1, land);
    pose.drop += 0.35 * land;
    pose.up += 0.04 * hump(u) + push * 0.03;
    this.legs(seg(u, 0, 0.22), seg(u, 0.62, 0.9), 1 - seg(u, 0.95, 1));
    this.gaze(lerp(0.1, 0.25, land), lerp(0.08, 0.45, land), 0, 0.2, 0.5);
    this.feel(this.giddy > 0.3 ? 0.24 : lerp(0, 0.1, land), 0.3, 0, 0, { iris: lerp(0.66, 1, land) });
    if (f.y < -110) body.alpha = clamp(f.t / 160);
    if (u < 1) return;
    this.fall = null;
    this.post = f.to;
    this.land();
    this.say("land");
    this.reeling = this.giddy > 0.35;
    if (this.reeling) this.giddy = Math.max(this.giddy, 0.95);
    else if (!this.temper.clumsy) this.start("ruffle");
    else this.nextWhim = 1500;
  }
}
