export interface SafetyBullet {
  label: string;
  text: string;
}

export interface CountrySafetyData {
  lead: string;
  safetyPoints: SafetyBullet[];
  challenges: SafetyBullet[];
  advisoryNote: string;
}

interface CountrySafetySectionProps {
  country: string;
  data: CountrySafetyData;
}

/**
 * Minimal, editorial, SEO- and GEO-friendly Student Life, Safety & Challenges
 * section shared across all 7 country guide pages
 * (/study-mbbs-in-<country>-for-indian-students/).
 *
 * Uses a clean 2-column bulleted layout with zero heavy shadows or clutter,
 * honest Embassy/MEA advisory guidance, and practical country-specific points
 * on campus safety, climate, local language, and FMGE/NExT preparation.
 */
export default function CountrySafetySection({
  country,
  data,
}: CountrySafetySectionProps) {
  return (
    <section
      id="student-safety"
      className="am-safety"
      aria-labelledby="am-safety-heading"
    >
      <div className="am-safety__inner">
        <p className="am-safety__eyebrow">Student Safety</p>
        <h2 id="am-safety-heading" className="am-safety__title">
          Student Life, Safety and Challenges in {country}
        </h2>
        <p className="am-safety__lead">{data.lead}</p>

        <div className="am-safety__grid">
          <div className="am-safety__col">
            <h3 className="am-safety__subhead">Safety points to know</h3>
            <ul className="am-safety__list">
              {data.safetyPoints.map((item) => (
                <li key={item.label}>
                  <strong>{item.label}.</strong> {item.text}
                </li>
              ))}
            </ul>
          </div>

          <div className="am-safety__col">
            <h3 className="am-safety__subhead">Common challenges</h3>
            <ul className="am-safety__list">
              {data.challenges.map((item) => (
                <li key={item.label}>
                  <strong>{item.label}.</strong> {item.text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="am-safety__advisory">{data.advisoryNote}</p>
      </div>
    </section>
  );
}
