import glob
import hashlib
import os
import re
import posixpath

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")

GLOBAL_STYLES = [
    "/wp-content/plugins/metronet-profile-picture/dist/blocks.style.build.css",
    "/wp-content/plugins/menu-image/includes/css/menu-image.css",
    "/wp-includes/css/dashicons.min.css",
    "/wp-content/themes/hello-elementor/style.min.css",
    "/wp-content/themes/hello-elementor/theme.min.css",
    "/wp-content/plugins/elementor/assets/css/frontend.min.css",
    "/wp-content/plugins/elementor/assets/css/widget-icon-list.min.css",
    "/wp-content/plugins/elementor/assets/css/widget-social-icons.min.css",
    "/wp-content/plugins/elementor/assets/css/conditionals/apple-webkit.min.css",
    "/wp-content/plugins/elementor/assets/css/widget-image.min.css",
    "/wp-content/plugins/pro-elements/assets/css/widget-nav-menu.min.css",
    "/wp-content/plugins/elementor/assets/css/widget-heading.min.css",
    "/wp-content/plugins/pro-elements/assets/css/widget-form.min.css",
    "/wp-content/plugins/pro-elements/assets/css/conditionals/popup.min.css",
    "/wp-content/uploads/elementor/css/post-9.css",
    "/wp-content/plugins/elementor/assets/lib/animations/styles/fadeInUp.min.css",
    "/wp-content/plugins/elementor/assets/lib/animations/styles/fadeInLeft.min.css",
    "/wp-content/plugins/elementor/assets/lib/animations/styles/fadeInRight.min.css",
    "/wp-content/plugins/elementor/assets/css/widget-divider.min.css",
    "/wp-content/plugins/elementor/assets/css/widget-video.min.css",
    "/wp-content/plugins/elementor/assets/css/widget-icon-box.min.css",
    "/wp-content/plugins/pro-elements/assets/css/widget-blockquote.min.css",
    "/wp-content/plugins/elementor/assets/lib/animations/styles/e-animation-float.min.css",
    "/wp-content/plugins/elementor/assets/lib/swiper/v8/css/swiper.min.css",
    "/wp-content/plugins/elementor/assets/css/conditionals/e-swiper.min.css",
    "/wp-content/plugins/pro-elements/assets/css/widget-testimonial-carousel.min.css",
    "/wp-content/plugins/pro-elements/assets/css/widget-carousel-module-base.min.css",
    "/wp-content/uploads/elementor/css/post-61.css",
    "/wp-content/uploads/elementor/css/post-64.css",
    "/wp-content/uploads/elementor/css/post-664.css",
    "/wp-content/plugins/elementskit-lite/widgets/init/assets/css/widget-styles.css",
    "/wp-content/plugins/elementskit-lite/widgets/init/assets/css/responsive.css",
    "/wp-content/uploads/elementor/google-fonts/css/montserrat.css",
    "/wp-content/uploads/elementor/google-fonts/css/raleway.css",
    "/wp-content/uploads/elementor/google-fonts/css/roboto.css",
    "/wp-content/plugins/elementskit-lite/modules/elementskit-icon-pack/assets/css/ekiticons.css",
    # Below: shared by nearly every university/study-guide page (per-page
    # widget styles + reused Elementor template partials) but previously
    # loaded as separate render-blocking requests on those templates.
    "/wp-content/plugins/elementor/assets/css/widget-image-box.min.css",
    "/wp-content/plugins/pro-elements/assets/css/widget-post-info.min.css",
    "/wp-content/plugins/pro-elements/assets/css/widget-share-buttons.min.css",
    "/wp-content/plugins/pro-elements/assets/css/widget-author-box.min.css",
    "/wp-content/plugins/pro-elements/assets/css/widget-posts.min.css",
    "/wp-content/plugins/pro-elements/assets/css/modules/sticky.min.css",
    "/wp-content/uploads/elementor/css/post-370.css",
    "/wp-content/uploads/elementor/css/post-1585.css",
    "/wp-content/uploads/elementor/google-fonts/css/opensans.css",
]

URL_RE = re.compile(r"url\(\s*(['\"]?)([^'\")]+)\1\s*\)")


def rewrite_urls(css: str, base_dir: str) -> str:
    def repl(m):
        quote, value = m.group(1), m.group(2)
        if value.startswith(("data:", "http://", "https://", "//", "/")):
            return m.group(0)
        resolved = posixpath.normpath(posixpath.join(base_dir, value))
        return f"url({quote}{resolved}{quote})"

    return URL_RE.sub(repl, css)




# --- Unused-CSS purge -------------------------------------------------------
# The bundle was ~1.4 MB unpacked (ElementsKit alone ships styles for dozens of
# widgets this site never renders) and it is render-blocking on every page.
# Conservative, PurgeCSS-style: collect every word-like token that appears
# anywhere in the site's markup/data/components/runtime JS, and drop a selector
# only if it names a class that never appears in any of them. Rules without
# class selectors, @font-face/@keyframes/@import etc. are always kept.
TOKEN_SOURCES = [
    "data/**/*.json", "data/**/*.html", "app/**/*.tsx", "app/**/*.ts", "app/**/*.css",
    "components/**/*.tsx", "lib/**/*.ts",
    # Classes added at runtime by scripts the site actually loads.
    "public/wp-content/plugins/elementor/assets/lib/swiper/v8/swiper.min.js",
]
# Classes toggled by code whose names are built dynamically.
SAFELIST_PREFIXES = ("swiper-", "elementor-motion-effects", "e-con", "animated", "elementor-invisible",
                     "elementor-sticky", "elementor-active", "elementor-item-active", "elementor-nav-menu--",
                     "elementor-menu-toggle", "sub-menu", "highlighted", "dialog-", "elementor-popup", "e-",
                     "hero-transition", "is-", "has-")

tokens = set()
for pattern in TOKEN_SOURCES:
    for f in glob.glob(os.path.join(ROOT, pattern), recursive=True):
        with open(f, "r", encoding="utf-8", errors="replace") as fh:
            tokens.update(re.findall(r"[A-Za-z0-9_-]+", fh.read()))

CLASS_RE = re.compile(r"\.(-?[A-Za-z_][A-Za-z0-9_-]*)")


def selector_used(sel: str) -> bool:
    # Ignore anything inside :not(...)/:is(...) etc. — keep the check on the
    # selector's own compound parts only.
    # Inside :is()/:where()/:not()/:has() any one branch may match, so only
    # the selector's own compound parts decide whether it is used.
    core = sel
    while True:
        stripped = re.sub(r":[a-z-]+\([^()]*\)", "", core)
        if stripped == core:
            break
        core = stripped
    for cls in CLASS_RE.findall(core):
        if cls in tokens or cls.startswith(SAFELIST_PREFIXES):
            continue
        return False
    return True


def split_selectors(prelude: str) -> list:
    # Split a selector list on top-level commas only: commas inside
    # :is()/:where()/:not() or attribute strings belong to one selector, and
    # a fragment like "a)>.b" is invalid CSS that makes the browser discard
    # the whole rule.
    parts, depth, quote, start = [], 0, None, 0
    for i, ch in enumerate(prelude):
        if quote:
            if ch == quote:
                quote = None
        elif ch in "\"'":
            quote = ch
        elif ch in "([":
            depth += 1
        elif ch in ")]":
            depth -= 1
        elif ch == "," and depth == 0:
            parts.append(prelude[start:i])
            start = i + 1
    parts.append(prelude[start:])
    return parts


def strip_comments(css: str) -> str:
    # Must run before purge(): a comment left between rules becomes part of
    # the next selector list, and splitting that on commas can leave an
    # unclosed "/*" that silently swallows the rest of the stylesheet.
    return re.sub(r"/\*[\s\S]*?\*/", "", css)


def purge(css: str) -> str:
    out, i, n = [], 0, len(css)
    while i < n:
        if css.startswith("/*", i):
            j = css.find("*/", i + 2)
            j = n if j == -1 else j + 2
            i = j
            continue
        brace = css.find("{", i)
        if brace == -1:
            out.append(css[i:])
            break
        semi = css.find(";", i)
        if css[i:].lstrip().startswith("@") and semi != -1 and semi < brace:
            out.append(css[i:semi + 1])  # @import / @charset
            i = semi + 1
            continue
        prelude = css[i:brace].strip()
        depth, j = 1, brace + 1
        while j < n and depth:
            if css[j] == "{":
                depth += 1
            elif css[j] == "}":
                depth -= 1
            j += 1
        block = css[brace + 1:j - 1]
        if prelude.startswith(("@media", "@supports", "@container", "@layer")):
            inner = purge(block)
            if inner.strip():
                out.append(f"{prelude}{{{inner}}}")
        elif prelude.startswith("@"):
            out.append(f"{prelude}{{{block}}}")  # @font-face, @keyframes, @page ...
        elif prelude:
            kept = [s for s in split_selectors(prelude) if selector_used(s.strip())]
            if kept:
                out.append(f"{','.join(k.strip() for k in kept)}{{{block}}}")
        i = j
    return "".join(out)


# Google-font CSS declares cyrillic/greek/vietnamese subsets the English-only
# site never uses; drop those @font-face blocks (latin + latin-ext are kept).
def drop_unused_font_subsets(css: str) -> str:
    return re.sub(r"/\* (?:cyrillic-ext|cyrillic|greek-ext|greek|vietnamese|math|symbols) \*/\s*@font-face\s*\{[^}]*\}\s*", "", css)


chunks = []
total_before = 0
for href in GLOBAL_STYLES:
    fs_path = os.path.join(PUBLIC, href.lstrip("/"))
    with open(fs_path, "r", encoding="utf-8", errors="replace") as f:
        content = f.read()
    total_before += len(content.encode("utf-8"))
    base_dir = posixpath.dirname(href)
    rewritten = purge(strip_comments(drop_unused_font_subsets(rewrite_urls(content, base_dir))))
    chunks.append(f"/* --- {href} --- */\n{rewritten.strip()}\n")

combined = "\n".join(chunks)

# Content-hashed filename so it can be served with a 1-year immutable
# Cache-Control header (see the matching next.config.ts headers() rule) —
# any content change produces a new filename instead of invalidating a
# cached one.
content_hash = hashlib.sha256(combined.encode("utf-8")).hexdigest()[:10]
out_dir = os.path.join(PUBLIC, "wp-content")
out_path = os.path.join(out_dir, f"combined-global-{content_hash}.css")

for stale in glob.glob(os.path.join(out_dir, "combined-global-*.css")):
    if stale != out_path:
        os.remove(stale)

with open(out_path, "w", encoding="utf-8") as f:
    f.write(combined)

print(f"Combined {len(GLOBAL_STYLES)} files -> {out_path}")
print(f"Before: {total_before/1024:.1f} KB across {len(GLOBAL_STYLES)} requests")
print(f"After:  {len(combined.encode('utf-8'))/1024:.1f} KB in 1 request")
