/** What the page says, for the page and for anything that only reads: search engines, link previews, assistants. No DOM in here, so the build can use it too. */

/** Where the page lives. */
export const HOME = "https://hedwig-at-home.vercel.app";
export const REPO = "https://github.com/dhruxvsharma/hedwig-at-home";
export const INSTALL = "npx shadcn@latest add https://raw.githubusercontent.com/dhruxvsharma/hedwig-at-home/main/public/r/hedwig-at-home.json";

export const ME = {
  name: "Dhruv Sharma",
  handle: "dhruxvsharma",
  job: "Design engineer",
  about: "Design engineer, and a UX and interaction design student. Makes buttons and small interfaces that behave like real objects.",
  home: "https://dhruxv.framer.website/",
  x: "https://x.com/dhruxvsharma",
  github: "https://github.com/dhruxvsharma",
  linkedin: "https://www.linkedin.com/in/dhruxvsharma/",
  instagram: "https://www.instagram.com/dhruxvsharma/",
};

/** The others. */
export const BUTTONS = {
  pop: { name: "Bubble Wrap", url: "https://bubble-wrap-button.vercel.app", what: "pop the wrap to get to the button" },
  peel: { name: "Tamper Seal", url: "https://tamper-seal-button.vercel.app", what: "peel the security label off first" },
  strike: { name: "Safety Match", url: "https://safety-match.vercel.app", what: "strike a match on it before it works" },
};

export const TITLE = "Hedwig at Home: a React invite button by Dhruv Sharma";
export const ABOUT = "A free, open-source React invite button by Dhruv Sharma. Press it and an owl seals the letter, flies off with it, and comes back with the answer.";
export const UNOFFICIAL = "An unofficial fan project. Not made or endorsed by the people who own Harry Potter.";

export const PROPS: [string, string, string, string][] = [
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

export const CODE = `<HedwigAtHome
  sound
  onSend={() => invite(email)}
  onArrive={(status) => refresh()}
>
  Invite a teammate
</HedwigAtHome>`;

export const NOTES: [string, string][] = [
  ["It has a mind of its own", "It preens, stretches a wing, strolls along the edge, pecks at crumbs, and stands on one leg for no reason. Leave it alone and it nods off."],
  ["And it has moods", "Hover the letter and it can’t keep its feet still. Prod it once and it jumps. Twice and it pecks back. Three times and it turns its back on you. None of that sends the letter."],
  ["Keyboard and screen readers", "It’s a real button. Focus it and the pigeon gets ready to go. What happens to the invite is announced as text."],
  ["Reduced motion", "Nothing flies. The letter goes, the letter comes back, and the pigeon stays to look pleased about it."],
  ["Long waits", "The slip can lie there for days. Set status to sent on load, then accepted when it’s true, and the pigeon flies in."],
  ["Room to fly", "It’s 100px tall and at least 252px wide. Leave about 150px clear above it, for the wings."],
];
