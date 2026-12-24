import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const read = (name) => readFileSync(new URL(`../src/components/${name}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");

const files = ["hedwig-at-home.tsx", "hedwig-at-home-bird.ts", "hedwig-at-home-life.ts", "hedwig-at-home-letter.ts", "hedwig-at-home-sound.ts", "hedwig-at-home-bench.ts", "hedwig-at-home-worker.ts"].map((name) => ({
  path: `components/${name}`,
  type: "registry:ui",
  content: read(name),
}));

const item = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "hedwig-at-home",
  type: "registry:ui",
  title: "Hedwig at Home",
  description:
    "A React invite button with a bird on it. Press it and the envelope turns over and is sealed with wax, a pigeon or an owl carries it off, and it flies back when the invite is accepted.",
  author: "Dhruv Sharma <https://github.com/dhruxvsharma>",
  dependencies: ["motion", "clsx", "tailwind-merge", "@fontsource/pinyon-script", "@fontsource/libre-caslon-text"],
  registryDependencies: ["utils"],
  files,
  docs: "Props and notes: https://github.com/dhruxvsharma/hedwig-at-home",
  categories: ["button", "animation"],
};

mkdirSync(new URL("../public/r/", import.meta.url), { recursive: true });
writeFileSync(new URL("../public/r/hedwig-at-home.json", import.meta.url), JSON.stringify(item, null, 2) + "\n");
console.log("registry: public/r/hedwig-at-home.json");
