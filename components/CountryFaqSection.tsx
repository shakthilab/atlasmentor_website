interface FaqItem {
  question: string;
  answer: string;
}

interface CountryFaqSectionProps {
  country: string;
  countrySlug: string;
  faqs: FaqItem[];
}

/**
 * Unified 2-column FAQ accordion for all 7 country guide pages
 * (/study-mbbs-in-<country>-for-indian-students/).
 *
 * Matches the clean boxed "F. A. Q" pill + left intro with green accent bar
 * and right stacked bordered accordion cards (#c5d0e6 border, #667cb0 when
 * open, #DE8017 bold question text). Uses native <details>/<summary> grouped
 * by `name` so every answer is server-rendered for SEO/GEO and opens cleanly
 * with zero JavaScript.
 *
 * Rendered from the exact same `extractAccordionFAQs(data.body)` array that
 * powers the page's FAQPage JSON-LD schema, guaranteeing 1:1 visible/schema parity.
 */
export default function CountryFaqSection({
  country,
  countrySlug,
  faqs,
}: CountryFaqSectionProps) {
  if (faqs.length === 0) return null;

  const groupName = `faq-${countrySlug}`;

  return (
    <section
      id="faq"
      className="am-faq"
      aria-labelledby="am-faq-heading"
    >
      <div className="am-faq__inner">
        <div className="am-faq__intro">
          <p className="am-faq__eyebrow">F. A. Q</p>
          <h2 id="am-faq-heading" className="am-faq__title">
            Frequently Asked Questions on MBBS in {country}
          </h2>
          <p className="am-faq__lead">
            Planning to study MBBS in {country}? Here are some of the most
            common questions Indian students ask before applying, covering
            eligibility, fees, duration, and career opportunities.
          </p>
          <span className="am-faq__accent" aria-hidden="true" />
        </div>

        <div className="am-faq__list">
          {faqs.map((item, idx) => (
            <details
              key={item.question}
              className="am-faq__item"
              name={groupName}
              open={idx === 0 || undefined}
            >
              <summary className="am-faq__question">
                <span>{item.question}</span>
              </summary>
              <div className="am-faq__answer">
                <p>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
