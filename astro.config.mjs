// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import vue from "@astrojs/vue";
import tailwindcss from "@tailwindcss/vite";
import { readdirSync, readFileSync } from "node:fs";
import { loadEnv } from "vite";

const { SITE_URL } = loadEnv(
  process.env.NODE_ENV ?? "production",
  process.cwd(),
  "SITE_URL",
);
// Prefer an explicit SITE_URL, then the host's build-time URL (Netlify sets
// URL), so a deploy produces correct canonical links without extra setup.
const site = new URL(
  SITE_URL || process.env.URL || "",
);
if (
  !["http:", "https:"].includes(site.protocol) ||
  site.pathname !== "/" ||
  site.search ||
  site.hash ||
  site.username ||
  site.password
) {
  throw new Error(
    "SITE_URL must be an HTTP(S) origin, such as https://example.com, without a path, credentials, query, or fragment.",
  );
}

// Keep in sync with src/i18n/index.ts.
const languages = ["zh", "en", "es"];
const defaultLocale = "zh";

// Match Astro's content ids: lowercase and spaces become hyphens.
const toSlug = (/** @type {string} */ value) =>
  value.toLowerCase().replace(/\s+/g, "-");
/**
 * @param {string} dir
 * @returns {string[]}
 */
const markdownFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return markdownFiles(path);
    return entry.name.endsWith(".md") ? [path] : [];
  });

// Last modification date of each post URL, read from its frontmatter, so the
// sitemap can tell search engines which pages changed.
/** @type {Map<string, Date>} */
const lastModified = new Map();
for (const lang of languages) {
  const dir = `./src/content/posts/${lang}`;
  for (const file of markdownFiles(dir)) {
    const frontmatter = readFileSync(file, "utf8").split("---")[1];
    if (/^draft:\s*true/m.test(frontmatter)) continue;
    const date =
      /^updated:\s*(\S+)/m.exec(frontmatter)?.[1] ??
      /^date:\s*(\S+)/m.exec(frontmatter)?.[1];
    if (!date) continue;
    const prefix = lang === defaultLocale ? "" : `/${lang}`;
    const relative = file.slice(dir.length + 1).replace(/\.md$/, "");
    lastModified.set(
      `${prefix}/posts/${toSlug(relative)}/`,
      new Date(date),
    );
  }
}
/** Newest post date for a language listing ("" for the default language). */
const newest = (/** @type {string} */ prefix) =>
  [...lastModified]
    .filter(([path]) => {
      if (prefix) return path.startsWith(prefix);
      const first = path.split("/")[1];
      return !languages.includes(first);
    })
    .map(([, date]) => date)
    .sort((a, b) => b.valueOf() - a.valueOf())[0];

// https://astro.build/config
export default defineConfig({
  site: site.href,
  output: "static",
  trailingSlash: "always",
  // Preserve the spacing between inline elements when migrating from Astro 5.
  compressHTML: true,
  // Inline the small stylesheet to avoid a render-blocking request.
  build: { inlineStylesheets: "always" },
  // Fetch pages on hover so navigation feels instant.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  // Prerender prefetched pages with the Speculation Rules API where supported.
  experimental: { clientPrerender: true },
  integrations: [
    vue(),
    sitemap({
      // Link each page to its translation for search engines.
      i18n: {
        defaultLocale,
        locales: { zh: "zh-CN", en: "en-US", es: "es-ES" },
      },
      filter: (page) =>
        !["/404/", "/404.html"].includes(new URL(page).pathname),
      serialize(item) {
        // Compare decoded paths so non-ASCII post slugs match the map keys.
        const path = decodeURIComponent(new URL(item.url).pathname);
        const listing = /^\/(?:(en|es)\/)?(posts\/)?$/.exec(path);
        const date = listing
          ? newest(listing[1] ? `/${listing[1]}/` : "")
          : lastModified.get(path);
        return date ? { ...item, lastmod: date.toISOString() } : item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
