import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/** Where the page is going to be. Search engines and link previews need the whole address. Vercel says what it is by itself. */
const home = process.env.SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "";
const site = home && (/^https?:/.test(home) ? home : `https://${home}`).replace(/\/+$/, "");

/** Puts the address in the tags. No tag is better than a wrong one, so if there isn't an address they go. */
const address = (): Plugin => ({
  name: "address",
  transformIndexHtml: {
    order: "pre",
    handler: (html) =>
      site
        ? html.replaceAll("%SITE%", site)
        : html
            .replace(/"(image|url)":"%SITE%[^"]*",/g, "")
            .replace(/^.*%SITE%.*\n/gm, ""),
  },
});

export default defineConfig({
  // Relative, so the page works from a folder (GitHub Pages) as well as from the root of a domain.
  base: "./",
  plugins: [address(), react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
