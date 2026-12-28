"use client";

import { useEffect, useRef, useState } from "react";

export interface TocItem {
  id: string;
  label: string;
}

// A section becomes "current" once its heading passes this line: about a
// third of the way down the viewport, capped so tall screens don't switch
// too early. Must stay below the .ae-anchor scroll-margin-top (32–72px) so a
// TOC click always activates the section it jumped to.
const activeLine = () => Math.min(window.innerHeight * 0.33, 280);

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  // Move keyboard focus with the scroll so the next Tab continues from the
  // section the reader jumped to.
  const heading = el.matches("h2, h3") ? el : el.querySelector<HTMLElement>("h2, h3");
  heading?.focus({ preventScroll: true });
  history.replaceState(null, "", `#${id}`);
}

// One component, two presentations: a sticky sidebar list on desktop and a
// compact sticky disclosure ("On this page") on smaller screens. Both are in
// the server HTML, so the links work without JavaScript; JS adds the active
// section indicator and smooth scrolling.
export default function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = activeLine();
      let current = items[0]?.id ?? "";
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= line) current = item.id;
      }
      // At the very bottom the last short section may never reach the
      // offset line, so mark it active once the page cannot scroll further.
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom && items.length) current = items[items.length - 1].id;
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  const onClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    if (detailsRef.current) detailsRef.current.open = false;
    scrollToId(id);
    setActive(id);
  };

  const activeLabel = items.find((i) => i.id === active)?.label ?? items[0]?.label;

  const list = (variant: "rail" | "drawer") => (
    <ol className="ae-toc-list">
      {items.map((item, i) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            className="ae-toc-link"
            aria-current={active === item.id ? "location" : undefined}
            onClick={(e) => onClick(e, item.id)}
          >
            {variant === "drawer" && <span className="ae-toc-num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>}
            <span>{item.label}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  if (items.length === 0) return null;

  return (
    <>
      <nav className="ae-toc ae-toc--rail" aria-label="Table of contents">
        <p className="ae-toc-title">On this page</p>
        {list("rail")}
      </nav>

      <nav className="ae-toc ae-toc--drawer" aria-label="Table of contents">
        <details ref={detailsRef}>
          <summary>
            <span className="ae-toc-drawer-label">On this page</span>
            <span className="ae-toc-drawer-current">{activeLabel}</span>
            <svg className="ae-toc-chevron" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          {list("drawer")}
        </details>
      </nav>
    </>
  );
}
