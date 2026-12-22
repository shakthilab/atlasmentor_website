import fs from "fs";
import path from "path";
import posixpath from "path/posix";

const cache = new Map<string, string>();

function readPublicCss(href: string): string {
  if (!cache.has(href)) {
    const file = path.join(process.cwd(), "public", href.replace(/^\//, ""));
    cache.set(href, fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "");
  }
  return cache.get(href)!;
}

// Returns the URL of the first section's CSS background image (the page hero,
// which is the Largest Contentful Paint element), so the page can preload it.
// CSS backgrounds are otherwise only discovered after the stylesheet has
// downloaded and parsed, which delays LCP.
export function findHeroBackground(body: string, stylesheets: string[]): string | null {
  const id = body.match(/<section[^>]*elementor-top-section[^>]*data-id="([a-z0-9]+)"/)?.[1];
  if (!id) return null;
  const ruleRe = new RegExp(
    `\\.elementor-element-${id}(?![a-z0-9-])[^{]*\\{[^}]*background-image:\\s*url\\(\\s*["']?([^"')]+)`
  );
  for (const href of stylesheets) {
    if (!href.includes("/uploads/elementor/css/")) continue;
    const m = readPublicCss(href).match(ruleRe);
    if (!m) continue;
    const ref = m[1];
    if (/^(https?:|data:)/.test(ref)) return ref;
    return ref.startsWith("/") ? ref : posixpath.normalize(posixpath.join(posixpath.dirname(href), ref));
  }
  return null;
}
