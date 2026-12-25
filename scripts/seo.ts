import { execSync } from "node:child_process";
import type { Plugin } from "vite";
import { ABOUT, BUTTONS, CODE, HOME, INSTALL, ME, NOTES, PROPS, REPO, TITLE, UNOFFICIAL } from "../src/words.ts";

/** Where the page is going to be. Search engines and link previews need the whole address. Vercel says what it is by itself. */
const said = process.env.SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL ?? HOME;
const site = (/^https?:/.test(said) ? said : `https://${said}`).replace(/\/+$/, "");
/** From Google Search Console or Bing Webmaster Tools, if they ask you to prove it's yours. */
const proofs: [string, string | undefined][] = [["google-site-verification", process.env.GOOGLE_SITE_VERIFICATION], ["msvalidate.01", process.env.BING_SITE_VERIFICATION]];

/** When it last changed, which isn't the same as when it was last built. */
const changed = () => {
  try {
    return execSync("git log -1 --format=%cI", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim() || new Date().toISOString();
  } catch {
    return new Date().toISOString();
  }
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const owl = (s: string) => s.replace(/pigeon/g, "owl");
const link = (url: string, text: string) => `<a href="${url}">${esc(text)}</a>`;

/** Who made what, in the words search engines use for it. */
const graph = () => {
  const me = { "@id": `${ME.home}#person` };
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Person", ...me, name: ME.name, alternateName: ME.handle, jobTitle: ME.job, description: ME.about, url: ME.home, sameAs: [ME.github, ME.x, ME.linkedin, ME.instagram], knowsAbout: ["Design engineering", "Interaction design", "UX design", "React", "Micro-interactions"] },
      { "@type": "WebSite", "@id": `${site}/#site`, url: `${site}/`, name: "Hedwig at Home", description: ABOUT, inLanguage: "en", publisher: me },
      { "@type": "WebPage", "@id": `${site}/#page`, url: `${site}/`, name: TITLE, description: ABOUT, inLanguage: "en", isPartOf: { "@id": `${site}/#site` }, about: { "@id": `${site}/#button` }, mainEntity: { "@id": `${site}/#button` }, author: me, dateModified: changed(), primaryImageOfPage: { "@type": "ImageObject", url: `${site}/og.jpg`, width: 1200, height: 630 } },
      { "@type": "SoftwareSourceCode", "@id": `${site}/#button`, name: "Hedwig at Home", description: ABOUT, url: `${site}/`, image: `${site}/og.jpg`, codeRepository: REPO, programmingLanguage: "TypeScript", runtimePlatform: "React 19", license: "https://opensource.org/license/mit", isAccessibleForFree: true, keywords: "React button, invite button, shadcn/ui component, Tailwind CSS, micro-interaction, WebGL", author: me, creator: me, copyrightHolder: me },
    ],
  }).replace(/</g, "\\u003c");
};

/** What's written on the page, before any of it's been drawn. The same words, for whoever doesn't run scripts. The page takes its place. */
const words = () => `<div class="said">
      <h1>Hedwig at Home</h1>
      <p>“Can we get Hedwig?” “We have Hedwig at home.”</p>
      <p>A React button for inviting a teammate. Press it and an owl kicks the envelope over, rides the flap shut, stamps on the wax and hauls it away. When they say yes, it flies home to tell you.</p>
      <pre>${esc(INSTALL)}</pre>
      <h2>Where it belongs</h2>
      <p>At the bottom of a members list, where an invite is sent and then nothing seems to happen. Here, the slip it leaves behind is the pending state, and the owl is the notification.</p>
      <h2>Props</h2>
      <p>Hand onSend a promise and the rest looks after itself. Every other button attribute is passed straight through.</p>
      <pre>${esc(CODE)}</pre>
      <dl>
${PROPS.map(([name, type, , what]) => `        <dt>${esc(name)}</dt><dd>${esc(owl(what))} <code>${esc(type)}</code></dd>`).join("\n")}
      </dl>
      <h2>Good to know</h2>
${NOTES.map(([head, body]) => `      <h3>${esc(head)}</h3><p>${esc(owl(body))}</p>`).join("\n")}
      <p>Designed and built by ${link(ME.home, ME.name)}: ${link(ME.x, "X")}, ${link(ME.github, "GitHub")}, ${link(ME.linkedin, "LinkedIn")}.</p>
      <p>More of my buttons: ${Object.values(BUTTONS).map((b) => link(b.url, b.name)).join(", ")}.</p>
      <p>${esc(UNOFFICIAL)}</p>
    </div>`;

const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`;

const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${site}/</loc>
    <lastmod>${changed()}</lastmod>
    <image:image><image:loc>${site}/og.jpg</image:loc></image:image>
  </url>
</urlset>
`;

/** For assistants, which would rather have it without the owls. */
const llms = () => `# Hedwig at Home

> ${ABOUT}

It works with React 19, Tailwind CSS v4 and shadcn/ui. The birds and the stationery are drawn in code, so there are no model files, images or 3D library to add. ${UNOFFICIAL}

## Install

\`\`\`bash
${INSTALL}
\`\`\`

## Use

\`\`\`tsx
import { HedwigAtHome } from "@/components/ui/hedwig-at-home";

${CODE}
\`\`\`

## Props

${PROPS.map(([name, type, initial, what]) => `- \`${name}\` (\`${type}\`${initial === "–" ? "" : `, default ${initial}`}): ${what}`).join("\n")}

## Good to know

${NOTES.map(([head, body]) => `- ${head}: ${body}`).join("\n")}

## Who made it

${ME.name}. ${ME.about}

- [Portfolio](${ME.home})
- [X](${ME.x})
- [GitHub](${ME.github})
- [LinkedIn](${ME.linkedin})

## More buttons by ${ME.name}

${Object.values(BUTTONS).map((b) => `- [${b.name}](${b.url}): ${b.what}`).join("\n")}
`;

/** Fills in the page's tags, and writes the files that sit beside it. */
export const seo = (): Plugin => ({
  name: "seo",
  transformIndexHtml: {
    order: "pre",
    handler: (html) =>
      html
        .replaceAll("%SITE%", site)
        .replaceAll("%TITLE%", () => esc(TITLE))
        .replaceAll("%ABOUT%", () => esc(ABOUT))
        .replace("<!-- proofs -->", () => proofs.filter(([, is]) => is).map(([name, is]) => `<meta name="${name}" content="${esc(is!)}" />`).join("\n    "))
        .replace("<!-- graph -->", () => `<script type="application/ld+json">${graph()}</script>`)
        .replace("<!-- words -->", words),
  },
  generateBundle() {
    for (const [fileName, source] of [["robots.txt", robots()], ["sitemap.xml", sitemap()], ["llms.txt", llms()]]) this.emitFile({ type: "asset", fileName, source });
  },
});
