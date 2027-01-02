interface EligibilityCard {
  title: string;
  description: string;
  delayMs: number;
}

interface CountryEligibilitySectionProps {
  country: string;
  cards: EligibilityCard[];
}

function TickIcon() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5 13l4 4L19 7"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Georgia-matched 3 + 2 animated Eligibility card layout:
 * - Bordered uppercase "ELIGIBILITY" pill, centered heading & lead (fadeInUp).
 * - Row 1: 3 equal-height cards (0 / 240 / 480ms stagger).
 * - Row 2: 2 wide equal-height cards (480ms stagger).
 * - White cards (#DADADA -> #667CB0 hover border) with 70x70 #667CB0 circular
 *   tick icons featuring Elementor's float hover animation.
 */
export default function CountryEligibilitySection({
  country,
  cards,
}: CountryEligibilitySectionProps) {
  const topRow = cards.length === 5 ? cards.slice(0, 3) : cards;
  const bottomRow = cards.length === 5 ? cards.slice(3, 5) : [];

  const renderCard = (card: EligibilityCard) => (
    <div
      key={card.title}
      className="am-elig__card elementor-invisible"
      data-settings={JSON.stringify({
        animation: "fadeInUp",
        animation_delay: card.delayMs,
      })}
    >
      <div
        className="am-elig__icon elementor-animation-float"
        aria-hidden="true"
      >
        <TickIcon />
      </div>
      <h3 className="am-elig__card-title">{card.title}</h3>
      <p className="am-elig__card-text">{card.description}</p>
    </div>
  );

  return (
    <section
      id="eligibility"
      className="am-elig"
      aria-labelledby="am-elig-heading"
    >
      <div className="am-elig__inner">
        <div
          className="am-elig__header elementor-invisible"
          data-settings={JSON.stringify({ animation: "fadeInUp" })}
        >
          <p className="am-elig__eyebrow">Eligibility</p>
          <h2 id="am-elig-heading" className="am-elig__title">
            Eligibility for MBBS in {country} for Indian Students
          </h2>
          <p className="am-elig__lead">
            Indian students who wish to study MBBS in {country} must meet the
            following requirements
          </p>
        </div>

        <div className={cards.length === 5 ? "am-elig__grid am-elig__grid--3" : "am-elig__grid"}>
          {topRow.map(renderCard)}
        </div>

        {bottomRow.length > 0 && (
          <div className="am-elig__grid am-elig__grid--2">
            {bottomRow.map(renderCard)}
          </div>
        )}
      </div>
    </section>
  );
}

export const RUSSIA_ELIGIBILITY_CARDS: EligibilityCard[] = [
  {
    title: "10+2 Qualification",
    description:
      "Must have completed 12th grade with Physics, Chemistry, Biology (PCB) and English from a recognised board.",
    delayMs: 0,
  },
  {
    title: "Minimum Marks",
    description:
      "At least 50% aggregate marks in PCB for general category students (40% for reserved categories).",
    delayMs: 240,
  },
  {
    title: "NEET Qualification",
    description:
      "Indian students must qualify NEET-UG to apply for MBBS in Russia and sit India's licensing exam after graduation.",
    delayMs: 480,
  },
  {
    title: "Age Requirement",
    description:
      "The student must be at least 17 years old by December 31 of the admission year.",
    delayMs: 480,
  },
  {
    title: "Nationality & Passport",
    description:
      "Valid Indian passport and proof of nationality are required for admission and student visa processing.",
    delayMs: 480,
  },
];

export const VIETNAM_ELIGIBILITY_CARDS: EligibilityCard[] = [
  {
    title: "10+2 Qualification",
    description:
      "Must have completed 12th grade in the Science stream with Physics, Chemistry and Biology (PCB).",
    delayMs: 0,
  },
  {
    title: "Minimum Marks",
    description:
      "General category students typically need 50%–60% aggregate in PCB (lower requirements may apply for reserved categories).",
    delayMs: 240,
  },
  {
    title: "NEET Qualification",
    description:
      "Indian students must qualify NEET-UG to study MBBS in Vietnam and practice in India after graduation.",
    delayMs: 480,
  },
  {
    title: "Age Requirement",
    description:
      "Must be at least 17 years old at the time of admission. Most universities have no upper age limit.",
    delayMs: 480,
  },
  {
    title: "Passport & English Proficiency",
    description:
      "Valid passport, student visa and medical fitness certificate; IELTS/TOEFL may be requested by some universities.",
    delayMs: 480,
  },
];
