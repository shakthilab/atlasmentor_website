import Link from "next/link";
import { CONTENT_LAST_REVIEWED } from "@/lib/seo";
import type { CountryFactItem, CountryFeeRow } from "@/lib/countries";

interface CountrySummarySectionProps {
  country: string;
  countrySlug: string;
  variant: "hub" | "guide";
  facts: CountryFactItem[];
  feesHeading: string;
  feeRows: CountryFeeRow[];
  showFacts?: boolean;
  showFees?: boolean;
  showFooterCta?: boolean;
}

function getPublishedFeeRange(feeRows: CountryFeeRow[]): { min: number; max: number } | null {
  const values: number[] = [];
  for (const row of feeRows) {
    if (/contact/i.test(row.fee)) continue;
    const match = row.fee.match(/\$\s*([\d,]+)/);
    if (!match) continue;
    const n = Number(match[1].replace(/,/g, ""));
    if (Number.isFinite(n) && n > 0) values.push(n);
  }
  if (values.length === 0) return null;
  return { min: Math.min(...values), max: Math.max(...values) };
}

interface DetailedFeeRow {
  url: string;
  name: string;
  established: string;
  city: string;
  cityNote?: string;
  perYearUsd: string;
  perYearNote?: string;
  perYearInr: string;
  totalUsd: string;
  totalNote?: string;
  totalInr: string;
  livingCost: "Low" | "Low – Moderate" | "Moderate" | "Moderate – High";
}

const RUSSIA_DETAILED_FEE_ROWS: DetailedFeeRow[] = [
  {
    url: "/bashkir-state-medical-university/",
    name: "Bashkir State Medical University",
    established: "1932",
    city: "Ufa",
    perYearUsd: "~$5,200",
    perYearInr: "~₹4.47 Lakhs",
    totalUsd: "~$31,200",
    totalInr: "~₹26.83 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/far-eastern-federal-university/",
    name: "Far Eastern Federal University",
    established: "1899",
    city: "Vladivostok",
    perYearUsd: "~$5,083",
    perYearInr: "~₹4.37 Lakhs",
    totalUsd: "~$30,500",
    totalInr: "~₹26.23 Lakhs",
    livingCost: "Moderate – High",
  },
  {
    url: "/kazan-federal-university/",
    name: "Kazan Federal University (KFU)",
    established: "1804",
    city: "Kazan",
    perYearUsd: "~$7,000",
    perYearInr: "~₹6.02 Lakhs",
    totalUsd: "~$42,000",
    totalInr: "~₹36.12 Lakhs",
    livingCost: "Moderate – High",
  },
  {
    url: "/kemerovo-state-medical-college/",
    name: "Kemerovo State Medical University",
    established: "1955",
    city: "Kemerovo",
    perYearUsd: "~$4,200",
    perYearInr: "~₹3.61 Lakhs",
    totalUsd: "~$25,200",
    totalInr: "~₹21.67 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/kuban-state-medical-university/",
    name: "Kuban State Medical University (KSMU)",
    established: "1920",
    city: "Krasnodar",
    perYearUsd: "~$3,917",
    perYearInr: "~₹3.37 Lakhs",
    totalUsd: "~$23,500",
    totalInr: "~₹20.21 Lakhs",
    livingCost: "Moderate",
  },
  {
    url: "/kursk-state-medical-university/",
    name: "Kursk State Medical University (KSMU)",
    established: "1935",
    city: "Kursk",
    perYearUsd: "~$6,200",
    perYearInr: "~₹5.33 Lakhs",
    totalUsd: "~$37,200",
    totalInr: "~₹31.99 Lakhs",
    livingCost: "Low – Moderate",
  },
  {
    url: "/mari-state-university/",
    name: "Mari State University (MarSU)",
    established: "1972",
    city: "Yoshkar-Ola",
    perYearUsd: "~$5,500",
    perYearInr: "~₹4.73 Lakhs",
    totalUsd: "~$33,000",
    totalInr: "~₹28.38 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/orenburg-state-medical-university/",
    name: "Orenburg State Medical University (OSMU)",
    established: "1944",
    city: "Orenburg",
    perYearUsd: "~$6,000",
    perYearInr: "~₹5.16 Lakhs",
    totalUsd: "~$36,000",
    totalInr: "~₹30.96 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/samara-state-medical-university/",
    name: "Samara State Medical University (SamSMU)",
    established: "1919",
    city: "Samara",
    perYearUsd: "~$5,167",
    perYearInr: "~₹4.44 Lakhs",
    totalUsd: "~$31,000",
    totalInr: "~₹26.66 Lakhs",
    livingCost: "Low – Moderate",
  },
  {
    url: "/siberian-state-medical-university/",
    name: "Siberian State Medical University",
    established: "1878",
    city: "Tomsk",
    perYearUsd: "~$5,333",
    perYearInr: "~₹4.59 Lakhs",
    totalUsd: "~$32,000",
    totalInr: "~₹27.52 Lakhs",
    livingCost: "Low – Moderate",
  },
  {
    url: "/tver-state-medical-university/",
    name: "Tver State Medical University",
    established: "1936",
    city: "Tver",
    perYearUsd: "~$5,500",
    perYearInr: "~₹4.73 Lakhs",
    totalUsd: "~$33,000",
    totalInr: "~₹28.38 Lakhs",
    livingCost: "Moderate",
  },
  {
    url: "/ural-state-medical-university/",
    name: "Ural State Medical University",
    established: "1930",
    city: "Yekaterinburg",
    perYearUsd: "~$4,167",
    perYearInr: "~₹3.58 Lakhs",
    totalUsd: "~$25,000",
    totalInr: "~₹21.50 Lakhs",
    livingCost: "Moderate",
  },
  {
    url: "/volgograd-state-medical-university-vsmu/",
    name: "Volgograd State Medical University",
    established: "1935",
    city: "Volgograd",
    perYearUsd: "~$5,667",
    perYearInr: "~₹4.87 Lakhs",
    totalUsd: "~$34,000",
    totalInr: "~₹29.24 Lakhs",
    livingCost: "Low – Moderate",
  },
];

const UZBEKISTAN_DETAILED_FEE_ROWS: DetailedFeeRow[] = [
  {
    url: "/andijan-state-medical-institute-ranking/",
    name: "Andijan State Medical Institute",
    established: "1955",
    city: "Andijan",
    perYearUsd: "$3,500",
    perYearInr: "~₹3.01 Lakhs",
    totalUsd: "$21,000",
    totalInr: "~₹18.06 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/bukhara-state-medical-university/",
    name: "Bukhara State Medical University",
    established: "1990",
    city: "Bukhara",
    perYearUsd: "$3,200",
    perYearInr: "~₹2.75 Lakhs",
    totalUsd: "$19,200",
    totalInr: "~₹16.51 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/fergana-medical-institute-of-public-health/",
    name: "Fergana Medical Institute of Public Health",
    established: "1991 (2020)",
    city: "Fergana",
    perYearUsd: "$3,500",
    perYearInr: "~₹3.01 Lakhs",
    totalUsd: "$21,000",
    totalInr: "~₹18.06 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/gulistan-state-medical-university/",
    name: "Gulistan State Medical University",
    established: "1965 (2021)",
    city: "Gulistan",
    perYearUsd: "$3,200",
    perYearInr: "~₹2.75 Lakhs",
    totalUsd: "$19,200",
    totalInr: "~₹16.51 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/karshi-state-medical-university/",
    name: "Karshi State Medical University",
    established: "1945 (2021)",
    city: "Karshi",
    perYearUsd: "$3,300",
    perYearInr: "~₹2.84 Lakhs",
    totalUsd: "$19,800",
    totalInr: "~₹17.03 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/mamun-university/",
    name: "Mamun University",
    established: "2020",
    city: "Khiva / Urgench",
    perYearUsd: "$3,200",
    perYearInr: "~₹2.75 Lakhs",
    totalUsd: "$19,200",
    totalInr: "~₹16.51 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/namangan-state-medical-university/",
    name: "Namangan State Medical University",
    established: "1942 (2021)",
    city: "Namangan",
    perYearUsd: "$3,500",
    perYearInr: "~₹3.01 Lakhs",
    totalUsd: "$21,000",
    totalInr: "~₹18.06 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/navoi-state-medical-university/",
    name: "Navoi State Medical University",
    established: "1983",
    city: "Navoi",
    perYearUsd: "$3,400",
    perYearInr: "~₹2.92 Lakhs",
    totalUsd: "$20,400",
    totalInr: "~₹17.54 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/samarkand-state-medical-institute/",
    name: "Samarkand State Medical Institute",
    established: "1930",
    city: "Samarkand",
    perYearUsd: "$3,500",
    perYearInr: "~₹3.01 Lakhs",
    totalUsd: "$21,000",
    totalInr: "~₹18.06 Lakhs",
    livingCost: "Low – Moderate",
  },
  {
    url: "/tashkent-medical-academy/",
    name: "Tashkent Medical Academy",
    established: "1919 (2005)",
    city: "Tashkent",
    perYearUsd: "$3,500",
    perYearInr: "~₹3.01 Lakhs",
    totalUsd: "$21,000",
    totalInr: "~₹18.06 Lakhs",
    livingCost: "Moderate",
  },
  {
    url: "/urgench-branch-of-tashkent-medical-academy/",
    name: "Urgench Branch of Tashkent Medical Academy",
    established: "1992",
    city: "Urgench",
    perYearUsd: "$4,500",
    perYearInr: "~₹3.87 Lakhs",
    totalUsd: "$27,000",
    totalInr: "~₹23.22 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/zarmed-university/",
    name: "Zarmed University",
    established: "2020",
    city: "Bukhara / Samarkand",
    perYearUsd: "$3,500",
    perYearInr: "~₹3.01 Lakhs",
    totalUsd: "$21,000",
    totalInr: "~₹18.06 Lakhs",
    livingCost: "Low – Moderate",
  },
];

const GEORGIA_DETAILED_FEE_ROWS: DetailedFeeRow[] = [
  {
    url: "/tbilisi-state-medical-university/",
    name: "Tbilisi State Medical University",
    established: "1918",
    city: "Tbilisi",
    perYearUsd: "$8,000",
    perYearInr: "~₹6.88 Lakhs",
    totalUsd: "$48,000",
    totalInr: "~₹41.28 Lakhs",
    livingCost: "Moderate – High",
  },
  {
    url: "/batumi-shota-rustaveli-state-university/",
    name: "Batumi Shota Rustaveli State University",
    established: "1923",
    city: "Batumi",
    perYearUsd: "$4,000",
    perYearInr: "~₹3.44 Lakhs",
    totalUsd: "$24,000",
    totalInr: "~₹20.64 Lakhs",
    livingCost: "Moderate",
  },
  {
    url: "/akaki-tsereteli-state-university/",
    name: "Akaki Tsereteli State University",
    established: "1930",
    city: "Kutaisi",
    perYearUsd: "$7,000",
    perYearInr: "~₹6.02 Lakhs",
    totalUsd: "$42,000",
    totalInr: "~₹36.12 Lakhs",
    livingCost: "Low – Moderate",
  },
  {
    url: "/caucasus-international-university/",
    name: "Caucasus International University",
    established: "1995",
    city: "Tbilisi",
    perYearUsd: "$5,500",
    perYearInr: "~₹4.73 Lakhs",
    totalUsd: "$33,000",
    totalInr: "~₹28.38 Lakhs",
    livingCost: "Moderate – High",
  },
  {
    url: "/caucasus-university/",
    name: "Caucasus University",
    established: "1998",
    city: "Tbilisi",
    perYearUsd: "$6,000",
    perYearInr: "~₹5.16 Lakhs",
    totalUsd: "$36,000",
    totalInr: "~₹30.96 Lakhs",
    livingCost: "Moderate – High",
  },
  {
    url: "/georgian-national-university-seu/",
    name: "Georgian National University SEU",
    established: "2001",
    city: "Tbilisi",
    perYearUsd: "$5,500",
    perYearInr: "~₹4.73 Lakhs",
    totalUsd: "$33,000",
    totalInr: "~₹28.38 Lakhs",
    livingCost: "Moderate – High",
  },
  {
    url: "/alte-medical-university/",
    name: "Alte Medical University",
    established: "2002",
    city: "Tbilisi",
    perYearUsd: "$5,500",
    perYearInr: "~₹4.73 Lakhs",
    totalUsd: "$33,000",
    totalInr: "~₹28.38 Lakhs",
    livingCost: "Moderate – High",
  },
  {
    url: "/european-university/",
    name: "European University",
    established: "2012",
    city: "Tbilisi",
    perYearUsd: "$5,500",
    perYearInr: "~₹4.73 Lakhs",
    totalUsd: "$33,000",
    totalInr: "~₹28.38 Lakhs",
    livingCost: "Moderate – High",
  },
  {
    url: "/east-european-university/",
    name: "East European University",
    established: "2012",
    city: "Tbilisi",
    perYearUsd: "$5,000",
    perYearInr: "~₹4.30 Lakhs",
    totalUsd: "$30,000",
    totalInr: "~₹25.80 Lakhs",
    livingCost: "Moderate – High",
  },
  {
    url: "/east-west-university-georgia/",
    name: "East West University, Georgia",
    established: "2012 (2019)",
    city: "Tbilisi",
    perYearUsd: "~$4,300*",
    perYearInr: "~₹3.70 Lakhs",
    totalUsd: "~$25,800*",
    totalInr: "~₹22.19 Lakhs",
    livingCost: "Moderate – High",
  },
  {
    url: "/kutaisi-university/",
    name: "Kutaisi University",
    established: "1991",
    city: "Kutaisi",
    perYearUsd: "$4,500",
    perYearInr: "~₹3.87 Lakhs",
    totalUsd: "$27,000",
    totalInr: "~₹23.22 Lakhs",
    livingCost: "Low – Moderate",
  },
];

const KYRGYZSTAN_DETAILED_FEE_ROWS: DetailedFeeRow[] = [
  {
    url: "/international-higher-school-of-medicine/",
    name: "International Higher School of Medicine",
    established: "2003",
    city: "Bishkek",
    perYearUsd: "$5,000",
    perYearInr: "~₹4.30 Lakhs",
    totalUsd: "$30,000",
    totalInr: "~₹25.80 Lakhs",
    livingCost: "Moderate",
  },
  {
    url: "/international-medical-university/",
    name: "International Medical University",
    established: "2016",
    city: "Bishkek",
    perYearUsd: "~$3,500*",
    perYearInr: "~₹3.01 Lakhs",
    totalUsd: "~$21,000*",
    totalInr: "~₹18.06 Lakhs",
    livingCost: "Moderate",
  },
  {
    url: "/jalal-abad-state-university/",
    name: "Jalal-Abad State University",
    established: "1993",
    city: "Jalal-Abad",
    perYearUsd: "$2,950",
    perYearInr: "~₹2.54 Lakhs",
    totalUsd: "$17,700",
    totalInr: "~₹15.22 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/kyrgyz-russian-slavic-university/",
    name: "Kyrgyz-Russian Slavic University",
    established: "1993",
    city: "Bishkek",
    perYearUsd: "$2,900",
    perYearInr: "~₹2.49 Lakhs",
    totalUsd: "$17,400",
    totalInr: "~₹14.96 Lakhs",
    livingCost: "Moderate",
  },
  {
    url: "/osh-state-medical-university/",
    name: "Osh State Medical University",
    established: "1951",
    city: "Osh",
    perYearUsd: "$4,600",
    perYearInr: "~₹3.96 Lakhs",
    totalUsd: "$27,600",
    totalInr: "~₹23.74 Lakhs",
    livingCost: "Low",
  },
];

const KAZAKHSTAN_DETAILED_FEE_ROWS: DetailedFeeRow[] = [
  {
    url: "/al-farabi-kazakh-national-university/",
    name: "Al-Farabi Kazakh National University (KazNU)",
    established: "1934",
    city: "Almaty",
    perYearUsd: "$4,700",
    perYearInr: "~₹4.04 Lakhs",
    totalUsd: "$28,200",
    totalInr: "~₹24.25 Lakhs",
    livingCost: "Moderate",
  },
  {
    url: "/astana-medical-university/",
    name: "Astana Medical University",
    established: "1997 (1964)",
    city: "Astana",
    perYearUsd: "$5,500",
    perYearInr: "~₹4.73 Lakhs",
    totalUsd: "$33,000",
    totalInr: "~₹28.38 Lakhs",
    livingCost: "Moderate",
  },
  {
    url: "/kazakh-national-medical-university/",
    name: "Kazakh National Medical University",
    established: "1930",
    city: "Almaty",
    perYearUsd: "$5,300",
    perYearInr: "~₹4.56 Lakhs",
    totalUsd: "$31,800",
    totalInr: "~₹27.35 Lakhs",
    livingCost: "Moderate",
  },
  {
    url: "/north-kazakhstan-state-university/",
    name: "North Kazakhstan State University (NKSU)",
    established: "1937",
    city: "Petropavl",
    perYearUsd: "$3,500",
    perYearInr: "~₹3.01 Lakhs",
    totalUsd: "$21,000",
    totalInr: "~₹18.06 Lakhs",
    livingCost: "Low",
  },
  {
    url: "/south-kazakh-medical-academy/",
    name: "South Kazakh Medical Academy",
    established: "1979",
    city: "Shymkent",
    perYearUsd: "$4,250",
    perYearInr: "~₹3.65 Lakhs",
    totalUsd: "$25,500",
    totalInr: "~₹21.93 Lakhs",
    livingCost: "Low – Moderate",
  },
  {
    url: "/west-kazakhstan-marat-ospanov-university/",
    name: "West Kazakhstan Marat Ospanov University",
    established: "1957",
    city: "Aktobe",
    perYearUsd: "$4,100",
    perYearInr: "~₹3.53 Lakhs",
    totalUsd: "$24,600",
    totalInr: "~₹21.16 Lakhs",
    livingCost: "Low",
  },
];

const MOLDOVA_DETAILED_FEE_ROWS: DetailedFeeRow[] = [
  {
    url: "/nicolae-testemitanu-state-medical-university/",
    name: "Nicolae Testemițanu State University of Medicine and Pharmacy (USMF)",
    established: "1945",
    city: "Chișinău",
    perYearUsd: "~$6,480",
    perYearNote: "(€6,000)",
    perYearInr: "~₹5.57 Lakhs",
    totalUsd: "~$38,880",
    totalNote: "(€36,000)",
    totalInr: "~₹33.44 Lakhs",
    livingCost: "Moderate",
  },
];

const VIETNAM_DETAILED_FEE_ROWS: DetailedFeeRow[] = [
  {
    url: "/buon-ma-thuot-medical-university/",
    name: "Buon Ma Thuot Medical University (BMTU)",
    established: "2014",
    city: "Buon Ma Thuot",
    cityNote: "(Dak Lak)",
    perYearUsd: "$5,000",
    perYearInr: "~₹4.30 Lakhs",
    totalUsd: "$30,000",
    totalInr: "~₹25.80 Lakhs",
    livingCost: "Low",
  },
];

const DETAILED_FEE_TABLES: Record<
  string,
  {
    rows: DetailedFeeRow[];
    annualRange: string;
    totalInrRange: string;
  }
> = {
  russia: {
    rows: RUSSIA_DETAILED_FEE_ROWS,
    annualRange: "~$3,917 to ~$7,000 / year",
    totalInrRange: "~₹20.21 to ~₹36.12 Lakhs",
  },
  uzbekistan: {
    rows: UZBEKISTAN_DETAILED_FEE_ROWS,
    annualRange: "$3,200 to $4,500 / year",
    totalInrRange: "~₹16.51 to ~₹23.22 Lakhs",
  },
  georgia: {
    rows: GEORGIA_DETAILED_FEE_ROWS,
    annualRange: "$4,000 to $8,000 / year",
    totalInrRange: "~₹20.64 to ~₹41.28 Lakhs",
  },
  kyrgyzstan: {
    rows: KYRGYZSTAN_DETAILED_FEE_ROWS,
    annualRange: "$2,900 to $5,000 / year",
    totalInrRange: "~₹14.96 to ~₹25.80 Lakhs",
  },
  kazakhstan: {
    rows: KAZAKHSTAN_DETAILED_FEE_ROWS,
    annualRange: "$3,500 to $5,500 / year",
    totalInrRange: "~₹18.06 to ~₹28.38 Lakhs",
  },
  moldova: {
    rows: MOLDOVA_DETAILED_FEE_ROWS,
    annualRange: "~$6,480 (€6,000) / year",
    totalInrRange: "~₹33.44 Lakhs",
  },
  vietnam: {
    rows: VIETNAM_DETAILED_FEE_ROWS,
    annualRange: "$5,000 / year",
    totalInrRange: "~₹25.80 Lakhs",
  },
};

function getLivingCostClass(level: DetailedFeeRow["livingCost"]): string {
  if (level === "Low") return "am-sum-v2__cost-badge--low";
  if (level === "Low – Moderate") return "am-sum-v2__cost-badge--low-mod";
  if (level === "Moderate") return "am-sum-v2__cost-badge--mod";
  return "am-sum-v2__cost-badge--mod-high";
}

function formatReviewDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatFactLabelV2(label: string): string {
  const map: Record<string, string> = {
    "nmc compliance": "NMC Compliance",
    "neet requirement": "NEET Requirement",
    "language of instruction": "Language of Instruction",
    "course duration": "Course Duration",
    "licensing after graduation": "Licensing After Graduation",
  };
  const key = label.trim().toLowerCase();
  if (map[key]) return map[key];
  return label.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

const DEMONYMS: Record<string, string> = {
  russia: "Russian",
  uzbekistan: "Uzbek",
  georgia: "Georgian",
  kazakhstan: "Kazakh",
  kyrgyzstan: "Kyrgyz",
  moldova: "Moldovan",
  vietnam: "Vietnamese",
};

function formatFactTextV2(text: string, countrySlug: string): string {
  const demonym = DEMONYMS[countrySlug.toLowerCase()];
  let out = text
    .replace(/\s*\.\s*\.\s*$/g, ".")
    .replace(/\s+\./g, ".")
    .trim();
  if (demonym) {
    out = out.replace(
      /\b(Russia|Uzbekistan|Georgia|Kazakhstan|Kyrgyzstan|Moldova|Vietnam)\s+universities\b/gi,
      `${demonym} universities`
    );
  }
  if (out && /^[a-z]/.test(out)) {
    out = out[0].toUpperCase() + out.slice(1);
  }
  if (out && !/[.!?]$/.test(out)) {
    out = `${out}.`;
  }
  return out;
}

function getCompactFactText(
  country: string,
  countrySlug: string,
  label: string,
  fallbackText: string
): string {
  const key = label.trim().toLowerCase();
  if (key.includes("nmc")) {
    return `A degree from ${country} counts in India only if it meets NMC FMGL Regulations, 2021 (54+ months, 12-month internship at the same university, English medium).`;
  }
  return formatFactTextV2(fallbackText, countrySlug);
}

function formatFeeDisplayV2(fee: string): string {
  return fee.replace(/\/year\b/i, " / year");
}

function FactIcon({ label }: { label: string }) {
  const key = label.toLowerCase();
  if (key.includes("nmc")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
        <path d="M9.2 12.2l1.9 1.9 3.7-3.9" />
      </svg>
    );
  }
  if (key.includes("neet")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 10l10-5 10 5-10 5-10-5z" />
        <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
        <path d="M22 10v6" />
      </svg>
    );
  }
  if (key.includes("language")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 6h9" />
        <path d="M8.5 4v2" />
        <path d="M6 6c0 4.5 2.5 7 6 8.5" />
        <path d="M11 6c-1 3.5-3.5 6.5-6.5 8" />
        <path d="M14 20l3.5-9 3.5 9" />
        <path d="M15.2 17h4.6" />
      </svg>
    );
  }
  if (key.includes("duration")) {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 3v6a4 4 0 008 0V3" />
      <path d="M9 13v2a5 5 0 0010 0v-2" />
      <circle cx="19" cy="11" r="2" />
    </svg>
  );
}

function UniversityIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10l9-6 9 6" />
      <path d="M4 10h16" />
      <path d="M6 10v8M10 10v8M14 10v8M18 10v8" />
      <path d="M3 18h18M2 21h20" />
    </svg>
  );
}

function CountryFlagSvg({ countrySlug, country }: { countrySlug: string; country: string }) {
  const key = countrySlug.toLowerCase();
  const clipId = `am-wave-clip-${key}`;
  const sheenId = `am-wave-sheen-${key}`;
  const wavePath = "M2,9 C19,0 39,14 62,4 L62,44 C39,54 19,40 2,49 Z";

  const artwork = (() => {
    if (key === "uzbekistan") {
      return (
        <>
          <rect x="0" y="0" width="64" height="54" fill="#ffffff" />
          <rect x="0" y="0" width="64" height="19" fill="#0099b5" />
          <rect x="0" y="19" width="64" height="1.5" fill="#ce1126" />
          <rect x="0" y="33.5" width="64" height="1.5" fill="#ce1126" />
          <rect x="0" y="35" width="64" height="19" fill="#1eb53a" />
          <circle cx="13.5" cy="11.5" r="4.2" fill="#ffffff" />
          <circle cx="15" cy="11.5" r="3.5" fill="#0099b5" />
          <g fill="#ffffff">
            <circle cx="21" cy="8.8" r="0.9" />
            <circle cx="24.2" cy="8.8" r="0.9" />
            <circle cx="27.4" cy="8.8" r="0.9" />
            <circle cx="19.6" cy="11.8" r="0.9" />
            <circle cx="22.8" cy="11.8" r="0.9" />
            <circle cx="26" cy="11.8" r="0.9" />
            <circle cx="18.2" cy="14.8" r="0.9" />
            <circle cx="21.4" cy="14.8" r="0.9" />
            <circle cx="24.6" cy="14.8" r="0.9" />
          </g>
        </>
      );
    }

    if (key === "georgia") {
      return (
        <>
          <rect x="0" y="0" width="64" height="54" fill="#ffffff" />
          <rect x="27.5" y="0" width="9" height="54" fill="#ff0000" />
          <rect x="0" y="22.5" width="64" height="9" fill="#ff0000" />
          <g fill="#ff0000">
            <rect x="13" y="9.5" width="2.4" height="7.6" />
            <rect x="10.4" y="12.1" width="7.6" height="2.4" />
            <rect x="48.5" y="9.5" width="2.4" height="7.6" />
            <rect x="45.9" y="12.1" width="7.6" height="2.4" />
            <rect x="13" y="36" width="2.4" height="7.6" />
            <rect x="10.4" y="38.6" width="7.6" height="2.4" />
            <rect x="48.5" y="36" width="2.4" height="7.6" />
            <rect x="45.9" y="38.6" width="7.6" height="2.4" />
          </g>
        </>
      );
    }

    if (key === "kazakhstan") {
      return (
        <>
          <rect x="0" y="0" width="64" height="54" fill="#00afca" />
          <rect x="4.5" y="6" width="2.4" height="42" rx="1" fill="#fec50c" opacity="0.9" />
          <circle cx="34" cy="25" r="6.5" fill="#fec50c" />
          <circle cx="34" cy="25" r="10" fill="none" stroke="#fec50c" strokeWidth="1.7" strokeDasharray="1.9 2.1" />
          <path d="M24.5 36.5c5-2.8 14-2.8 19 0-3.2 1.5-6.3 1.8-9.5 1.8s-6.3-.3-9.5-1.8z" fill="#fec50c" />
        </>
      );
    }

    if (key === "kyrgyzstan") {
      return (
        <>
          <rect x="0" y="0" width="64" height="54" fill="#e8112d" />
          <circle cx="32" cy="27" r="11" fill="none" stroke="#ffef00" strokeWidth="2.3" strokeDasharray="2.3 2.1" />
          <circle cx="32" cy="27" r="7.2" fill="#ffef00" />
          <circle cx="32" cy="27" r="5.5" fill="#e8112d" />
          <path d="M27.6 23.2c2.4 2.2 6.2 5.8 8.8 7.6M36.4 23.2c-2.4 2.2-6.2 5.8-8.8 7.6" stroke="#ffef00" strokeWidth="1.4" strokeLinecap="round" />
        </>
      );
    }

    if (key === "moldova") {
      return (
        <>
          <rect x="0" y="0" width="21.4" height="54" fill="#003da5" />
          <rect x="21.4" y="0" width="21.2" height="54" fill="#ffd100" />
          <rect x="42.6" y="0" width="21.4" height="54" fill="#cc092f" />
          <path d="M28 20h8l-0.9 8.2L32 32l-3.1-3.8z" fill="#7c4a03" />
          <rect x="30.1" y="23.2" width="3.8" height="4.6" fill="#cc092f" />
        </>
      );
    }

    if (key === "vietnam") {
      return (
        <>
          <rect x="0" y="0" width="64" height="54" fill="#da251d" />
          <polygon
            points="32,14.5 35.2,24 45.2,24 37.1,29.8 40.2,39.2 32,33.4 23.8,39.2 26.9,29.8 18.8,24 28.8,24"
            fill="#ffff00"
          />
        </>
      );
    }

    return (
      <>
        <rect x="0" y="0" width="64" height="19.5" fill="#ffffff" />
        <rect x="0" y="19.5" width="64" height="15" fill="#0039a6" />
        <rect x="0" y="34.5" width="64" height="19.5" fill="#d52b1e" />
      </>
    );
  })();

  return (
    <svg
      className="am-sum-v2__flag"
      viewBox="0 0 64 54"
      role="img"
      aria-label={`Flag of ${country}`}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={wavePath} />
        </clipPath>
        <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="rgba(15, 23, 42, 0.08)" />
          <stop offset="28%" stopColor="rgba(255, 255, 255, 0.16)" />
          <stop offset="56%" stopColor="rgba(15, 23, 42, 0.1)" />
          <stop offset="82%" stopColor="rgba(255, 255, 255, 0.1)" />
          <stop offset="100%" stopColor="rgba(15, 23, 42, 0.06)" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {artwork}
        <rect x="0" y="0" width="64" height="54" fill={`url(#${sheenId})`} />
      </g>
      <path d={wavePath} fill="none" stroke="rgba(15, 23, 42, 0.14)" strokeWidth="0.8" />
    </svg>
  );
}

function CountrySkylineSvg({ countrySlug }: { countrySlug: string }) {
  const key = countrySlug.toLowerCase();
  const fill = "rgba(13, 50, 116, 0.14)";

  if (key === "uzbekistan") {
    return (
      <svg className="am-sum-v2__skyline" viewBox="0 0 180 96" fill={fill} aria-hidden="true">
        <rect x="0" y="90" width="180" height="6" />
        <rect x="44" y="54" width="14" height="36" />
        <polygon points="44,54 51,32 58,54" />
        <rect x="66" y="60" width="54" height="30" />
        <path d="M72 60 Q93 26 114 60 Z" />
        <rect x="85" y="70" width="16" height="20" fill="rgba(225, 236, 252, 0.9)" />
        <rect x="130" y="40" width="12" height="50" />
        <polygon points="130,40 136,20 142,40" />
        <rect x="148" y="64" width="32" height="26" />
      </svg>
    );
  }

  if (key === "georgia") {
    return (
      <svg className="am-sum-v2__skyline" viewBox="0 0 180 96" fill={fill} aria-hidden="true">
        <rect x="0" y="90" width="180" height="6" />
        <path d="M0 90 L38 56 L78 90 Z" />
        <rect x="74" y="52" width="34" height="38" />
        <polygon points="79,52 91,20 103,52" />
        <rect x="89.5" y="10" width="3" height="12" />
        <path d="M108 90 Q138 66 180 82 L180 90 Z" />
        <rect x="128" y="62" width="18" height="28" />
        <polygon points="128,62 137,44 146,62" />
      </svg>
    );
  }

  if (key === "kazakhstan") {
    return (
      <svg className="am-sum-v2__skyline" viewBox="0 0 180 96" fill={fill} aria-hidden="true">
        <rect x="0" y="90" width="180" height="6" />
        <rect x="28" y="64" width="24" height="26" />
        <rect x="58" y="48" width="22" height="42" />
        {/* Baiterek Tower */}
        <path d="M92 90 L102 36 L112 36 L122 90 Z" />
        <circle cx="107" cy="24" r="11" />
        <rect x="128" y="56" width="24" height="34" />
        <rect x="156" y="42" width="18" height="48" />
      </svg>
    );
  }

  if (key === "kyrgyzstan") {
    return (
      <svg className="am-sum-v2__skyline" viewBox="0 0 180 96" fill={fill} aria-hidden="true">
        <path d="M0 96 L0 74 L38 36 L68 68 L108 20 L146 64 L166 44 L180 60 L180 96 Z" />
      </svg>
    );
  }

  if (key === "moldova") {
    return (
      <svg className="am-sum-v2__skyline" viewBox="0 0 180 96" fill={fill} aria-hidden="true">
        <rect x="0" y="90" width="180" height="6" />
        <rect x="34" y="64" width="32" height="26" />
        <path d="M38 64 Q50 40 62 64 Z" />
        {/* Triumphal Arch silhouette */}
        <rect x="82" y="44" width="52" height="46" />
        <rect x="78" y="38" width="60" height="7" />
        <path d="M98 90 V62 Q108 50 118 62 V90 Z" fill="rgba(225, 236, 252, 0.9)" />
        <rect x="142" y="58" width="26" height="32" />
      </svg>
    );
  }

  if (key === "vietnam") {
    return (
      <svg className="am-sum-v2__skyline" viewBox="0 0 180 96" fill={fill} aria-hidden="true">
        <rect x="0" y="90" width="180" height="6" />
        {/* Karst hill & tiered pagoda silhouette */}
        <path d="M0 90 Q24 52 56 68 Q82 40 108 90 Z" />
        <rect x="122" y="72" width="38" height="18" />
        <polygon points="116,72 141,58 166,72" />
        <rect x="128" y="48" width="26" height="12" />
        <polygon points="122,48 141,34 160,48" />
        <rect x="133" y="24" width="16" height="12" />
        <polygon points="129,24 141,12 153,24" />
      </svg>
    );
  }

  return (
    <svg className="am-sum-v2__skyline" viewBox="0 0 180 96" fill={fill} aria-hidden="true">
      {/* Stylized Moscow Kremlin towers and domes silhouette */}
      <rect x="0" y="90" width="180" height="6" />
      <rect x="18" y="64" width="22" height="26" />
      <polygon points="15,64 29,48 43,64" />
      <rect x="44" y="72" width="34" height="18" />
      <rect x="82" y="42" width="24" height="48" />
      <polygon points="82,42 94,16 106,42" />
      <rect x="92.5" y="6" width="3" height="12" />
      <rect x="108" y="60" width="28" height="30" />
      <ellipse cx="122" cy="57" rx="10" ry="12" />
      <rect x="120.8" y="38" width="2.4" height="9" />
      <rect x="140" y="52" width="20" height="38" />
      <polygon points="138,52 150,30 162,52" />
      <rect x="162" y="70" width="18" height="20" />
    </svg>
  );
}

/**
 * Executive Quick Facts (At a Glance 2×2 + bottom row) and 2027 Fee Comparison
 * section shared uniformly across all 7 country guide pages and all 7 country
 * hub pages (14 pages total).
 */
export default function CountrySummarySection({
  country,
  countrySlug,
  variant,
  facts,
  feesHeading,
  feeRows,
  showFacts = true,
  showFees = true,
  showFooterCta = true,
}: CountrySummarySectionProps) {
  const renderFacts = showFacts && facts.length > 0;
  const renderFees = showFees && feeRows.length > 0;
  if (!renderFacts && !renderFees) return null;

  const feeRange = getPublishedFeeRange(feeRows);
  const verifiedDate = formatReviewDate(CONTENT_LAST_REVIEWED);

  return (
    <section
      id={
        renderFacts && !renderFees
          ? "quick-facts"
          : renderFees && !renderFacts
          ? "fee-structure"
          : undefined
      }
      className="am-summary am-sum-v2"
      aria-label={
        renderFacts && !renderFees
          ? `Quick facts for MBBS in ${country}`
          : renderFees && !renderFacts
          ? `MBBS fee structure in ${country}`
          : `Quick facts and fees for MBBS in ${country}`
      }
    >
      <div className="am-sum-v2__inner">
        {renderFacts && (
          <div className="am-sum-v2__facts-card">
            <div className="am-sum-v2__facts-aside">
              <p className="am-sum-v2__aside-kicker">At a Glance</p>
              <h2 className="am-sum-v2__aside-title">MBBS in {country}</h2>
              <p className="am-sum-v2__aside-note">
                Key information for Indian students
              </p>
              <div className="am-sum-v2__flag-wrap">
                <CountryFlagSvg countrySlug={countrySlug} country={country} />
              </div>
              <CountrySkylineSvg countrySlug={countrySlug} />
            </div>

            <dl className="am-sum-v2__facts-grid">
              {facts.map((fact, idx) => {
                const displayLabel = formatFactLabelV2(fact.label);
                const displayText = getCompactFactText(
                  country,
                  countrySlug,
                  fact.label,
                  fact.text
                );
                const cleanLinkText = fact.linkText
                  ? fact.linkText.replace(/\.+$/, "").trim()
                  : "";
                const isWideBottom =
                  facts.length % 2 === 1 && idx === facts.length - 1;
                return (
                  <div
                    key={fact.label}
                    className={`am-sum-v2__fact-cell${
                      isWideBottom ? " am-sum-v2__fact-cell--wide" : ""
                    }`}
                  >
                    <span className="am-sum-v2__fact-icon">
                      <FactIcon label={fact.label} />
                    </span>
                    <div className="am-sum-v2__fact-content">
                      <dt className="am-sum-v2__fact-label">{displayLabel}</dt>
                      <dd className="am-sum-v2__fact-desc">
                        {displayText}
                        {fact.linkHref && cleanLinkText && (
                          <>
                            {" "}
                            <Link
                              href={fact.linkHref}
                              className="am-sum-v2__inline-link"
                            >
                              {cleanLinkText}{" "}
                              <span aria-hidden="true">&rarr;</span>
                            </Link>
                          </>
                        )}
                      </dd>
                    </div>
                  </div>
                );
              })}
            </dl>
          </div>
        )}

        {renderFees && (
          <div className="am-sum-v2__fees-card">
            <div className="am-sum-v2__fees-head">
              <div className="am-sum-v2__fees-heading-group">
                <span className="am-sum-v2__pill">
                  Fee Comparison &ndash; 2027
                </span>
                <h2 className="am-sum-v2__fees-title">{feesHeading}</h2>
                <p className="am-sum-v2__fees-subtitle">
                  {DETAILED_FEE_TABLES[countrySlug.toLowerCase()] ? (
                    <>
                      Compare approximate annual and 6-year tuition estimates
                      for{" "}
                      {
                        DETAILED_FEE_TABLES[countrySlug.toLowerCase()].rows
                          .length
                      }{" "}
                      medical universities in {country} (range:{" "}
                      <strong>
                        {
                          DETAILED_FEE_TABLES[countrySlug.toLowerCase()]
                            .annualRange
                        }
                      </strong>
                      ,{" "}
                      <strong>
                        {
                          DETAILED_FEE_TABLES[countrySlug.toLowerCase()]
                            .totalInrRange
                        }
                      </strong>{" "}
                      total; INR shown at ~₹86/USD for reference). Always
                      confirm official tuition and live exchange rates with the
                      university before payment.
                    </>
                  ) : (
                    <>
                      {feeRange ? (
                        <>
                          Compare the annual tuition fees of medical
                          universities in {country} for Indian students
                          (published range:{" "}
                          <strong>
                            ${feeRange.min.toLocaleString("en-US")}
                            {feeRange.max > feeRange.min
                              ? ` to $${feeRange.max.toLocaleString("en-US")}`
                              : ""}{" "}
                            / year
                          </strong>
                          ).{" "}
                        </>
                      ) : (
                        <>
                          Compare the annual tuition fees of medical
                          universities in {country} for Indian students.{" "}
                        </>
                      )}
                      The fees below are approximate and may vary based on the
                      university&rsquo;s official updates and current exchange
                      rate.
                    </>
                  )}
                </p>
                <p className="am-sum-v2__freshness">
                  Last verified {verifiedDate} &middot; Indian students (NEET-UG
                  &amp; NMC FMGL 2021 rules)
                </p>
              </div>

              <div className="am-sum-v2__stat-chip">
                <span className="am-sum-v2__stat-icon">
                  <UniversityIcon />
                </span>
                <span className="am-sum-v2__stat-text">
                  <strong>
                    {feeRows.length}{" "}
                    {feeRows.length === 1 ? "University" : "Universities"}
                  </strong>
                  <span>in {country}</span>
                </span>
              </div>
            </div>

            {DETAILED_FEE_TABLES[countrySlug.toLowerCase()] ? (
              <div className="am-table-scroll am-sum-v2__table-wrap">
                <table className="am-sum-v2__table am-sum-v2__table--detailed">
                  <caption className="am-sum-v2__sr-only">
                    MBBS in {country} fee structure 2027: established year,
                    city, per-year and 6-year tuition in USD and INR, and living
                    cost indicator for{" "}
                    {DETAILED_FEE_TABLES[countrySlug.toLowerCase()].rows.length}{" "}
                    medical universities
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col" className="am-sum-v2__col-idx">
                        #
                      </th>
                      <th scope="col" className="am-sum-v2__col-name-wide">
                        University Name
                      </th>
                      <th scope="col" className="am-sum-v2__col-est-sm">
                        Established
                      </th>
                      <th scope="col" className="am-sum-v2__col-city">
                        City ({country})
                      </th>
                      <th scope="col" className="am-sum-v2__col-num">
                        Per Year (USD)
                      </th>
                      <th scope="col" className="am-sum-v2__col-num">
                        Per Year (INR)
                      </th>
                      <th scope="col" className="am-sum-v2__col-num">
                        Total 6-Yr (USD)
                      </th>
                      <th scope="col" className="am-sum-v2__col-num">
                        Total 6-Yr (INR)
                      </th>
                      <th scope="col" className="am-sum-v2__col-cost">
                        Living Cost
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {DETAILED_FEE_TABLES[countrySlug.toLowerCase()].rows.map(
                      (row, idx) => (
                        <tr key={row.url}>
                          <td className="am-sum-v2__col-idx">{idx + 1}</td>
                          <td className="am-sum-v2__col-name am-sum-v2__col-name-wide">
                            <Link href={row.url}>{row.name}</Link>
                          </td>
                          <td className="am-sum-v2__col-est-sm">
                            {row.established}
                          </td>
                          <td className="am-sum-v2__col-city">
                            {row.city}
                            {row.cityNote && (
                              <span className="am-sum-v2__subnote">
                                {row.cityNote}
                              </span>
                            )}
                          </td>
                          <td className="am-sum-v2__col-num">
                            {row.perYearUsd}
                            {row.perYearNote && (
                              <span className="am-sum-v2__subnote">
                                {row.perYearNote}
                              </span>
                            )}
                          </td>
                          <td className="am-sum-v2__col-num">
                            {row.perYearInr}
                          </td>
                          <td className="am-sum-v2__col-num am-sum-v2__fee-val">
                            {row.totalUsd}
                            {row.totalNote && (
                              <span className="am-sum-v2__subnote">
                                {row.totalNote}
                              </span>
                            )}
                          </td>
                          <td className="am-sum-v2__col-num am-sum-v2__fee-val">
                            {row.totalInr}
                          </td>
                          <td className="am-sum-v2__col-cost">
                            <span
                              className={`am-sum-v2__cost-badge ${getLivingCostClass(
                                row.livingCost
                              )}`}
                            >
                              {row.livingCost}
                            </span>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="am-table-scroll am-sum-v2__table-wrap">
                <table className="am-sum-v2__table">
                  <caption className="am-sum-v2__sr-only">
                    MBBS in {country} fee structure 2027: approximate annual
                    tuition fees in USD for Indian students
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col" className="am-sum-v2__col-idx">
                        #
                      </th>
                      <th scope="col">University</th>
                      <th scope="col" className="am-sum-v2__col-est">
                        Established
                      </th>
                      <th scope="col" className="am-sum-v2__col-fee">
                        Approx. Annual Tuition Fee (USD)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {feeRows.map((row, idx) => {
                      const isContact = /contact/i.test(row.fee);
                      const estDisplay =
                        !row.established || /^n\/a$/i.test(row.established)
                          ? "—"
                          : row.established;
                      return (
                        <tr key={row.url}>
                          <td className="am-sum-v2__col-idx">{idx + 1}</td>
                          <td className="am-sum-v2__col-name">
                            <Link href={row.url}>{row.name}</Link>
                          </td>
                          <td className="am-sum-v2__col-est">{estDisplay}</td>
                          <td className="am-sum-v2__col-fee">
                            {isContact ? (
                              <span className="am-summary__fee-badge">
                                {row.fee}
                              </span>
                            ) : (
                              <span className="am-sum-v2__fee-val">
                                {formatFeeDisplayV2(row.fee)}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {showFooterCta && (
          <div className="am-sum-v2__cta-card">
            <div className="am-sum-v2__cta-left">
              <span className="am-sum-v2__cta-icon">
                <UniversityIcon />
              </span>
              <div>
                {variant === "guide" ? (
                  <>
                    <h3 className="am-sum-v2__cta-title">
                      Explore All Medical Universities in {country}
                    </h3>
                    <p className="am-sum-v2__cta-desc">
                      Compare fees, eligibility, admission process, hostel
                      facilities and city details in one place.
                    </p>
                  </>
                ) : (
                  <>
                    <h3 className="am-sum-v2__cta-title">
                      Read Complete MBBS in {country} Guide
                    </h3>
                    <p className="am-sum-v2__cta-desc">
                      Review NMC rules, eligibility, education loans, safety
                      guidance and FAQs for Indian students.
                    </p>
                  </>
                )}
              </div>
            </div>

            <Link
              href={
                variant === "guide"
                  ? `/mbbs-university/${countrySlug}/`
                  : `/study-mbbs-in-${countrySlug}-for-indian-students/`
              }
              className="am-sum-v2__cta-btn"
            >
              {variant === "guide"
                ? "View All Universities"
                : "Read Country Guide"}{" "}
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
