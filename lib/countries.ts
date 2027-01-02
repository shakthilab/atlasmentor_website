import fs from "fs";
import path from "path";
import type { CountrySafetyData } from "@/components/CountrySafetySection";
import type { CountryAboutData } from "@/components/CountryAboutSection";
import { COUNTRY_NAMES } from "@/lib/seo";

export interface CountryHeroMeta {
  slug: string;
  name: string;
  region: string;
  capital: string;
  heroImage: string;
  heroAlt: string;
  guideSummary: string;
  hubSummary: string;
  duration: string;
  medium: string;
  degree: string;
  scholarshipNote: { label: string; text: string };
}

export const COUNTRY_HERO_META: Record<string, CountryHeroMeta> = {
  russia: {
    slug: "russia",
    name: "Russia",
    region: "Eastern Europe & Eurasia",
    capital: "Moscow",
    heroImage: "/images/country-heroes/russia.webp",
    heroAlt: "Moscow Kremlin skyline behind a royal blue map silhouette filled with the Russian flag",
    guideSummary:
      "Compare fees, NMC FMGL 2021 rules, NEET-UG eligibility and English-medium medical universities in Russia for Indian students.",
    hubSummary:
      "Browse all medical universities in Russia for Indian students covered by Atlas Mentor, with cities, tuition ranges, eligibility checks and detailed guides.",
    duration: "6 Years (incl. internship)",
    medium: "English-medium",
    degree: "MD (MBBS equiv.)",
    scholarshipNote: {
      label: "Russian Government quota.",
      text: "Russia offers a limited number of state-funded seats to foreign students each year through a competitive selection run by Russian cultural centres. Seats in medicine are few, and you apply directly, not through an agent. Some universities also offer small merit-based fee discounts.",
    },
  },
  uzbekistan: {
    slug: "uzbekistan",
    name: "Uzbekistan",
    region: "Central Asia",
    capital: "Tashkent",
    heroImage: "/images/country-heroes/uzbekistan.webp",
    heroAlt: "Samarkand Registan domes behind a royal blue map silhouette filled with the Uzbekistan flag",
    guideSummary:
      "Compare fees, NMC FMGL 2021 rules, NEET-UG eligibility and English-medium medical universities in Uzbekistan for Indian students.",
    hubSummary:
      "Browse all medical universities in Uzbekistan for Indian students covered by Atlas Mentor, including Samarkand, Tashkent, Bukhara, Andijan and more.",
    duration: "6 Years (incl. internship)",
    medium: "English-medium",
    degree: "MD / MBBS equiv.",
    scholarshipNote: {
      label: "University & government options.",
      text: "Government scholarships for Indian MBBS students in Uzbekistan are very limited. Check individual university notices directly for any partial merit-based tuition waivers before applying.",
    },
  },
  georgia: {
    slug: "georgia",
    name: "Georgia",
    region: "South Caucasus",
    capital: "Tbilisi",
    heroImage: "/images/country-heroes/georgia.webp",
    heroAlt: "Tbilisi Old Town and Bridge of Peace behind a royal blue map silhouette filled with the Georgian Five-Cross flag",
    guideSummary:
      "Compare fees, NMC FMGL 2021 rules, NEET-UG eligibility and English-medium medical universities in Georgia for Indian students.",
    hubSummary:
      "Browse all medical universities in Georgia for Indian students covered by Atlas Mentor, including Tbilisi State Medical University, European University and Batumi.",
    duration: "6 Years (incl. internship)",
    medium: "English-medium",
    degree: "MD (MBBS equiv.)",
    scholarshipNote: {
      label: "University merit discounts.",
      text: "Government scholarships for international MBBS students are rare in Georgia, though some private universities offer partial merit-based fee reductions. Confirm current eligibility directly with the university.",
    },
  },
  kazakhstan: {
    slug: "kazakhstan",
    name: "Kazakhstan",
    region: "Central Asia",
    capital: "Astana",
    heroImage: "/images/country-heroes/kazakhstan.webp",
    heroAlt: "Astana skyline and Baiterek Tower behind a royal blue map silhouette filled with the Kazakhstan flag",
    guideSummary:
      "Compare fees, NMC FMGL 2021 rules, NEET-UG eligibility and English-medium medical universities in Kazakhstan for Indian students.",
    hubSummary:
      "Browse all medical universities in Kazakhstan for Indian students covered by Atlas Mentor, including KazNMU, Astana Medical University and Al-Farabi KazNU.",
    duration: "6 Years (incl. internship)",
    medium: "English-medium",
    degree: "MD / MBBS equiv.",
    scholarshipNote: {
      label: "University & government options.",
      text: "Government scholarships for Indian MBBS students in Kazakhstan are very limited. Confirm directly with the university whether any merit-based tuition discounts apply for the current intake.",
    },
  },
  kyrgyzstan: {
    slug: "kyrgyzstan",
    name: "Kyrgyzstan",
    region: "Central Asia",
    capital: "Bishkek",
    heroImage: "/images/country-heroes/kyrgyzstan.webp",
    heroAlt: "Bishkek and Tian Shan mountains behind a royal blue map silhouette filled with the Kyrgyzstan flag",
    guideSummary:
      "Compare fees, NMC FMGL 2021 rules, NEET-UG eligibility and English-medium medical universities in Kyrgyzstan for Indian students.",
    hubSummary:
      "Browse all medical universities in Kyrgyzstan for Indian students covered by Atlas Mentor, including KRSU, Osh State Medical, Jalal-Abad and IHSM.",
    duration: "6 Years (incl. internship)",
    medium: "English-medium",
    degree: "MD / MBBS equiv.",
    scholarshipNote: {
      label: "Low-tuition advantage.",
      text: "Scholarships for Indian MBBS students in Kyrgyzstan are rare, though overall tuition fees are among the most affordable abroad. Confirm any merit-based fee concessions directly with the university.",
    },
  },
  moldova: {
    slug: "moldova",
    name: "Moldova",
    region: "Eastern Europe",
    capital: "Chișinău",
    heroImage: "/images/country-heroes/moldova.webp",
    heroAlt: "Chișinău Triumphal Arch and skyline behind a royal blue map silhouette filled with the Moldova flag",
    guideSummary:
      "Compare fees, NMC FMGL 2021 rules, NEET-UG eligibility and admission details for studying MBBS in Moldova for Indian students.",
    hubSummary:
      "Explore medical university options in Moldova for Indian students covered by Atlas Mentor, including Nicolae Testemitanu State University (USMF).",
    duration: "6 Years (incl. internship)",
    medium: "English-medium",
    degree: "MD (MBBS equiv.)",
    scholarshipNote: {
      label: "Limited scholarship availability.",
      text: "Scholarships for Indian MBBS students in Moldova are rare. Most Indian students are self-financed or use an education loan from an Indian bank.",
    },
  },
  vietnam: {
    slug: "vietnam",
    name: "Vietnam",
    region: "Southeast Asia",
    capital: "Hanoi",
    heroImage: "/images/country-heroes/vietnam.webp",
    heroAlt: "Hanoi skyline and coastal landscape behind a royal blue map silhouette filled with the Vietnam flag",
    guideSummary:
      "Compare fees, NMC FMGL 2021 rules, NEET-UG eligibility and admission details for studying MBBS in Vietnam for Indian students.",
    hubSummary:
      "Explore medical university options in Vietnam for Indian students covered by Atlas Mentor, including Buon Ma Thuot Medical University.",
    duration: "6 Years (incl. internship)",
    medium: "English-medium",
    degree: "MD / MBBS equiv.",
    scholarshipNote: {
      label: "Limited scholarship availability.",
      text: "Scholarships for Indian MBBS students in Vietnam are rare. Most Indian students are self-financed or check with Indian banks and NBFCs for eligible education loan options.",
    },
  },
};

export function getCountryHeroMeta(countrySlug: string): CountryHeroMeta | null {
  const key = countrySlug.toLowerCase();
  return COUNTRY_HERO_META[key] || null;
}

export function isKnownCountrySlug(slug: string): boolean {
  return Boolean(COUNTRY_NAMES[slug.toLowerCase()]);
}

export interface SplitCountryHeroResult {
  /** Injected Quick Facts / Fees / CTA HTML rescued from inside the legacy hero section. */
  extractedSummaryHtml: string;
  /** Body HTML with the legacy hero banner section removed (exact match only). */
  bodyHtml: string;
}

/**
 * Finds the balanced outer `<section class="... elementor-top-section ...">...`
 * range in scraped Elementor HTML so nested inner sections are handled safely.
 */
function findFirstTopSectionRange(html: string): { start: number; end: number } | null {
  const startMatch = html.match(/<section\b[^>]*class="[^"]*\belementor-top-section\b[^"]*"[^>]*>/i);
  if (!startMatch || startMatch.index === undefined) return null;

  const start = startMatch.index;
  const tagRe = /<\/?section\b[^>]*>/gi;
  tagRe.lastIndex = start;
  let depth = 0;
  let match: RegExpExecArray | null;

  while ((match = tagRe.exec(html)) !== null) {
    if (match[0].startsWith("</")) {
      depth--;
      if (depth === 0) {
        return { start, end: tagRe.lastIndex };
      }
    } else {
      depth++;
    }
  }
  return null;
}

/**
 * Removes the legacy Elementor hero `<section>` (which used baked-in-text
 * background images and broken `#explore-universities` breadcrumbs) while
 * rescuing the Quick Facts box, MBBS Fees table, and CTA link that were
 * previously injected inside the hero section on the 7 country guide pages.
 */
export function splitLegacyCountryHero(html: string, variant: "hub" | "guide"): SplitCountryHeroResult {
  const range = findFirstTopSectionRange(html);
  if (!range) {
    return { extractedSummaryHtml: "", bodyHtml: html };
  }

  let extractedSummaryHtml = "";
  if (variant === "guide") {
    const heroHtml = html.slice(range.start, range.end);
    const qfStart = heroHtml.indexOf('<div style="max-width:900px;margin:24px auto;');
    const bcMarker = heroHtml.indexOf("elementor-widget-icon-list");
    if (qfStart !== -1 && bcMarker !== -1 && bcMarker > qfStart) {
      const bcDivStart = heroHtml.lastIndexOf("<div", bcMarker);
      if (bcDivStart > qfStart) {
        extractedSummaryHtml = heroHtml.slice(qfStart, bcDivStart).trim();
      }
    }
  }

  const bodyHtml = html.slice(0, range.start) + html.slice(range.end);
  return { extractedSummaryHtml, bodyHtml };
}

export interface SplitCountryLoanResult {
  beforeLoanHtml: string;
  afterLoanHtml: string;
}

/**
 * Finds every balanced outer `<section class="... elementor-top-section ...">`
 * range in scraped Elementor HTML.
 */
function findAllTopSectionRanges(html: string): { start: number; end: number; content: string }[] {
  const ranges: { start: number; end: number; content: string }[] = [];
  const openRe = /<section\b[^>]*class="[^"]*\belementor-top-section\b[^"]*"[^>]*>/gi;
  let openMatch: RegExpExecArray | null;

  while ((openMatch = openRe.exec(html)) !== null) {
    const start = openMatch.index;
    const tagRe = /<\/?section\b[^>]*>/gi;
    tagRe.lastIndex = start;
    let depth = 0;
    let end = start;
    let tm: RegExpExecArray | null;

    while ((tm = tagRe.exec(html)) !== null) {
      if (tm[0].startsWith("</")) {
        depth--;
        if (depth === 0) {
          end = tagRe.lastIndex;
          break;
        }
      } else {
        depth++;
      }
    }

    if (end > start) {
      ranges.push({ start, end, content: html.slice(start, end) });
      openRe.lastIndex = end;
    }
  }

  return ranges;
}

/**
 * Strips any inconsistent legacy Elementor `LOAN` top section from a country
 * guide page and splits the remaining HTML right before its `F. A. Q` section
 * so the unified `<CountryLoanSection />` renders in the exact same position
 * on all 7 countries (including Vietnam, which previously had none).
 */
export function splitCountryLoanSection(html: string): SplitCountryLoanResult {
  const sections = findAllTopSectionRanges(html);
  const loanSections = sections.filter(
    (s) =>
      /education loan|>\s*LOAN\s*</i.test(s.content) &&
      !/F\.\s*A\.\s*Q|Frequently Asked Questions/i.test(s.content)
  );

  // Remove legacy loan sections from end to start so indices stay valid.
  let cleaned = html;
  for (let i = loanSections.length - 1; i >= 0; i--) {
    const s = loanSections[i];
    cleaned = cleaned.slice(0, s.start) + cleaned.slice(s.end);
  }

  const remainingSections = findAllTopSectionRanges(cleaned);
  const faqSection = remainingSections.find((s) =>
    /F\.\s*A\.\s*Q|Frequently Asked Questions/i.test(s.content)
  );

  if (!faqSection) {
    return { beforeLoanHtml: cleaned, afterLoanHtml: "" };
  }

  // Preserve the Elementor page-ID wrapper (e.g. `.elementor-1931`) around the
  // trailing FAQ section so all page-scoped accordion/padding CSS still applies.
  const elementorOpenMatch = cleaned.match(
    /<div\s[^>]*class="[^"]*\belementor\b[^"]*\belementor-\d+\b[^"]*"[^>]*>/i
  );
  const elementorOpen = elementorOpenMatch ? elementorOpenMatch[0] : "";
  const hasPageContentOpen = /<div\s+class="page-content">/i.test(cleaned);

  let beforeLoanHtml = cleaned.slice(0, faqSection.start);
  let afterLoanHtml = cleaned.slice(faqSection.start);

  if (elementorOpen) {
    const closeSuffix = hasPageContentOpen ? "</div></div>" : "</div>";
    const openPrefix = hasPageContentOpen
      ? `<div class="page-content">${elementorOpen}`
      : elementorOpen;
    beforeLoanHtml = `${beforeLoanHtml}${closeSuffix}`;
    afterLoanHtml = `${openPrefix}${afterLoanHtml}`;
  }

  return { beforeLoanHtml, afterLoanHtml };
}

export interface SplitEligibilityResult {
  beforeEligibilityHtml: string;
  afterEligibilityHtml: string;
  found: boolean;
}

/**
 * Splits a country guide's body HTML around its legacy Elementor `Eligibility`
 * top section, preserving the `.elementor-<id>` wrapper on both halves so
 * every page-scoped style on surrounding sections (e.g. Universities grid)
 * stays intact.
 */
export function splitEligibilitySection(html: string): SplitEligibilityResult {
  const sections = findAllTopSectionRanges(html);
  const eligSection = sections.find((s) => />\s*Eligibility\s*<\/h\d>/i.test(s.content));
  if (!eligSection) {
    return { beforeEligibilityHtml: html, afterEligibilityHtml: "", found: false };
  }

  const elementorOpenMatch = html.match(
    /<div\s[^>]*class="[^"]*\belementor\b[^"]*\belementor-\d+\b[^"]*"[^>]*>/i
  );
  const elementorOpen = elementorOpenMatch ? elementorOpenMatch[0] : "";
  const hasPageContentOpen = /<div\s+class="page-content">/i.test(html);

  let beforeEligibilityHtml = html.slice(0, eligSection.start);
  let afterEligibilityHtml = html.slice(eligSection.end);

  if (elementorOpen) {
    const closeSuffix = hasPageContentOpen ? "</div></div>" : "</div>";
    const openPrefix = hasPageContentOpen
      ? `<div class="page-content">${elementorOpen}`
      : elementorOpen;
    beforeEligibilityHtml = `${beforeEligibilityHtml}${closeSuffix}`;
    afterEligibilityHtml = `${openPrefix}${afterEligibilityHtml}`;
  }

  return { beforeEligibilityHtml, afterEligibilityHtml, found: true };
}

export const COUNTRY_SAFETY_DATA: Record<string, CountrySafetyData> = {
  russia: {
    lead: "Major university cities such as Kazan, Ufa, Orenburg, Samara and Volgograd host large Indian student communities and remain popular MBBS destinations, but location matters — always review current Embassy of India advisories before choosing a city.",
    safetyPoints: [
      {
        label: "Border regions",
        text: "Check the latest Embassy of India in Moscow advisories before considering any university located near border regions, and confirm campus safety conditions directly with the university.",
      },
      {
        label: "Water bodies",
        text: "Follow official Embassy cautions around rivers and lakes — avoid swimming in unsupervised water bodies, especially in unfamiliar currents or weather.",
      },
      {
        label: "Unverified job offers",
        text: "Do not accept work offers from unknown agents while on a student visa. Stay strictly within the terms of your student visa and consult the Embassy if approached.",
      },
      {
        label: "Embassy registration",
        text: "Register with the Embassy of India's education wing after arrival and keep passport, visa and university ID copies accessible so you can be reached in an emergency.",
      },
    ],
    challenges: [
      {
        label: "Winter climate",
        text: "Temperatures in many Russian cities drop well below freezing for several months. Budget for proper winter coats, boots and thermal clothing during your first month.",
      },
      {
        label: "Local language",
        text: "Although lectures are offered in English, daily life and hospital clinical postings require working Russian to communicate comfortably with patients.",
      },
      {
        label: "FMGE / NExT preparation",
        text: "Russian university exams and India's FMGE/NExT test different formats. Students who begin structured exam preparation from Year 3 adjust far more smoothly.",
      },
      {
        label: "Banking & travel planning",
        text: "International payment restrictions can slow tuition transfers, and direct flight options are fewer than before — plan fee transfers and travel schedules well ahead of deadlines.",
      },
    ],
    advisoryNote:
      "Always check the latest advisories from the Embassy of India in Moscow and India's Ministry of External Affairs (MEA) before paying tuition or relocating to Russia.",
  },
  uzbekistan: {
    lead: "Cities such as Tashkent, Samarkand, Bukhara and Andijan are generally regarded as welcoming for Indian medical students, with growing Indian student communities and supervised university hostels.",
    safetyPoints: [
      {
        label: "Campus & hostel security",
        text: "Most medical universities maintain gated hostels with security staff and visitor logs. Review exact hostel rules and curfew timings before arriving.",
      },
      {
        label: "Local laws & registration",
        text: "Foreign students must keep temporary residence registration updated through the university and carry ID documents when travelling between cities.",
      },
      {
        label: "Health & travel insurance",
        text: "Carry valid medical insurance covering clinic visits, hospitalisation and emergencies throughout the academic year.",
      },
      {
        label: "Embassy registration",
        text: "Register with the Embassy of India in Tashkent after arrival so consular support is straightforward in an emergency.",
      },
    ],
    challenges: [
      {
        label: "Local language in clinics",
        text: "English is used for academic teaching, but basic Uzbek or Russian helps significantly during hospital rotations and everyday errands.",
      },
      {
        label: "Seasonal extremes",
        text: "Summers can be hot and dry while winters turn cold, so pack layered clothing suited to both seasons.",
      },
      {
        label: "Food & dietary adjustment",
        text: "Vegetarian and Indian food options are expanding around student areas, though cooking facilities in hostels often make daily meals easier and cheaper.",
      },
      {
        label: "FMGE / NExT preparation",
        text: "Align clinical study with Indian licensing exam expectations early rather than waiting until the final year.",
      },
    ],
    advisoryNote:
      "Always check the latest advisories from the Embassy of India in Tashkent and India's Ministry of External Affairs (MEA) before finalising admission or travel.",
  },
  georgia: {
    lead: "Tbilisi, Batumi and Kutaisi are known for student-friendly neighbourhoods, reliable public transport and established international communities, making Georgia a well-travelled MBBS destination for Indian students.",
    safetyPoints: [
      {
        label: "Everyday city safety",
        text: "Major university districts in Tbilisi and Batumi generally have low street-crime rates and responsive emergency services; follow normal urban precautions at night.",
      },
      {
        label: "Verified accommodation",
        text: "Choose university-recommended hostels or written-lease apartments near campus, and verify landlord registration and utility terms before paying deposits.",
      },
      {
        label: "Student visa & TRC compliance",
        text: "Track student visa and temporary residence permit (TRC) renewal deadlines carefully so your legal stay stays uninterrupted.",
      },
      {
        label: "Embassy registration",
        text: "Register with the Embassy of India serving Georgia (Tbilisi) after arrival and keep emergency contacts saved on your phone.",
      },
    ],
    challenges: [
      {
        label: "Higher living costs",
        text: "Rent and living expenses in Tbilisi can be higher than in Central Asia — budget realistically for accommodation, groceries and transport.",
      },
      {
        label: "Local language for patients",
        text: "Classes are taught in English, yet speaking basic Georgian is essential for communicating comfortably with local patients during clinical rotations.",
      },
      {
        label: "Cold winters & weather",
        text: "Winters can be chilly and wet, especially in inland cities; plan appropriate winter clothing and heating costs.",
      },
      {
        label: "FMGE / NExT preparation",
        text: "Balance university ECTS assessments with regular FMGE/NExT-oriented study from the middle years onward.",
      },
    ],
    advisoryNote:
      "Always check the latest Embassy of India and Ministry of External Affairs (MEA) advisories before paying deposits or travelling to Georgia.",
  },
  kazakhstan: {
    lead: "Major university cities such as Almaty, Astana, Shymkent and Aktobe welcome large numbers of Indian medical students each year, with structured hostel systems and reliable urban infrastructure.",
    safetyPoints: [
      {
        label: "Campus & hostel safety",
        text: "Medical universities typically offer supervised dormitories with security checkpoints and CCTV coverage. Inspect hostel rules and neighbourhood safety before moving off-campus.",
      },
      {
        label: "Winter travel precautions",
        text: "Severe sub-zero winters bring icy pavements and heavy snow; use official taxis or public transit and dress appropriately for cold conditions.",
      },
      {
        label: "Documentation & visas",
        text: "Keep your passport, student visa, migration registration and university ID up to date at all times, especially during intercity travel.",
      },
      {
        label: "Embassy registration",
        text: "Register with the Embassy of India in Astana (or Consulate General in Almaty, as applicable) upon arrival for emergency consular support.",
      },
    ],
    challenges: [
      {
        label: "Harsh winter climate",
        text: "Cities like Astana experience very cold, long winters with temperatures dropping far below freezing — proper winter gear is essential.",
      },
      {
        label: "Kazakh & Russian language",
        text: "Although instruction is in English, basic Kazakh or Russian is needed for daily communication and patient interaction during hospital postings.",
      },
      {
        label: "Travel & distance",
        text: "Direct flight connections vary by Indian city; book semester travel early to keep airfare manageable.",
      },
      {
        label: "FMGE / NExT preparation",
        text: "Start structured Indian licensing exam revision alongside clinical years rather than leaving it until after graduation.",
      },
    ],
    advisoryNote:
      "Always review the latest advisories from the Embassy of India in Kazakhstan and India's Ministry of External Affairs (MEA) before admission or departure.",
  },
  kyrgyzstan: {
    lead: "Bishkek, Osh and Jalal-Abad host sizeable Indian student communities with affordable living costs and university-run hostels, though students should choose established campuses and follow local safety guidance.",
    safetyPoints: [
      {
        label: "Established neighbourhoods",
        text: "Stay in verified university hostels or well-lit student areas near campus, and avoid late-night travel alone in unfamiliar districts.",
      },
      {
        label: "Campus security & support",
        text: "Most medical universities provide hostel security staff and international student offices; keep emergency contact numbers handy at all times.",
      },
      {
        label: "Registration & legal compliance",
        text: "Ensure your student visa and local residence registration are completed on schedule through your university's international office.",
      },
      {
        label: "Embassy registration",
        text: "Register with the Embassy of India in Bishkek upon arrival so you receive timely alerts and consular assistance when needed.",
      },
    ],
    challenges: [
      {
        label: "Local language",
        text: "Daily communication and clinical hospital interactions rely on Kyrgyz or Russian, even when classroom instruction is in English.",
      },
      {
        label: "Cold winters & altitude",
        text: "Winters bring snow and freezing temperatures, so pack reliable warm clothing and check hostel heating arrangements.",
      },
      {
        label: "Healthcare & insurance",
        text: "Maintain active international student health insurance covering emergencies and specialist care beyond campus clinics.",
      },
      {
        label: "FMGE / NExT preparation",
        text: "Prepare consistently for India's FMGE/NExT exam alongside university coursework, especially from Year 3 onward.",
      },
    ],
    advisoryNote:
      "Always review the latest advisories from the Embassy of India in Bishkek and India's Ministry of External Affairs (MEA) before paying tuition or travelling to Kyrgyzstan.",
  },
  moldova: {
    lead: "Chișinău offers a compact, walkable student environment around Nicolae Testemitanu State University (USMF), with accessible public transport and affordable European living standards.",
    safetyPoints: [
      {
        label: "City & campus safety",
        text: "Student districts in Chișinău are generally calm, and university hostels follow controlled entry procedures. Use standard urban safety habits when out after dark.",
      },
      {
        label: "Residence & visa compliance",
        text: "Keep student residence permits, medical insurance and passport documents current, and coordinate renewals well ahead of expiry.",
      },
      {
        label: "Regional awareness",
        text: "Because Moldova sits in Eastern Europe near regional conflict zones, stay informed through official Embassy of India and MEA updates before travel.",
      },
      {
        label: "Embassy registration",
        text: "Register with the accredited Indian mission covering Moldova (and keep embassy emergency helplines stored offline) after arrival.",
      },
    ],
    challenges: [
      {
        label: "Smaller Indian community",
        text: "Compared with Russia or Uzbekistan, fewer Indian students live in Moldova, so self-reliance and peer networking matter more in year one.",
      },
      {
        label: "Romanian language",
        text: "Although lectures are offered in English, basic Romanian (and sometimes Russian) is useful during clinical rotations and daily errands.",
      },
      {
        label: "Winters & flight connections",
        text: "Winters are cold and flights from India require at least one connection — plan luggage and travel buffers early.",
      },
      {
        label: "FMGE / NExT preparation",
        text: "Track Indian licensing exam syllabi alongside European university modules throughout the clinical years.",
      },
    ],
    advisoryNote:
      "Always check the latest Embassy of India and Ministry of External Affairs (MEA) regional advisories before confirming admission or travel to Moldova.",
  },
  vietnam: {
    lead: "Vietnam offers a friendly, fast-developing study environment with a warm climate and hospitable local culture, though MBBS programmes for Indian students are newer and available at fewer universities than in Central Asia or Eastern Europe.",
    safetyPoints: [
      {
        label: "Campus & residential safety",
        text: "Major cities and university towns generally maintain safe day-to-day environments; keep valuables secure and use licensed ride-hailing or taxi services.",
      },
      {
        label: "Road & traffic caution",
        text: "Heavy motorbike traffic is common in Vietnamese cities — always use pedestrian crossings carefully and wear a helmet if riding as a passenger.",
      },
      {
        label: "Visa & health insurance",
        text: "Keep your student visa and temporary residence registration valid through your university, and carry comprehensive health insurance.",
      },
      {
        label: "Embassy registration",
        text: "Register with the Embassy of India in Hanoi (or Consulate General in Ho Chi Minh City) after arrival for consular updates and emergency assistance.",
      },
    ],
    challenges: [
      {
        label: "Smaller Indian MBBS cohort",
        text: "Fewer Indian students study medicine in Vietnam than in Russia or Georgia, so verify student support, hostel arrangements and Indian food options before enrolling.",
      },
      {
        label: "Vietnamese language in clinics",
        text: "Even where classes are in English, patient communication during hospital rotations requires practical Vietnamese phrases.",
      },
      {
        label: "Verify NMC compliance early",
        text: "Confirm course duration, internship structure and medium of instruction in writing under NMC FMGL Regulations, 2021 before paying tuition.",
      },
      {
        label: "Weather & monsoon season",
        text: "Expect humid tropical conditions and seasonal heavy rain depending on the region — pack lightweight breathable clothing and rain gear.",
      },
    ],
    advisoryNote:
      "Always check the latest advisories from the Embassy of India in Hanoi and India's Ministry of External Affairs (MEA) before finalising admission or travel to Vietnam.",
  },
};

export interface SplitSafetyResult {
  beforeSafetyHtml: string;
  afterSafetyHtml: string;
  found: boolean;
}

/**
 * Splits a country guide's body HTML around its legacy Elementor
 * `Is <Country> Safe...` section while preserving the `.elementor-<id>`
 * wrapper on both halves so surrounding section styles stay intact.
 */
export function splitCountrySafetySection(html: string): SplitSafetyResult {
  const sections = findAllTopSectionRanges(html);
  const safeSection = sections.find((s) =>
    /<h[2-4][^>]*>\s*Is\s+[\w\s]+?\s+safe\b/i.test(s.content)
  );
  if (!safeSection) {
    return { beforeSafetyHtml: html, afterSafetyHtml: "", found: false };
  }

  const elementorOpenMatch = html.match(
    /<div\s[^>]*class="[^"]*\belementor\b[^"]*\belementor-\d+\b[^"]*"[^>]*>/i
  );
  const elementorOpen = elementorOpenMatch ? elementorOpenMatch[0] : "";
  const hasPageContentOpen = /<div\s+class="page-content">/i.test(html);

  let beforeSafetyHtml = html.slice(0, safeSection.start);
  let afterSafetyHtml = html.slice(safeSection.end);

  if (elementorOpen) {
    const closeSuffix = hasPageContentOpen ? "</div></div>" : "</div>";
    const openPrefix = hasPageContentOpen
      ? `<div class="page-content">${elementorOpen}`
      : elementorOpen;
    beforeSafetyHtml = `${beforeSafetyHtml}${closeSuffix}`;
    afterSafetyHtml = `${openPrefix}${afterSafetyHtml}`;
  }

  return { beforeSafetyHtml, afterSafetyHtml, found: true };
}

export const COUNTRY_ABOUT_DATA: Record<string, CountryAboutData> = {
  russia: {
    paragraphs: [
      "Russia spans Eastern Europe and Northern Asia and has a long-standing tradition of state medical education. Cities such as Moscow, Kazan, Ufa, Orenburg, Samara and Volgograd attract large numbers of Indian students each year for six-year English-medium MD (MBBS equivalent) programmes.",
      "Tuition is generally lower than private medical colleges in India, though location, climate and Embassy of India advisories matter when choosing a university. Always verify NMC FMGL Regulations, 2021 compliance in writing before applying.",
    ],
    facts: [
      { label: "Location", value: "Eastern Europe & Northern Asia" },
      { label: "Capital", value: "Moscow" },
      { label: "Climate", value: "Continental (long, cold winters in most university cities)" },
      { label: "Currency", value: "Russian Ruble (RUB)" },
      { label: "Travel Time from Delhi", value: "Approx. 6 hr 30 min (direct flight to Moscow)" },
      { label: "Time Difference vs IST", value: "Moscow is 2 hr 30 min behind India (−2.5 hours IST)" },
      { label: "Languages Spoken", value: "Russian (local/clinical); English-medium instruction offered at listed universities" },
      { label: "Academic Year & Duration", value: "September–June · 6 years (5 years classes + 1 year internship)" },
    ],
  },
  uzbekistan: {
    paragraphs: [
      "Uzbekistan, located in Central Asia, is known for its rich history, welcoming culture and historic cities including Samarkand, Bukhara and Tashkent. Over recent years, it has become one of the most popular MBBS destinations for Indian students seeking affordable English-medium medical education.",
      "With short flights from India, low living costs and growing Indian student communities, Uzbekistan is widely shortlisted by families — provided the chosen university's programme meets NMC FMGL Regulations, 2021.",
    ],
    facts: [
      { label: "Location", value: "Central Asia" },
      { label: "Capital", value: "Tashkent" },
      { label: "Climate", value: "Continental (hot, dry summers and cold winters)" },
      { label: "Currency", value: "Uzbekistani Som (UZS); tuition is commonly quoted in USD" },
      { label: "Travel Time from Delhi", value: "Approx. 3 hr 5 min (direct flight to Tashkent)" },
      { label: "Time Difference vs IST", value: "30 min behind India (−0.5 hours IST)" },
      { label: "Languages Spoken", value: "Uzbek & Russian (local/clinical); English-medium instruction offered" },
      { label: "Academic Year & Duration", value: "September–June · 6 years (5 years classes + 1 year internship)" },
    ],
  },
  georgia: {
    paragraphs: [
      "Georgia sits at the crossroads of Eastern Europe and Western Asia in the South Caucasus. Tbilisi, Batumi and Kutaisi are known for modern medical campuses, student-friendly neighbourhoods and English-medium MD programmes designed for international students.",
      "Living costs in Tbilisi are typically higher than in Central Asia, and families should confirm NMC FMGL Regulations, 2021 compliance (duration, internship and medium of instruction) directly with the university before enrolling.",
    ],
    facts: [
      { label: "Location", value: "South Caucasus (Eastern Europe / Western Asia)" },
      { label: "Capital", value: "Tbilisi" },
      { label: "Climate", value: "Humid subtropical near the coast; mild-to-cold winters inland" },
      { label: "Currency", value: "Georgian Lari (GEL); tuition is commonly quoted in USD" },
      { label: "Travel Time from Delhi", value: "Approx. 5 hr 10 min (flight to Tbilisi)" },
      { label: "Time Difference vs IST", value: "1 hr 30 min behind India (−1.5 hours IST)" },
      { label: "Languages Spoken", value: "Georgian (local/clinical); English-medium instruction offered" },
      { label: "Academic Year & Duration", value: "September–June · 6 years (5 years classes + 1 year internship)" },
    ],
  },
  kazakhstan: {
    paragraphs: [
      "Kazakhstan is the largest country in Central Asia and shares borders with Russia, China, Kyrgyzstan, Uzbekistan and Turkmenistan. Major student cities such as Almaty, Astana, Shymkent and Aktobe offer established medical universities with English-medium MD/MBBS programmes.",
      "Kazakhstan combines relatively short flight times from India with affordable tuition and living expenses. Confirm each university's current tuition, internship structure and NMC FMGL Regulations, 2021 compliance before admission.",
    ],
    facts: [
      { label: "Location", value: "Central Asia" },
      { label: "Capital", value: "Astana" },
      { label: "Climate", value: "Continental & dry (very cold winters, warm summers)" },
      { label: "Currency", value: "Kazakhstani Tenge (KZT); tuition is commonly quoted in USD" },
      { label: "Travel Time from Delhi", value: "Approx. 4 hr 30 min (non-stop flight; longer with a layover)" },
      { label: "Time Difference vs IST", value: "30 min behind India (−0.5 hours IST, unified UTC+5)" },
      { label: "Languages Spoken", value: "Kazakh & Russian (local/clinical); English-medium instruction offered" },
      { label: "Academic Year & Duration", value: "September–June · 6 years (5 years classes + 1 year internship)" },
    ],
  },
  kyrgyzstan: {
    paragraphs: [
      "Kyrgyzstan is a mountainous country in Central Asia bordering Kazakhstan, China, Uzbekistan and Tajikistan. Bishkek, Osh and Jalal-Abad host well-established Indian student communities drawn by some of the lowest tuition fees and living costs for MBBS abroad.",
      "Before enrolling, compare individual universities carefully and verify written confirmation of course duration, internship terms and English-medium instruction under NMC FMGL Regulations, 2021.",
    ],
    facts: [
      { label: "Location", value: "Central Asia" },
      { label: "Capital", value: "Bishkek" },
      { label: "Climate", value: "Continental & alpine (cold, snowy winters and warm summers)" },
      { label: "Currency", value: "Kyrgyzstani Som (KGS); tuition is commonly quoted in USD" },
      { label: "Travel Time from Delhi", value: "Approx. 3 hr 25 min (direct flight to Bishkek)" },
      { label: "Time Difference vs IST", value: "30 min ahead of India (+0.5 hours IST)" },
      { label: "Languages Spoken", value: "Kyrgyz & Russian (local/clinical); English-medium instruction offered" },
      { label: "Academic Year & Duration", value: "September–June · 6 years (5 years classes + 1 year internship)" },
    ],
  },
  moldova: {
    paragraphs: [
      "Moldova is a compact European country located between Romania and Ukraine, with Chișinău serving as its capital and main academic hub. Nicolae Testemitanu State University of Medicine and Pharmacy (USMF) is the primary destination for Indian students seeking English-medium medical education in Moldova.",
      "Because Moldova has a smaller Indian cohort than Russia or Central Asia, verify campus facilities, fee schedules and NMC FMGL Regulations, 2021 compliance carefully before committing.",
    ],
    facts: [
      { label: "Location", value: "Eastern Europe" },
      { label: "Capital", value: "Chișinău" },
      { label: "Climate", value: "Temperate continental (cold winters, warm summers)" },
      { label: "Currency", value: "Moldovan Leu (MDL); tuition is often quoted in EUR/USD" },
      { label: "Travel Time from Delhi", value: "Connecting flights via Europe / Gulf (typically 10–14+ hours)" },
      { label: "Time Difference vs IST", value: "3 hr 30 min behind India in winter (2 hr 30 min behind in summer)" },
      { label: "Languages Spoken", value: "Romanian (local/clinical); English-medium instruction offered" },
      { label: "Academic Year & Duration", value: "September–June · 6 years (5 years classes + 1 year internship)" },
    ],
  },
  vietnam: {
    paragraphs: [
      "Vietnam is a fast-developing country in Southeast Asia known for its warm climate, welcoming hospitality and growing higher-education sector. English-medium MBBS programmes for Indian students are newer and limited to fewer institutions than in Central Asia or Eastern Europe.",
      "If you are considering Vietnam, verify written confirmation of course length, hospital internship structure and NMC FMGL Regulations, 2021 compliance directly with the university before paying tuition.",
    ],
    facts: [
      { label: "Location", value: "Southeast Asia" },
      { label: "Capital", value: "Hanoi" },
      { label: "Climate", value: "Tropical monsoon (warm, humid with seasonal rain)" },
      { label: "Currency", value: "Vietnamese Dong (VND); tuition is commonly quoted in USD" },
      { label: "Travel Time from Delhi", value: "Approx. 4 hr 30 min to 5 hr 30 min (flight to Hanoi / HCMC)" },
      { label: "Time Difference vs IST", value: "1 hr 30 min ahead of India (+1.5 hours IST)" },
      { label: "Languages Spoken", value: "Vietnamese (local/clinical); English-medium instruction at selected universities" },
      { label: "Academic Year & Duration", value: "September–June · 6 years (verify exact internship structure)" },
    ],
  },
};

const THREE_CARD_SECTION_IDS: Record<string, string> = {
  russia: "e336148",
  uzbekistan: "06a96ef",
  georgia: "3cdadf2",
  kazakhstan: "9d1bed4",
  kyrgyzstan: "2622350",
  moldova: "f7507df",
  vietnam: "eaf203f",
};

export interface SplitAboutResult {
  beforeAboutHtml: string;
  afterAboutHtml: string;
  found: boolean;
}

/**
 * Strips the legacy `About <Country>` intro section and outdated inline
 * `Population` fact table from a country guide's HTML and splits right before
 * the 3-card benefits row so `<CountryAboutSection />` renders cleanly in one
 * consistent place on all 7 countries.
 */
export function splitCountryAboutSection(
  html: string,
  countrySlug: string
): SplitAboutResult {
  const cardRowId = THREE_CARD_SECTION_IDS[countrySlug.toLowerCase()];
  if (!cardRowId) {
    return { beforeAboutHtml: html, afterAboutHtml: "", found: false };
  }

  let cleaned = html;

  // 1. Remove any legacy `About <Country>` top section.
  const aboutSections = findAllTopSectionRanges(cleaned).filter((s) =>
    /<h[2-4][^>]*>\s*About\s+/i.test(s.content)
  );
  for (let i = aboutSections.length - 1; i >= 0; i--) {
    cleaned = cleaned.slice(0, aboutSections[i].start) + cleaned.slice(aboutSections[i].end);
  }

  // 2. Remove the entire legacy `e-parent` container wrapping the outdated
  // `Population` fact <table> (not just the <table> itself, otherwise the empty
  // container keeps Elementor's ~100px vertical padding as a blank white gap).
  const popIdx = cleaned.indexOf("Population");
  if (popIdx >= 0) {
    const tblStart = cleaned.lastIndexOf("<table", popIdx);
    const tblEnd = cleaned.indexOf("</table>", popIdx);
    if (tblStart >= 0 && tblEnd > tblStart && popIdx - tblStart < 400) {
      const snippet = cleaned.slice(tblStart, tblEnd + 8);
      if (/Capital|Currency|Travel [Tt]ime/i.test(snippet)) {
        const parentMarker = cleaned.lastIndexOf("e-parent", tblStart);
        const parentStart = parentMarker >= 0 ? cleaned.lastIndexOf("<div", parentMarker) : -1;
        if (parentStart >= 0 && tblStart - parentStart < 700) {
          // Walk balanced <div> / </div> tags from parentStart.
          const divRe = /<\/?div\b[^>]*>/gi;
          divRe.lastIndex = parentStart;
          let depth = 0;
          let parentEnd = -1;
          let dm: RegExpExecArray | null;
          while ((dm = divRe.exec(cleaned)) !== null) {
            if (dm[0].startsWith("</")) {
              depth--;
              if (depth === 0) {
                parentEnd = divRe.lastIndex;
                break;
              }
            } else {
              depth++;
            }
          }
          if (parentEnd > tblEnd) {
            cleaned = cleaned.slice(0, parentStart) + cleaned.slice(parentEnd);
          } else {
            cleaned = cleaned.slice(0, tblStart) + cleaned.slice(tblEnd + 8);
          }
        } else {
          cleaned = cleaned.slice(0, tblStart) + cleaned.slice(tblEnd + 8);
        }
      }
    }
  }

  // 3. Split cleanly right before the 3-card benefits section.
  const targetSection = findAllTopSectionRanges(cleaned).find((s) =>
    s.content.includes(`data-id="${cardRowId}"`)
  );
  if (!targetSection) {
    return { beforeAboutHtml: cleaned, afterAboutHtml: "", found: false };
  }

  const elementorOpenMatch = cleaned.match(
    /<div\s[^>]*class="[^"]*\belementor\b[^"]*\belementor-\d+\b[^"]*"[^>]*>/i
  );
  const elementorOpen = elementorOpenMatch ? elementorOpenMatch[0] : "";
  const hasPageContentOpen = /<div\s+class="page-content">/i.test(cleaned);

  let beforeAboutHtml = cleaned.slice(0, targetSection.start);
  let afterAboutHtml = cleaned.slice(targetSection.start);

  if (elementorOpen) {
    const closeSuffix = hasPageContentOpen ? "</div></div>" : "</div>";
    const openPrefix = hasPageContentOpen
      ? `<div class="page-content">${elementorOpen}`
      : elementorOpen;
    beforeAboutHtml = `${beforeAboutHtml}${closeSuffix}`;
    afterAboutHtml = `${openPrefix}${afterAboutHtml}`;
  }

  return { beforeAboutHtml, afterAboutHtml, found: true };
}

export interface CountryPageParts {
  advantagesHtml: string;
  eligibilityHtml: string;
  universitiesHtml: string;
  validityHtml: string;
}

const COUNTRY_SECTION_IDS: Record<
  string,
  { advantages?: string; eligibility: string; universities: string }
> = {
  russia: { advantages: "35b9fda", eligibility: "a0c9aee", universities: "44ea719" },
  uzbekistan: { advantages: "8165ddc", eligibility: "187ba58", universities: "db62a38" },
  georgia: { advantages: "932fd20", eligibility: "80afbae", universities: "37b536f" },
  kazakhstan: { advantages: "46e771d", eligibility: "4960d57", universities: "f79d6e1" },
  kyrgyzstan: { advantages: "e2f69e6", eligibility: "3eabacf", universities: "3ba9b68" },
  moldova: { advantages: "4531d3a", eligibility: "583ae1c", universities: "a556a09" },
  vietnam: { eligibility: "6d36105", universities: "8679a6b" },
};

function wrapElementorFragment(
  innerHtml: string,
  elementorOpen: string,
  hasPageContentOpen: boolean
): string {
  if (!innerHtml) return "";
  if (!elementorOpen) return innerHtml;
  const open = hasPageContentOpen
    ? `<div class="page-content">${elementorOpen}`
    : elementorOpen;
  const close = hasPageContentOpen ? "</div></div>" : "</div>";
  return `${open}${innerHtml}${close}`;
}

function extractBalancedDiv(html: string, markerRegex: RegExp): string {
  const m = html.match(markerRegex);
  if (!m || m.index === undefined) return "";
  const start = m.index;
  const divRe = /<\/?div\b[^>]*>/gi;
  divRe.lastIndex = start;
  let depth = 0;
  let dm: RegExpExecArray | null;
  while ((dm = divRe.exec(html)) !== null) {
    if (dm[0].startsWith("</")) {
      depth--;
      if (depth === 0) {
        return html.slice(start, divRe.lastIndex);
      }
    } else {
      depth++;
    }
  }
  return "";
}

/**
 * Extracts each country guide's exact Elementor sections so `app/[slug]/page.tsx`
 * can render all 7 countries in one strict, uniform 12-part reading order:
 *   Hero -> Byline -> About -> Advantages -> Quick Facts -> Fee Structure ->
 *   Eligibility -> Universities -> Student Safety -> Validity/NEET/Scholarships
 *   & Challenges -> Loan -> FAQ -> University Directory -> Essential Reading.
 */
export function extractCountryPageParts(
  html: string,
  countrySlug: string
): CountryPageParts {
  const ids = COUNTRY_SECTION_IDS[countrySlug.toLowerCase()];
  if (!ids) {
    return {
      advantagesHtml: "",
      eligibilityHtml: "",
      universitiesHtml: "",
      validityHtml: "",
    };
  }

  const elementorOpenMatch = html.match(
    /<div\s[^>]*class="[^"]*\belementor\b[^"]*\belementor-\d+\b[^"]*"[^>]*>/i
  );
  const elementorOpen = elementorOpenMatch ? elementorOpenMatch[0] : "";
  const hasPageContentOpen = /<div\s+class="page-content">/i.test(html);
  const sections = findAllTopSectionRanges(html);

  const byId = (id?: string) =>
    id ? sections.find((s) => s.content.includes(`data-id="${id}"`))?.content || "" : "";

  const rawAdvantages = byId(ids.advantages);
  const rawEligibility = byId(ids.eligibility);
  const rawUniversities = byId(ids.universities);
  const rawValidity = extractBalancedDiv(
    html,
    /<div\s+class="elementor-widget-text-editor am-added"[^>]*>/i
  );

  return {
    advantagesHtml: wrapElementorFragment(rawAdvantages, elementorOpen, hasPageContentOpen),
    eligibilityHtml: wrapElementorFragment(rawEligibility, elementorOpen, hasPageContentOpen),
    universitiesHtml: wrapElementorFragment(rawUniversities, elementorOpen, hasPageContentOpen),
    validityHtml: wrapElementorFragment(rawValidity, elementorOpen, hasPageContentOpen),
  };
}

export interface CountryFactItem {
  label: string;
  text: string;
  linkHref?: string;
  linkText?: string;
}

export interface CountryFeeRow {
  name: string;
  url: string;
  established: string;
  fee: string;
}

export interface CountrySummaryData {
  facts: CountryFactItem[];
  feesHeading: string;
  feeRows: CountryFeeRow[];
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8217;|&rsquo;/g, "’")
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Standardizes USD tuition strings (e.g. "$3500/year" -> "$3,500/year") while
 * leaving non-numeric labels like "Contact for current fees" untouched.
 */
export function formatFeeUsd(raw: string): string {
  const cleaned = decodeHtmlEntities(raw);
  return cleaned.replace(/\$\s*(\d{4,6})(?=\D|$)/g, (_, digits: string) => {
    const n = Number(digits);
    return Number.isFinite(n) ? `$${n.toLocaleString("en-US")}` : `$${digits}`;
  });
}

const summaryCache = new Map<string, CountrySummaryData>();

/**
 * Loads Quick Facts and the standardized 2027 university fee comparison table
 * from the country's guide JSON (single source of truth for both the guide
 * page and the /mbbs-university/<country>/ hub page).
 */
export function getCountryQuickFactsAndFees(countrySlug: string): CountrySummaryData {
  const key = countrySlug.toLowerCase();
  if (summaryCache.has(key)) return summaryCache.get(key)!;

  const filePath = path.join(
    process.cwd(),
    "data/pages",
    `study-mbbs-in-${key}-for-indian-students.json`
  );
  if (!fs.existsSync(filePath)) {
    const empty: CountrySummaryData = { facts: [], feesHeading: "", feeRows: [] };
    summaryCache.set(key, empty);
    return empty;
  }

  const data = JSON.parse(fs.readFileSync(filePath, "utf8")) as { body?: string };
  const body = data.body || "";

  // Extract Quick Facts list items cleanly into structured label/text/link rows.
  const facts: CountryFactItem[] = [];
  const qfMatch = body.match(/<h2[^>]*>Quick Facts:[\s\S]*?<\/h2>\s*<ul>([\s\S]*?)<\/ul>/i);
  if (qfMatch) {
    for (const liMatch of qfMatch[1].matchAll(/<li>([\s\S]*?)<\/li>/gi)) {
      const liHtml = liMatch[1];
      const labelMatch = liHtml.match(/<strong>([\s\S]*?)<\/strong>/i);
      const label = labelMatch
        ? decodeHtmlEntities(labelMatch[1].replace(/<[^>]+>/g, "")).replace(/:\s*$/, "")
        : "Note";
      const linkMatch = liHtml.match(/<a\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      const withoutLabel = labelMatch ? liHtml.replace(labelMatch[0], "") : liHtml;
      const withoutLink = linkMatch ? withoutLabel.replace(linkMatch[0], "") : withoutLabel;
      const text = decodeHtmlEntities(withoutLink.replace(/<[^>]+>/g, ""));
      facts.push({
        label,
        text,
        linkHref: linkMatch?.[1],
        linkText: linkMatch ? decodeHtmlEntities(linkMatch[2].replace(/<[^>]+>/g, "")) : undefined,
      });
    }
  }

  // Extract and standardize the MBBS Fees table rows.
  let feesHeading = "";
  const feeRows: CountryFeeRow[] = [];
  const tableMatch = body.match(
    /<h2>(MBBS Fees in[\s\S]*?)<\/h2>[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/i
  );
  if (tableMatch) {
    feesHeading = decodeHtmlEntities(tableMatch[1].replace(/<[^>]+>/g, ""));
    const rowRe =
      /<tr><td[^>]*><a href="([^"]+)">([^<]+)<\/a><\/td><td[^>]*>([^<]*)<\/td><td[^>]*>([^<]+)<\/td><\/tr>/gi;
    let m: RegExpExecArray | null;
    while ((m = rowRe.exec(tableMatch[2])) !== null) {
      feeRows.push({
        url: m[1],
        name: decodeHtmlEntities(m[2]),
        established: decodeHtmlEntities(m[3]),
        fee: formatFeeUsd(m[4]),
      });
    }
  }

  const result: CountrySummaryData = { facts, feesHeading, feeRows };
  summaryCache.set(key, result);
  return result;
}
