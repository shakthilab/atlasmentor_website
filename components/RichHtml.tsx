import parse, { Element, attributesToProps, domToReact, type DOMNode, type HTMLReactParserOptions } from "html-react-parser";
import serializeDom from "dom-serializer";
import React from "react";
import Image from "next/image";
import dimensions from "@/lib/image-dimensions.json";
import YouTubeFacade from "@/components/YouTubeFacade";

const dimensionManifest = dimensions as Record<string, { width: number; height: number }>;

// Mirrors the path-fixing the page components already apply to scraped body
// HTML, so every source (page bodies, header, footer, popup) resolves to a
// valid absolute local path before it reaches next/image.
function normalizeSrc(src: string): string {
  let s = src
    .replace(/^(?:\.\.\/)+wp-content\//, "/wp-content/")
    .replace(/^(?:\.\.\/)+wp-includes\//, "/wp-includes/")
    .replace(/^https:\/\/atlasmentor\.com\/wp-content\//, "/wp-content/")
    .replace(/^https:\/\/atlasmentor\.com\/wp-includes\//, "/wp-includes/");

  if (!s.startsWith("/") && !s.startsWith("http") && !s.startsWith("data:")) {
    s = "/" + s;
  }
  return s;
}

// React does not execute <script> elements created via JSX/createElement —
// unlike a raw HTML string, which the browser's own parser executes normally.
// The immediate parent of any <script> (payment buttons, embeds) is rendered
// as opaque dangerouslySetInnerHTML instead, exactly as it behaves today, so
// third-party widgets keep working. This check is deliberately shallow (direct
// children only): replace() still recurses normally into every other node, so
// unrelated siblings/ancestors — including any <img> sharing the same section
// — keep converting to next/image as usual.
function hasDirectScriptChild(node: Element): boolean {
  return (node.children || []).some(
    (child) => child instanceof Element && child.name === "script"
  );
}

function hasClass(node: Element, cls: string): boolean {
  return (node.attribs?.class || "").split(/\s+/).includes(cls);
}

function findDescendant(node: Element, test: (el: Element) => boolean): Element | null {
  for (const child of node.children || []) {
    if (!(child instanceof Element)) continue;
    if (test(child)) return child;
    const found = findDescendant(child, test);
    if (found) return found;
  }
  return null;
}

function findAncestor(node: Element, test: (el: Element) => boolean): Element | null {
  let cur = node.parent;
  while (cur) {
    if (cur instanceof Element && test(cur)) return cur;
    cur = cur.parent;
  }
  return null;
}

// Converts one scraped ElementsKit FAQ card into a native <details>/<summary>.
// The question and answer are both plain server-rendered HTML, and opening
// an item needs no JavaScript at all (the old script-driven accordion only
// let the first item open, and hid every answer when JS was blocked).
// `name` groups the cards of one accordion so the browser itself closes the
// others when one opens. Class names are kept so the existing ElementsKit
// styling (.elementskit-card-header > .elementskit-btn-link …) still applies;
// open/closed visuals are keyed off details[open] in app/globals.css.
function renderFaqCard(card: Element, options: HTMLReactParserOptions): React.ReactElement | undefined {
  const header = findDescendant(card, (el) => hasClass(el, "elementskit-card-header"));
  const toggler = header && findDescendant(header, (el) => hasClass(el, "ekit-accordion--toggler"));
  const panel = findDescendant(card, (el) => hasClass(el, "collapse"));
  if (!header || !toggler || !panel) return undefined;

  const accordion = findAncestor(card, (el) => hasClass(el, "elementskit-accordion"));
  const isOpen = hasClass(panel, "show");

  // Some scraped cards are missing a closing </div>, so the parser nests the
  // following cards inside this one. Render anything besides this card's own
  // header and panel after it, so those FAQs are never dropped.
  const rest = (card.children || []).filter(
    (child) => child !== header && child !== panel &&
      !(child instanceof Element && (findDescendant(child, (el) => el === header || el === panel)))
  );

  return (
    <>
    <details
      className="elementskit-card"
      name={accordion?.attribs?.id || undefined}
      open={isOpen || undefined}
    >
      <summary className="elementskit-card-header" id={header.attribs?.id}>
        <span className="elementskit-btn-link">
          {domToReact(toggler.children as DOMNode[], options)}
        </span>
      </summary>
      <div
        id={panel.attribs?.id}
        className="ekit-accordion-panel"
        aria-labelledby={panel.attribs?.["aria-labelledby"]}
      >
        {domToReact(panel.children as DOMNode[], options)}
      </div>
    </details>
    {rest.length > 0 && domToReact(rest as DOMNode[], options)}
    </>
  );
}

// Scraped Elementor markup is mostly indentation (runs of tabs/newlines) and
// HTML comments. Each whitespace run becomes a text node that is serialized
// twice — once in the HTML and again, JSON-escaped, in the React Server
// Components payload — which roughly doubled page weight. Collapse runs to a
// single space (renders identically under normal white-space rules) and drop
// comments, leaving <script>/<style>/<pre>/<textarea> contents untouched.
function collapseWhitespace(html: string): string {
  return html
    .split(/(<(script|style|pre|textarea)\b[\s\S]*?<\/\2>)/i)
    .map((part, i) => {
      // split() with two capture groups yields [text, block, tagName, text, ...]
      if (i % 3 === 1) return part;
      if (i % 3 === 2) return "";
      return part.replace(/<!--[\s\S]*?-->/g, "").replace(/\s+/g, " ");
    })
    .join("");
}

// Renders scraped Elementor/WordPress HTML as real React elements instead of
// dangerouslySetInnerHTML, so every <img> becomes a genuine next/image
// component (responsive srcset, lazy loading, AVIF/WebP) — everything else
// (classes, structure, forms, widgets) passes through unchanged.
//
// This is a plain server component (no "use client"): html-react-parser is
// pure JS and runs fine at build/render time, so every page's full body
// markup gets converted to real HTML during SSG instead of being shipped to
// the browser as a string and parsed client-side after hydration. That
// client-side parse was previously the single biggest hit to this site's
// Lighthouse Performance score, especially on mobile, since it delayed
// First Contentful Paint/Largest Contentful Paint behind JS execution on
// every single page. FAQ accordions are converted to native
// <details>/<summary> (see renderFaqCard), so they need no click handler.
// prioritizeFirstImage: the first <img> is treated as above-the-fold
// (priority, preloaded at high fetch priority). Pass false for markup that is
// never above the fold (the footer), otherwise its logo competes with the real
// LCP resource for bandwidth on every page.
export default function RichHtml({ html, prioritizeFirstImage = true }: { html: string; prioritizeFirstImage?: boolean }) {
  let imgIndex = 0;

  const options: HTMLReactParserOptions = {
    replace: (domNode) => {
      if (!(domNode instanceof Element)) return undefined;

      if (domNode.name === "div" && hasClass(domNode, "elementskit-card")) {
        const faq = renderFaqCard(domNode, options);
        if (faq) return faq;
      }

      // YouTube embeds become click-to-load facades (see YouTubeFacade) so the
      // player's JavaScript is not fetched until a visitor actually plays one.
      if (domNode.name === "iframe") {
        const ytMatch = (domNode.attribs?.src || "").match(
          /^https:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([A-Za-z0-9_-]{6,})/
        );
        if (ytMatch) {
          return (
            <YouTubeFacade
              videoId={ytMatch[1]}
              title={domNode.attribs?.title || "YouTube video"}
            />
          );
        }
      }

      // Fee tables (6 year columns) are wider than a phone screen and made 30
      // university pages scroll sideways at 390px. Wrap every table in its
      // own horizontal scroller so only the table scrolls, never the page.
      if (domNode.name === "table") {
        return (
          <div className="am-table-scroll">
            {React.createElement(
              "table",
              attributesToProps(domNode.attribs, "table"),
              domToReact(domNode.children as DOMNode[], options)
            )}
          </div>
        );
      }

      if (domNode.name !== "img" && hasDirectScriptChild(domNode)) {
        const props = attributesToProps(domNode.attribs, domNode.name);
        return React.createElement(domNode.name, {
          ...props,
          // The embedded <script> (e.g. Razorpay's payment-button.js) executes
          // as part of the browser's normal parse of the server-rendered HTML
          // and/or is re-executed by ElementorInteractions on client
          // navigation — either way it rewrites this element's contents (e.g.
          // swapping the <script> for a rendered button/iframe) before React
          // hydrates. That divergence from the SSR markup is expected and
          // intentionally third-party-owned, not a real mismatch to warn about.
          suppressHydrationWarning: true,
          dangerouslySetInnerHTML: { __html: serializeDom(domNode.children) },
        });
      }

      // EnquiryForms replaces these options with the CRM's list, so React must not
      // manage them: updating options that are gone would crash a page change.
      if (domNode.name === "select" && domNode.attribs?.["data-crm"]) {
        return React.createElement("select", {
          ...attributesToProps(domNode.attribs, "select"),
          suppressHydrationWarning: true,
          dangerouslySetInnerHTML: { __html: serializeDom(domNode.children) },
        });
      }

      if (domNode.name !== "img") return undefined;

      const attribs = domNode.attribs || {};
      // The scraped Atlas Mentor logo / author avatar images carry alt="".
      // They are meaningful (brand logo, author photo), so give them a name.
      if (!attribs.alt?.trim() && /\/Atlas-Mentor-[^/]*\.(png|jpe?g|webp)$/i.test(attribs.src || "")) {
        attribs.alt = "Atlas Mentor";
      }
      const src = normalizeSrc(attribs.src || "");
      let width = attribs.width ? parseInt(attribs.width, 10) : undefined;
      let height = attribs.height ? parseInt(attribs.height, 10) : undefined;

      if ((!width || !height) && dimensionManifest[src]) {
        width = width || dimensionManifest[src].width;
        height = height || dimensionManifest[src].height;
      }

      // No reliable intrinsic size available — leave it as a plain <img>
      // rather than risk a layout-breaking Image with the wrong dimensions.
      if (!src || !width || !height) return undefined;

      const isFirst = prioritizeFirstImage && imgIndex === 0;
      imgIndex++;

      return (
        <Image
          src={src}
          width={width}
          height={height}
          alt={attribs.alt || ""}
          className={attribs.class || undefined}
          title={attribs.title || undefined}
          priority={isFirst}
          loading={isFirst ? undefined : "lazy"}
        />
      );
    },
  };

  const sanitizedHtml = collapseWhitespace((html || '').replace(/\r/g, ''));
  return <div>{parse(sanitizedHtml, options)}</div>;
}
