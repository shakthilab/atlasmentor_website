// Converts every PNG/JPEG used as a CSS background (Elementor section/hero
// backgrounds etc.) to a WebP sibling and rewrites the CSS to point at it.
//
// CSS backgrounds bypass next/image, so they were shipped as the original
// WordPress uploads — 260–480 KB PNG heroes on every country page, which was
// the Largest Contentful Paint element. Run after adding/replacing any
// background image, then re-run scripts/combine_global_css.py so the
// combined bundle picks up the rewritten URLs:
//
//   node scripts/optimize_css_backgrounds.mjs && python3 scripts/combine_global_css.py
//
// Idempotent: existing .webp files are reused, already-rewritten URLs skipped.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC = path.join(ROOT, "public");
const CSS_DIRS = [
  path.join(PUBLIC, "wp-content/uploads/elementor/css"),
  path.join(PUBLIC, "wp-content/plugins/elementskit-lite/widgets/init/assets/css"),
];
const MAX_WIDTH = 1920;
const URL_RE = /url\(\s*(['"]?)([^'")]+\.(?:png|jpe?g))\1\s*\)/gi;

const converted = new Map(); // absolute source path -> absolute webp path | null
let savedBytes = 0;

async function toWebp(srcAbs) {
  if (converted.has(srcAbs)) return converted.get(srcAbs);
  let result = null;
  if (fs.existsSync(srcAbs)) {
    const outAbs = srcAbs.replace(/\.(png|jpe?g)$/i, ".webp");
    if (!fs.existsSync(outAbs)) {
      const img = sharp(srcAbs);
      const meta = await img.metadata();
      await img
        .resize({ width: Math.min(meta.width || MAX_WIDTH, MAX_WIDTH), withoutEnlargement: true })
        .webp({ quality: 78, effort: 6 })
        .toFile(outAbs);
    }
    const before = fs.statSync(srcAbs).size;
    const after = fs.statSync(outAbs).size;
    if (after < before) {
      savedBytes += before - after;
      result = outAbs;
    } else {
      fs.rmSync(outAbs); // not worth it — keep the original
    }
  }
  converted.set(srcAbs, result);
  return result;
}

for (const dir of CSS_DIRS) {
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".css"))) {
    const cssPath = path.join(dir, file);
    const css = fs.readFileSync(cssPath, "utf8");
    const replacements = [];
    for (const m of css.matchAll(URL_RE)) {
      const ref = m[2];
      if (/^(data:|https?:|\/\/)/.test(ref)) continue;
      const srcAbs = ref.startsWith("/") ? path.join(PUBLIC, ref) : path.resolve(dir, ref);
      const webpAbs = await toWebp(srcAbs);
      if (webpAbs) replacements.push([m[0], m[0].replace(/\.(png|jpe?g)/i, ".webp")]);
    }
    if (replacements.length) {
      let out = css;
      for (const [from, to] of replacements) out = out.split(from).join(to);
      fs.writeFileSync(cssPath, out);
      console.log(`${path.relative(PUBLIC, cssPath)}: ${replacements.length} background(s) -> webp`);
    }
  }
}
console.log(`Saved ${(savedBytes / 1024).toFixed(0)} KB across ${[...converted.values()].filter(Boolean).length} images`);
