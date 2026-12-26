"use client";

import { useEffect, useRef, useState } from "react";

// Thin reading-progress bar pinned to the top of the viewport plus a
// back-to-top button. Progress is measured across the article element only
// (targetId), not the whole page, so the footer doesn't count as reading.
export default function ReadingProgress({ targetId }: { targetId: string }) {
  const barRef = useRef<HTMLDivElement>(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = document.getElementById(targetId);
      if (!el || !barRef.current) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
      barRef.current.style.transform = `scaleX(${progress})`;
      setShowTop(window.scrollY > window.innerHeight * 1.5);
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
  }, [targetId]);

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.getElementById(targetId)?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  };

  return (
    <>
      <div className="ae-progress" aria-hidden="true">
        <div ref={barRef} className="ae-progress-bar" />
      </div>
      <button
        type="button"
        className="ae-totop"
        data-visible={showTop ? "true" : "false"}
        tabIndex={showTop ? 0 : -1}
        aria-hidden={showTop ? undefined : true}
        onClick={toTop}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M9 14V4M4.5 8.5 9 4l4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="ae-sr-only">Back to top</span>
      </button>
    </>
  );
}
