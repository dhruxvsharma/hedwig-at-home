# Hedwig at Home

**A React invite button with an owl on it. Press it, and the owl seals the letter, flies off with it, and comes back with the answer.**

**[Try it: hedwig-at-home.vercel.app](https://hedwig-at-home.vercel.app)**

Designed and built by [Dhruv Sharma](https://dhruxv.framer.website/) · [X](https://x.com/dhruxvsharma) · [LinkedIn](https://www.linkedin.com/in/dhruxvsharma/)

![An owl in round glasses and a striped scarf lands on an envelope addressed "Invite a teammate", seals it with wax, flies off with it, and comes back with a card that says "They're a wizard"](docs/delivery.webp)

[Install](#use-it-in-your-project) · [The birds](#the-birds) · [Props](#props) · [Good to know](#good-to-know) · [Who made it](#who-made-it)

> “Can we get Hedwig?”
> “We have Hedwig at home.”

You invite somebody, and then nothing seems to happen. This button gives the waiting something to look at. The envelope is the button, the slip it leaves behind is the pending state, and the bird coming home is the notification.

1. **Press it.** The bird kicks off so hard that the envelope turns over. It treads the card in, leans on the flap until it curls shut, and stamps on the wax with both feet.
2. **Wait.** It hauls the letter away over the top of the window, and leaves a certificate of posting and one feather.
3. **They say yes.** It flies home, pecks the seal in two and tugs out a card: *They're in*. If they say no, it stamps the letter *Return to sender*, and is sorry about it.

It works with React 19, Tailwind CSS v4 and shadcn/ui. The birds are 3D and the stationery is drawn in code with plain WebGL, so the button needs no model files, no images and no 3D library.

## The birds

### Five owls, on a generous definition of owl

![Five birds on a snowy branch: Almost Hedwig in round glasses, Error in a red jumper, Pidge in a big hat, Malfly in a green scarf, and Faux, red and gold with a long tail](docs/owls.webp)

| `bird` | Goes by | Doing |
| --- | --- | --- |
| `snowy` | Almost Hedwig | Snow white, in somebody's round glasses and house scarf. Holds out a leg for the letter, and looks at you over the glasses if you prod it. |
| `scruffy` | Error | A family jumper and a very long flight. Falls asleep on its feet, lands on its face, and faints if you prod it. |
| `tiny` | Pidge | Small, in a big scarf and a talking hat several sizes too large, and beside itself. Hops until the hat comes down over its eyes. |
| `posh` | Malfly | Ear tufts, a green scarf, slicked-back platinum hair, and a low opinion of you. Prod it twice and you've killed it. Stroke it and it'll need to do its hair. |
| `ember` | Faux | Red, gold and long in the tail. Glows. Now and then it burns down to a chick and grows back. |

### Five pigeons, one for each paper

![Five pigeons in a row: Bluetooth, Paprika, Good News, Tiramisu and Disco](docs/pigeons.webp)

| `bird` | Goes by | Carries `paper` |
| --- | --- | --- |
| `blue` | Bluetooth | `ivory`: felted cotton with oxblood wax |
| `red` | Paprika | `parchment`: laid on wires, engraved in sepia |
| `white` | Good News | `bluebell`: cornflower linen with cream wax |
| `brown` | Tiramisu | `umber`: chocolate brown with bronze wax |
| `green` | Disco | `midnight`: deep teal, foiled in gold |

Any bird can carry any paper. They all have their own ways of being stroked, prodded and kept waiting, and of hearing yes or no.

## Use it in your project

### With the shadcn CLI

```bash
npx shadcn@latest add https://raw.githubusercontent.com/dhruxvsharma/hedwig-at-home/main/public/r/hedwig-at-home.json
```

### By hand

Copy the seven `hedwig-at-home` files in [`src/components/`](src/components/) into your project and install their dependencies:

```bash
pnpm add motion clsx tailwind-merge @fontsource/pinyon-script @fontsource/libre-caslon-text
```

It needs React 19 and Tailwind CSS v4, and imports `cn` from `@/lib/utils`, the usual shadcn/ui helper. The focus ring uses the shadcn/ui `ring` and `background` theme colours; if your project doesn't define them, see [`src/index.css`](src/index.css).

```tsx
import { HedwigAtHome } from "@/components/ui/hedwig-at-home";

export function Invite({ email }: { email: string }) {
  return (
    <HedwigAtHome sound onSend={() => invite(email)}>
      Invite a teammate
    </HedwigAtHome>
  );
}
```

Send an owl instead of a pigeon with `bird`:

```tsx
<HedwigAtHome bird="snowy" acceptedLabel="They're a wizard" onSend={() => invite(email)} />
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
| `poster` | `string` | - | A picture to show until the letter has been drawn. 60px wider than the button on each side, 130px taller above and 40px below. |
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

## The page it lives on

The demo page has two modes, and a switch in the navbar to go between them. It opens on the owls, with a string of lights, falling snow, a diary that writes back, spells you draw with the pointer, and 27 things to find. The other mode is a plain page with the pigeons.

```bash
pnpm install
pnpm dev
```

| Open | For |
| --- | --- |
| `/` | the owls |
| `/?pigeons` | the pigeons |
| `/?tune` | a bare sheet of all five papers, with buttons to set the status by hand |
| `/?stills` | every bird, standing still |

The words on the page are in [`src/words.ts`](src/words.ts). The build writes the page's tags, `robots.txt`, `sitemap.xml` and `llms.txt` from them, in [`scripts/seo.ts`](scripts/seo.ts).

| Set | For |
| --- | --- |
| `SITE_URL` | the page's address, if it isn't on Vercel, which fills it in for you |
| `GOOGLE_SITE_VERIFICATION` | the code Google Search Console gives you |
| `BING_SITE_VERIFICATION` | the code Bing Webmaster Tools gives you |

## Who made it

**Dhruv Sharma**, a design engineer and a UX and interaction design student. I make buttons and small interfaces that behave like real objects.

- Portfolio: [dhruxv.framer.website](https://dhruxv.framer.website/)
- X: [@dhruxvsharma](https://x.com/dhruxvsharma)
- LinkedIn: [dhruxvsharma](https://www.linkedin.com/in/dhruxvsharma/)
- Instagram: [@dhruxvsharma](https://www.instagram.com/dhruxvsharma/)
- GitHub: [dhruxvsharma](https://github.com/dhruxvsharma)

More of my buttons:

- [Safety Match](https://safety-match.vercel.app): you have to strike a match on it before it works
- [Bubble Wrap](https://bubble-wrap-button.vercel.app): pop the wrap to get to the button
- [Tamper Seal](https://tamper-seal-button.vercel.app): peel the security label off first

If you use it, tag me. I'd like to see where the owl ends up. A star helps other people find it.

## Unofficial

The name is a joke about a meme, and the owls are a parody. This is an unofficial fan project: it isn't made, endorsed or approved by the people who own Harry Potter.

## License

[MIT](LICENSE) © Dhruv Sharma
