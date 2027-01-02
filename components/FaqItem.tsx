import type { ReactNode } from "react";

// The one FAQ card used across the whole site: the home page, country and
// university pages and /mbbs-abroad/ (via RichHtml), and blog guides (via
// FaqAccordion). Styled by the "FAQ cards" block in app/globals.css.
//
// SEO / GEO: native <details>, so every answer is in the server HTML and opens
// without JavaScript, and each question is a real <h3> under the section's
// <h2>, so crawlers and AI assistants can pair it with its answer. FAQPage
// JSON-LD is built from the same content (see extractAccordionFAQs).
//
// `group`: items sharing a group close each other when one opens.
export default function FaqItem({
  id,
  group,
  open = false,
  question,
  children,
}: {
  id?: string;
  group?: string;
  open?: boolean;
  question: ReactNode;
  children: ReactNode;
}) {
  return (
    <details className="am-faq-item" id={id} name={group} open={open || undefined}>
      <summary>
        <h3 className="am-faq-q">{question}</h3>
      </summary>
      <div className="am-faq-a">{children}</div>
    </details>
  );
}
