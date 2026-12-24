/* ------------------------------------------------------------------------------------ */
/* The pigeon: a real 3D one, about as big as your thumb.                                 */
/*                                                                                        */
/* It's modelled here in code, so there's nothing to download. The body, bill and shut     */
/* wings are soft clay, a handful of balls pressed together and skinned once. Feathers,    */
/* legs and toes are one small blade, bent and coloured a hundred ways. It's lit by a warm */
/* key light with real shadows, a cool one behind it, and light bounced up off the paper.  */
/*                                                                                        */
/* One WebGL canvas, kept out of sight, renders every pigeon on the page.                 */
/*                                                                                        */
/* One unit is the height of the bird. The origin is the ground between its feet: x is     */
/* forward, y is up, z is out to its right.                                               */
/* ------------------------------------------------------------------------------------ */

export interface Plumage {
  body: string;
  belly: string;
  /** Down the neck: the crown, the first gleam, the second. */
  head: string;
  neck: string;
  collar: string;
  /** How much the neck changes colour as it turns, 0 to 1. */
  gleam: number;
  /** And the wings. */
  sheen?: number;
  /** How plainly each small feather shows. Pale birds need it more. */
  etch?: number;
  /** Chequered wings, in place of two bars, 0 to 1. */
  check?: number;
  /**
   * For a bird that shines all over. Its gleam goes from the colour of its head, through its neck, to this, in place of the
   * whole rainbow.
   */
  glint?: string;
  /** How far its colours melt into one another down its front, 0 to 1. The others stop at a collar. */
  melt?: number;
  wing: string;
  bar: string;
  quill: string;
  under: string;
  bill: string;
  cere: string;
  white: string;
  /** The tail, if it isn't the colour of the body. */
  tail?: string;
  iris: string;
  lid: string;
  foot: string;
  /** For the ones doing an impression of somebody else: what they've put on, and how they're marked. */
  guise?: Guise;
}

export interface Guise {
  /** An owl's head, with no neck to speak of and a small hooked bill. */
  owl?: boolean;
  /** What stands up on its head. */
  crown?: "ears" | "scruff";
  wears?: ("glasses" | "scarf" | "jumper" | "hat")[];
  /** The two colours of what it's wearing. */
  cloth?: [string, string];
  /** The dish of feathers round each eye, and the line round that. */
  face?: string;
  rim?: string;
  /** That dish: how big, how strong its edge, how plainly ringed, and how pale the X between the eyes. Below zero, there's a scar there instead. */
  dish?: [size: number, edge: number, rings: number, brow: number];
  /** Its feathers: a dark fleck at the tip, bars across, and streaks down the breast, 0 to 1. */
  marks?: [fleck: number, bars: number, streaks: number];
  /** Its feathers stand off it: smooth, 0, to slept in, 1. */
  coat?: [ruffled: number];
  /** How big it is, beside the rest. */
  size?: number;
  /** Hair, combed straight back. */
  hair?: string;
  /** Feathered to the toes. */
  socks?: boolean;
  /** A phoenix, or an eagle: high shoulders, a lean neck, a brow, a hooked bill and proper talons. */
  raptor?: boolean;
  /** How it looks at everything: how heavy its lids are, and their slant. Sorry above zero, stern below. */
  look?: [lid: number, slant: number];
  /** How much longer its tail is than a pigeon's. */
  train?: number;
  /** Rounder and lower than the rest, 0 to 1, with bigger eyes. */
  small?: number;
}

export const PLUMAGE = {
  /** The city pigeon: two ink bars, and a neck like spilled petrol, teal into violet into a pearl grey breast. */
  blue: {
    body: "#afb7dc", belly: "#dfdbee", head: "#34518f", neck: "#0a9690", collar: "#8a4cb6", gleam: 1, sheen: 0.1, glint: "#e07ab8", melt: 0.62,
    wing: "#d6dbef", bar: "#262a57", quill: "#465183", under: "#f1f0f8",
    bill: "#34355a", cere: "#f7f1ea", white: "#fffaf2", iris: "#f4781a", lid: "#5b78ad", foot: "#ec5f4c",
  },
  /** An ash-red: wine at the crown, running down through brick to rose, and out into a breast like the inside of a shell. */
  red: {
    body: "#dcc2be", belly: "#f4e3da", head: "#762836", neck: "#a23b3a", collar: "#c8686c", gleam: 0.8, sheen: 0.06, etch: 1.05, glint: "#eda77c", melt: 0.72,
    wing: "#f1e5dd", bar: "#8f3432", quill: "#b0746c", under: "#fdf4ee",
    bill: "#5a3040", cere: "#fdf1e6", white: "#fff8ee", iris: "#f0a01f", lid: "#b8625f", foot: "#e0523f",
  },
  /** A white dove, for the good news. Not quite white: there's opal in it. */
  white: {
    body: "#d2ccda", belly: "#ddd4d8", head: "#d9d3dc", neck: "#d3d4dd", collar: "#dccdd8", gleam: 0.42, sheen: 0.12, etch: 1.15,
    wing: "#dfd9e5", bar: "#c4bad2", quill: "#b9b0c8", under: "#fbf8fa",
    bill: "#e58a7c", cere: "#fbe9e2", white: "#fffaf4", iris: "#7a3b46", lid: "#e2b3b0", foot: "#e96a5a",
  },
  /** Cocoa, the way it's poured: a cream cap, caramel, dark chocolate, and milk. The wings are chequered. */
  brown: {
    body: "#b8947f", belly: "#ecd8c5", head: "#f6eada", neck: "#ad7850", collar: "#643626", gleam: 0.6, sheen: 0.1, check: 1, glint: "#d9986a", melt: 0.72,
    wing: "#dcc3ad", bar: "#573023", quill: "#684133", under: "#f7eadd",
    bill: "#d6a088", cere: "#fff3e4", white: "#fffaf0", iris: "#d8651e", lid: "#d9b79c", foot: "#e8604a",
  },
  /** After the Nicobar pigeon, which really is these colours: ink, peacock and emerald, one running into the next, and copper where it catches the light. */
  green: {
    body: "#2b8590", belly: "#c3e6da", head: "#22336a", neck: "#0b6f9c", collar: "#0f9a80", gleam: 1, sheen: 0.8, glint: "#d98544", melt: 1,
    wing: "#1f8f7c", bar: "#1a2c5c", quill: "#1d4a78", under: "#cfe6e2", tail: "#f4efe6",
    bill: "#2c3350", cere: "#f3ecdd", white: "#fff9ee", iris: "#f3b02c", lid: "#3f5f96", foot: "#d9574c",
  },
  /** Doing Hedwig: a snowy owl, near enough. White, flecked with soot, with amber eyes, and somebody's glasses and scarf. */
  snowy: {
    body: "#e9e8ee", belly: "#f6f3f1", head: "#f6f4f5", neck: "#f3f1f4", collar: "#f0eef2", gleam: 0, etch: 0.75,
    wing: "#f0eff4", bar: "#3a3742", quill: "#d6d4de", under: "#fdfcfc", tail: "#f0eef2",
    bill: "#24222a", cere: "#4a4550", white: "#ffe48c", iris: "#f7a80a", lid: "#3a3640", foot: "#efe9e4",
    guise: { owl: true, wears: ["glasses", "scarf"], cloth: ["#7d1420", "#e9a51f"], face: "#fdfcfc", rim: "#dcd9e2", dish: [0.158, 0.25, 0.08, -1], marks: [1, 0, 0], coat: [0.28], socks: true, small: 0.3 },
  },
  /** Doing Errol: a great grey owl, very old, in the jumper he was given for Christmas. */
  scruffy: {
    body: "#7d736b", belly: "#a89c90", head: "#6e645d", neck: "#6f655e", collar: "#7a7068", gleam: 0, etch: 1.5,
    wing: "#8f857b", bar: "#322c29", quill: "#5b524c", under: "#bfb5a9", tail: "#7a7068",
    bill: "#dcb03c", cere: "#2b2623", white: "#fff0a0", iris: "#f7c617", lid: "#2b2623", foot: "#9c9084",
    guise: { owl: true, crown: "scruff", wears: ["jumper"], cloth: ["#7c1f2a", "#e7a92c"], face: "#b3a89c", rim: "#2c2623", dish: [0.166, 0.75, 1, 1], marks: [0.2, 1, 0.8], coat: [1], look: [0.14, 0.3] },
  },
  /** Doing Pigwidgeon: about the size of a tennis ball, beside itself, and under a hat that has yet to decide. */
  tiny: {
    body: "#a0968e", belly: "#eae1d6", head: "#867d77", neck: "#978e86", collar: "#b0a69c", gleam: 0, etch: 1.2,
    wing: "#b0a69c", bar: "#2e2927", quill: "#6e645d", under: "#efe7dc", tail: "#988e86",
    bill: "#5a5460", cere: "#221d1f", white: "#ffc266", iris: "#f97a0c", lid: "#221d1f", foot: "#c9bcae",
    guise: { owl: true, wears: ["scarf", "hat"], cloth: ["#7d1420", "#e9a51f"], face: "#fbf7f1", rim: "#171315", dish: [0.145, 1, 0.08, 0.3], marks: [0.35, 0.6, 1], coat: [0.6], small: 1.25, size: 0.86 },
  },
  /** Doing Malfoy's eagle owl, down to the hair. Its father will hear about this. */
  posh: {
    body: "#80592f", belly: "#c4935a", head: "#5b3c24", neck: "#6f4a2b", collar: "#8a5f36", gleam: 0, etch: 1.2,
    wing: "#8f6539", bar: "#1d130c", quill: "#523721", under: "#d9b888", tail: "#75512f",
    bill: "#26221f", cere: "#1f1712", white: "#ffb347", iris: "#fb6a08", lid: "#1f1712", foot: "#c49c6c",
    guise: { owl: true, crown: "ears", wears: ["scarf"], cloth: ["#0f4a34", "#c9d0d2"], hair: "#f3e8bf", face: "#a87443", rim: "#170d07", dish: [0.155, 0.85, 0.4, 0.75], marks: [0.15, 0.9, 1], coat: [0.12], look: [0.1, -0.4] },
  },
  /** Doing Fawkes. It isn't on fire. It's only dressed like that. */
  ember: {
    body: "#a51018", belly: "#d98620", head: "#5c0612", neck: "#7f0b15", collar: "#bd4116", gleam: 0.5, sheen: 0.25, etch: 1.1, glint: "#ffb83e", melt: 1,
    wing: "#760a15", bar: "#e08a1c", quill: "#420512", under: "#e07a1e", tail: "#eda12a",
    bill: "#f0b02e", cere: "#5a0d10", white: "#2a0c08", iris: "#ee7a12", lid: "#2c070b", foot: "#eeaa2c",
    guise: { raptor: true, coat: [0.2], train: 1, face: "#f0a029", look: [0.12, -0.46] },
  },
} satisfies Record<string, Plumage>;

export interface Pose {
  /** Which way it faces: 0 is side on, to the right; PI/2 is straight at you; PI is to the left. */
  heading: number;
  /** Banked over, about the line from its bill to its tail. Above zero its right wing is down. */
  roll: number;
  /** Which way the edge it's holding runs, the same way round as `heading`. Its feet stay on it however the two of them turn. */
  edge: number;
  /** Leaning back, chest up. Negative tips it forward. The head keeps itself level. */
  pitch: number;
  /** Where the body is held, from standing: forward and up. */
  fwd: number;
  up: number;
  /** Taller and thinner, or, below zero, shorter and wider. */
  stretch: number;
  /** The head: turned toward its right, nodded down, cocked over, and held out from the neck. */
  turn: number;
  nod: number;
  tilt: number;
  headFwd: number;
  headUp: number;
  /** Where the pupils are looking, across and down, -1 to 1. */
  gazeX: number;
  gazeY: number;
  /** The upper lid, 0 wide open to 1 shut, and its slant: above zero is sorry, below is stern. */
  lid: number;
  slant: number;
  /** The lower lid, pushed up by a smile. */
  smile: number;
  /** One eye shut, the one nearest you. */
  wink: number;
  /** One lid up and the other down, the way you'd raise an eyebrow. Above zero lifts the near one. */
  cock: number;
  /** How wide its pupils are. 1 is ordinary, more is fond of you, less is alarmed. They stay round. */
  iris: number;
  /** Its eyes, bigger than they were: a fright, or a treat. 0 to 1. */
  swell: number;
  /** Close to tears, 0 to 1. */
  wet: number;
  /** Where each eye wanders to on its own, across and down. The other one goes the opposite way. */
  lollX: number;
  lollY: number;
  /** The bill, open. */
  beak: number;
  puff: number;
  /** Wings: 0 shut, 1 open; arm and hand raised, in radians; wrist drawn in, 0 to 1. */
  open: number;
  arm: number;
  hand: number;
  flex: number;
  /** Both wings drawn back, or, below zero, reaching forward. */
  sweep: number;
  /** How much the far wing stays shut while the near one opens, 0 to 1. Below zero it's the near one that stays shut. */
  lop: number;
  /** Air going past the feathers, 0 to 1: they part and shiver in it. And where they are in the shiver. */
  gust: number;
  air: number;
  /** Tail fanned, 0 to 1, and dropped, in radians. */
  fan: number;
  drop: number;
  /** And swung to one side. */
  wag: number;
  /** Each foot, from where it stands: forward, and up. Then its ankle, toes up or, below zero, hanging; and the toes, curled in or, below zero, spread. */
  near: Foot;
  far: Foot;
  /** The near foot closed over the edge it's on, 0 to 1. And the far one. */
  grip: number;
  gripFar: number;
  /** How far out of place whatever it wears is, or its hair: glasses down its bill, a hat over its eyes. 0 is where it belongs, 1 is all the way, and below zero it's in the air. */
  slip: number;
  /** Its ear tufts, or its crest: up, or, below zero, flat back. */
  prick: number;
  /** The loose end of a scarf, and the tip of a hat: thrown forward, or, below zero, left behind. */
  sway: number;
  /** Alight, for the one that can be. 1 is embers, and past that it's fire. */
  glow: number;
  /** How much of it there is, beside the usual. */
  size: number;
}

export type Foot = [forward: number, up: number, ankle: number, curl: number];

export const REST: Pose = {
  heading: 0.42, roll: 0, edge: 0, pitch: 0, fwd: 0, up: 0, stretch: 0, turn: 0, nod: 0, tilt: 0, headFwd: 0, headUp: 0, gazeX: 0, gazeY: 0, lid: 0.2, slant: 0, smile: 0, wink: 0, cock: 0, iris: 1, swell: 0, wet: 0, lollX: 0, lollY: 0, beak: 0, puff: 0,
  open: 0, arm: 0, hand: 0, flex: 0, sweep: 0, lop: 0, gust: 0, air: 0, fan: 0, drop: 0, wag: 0, near: [0, 0, 0, 0], far: [0, 0, 0, 0], grip: 0, gripFar: 0,
  slip: 0, prick: 0, sway: 0, glow: 0, size: 1,
};

type V = [number, number, number];
type Sdf = (x: number, y: number, z: number) => number;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V): V => {
  const d = Math.hypot(...a) || 1;
  return [a[0] / d, a[1] / d, a[2] / d];
};

/* ------------------------------------------------------------------------------------ */
/* Clay                                                                                 */
/* ------------------------------------------------------------------------------------ */

/** Two shapes run together, with a fillet of about `k` between them. */
const blend = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * h * k * (1 / 6);
};
/** A ball rolled out into a cone with round ends: from (a, ra) to (b, rb). */
function cone(a: V, ra: number, b: V, rb: number): Sdf {
  const ba: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l2 = ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2;
  const rr = ra - rb;
  const a2 = l2 - rr * rr;
  const il2 = 1 / l2;
  return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2];
    const yy = px * ba[0] + py * ba[1] + pz * ba[2];
    const zz = yy - l2;
    const x2 = (px * l2 - ba[0] * yy) ** 2 + (py * l2 - ba[1] * yy) ** 2 + (pz * l2 - ba[2] * yy) ** 2;
    const y2 = yy * yy * l2;
    const z2 = zz * zz * l2;
    const k = Math.sign(rr) * rr * rr * x2;
    if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - rb;
    if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - ra;
    return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - ra;
  };
}
const together = (k: number, ...parts: Sdf[]): Sdf => (x, y, z) => {
  let d = 1e3;
  for (let i = 0; i < parts.length; i++) {
    const e = parts[i](x, y, z);
    // Further apart than the fillet, it's only the nearer of the two.
    d = Math.abs(d - e) >= k ? Math.min(d, e) : blend(d, e, k);
  }
  return d;
};

/** A bottle with a pear for a bottom: crown, neck, a chest pushed forward, and a rump running back to the tail. */
const BODY: Sdf = together(
  0.075,
  cone([0.092, 0.868, 0], 0.116, [0.082, 0.72, 0], 0.129),
  cone([0.082, 0.72, 0], 0.129, [0.072, 0.56, 0], 0.168),
  cone([0.072, 0.56, 0], 0.168, [0.05, 0.4, 0], 0.232),
  cone([0.05, 0.4, 0], 0.232, [-0.04, 0.325, 0], 0.222),
  cone([-0.04, 0.325, 0], 0.222, [-0.2, 0.282, 0], 0.152),
  cone([-0.2, 0.282, 0], 0.152, [-0.35, 0.218, 0], 0.068),
  // Its trousers.
  cone([0.0, 0.24, 0.08], 0.115, [0.004, 0.125, 0.088], 0.038),
  cone([0.0, 0.24, -0.08], 0.115, [0.004, 0.125, -0.088], 0.038),
);
/** The outline of a shut wing, from the side. */
const DROP: Sdf = together(
  0.05,
  cone([0.04, 0.425, 0], 0.122, [-0.1, 0.35, 0], 0.138),
  cone([-0.1, 0.35, 0], 0.138, [-0.33, 0.225, 0], 0.07),
  cone([-0.33, 0.225, 0], 0.07, [-0.56, 0.128, 0], 0.016),
);
/** How long they are, from the innermost to the outermost. */
const PRIMARY = (u: number) => lerp(0.36, 0.45, Math.sin(Math.min(1, u * 1.25) * 1.75));
const TERTIAL = (u: number) => lerp(0.31, 0.24, u);
/** The flesh of a shut wing: that, flattened, and hollowed to lie along the body. */
const WING: Sdf = (() => {
  const f = 2.7;
  return (x, y, z) => {
    // How far out the body is here, about.
    const out = 0.236 - 0.62 * Math.max(0, -0.02 - x) ** 1.35 - 0.35 * Math.max(0, x - 0.03) - 0.9 * Math.max(0, y - 0.4) ** 1.2 - 0.5 * Math.max(0, 0.27 - y) ** 1.3;
    return DROP(x, y, (z - Math.max(out, 0.02)) * f) / 1.6;
  };
})();
const UPPER: Sdf = together(0.012, cone([0.185, 0.808, 0], 0.034, [0.232, 0.8, 0], 0.0235), cone([0.232, 0.8, 0], 0.0235, [0.276, 0.772, 0], 0.0095));
const LOWER: Sdf = cone([0.185, 0.786, 0], 0.024, [0.254, 0.77, 0], 0.0095);
const CERE: Sdf = together(0.008, cone([0.2, 0.832, 0.013], 0.017, [0.226, 0.823, 0.01], 0.0125), cone([0.2, 0.832, -0.013], 0.017, [0.226, 0.823, -0.01], 0.0125));

const between = (a: V, b: V, t: number): V => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const row = <T>(n: number, make: (u: number, i: number) => T) => Array.from({ length: n }, (_, i) => make(n > 1 ? i / (n - 1) : 0, i));

/* What the impressionists put on. None of it is made until one of them turns up. */

const both = (a: V): V => [a[0], a[1], -a[2]];
/** Shapes that stop where another does, with the corner rounded off. */
const within = (a: number, b: number, k: number) => -blend(-a, -b, k);
/** The same bottle, with an owl's head on it: big, round, wide at the cheeks, and straight into the shoulders. */
const OWL: Sdf = together(
  0.075,
  cone([0.064, 0.868, 0], 0.148, [0.062, 0.74, 0], 0.176),
  cone([0.092, 0.84, 0.056], 0.106, [0.092, 0.84, -0.056], 0.106),
  cone([0.062, 0.74, 0], 0.176, [0.062, 0.56, 0], 0.216),
  cone([0.062, 0.56, 0], 0.216, [0.05, 0.4, 0], 0.242),
  cone([0.05, 0.4, 0], 0.242, [-0.04, 0.325, 0], 0.224),
  cone([-0.04, 0.325, 0], 0.224, [-0.2, 0.282, 0], 0.152),
  cone([-0.2, 0.282, 0], 0.152, [-0.35, 0.218, 0], 0.068),
  // Longer trousers.
  cone([0.0, 0.24, 0.08], 0.12, [0.012, 0.075, 0.088], 0.044),
  cone([0.0, 0.24, -0.08], 0.12, [0.012, 0.075, -0.088], 0.044),
);
/** Where its eyes are. */
const OWL_EYE: V = [0.16, 0.85, 0.082];
/** A short bill, coming out from between the eyes and straight down. */
const HOOK: Sdf = together(0.014, cone([0.194, 0.838, 0], 0.031, [0.232, 0.82, 0], 0.0245), cone([0.232, 0.82, 0], 0.0245, [0.252, 0.788, 0], 0.015), cone([0.252, 0.788, 0], 0.015, [0.248, 0.756, 0], 0.0045));
const CHIN: Sdf = cone([0.19, 0.795, 0], 0.021, [0.228, 0.782, 0], 0.0095);
/** Not a pigeon's shape at all. A small head, out in front on a lean neck; everything else is shoulders and chest. */
const RAPTOR: Sdf = together(
  0.06,
  cone([0.082, 0.868, 0], 0.092, [0.138, 0.85, 0], 0.064),
  cone([0.076, 0.858, 0], 0.09, [0.056, 0.75, 0], 0.084),
  cone([0.056, 0.75, 0], 0.084, [0.046, 0.62, 0], 0.15),
  cone([0.046, 0.62, 0], 0.15, [0.07, 0.48, 0], 0.216),
  cone([0.07, 0.48, 0], 0.216, [0.02, 0.35, 0], 0.202),
  cone([0.02, 0.35, 0], 0.202, [-0.17, 0.28, 0], 0.135),
  cone([-0.17, 0.28, 0], 0.135, [-0.33, 0.215, 0], 0.06),
  // Breeches, down to the ankle.
  cone([0.01, 0.27, 0.085], 0.122, [0.012, 0.108, 0.088], 0.036),
  cone([0.01, 0.27, -0.085], 0.122, [0.012, 0.108, -0.088], 0.036),
);
/** A brow like a shelf. It's most of why they look at you like that. */
const BROW: Sdf = (x, y, z) => cone([0.17, 0.884, 0.036], 0.018, [0.084, 0.902, 0.084], 0.02)(x, y, Math.abs(z));
/** Deep where it leaves the face, narrow from in front, and it turns straight down at the end. One curve, not a row of lumps. */
const TALON: Sdf = (() => {
  const along: [x: number, y: number, r: number][] = [[0.138, 0.846, 0.047], [0.18, 0.848, 0.0455], [0.21, 0.843, 0.041], [0.236, 0.831, 0.0335], [0.256, 0.813, 0.025], [0.269, 0.79, 0.0165], [0.274, 0.767, 0.009], [0.271, 0.745, 0.0025]];
  const it = together(0.004, ...along.slice(1).map(([x, y, r], i) => cone([along[i][0], along[i][1], 0], along[i][2], [x, y, 0], r)));
  return (x, y, z) => it(x, y, z * 1.32) / 1.32;
})();
const UNDERBILL: Sdf = cone([0.14, 0.804, 0], 0.029, [0.24, 0.789, 0], 0.0095);

/** A tuft of feathers, thick at the bottom and swept over: from `a`, by way of `b`, to `c`. */
const tuft = (a: V, b: V, c: V, r: number, fat = 0.5): Sdf => {
  const at = (t: number): V => between(between(a, b, t), between(b, c, t), t);
  const wide = (t: number) => r * (1 - t) ** fat * (0.8 + 0.6 * t) + 0.003;
  const shape = together(0.006, ...row(5, (_, i) => cone(at(i / 5), wide(i / 5), at((i + 1) / 5), wide((i + 1) / 5))));
  // Most of the time you're nowhere near it, and about how far is all anyone needs to know.
  const mid = at(0.5);
  const R = Math.max(Math.hypot(a[0] - mid[0], a[1] - mid[1], a[2] - mid[2]), Math.hypot(c[0] - mid[0], c[1] - mid[1], c[2] - mid[2])) + r;
  return (x, y, z) => {
    const d = Math.hypot(x - mid[0], y - mid[1], z - mid[2]) - R;
    return d > 0.045 ? d : shape(x, y, z);
  };
};
/** Flattened, so it's a blade and not a horn. */
const EARS: Sdf = together(
  0.02,
  ...[1, -1].flatMap((s) => {
    const m = (x: number, y: number, z: number): V => [x, y, z * s];
    return [
      tuft(m(0.09, 0.93, 0.108), m(0.075, 1.02, 0.145), m(0.01, 1.125, 0.2), 0.033, 0.8),
      tuft(m(0.06, 0.93, 0.112), m(0.035, 1.0, 0.148), m(-0.04, 1.065, 0.185), 0.03, 0.8),
    ];
  }),
);
/** Slept in. */
const SCRUFF: Sdf = together(
  0.012,
  ...row(26, (u, i) => {
    // Round the crown and down the back of the neck, each one going its own way.
    const a = i * 2.4;
    const down = 0.25 + u * 1.45;
    const out: V = [-Math.sin(down) * Math.abs(Math.cos(a)) * 0.9 + 0.12 * Math.cos(a * 1.7), Math.cos(down), Math.sin(down) * Math.sin(a) * 0.95];
    const root = add([0.056, 0.866, 0], unit(out), 0.137);
    const long = 0.05 + 0.035 * Math.abs(Math.sin(i * 5.1));
    const mid = add(root, unit(out), long * 0.6);
    return tuft(root, mid, add(mid, [Math.sin(i * 3.7) * 0.6 - 0.5, 0.35 - u * 1.1, Math.sin(i * 1.9) * 0.6], long * 0.62), 0.017);
  }),
);

/** Once round the neck, over whatever's there, a little lower at the front. */
const LOOP: Sdf = (x, y, z) => {
  const band = Math.abs(y - 0.668 + (x - 0.06) * 0.24 + Math.sin(Math.atan2(z, x - 0.06) * 2 + 0.6) * 0.008) - 0.05;
  return band > 0.08 ? band : within(OWL(x, y, z) - 0.034, band, 0.05);
};
/** And one end of it hanging down in front. */
const END: Sdf = (x, y, z) => {
  const strip = Math.max(within(Math.abs(z - 0.1 - (0.6 - y) * 0.1) - 0.062, Math.abs(y - 0.49) - 0.16, 0.02), 0.06 - x);
  return strip > 0.06 ? strip : Math.max(within(OWL(x, y, z) - 0.03, strip, 0.03), 0.06 - x);
};
/** A jumper with no arms, since there's nowhere for them to go. */
const KNIT: Sdf = (x, y, z) => {
  const o = OWL(x, y, z);
  const neck = within(o - 0.036, Math.abs(y - 0.695 + (x - 0.06) * 0.2) - 0.032, 0.04);
  return blend(within(o - 0.02, Math.abs(y - 0.47 + (x - 0.06) * 0.12) - 0.215, 0.03), neck, 0.015);
};

/** Round ones, in wire: a ring in front of each eye, a bridge, and arms back along the head. */
const SPECS: Sdf = (() => {
  const out: V = unit([0.7, 0.03, 0.714]);
  const c = add([OWL_EYE[0], OWL_EYE[1] - 0.002, OWL_EYE[2]], out, 0.055);
  const across = unit(cross([0, 1, 0], out));
  const R = 0.084;
  const r = 0.0088;
  const inner = add(c, across, R);
  const outer = add(c, across, -R);
  const lens: Sdf = (x, y, z) => {
    const d: V = [x - c[0], y - c[1], z - c[2]];
    const h = d[0] * out[0] + d[1] * out[1] + d[2] * out[2];
    return Math.hypot(Math.sqrt(Math.max(0, d[0] ** 2 + d[1] ** 2 + d[2] ** 2 - h * h)) - R, h) - r;
  };
  const arm = cone(outer, r * 0.85, [0.0, 0.876, 0.115], r * 0.7);
  const nose = cone([inner[0], inner[1] + 0.016, inner[2]], r * 0.85, [inner[0] + 0.012, inner[1] + 0.03, 0], r * 0.85);
  return (x, y, z) => Math.min(lens(x, y, Math.abs(z)), arm(x, y, Math.abs(z)), nose(x, y, Math.abs(z)));
})();

/** Very old, patched, and a size too big. It has opinions. */
const HAT: Sdf = (() => {
  const top = together(
    0.03,
    cone([0.042, 0.985, 0], 0.122, [0.04, 1.045, 0], 0.103),
    cone([0.04, 1.045, 0], 0.103, [0.018, 1.125, 0.006], 0.07),
    cone([0.03, 1.12, 0.006], 0.07, [-0.012, 1.2, 0.0], 0.046),
    cone([-0.012, 1.2, 0.0], 0.046, [-0.075, 1.243, -0.006], 0.027),
    cone([-0.075, 1.243, -0.006], 0.027, [-0.145, 1.215, -0.004], 0.009),
  );
  /** How much too big. The paint knows, too. */
  const big = 1.24;
  return (x_, y_, z_) => {
    const [x, y, z] = [0.042 + (x_ - 0.05) / big, 0.972 + (y_ - 0.968) / big, z_ / big];
    const dx = x - 0.042;
    const far = Math.hypot(dx, z);
    const a = Math.atan2(z, dx);
    // The brim dips at the back, and has been sat on.
    const at = 0.972 + dx * 0.16 + Math.sin(a * 3 + 0.8) * 0.014 * (far / 0.2) - Math.max(0, far - 0.13) * 0.18;
    const brim = within(Math.abs(y - at) - 0.0095, far - 0.215 - Math.sin(a * 5) * 0.006, 0.012) * 0.8;
    // Folds, where it's slumped.
    const slump = Math.sin(y * 74 + Math.sin(a * 2) * 1.6) * 0.0055 * clamp((y - 1.0) / 0.05);
    return blend(top(x, y, z) + slump, brim, 0.028) * big;
  };
})();

/** Which piece a corner belongs to. The shader paints by these. */
const PART = { body: 0, eye: 1, lid: 2, upper: 3, lower: 4, cere: 5, wing: 6, tuft: 7, loop: 8, end: 9, knit: 10, specs: 11, hat: 12 } as const;
const EYE: V = [0.118, 0.846, 0.079];
const EYE_R = 0.069;
/** Position, normal, where it is on its piece, which piece, and how open to the light. */
const STRIDE = 11;

/** Skins a shape: one corner per cell the surface passes through, slid onto it. */
function skin(into: { v: number[]; i: number[] }, f: Sdf, lo: V, hi: V, s: number, part: number, open: Sdf) {
  const n = [0, 1, 2].map((k) => Math.ceil((hi[k] - lo[k]) / s) + 1);
  const at = (i: number, j: number, k: number) => i + n[0] * (j + n[1] * k);
  const field = new Float32Array(n[0] * n[1] * n[2]);
  // Most of the box is nowhere near the surface, so it's looked at in blocks of four first.
  for (let k = 0; k < n[2]; k += 4)
    for (let j = 0; j < n[1]; j += 4)
      for (let i = 0; i < n[0]; i += 4) {
        const far = f(lo[0] + (i + 1.5) * s, lo[1] + (j + 1.5) * s, lo[2] + (k + 1.5) * s);
        const empty = Math.abs(far) > s * 5;
        for (let c = k; c < Math.min(k + 4, n[2]); c++)
          for (let b = j; b < Math.min(j + 4, n[1]); b++)
            for (let a = i; a < Math.min(i + 4, n[0]); a++) field[at(a, b, c)] = empty ? far : f(lo[0] + a * s, lo[1] + b * s, lo[2] + c * s);
      }
  const slot = new Int32Array(field.length).fill(-1);
  const e = s * 0.25;
  const grad = (p: V): V => [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)];
  for (let k = 0; k < n[2] - 1; k++)
    for (let j = 0; j < n[1] - 1; j++)
      for (let i = 0; i < n[0] - 1; i++) {
        let sx = 0, sy = 0, sz = 0, hits = 0;
        const corner = (c: number) => field[at(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))];
        for (let c = 0; c < 8; c++)
          for (const b of [1, 2, 4]) {
            if (c & b) continue;
            const a0 = corner(c);
            const a1 = corner(c | b);
            if (a0 < 0 === a1 < 0) continue;
            const t = a0 / (a0 - a1);
            sx += (c & 1) + (b === 1 ? t : 0);
            sy += ((c >> 1) & 1) + (b === 2 ? t : 0);
            sz += (c >> 2) + (b === 4 ? t : 0);
            hits++;
          }
        if (!hits) continue;
        let p: V = [lo[0] + (i + sx / hits) * s, lo[1] + (j + sy / hits) * s, lo[2] + (k + sz / hits) * s];
        let g = grad(p);
        for (let r = 0; r < 2; r++) {
          const d = f(...p);
          const m = g[0] ** 2 + g[1] ** 2 + g[2] ** 2 || 1;
          p = add(p, g, (-d * 2 * e) / m);
          g = grad(p);
        }
        const nrm = unit(g);
        // How much of the sky it can see past the rest of the bird.
        let light = 0;
        for (const h of [0.03, 0.07, 0.13]) light += clamp((open(...add(p, nrm, h + 0.004)) - 0.002) / h) / 3;
        slot[at(i, j, k)] = into.v.length / STRIDE;
        into.v.push(...p, ...nrm, ...p, part, light);
      }
  const step = [1, n[0], n[0] * n[1]];
  for (let k = 1; k < n[2] - 1; k++)
    for (let j = 1; j < n[1] - 1; j++)
      for (let i = 1; i < n[0] - 1; i++) {
        const o = at(i, j, k);
        for (let a = 0; a < 3; a++) {
          const inside = field[o] < 0;
          if (inside === field[o + step[a]] < 0) continue;
          const u = step[(a + 1) % 3];
          const w = step[(a + 2) % 3];
          const q = [slot[o - u - w], slot[o - w], slot[o], slot[o - u]];
          if (q.some((x) => x < 0)) continue;
          if (inside) into.i.push(q[0], q[1], q[2], q[0], q[2], q[3]);
          else into.i.push(q[0], q[2], q[1], q[0], q[3], q[2]);
        }
      }
}

function ball(into: { v: number[]; i: number[] }, c: V, r: number, part: number) {
  const N = 40;
  const M = 24;
  const base = into.v.length / STRIDE;
  for (let j = 0; j <= M; j++)
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const b = (j / M) * Math.PI;
      const d: V = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)];
      into.v.push(...add(c, d, r), ...d, ...d, part, 1);
    }
  for (let j = 0; j < M; j++)
    for (let i = 0; i < N; i++) {
      const a = base + j * (N + 1) + i;
      into.i.push(a, a + 1, a + N + 2, a, a + N + 2, a + N + 1);
    }
}

/* ------------------------------------------------------------------------------------ */
/* Shaders                                                                              */
/* ------------------------------------------------------------------------------------ */

/** How the bird's own frame becomes the room's: the tip of the body, its squash, and which way it faces. */
const FRAME = `#version 300 es
precision highp float;
uniform vec4 uHead;   // turn, nod, forward, up
uniform vec4 uBody;   // pitch, stretch, forward, up
uniform vec4 uMore;   // heading, puff, tilt, beak
uniform mat4 uLight;
uniform float uRoll;
uniform vec4 uWorn;   // slip, prick, sway, glow
uniform float uYoung;
uniform vec4 uView;   // scale x, scale y, origin x, origin y
uniform float uPass;
const vec2 HIP = vec2(-0.02, 0.24);
vec2 spin(vec2 v, float a) { float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
void frame(inout vec3 p, inout vec3 n) {
  vec2 q = p.xy - HIP;
  float s = uBody.y;
  q *= vec2(1. - s * .5, 1. + s); p.z *= 1. - s * .5;
  n = normalize(n / vec3(1. - s * .5, 1. + s, 1. - s * .5));
  p.xy = spin(q, uBody.x) + HIP + uBody.zw;
  n.xy = spin(n.xy, uBody.x);
}
void face(inout vec3 p, inout vec3 n) {
  p.yz = spin(p.yz, uRoll); n.yz = spin(n.yz, uRoll);
  p.xz = spin(p.xz, uMore.x); n.xz = spin(n.xz, uMore.x);
}
vec4 project(vec3 p) {
  if (uPass > .5) return uLight * vec4(p, 1.);
  // A long lens, held a little above it.
  vec3 q = p; q.yz = spin(q.yz, .13);
  float w = 1. - q.z * .16;
  return vec4(q.x * uView.x + uView.z * w, q.y * uView.y + uView.w * w, -q.z * .3 * w, w);
}
`;

const CLAY = `${FRAME}
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec3 aLoc; layout(location=3) in vec2 aPart;
out vec3 vPos; out vec3 vNor; out vec3 vLoc; out vec3 vRest; out float vOpen; flat out float vPart; flat out float vSide; flat out float vWide;
uniform vec2 uWings; uniform vec4 uLook; uniform vec4 uEyes; uniform vec4 uOwl; uniform vec4 uDish;
void main() {
  vec3 p = aPos, n = aNor;
  vRest = aPos; vLoc = aLoc; vPart = aPart.x; vOpen = aPart.y; vSide = sign(aPos.z);
  bool cloth = vPart > 7.5 && vPart < 10.5, body = vPart < .5 || cloth, wing = vPart > 5.5 && vPart < 6.5;
  if (vPart > 3.5 && vPart < 4.5) p.xy = spin(p.xy - vec2(.17, .79), -uMore.w * .5) + vec2(.17, .79);
  if (vPart > .5 && vPart < 2.5) {
    // An owl's are bigger, and nearer the front.
    if (uOwl.x > .5) p = vec3(.118, .846, vSide * .079) + vec3(.042, .004, vSide * .003) + (p - vec3(.118, .846, vSide * .079)) * 1.06;
    // A raptor's are smaller, and set in under the brow.
    if (uDish.w > 5.) p = vec3(.128, .85, vSide * .0515) + (p - vec3(.118, .846, vSide * .079)) * .68;
    // It comes forward a little when it's wide open, and sinks back when it's shut.
    float shut = smoothstep(.45, .95, max(uEyes.x - uLook.y * vSide, vSide > 0. ? uEyes.w : 0.));
    p += n * (uLook.w * .0062 - shut * .0105) * (uDish.w > 5. ? .35 : 1.);
  }
  if (vPart > 6.5 && vPart < 7.5 && uWorn.y != 0.) {
    // Tufts and crests turn about their roots, the ends going furthest.
    vec2 r = vec2(.065, .925);
    float far = smoothstep(.02, .17, length(p.xy - r)), by = uWorn.y > 0. ? -.26 : -1.02;
    p.xy = spin(p.xy - r, by * uWorn.y * far) * (1. + .1 * max(uWorn.y, 0.) * far) + r; n.xy = spin(n.xy, by * uWorn.y * far);
  }
  if (vPart > 10.5 && vPart < 11.5) {
    // Glasses slide down the bill, hinged where they hook on behind.
    vec2 r = vec2(-.02, .9);
    float a = -.3 * uWorn.x;
    p.xy = spin(p.xy - r, a) + r + vec2(.02, -.004) * uWorn.x; n.xy = spin(n.xy, a);
  }
  if (vPart > 11.5) {
    // The tip of a hat trails about after the rest. Then the whole of it comes down at the front, or leaves the head altogether.
    float a = uWorn.z * smoothstep(1.02, 1.32, p.y);
    vec2 r = vec2(.05, 1.06);
    p.xy = spin(p.xy - r, -a) + r; n.xy = spin(n.xy, -a);
    float down = max(uWorn.x, 0.), up = max(-uWorn.x, 0.);
    // Pulled down, the felt has to go round the whole of its face.
    vec2 mid_ = vec2(.062, 0.);
    float out_ = length(p.xz - mid_) + 1e-4, room_ = .19 * smoothstep(.1, .9, down) * smoothstep(1.2, 1.02, p.y);
    p.xz = mid_ + (p.xz - mid_) * sqrt(out_ * out_ + room_ * room_) / out_;
    r = vec2(-.12, .95); a = -.34 * down + .22 * up;
    p.xy = spin(p.xy - r, a) + r + vec2(.012 * down, .13 * up - .028 * down); n.xy = spin(n.xy, a);
  }
  if (vPart > 8.5 && vPart < 9.5) {
    // A scarf's end hangs from the knot. It can fly out, but it can't go in.
    vec2 r = vec2(.24, .63);
    float k = smoothstep(.62, .36, p.y), a = k * (uWorn.z > 0. ? uWorn.z * 1.1 : 0.);
    p.xy = spin(p.xy - r, a) + r; n.xy = spin(n.xy, a);
    p.z += k * uWorn.z * .07;
  }
  float low = smoothstep(.1, .3, p.y) * (1. - smoothstep(.66, .84, p.y));
  if (body) p += n * uMore.y * .034 * low * vec3(1., .7, 1.2);
  vWide = 0.;
  if (wing) {
    // Only the flesh of it. The feathers lie over this when it's shut, and as it opens it goes up into the shoulder.
    vWide = smoothstep(.02, .5, vSide > 0. ? uWings.x : uWings.y);
    vec3 S = vec3(.03, .43, vSide * .12);
    p -= n * .012;
    p = S + (p - S) * mix(vec3(1.), vec3(.3, .4, .3), vWide);
    p.z += vSide * (uMore.y * .036 * (1. - vWide) - .07 * vWide - .09 * smoothstep(-.17, -.32, aPos.x));
  }
  // The neck: a turn or a nod comes on gradually on the way up it.
  float w = wing ? 0. : body ? smoothstep(.44, .76, p.y) : 1.;
  vec2 c = vec2(.084, .68);
  p.xz = spin(p.xz - vec2(c.x, 0.), uHead.x * w) + vec2(c.x, 0.); n.xz = spin(n.xz, uHead.x * w);
  p.zy = spin(p.zy - vec2(0., c.y), uMore.z * w) + vec2(0., c.y); n.zy = spin(n.zy, uMore.z * w);
  float nod = (-uHead.y - uBody.x * .86) * w;
  p.xy = spin(p.xy - c, nod) + c; n.xy = spin(n.xy, nod);
  p.xy += uHead.zw * w;
  frame(p, n); face(p, n);
  vPos = p; vNor = n;
  gl_Position = project(p);
}`;

const BLADE = `${FRAME}
layout(location=0) in vec2 aAt;
layout(location=1) in vec4 iRoot; layout(location=2) in vec4 iDir; layout(location=3) in vec4 iSide; layout(location=4) in vec4 iKind;
out vec3 vPos; out vec3 vNor; out vec3 vAt; flat out vec4 vKind; flat out float vShot; flat out vec3 vRoot;
vec3 at(float u, float a) {
  float c = cos(a), s = sin(a);
  vec3 up = cross(iSide.xyz, iDir.xyz);
  float w, h;
  if (iKind.w > .5) {
    // Round: a leg, a toe, an arm.
    float e = min(.5, max(iDir.w, iSide.w) / max(iRoot.w, 1e-4)), k = 1.;
    if (u < e) k = sqrt(max(0., 1. - pow(1. - u / e, 2.))); else if (u > 1. - e) k = sqrt(max(0., 1. - pow((u - 1. + e) / e, 2.)));
    k *= mix(1., iKind.y, u);
    w = iDir.w * k; h = iSide.w * k;
    return iRoot.xyz + iDir.xyz * iRoot.w * u + iSide.xyz * c * w + up * s * h;
  }
  // A feather: narrow at the quill, broad, and round at the end. The long ones come to more of a point, have less of
  // themselves in front of the shaft than behind it, and are swept back like a sabre.
  bool quill = iKind.x < 1. || iKind.x > 11.99, wingy = iSide.w < .009;
  float k = mix(.42, 1., smoothstep(0., .5, u)), tip = quill ? .56 : .74, hand = sign(iKind.z);
  bool lance = (iKind.x > 11.99 && iKind.x < 13.) || (iKind.x > 13.99 && iKind.x < 15.) || (iKind.x > 3.99 && iKind.x < 5. && iRoot.w > .5);
  if (lance) k = smoothstep(-.12, .3, u) * pow(max(0., 1. - u), .62) * 1.28;
  else if (iKind.x > 14.99) k = mix(.5, 1., smoothstep(0., .45, u)) * pow(max(0., 1. - pow(u, 3.4)), .72);
  else if (u > tip) k *= sqrt(max(0., 1. - pow((u - tip) / (1. - tip), quill ? 2. : 2.4)));
  w = iDir.w * k; h = iSide.w * k * (1.2 - u);
  float lean = c * w;
  if (quill && lean * hand < 0.) lean *= .52;
  float bow = wingy ? hand * iRoot.w * u * u * (quill ? .075 : .03) : 0.;
  return iRoot.xyz + iDir.xyz * iRoot.w * u + iSide.xyz * (lean + bow) + up * (s * h - lean * lean * 2.4 + iKind.y * iRoot.w * u * u);
}
void main() {
  float u = aAt.x, a = aAt.y;
  vec3 p = at(u, a);
  float u0 = clamp(u, .02, .97);
  vec3 du = at(u0 + .015, a) - at(u0 - .015, a), da = at(u0, a + .06) - at(u0, a - .06);
  vec3 n = normalize(cross(du, da) + 1e-9);
  vRoot = iRoot.xyz;
  if (iKind.x > 10.99) {
    // One of its coat: it goes with the skin under it, up the neck as well, and lifts when it's fluffed up.
    vec3 up = cross(iSide.xyz, iDir.xyz);
    float low = smoothstep(.1, .3, iRoot.y) * (1. - smoothstep(.66, .84, iRoot.y));
    p += up * uMore.y * (.032 * low + .028 * u * u);
    // Hair out of place, each strand its own way.
    if (iKind.x > 13.99 && iKind.x < 15.) {
      // A crest: it stands up when the bird does, blows about, and a chick hasn't got one.
      float stray = fract(iKind.x * 5.3) - .5;
      p = iRoot.xyz + (p - iRoot.xyz) * (1. - .85 * uYoung);
      vec2 r = iRoot.xy;
      float a_ = (-uWorn.y * (uWorn.y > 0. ? .75 : .3) * (1. + stray * .5) + uWorn.z * (.5 + stray) * u) * smoothstep(0., .25, u);
      p.xy = spin(p.xy - r, a_) + r; n.xy = spin(n.xy, a_);
      p.z += sign(iRoot.z) * uWorn.y * .035 * u * u;
    } else if (iKind.x > 12.99 && iKind.x < 14.) p += (up * (.35 + fract(iKind.x * 7.7)) + iSide.xyz * (fract(iKind.x * 31.3) - .5) * 1.3) * uWorn.x * .085 * u * u;
    float w = smoothstep(.44, .76, p.y);
    vec2 c = vec2(.084, .68);
    p.xz = spin(p.xz - vec2(c.x, 0.), uHead.x * w) + vec2(c.x, 0.); n.xz = spin(n.xz, uHead.x * w);
    p.zy = spin(p.zy - vec2(0., c.y), uMore.z * w) + vec2(0., c.y); n.zy = spin(n.zy, uMore.z * w);
    float nod = (-uHead.y - uBody.x * .86) * w;
    p.xy = spin(p.xy - c, nod) + c; n.xy = spin(n.xy, nod);
    p.xy += uHead.zw * w;
  }
  // A leg stands in the room. Everything else goes with the body.
  if (iKind.z != 0.) frame(p, n);
  face(p, n);
  vPos = p; vNor = n; vAt = vec3(u, cos(a), sin(a)); vKind = vec4(floor(iKind.x + .001), iRoot.w, fract(iKind.x + .001), iDir.w);
  vShot = abs(iKind.z) - 2.;
  gl_Position = project(p);
}`;

const LIT = `#version 300 es
precision highp float; precision highp sampler2DShadow;
uniform sampler2DShadow uShadow; uniform mat4 uLight; uniform float uPass;
uniform vec3 uCol[21]; uniform vec4 uDish; uniform vec4 uOwl; uniform vec4 uMarks; uniform vec4 uEyes; uniform vec3 uGround; uniform float uDrift; uniform vec2 uGaze; uniform vec4 uLook; uniform vec2 uLoll;
in vec3 vPos; in vec3 vNor;
out vec4 frag;
#define uGleam uMarks.x
#define SHEEN uMarks.y
#define ETCH uMarks.z
#define CHECK uMarks.w
#define BODY uCol[0]
#define BELLY uCol[1]
#define HEAD uCol[2]
#define NECK uCol[3]
#define COLLAR uCol[4]
#define WING uCol[5]
#define BAR uCol[6]
#define QUILL uCol[7]
#define UNDER uCol[8]
#define BILL uCol[9]
#define CERE uCol[10]
#define WHITE uCol[11]
#define IRIS uCol[12]
#define LID uCol[13]
#define FOOT uCol[14]
#define TAIL uCol[15]
#define FACE uCol[16]
#define EDGE uCol[17]
#define YARN uCol[18]
#define TRIM uCol[19]
#define HAIR uCol[20]
#define FLECK uOwl.y
#define BARRED uOwl.z
#define STREAK uOwl.w
const vec3 EYE = vec3(0., .13, .991);
const vec3 KEY = normalize(vec3(.34, .86, .62));
float shade(vec3 n) {
  vec4 q = uLight * vec4(vPos + n * .012, 1.);
  vec3 s = q.xyz * .5 + .5;
  float sum = 0.;
  for (int i = 0; i < 9; i++) sum += texture(uShadow, vec3(s.xy + (vec2(i % 3, i / 3) - 1.) * .0042, s.z - .004));
  return sum / 9.;
}
/** One feather in rows of them: how near its edge, 0 to 1, and which it is. */
vec2 scale(vec2 p) {
  float best = 0., id = 0.;
  for (int r = 1; r >= -1; r--) {
    float row = floor(p.y) + float(r);
    float x = p.x + mod(row, 2.) * .5;
    vec2 q = vec2(fract(x) - .5, p.y - row - .1);
    float d = length(q * vec2(1.25, .74));
    if (d < .82 && q.y > -.4) { best = d / .82; id = fract(sin(dot(vec2(floor(x), row), vec2(12.9, 78.2))) * 437.); }
  }
  return vec2(best, id);
}
/** A mark near the tip of some of them: a short dash, bent down at the ends. The second number is how many have one. */
float dab(vec2 p, float many, float size) {
  float row = floor(p.y), x = p.x + mod(row, 2.) * .5;
  vec3 r = fract(sin(vec3(1., 2., 3.) * dot(vec2(floor(x), row), vec2(12.9, 78.2)) + 4.) * 437.);
  vec2 q = vec2(fract(x) - .5 + (r.x - .5) * .3, fract(p.y) - .5 + (r.y - .5) * .4);
  q.y -= q.x * q.x * .7;
  return smoothstep(1., .5, length(q / (vec2(.34, .1) * size * mix(.7, 1.15, r.y)))) * step(1. - many, r.z);
}
float hash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
/** The tooth of it. Set by whatever's being painted, in its own directions, so it stays put as the bird moves. */
float tooth = .5;
uniform vec4 uWorn; uniform float uAir;
/** Embers. Resting, it's what you see of a coal: a red line round the ash, brighter where a breath has just gone over it. Turned right up, it's a fire. */
vec3 embers(vec3 at, float edge) {
  float crawl = .5 + .5 * sin(at.y * 13. - uAir * .075 + sin(at.x * 11. + at.z * 9. + uAir * .021) * 1.5);
  float live = clamp(uWorn.w, 0., 1.), hot = max(uWorn.w - 1., 0.);
  vec3 coal = mix(vec3(1.5, .2, .02), vec3(1.7, .5, .06), live * crawl) * pow(live, 1.3) * edge * (.18 + 1.1 * crawl * crawl);
  // A flame's red where it starts and nearly white where it's hottest, and it's never the same all over.
  float lick = clamp(.5 * crawl + .5 * edge + .3 * sin(at.y * 41. - uAir * .3 + at.z * 23.), 0., 1.);
  vec3 flame = mix(vec3(1.2, .07, .0), vec3(2.1, .92, .1), lick * lick * (3. - 2. * lick));
  return coal + flame * hot * (.35 + .75 * lick);
}
/** Down and feathers: soft where light meets shade, and lit through at the edges. */
vec3 light(vec3 c, vec3 n, float open, float gloss, float fuzz) {
  vec3 v = EYE;
  float nl = dot(n, KEY), nv = max(dot(n, v), 0.);
  float sh = shade(n);
  float day = smoothstep(-.3, 1., nl) * mix(.12, 1., sh);
  // Where light turns to shade it breaks up into grain, like chalk on paper, rather than going smoothly.
  day = clamp(day + (tooth - .5) * (.05 + .32 * day * (1. - day)) * fuzz, 0., 1.);
  // From above, daylight. From below, whatever paper it's standing on.
  bool fire = uDish.w > 5.;
  vec3 sky = mix(uGround, fire ? vec3(.92, .74, .62) : vec3(.66, .74, .98), n.y * .5 + .5);
  float hid = mix(.32, 1., open);
  vec3 o = c * (vec3(1.1, 1.02, .9) * day * 1.06 + sky * .5 * hid);
  // Where the light turns the corner it goes a little deeper and warmer, not just darker.
  o += c * c * vec3(.5, .13, .16) * (1. - smoothstep(.0, .42, abs(nl - .12))) * .34 * hid;
  float edge = pow(1. - nv, 3.);
  o += (fire ? mix(c, vec3(1.), .1) * vec3(1.15, .6, .26) : mix(c, vec3(1.), .4) * vec3(.62, .76, 1.)) * edge * smoothstep(-.35, .8, dot(n, normalize(vec3(-.7, .5, -.35)))) * 1.25 * fuzz;
  o += mix(c, vec3(1.), fire ? .0 : .3) * edge * .16 * fuzz * hid;
  vec3 h = normalize(KEY + v);
  o += pow(max(dot(n, h), 0.), 46.) * (fire && gloss < .2 ? 0. : gloss) * sh;
  return o;
}
/** Petrol on water: which colour depends on where you're standing, and where the light is. */
vec3 petrol(float t) {
  t += uDrift;
  return .5 + .5 * cos(6.283 * (t * .9 + vec3(.56, .02, .3)));
}
uniform float uGust;
uniform float uMelt;
uniform vec4 uGlint; // the last colour of its gleam, and whether it has one
/** What a feather gleams with: anything at all, or for some birds only what goes with the rest of them. */
vec3 shine(float t) {
  float k = .5 + .5 * sin(6.283 * (t + uDrift * .6));
  vec3 few = mix(mix(HEAD * 1.9 + vec3(.02, .02, .06), NECK * 1.7, smoothstep(.0, .4, k)), mix(COLLAR * 1.7, uGlint.rgb * 1.15, smoothstep(.62, .95, k)), smoothstep(.3, .66, k));
  return mix(petrol(t), few, uGlint.a);
}
/** Embers from the top down: near black at the crown, crimson at the neck, through burnt orange, to old gold underneath. No feather's quite where the last was. */
vec3 plumed(vec3 p, float id) {
  float back = smoothstep(.05, -.07, p.x), side = abs(p.z), jog = id - .5;
  // Which way down the breast it is. It dips in the middle, like a bib.
  float down = .74 - p.y - side * .32 + jog * .13 + (p.x - .15) * .12;
  vec3 c = mix(NECK, BODY * 1.12, smoothstep(-.04, .12, down));
  c = mix(c, COLLAR, smoothstep(.11, .27, down));
  c = mix(c, BELLY, smoothstep(.22, .42, down) * (.8 + .2 * step(.3, id)));
  // The breeches go dark again, to the ankle.
  c = mix(c, mix(COLLAR, BODY, .55), smoothstep(.3, .1, p.y + jog * .08) * .85);
  c = mix(c, mix(HEAD, BODY, .25 + .4 * id), back * (1. - smoothstep(.8, .9, p.y) * .4));
  // The face: gold round the bill and the eye, rusting out toward the cheek, a dark crown, and a stroke of soot through the eye.
  vec3 e = vec3(p.x - .128, p.y - .85, side - .0545);
  float face = smoothstep(.755, .815, p.y + jog * .03);
  float mask = length((vec3(p.x, p.y, side) - vec3(.166, .832, .03)) * vec3(mix(1.5, .8, smoothstep(.115, .16, p.x)), 1.05, .8)) + jog * .012;
  vec3 h = mix(HEAD, BODY, .3 * id + .3 * smoothstep(.93, .82, p.y));
  h = mix(h, COLLAR, smoothstep(.125, .085, mask));
  h = mix(h, FACE, smoothstep(.092, .058, mask));
  c = mix(c, h, max(face, smoothstep(.075, .05, mask)));
  float soot = smoothstep(.034, .008, abs(e.y + e.x * .2 - .002)) * smoothstep(-.15, -.05, e.x) * smoothstep(-.012, -.03, e.x) * step(.03, side);
  // Bare gold skin right round the eye, so you can find it from across the room.
  float ring = max(smoothstep(.0445, .041, length(e)), smoothstep(.066, .054, length(e)) * smoothstep(.008, .03, e.x));
  c = mix(c, HEAD * .3, soot * .9 * (1. - ring) * smoothstep(.8, .815, p.y));
  return mix(c, FACE * 1.1, ring);
}
vec4 done(vec3 c) {
  c = max(c, 0.);
  c = c * (1. + c * .12) / (1. + c * .26); // roll the brightest off
  return vec4(mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031, c)), 1.);
}
`;

const PAINT_CLAY = `${LIT}
in vec3 vLoc; in vec3 vRest; in float vOpen; flat in float vPart; flat in float vSide; flat in float vWide;
void main() {
  vec3 n = normalize(vNor), p = vRest;
  float open = vOpen;
  tooth = hash(floor(vRest * 330.) + 40.);
  if (vPart < .5) {
    if (uPass > .5) return;
    float a = atan(p.z, p.x - .04);
    float hem = sin(a * 7.) * .006 + sin(a * 13. + 1.) * .004;
    float y = p.y + hem - p.x * .09;
    // Small feathers, longer as they go down.
    float up = smoothstep(.4, .72, p.y);
    vec2 f = scale(vec2(a * mix(5.4, 7.6, up), -p.y * mix(20., 30., up)));
    float ridge = smoothstep(.8, 1., f.x);
    float nv = max(dot(n, EYE), 0.), nl = dot(n, KEY);
    vec3 c = mix(BELLY, BODY, smoothstep(.2, .46, p.y - p.x * .5));
    float neck = smoothstep(.455 - .13 * uMelt, .505 + .02 * uMelt, y), mid = smoothstep(.565 - .04 * uMelt, .66 + .03 * uMelt, y), top = smoothstep(.675 - .02 * uMelt, .76 + .03 * uMelt, y);
    float turn = clamp(.5 + (nl - nv) * .9 + (f.y - .5) * .22 * (1. - uGlint.a * .55) + uDrift * .5, 0., 1.);
    vec3 one = mix(COLLAR, mix(COLLAR, NECK, .55), turn * uGleam);
    vec3 two = mix(NECK, mix(NECK, COLLAR, .7), smoothstep(.55, 1., turn) * uGleam);
    c = mix(c, one, neck); c = mix(c, two, mid); c = mix(c, HEAD, top);
    float dish = 0.;
    if (uDish.w > 5.) c = plumed(p, .5) * .8;
    if (uOwl.x > .5) {
      // Flecks and streaks, a feather at a time. Fewer on the breast, more on the back.
      float back = smoothstep(.1, -.12, p.x);
      vec2 q = vec2(a * mix(5.4, 7.6, up), -p.y * mix(20., 30., up));
      c = mix(c, BAR, FLECK * dab(q * vec2(1.25, 1.) + 7., mix(.2 * smoothstep(.66, .5, p.y), .6, back), mix(1.25, 1.3, back)) * (1. - top) * .8);
      // A streak is the shaft of it, dark, and longer than it's wide.
      float x_ = fract(q.x * 1.3 + mod(floor(q.y * .7), 2.) * .5) - .5, y_ = fract(q.y * .7) - .5;
      c = mix(c, BAR, STREAK * .7 * smoothstep(1., .5, length(vec2(x_ / (.09 + .05 * y_), y_ / .46))) * step(.25, f.y + .2) * (1. - top) * smoothstep(.14, .3, p.y));
      c = mix(c, BAR, BARRED * .4 * top * smoothstep(.2, .7, sin(p.y * 190. + sin(a * 9.) * 1.4)));
      // The dish round each eye. Where the two meet there's a ridge, and the bill comes out of the bottom of it.
      vec3 e = p - vec3(.16, .85, sign(p.z) * .082);
      float d = length(e * vec3(.92, 1., 1.)) + sin(atan(e.y, e.x) * 17.) * .0016, wide = fwidth(d) + .003;
      dish = smoothstep(uDish.x + wide, uDish.x - wide, d) * smoothstep(-.03, .03, p.x + .01);
      vec3 plate = mix(FACE, FACE * .5 + EDGE * .28, uDish.z * smoothstep(-.1, .75, sin((d - .07) * 285.)) * .8);
      plate = mix(plate, FACE * .62, smoothstep(.105, .072, d) * .55);
      float ridge_ = smoothstep(.034, .012, abs(p.z)) * step(.04, p.x);
      plate = mix(plate, vec3(.93, .9, .85), max(uDish.w, 0.) * max(ridge_ * smoothstep(.98, .9, p.y), smoothstep(.05, .02, abs(abs(p.z) - .05 - (p.y - .88) * .35)) * smoothstep(.885, .91, p.y)));
      float ray = atan(e.y, length(e.xz) * sign(e.x * .7 - e.z * sign(p.z) * .7));
      float hairs = sin(ray * 46. + sin(d * 60.) * .7) * .5 + sin(ray * 83. + d * 40.) * .5;
      plate *= 1. + hairs * .085 * smoothstep(.075, .11, d);
      c = mix(c, plate, dish);
      if (uDish.w < 0.) {
        // A scar. It doesn't like to talk about it.
        vec2 z = vec2((.62 - atan(p.z, p.x - .064)) * .1, p.y - .977);
        float bolt = min(min(length(z - vec2(-.004, .019) - vec2(-.011, -.017) * clamp(dot(z - vec2(-.004, .019), vec2(-.011, -.017)) / .00041, 0., 1.)),
          length(z - vec2(-.015, .002) - vec2(.022, .001) * clamp(dot(z - vec2(-.015, .002), vec2(.022, .001)) / .000485, 0., 1.))),
          length(z - vec2(.007, .003) - vec2(-.012, -.021) * clamp(dot(z - vec2(.007, .003), vec2(-.012, -.021)) / .000585, 0., 1.)));
        c = mix(c, vec3(.42, .06, .06), smoothstep(.0052, .0026, bolt) * .9);
      }
      // Its edge is heaviest down the sides, away from the bill.
      float side_ = smoothstep(.13, .05, p.x) + .28;
      c = mix(c, EDGE, clamp(uDish.y * side_, 0., 1.) * smoothstep(.014 + .022 * uDish.y, .006 + .016 * uDish.y, abs(d - uDish.x - .008 * uDish.y)) * smoothstep(-.09, .0, p.x) * smoothstep(.02, .06, abs(p.z)));
    }
    float down = (1. - top) * mix(.62, 1., neck);
    c *= 1. + ((f.y - .5) * .1 + smoothstep(.25, .8, f.x) * .07 - ridge * .2 * ETCH) * down;
    // The eye sits in a hollow, not on the surface: the head goes softly darker toward it all the way round.
    float hollow = length((p - vec3(.118 + .042 * uOwl.x, .846 + .004 * uOwl.x, sign(p.z) * (.079 + .003 * uOwl.x))) * vec3(1., 1.05, .8));
    c *= 1. - .3 * smoothstep(.108, .068, hollow) * top * (1. - dish * .5);
    vec3 o = light(c, n, open, .04, 1.);
    float band = neck * (1. - top * .75) * uGleam;
    vec3 h = normalize(KEY + EYE);
    float glint = pow(max(dot(n, h), 0.), 7.);
    // The gleam runs down the neck in a band, a feather at a time.
    float side = 1. - nv;
    vec3 oil = mix(shine(turn * .8 + f.y * .12 * (1. - uGlint.a * .6) - mid * .3), mix(COLLAR, NECK, mid) * 1.35, .5);
    o += oil * (glint * .27 + pow(side, 2.) * .1) * band * mix(.5 + f.y * .9, .75 + f.y * .4, uGlint.a) * mix(.55, 1., open);
    frag = done(o); return;
  }
  if (vPart < 2.5) {
    // The eye, and the lids over it. Its own directions: out, forward, up.
    vec3 d = normalize(vLoc);
    vec3 out_ = normalize(vec3(.7, .03, vSide * .714));
    vec3 fwd = normalize(cross(vec3(0., 1., 0.), out_) * vSide);
    vec3 up = normalize(cross(out_, fwd)) ; if (up.y < 0.) up = -up;
    float e = atan(dot(d, up), dot(d, out_)), f = dot(d, fwd), o = dot(d, out_);
    float lid = clamp(uEyes.x - uLook.y * vSide, -.06, 1.);
    lid = max(lid, vSide > 0. ? uEyes.w : 0.);
    // Shutting, the two lids curve to meet all the way along. Pleased, they meet in an arch.
    float shut = smoothstep(.62, .93, lid);
    float topEdge = mix(1.02, -.62, lid) + uEyes.y * f * .8 * (1. - shut * .7) - f * f * .75 * shut;
    float lowEdge = mix(-1.12, -.2, uEyes.z) - f * f * uEyes.z * (.5 + .55 * shut) + (.1 + .5 * uEyes.z) * shut;
    lowEdge = mix(lowEdge, max(lowEdge, topEdge), shut);
    topEdge = max(topEdge, lowEdge);
    // How far in under the skin this is, whichever side is nearest. Below zero is open eye. The corners are rounded off.
    float over = max(e - topEdge, lowEdge - e), past = (.36 - o) * 1.15;
    float in_ = max(over, past) + .06 * exp(-abs(over - past) * 9.) * (1. - shut);
    if (vPart > 1.5) {
      if (in_ < 0.) discard;
      if (uPass > .5) return;
      // Feathers, the same as the head's, so a shut eye is part of the bird. A little of the lid's own colour toward the edge.
      vec3 skull = mix(HEAD, FACE, uOwl.x);
      if (uDish.w > 5.) {
        vec2 g = scale(vec2(f * 6., in_ * 6.5));
        vec3 c = mix(COLLAR, FACE, .45 + .35 * g.y) * mix(.6, 1.1, smoothstep(.0, .6, g.x)) * (1. - .45 * smoothstep(.85, 1., g.x));
        c *= mix(.05, 1., smoothstep(.03, .15, in_));
        frag = done(light(c, n, .85, .03, .8)); return;
      }
      vec3 c = mix(skull * .9, mix(skull, LID, .62 - .3 * uOwl.x), smoothstep(.62, .1, in_));
      // The fold, a soft one, that smooths out as the lid comes down.
      float fold = in_ - .3;
      c *= 1. - .2 * exp(-fold * fold / .006) * smoothstep(-.2, .4, e) * smoothstep(.9, .4, lid);
      // Then the ring of bare skin a pigeon has round its eye, plump, with the light along the top of it.
      float ring = smoothstep(.15, .115, in_), round_ = clamp(in_ / .13, 0., 1.);
      vec3 skin = mix(LID, CERE, .5) * mix(.74, 1.1, sin(round_ * 3.14159));
      // Shut, the two rims press together and nearly go, and leave one dark stroke, fine at both ends.
      c = mix(c, mix(skin, c, shut * .62), ring);
      float ends = mix(1., smoothstep(.36, .66, o), shut);
      c *= mix(1., mix(mix(.34, .16, shut), 1., smoothstep(.012 * shut, mix(.035, .085, shut), in_ + (1. - ends) * .1)), ends);
      c *= 1. - .22 * exp(-pow((in_ - .165) / .03, 2.)) * (1. - shut);
      frag = done(light(c, n, .9, .1, .5)); return;
    }
    if (uPass > .5) return;
    vec2 to = uGaze + uLoll * vSide;
    vec3 g = normalize(out_ + fwd * to.x * .5 - up * to.y * .42);
    // The iris lies a little way down behind the front of the eye, so it slides under it as the head turns.
    vec3 deep = normalize(d - (EYE - g * dot(EYE, g)) * .07 * smoothstep(1., .5, acos(clamp(dot(d, g), -1., 1.))));
    float r = acos(clamp(dot(deep, g), -1., 1.));
    float w = fwidth(r) + .012;
    const float RIM = .8;
    float hole = .47 * clamp(uLook.x, .46, 1.36) * (1. - .2 * uOwl.x);
    vec3 side = normalize(cross(up, g)), high = cross(g, side);
    float a = atan(dot(deep, high), dot(deep, side)), down = -dot(deep, high);
    // The iris, out from the pupil: a pale glow, then the colour, then a deeper one, each melting into the next. Fine threads
    // run through all of it, and are only there to be found.
    float k = clamp((r - hole) / (RIM - hole), 0., 1.);
    float thread = (sin(a * 24. + sin(a * 7.) * 2.) * .6 + sin(a * 53. + sin(a * 9.) * 3.) * .4) * (1. - smoothstep(.02, .06, w - .012));
    vec3 iris = mix(mix(IRIS, WHITE, .34), IRIS * 1.06, smoothstep(.0, .42, k + thread * .07));
    iris = mix(iris, IRIS * (IRIS * .55 + .24), smoothstep(.45, 1.1, k + thread * .05));
    iris *= 1. + thread * .1;
    // Light comes in at the top and gathers at the bottom, like looking down into a glass of something.
    iris *= mix(.58, 1.3, smoothstep(-.66, .5, down));
    iris += IRIS * vec3(1., .82, .55) * .55 * smoothstep(.16, .7, down) * smoothstep(.05, .45, k) * smoothstep(1.05, .6, k);
    // What shows of the white is soft: warm, shaded all round where it goes in under the skin, and never quite white.
    vec3 c = WHITE * vec3(.97, .93, .9) * mix(vec3(.72, .58, .58), vec3(1.), smoothstep(-.02, -.36, in_));
    c = mix(c, IRIS * IRIS * .14 + .01, (1. - smoothstep(RIM - .02, RIM + .1 + w, r)) * .96);
    c = mix(c, iris, 1. - smoothstep(RIM - .07 - w, RIM + .01 + w, r));
    c = mix(c, vec3(.012, .01, .018), 1. - smoothstep(hole - .012 - w, hole + .012 + w, r));
    // The lid's shadow, soft, and the least line of dark where eye meets skin.
    c *= mix(.36, 1., smoothstep(-.02, .5, topEdge - e)) * mix(.55, 1., smoothstep(.0, -.09, in_));
    float sh = shade(n);
    vec3 col = c * (.62 + .5 * smoothstep(-.4, .9, dot(n, KEY)) * mix(.5, 1., sh));
    // The front of it is wet. It has the sky in it, very faintly, coming down from the top.
    vec3 rf = reflect(-EYE, n);
    vec2 q = vec2(dot(rf, normalize(vec3(1., 0., -.3))), dot(rf, vec3(0., 1., 0.)));
    bool warm = uDish.w > 5.;
    col += (warm ? vec3(.7, .3, .12) : vec3(.42, .56, .9)) * smoothstep(.0, .95, q.y) * .16;
    // One light, and its small reflection opposite. The light comes down with the lid, so there's always life in it,
    // and it's bigger and less steady when it's upset.
    float aa = fwidth(q.x) + .02, big = .205 + .05 * uLook.z + .025 * uLook.w + .03 * (uLook.x - 1.);
    vec2 lamp = (q - vec2(-.36, min(.46, (mix(1.02, -.62, lid) - abs(uEyes.y) * .16) * 1.45 - .46))) * vec2(1., .88);
    float glow = length(lamp) + smoothstep(.55, .25, dot(n, EYE)); // not where the eye turns away
    col += (warm ? vec3(.7, .5, .36) : vec3(.5, .56, .7)) * smoothstep(big * 2.1, big * .8, glow) * .22;
    col = mix(col, vec3(1.4), smoothstep(big + aa, big - aa, glow) * .97);
    col += (warm ? vec3(.8, .55, .3) : vec3(.6, .66, .8)) * smoothstep(.105 + .05 * uLook.z + aa, .06 - aa, length(q - vec2(.3, -.36))) * .62;
    // Tears, lying along the lower lid.
    float brim = exp(-pow((e - lowEdge - .17 + .1 * f * f) / .05, 2.)) * step(.01, uLook.z) * smoothstep(.75, .3, abs(f));
    col = mix(col, col * .7 + vec3(.5, .58, .72), brim * .62 * uLook.z);
    col += (warm ? vec3(.4, .16, .05) : vec3(.3, .4, .6)) * pow(1. - max(dot(n, EYE), 0.), 4.) * .5;
    frag = done(col); return;
  }
  if (uPass > .5) return;
  if (vPart < 4.5) {
    if (uDish.w > 5.) {
      // Gold, going to horn at the point, waxy where it meets the face, with a line where it shuts and a nostril.
      float far = p.x + (.8 - p.y) * .3;
      vec3 c = mix(BILL * vec3(.98, .86, .7), BILL * vec3(.13, .07, .07), smoothstep(.236, .288, far));
      c = mix(FACE * vec3(1.05, .95, .6), c, smoothstep(.186, .2, p.x + (p.y - .83) * .35));
      c *= 1. - .16 * smoothstep(.008, .0, abs(p.x + (p.y - .83) * .35 - .193));
      if (vPart < 3.5) c *= mix(.22, 1., smoothstep(.0, .008, p.y - (.807 - max(0., p.x - .19) * .22)));
      else c *= .8;
      c *= 1. - .9 * smoothstep(.0085, .005, length(vec2(p.x - .187, (p.y - .856) * 1.5 + (p.x - .187) * .5)));
      // It grows in layers, and shows it.
      c *= 1. + .05 * sin(far * 520.) * smoothstep(.2, .24, p.x);
      frag = done(light(c, n, max(open, .6), 1.1, .5)); return;
    }
    float tip = smoothstep(.2, .28, p.x);
    vec3 c = mix(BILL * 1.25, BILL * .75, tip);
    if (vPart < 3.5 && uOwl.x < .5) c *= mix(.45, 1., smoothstep(.0, .012, p.y - (.792 - max(0., p.x - .225) * .62)));
    frag = done(light(c, n, max(open, .5), .42, .35)); return;
  }
  if (vPart < 5.5) {
    frag = done(light(CERE, n, .85, .06, .7)); return;
  }
  if (vPart > 6.5) {
    if (vPart < 7.5) {
      // Tufts: the head's own colour, dark up the back of them, or going to gold.
      float t = smoothstep(.94, 1.05, p.y), hair = sin((p.z * sign(p.z) - p.y * .55) * 520. + p.x * 190.) * .5 + .5;
      vec3 c = uOwl.x > .5 ? mix(HEAD, BAR, (.25 + .4 * hair) * t * (.4 + .6 * uDish.y) + .06) : mix(HEAD * 1.1, uGlint.rgb, smoothstep(.03, -.14, p.x + (hair - .5) * .02) * .9);
      frag = done(light(c * (1. - hair * .16), n, .9, .05, 1.) + embers(p, smoothstep(.05, -.12, p.x))); return;
    }
    if (vPart > 11.5) {
      // Felt, worn shiny on the folds, dark in them. It has a face, if you catch it right: two creases, and a rip along the seam.
      vec3 q = vec3(.042, .972, 0.) + (p - vec3(.05, .968, 0.)) / 1.24;
      vec2 g = vec2(atan(q.z, q.x - .04) - .5, q.y);
      float grain = hash(floor(q * 210.)), fold_ = sin(q.y * 74. + sin(atan(q.z, q.x - .042) * 2.) * 1.6);
      vec3 c = vec3(.15, .071, .027) * mix(.62, 1.16, smoothstep(.7, -.8, fold_)) * mix(.88, 1.1, grain);
      float brow = min(length((g - vec2(-.42 , 1.086 + (g.x + .42) * .035)) * vec2(.1, 1.)), length((g - vec2(.42, 1.086 - (g.x - .42) * .035)) * vec2(.1, 1.)));
      float eyes = smoothstep(.028, .012, brow);
      float mouth = smoothstep(.0085, .004, abs(g.y - 1.027 - cos(g.x * 2.2) * .008 + sin(g.x * 13.) * .0018)) * smoothstep(.98, .8, abs(g.x));
      c = mix(c, vec3(.007, .003, .0015), max(eyes, mouth) * .92);
      c *= 1. - .35 * smoothstep(.03, .0, abs(q.y - .994 - (q.x - .04) * .16));
      frag = done(light(c, n, open, .05, 1.1)); return;
    }
    if (vPart > 10.5) { frag = done(light(vec3(.011, .01, .013), n, 1., 1.5, .2)); return; }
    // Wool. Knitted, so it's rows of little Vs, and it's never quite even.
    float a = atan(p.z, p.x - .05), across = a * 13., down = p.y * 74.;
    if (vPart > 8.5 && vPart < 9.5) across = p.z * 70.;
    float vee = abs(fract(across) - .5), row_ = fract(down + vee * 1.1);
    float stitch = smoothstep(.0, .3, row_) * smoothstep(1., .7, row_) * smoothstep(.5, .36, vee) * smoothstep(.0, .1, vee);
    float seen_ = 1. - smoothstep(.35, 1.1, fwidth(down));
    vec3 c = YARN;
    float fringe = 1.;
    if (vPart < 8.5) c = mix(YARN, TRIM, smoothstep(-.06, .06, sin(a * 5. + .5)));
    else if (vPart < 9.5) {
      c = mix(YARN, TRIM, smoothstep(-.1, .1, sin((p.y - .33) * 62.)));
      fringe = mix(.55 + .45 * step(.4, fract(p.z * 62.)), 1., smoothstep(.36, .368, p.y));
      if (p.y < .362) c = TRIM;
    } else {
      // The initial, on the side you can see.
      vec2 g = vec2((.62 - a) * .24, p.y - .5 + (p.x - .06) * .12);
      float bar_ = min(min(abs(g.y - .058), abs(g.y)), abs(g.y + .058)) - .0125;
      float letter = min(max(abs(g.x + .036) - .0135, abs(g.y) - .0705), max(bar_, abs(g.x - .003) - .05));
      c = mix(YARN, TRIM, smoothstep(.004, -.004, letter));
      // Ribbed at the neck and the hem.
      float rib = max(smoothstep(.655, .67, p.y + (p.x - .06) * .2), smoothstep(.31, .295, p.y + (p.x - .06) * .12));
      c *= 1. - rib * .32 * smoothstep(.2, .8, sin(a * 60.) * .5 + .5);
    }
    c *= mix(.9, mix(.7, 1.1, stitch), seen_) * fringe;
    frag = done(light(c, n, open, .02, 1.25)); return;
  }
  // The flesh of the wing, in small feathers. You see the front of it, where they start.
  vec2 ax = normalize(vec2(-.57, -.3)), rel = p.xy - vec2(.12, .47);
  float s = dot(rel, ax), t = dot(rel, vec2(-ax.y, ax.x)) * -1.; // along, and across toward the top edge
  vec2 f = scale(vec2(t * 17. + 40., (s + t * t * 2.2 - t * .28) * 20.));
  float ridge = smoothstep(.74, 1., f.x);
  // Toward the back it's only something for the feathers to lie on, and from behind it belongs to the body.
  vec3 c = mix(WING, BODY, max(.3 * smoothstep(.05, -.12, t), smoothstep(.02, .16, s)));
  if (uDish.w > 5.) {
    vec2 g = scale(vec2(t * 23. + 40., (s + t * t * 2.2 - t * .28) * 27.));
    c = mix(WING, BODY, .5 * g.y) * mix(1.05, .5, smoothstep(.45, .0, g.x));
    c = mix(c, COLLAR, smoothstep(.72, .9, g.x) * smoothstep(1., .94, g.x) * .6 * g.y) * (1. - .55 * smoothstep(.93, 1., g.x));
  }
  if (uOwl.x > .5) c = mix(c, BAR, FLECK * dab(vec2(t * 17. + 40., (s + t * t * 2.2 - t * .28) * 20.), .5, 1.) * .85);
  c *= 1. + (f.y - .5) * .07 - ridge * .17 * ETCH + smoothstep(.25, .8, f.x) * .06;
  vec3 o = light(c, n, max(open, vWide * .8), uDish.w > 5. ? .0 : .05, 1.);
  if (uDish.w < 5.) o += shine(.2 + s * 1.1 + f.y * .22) * c * SHEEN * (.35 + 1.5 * pow(max(dot(n, normalize(KEY + EYE)), 0.), 5.));
  frag = done(o * (1. + min(uWorn.w, 0.) * .5) + embers(p, .2 + .5 * ridge));
}`;

const PAINT_BLADE = `${LIT}
in vec3 vAt; flat in vec4 vKind; flat in float vShot; flat in vec3 vRoot;
uniform float uShots, uSeed;
uniform vec2 uTake; // which exposure this is, and of how many
/**
 * Which moment of the shutter this pixel sees. Every pixel picks its own, so a fast wing comes out as grain, dense where
 * it is now and thinning out behind, and not as a row of ghosts. Each block of four shares them out evenly.
 */
float moment() {
  ivec2 q = ivec2(gl_FragCoord.xy);
  float turn = float(((q.x ^ q.y) & 1) * 2 + (q.y & 1));
  float t = (turn + (uTake.x + hash(vec3(vec2(q >> 1), uSeed + uTake.x * 31.))) / uTake.y) * .25;
  return floor(pow(t, 1.5) * uShots);
}
void main() {
  if (uPass > .5) return;
  if (uShots > 1.5 && vShot >= 0. && vShot != moment()) discard;
  vec3 n = normalize(vNor);
  float u = vAt.x, v = vAt.y, k = vKind.x, id = vKind.z, a = abs(v);
  bool below = vAt.z < 0.;
  // 0 a long feather, 1 a shorter one with a bar across it, 2 a covert, 3 the arm, 4 the tail, 5 a leg, 6 a claw, 7 down,
  // 8 a big covert with the other bar at its end, 9 one from underneath, 10 one from the shoulder.
  tooth = hash(floor(vec3(u * vKind.y * 300., v * vKind.w * 300., id * 90.)) + 20.);
  if (k > 4.5 && k < 7.5) {
    if (k > 6.5) { frag = done(light(mix(BODY, BELLY, uDish.w > 5. ? .0 : .5), n, .6, .03, 1.)); return; }
    if (uDish.w > 5.) {
      // Gold, and polished. The claws are the same gone dark.
      vec3 g = k > 5.5 ? FOOT * mix(vec3(.5, .3, .22), vec3(.12, .06, .05), u) : FOOT * mix(1., .62, smoothstep(.45, .95, .5 + .5 * sin(u * vKind.y * 330.)));
      frag = done(light(g, n, .8, 1.2, .6)); return;
    }
    vec3 c = k > 5.5 ? mix(BILL, FOOT, .25) : FOOT * mix(1., .8, smoothstep(.35, .95, .5 + .5 * sin(u * vKind.y * 300.))) * mix(.9, 1.06, u);
    frag = done(light(c, n, .72, .24, .5)); return;
  }
  if (k > 2.5 && k < 3.5) {
    vec3 c = mix(WING, BODY, .14) * (1. - smoothstep(.8, 1., scale(vec2(v * 2.6, u * 9.)).x) * .16);
      frag = done(light(c, n, .85, .04, 1.) + embers(vRoot, .25)); return;
  }
  bool tail = k > 3.5 && k < 4.5, long_ = k < 1.5 || tail;
  // The barbs hook together, and here and there they've come undone.
  float slip = u - a * .04;
  if (long_) {
    float cut = .34 + fract(id * 7.31) * .5, side = fract(id * 3.7) > .5 ? 1. : -1.;
    if (v * side > .35 && abs(slip - cut) < uGust * .016 * (v * side - .35) * 1.6) discard;
  }
  float tip = smoothstep(.45, .95, u);
  vec3 c = QUILL;
  if (k < .5) c = mix(mix(WING, QUILL, .62), mix(QUILL, BAR, .5), tip);
  else if (k < 1.5) c = mix(mix(WING, QUILL, .12), BAR, (smoothstep(.69, .71, slip) - smoothstep(.85, .87, slip) * .86) * (1. - CHECK * .4));
  else if (k < 2.5) c = mix(mix(WING, BODY, .1 + .1 * id), BAR, CHECK * step(.42, id) * smoothstep(.34, .55, u) * .82);
  else if (tail) c = mix(TAIL, BAR, smoothstep(.66, .7, slip) - smoothstep(.93, .96, slip) * .5);
  else if (k < 8.5) c = mix(mix(WING, BODY, .06), BAR, max((smoothstep(.5, .53, slip) - smoothstep(.79, .82, slip)) * (1. - CHECK), CHECK * step(.42, id) * smoothstep(.34, .55, u) * .82));
  else if (k < 9.5) c = mix(UNDER, vec3(1.), .12);
  else c = mix(BODY, WING, .35 + .5 * smoothstep(.2, 1., u));
  bool coat = k > 10.5;
  if (coat) {
    // Whatever colour the bird is there, a little further down for the end of it.
    vec3 p = vRoot; p.y -= u * vKind.y * .6;
    float y = p.y - p.x * .09, back = smoothstep(.1, -.1, p.x);
    float neck = smoothstep(.455 - .13 * uMelt, .505 + .02 * uMelt, y), mid = smoothstep(.565 - .04 * uMelt, .66 + .03 * uMelt, y), top = smoothstep(.675 - .02 * uMelt, .76 + .03 * uMelt, y);
    c = mix(BELLY, BODY, smoothstep(.2, .46, p.y - p.x * .5));
    c = mix(c, COLLAR, neck); c = mix(c, NECK, mid); c = mix(c, HEAD, top);
    if (k > 13.5 && k < 14.5) c = mix(mix(HEAD, BODY, smoothstep(.1, .7, u + id * .2)), mix(uGlint.rgb, COLLAR, .25), smoothstep(.5 + .3 * id, 1., u) * .92);
    else if (uDish.w > 5.) {
      c = plumed(vRoot, id);
      // Dark at the root, alight toward the end. The edge is frayed, not ruled, and only some of them catch the gold.
      float fray = sin((u * vKind.y * 420. + id * 60.) + a * 5.) * .035 + sin(u * vKind.y * 190. + id * 23.) * .03;
      float rim_ = max(a * smoothstep(.1, .7, u), smoothstep(.55, 1., u)) + fray;
      vec3 lit = mix(c * 1.35 + c.r * vec3(.06, .05, .0), uGlint.rgb * vec3(1., .8, .55), .3 + .35 * smoothstep(.35, .75, c.g / max(c.r, .02) * 1.6));
      float worn = mix(.2, .85, id * id) * (vRoot.y > .79 ? .55 : 1.) * (1. - .4 * smoothstep(.1, -.05, vRoot.x));
      c *= mix(.42, 1.12, smoothstep(.1, .85, u));
      c = mix(c, lit, smoothstep(.62, 1.02, rim_) * worn);
      // The shaft, fine and pale, and gone before the end.
      c = mix(c, lit, smoothstep(.09, .03, a) * smoothstep(.95, .5, u) * .3);
    } else if (k > 12.5) c = HAIR * mix(.8, 1.12, id);
    else if (uOwl.x > .5) {
      vec3 e = vRoot - vec3(.16, .85, sign(vRoot.z) * .082);
      float rim_ = smoothstep(.034, .014, abs(length(e) - uDish.x - .012)) * step(-.03, vRoot.x);
      float dark = clamp(uDish.y * (smoothstep(.15, .06, vRoot.x) + .3), 0., 1.);
      float chosen = fract(id * 17.3);
      c = mix(c, BAR, STREAK * .8 * smoothstep(.34, .12, a + .1 * u) * smoothstep(.1, .3, u) * (1. - top) * step(.18, chosen));
      c = mix(c, BAR, FLECK * smoothstep(.1, .05, abs(slip - .74)) * smoothstep(.8, .55, a) * step(1. - mix(.16 * smoothstep(.7, .5, p.y), .62, back), chosen) * (1. - top * .8) * .9);
      c = mix(c, BAR, BARRED * .5 * smoothstep(.1, .5, sin(slip * 15. + id * 5.)) * max(top, .55 * back));
      c = mix(c, mix(FACE, EDGE, dark), rim_);
    } else c = mix(c, uGlint.rgb, smoothstep(.45, 1., u) * mix(.25, .8, fract(id * 9.7)) * (1. - top * .55));
  }
  if (uDish.w > 5. && !coat) {
    float hem = smoothstep(.55, .92, max(a, smoothstep(.62, 1., u)));
    if (tail && vKind.y > .5) {
      // The train. Gold all the way, barred like a pheasant's, and it glitters. The thinnest have nothing on them at all.
      float fine = step(vKind.w, .012), along = u * vKind.y;
      float bar_ = smoothstep(.1, .65, sin((along + a * vKind.w * 1.5) * 88.)) * smoothstep(.06, .16, u) * smoothstep(1., .72, u);
      c = mix(mix(COLLAR, BODY, .35), TAIL, smoothstep(.0, .75, u + a * .35 - .1));
      c = mix(c, mix(BODY, QUILL, .35), bar_ * .86 * (1. - fine));
      c = mix(c, uGlint.rgb * 1.1, smoothstep(.6, .95, a) * .6 * (1. - fine));
      c = mix(c, mix(COLLAR, vec3(1., .56, .13), smoothstep(.1, .8, u)), fine);
    } else if (tail) c = mix(BODY, TAIL, hem * .8);
    else {
      float fray = sin(u * vKind.y * 420. + id * 60.) * .03;
      hem = smoothstep(.7, 1., max(a * smoothstep(.15, .6, u), smoothstep(.7, 1., u)) + fray);
      vec3 ember_ = mix(COLLAR, BAR, id);
      if (k < .5) c = mix(mix(QUILL, WING, .15 + .6 * tip), BAR, hem * .22 + .6 * smoothstep(.84, 1., u));
      else if (k < 1.5) c = mix(mix(QUILL, WING, .3 + .6 * u), ember_, hem * .55);
      else if (k < 9.5) c = mix(mix(WING, BODY, id) * mix(.5, 1.2, smoothstep(.15, .95, u)), ember_, hem * mix(.15, .75, id));
      else c = mix(mix(HEAD, BODY, u * .8), ember_, hem * .5);
    }
  }
  if (uOwl.x > .5 && !coat) {
    // An owl has no bars on its wing the way a pigeon does. It has them on every feather, or a fleck at the end of each.
    c = k < .5 ? mix(WING, QUILL, .5) : tail ? TAIL : k < 8.5 ? mix(WING, BODY, .2 + .2 * id) : k < 9.5 ? mix(UNDER, vec3(1.), .12) : mix(BODY, WING, .5);
    float every = long_ ? 5.5 : 3.4, wave = sin((slip + id * .12) * every * 6.283 + a * a * 1.3);
    c = mix(c, BAR, BARRED * .72 * smoothstep(.1, .55, wave) * smoothstep(.12, .3, u));
    float at_ = long_ ? .8 : .76, dab = smoothstep(.085, .045, abs(slip - at_)) * smoothstep(.72, .5, a) * step(.24, id);
    if (long_) dab = max(dab, smoothstep(.05, .025, abs(slip - .52)) * smoothstep(.75, .5, a) * step(.4, id) * .85);
    c = mix(c, BAR, FLECK * dab * .88);
  }
  // On a bird that shines all over, a fine edge to each bar in the same colour, like foil.
  float foil = uGlint.a * .8 * smoothstep(.3, .6, SHEEN);
  if (k > .5 && k < 1.5) c = mix(c, uGlint.rgb, foil * smoothstep(.858, .866, slip) * smoothstep(.893, .884, slip));
  if (k > 7.5 && k < 8.5) c = mix(c, uGlint.rgb, foil * smoothstep(.795, .805, slip) * smoothstep(.84, .829, slip));
  if (below) c = tail ? mix(c, UNDER, .35) : mix(UNDER, c, k < 1.5 ? .22 + .34 * tip : .0);
  // No two quite the same.
  c *= 1. + (id - .5) * .1;
  // The barbs, slanting off the shaft; and the shaft, a groove with a light along it.
  float w = vKind.w * a, ph = (u * vKind.y - w * .75) * 560.;
  c *= 1. + sin(ph) * .07 * (1. - smoothstep(.5, 2.4, fwidth(ph)));
  float drift_ = sin(slip * vKind.y * 90. + id * 40.) * sin(slip * vKind.y * 37. + id * 9.);
  c *= 1. + drift_ * .035;
  float shaft = long_ ? .085 : .06;
  c = mix(c, c * .6, smoothstep(shaft, shaft * .3, a) * (1. - u * .5) * (long_ ? .7 : .3));
  c += WING * .16 * smoothstep(.05, .0, abs(v - .045)) * float(long_) * (1. - u);
  // Paler at the edge, where it's thin, with a fine line round it that keeps it apart from the next.
  if (!coat) c = mix(c, WING, smoothstep(.72, .93, a) * (tail ? .12 : k < .5 ? .3 : .18));
  else c *= 1. + .1 * smoothstep(.5, .95, max(a, u)) + sin((a - u * .5) * 34. + id * 20.) * .05;
  c *= 1. - smoothstep(.9, 1., max(a, smoothstep(.93, 1., u))) * .24 * ETCH;
  // Where it comes out from under the row in front, it's in shade.
  c *= tail ? mix(.62, 1., smoothstep(.1, .62, u)) : mix(coat ? .74 : .6, 1., smoothstep(.05, coat ? .6 : .42, u));
  vec3 o = light(c, n, .82, .05, 1.);
  // A satin light runs across the barbs, not along them.
  vec3 h = normalize(KEY + EYE);
  float satin = pow(max(dot(n, h), 0.), 9.);
  o += (c * .5 + (uDish.w > 5. ? c * .3 : vec3(.06))) * satin * .3 * (.8 + .4 * drift_) * (below ? .3 : 1.);
  o += shine(.35 + u * .8 + a * .2 + id * .1) * c * SHEEN * (below ? .15 : .8) * (.4 + .8 * satin);
  if (tail && uDish.w > 5. && vKind.y > .5) {
    // Glitter: it's only ever a few points at once, and never the same ones for long.
    vec2 q = vec2(u * vKind.y * 80., v * vKind.w * 110.);
    float cell = hash(floor(vec3(q, id * 50.))), dot_ = smoothstep(.42, .08, length(fract(q) - .5));
    o += vec3(1.5, 1., .42) * dot_ * pow(max(0., sin(cell * 40. + uAir * (.03 + cell * .05) + uDrift * 9.)), 14.) * step(.6, cell) * .9;
  }
  // Held up to the light, a feather glows.
  float thru = max(0., dot(-n, KEY));
  o += (c * vec3(1.02, .93, .86) + c * c * .25) * thru * (tail ? .22 : .74) + c * vec3(.1, .13, .22) * float(below);
  frag = done(o * (1. + min(uWorn.w, 0.) * .5) + embers(vRoot + vec3(0., u * .06, 0.), max(smoothstep(.72, 1., max(u, a * smoothstep(.1, .6, u))), .55 * smoothstep(.5, .12, u))));
}`;

/* ------------------------------------------------------------------------------------ */
/* The studio                                                                           */
/* ------------------------------------------------------------------------------------ */

const SHADOW = 1024;
const AROUND = 16;
const ALONG = 13;
/** The most moments a shutter catches. */
export const SHOTS = 7;
const MOST = 140 + 170 * SHOTS;

/** Every feather on its head and body, for a bird that's having its picture taken. They're laid once, in rows, from the bottom up. */
function fledge(guise: Guise) {
  const f: Sdf = guise.owl ? OWL : guise.raptor ? (x, y, z) => blend(RAPTOR(x, y, z), BROW(x, y, z), 0.02) : BODY;
  const [ruffled = 0] = guise.coat ?? [];
  const has = (x: string) => !!guise.wears?.includes(x as "hat");
  const out: number[] = [];
  let c = 0;
  const chance = () => {
    const v = Math.sin(++c * 12.9898) * 43758.5453;
    return v - Math.floor(v);
  };
  const normal = (p: V): V => {
    const e = 0.006;
    return unit([f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)]);
  };
  /** Straight out from inside, to the skin. */
  const skinAt = (from: V, way: V): V => {
    let [a, b] = [0, 0.5];
    for (let i = 0; i < 13; i++) {
      const m = (a + b) / 2;
      if (f(from[0] + way[0] * m, from[1] + way[1] * m, from[2] + way[2] * m) < 0) a = m;
      else b = m;
    }
    return add(from, way, a);
  };
  const plant = (p: V, n: V, flow: V, len: number, w: number, lift: number, curve: number, kind: number) => {
    const along = flow[0] * n[0] + flow[1] * n[1] + flow[2] * n[2];
    const dir = unit(add(unit(add(flow, n, -along)), n, lift));
    out.push(...add(p, n, -0.005), len, ...dir, w, ...unit(cross(dir, n)), 0.0045, kind + chance() * 0.96, curve, 1, 0);
  };
  if (guise.raptor) {
    const away = (p: V): V => unit([p[0] - 0.24, (p[1] - 0.84) * 0.9, p[2]]);
    /** Lays one down so it follows whatever's under it: bent until its middle clears the skin, tipped until its end is `high` off it. */
    const settle = (p: V, flow: V, len: number, w: number, high: number, kind: number) => {
      const n = normal(p);
      const along = flow[0] * n[0] + flow[1] * n[1] + flow[2] * n[2];
      const flat = unit(add(flow, n, -along));
      let lift = 0.1;
      let curve = -0.12;
      const off = (u: number) => {
        const dir = unit(add(flat, n, lift));
        const up = cross(unit(cross(dir, n)), dir);
        const q = add(add(add(p, n, -0.005), dir, len * u), [-up[0], -up[1], -up[2]], -curve * len * u * u);
        return f(...q);
      };
      for (let i = 0; i < 9; i++) {
        lift = Math.max(-0.5, Math.min(1.1, lift + ((high - off(0.92)) / len) * 0.8));
        curve = Math.max(-0.75, Math.min(0.35, curve - ((0.3 * high + 0.005 - off(0.5)) / len) * 1.2));
      }
      plant(p, n, flow, len, w, lift, curve, kind);
    };
    const wild = () => ruffled * chance() ** 3 * 0.06;
    // The breeches, each its own leg, shaggy at the bottom.
    for (const s of [1, -1])
      for (let r = 0; r < 7; r++) {
        const y = lerp(0.098, 0.25, r / 6);
        const many = Math.round(lerp(13, 20, r / 6));
        for (let i = 0; i < many; i++) {
          const a = ((i + (r % 2) / 2 + (chance() - 0.5) * 0.4) / many) * Math.PI * 2;
          const p = skinAt([0.011, y, s * 0.087], [Math.cos(a), 0, Math.sin(a)]);
          if (Math.abs(p[2]) < 0.012) continue;
          settle(p, [-0.25, -1, (chance() - 0.5) * 0.3], lerp(0.062, 0.085, r / 6) * (0.85 + chance() * 0.35), lerp(0.017, 0.03, r / 6), 0.009 + wild(), r < 2 ? 12 : 15);
        }
      }
    // From there to the collar: broad ones, laid like tiles. Up the neck they're long, narrow and loose, like a cockerel's.
    for (let r = 0; r < 28; r++) {
      const y = lerp(0.23, 0.806, r / 27);
      const hackle = clamp((y - 0.54) / 0.12);
      const x = y > 0.42 ? 0.056 : lerp(0.02, 0.056, clamp((y - 0.22) / 0.2));
      const size = lerp(lerp(0.074, 0.096, clamp((y - 0.22) / 0.2)), lerp(0.118, 0.066, clamp((y - 0.68) / 0.1)), hackle);
      const wide = lerp(size * 0.4, y > 0.74 ? 0.0135 : 0.0165, hackle);
      const round = 6.283 * lerp(0.222, 0.1, clamp((y - 0.5) / 0.22));
      const many = Math.round(round / (wide * lerp(1.12, 0.95, hackle)));
      for (let i = 0; i < many; i++) {
        const a = ((i + (r % 2) / 2 + (chance() - 0.5) * 0.4) / many) * Math.PI * 2;
        const p = skinAt([x, y, 0], [Math.cos(a), 0, Math.sin(a)]);
        if (p[0] < -0.2 || (p[1] > 0.768 && p[0] > 0.075)) continue;
        settle(p, [-0.22 - 0.6 * clamp(-p[0] * 5) + (chance() - 0.5) * 0.3, -1, (chance() - 0.5) * 0.3], size * (0.84 + chance() * 0.36), wide * (0.88 + chance() * 0.24), lerp(0.008, 0.013, hackle) + wild(), hackle > 0.35 + 0.4 * chance() ? 12 : 15);
      }
    }
    // Along its back, under where the wings lie, to the tail.
    for (let r = 0; r < 9; r++)
      for (let i = 0; i < 15; i++) {
        const a = ((i + (r % 2) / 2) / 14 - 0.5) * 5;
        const p = skinAt([lerp(-0.05, -0.31, r / 8), lerp(0.33, 0.222, r / 8), 0], [0, Math.cos(a), Math.sin(a)]);
        settle(p, [-1, -0.32, 0], 0.1, 0.036, 0.009, 15);
      }
    // The head. They all start at the bill and run back from it.
    for (let r = 0; r < 25; r++) {
      const over = lerp(0.24, 2.5, r / 24);
      const far = clamp((over - 0.6) / 1.5);
      const many = Math.round(lerp(24, 38, Math.sin(over)));
      for (let i = 0; i < many; i++) {
        const a = ((i + (r % 2) / 2 + (chance() - 0.5) * 0.3) / many) * Math.PI * 2;
        const way = unit([Math.cos(over), Math.sin(over) * Math.cos(a), Math.sin(over) * Math.sin(a)]);
        const p = skinAt([0.09, 0.858, 0], way);
        const near = Math.hypot(p[0] - 0.128, p[1] - 0.85, Math.abs(p[2]) - 0.0545);
        if (near < 0.0455 || p[1] < 0.752 || Math.hypot(p[1] - 0.835, p[2]) < 0.026) continue;
        settle(p, away(p), lerp(0.03, 0.085, far) * (0.85 + 0.3 * chance()), lerp(0.0076, 0.0145, far), lerp(0.004, 0.011, far), 12);
      }
    }
    // And the crest: short at the brow, then longer and longer, swept back as though it had just landed. No two agree.
    for (let i = 0; i < 66; i++) {
      const u = i / 65;
      const s = (((i * 0.618) % 1) * 2 - 1) * lerp(0.75, 1, u);
      const over = lerp(0.95, 2.45, u);
      const p = skinAt([0.08, 0.866, 0], unit([Math.cos(over), Math.sin(over), s * lerp(0.3, 0.6, u)]));
      const long = lerp(0.075, 0.27, Math.sin(Math.PI * clamp(0.06 + u * 0.66))) * (0.7 + 0.5 * chance());
      plant(p, normal(p), [-1, lerp(0.35, -0.42, u) + (chance() - 0.5) * 0.24, s * 0.1], long, lerp(0.0105, 0.0135, chance()), 0.27 - 0.17 * u, -0.12 - 0.2 * chance(), 14);
    }
    return new Float32Array(out);
  }
  const plain = 11;
  const dish = guise.dish?.[0] ?? 0;
  const eye = guise.owl ? OWL_EYE : EYE;
  const fromEye = (p: V) => Math.hypot(p[0] - eye[0], p[1] - eye[1], Math.abs(p[2]) - eye[2]);
  const crown = 0.868;
  for (let r = 0; r < 27; r++) {
    // Up the body in rows, then over the crown in rings that close.
    const t = r / 26;
    const y = lerp(0.2, crown, Math.min(1, t / 0.76));
    const over = clamp((t - 0.76) / 0.24) * 1.42;
    const size = lerp(0.098, 0.056, clamp((y - 0.25) / 0.5));
    const from: V = [y > 0.46 ? 0.064 : lerp(-0.02, 0.064, clamp((y - 0.2) / 0.26)), y, 0];
    const round = (over ? 0.15 * Math.cos(over) : lerp(0.235, 0.16, clamp((y - 0.35) / 0.45))) * 6.283;
    const many = Math.max(5, Math.round(round / (size * 0.52)));
    for (let i = 0; i < many; i++) {
      const a = ((i + (r % 2) / 2 + (chance() - 0.5) * 0.3) / many) * Math.PI * 2;
      const p = skinAt(from, unit([Math.cos(a) * Math.cos(over), Math.sin(over), Math.sin(a) * Math.cos(over)]));
      // Not over its face, or under its clothes, or where there's a wing in the way.
      if (dish ? fromEye(p) < dish + 0.004 && p[0] > 0.02 : fromEye(p) < 0.094) continue;
      if (p[0] > 0.165 && Math.abs(p[2]) < 0.046 && p[1] > 0.735) continue;
      if (has("jumper") && p[1] > 0.265 && p[1] < 0.74) continue;
      if (has("scarf") && (Math.abs(p[1] - 0.69 + (p[0] - 0.06) * 0.24) < 0.045 || (p[0] > 0.1 && p[2] > 0.03 && p[2] < 0.17 && p[1] > 0.37 && p[1] < 0.7))) continue;
      if (has("hat") && p[1] > 0.985) continue;
      if (guise.hair && p[1] > 0.94 && p[0] > 0) continue;
      if (p[0] < -0.03 && p[1] < 0.5) continue;
      // It parts them over the scar, so you'll ask.
      if (guise.dish && guise.dish[3] < 0 && Math.hypot(p[0] - 0.142, p[1] - 0.984, p[2] - 0.056) < 0.043) continue;
      const n = normal(p);
      const wild = ruffled * (0.4 + chance() * 0.9);
      const flow: V = [-0.5 + (chance() - 0.5) * (0.25 + ruffled), -1, (chance() - 0.5) * (0.25 + ruffled * 1.1)];
      plant(p, n, flow, size * (0.92 + chance() * 0.3 + wild * 0.25), size * 0.4, 0.1 + wild * 0.36, -0.1 + wild * 0.08, plain);
    }
  }
  if (dish)
    // The ruff: two rows of short stiff ones, all the way round its face and pointing away from it.
    for (const s of [1, -1])
      for (const [far, len, lift] of [
        [0.02, 0.05, 0.22],
        [0.004, 0.044, 0.42],
      ])
        for (let i = 0; i < 44; i++) {
          const a = ((i + far * 25) / 44) * Math.PI * 2;
          const side: V = [-0.714, 0, 0.7 * s];
          const at: V = add(add([eye[0], eye[1], eye[2] * s], side, Math.cos(a) * (dish + far)), [0, 1, 0], Math.sin(a) * (dish + far));
          const from: V = [0.062, Math.min(0.9, Math.max(0.72, at[1])), 0];
          const p = skinAt(from, unit([at[0] - from[0], at[1] - from[1], at[2] - from[2]]));
          if (p[2] * s < 0.022 || p[0] < -0.03 || (guise.hair && p[1] > 0.955) || (has("hat") && p[1] > 0.97) || ((has("scarf") || has("jumper")) && p[1] < 0.735)) continue;
          const away: V = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2] * s];
          plant(p, normal(p), add(unit(away), [0, -0.25, 0]), len * (0.85 + chance() * 0.35), 0.0165, lift + ruffled * 0.3 * chance(), -0.12, 11);
        }
  if (guise.hair)
    // Combed straight back from the brow, all of it, with something in it to keep it there. It goes round the ears.
    for (let r = 0; r < 13; r++)
      for (let i = -9; i <= 9; i++) {
        const over = lerp(0.98, 2.95, r / 12);
        const side = ((i + (r % 2) * 0.5) / 9) * 0.98;
        const p = skinAt([0.064, crown, 0], unit([Math.cos(over) * Math.cos(side), Math.sin(over) * Math.cos(side), Math.sin(side)]));
        if (fromEye(p) < dish - 0.034 || p[1] < 0.84 || (p[0] > 0 && Math.abs(p[2]) > 0.088)) continue;
        const n = normal(p);
        const front = 1 - clamp(r / 3);
        plant(add(p, n, 0.014 + 0.016 * front), n, [-1, -0.25 * clamp((over - 1.6) / 1.2), Math.sin(side) * 0.12], 0.115 + chance() * 0.02, 0.021, 0.03 + 0.13 * front, -0.36, 13);
      }
  return new Float32Array(out);
}

type Extra = "owl" | "raptor" | "ears" | "scruff" | "glasses" | "scarf" | "jumper" | "hat";
type Mesh = { v: number[]; i: number[] };
const EXTRAS: Record<Extra, (into: Mesh) => void> = {
  owl(m) {
    const all: Sdf = (x, y, z) => Math.min(OWL(x, y, z), WING(x, y, Math.abs(z)));
    skin(m, OWL, [-0.44, 0.01, -0.3], [0.35, 1.05, 0.3], 0.0195, PART.body, all);
    skin(m, HOOK, [0.14, 0.73, -0.05], [0.29, 0.89, 0.05], 0.0055, PART.upper, () => 1);
    skin(m, CHIN, [0.13, 0.75, -0.04], [0.25, 0.83, 0.04], 0.0055, PART.lower, () => 1);
  },
  raptor(m) {
    const it: Sdf = (x, y, z) => blend(RAPTOR(x, y, z), BROW(x, y, z), 0.02);
    const all: Sdf = (x, y, z) => Math.min(it(x, y, z), WING(x, y, Math.abs(z)));
    skin(m, it, [-0.42, 0.01, -0.3], [0.35, 1.05, 0.3], 0.0155, PART.body, all);
    skin(m, TALON, [0.1, 0.72, -0.06], [0.34, 0.9, 0.06], 0.0055, PART.upper, () => 1);
    skin(m, UNDERBILL, [0.11, 0.74, -0.04], [0.3, 0.84, 0.04], 0.0055, PART.lower, () => 1);
  },
  hat: (m) => skin(m, HAT, [-0.27, 0.85, -0.33], [0.36, 1.35, 0.33], 0.012, PART.hat, HAT),
  ears: (m) => skin(m, EARS, [-0.1, 0.86, -0.24], [0.17, 1.16, 0.24], 0.0075, PART.tuft, () => 1),
  scruff: (m) => skin(m, SCRUFF, [-0.21, 0.74, -0.24], [0.22, 1.12, 0.24], 0.0075, PART.tuft, () => 1),
  glasses: (m) => skin(m, SPECS, [-0.03, 0.74, -0.22], [0.29, 0.96, 0.22], 0.006, PART.specs, () => 1),
  scarf(m) {
    const open: Sdf = (x, y, z) => Math.min(OWL(x, y, z) - 0.03, LOOP(x, y, z));
    skin(m, LOOP, [-0.2, 0.52, -0.26], [0.33, 0.82, 0.26], 0.0125, PART.loop, open);
    skin(m, END, [0.02, 0.28, -0.03], [0.36, 0.7, 0.24], 0.0095, PART.end, open);
  },
  jumper: (m) => skin(m, KNIT, [-0.36, 0.18, -0.31], [0.36, 0.8, 0.31], 0.0145, PART.knit, KNIT),
};

/** What can be asked for, and it's all sums: no canvas, no page. So it can be done somewhere else. */
export type BirdAsk = { kind: "base" } | { kind: "extra"; name: Extra } | { kind: "coat"; guise: Guise };
type Base = { v: Float32Array; i: Uint32Array; skull: number; mouth: number; shut: number };
type Piece = { v: Float32Array; i: Uint32Array };
function base(): Base {
  // The parts that keep their shape.
  const mesh = { v: [] as number[], i: [] as number[] };
  const wings: Sdf = (x, y, z) => WING(x, y, Math.abs(z));
  const all: Sdf = (x, y, z) => Math.min(BODY(x, y, z), wings(x, y, z));
  skin(mesh, BODY, [-0.44, 0.04, -0.29], [0.33, 1.02, 0.29], 0.0195, PART.body, all);
  const skull = mesh.i.length;
  for (const side of [1, -1]) {
    const c: V = [EYE[0], EYE[1], EYE[2] * side];
    ball(mesh, c, EYE_R, PART.eye);
    ball(mesh, c, EYE_R * 1.085, PART.lid);
  }
  const mouth = mesh.i.length;
  skin(mesh, UPPER, [0.13, 0.74, -0.05], [0.3, 0.86, 0.05], 0.0055, PART.upper, () => 1);
  skin(mesh, LOWER, [0.13, 0.74, -0.04], [0.28, 0.83, 0.04], 0.0055, PART.lower, () => 1);
  skin(mesh, CERE, [0.16, 0.79, -0.05], [0.26, 0.87, 0.05], 0.0055, PART.cere, () => 1);
  const shut = mesh.i.length;
  skin(mesh, WING, [-0.62, 0.06, -0.03], [0.2, 0.6, 0.33], 0.0135, PART.wing, all);
  const from = mesh.i.slice(shut);
  // The other wing is the same one in a mirror.
  const first = Math.min(...[from.reduce((a, b) => Math.min(a, b), 1e9)]);
  const count = mesh.v.length / STRIDE - first;
  for (let k = 0; k < count; k++) {
    const o = (first + k) * STRIDE;
    const c = mesh.v.slice(o, o + STRIDE);
    c[2] *= -1;
    c[5] *= -1;
    c[8] *= -1;
    mesh.v.push(...c);
  }
  for (let k = 0; k < from.length; k += 3) mesh.i.push(from[k] + count, from[k + 2] + count, from[k + 1] + count);
  return { v: new Float32Array(mesh.v), i: new Uint32Array(mesh.i), skull, mouth, shut };
}
export function makePart(ask: BirdAsk): Base | Piece | Float32Array {
  if (ask.kind === "base") return base();
  if (ask.kind === "coat") return fledge(ask.guise);
  const made = { v: [] as number[], i: [] as number[] };
  EXTRAS[ask.name](made);
  return { v: new Float32Array(made.v), i: new Uint32Array(made.i) };
}
type Hired = <T>(ask: BirdAsk, rank?: number) => Promise<T>;
let hired: Hired | null = null;
/** Somebody else to do the sums. Until they're done, there's no bird, but nothing's held up either. */
export const hireForBirds = (who: Hired) => void (hired = who);
const parts = new Map<string, unknown>();
/** One of them, or null if it's on its way. */
function part<T>(ask: BirdAsk): T | null {
  const key = JSON.stringify(ask);
  if (parts.has(key)) return parts.get(key) as T | null;
  if (!hired) parts.set(key, makePart(ask));
  else {
    parts.set(key, null);
    hired<T>(ask).then(
      (out) => parts.set(key, out),
      // It couldn't be done there, so it's done here.
      () => parts.set(key, makePart(ask)),
    );
  }
  return parts.get(key) as T | null;
}

/** The studio's lamps take a while to warm up: seconds, the first time a browser sees them. Nobody waits for that. */
function rig() {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  // Asked for before anything's linked: only the ones linked after it can be checked on without waiting.
  const quick = gl.getExtension("KHR_parallel_shader_compile");

  const program = (vs: string, fs: string) => {
    const p = gl.createProgram();
    for (const [kind, text] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const s = gl.createShader(kind)!;
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    const names = new Map<string, WebGLUniformLocation | null>();
    return { p, at: (name: string) => (names.has(name) ? names.get(name)! : (names.set(name, gl.getUniformLocation(p, name)), names.get(name)!)) };
  };
  const clay = program(CLAY, PAINT_CLAY);
  const blade = program(BLADE, PAINT_BLADE);

  const since = performance.now();
  let fine = false;
  /** Are they lit yet? Asking too early is what stops the page, so it only asks if it can without. */
  const lit = () => {
    if (fine) return true;
    if (hired) {
      if (quick ? [clay, blade].some(({ p }) => !gl.getProgramParameter(p, quick.COMPLETION_STATUS_KHR)) : performance.now() - since < 400) return false;
    }
    for (const { p } of [clay, blade])
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) || gl.getAttachedShaders(p)!.map((s) => gl.getShaderInfoLog(s)).join("\n"));
    return (fine = true);
  };
  return { canvas, gl, clay, blade, lit };
}

function build({ canvas, gl, clay, blade }: NonNullable<ReturnType<typeof rig>>, mesh: Base) {
  const { skull, mouth, shut } = mesh;
  const clayVao = gl.createVertexArray();
  const store = (mesh: Piece) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, mesh.v, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.i, gl.STATIC_DRAW);
    [3, 3, 3, 2].forEach((n, k) => {
      gl.enableVertexAttribArray(k);
      gl.vertexAttribPointer(k, n, gl.FLOAT, false, STRIDE * 4, k * 12);
    });
  };
  gl.bindVertexArray(clayVao);
  store(mesh);

  /** The odd pieces, each made the first time a bird needs it, and kept. */
  const wardrobe = new Map<Extra, { vao: WebGLVertexArrayObject; count: number }>();
  const fetch_ = (name: Extra) => {
    let it = wardrobe.get(name);
    if (!it) {
      const made = part<Piece>({ kind: "extra", name });
      if (!made) return null;
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      store(made);
      gl.bindVertexArray(null);
      wardrobe.set(name, (it = { vao, count: made.i.length }));
    }
    return it;
  };

  // The one blade everything else is made of.
  const bladeVao = gl.createVertexArray();
  gl.bindVertexArray(bladeVao);
  const grid: number[] = [];
  const quads: number[] = [];
  for (let j = 0; j <= ALONG; j++) for (let i = 0; i <= AROUND; i++) grid.push(0.5 - Math.cos((j / ALONG) * Math.PI) / 2, (i / AROUND) * Math.PI * 2);
  for (let j = 0; j < ALONG; j++)
    for (let i = 0; i < AROUND; i++) {
      const a = j * (AROUND + 1) + i;
      quads.push(a, a + 1, a + AROUND + 2, a, a + AROUND + 2, a + AROUND + 1);
    }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(grid), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(quads), gl.STATIC_DRAW);
  const each = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, each);
  gl.bufferData(gl.ARRAY_BUFFER, MOST * 64, gl.DYNAMIC_DRAW);
  for (let k = 0; k < 4; k++) {
    gl.enableVertexAttribArray(k + 1);
    gl.vertexAttribPointer(k + 1, 4, gl.FLOAT, false, 64, k * 16);
    gl.vertexAttribDivisor(k + 1, 1);
  }
  gl.bindVertexArray(null);

  /** A coat, with a plainer blade than the wings get, since there are hundreds. It never changes, so it's only sent once. */
  const coats = new WeakMap<Guise, { vao: WebGLVertexArrayObject; count: number; quads: number }>();
  const coat = (guise: Guise) => {
    let it = coats.get(guise);
    if (!it) {
      const laid = part<Float32Array>({ kind: "coat", guise });
      if (!laid) return null;
      const [round, long] = [8, 6];
      const at: number[] = [];
      const faces: number[] = [];
      for (let j = 0; j <= long; j++) for (let i = 0; i <= round; i++) at.push(0.5 - Math.cos((j / long) * Math.PI) / 2, (i / round) * Math.PI * 2);
      for (let j = 0; j < long; j++)
        for (let i = 0; i < round; i++) {
          const a = j * (round + 1) + i;
          faces.push(a, a + 1, a + round + 2, a, a + round + 2, a + round + 1);
        }
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(at), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(faces), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, laid, gl.STATIC_DRAW);
      for (let k = 0; k < 4; k++) {
        gl.enableVertexAttribArray(k + 1);
        gl.vertexAttribPointer(k + 1, 4, gl.FLOAT, false, 64, k * 16);
        gl.vertexAttribDivisor(k + 1, 1);
      }
      gl.bindVertexArray(null);
      coats.set(guise, (it = { vao, count: laid.length / 16, quads: faces.length }));
    }
    return it;
  };

  const map = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  const dark = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, dark);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
  gl.drawBuffers([gl.NONE]);
  gl.enable(gl.DEPTH_TEST);

  return { canvas, gl, clay, blade, clayVao, bladeVao, each, dark, map, fetch: fetch_, coat, skull, mouth, shut, every: mesh.i.length, quads: quads.length, blades: new Float32Array(MOST * 16) };
}

let studio: ReturnType<typeof build> | undefined;
let lamps: ReturnType<typeof rig> | undefined;
let opening = 0;
/** Even asking for the studio can take a second or two, in a browser that's only just started. So the page is let on first. */
const early = () => {
  if (!hired) return false;
  if (!opening) {
    opening = 1;
    const go = () => window.setTimeout(() => (opening = 2), 30);
    const late = window.setTimeout(go, 1500);
    try {
      new PerformanceObserver((l, o) => {
        if (!l.getEntries().some((e) => e.name === "first-contentful-paint")) return;
        o.disconnect();
        clearTimeout(late);
        go();
      }).observe({ type: "paint", buffered: true });
    } catch {
      go();
    }
  }
  return opening < 2;
};
/** The studio, or null if there isn't one, or if it isn't ready. */
function open() {
  if (lamps?.gl.isContextLost()) lamps = studio = undefined;
  if (studio) return studio;
  if (early()) return null;
  lamps ??= rig();
  const mesh = lamps && part<Base>({ kind: "base" });
  if (!lamps || !mesh || !lamps.lit()) return null;
  return (studio = build(lamps, mesh));
}

/** Where the key light sees the bird from. */
const LAMP = (() => {
  const z = unit([0.34, 0.86, 0.62]);
  const x = unit(cross([0, 1, 0], z));
  const y = cross(z, x);
  const c: V = [0, 0.5, 0];
  const r = 1.05;
  const row = (a: V, k: number) => [a[0] * k, a[1] * k, a[2] * k, -(a[0] * c[0] + a[1] * c[1] + a[2] * c[2]) * k];
  const m = [row(x, 1 / r), row(y, 1 / r), row(z, -1 / 1.6), [0, 0, 0, 1]];
  return new Float32Array([0, 1, 2, 3].flatMap((k) => m.map((v) => v[k])));
})();

const linear = (hex: string) => [1, 3, 5].map((k) => (parseInt(hex.slice(k, k + 2), 16) / 255) ** 2.2);
const inks = new WeakMap<Plumage, Float32Array>();
const KIND = { quill: 0, short: 1, covert: 2, arm: 3, tail: 4, foot: 5, claw: 6, down: 7, greater: 8, under: 9, shoulder: 10 } as const;

const ease = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));

/** How far out from the middle a shut wing lies, over a point on the bird's side. */
function flank(x: number, y: number) {
  const out = 0.236 - 0.62 * Math.max(0, -0.02 - x) ** 1.35 - 0.35 * Math.max(0, x - 0.03) - 0.9 * Math.max(0, y - 0.4) ** 1.2 - 0.5 * Math.max(0, 0.27 - y) ** 1.3;
  const deep = clamp(-DROP(x, y, 0) / 0.13);
  return Math.max(out, 0.02) + 0.046 * Math.sqrt(1 - (1 - deep) ** 2);
}
interface Lie {
  root: V;
  dir: V;
  up: V;
  curve: number;
  slim: number;
}
/**
 * A feather lying shut: from one point on the bird's side, toward another, bent to follow it. It starts down in the flesh
 * and comes out from there. `high` is how much is under it, and `roll` tucks one edge of it below its neighbour, like a tile.
 */
function lie(x: number, y: number, dx: number, dy: number, len: number, high: number, slim = 1, roll = 0.17): Lie {
  const d = Math.hypot(dx, dy);
  const at = (t: number, lift: number): V => {
    const px = x + (dx / d) * t;
    const py = y + (dy / d) * t;
    return [px, py, flank(px, py) + lift];
  };
  const root = at(0, high - 0.026);
  const near = at(len * 0.4, high);
  const tip = at(len, Math.max(0.002, high - 0.003));
  const e = 0.03;
  const [mx, my] = [x + (dx / d) * len * 0.6, y + (dy / d) * len * 0.6];
  const slope: V = unit([-(flank(mx + e, my) - flank(mx - e, my)) / (2 * e), -(flank(mx, my + e) - flank(mx, my - e)) / (2 * e), 1]);
  const dir = unit([near[0] - root[0], near[1] - root[1], near[2] - root[2]]);
  const flat = unit(cross(cross(dir, slope), dir));
  const low = cross(flat, dir);
  const up = unit([0, 1, 2].map((i) => flat[i] * Math.cos(roll) - low[i] * Math.sin(roll)) as V);
  const go: V = [tip[0] - root[0] - dir[0] * len, tip[1] - root[1] - dir[1] * len, tip[2] - root[2] - dir[2] * len];
  return { root, dir, up, curve: clamp((go[0] * up[0] + go[1] * up[1] + go[2] * up[2]) / len, -0.35, 0.3), slim };
}
/** Every feather in a shut wing, and where it lies. The bones are folded in a Z under them: elbow at the back, wrist at the front, and the hand pointing at the tail. */
const SHUT = (() => {
  const elbow = [0.0, 0.545];
  const wrist = [0.105, 0.35];
  const on = (u: number, off = 0) => [lerp(elbow[0], wrist[0], u) + off * 0.9, lerp(elbow[1], wrist[1], u) + off * 0.45] as const;
  return {
    primary: row(8, (u) => lie(lerp(0.05, -0.07, u), lerp(0.325, 0.284, u), -0.965, lerp(-0.3, -0.25, u), PRIMARY(u), 0.003 - u * 0.002, 0.9, 0.05)),
    cover: row(7, (u) => lie(lerp(0.07, -0.05, u), lerp(0.33, 0.292, u), -0.95, -0.31, 0.19, 0.005 - u * 0.002, 0.8, 0.05)),
    secondary: row(9, (u) => lie(...on(u), lerp(-0.82, -0.94, u), lerp(-0.57, -0.33, u), lerp(0.35, 0.37, u), 0.0085, lerp(1, 0.72, u))),
    tertial: row(3, (u) => lie(lerp(-0.02, 0.0, u), lerp(0.55, 0.545, u), -0.8, lerp(-0.62, -0.58, u), TERTIAL(u), 0.011)),
    greater: row(9, (u) => lie(...on(u, 0.004), lerp(-0.83, -0.93, u), lerp(-0.55, -0.35, u), lerp(0.215, 0.235, u), 0.014, lerp(1, 0.78, u))),
    median: row(8, (u) => lie(...on(u, 0.024), lerp(-0.85, -0.92, u), lerp(-0.52, -0.37, u), 0.155, 0.0175, lerp(1, 0.85, u))),
    lesser: row(7, (u) => lie(...on(lerp(0.0, 0.96, u), 0.05), lerp(-0.87, -0.92, u), lerp(-0.5, -0.36, u), 0.115, 0.0195)),
    alula: row(2, (u) => lie(0.09 - u * 0.02, 0.34, -0.95, -0.3, 0.12, 0.002, 0.8, 0.05)),
    shoulder: row(5, (u) => lie(lerp(0.075, -0.03, u), lerp(0.54, 0.575, u), lerp(-0.85, -0.8, u), lerp(-0.42, -0.6, u), 0.16, 0.0195)),
  };
})();

/** Lays out every feather, leg and toe for a set of poses. The first is the bird; the rest are only where its wings have been. Returns how many there are for the first, and in all. */
function lay(out: Float32Array, poses: Pose[], train = 0, socks = false, talons = false): [number, number] {
  const k = poses[0];
  let n = 0;
  let shot = 1;
  let id = 0;
  const put = (root: V, dir: V, len: number, side: V, w: number, thick: number, kind: number, curve: number, room = 0, round = 0) => {
    if (n < MOST) out.set([...root, len, ...dir, w, ...side, thick, kind + id, curve, room ? 0 : shot, round], n++ * 16);
  };
  /** A round piece from one place to another. */
  const limb = (a: V, b: V, r: number, taper: number, kind: number, room = 0, flat = 1) => {
    const d: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const dir = unit(d);
    const side = unit(Math.abs(dir[2]) > 0.9 ? cross(dir, [0, 1, 0]) : cross(dir, [0, 0, 1]));
    put(add(a, dir, -r * 0.8), dir, Math.hypot(...d) + r * 1.6, side, r, r * flat, kind, taper, room, 1);
  };

  // The tail: seven feathers, a deck of cards that opens. And the short ones that tuck it in, above and below.
  const fan = (i: number, a: number, x: number, lift: number, len: number, w: number, kind: number, curve: number, tent = 0) => {
    const slope = 0.36 + k.drop * (kind === KIND.tail ? 1 : 0.6);
    const back: V = [-Math.cos(slope), -Math.sin(slope), 0];
    const up: V = [-Math.sin(slope), Math.cos(slope), 0];
    const dir = unit([back[0] * Math.cos(a), back[1] * Math.cos(a), Math.sin(a)]);
    put(add([x, 0.235, i * 0.02], up, lift), dir, len, tent ? unit(add(cross(dir, up), up, tent)) : unit(cross(dir, up)), w, 0.0095, kind, curve);
  };
  for (let i = -3; i <= 3; i++) {
    id = (i + 4) / 9;
    fan(i, i * lerp(0.045, 0.23, k.fan) + k.wag, -0.25, 0.016 - Math.abs(i) * 0.006, 0.4 - Math.abs(i) * 0.01, lerp(0.054, 0.07, k.fan), KIND.tail, -0.03);
  }
  // A train, for those that have one. Four pairs, each shorter than the last, and a spray of threads on either side.
  if (train) {
    // Turned away, it hangs toward you, and there's only so much room down there.
    const grown = train * clamp((k.size - 0.5) * 2.4, 0.08, 1) * (1 - 0.2 * Math.max(0, -Math.sin(k.heading)) - 0.35 * clamp(k.drop));
    const blow = Math.sin(k.air * 0.21) * 0.05 * k.gust;
    for (let i = 0; i < 8; i++) {
      const pair = i >> 1;
      const s = i % 2 ? 1 : -1;
      id = 0.08 + i * 0.11;
      fan(s * (0.3 + pair * 0.5), s * (0.018 + pair * lerp(0.036, 0.13, k.fan)) + k.wag * 1.25, -0.24, 0.03 - pair * 0.006, 0.28 + grown * [0.76, 0.63, 0.48, 0.34][pair], [0.05, 0.043, 0.038, 0.034][pair], KIND.tail, -0.2 - pair * 0.02 + k.sway * 0.14 + blow, s * lerp(1.1, 0.35, k.fan));
    }
    for (let i = 0; i < 10; i++) {
      const s = i % 2 ? 1 : -1;
      const u = (i >> 1) / 4;
      id = 0.04 + i * 0.09;
      fan(s * (0.6 + u), s * (0.05 + u * lerp(0.13, 0.42, k.fan)) + k.wag * 1.5, -0.24, 0.012, 0.3 + grown * (0.46 + 0.36 * Math.abs(Math.sin(i * 2.4))), 0.0085, KIND.tail, -0.17 - 0.16 * Math.abs(Math.sin(i * 1.7)) + k.sway * 0.24 + blow * 2);
    }
  }
  for (let i = -2; i <= 2; i++) {
    id = (i + 3) / 7;
    fan(i * 1.4, i * lerp(0.1, 0.24, k.fan) + k.wag * 0.7, -0.24, 0.031 - Math.abs(i) * 0.011, 0.2, 0.05, KIND.shoulder, -0.05);
  }
  id = 0;

  // Legs, next, since they're only drawn once.
  legs(k, put, limb, socks, talons);

  let first = 0;
  poses.forEach((k, j) => {
    for (const s of [1, -1]) {
      shot = s * (j + 2);
      wing(k, s);
    }
    if (!j) first = n;
  });
  return [first, n];

  /** One wing, shut or open or anywhere between. They're the same feathers either way. */
  function wing(k: Pose, s: number) {
    const wide = s > 0 ? k.open * (1 - Math.max(0, -k.lop)) : k.open * (1 - Math.max(0, k.lop));
    // It lifts off the body, then the elbow and the wrist unfold together, as they have to: one tendon runs past both.
    // Last, the long feathers open like a hand of cards. Shutting, it's all the other way round.
    const down = 1 - ease(wide / 0.85);
    const reachOut = ease(seg(wide, 0.05, 0.97)) * (1 - k.flex * 0.6 * ease(seg(wide, 0.3, 0.8)));
    const folded = 1 - reachOut;
    const S: V = [0.03, lerp(0.455, 0.45, down), s * lerp(0.135, 0.2, down)];
    const reach = (lift: number): V => [0, Math.sin(lift), s * Math.cos(lift)];
    /** A direction in the plane of the wing: 0 is straight out along it, a quarter turn is straight back. */
    const way = (a: V, turn: number): V => unit([-Math.sin(turn), a[1] * Math.cos(turn), a[2] * Math.cos(turn)]);
    const top = (a: V): V => [0, a[2] * s, -a[1] * s];
    const armOut = reach(lerp(k.arm, -1.36, down));
    const handLift = lerp(k.hand, -1.4, down);
    const handOut = reach(handLift);
    const N1 = top(armOut);
    const N2 = top(handOut);
    const turnHand = lerp(0.14 + k.sweep * 1.4, 1.22, folded);
    const E = add(S, way(armOut, lerp(0.3 + k.sweep, 2.8, folded)), 0.09);
    const fore = way(armOut, lerp(-0.2 + k.sweep, -0.46, folded));
    const W = add(E, fore, 0.215);
    const handDir = way(handOut, turnHand);
    const H = add(W, handDir, 0.17);
    // On the way down the air bends the long ones up. On the way back it goes between them: each one turns on its shaft, like a blind.
    const lag = clamp(k.hand - k.arm - 0.06, -1.1, 1.1) * wide * (1 - k.flex * 0.4);
    const press = clamp(lag, 0, 1);
    const blind = clamp(-lag * 1.15, 0, 0.85) * reachOut;
    const loose = k.puff * down;

    let c = s > 0 ? 0 : 50;
    /** One feather: where it is on the open wing, and where it lies on the shut one. It leaves the body when the wing's a little way out. */
    const long = talons ? 1.24 : 1;
    const plume = (root: V, dir: V, N: V, len: number, w: number, kind: number, curve: number, shut?: Lie, late = 0) => {
      id = ((++c * 0.618) % 1) * 0.96;
      let up = N;
      if (shut) {
        const t = 1 - ease(seg(wide, 0.02 + late * 0.06, 0.4 + late * 0.12));
        if (t > 0) {
          const flip = (v: V): V => [v[0], v[1], v[2] * s];
          const off = add(flip(shut.root), flip(shut.up), loose * 0.012);
          root = between(root, [off[0], off[1], off[2] + s * k.puff * 0.036], t);
          dir = unit(between(dir, unit(add(flip(shut.dir), flip(shut.up), loose * 0.1)), t));
          up = unit(between(N, flip(shut.up), t));
          curve = lerp(curve, shut.curve, t);
          w *= lerp(1, shut.slim, t);
        }
      }
      put(root, dir, len * (kind < 2 ? long : 1), unit(cross(dir, up)), w, 0.0055, kind, curve);
    };
    const shiver = (i: number) => Math.sin(k.air * 1.7 + i * 2.3) * 0.6 + Math.sin(k.air * 2.9 + i * 1.1) * 0.4;

    // The hand: eight long ones. Each trails the one inside it, so a beat runs out along the wing to the tip.
    SHUT.primary.forEach((shut, i, all) => {
      const u = i / (all.length - 1);
      const lift = lerp(k.hand + lag * 0.44 * u * u, -1.4, down);
      const out_ = reach(lift);
      const fanned = ease(seg(reachOut, 0.12 + 0.14 * u, 0.74 + 0.26 * u));
      const turn = turnHand + lerp(0.03, lerp(1.0, -0.06, u ** 0.88), fanned) * (1 + k.fan * 0.06 * fanned) + shiver(i) * k.gust * 0.018;
      const dir = way(out_, turn);
      const N = top(out_);
      const twist = (blind * lerp(0.45, 1, u) + shiver(i + 5) * k.gust * 0.1) * fanned;
      const lead = cross(N, dir);
      const up = unit(add([N[0] * Math.cos(twist), N[1] * Math.cos(twist), N[2] * Math.cos(twist)], lead, Math.sin(twist) * s));
      const root = add(add(W, handDir, 0.17 * lerp(0.02, 1, u)), N2, 0.002 + i * 0.0014);
      plume(root, dir, up, PRIMARY(u), lerp(0.05, 0.041, u), KIND.quill, (press * 0.24 - blind * 0.1) * lerp(0.4, 1.15, u) - 0.035 + shiver(i) * k.gust * 0.02 * u, shut, u);
    });
    SHUT.cover.forEach((shut, i, all) => {
      const u = i / (all.length - 1);
      const turn = turnHand + lerp(0.03, lerp(0.98, 0, u), reachOut);
      plume(add(add(W, handDir, 0.17 * u), N2, 0.015), way(handOut, turn), N2, 0.19, 0.043, KIND.covert, -0.06, shut, u * 0.6);
    });
    SHUT.alula.forEach((shut, i) => {
      // The thumb. It comes up when it's landing, and keeps the air on the wing.
      const up = reach(handLift + 0.1 + k.fan * 0.3);
      plume(add(W, N2, 0.02), way(up, turnHand + 0.2 + i * 0.16), top(up), 0.12, 0.026, KIND.covert, 0, shut);
    });

    // The forearm: the ones that hold it up.
    const along = (u: number, lift: number, ahead = 0): V => add(add(add(E, fore, 0.215 * u), N1, lift), [1, 0, 0], ahead * reachOut);
    const trail = (u: number, a: number, b: number) => way(armOut, lerp(lerp(a, b, u) + k.sweep * 0.5, 1.17, folded));
    SHUT.secondary.forEach((shut, i, all) => {
      const u = i / (all.length - 1);
      plume(along(u, i * 0.0014), trail(u, 1.62, 1.22), N1, 0.36, 0.054, KIND.short, press * 0.07 - 0.05 + shiver(i + 9) * k.gust * 0.012, shut);
    });
    SHUT.greater.forEach((shut, i, all) => {
      const u = i / (all.length - 1);
      plume(along(u, 0.013, 0.004), trail(u, 1.6, 1.24), N1, 0.222, 0.046, KIND.greater, -0.07, shut);
    });
    SHUT.median.forEach((shut, i, all) => {
      const u = i / (all.length - 1);
      plume(along(u, 0.02, 0.012), trail(u, 1.58, 1.26), N1, 0.15, 0.042, KIND.covert, -0.08, shut);
    });
    SHUT.lesser.forEach((shut, i, all) => {
      const u = i / (all.length - 1);
      plume(along(lerp(-0.1, 1, u), 0.022, 0.024), trail(u, 1.56, 1.28), N1, 0.105, 0.04, KIND.covert, -0.14, shut);
    });
    // And the ones that join it to the body: from the upper arm, and from the shoulder down over the top of them all.
    SHUT.tertial.forEach((shut, i) => {
      const u = i / 2;
      plume(add(between(E, S, u), N1, 0.004 + i * 0.002), way(armOut, lerp(1.6, 1.74, u)), N1, TERTIAL(u), 0.056, KIND.short, -0.07, shut);
    });
    SHUT.shoulder.forEach((shut, i, all) => {
      const u = i / (all.length - 1);
      const over = reach(lerp(lerp(k.arm, 0.35, 0.5), -1.36, down));
      plume([lerp(0.085, -0.075, u), lerp(0.5, 0.485, u), s * 0.135], way(over, lerp(0.75, 1.3, u)), top(over), 0.17, 0.05, KIND.shoulder, -0.12, shut);
    });

    if (wide > 0.06) {
      // Underneath: small pale ones up to the front edge, and the soft ones in the armpit that close the gap.
      const in_ = ease(seg(wide, 0.06, 0.3));
      for (let i = 0; i < 7; i++) plume(along(i / 6, -0.008, 0), trail(i / 6, 1.6, 1.24), N1, 0.21 * in_, 0.048, KIND.under, 0.03);
      for (let i = 0; i < 6; i++) plume(along(i / 5, -0.015, 0.014), trail(i / 5, 1.56, 1.26), N1, 0.125 * in_, 0.042, KIND.under, 0.06);
      for (let i = 0; i < 6; i++) plume(add(add(W, handDir, 0.17 * (i / 5)), N2, -0.008), way(handOut, turnHand + lerp(0.98, 0.04, i / 5) * reachOut), N2, 0.17 * in_, 0.042, KIND.under, 0.03);
      for (let i = 0; i < 4; i++) plume(add(add(S, [-1, 0, 0], i * 0.045 - 0.01), N1, -0.022), way(armOut, 0.95 + i * 0.16), N1, 0.2 * in_, 0.056, KIND.under, 0.02);
      // The arm itself, thick and soft along the front.
      const bone = (a: V, b: V, N: V, r: number, taper: number) => {
        const d: V = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
        const dir = unit(d);
        put(a, dir, Math.hypot(...d), unit(cross(dir, N)), r * in_, r * 0.62 * in_, KIND.arm, taper, 0, 1);
      };
      bone(add(S, way(armOut, 0.3), -0.06), add(E, fore, 0.02), N1, 0.044, 0.8);
      bone(add(E, fore, -0.03), add(W, fore, 0.02), N1, 0.036, 0.72);
      bone(add(W, handDir, -0.035), add(H, handDir, 0.05), N2, 0.0265, 0.4);
    }
    id = 0;
  }
}

type Put = (root: V, dir: V, len: number, side: V, w: number, thick: number, kind: number, curve: number, room?: number, round?: number) => void;
type Limb = (a: V, b: V, r: number, taper: number, kind: number, room?: number, flat?: number) => void;
function legs(k: Pose, put: Put, limb: Limb, socks = false, talons = false) {
  // Legs. The hips go with the body; the feet stay where they're put.
  const c = Math.cos(k.pitch);
  const s = Math.sin(k.pitch);
  const inRoom = (p: V): V => {
    const x = (p[0] + 0.02) * (1 - k.stretch * 0.5);
    const y = (p[1] - 0.24) * (1 + k.stretch);
    return [c * x - s * y - 0.02 + k.fwd, s * x + c * y + 0.24 + k.up, p[2]];
  };
  for (const [z, foot] of [
    [1, k.near],
    [-1, k.far],
  ] as const) {
    const hip = inRoom([0.004, 0.15, z * 0.086]);
    const [forward, lift, ankle, curl] = foot;
    // A foot that's off the paper can't be holding it.
    const g = clamp(z > 0 ? k.grip : k.gripFar) * (1 - clamp(lift / 0.03));
    // Holding on, both feet are on the edge itself, side by side along it, with the toes over the front. That's the page's
    // front, whichever way the bird is facing, so it's turned back into the bird's own directions.
    const ch = Math.cos(k.heading - k.edge);
    const sh = Math.sin(k.heading - k.edge);
    const across = (ch >= 0 ? -1 : 1) * z * 0.078;
    const sole: V = [
      lerp(0.006 + forward, ch * across, g),
      0.027 + lift + g * 0.004,
      lerp(z * 0.088, -sh * across, g),
    ];
    // It bends at the hock, backward, the way a bird's leg does. Pulled out straight, it can only get longer.
    const span: V = [sole[0] - hip[0], sole[1] - hip[1], sole[2] - hip[2]];
    const long = Math.hypot(...span);
    const bend = Math.sqrt(Math.max(0, 0.0715 ** 2 - (long / 2) ** 2));
    const down = unit(span);
    const hock = add(add(hip, span, 0.46), unit([down[1], -down[0], 0]), bend);
    // Feathered down to the hock, and scales from there.
    limb(add(hip, down, -0.05), add(hip, down, Math.max(0.03, long * 0.4)), 0.054, 0.5, KIND.down, 1);
    limb(hip, hock, 0.0168, 0.98, KIND.foot, 1);
    if (socks) limb(hock, sole, 0.034, 0.9, KIND.down, 1);
    else limb(hock, sole, 0.0158, 0.84, KIND.foot, 1);
    put(add(sole, [0, 1, 0], -0.012), [0, 1, 0], 0.028, [1, 0, 0], 0.0205, 0.0205, KIND.foot, 1, 1, 1);
    // Three toes forward and one back, three joints in each. Every joint bends a bit more than the one before it.
    const yaw = Math.atan2(ch, sh) * g;
    const spread = 1 + Math.max(0, -curl) * 0.35 - Math.max(0, curl) * 0.3 - g * 0.12;
    for (const [a, len] of [
      [0, 0.116],
      [0.6, 0.1],
      [-0.6, 0.1],
      [Math.PI, 0.064],
    ] as const) {
      const back = a > 2;
      const way = yaw + (back ? a : a * spread);
      const slope = back ? -ankle : ankle;
      const bent = Math.max(0, curl);
      const wide = Math.max(0, -curl);
      const held = back ? [-0.5, -1.2, -1.3, -1.4] : [-0.1, -1.18, -1.52, -1.86];
      const loose = [0.07, -0.21, -0.21, -0.72].map((e, n) => e + slope - bent * (0.28 + n * 0.5) + wide * (0.1 + n * 0.13));
      let from: V = sole;
      let r = talons ? 0.0185 : 0.0148;
      for (const [n, share] of [0.4, 0.33, 0.27, 0].entries()) {
        const e = lerp(loose[n], held[n], g);
        const dir: V = [Math.cos(way) * Math.cos(e), Math.sin(e), Math.sin(way) * Math.cos(e)];
        // The one behind goes down the back of the paper, where you can't see it.
        const to = add(from, dir, n < 3 ? len * share * (back ? 1 - g * 0.55 : 1) * (talons ? 1.1 : 1) : talons ? 0.046 : 0.03);
        limb(from, to, n < 3 ? (socks ? r * 1.6 : r) : talons ? 0.0115 : 0.0088, n < 3 ? 0.8 : 0.16, n < 3 ? (socks ? KIND.down : KIND.foot) : KIND.claw, 1);
        from = to;
        r *= 0.93;
      }
    }
  }
}

/** A bit of down that's come loose: where it is, in pixels, and what's left of it. */
export interface Fluff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  /** How far round it's turned, how fast, and where it is in its sway. */
  a: number;
  spin: number;
  sway: number;
  t: number;
  long: number;
  /** It isn't down at all, it's a spark: how hot it set off. At nothing, it's ash. */
  hot?: number;
}
/** Down, on the air: a tuft of hairs from one short quill, each going its own way. `at` turns its place into the canvas's. */
export function drawFluff(ctx: CanvasRenderingContext2D, plumage: Plumage, fluff: Fluff[], at: (f: Fluff) => [number, number], scale: number) {
  for (const f of fluff) {
    const [x, y] = at(f);
    ctx.save();
    ctx.translate(x, y);
    if (f.hot !== undefined) {
      // Yellow, then red, then a grey flake. It twinkles because it's turning over.
      const age = f.t / f.long;
      const heat = clamp(f.hot * (1 - age * 1.5));
      const r = scale * f.size * (0.34 + 0.2 * heat);
      const seen = Math.min(1, f.t / 60) * Math.min(1, (1 - age) * 3) * (0.72 + 0.28 * Math.sin(f.sway * 5));
      if (heat > 0.02) {
        const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 3.4);
        glow.addColorStop(0, `rgba(255,${Math.round(110 + 90 * heat)},40,${(0.6 * heat * seen).toFixed(3)})`);
        glow.addColorStop(1, "rgba(255,70,10,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(-r * 3.4, -r * 3.4, r * 6.8, r * 6.8);
      }
      ctx.rotate(f.a);
      ctx.globalAlpha = seen;
      ctx.fillStyle = `rgb(${Math.round(lerp(112, 255, clamp(heat * 3)))},${Math.round(lerp(104, 232, heat))},${Math.round(lerp(100, 150, heat * heat))})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * (0.3 + 0.5 * Math.abs(Math.cos(f.sway * 1.7))), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      continue;
    }
    ctx.rotate(f.a + Math.sin(f.sway) * 0.7);
    // Seen edge on, then flat, as it turns over.
    ctx.scale(scale * f.size, scale * f.size * (0.62 + 0.38 * Math.cos(f.sway * 0.8)));
    const seen = Math.min(1, f.t / 90) * Math.min(1, (1 - f.t / f.long) * 2.6);
    ctx.lineCap = "round";
    // Its shade, then the hairs, darker ones under paler.
    ctx.globalAlpha = seen * 0.38;
    const soft = ctx.createRadialGradient(0.1, 0, 0, 0.1, 0, 0.85);
    soft.addColorStop(0, plumage.body);
    soft.addColorStop(1, plumage.body + "00");
    ctx.fillStyle = soft;
    ctx.fillRect(-0.9, -0.9, 1.9, 1.8);
    for (const [colour, wide, from] of [
      [plumage.body, 0.022, 0],
      [plumage.under, 0.034, 0.5],
    ] as const) {
      ctx.globalAlpha = seen * (from ? 0.8 : 0.5);
      ctx.strokeStyle = colour;
      ctx.lineWidth = wide;
      ctx.beginPath();
      for (let i = 0; i < 34; i++) {
        const v = (i + from) / 34;
        const way = (v - 0.5) * 4.4;
        const stray = Math.sin(i * 7.3 + f.size * 9 + from) * 0.5 + 0.5;
        const long = (0.95 - Math.abs(v - 0.5) * 0.7) * (0.65 + 0.4 * stray);
        const curl = way * 0.3 + (stray - 0.5) * 0.7;
        ctx.moveTo(-0.55, 0);
        ctx.quadraticCurveTo(-0.55 + Math.cos(way) * long * 0.7, Math.sin(way) * long * 0.7, -0.55 + Math.cos(way) * long * 0.75 + Math.cos(way + curl) * long * 0.55, Math.sin(way) * long * 0.75 + Math.sin(way + curl) * long * 0.35);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

/** What's around it. */
export interface Surroundings {
  /** The colour of what it's standing on. Some of it comes up underneath. */
  ground?: string;
  /** How far the light has moved, about -1 to 1. The colours in its neck go with it. */
  drift?: number;
}

/**
 * Renders the bird onto a 2D canvas `size` pixels square: feet at (`x`, `y`), `unit` pixels tall.
 * Hand it several poses and the wings are caught in all of them at once, the way a slow shutter would.
 */
/** What it's made of, besides pigeon. */
const pieces = (guise: Guise) => [guise.owl && "owl", guise.raptor && "raptor", guise.crown, ...(guise.wears ?? [])].filter((x): x is Extra => !!x);
/** Everything a bird needs, or null while some of it's still being made. */
const dressed = (it: NonNullable<ReturnType<typeof open>>, guise?: Guise) => {
  const extras = guise ? pieces(guise).map(it.fetch) : [];
  const coat = guise?.coat ? it.coat(guise) : undefined;
  return coat === null || extras.includes(null) ? null : { extras: extras as Exclude<(typeof extras)[number], null>[], coat };
};
/** The lamps can be a while. What it's going to wear can be made in the meantime. */
const ahead = (guise?: Guise) => {
  if (!guise || !lamps || !hired) return;
  for (const name of pieces(guise)) part({ kind: "extra", name });
  if (guise.coat) part({ kind: "coat", guise });
};
/** Whether the page has had its turn yet. */
export const settledIn = () => !early();
/** Has a bird made before it's needed. They take a moment each. True until it's done. */
export function prepareBird(plumage: Plumage) {
  const it = open();
  if (!it) ahead(plumage.guise);
  return !it || !dressed(it, plumage.guise);
}

/** Draws one. False if it can't yet, and then what was there before is left alone. */
export function drawBird(ctx: CanvasRenderingContext2D, plumage: Plumage, poses: Pose[], size: number, x: number, y: number, unit: number, about: Surroundings = {}) {
  const it = open();
  const guise = plumage.guise;
  const worn = it && dressed(it, guise);
  if (!it) ahead(guise);
  if (!it || !worn) return false;
  const { gl, canvas, clay, blade } = it;
  unit *= (guise?.size ?? 1) * poses[0].size;
  if (guise) {
    const { small = 0, look: [lid, slant] = [0, 0] } = guise;
    // Its own face, on top of whatever it's feeling. It goes when the eyes shut.
    poses = poses.map((p) => ({ ...p, pitch: p.pitch + (guise.raptor ? 0.17 * (1 - 0.8 * p.open) : 0), stretch: p.stretch - 0.17 * small, swell: Math.max(p.swell, 0.8 * small), lid: p.lid + lid * (1 - clamp(p.lid)), slant: p.slant + slant * (1 - clamp(p.lid)) }));
  }
  // Drawn larger than it's shown, so the lashes and the barbs stay fine.
  const over = size > 420 && poses.length < 2 ? 1.5 : 2;
  const px = Math.round(size * over);
  if (canvas.width < px || canvas.height < px) canvas.width = canvas.height = px;
  let ink = inks.get(plumage);
  if (!ink) {
    const k = plumage;
    ink = new Float32Array(63);
    ink.set([k.body, k.belly, k.head, k.neck, k.collar, k.wing, k.bar, k.quill, k.under, k.bill, k.cere, k.white, k.iris, k.lid, k.foot, k.tail ?? k.body, k.guise?.face ?? k.head, k.guise?.rim ?? k.head, ...(k.guise?.cloth ?? [k.bar, k.bar]), k.guise?.hair ?? k.head].flatMap(linear));
    inks.set(plumage, ink);
  }

  const glint = linear(plumage.glint ?? "#000000");
  const bounce = about.ground ? linear(about.ground).map((v, i) => lerp([0.62, 0.5, 0.46][i], v, 0.55)) : [0.62, 0.5, 0.46];

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingQuality = "high";

  const k = poses[0];
  const shots = Math.min(poses.length, SHOTS);
  // Something quick is exposed more than once, and the grain settles down to about what you'd see in a photograph.
  const takes = shots > 2 ? 2 : 1;
  if (takes > 1) ctx.globalCompositeOperation = "lighter";
  ctx.globalAlpha = 1 / takes;
  const [first, n] = lay(it.blades, poses.slice(0, SHOTS), guise?.train, guise?.socks, guise?.raptor);
  gl.bindBuffer(gl.ARRAY_BUFFER, it.each);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, it.blades, 0, n * 16);
  const wide = k.stretch;
  for (const { p, at } of [clay, blade]) {
    gl.useProgram(p);
    gl.uniform4f(at("uHead"), k.turn, k.nod, k.headFwd, k.headUp);
    gl.uniform4f(at("uBody"), k.pitch, wide, k.fwd, k.up);
    gl.uniform4f(at("uMore"), k.heading, k.puff, k.tilt, k.beak);
    gl.uniform1f(at("uRoll"), k.roll);
    gl.uniform4f(at("uWorn"), k.slip, k.prick, k.sway, k.glow);
    gl.uniform1f(at("uAir"), k.air);
    gl.uniform1f(at("uYoung"), clamp((1 - k.size) * 2.2));
    gl.uniform4f(at("uView"), (2 * unit) / size, (2 * unit) / size, (2 * x) / size - 1, 1 - (2 * y) / size);
    gl.uniformMatrix4fv(at("uLight"), false, LAMP);
    gl.uniform3fv(at("uCol"), ink);
    gl.uniform4f(at("uMarks"), plumage.gleam, plumage.sheen ?? 0, plumage.etch ?? 1, plumage.check ?? 0);
    gl.uniform1f(at("uMelt"), plumage.melt ?? 0);
    gl.uniform4f(at("uGlint"), glint[0], glint[1], glint[2], plumage.glint ? 1 : 0);
    gl.uniform3f(at("uGround"), bounce[0], bounce[1], bounce[2]);
    gl.uniform1f(at("uDrift"), (about.drift ?? 0) * 0.35);
    gl.uniform2f(at("uWings"), k.open * (1 - Math.max(0, -k.lop)), k.open * (1 - Math.max(0, k.lop)));
    gl.uniform1f(at("uGust"), k.gust);
    gl.uniform1f(at("uShots"), shots);
    gl.uniform1f(at("uSeed"), Math.floor(k.air * 7) % 97);
    gl.uniform4f(at("uEyes"), k.lid, k.slant, k.smile, k.wink);
    gl.uniform2f(at("uGaze"), k.gazeX, k.gazeY);
    gl.uniform4f(at("uLook"), k.iris, k.cock, k.wet, k.swell);
    gl.uniform2f(at("uLoll"), k.lollX, k.lollY);
    gl.uniform1i(at("uShadow"), 0);
    gl.uniform4f(at("uDish"), ...(guise?.dish ?? ([0, 0, 0, guise?.raptor ? 9 : 0] as const)));
    gl.uniform4f(at("uOwl"), guise?.owl ? 1 : 0, ...(guise?.marks ?? ([0, 0, 0] as const)));
  }
  const { extras, coat } = worn;
  const pass = (dark: number) => {
    gl.useProgram(clay.p);
    gl.uniform1f(clay.at("uPass"), dark);
    gl.bindVertexArray(it.clayVao);
    if (!guise?.owl && !guise?.raptor) gl.drawElements(gl.TRIANGLES, it.every, gl.UNSIGNED_INT, 0);
    else {
      // Its own eyes and wings, and somebody else's head.
      gl.drawElements(gl.TRIANGLES, it.mouth - it.skull, gl.UNSIGNED_INT, it.skull * 4);
      gl.drawElements(gl.TRIANGLES, it.every - it.shut, gl.UNSIGNED_INT, it.shut * 4);
    }
    for (const { vao, count } of extras) {
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
    }
    gl.useProgram(blade.p);
    gl.uniform1f(blade.at("uPass"), dark);
    gl.bindVertexArray(it.bladeVao);
    gl.drawElementsInstanced(gl.TRIANGLES, it.quads, gl.UNSIGNED_SHORT, 0, dark ? first : n);
    // The coat lies too close to cast a shadow that's any different from the body's.
    if (coat && !dark) {
      gl.bindVertexArray(coat.vao);
      gl.drawElementsInstanced(gl.TRIANGLES, coat.quads, gl.UNSIGNED_SHORT, 0, coat.count);
    }
  };
  gl.bindTexture(gl.TEXTURE_2D, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, it.dark);
  gl.viewport(0, 0, SHADOW, SHADOW);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  pass(1);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, it.map);
  gl.viewport(0, canvas.height - px, px, px);
  gl.clearColor(0, 0, 0, 0);
  for (let take = 0; take < takes; take++) {
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(blade.p);
    gl.uniform2f(blade.at("uTake"), take, takes);
    pass(0);
    ctx.drawImage(canvas, 0, 0, px, px, 0, 0, size, size);
  }
  ctx.restore();
  return true;
}
