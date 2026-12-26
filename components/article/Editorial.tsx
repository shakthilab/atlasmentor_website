import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { breadcrumbSchema, type BreadcrumbItem } from "@/lib/seo";

// Reusable editorial building blocks for long-form articles. All are server
// components styled by article.css (scoped under .ae). Keep content honest:
// these components present what the article says; they never supply
// figures, quotes or claims of their own.

const ArrowIcon = () => (
  <svg className="ae-arrow" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* 1. Section heading ---------------------------------------------------- */
export function SectionHeading({ id, children, eyebrow }: { id: string; children: ReactNode; eyebrow?: string }) {
  return (
    <div className="ae-section-head">
      {eyebrow && <p className="ae-eyebrow">{eyebrow}</p>}
      <h2 id={id} className="ae-h2 ae-anchor" tabIndex={-1}>
        {children}
      </h2>
    </div>
  );
}

/* Breadcrumbs (visible trail + BreadcrumbList JSON-LD from one list) ----- */
export function ArticleBreadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbSchema(items) }} />
      <nav aria-label="Breadcrumb" className="ae-crumbs">
        <ol>
          {items.map((item, i) => {
            const last = i === items.length - 1;
            const href = item.url.replace(/^https?:\/\/[^/]+/, "") || "/";
            return (
              <li key={item.url}>
                {last ? (
                  <span aria-current="page">{item.name}</span>
                ) : (
                  <Link href={href}>{item.name}</Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

/* 2. Key takeaways ------------------------------------------------------ */
export function KeyTakeaways({ items, id, title = "Key takeaways" }: { items: string[]; id?: string; title?: string }) {
  if (!items.length) return null;
  return (
    <aside className="ae-takeaways" aria-labelledby={id}>
      <h2 id={id} className="ae-takeaways-title ae-anchor" tabIndex={-1}>
        {title}
      </h2>
      <ul>
        {items.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </aside>
  );
}

/* Callout (the body HTML's .am-guide-note gets the same look) ----------- */
export function Callout({ title = "Good to know", children }: { title?: string; children: ReactNode }) {
  return (
    <div className="ae-callout" role="note">
      <p className="ae-callout-title">{title}</p>
      <div>{children}</div>
    </div>
  );
}

/* 3. Quote block -------------------------------------------------------- */
export function PullQuote({ children, cite }: { children: ReactNode; cite?: string }) {
  return (
    <figure className="ae-quote">
      <blockquote>
        <p>{children}</p>
      </blockquote>
      {cite && <figcaption>{cite}</figcaption>}
    </figure>
  );
}

/* 4. Statistics --------------------------------------------------------- */
export function StatGrid({ title, items }: { title?: string; items: { value: string; label: string }[] }) {
  return (
    <section className="ae-stats" aria-label={title ?? "Key figures"}>
      {title && <p className="ae-stats-title" aria-hidden="true">{title}</p>}
      <dl>
        {items.map((s) => (
          <div key={s.label} className="ae-stat">
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* 6. Image with caption ------------------------------------------------- */
export function Figure({
  src,
  width,
  height,
  alt,
  caption,
  priority = false,
  variant = "inline",
  sizes,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  priority?: boolean;
  variant?: "inline" | "feature";
  sizes?: string;
}) {
  return (
    <figure className={`ae-figure ae-figure--${variant}`}>
      <div className="ae-figure-frame">
        <Image
          src={src}
          width={width}
          height={height}
          alt={alt}
          sizes={sizes ?? (variant === "feature" ? "(min-width: 1280px) 1200px, 100vw" : "(min-width: 1024px) 720px, 100vw")}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
        />
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* 7. Numbered steps ----------------------------------------------------- */
// Body HTML <ol> lists get the same treatment through .ae-prose ol.
export function NumberedSteps({ steps }: { steps: { title: string; body?: ReactNode }[] }) {
  return (
    <ol className="ae-steps">
      {steps.map((s) => (
        <li key={s.title}>
          <strong>{s.title}</strong>
          {s.body && <> {s.body}</>}
        </li>
      ))}
    </ol>
  );
}

/* 8. Related resource links --------------------------------------------- */
export function ResourceLinks({ title = "Further reading", links }: { title?: string; links: { label: string; href: string }[] }) {
  if (!links.length) return null;
  return (
    <nav className="ae-resources" aria-label={title}>
      <p className="ae-resources-title">{title}</p>
      <ul>
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="ae-resource">
              <span>{l.label}</span>
              <ArrowIcon />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* 9. FAQ accordion ------------------------------------------------------ */
// Native <details>: every answer is in the server HTML (matches FAQPage
// schema), opens with keyboard and without JavaScript.
export function FaqAccordion({ id, title = "Frequently asked questions", faqs }: { id: string; title?: string; faqs: { question: string; answer: string }[] }) {
  if (!faqs.length) return null;
  return (
    <section className="ae-faq" aria-labelledby={id}>
      <SectionHeading id={id}>{title}</SectionHeading>
      <div className="ae-faq-list">
        {faqs.map((f) => (
          <details key={f.question} className="ae-faq-item">
            <summary>
              <span className="ae-faq-q">{f.question}</span>
              <span className="ae-faq-icon" aria-hidden="true" />
            </summary>
            <div className="ae-faq-a">
              <p>{f.answer}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

/* 10. CTA banner -------------------------------------------------------- */
export function CtaBanner({
  eyebrow,
  title,
  children,
  primary,
  secondary,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <section className="ae-cta" aria-label={title}>
      <div className="ae-cta-copy">
        {eyebrow && <p className="ae-cta-eyebrow">{eyebrow}</p>}
        <h2 className="ae-cta-title">{title}</h2>
        {children && <div className="ae-cta-text">{children}</div>}
      </div>
      <div className="ae-cta-actions">
        <Link href={primary.href} className="ae-btn ae-btn--primary">
          {primary.label}
          <ArrowIcon />
        </Link>
        {secondary && (
          <a href={secondary.href} className="ae-btn ae-btn--ghost">
            {secondary.label}
          </a>
        )}
      </div>
    </section>
  );
}

/* Author / reviewer card ------------------------------------------------ */
export function AuthorCard({
  heading,
  name,
  jobTitle,
  bio,
  image,
  profileUrl,
}: {
  heading: string;
  name: string;
  jobTitle: string;
  bio: string;
  image?: string;
  profileUrl: string;
}) {
  const href = profileUrl.replace(/^https?:\/\/[^/]+/, "");
  return (
    <section className="ae-author" aria-labelledby="ae-author-name">
      {image && (
        <Image className="ae-author-photo" src={image} width={112} height={112} alt={`Portrait of ${name}`} sizes="112px" />
      )}
      <div>
        <p className="ae-author-eyebrow">{heading}</p>
        <h2 id="ae-author-name" className="ae-author-name">
          <Link href={href}>{name}</Link>
        </h2>
        <p className="ae-author-role">{jobTitle}</p>
        <p className="ae-author-bio">{bio}</p>
        <Link href={href} className="ae-textlink">
          Read full profile
          <ArrowIcon />
        </Link>
      </div>
    </section>
  );
}

/* Related articles ------------------------------------------------------ */
export interface ArticleCardData {
  href: string;
  title: string;
  description: string;
  category: string;
  minutes: number;
  image?: { src: string; width: number; height: number; alt: string };
}

export function RelatedArticles({ title = "Keep reading", items }: { title?: string; items: ArticleCardData[] }) {
  if (!items.length) return null;
  return (
    <section className="ae-related" aria-labelledby="ae-related-title">
      <div className="ae-related-head">
        <h2 id="ae-related-title" className="ae-related-title">{title}</h2>
        <Link href="/blog/" className="ae-textlink">
          All guides
          <ArrowIcon />
        </Link>
      </div>
      <ul className="ae-cards">
        {items.map((a) => (
          <li key={a.href} className="ae-card">
            {a.image && (
              <div className="ae-card-media">
                <Image src={a.image.src} width={a.image.width} height={a.image.height} alt="" sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" />
              </div>
            )}
            <div className="ae-card-body">
              <p className="ae-card-meta">
                <span className="ae-card-cat">{a.category}</span>
                <span aria-hidden="true">·</span>
                <span>{a.minutes} min read</span>
              </p>
              <h3 className="ae-card-title">
                {/* The whole card is clickable through this link's ::after. */}
                <Link href={a.href} className="ae-card-link">{a.title}</Link>
              </h3>
              <p className="ae-card-desc">{a.description}</p>
              <span className="ae-card-more" aria-hidden="true">
                Read more
                <ArrowIcon />
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
