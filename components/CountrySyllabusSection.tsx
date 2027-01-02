"use client";

import { useState } from "react";
import {
  COUNTRY_SYLLABUS_DATA,
  SYLLABUS_PROGRESSION_STAGES,
  SYLLABUS_NMC_CHECKLIST,
} from "@/data/country-syllabus";

interface CountrySyllabusSectionProps {
  country: string;
  countrySlug: string;
}

const COUNTRY_SYLLABUS_META: Record<
  string,
  {
    subtitle: string;
    stat2Label: string;
    stat2Value: string;
    programme: string;
    takeaway2Label: string;
    takeaway2Value: string;
    localLang: string;
    tabSub: (idx: number) => string;
  }
> = {
  russia: {
    subtitle:
      "A 6-year (12 semesters) General Medicine programme (31.05.01) covering fundamental medical sciences, clinical subjects and hospital-based practical training.",
    stat2Label: "Total Semesters",
    stat2Value: "12",
    programme: "General Medicine (31.05.01)",
    takeaway2Label: "Total Semesters",
    takeaway2Value: "12",
    localLang: "Russian",
    tabSub: (i) => `Sem ${i * 2 + 1} – ${i * 2 + 2}`,
  },
  uzbekistan: {
    subtitle:
      "A 6-year (12 semesters) medical programme combining basic sciences, preclinical foundations, clinical specialties and supervised hospital training.",
    stat2Label: "Total Semesters",
    stat2Value: "12",
    programme: "MBBS / MD Equivalent",
    takeaway2Label: "Total Semesters",
    takeaway2Value: "12",
    localLang: "Uzbek / Russian",
    tabSub: (i) => `Sem ${i * 2 + 1} – ${i * 2 + 2}`,
  },
  georgia: {
    subtitle:
      "A 6-year (360 ECTS) English-taught MD programme integrating biomedical sciences, clinical skills, medical ethics and hospital rotations.",
    stat2Label: "Total Credits",
    stat2Value: "360 ECTS",
    programme: "MD (360 ECTS)",
    takeaway2Label: "Total Credits",
    takeaway2Value: "360 ECTS",
    localLang: "Georgian",
    tabSub: () => "60 ECTS",
  },
  kyrgyzstan: {
    subtitle:
      "A 6-year (12 semesters) medical curriculum progressing from foundational sciences to clinical disciplines and supervised hospital practice.",
    stat2Label: "Total Semesters",
    stat2Value: "12",
    programme: "MBBS / MD Equivalent",
    takeaway2Label: "Total Semesters",
    takeaway2Value: "12",
    localLang: "Kyrgyz / Russian",
    tabSub: (i) => `Sem ${i * 2 + 1} – ${i * 2 + 2}`,
  },
  kazakhstan: {
    subtitle:
      "A 6-year (12 semesters) medical curriculum combining biomedical sciences, clinical medicine, diagnostics and hospital-based practical training.",
    stat2Label: "Total Semesters",
    stat2Value: "12",
    programme: "MBBS / MD Equivalent",
    takeaway2Label: "Total Semesters",
    takeaway2Value: "12",
    localLang: "Kazakh / Russian",
    tabSub: (i) => `Sem ${i * 2 + 1} – ${i * 2 + 2}`,
  },
  moldova: {
    subtitle:
      "A 6-year (360 ECTS) integrated MD programme covering biomedical foundations, clinical competencies and advanced hospital rotations.",
    stat2Label: "Total Credits",
    stat2Value: "360 ECTS",
    programme: "Integrated MD (360 ECTS)",
    takeaway2Label: "Total Credits",
    takeaway2Value: "360 ECTS",
    localLang: "Romanian",
    tabSub: () => "60 ECTS",
  },
  vietnam: {
    subtitle:
      "A 6-year (12 semesters) medical curriculum spanning fundamental sciences, preclinical diagnostics, clinical medicine and hospital practice.",
    stat2Label: "Total Semesters",
    stat2Value: "12",
    programme: "MBBS / MD Equivalent",
    takeaway2Label: "Total Semesters",
    takeaway2Value: "12",
    localLang: "Vietnamese",
    tabSub: (i) => `Sem ${i * 2 + 1} – ${i * 2 + 2}`,
  },
};

function BooksStethoscopeIllustration() {
  return (
    <div className="am-syl__illus" aria-hidden="true">
      <svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="90" cy="92" r="76" fill="#e6f0fd" />
        {/* Bottom book */}
        <rect x="26" y="114" width="118" height="22" rx="4" fill="#155bc5" />
        <rect x="30" y="118" width="106" height="14" rx="2" fill="#f8fbff" />
        <rect x="26" y="114" width="12" height="22" rx="4" fill="#0b2c6f" />
        <rect x="132" y="118" width="12" height="14" rx="1" fill="#dbeafe" />
        {/* Top book */}
        <rect x="34" y="92" width="106" height="22" rx="4" fill="#1f6fe5" />
        <rect x="38" y="96" width="94" height="14" rx="2" fill="#f1f6ff" />
        <rect x="34" y="92" width="12" height="22" rx="4" fill="#0d3a8a" />
        <circle cx="56" cy="103" r="3" fill="#ffffff" />
        <path d="M56 101.2v3.6M54.2 103h3.6" stroke="#155bc5" strokeWidth="1.2" strokeLinecap="round" />
        {/* Stethoscope draped over books */}
        <path
          d="M66 56c0-18 14-26 30-26 16 0 28 8 28 28 0 15-8 24-22 28-14 4-24 10-24 22"
          stroke="#0b2c6f"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M66 56v12M124 58v10"
          stroke="#3b82f6"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx="78" cy="108" r="10" fill="#0b2c6f" />
        <circle cx="78" cy="108" r="6" fill="#60a5fa" />
        <circle cx="78" cy="108" r="2.5" fill="#e6f0fd" />
        <circle cx="66" cy="70" r="4" fill="#0b2c6f" />
        <circle cx="124" cy="70" r="4" fill="#0b2c6f" />
        {/* Ground shadow */}
        <ellipse cx="88" cy="142" rx="58" ry="6" fill="rgba(11, 44, 111, 0.12)" />
      </svg>
    </div>
  );
}

/**
 * Interactive, SEO- and GEO-friendly Year-Wise MBBS Syllabus section placed
 * directly after Admission Process & Documents Required on all 7 country guide
 * pages (/study-mbbs-in-<country>-for-indian-students/).
 *
 * Matches the executive banner + 2x2 stat card + interactive Year 1-6 tabs +
 * Key Takeaways sidebar + Clinical Training bar, followed by the 4-stage
 * progression overview and 8-point NMC FMGL 2021 checklist.
 */
export default function CountrySyllabusSection({
  country,
  countrySlug,
}: CountrySyllabusSectionProps) {
  const key = countrySlug.toLowerCase();
  const data = COUNTRY_SYLLABUS_DATA[key];
  const meta = COUNTRY_SYLLABUS_META[key];
  const [activeYear, setActiveYear] = useState(0);

  if (!data || !meta) return null;

  return (
    <section
      id="mbbs-syllabus"
      className="am-syl"
      aria-labelledby="am-syl-heading"
    >
      <div className="am-syl__inner">
        {/* Top Royal-Blue Banner with 2×2 Summary Grid */}
        <div className="am-syl__banner">
          <div className="am-syl__banner-copy">
            <span className="am-syl__banner-pill">MBBS Curriculum</span>
            <h2 id="am-syl-heading" className="am-syl__banner-title">
              MBBS Syllabus in {country} &ndash; Year-Wise Subjects &amp;
              Curriculum
            </h2>
            <p className="am-syl__banner-sub">{meta.subtitle}</p>
          </div>

          <div className="am-syl__banner-stats" role="list" aria-label={`${country} curriculum summary`}>
            <div className="am-syl__bstat" role="listitem">
              <span className="am-syl__bstat-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M16 3v4M8 3v4M3 10h18" />
                </svg>
              </span>
              <span className="am-syl__bstat-copy">
                <span className="am-syl__bstat-label">Course Duration</span>
                <strong>6 Years</strong>
              </span>
            </div>

            <div className="am-syl__bstat" role="listitem">
              <span className="am-syl__bstat-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 10l10-5 10 5-10 5-10-5z" />
                  <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 10v6" />
                </svg>
              </span>
              <span className="am-syl__bstat-copy">
                <span className="am-syl__bstat-label">{meta.stat2Label}</span>
                <strong>{meta.stat2Value}</strong>
              </span>
            </div>

            <div className="am-syl__bstat" role="listitem">
              <span className="am-syl__bstat-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 5.5A2.5 2.5 0 016.5 3H12v18H6.5A2.5 2.5 0 014 18.5v-13zM20 5.5A2.5 2.5 0 0017.5 3H12v18h5.5a2.5 2.5 0 002.5-2.5v-13z" />
                </svg>
              </span>
              <span className="am-syl__bstat-copy">
                <span className="am-syl__bstat-label">Programme</span>
                <strong>{meta.programme}</strong>
              </span>
            </div>

            <div className="am-syl__bstat" role="listitem">
              <span className="am-syl__bstat-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 21V7a2 2 0 012-2h12a2 2 0 012 2v14M9 21v-4h6v4M12 8v5M9.5 10.5h5" />
                </svg>
              </span>
              <span className="am-syl__bstat-copy">
                <span className="am-syl__bstat-label">Curriculum</span>
                <strong>Theory + Practical + Clinical Training</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Main Interactive 2-Column Layout */}
        <div className="am-syl__main">
          <div className="am-syl__tabs-col">
            <h3 className="am-syl__section-title">
              Year-Wise MBBS Subjects in {country}
            </h3>
            <p className="am-syl__section-sub">
              A structured six-year curriculum that progresses from basic
              medical sciences to advanced clinical training and hospital
              rotations.
            </p>

            {/* Year 1–6 Tabs */}
            <div
              className="am-syl__tablist"
              role="tablist"
              aria-label={`Select MBBS study year in ${country}`}
            >
              {data.years.map((yr, idx) => {
                const isSelected = idx === activeYear;
                return (
                  <button
                    key={yr.year}
                    type="button"
                    role="tab"
                    id={`am-syl-tab-${key}-${idx}`}
                    aria-selected={isSelected}
                    aria-controls={`am-syl-panel-${key}-${idx}`}
                    onClick={() => setActiveYear(idx)}
                    className={`am-syl__tab${isSelected ? " is-active" : ""}`}
                  >
                    <span className="am-syl__tab-year">{yr.year}</span>
                    <span className="am-syl__tab-sub">{meta.tabSub(idx)}</span>
                  </button>
                );
              })}
            </div>

            {/* All 6 Panels kept in SSR HTML for SEO/GEO indexing */}
            <div className="am-syl__panels">
              {data.years.map((yr, idx) => {
                const isSelected = idx === activeYear;
                return (
                  <div
                    key={yr.year}
                    role="tabpanel"
                    id={`am-syl-panel-${key}-${idx}`}
                    aria-labelledby={`am-syl-tab-${key}-${idx}`}
                    hidden={!isSelected}
                    className="am-syl__panel"
                  >
                    <BooksStethoscopeIllustration />
                    <div className="am-syl__panel-body">
                      <span className="am-syl__panel-pill">
                        {yr.year.toUpperCase()}
                        {yr.meta ? ` (${yr.meta.toUpperCase()})` : ""}
                      </span>
                      <h4 className="am-syl__panel-title">{yr.title}</h4>
                      {yr.summary && (
                        <p className="am-syl__panel-desc">{yr.summary}</p>
                      )}
                      <ul className="am-syl__subjects">
                        {yr.subjects.map((subject) => (
                          <li key={subject} className="am-syl__subject">
                            <span className="am-syl__check" aria-hidden="true">
                              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M3.5 8.5l2.8 2.8 6.2-6.2" />
                              </svg>
                            </span>
                            <span>{subject}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Key Takeaways Sidebar */}
          <aside className="am-syl__aside" aria-labelledby="am-syl-takeaways-heading">
            <div className="am-syl__aside-head">
              <span className="am-syl__aside-badge" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="5" />
                  <circle cx="12" cy="12" r="1.5" fill="currentColor" />
                </svg>
              </span>
              <h3 id="am-syl-takeaways-heading" className="am-syl__aside-title">
                Key Takeaways
              </h3>
            </div>

            <dl className="am-syl__takeaways">
              <div className="am-syl__tk-row">
                <span className="am-syl__tk-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 10l10-5 10 5-10 5-10-5z" />
                    <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
                  </svg>
                </span>
                <div>
                  <dt>Duration:</dt>
                  <dd>6 Years</dd>
                </div>
              </div>

              <div className="am-syl__tk-row">
                <span className="am-syl__tk-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 5.5A2.5 2.5 0 016.5 3H12v18H6.5A2.5 2.5 0 014 18.5v-13zM20 5.5A2.5 2.5 0 0017.5 3H12v18h5.5a2.5 2.5 0 002.5-2.5v-13z" />
                  </svg>
                </span>
                <div>
                  <dt>{meta.takeaway2Label}:</dt>
                  <dd>{meta.takeaway2Value}</dd>
                </div>
              </div>

              <div className="am-syl__tk-row">
                <span className="am-syl__tk-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 3v6a4 4 0 008 0V3M9 13v2a5 5 0 0010 0v-2" />
                    <circle cx="19" cy="11" r="2" />
                  </svg>
                </span>
                <div>
                  <dt>Programme:</dt>
                  <dd>{meta.programme}</dd>
                </div>
              </div>

              <div className="am-syl__tk-row">
                <span className="am-syl__tk-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 6h9M8.5 4v2M6 6c0 4.5 2.5 7 6 8.5M11 6c-1 3.5-3.5 6.5-6.5 8M14 20l3.5-9 3.5 9M15.2 17h4.6" />
                  </svg>
                </span>
                <div>
                  <dt>Medium:</dt>
                  <dd>English (with {meta.localLang} for clinical communication)</dd>
                </div>
              </div>

              <div className="am-syl__tk-row">
                <span className="am-syl__tk-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 21V7a2 2 0 012-2h12a2 2 0 012 2v14M9 21v-4h6v4M12 8v5M9.5 10.5h5" />
                  </svg>
                </span>
                <div>
                  <dt>Training:</dt>
                  <dd>Theory, Practical &amp; Hospital Rotations</dd>
                </div>
              </div>
            </dl>

            <div className="am-syl__aside-note">
              <span className="am-syl__note-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5M12 8h.01" />
                </svg>
              </span>
              <p>
                <strong>Note:</strong> The subject sequence and clinical
                training may vary by university. Always check the latest
                curriculum from the chosen university.
              </p>
            </div>
          </aside>
        </div>

        {/* Full-Width Clinical Training Strip */}
        <div className="am-syl__clinical-bar">
          <div className="am-syl__clinical-head">
            <span className="am-syl__clinical-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 21V7a2 2 0 012-2h12a2 2 0 012 2v14M9 21v-4h6v4M12 8v5M9.5 10.5h5" />
              </svg>
            </span>
            <strong>{data.clinicalTitle}</strong>
          </div>
          <p className="am-syl__clinical-text">{data.clinicalText}</p>
        </div>

        {data.importantNote && (
          <div className="am-syl__important">
            <span className="am-syl__note-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5M12 8h.01" />
              </svg>
            </span>
            <p>
              <strong>Important for Indian students:</strong> {data.importantNote}
            </p>
          </div>
        )}

        {/* Common 4-Stage Progression Overview */}
        <div className="am-syl__prog-block">
          <h3 className="am-syl__subhead">
            What do students study during six years of MBBS abroad?
          </h3>
          <p className="am-syl__sublead">
            Medical education generally progresses from fundamental medical
            sciences to clinical subjects and supervised practical learning.
          </p>

          <div className="am-syl__prog-grid">
            {SYLLABUS_PROGRESSION_STAGES.map((st) => (
              <div key={st.period} className="am-syl__prog-card">
                <div className="am-syl__prog-period">{st.period}</div>
                <p className="am-syl__prog-stage">{st.stage}</p>
                <span className="am-syl__prog-tag">{st.tag}</span>
                <p className="am-syl__prog-desc">{st.desc}</p>
                <p className="am-syl__prog-label">{st.label}:</p>
                <div className="am-syl__chips">
                  {st.items.map((item) => (
                    <span key={item} className="am-syl__chip">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <p className="am-syl__prog-note">
            <strong>Note:</strong> This is a general educational overview, not a
            universal six-year syllabus. The duration of the academic programme
            and the separate internship requirements must be verified for each
            institution.
          </p>
        </div>

        {/* Common 8-Point NMC Checklist */}
        <div className="am-syl__nmc-card">
          <h3 className="am-syl__subhead">
            Does the MBBS syllabus abroad meet NMC requirements?
          </h3>
          <p className="am-syl__sublead">
            Indian students planning to study medicine abroad should verify that
            their selected university and medical programme satisfy the
            applicable National Medical Commission (NMC) Foreign Medical
            Graduate Licentiate Regulations, 2021. Important requirements
            include:
          </p>

          <ol className="am-syl__nmc-grid">
            {SYLLABUS_NMC_CHECKLIST.map((item, idx) => (
              <li key={item.label} className="am-syl__nmc-item">
                <span className="am-syl__nmc-num" aria-hidden="true">
                  {idx + 1}
                </span>
                <div>
                  <strong>{item.label}:</strong> {item.text}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
