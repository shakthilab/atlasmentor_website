import Link from "next/link";
import { getAllGuides } from "@/lib/guides";

// Contextual links from country and university pages to the /blog/ guides.
export default function GuideLinks({ country }: { country?: string }) {
  const guides = getAllGuides();
  if (guides.length === 0) return null;

  const heading = country
    ? `Before you choose a university in ${country}`
    : "Before you choose a university";

  return (
    <nav className="am-guides-strip" aria-label="MBBS abroad guides">
      <div className="am-guides-strip__inner">
        <p className="am-guides-strip__eyebrow">Essential Reading</p>
        <h2 className="am-guides-strip__title">{heading}</h2>
        <ul className="am-guides-strip__grid">
          {guides.map((g) => (
            <li key={g.slug}>
              <Link href={`/blog/${g.slug}/`} className="am-guides-strip__link">
                <span className="am-guides-strip__text">{g.h1}</span>
                <span className="am-guides-strip__meta">
                  Read guide <span aria-hidden="true">&rarr;</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
