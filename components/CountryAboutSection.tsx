export interface AboutFactRow {
  label: string;
  value: string;
}

export interface CountryAboutData {
  paragraphs: string[];
  facts: AboutFactRow[];
}

interface CountryAboutSectionProps {
  country: string;
  data: CountryAboutData;
}

/**
 * Clean, minimal, SEO- and GEO-friendly "About <Country>" overview and
 * verified quick-reference table shared across all 7 country guide pages
 * (/study-mbbs-in-<country>-for-indian-students/).
 *
 * Replaces inconsistent/stale legacy tables (removes outdated population and
 * international-student counts, fixes Russia/Georgia/Kazakhstan time-zone
 * errors and "Nur-Sultan" -> "Astana", and adds tables for Moldova & Vietnam).
 */
export default function CountryAboutSection({
  country,
  data,
}: CountryAboutSectionProps) {
  return (
    <section
      id="about-country"
      className="am-about"
      aria-labelledby="am-about-heading"
    >
      <div className="am-about__inner">
        <p className="am-about__eyebrow">Country Overview</p>
        <h2 id="am-about-heading" className="am-about__title">
          About {country}
        </h2>
        <div className="am-about__prose">
          {data.paragraphs.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
        </div>

        <div className="am-table-scroll am-about__table-wrap">
          <table className="am-about__table">
            <caption className="am-about__caption">
              Key country facts for Indian students planning MBBS in {country}
            </caption>
            <thead>
              <tr>
                <th scope="col">Detail</th>
                <th scope="col">{country} Overview</th>
              </tr>
            </thead>
            <tbody>
              {data.facts.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  <td>{row.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
