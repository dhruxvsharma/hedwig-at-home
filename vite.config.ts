import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { seo } from "./scripts/seo.ts";

export default defineConfig({
  // Relative, so the page works from a folder (GitHub Pages) as well as from the root of a domain.
  base: "./",
  plugins: [seo(), react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
});
