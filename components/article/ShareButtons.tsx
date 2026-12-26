"use client";

import { useEffect, useState } from "react";

// Plain share links (no third-party scripts, so nothing to add to the CSP),
// a copy-link button and, where the browser supports it, the native share
// sheet. The native button only appears after mount, so the server HTML and
// the first client render match.
export default function ShareButtons({ url, title, label = "Share" }: { url: string; title: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    // Feature detection after mount, so the first client render matches the server HTML.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const links = [
    { name: "WhatsApp", href: `https://wa.me/?text=${t}%20${u}` },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { name: "X", href: `https://x.com/intent/post?url=${u}&text=${t}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement("input");
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title, url });
    } catch {
      /* dismissed */
    }
  };

  return (
    <div className="ae-share" role="group" aria-label={`${label} this article`}>
      <span className="ae-share-label" aria-hidden="true">{label}</span>
      <ul className="ae-share-list">
        {canNativeShare && (
          <li className="ae-share-native">
            <button type="button" className="ae-share-btn" onClick={nativeShare}>
              <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 10V2M4.5 5.5 8 2l3.5 3.5M3 9v4h10V9" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Share…
            </button>
          </li>
        )}
        {links.map((l) => (
          <li key={l.name}>
            <a className="ae-share-btn" href={l.href} target="_blank" rel="noopener noreferrer">
              {l.name}
              <span className="ae-sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
        <li>
          <button type="button" className="ae-share-btn" onClick={copy} data-copied={copied ? "true" : "false"}>
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              {copied ? (
                <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              ) : (
                <path d="M6.6 9.4a2.6 2.6 0 0 0 3.7 0l2.2-2.2a2.6 2.6 0 0 0-3.7-3.7l-.8.8M9.4 6.6a2.6 2.6 0 0 0-3.7 0L3.5 8.8a2.6 2.6 0 0 0 3.7 3.7l.8-.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              )}
            </svg>
            {copied ? "Copied" : "Copy link"}
          </button>
        </li>
      </ul>
      <span className="ae-sr-only" role="status" aria-live="polite">
        {copied ? "Link copied to clipboard" : ""}
      </span>
    </div>
  );
}
