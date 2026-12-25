import { getAllGuides } from "@/lib/guides";

// Contextual links from country and university pages to the /blog/ guides.
// The guides answer the questions every MBBS-abroad decision depends on
// (is the degree valid in India, NEET, total cost), but before this they were
// linked only from the /blog/ index and each other (4–11 internal links),
// and Google had not discovered them. Rendered from data/guides, so a new
// guide is linked automatically.
export default function GuideLinks({ country }: { country?: string }) {
  const guides = getAllGuides();
  if (guides.length === 0) return null;

  return (
    <nav
      aria-label="MBBS abroad guides"
      style={{ maxWidth: 1140, margin: "0 auto 40px", padding: "0 20px", fontFamily: "Roboto, sans-serif" }}
    >
      <h2 style={{ fontSize: 22, marginBottom: 12 }}>
        {country ? `Before you choose a university in ${country}` : "Before you choose a university"}
      </h2>
      <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 1.8 }}>
        {guides.map((g) => (
          <li key={g.slug}>
            <a href={`/blog/${g.slug}/`} style={{ color: "#DE8017", fontWeight: 600 }}>
              {g.h1}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
