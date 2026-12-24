# Hedwig at Home

**“Can we get Hedwig?” “We have Hedwig at home.” A React button for inviting a teammate, with a pigeon on it.**

[Live demo](https://dhruxvsharma.github.io/hedwig-at-home/) · [Install](#use-it-in-your-project) · [Props](#props) · [Good to know](#good-to-know)

[![Hedwig at Home, a React button by Dhruv Sharma: a pigeon standing on an envelope addressed Invite a teammate](public/og.png)](https://dhruxvsharma.github.io/hedwig-at-home/)

The button is an envelope, addressed and stamped, with a pigeon standing on the edge. Press it and the pigeon does the rest. It kicks off so hard that the envelope turns over underneath it, lands on the card and treads it in, hops up onto the flap and leans until it curls over, and stamps on the wax with both feet. The wax spreads, and the print comes up as it cools. Then it gets a grip and hauls the lot away. It's a big letter for a small bird: it's off the ground, it's sinking, it's got it. It swings out toward you, goes once round to get its bearings, the way homing pigeons do, and leaves over the top of the window. A certificate of posting is left behind while you wait, and one feather. When your teammate says yes, the pigeon flies home, pecks the seal until it cracks in two, peels the flap back by its tip and tugs out a card: *They're in*. If they don't, it turns the letter face up, stamps it *Return to sender*, and is sorry about it.

There are five papers, and a pigeon for each: felted cotton, parchment laid on wires, two pressed in linen and one plain. Each has its own ornament, wax and painting. The paper has real relief: the fibres, the embossing, the letterpress and the torn edge of the card are all lit by the same lamp as the pigeon, and the light moves with your pointer.

And there are five more who'll do an impression, if you ask for them by name with `bird`:

| `bird` | Goes by | Doing |
| --- | --- | --- |
| `snowy` | Almost Hedwig | Snow white, in somebody's round glasses and house scarf. Holds out a leg for the letter, and looks at you over the glasses if you prod it. |
| `scruffy` | Error | A family jumper and a very long flight. Falls asleep on its feet, lands on its face, and faints if you prod it. |
| `tiny` | Pidge | Small, in a big scarf and a talking hat several sizes too large, and beside itself. Hops until the hat comes down over its eyes. |
| `posh` | Malfly | Ear tufts, a green scarf, slicked-back platinum hair, and a low opinion of you. Prod it twice and you've killed it. Stroke it and it'll need to do its hair. |
| `ember` | Faux | Red, gold and long in the tail. Glows. Now and then it burns down to a chick and grows back. |

They each have three answers to being prodded, and their own ways of being stroked, waiting, and hearing yes or no.

Built with React, Motion and Tailwind CSS. The pigeon is a 3D model and the stationery is drawn, pressed and painted in code with plain WebGL: no model files, no images and no 3D library.

## Run the demo

```bash
pnpm install
pnpm dev
```

Open `/?tune` for a bare sheet of all five papers, with buttons to set the status by hand.

## Use it in your project

### With the shadcn CLI

```bash
npx shadcn@latest add https://raw.githubusercontent.com/dhruxvsharma/hedwig-at-home/main/public/r/hedwig-at-home.json
```

### By hand

Copy the five `hedwig-at-home` files in [`src/components/`](src/components/) into your project and install their dependencies:

```bash
pnpm add motion clsx tailwind-merge @fontsource/pinyon-script @fontsource/libre-caslon-text
```

It needs React 19 and Tailwind CSS v4, and imports `cn` from `@/lib/utils`, the usual shadcn/ui helper. The focus ring uses the shadcn/ui `ring` and `background` theme colours; if your project doesn't define them, see [`src/index.css`](src/index.css).

```tsx
import { HedwigAtHome } from "@/components/hedwig-at-home";

export function Invite({ email }: { email: string }) {
  return (
    <HedwigAtHome sound onSend={() => invite(email)}>
      Invite a teammate
    </HedwigAtHome>
  );
}
```

If the answer takes hours, not seconds, set `status` yourself:

```tsx
<HedwigAtHome status={invite.accepted ? "accepted" : invite.sent ? "sent" : "idle"} onSend={send} />
```

## Props

Any other `<button>` attributes are passed through to the button.

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | `"Invite a teammate"` | Written on the envelope, by hand. It names the button, too. |
| `onSend` | `() => void \| Promise<unknown>` | - | Sends the invite. Return a promise and the pigeon comes home when it resolves, or returns to sender if it rejects. |
| `status` | `"idle" \| "sent" \| "accepted" \| "returned"` | - | Take control of where the invite is. |
| `sentLabel` | `React.ReactNode` | `"On its way"` | Written on the slip that's left behind while the pigeon's away. |
| `acceptedLabel` | `React.ReactNode` | `"They're in"` | Written on the card inside, when it's accepted. |
| `returnedLabel` | `React.ReactNode` | `"Return to sender"` | Stamped across the envelope when it comes back unopened. |
| `smallPrint` | `{ invite?, sent?, accepted? }` | - | The small line under each. An empty string leaves one off. |
| `resetAfter` | `number` | `4200` | Milliseconds before a fresh letter is turned over. `0` keeps the reply. Ignored while `status` is set. |
| `paper` | `"ivory" \| "parchment" \| "bluebell" \| "umber" \| "midnight"` | `"ivory"` | The stationery: paper, ornament, ink, wax and lining, and the bird that suits it. |
| `bird` | `"blue" \| "red" \| "white" \| "brown" \| "green" \| "snowy" \| "scruffy" \| "tiny" \| "posh" \| "ember"` | from `paper` | Send a different pigeon. |
| `sound` | `boolean` | `false` | Plays the paper, the wings and the coo. |
| `onDepart` | `() => void` | - | The pigeon has left with the letter. |
| `onArrive` | `(status: "accepted" \| "returned") => void` | - | The pigeon is back, and the reply is open. |

## Good to know

- **Left to itself,** the pigeon preens, stretches a wing, strolls along the edge, pecks at crumbs and stands on one leg. After a while with nobody about, it nods off. Its eyes tell you how it's taking things: stroke it and they melt shut, bother it and it watches you sideways, swing it about and they roll.
- **With you there,** it watches your pointer and gets excited when you hover the letter. Stroke its head and it shuts its eyes, then sits down. Prod it and it jumps, then pecks back, then sulks. You can pick it up and put it down. None of that sends the letter, and it all works by touch.
- **Keyboard:** <kbd>Enter</kbd> or <kbd>Space</kbd> sends it. While the letter's away, pressing again does nothing.
- **Screen readers:** it's a real `<button>`, and what happens to the invite is announced as text.
- **Reduced motion:** nothing flies. The letter goes, the letter comes back, and only the pigeon's expression changes.
- **Sound:** all synthesized, so there are no audio files to load. Browsers only allow sound after a gesture.
- **Room:** the button is 100px tall and at least 252px wide. Leave about 150px clear above it, for the pigeon's wings, and don't clip its container with `overflow: hidden`, or the flight is cut off.
- **Rendering:** every pigeon on a page shares one WebGL2 canvas, and every letter another. The sheets of a letter are made once, a piece at a time while the page is idle, and it's only redrawn when it moves. Without WebGL2 it's a plain paper button that still works.
- **Lettering:** the hand is Pinyon Script and the small print Libre Caslon, both from Fontsource. Set `--hedwig-at-home-hand` and `--hedwig-at-home-print` to use your own.

## Author

Designed and built by **Dhruv Sharma** ([@dhruxvsharma](https://x.com/dhruxvsharma)), a designer learning design engineering.

More of my buttons: [Bubble Wrap](https://bubble-wrap-button.vercel.app), [Safety Match](https://safety-match.vercel.app) and [Tamper Seal](https://tamper-seal-button.vercel.app).

The name is a joke about a meme, and the last five birds are a parody. This is an unofficial fan project: it isn’t made, endorsed or approved by the people who own Harry Potter, and they’re all still pigeons.

## License

[MIT](LICENSE)
