import type { Metadata } from "next";
import { getAllGuides } from "@/lib/guides";
import { SITE_URL, SITE_NAME } from "@/lib/seo";
import Breadcrumbs from "@/components/Breadcrumbs";

const TITLE = "MBBS Abroad Guides for Indian Students";
const DESCRIPTION =
  "Plain-language guides on studying MBBS abroad: NMC rules, NEET, fees by country, FMGE and choosing a university. Reviewed by Atlas Mentor counsellors.";
const CANONICAL = `${SITE_URL}/blog/`;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, siteName: SITE_NAME, type: "website" },
};

export default function GuidesIndex() {
  const guides = getAllGuides();
  return (
    <main className="single-post">
      <Breadcrumbs items={[{ name: "Home", url: `${SITE_URL}/` }, { name: "Guides", url: CANONICAL }]} />
      <div className="am-guide">
        <h1>{TITLE}</h1>
        <p className="am-guide-lede">
          Straight answers to the questions families ask us most, checked against the current NMC regulations.
        </p>
        <div className="am-guide-cards">
          {guides.map((g) => (
            <a className="am-guide-card" href={`/blog/${g.slug}/`} key={g.slug}>
              <h2>{g.h1}</h2>
              <p>{g.description}</p>
              <span>Read guide →</span>
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}
