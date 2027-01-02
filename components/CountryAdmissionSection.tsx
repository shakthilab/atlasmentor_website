import type { ReactNode } from "react";

export interface AdmissionStep {
  title: string;
  description: ReactNode;
}

export interface CountryAdmissionData {
  timelineRange: string;
  visaLabel: string;
  lead: string;
  leadExtra?: string;
  leadExtra2?: string;
  steps: AdmissionStep[];
  documents: string[];
  note: string;
}

export const COUNTRY_ADMISSION_DATA: Record<string, CountryAdmissionData> = {
  russia: {
    timelineRange: "8 – 12 Weeks",
    visaLabel: "Russian Study Visa",
    lead: "The MBBS admission process in Russia for Indian students (2027 intake) involves selecting a suitable medical university, verifying eligibility, submitting academic documents, obtaining an official admission letter and completing the student visa process.",
    leadExtra:
      "Most universities have their own admission procedures and documentation requirements. The visa invitation issued through the Russian authorities is an important part of the process. Students should begin preparations well before the academic session to allow sufficient time for admission and visa formalities.",
    steps: [
      {
        title: "Shortlist Medical Universities",
        description:
          "Compare Russian medical universities across cities such as Moscow, Kazan, Ufa, Samara, Orenburg and Volgograd based on tuition fees, academic facilities, clinical training, teaching language and university recognition.",
      },
      {
        title: "Check NMC Eligibility Requirements",
        description:
          "Verify whether the complete medical programme satisfies the applicable NMC FMGL Regulations, including course duration, internship, English-medium instruction and clinical training.",
      },
      {
        title: "Submit the Admission Application",
        description:
          "Complete the university application form and submit scanned copies of your academic certificates, passport and other requested documents.",
      },
      {
        title: "Receive the University Admission Letter",
        description:
          "Review the admission offer, tuition fee structure, hostel charges, refund policy and payment conditions.",
      },
      {
        title: "Complete the Initial Fee Payment",
        description:
          "Pay fees only to the university's verified official bank account and retain the payment receipt.",
      },
      {
        title: "Obtain the Russian Visa Invitation",
        description:
          "The university initiates the official student visa invitation procedure with the relevant Russian migration authorities. Processing times vary; some universities advise allowing 30–45 days or longer.",
      },
      {
        title: "Apply for a Russian Student Visa",
        description: (
          <>
            Complete the official online visa form on{" "}
            <a
              href="https://visa.kdmid.ru/"
              target="_blank"
              rel="noopener noreferrer"
            >
              visa.kdmid.ru
            </a>{" "}
            and submit the invitation, passport, visa application and other
            documents required by the{" "}
            <a
              href="https://india.mid.ru/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Embassy of Russia in India
            </a>{" "}
            or designated visa application centre in India.
          </>
        ),
      },
      {
        title: "Travel and Complete University Registration",
        description:
          "After visa approval, travel according to the university's instructions. Complete enrolment, migration registration and other arrival formalities with the university's international office.",
      },
    ],
    documents: [
      "Class 10 marksheet and passing certificate.",
      "Class 12 marksheet and passing certificate.",
      "NEET-UG scorecard.",
      "Valid Indian passport.",
      "Birth certificate, if requested.",
      "Recent passport-size photographs.",
      "Medical fitness certificate, if required.",
      "HIV test report, if required.",
      "Completed university admission application.",
      "Official university admission letter.",
      "Russian student visa invitation.",
      "Proof of tuition fee payment, if applicable.",
      "MEA Apostille or legalised educational documents and Russian translations, where required by the university or competent authorities.",
    ],
    note: "Carry original academic certificates and additional copies. Confirm the required attestation, translation and medical documentation directly with the university before submitting your application.",
  },
  uzbekistan: {
    timelineRange: "6 – 10 Weeks",
    visaLabel: "A-1 Visa",
    lead: "The MBBS admission process in Uzbekistan for Indian students generally involves selecting a recognised medical institution, checking academic eligibility, submitting application documents and obtaining the appropriate student visa.",
    leadExtra:
      "After receiving an admission confirmation, the university coordinates the necessary visa invitation or approval with the relevant Uzbek authorities. Students should complete their admission and visa preparations before the university's academic session begins.",
    steps: [
      {
        title: "Shortlist Medical Universities",
        description:
          "Compare universities based on tuition fees, city, accommodation, academic facilities, hospital training and English-medium teaching arrangements.",
      },
      {
        title: "Verify NMC Compliance",
        description:
          "Ask the university to provide written confirmation of the complete course structure, internship arrangements, teaching language and clinical training requirements.",
      },
      {
        title: "Submit Your Application",
        description:
          "Send the completed application form, academic marksheets, passport copy and other requested documents to the university's international admissions office.",
      },
      {
        title: "Receive the Admission Letter",
        description:
          "Review the official admission offer, tuition fees, hostel charges, payment schedule and refund policy.",
      },
      {
        title: "Pay the Initial Tuition Fee",
        description:
          "Make payments only to the university's verified official bank account and preserve the payment receipt.",
      },
      {
        title: "Obtain the Student Visa Invitation",
        description:
          "The university submits the required invitation application to the relevant Uzbek authorities. Uzbekistan provides an A-1 student entry visa for eligible foreign students studying at its educational institutions.",
      },
      {
        title: "Apply for the A-1 Student Visa",
        description: (
          <>
            Submit the university-supported visa documents and application form
            through the official{" "}
            <a
              href="https://visa.mfa.uz/site/index?language=en"
              target="_blank"
              rel="noopener noreferrer"
            >
              Uzbekistan MFA visa portal
            </a>{" "}
            and the appropriate Uzbek diplomatic mission or visa procedure.
          </>
        ),
      },
      {
        title: "Travel and Complete Registration",
        description:
          "Travel after receiving the required visa and complete university enrolment and local registration formalities. Uzbekistan requires foreign nationals to register their place of stay within three working days of arrival, subject to the applicable rules.",
      },
    ],
    documents: [
      "Class 10 marksheet and passing certificate.",
      "Class 12 marksheet and passing certificate.",
      "NEET-UG scorecard.",
      "Valid Indian passport.",
      "Birth certificate, if requested.",
      "Recent passport-size photographs.",
      "Medical fitness certificate, if required.",
      "HIV test report, if required.",
      "Completed university admission application.",
      "Official university admission letter.",
      "Student visa invitation or visa confirmation.",
      "Proof of tuition fee payment, if applicable.",
      "Apostille or legalisation of academic certificates and Uzbek or other required translations, where applicable.",
    ],
    note: "Document attestation and translation requirements can differ between universities and visa authorities. Confirm the exact requirements before arranging apostille services.",
  },
  georgia: {
    timelineRange: "8 – 14 Weeks",
    visaLabel: "D3 Visa",
    lead: "The MBBS admission process in Georgia for Indian students includes selecting an eligible medical university, submitting academic documents, completing the university's admission assessment and obtaining the required Ministry or university admission confirmation.",
    leadExtra:
      "International students planning to pursue long-term medical education in Georgia generally need to complete the applicable D3 immigration visa process. The university and relevant Georgian authorities provide guidance on admission and documentation requirements.",
    steps: [
      {
        title: "Shortlist Medical Universities",
        description:
          "Compare universities based on tuition fees, location, ECTS curriculum, academic facilities, clinical training and English-medium instruction.",
      },
      {
        title: "Verify NMC Eligibility",
        description:
          "Confirm the complete programme duration, internship arrangements, clinical subjects and English-medium teaching requirements under applicable NMC regulations.",
      },
      {
        title: "Submit Your Application",
        description:
          "Provide your academic certificates, passport copy, application form and other university-specific documents. Some universities may conduct an online interview or additional assessment.",
      },
      {
        title: "Receive the Admission Offer",
        description:
          "Review the admission conditions, tuition fee schedule, refund policy and official university payment details.",
      },
      {
        title: "Complete University Admission Formalities",
        description:
          "Submit any additional documents requested for enrolment and obtain the official university admission confirmation.",
      },
      {
        title: "Prepare the D3 Student Visa Application",
        description:
          "Collect the university admission confirmation, passport, financial documents, accommodation details and other applicable supporting papers.",
      },
      {
        title: "Apply for the D3 Immigration Visa",
        description: (
          <>
            Submit your application through the official{" "}
            <a
              href="https://geoconsul.gov.ge/entering-georgia"
              target="_blank"
              rel="noopener noreferrer"
            >
              Georgian visa portal
            </a>{" "}
            and follow the instructions for the Georgian diplomatic mission or
            designated visa application centre in India. Georgian authorities
            publish the applicable visa requirements and processing procedures.
          </>
        ),
      },
      {
        title: "Travel and Complete Residence Formalities",
        description:
          "After receiving the visa, travel to Georgia and complete university enrolment and the applicable residence permit procedures.",
      },
    ],
    documents: [
      "Class 10 marksheet and passing certificate.",
      "Class 12 marksheet and passing certificate.",
      "NEET-UG scorecard.",
      "Valid Indian passport.",
      "Birth certificate, if requested.",
      "Recent passport-size photographs.",
      "Medical fitness certificate, if required.",
      "English proficiency evidence or interview result, if required.",
      "Sponsor's bank statement, if requested.",
      "Notarised sponsorship letter, if required.",
      "University admission or acceptance letter.",
      "Proof of accommodation, if required.",
      "Health insurance, if required.",
      "Visa application form and applicable fee receipt.",
      "Apostilled or legalised academic documents and certified Georgian or English translations, as applicable.",
    ],
    note: "Georgia's D3 visa requirements, financial evidence and residence formalities must be checked against the latest instructions for Indian applicants. An admission letter alone does not guarantee visa approval.",
  },
  kyrgyzstan: {
    timelineRange: "4 – 8 Weeks",
    visaLabel: "Type S Visa",
    lead: "The MBBS admission process in Kyrgyzstan for Indian students involves choosing a suitable medical university, confirming admission eligibility, submitting academic documents and obtaining the appropriate student visa.",
    leadExtra:
      "Universities generally coordinate admission and visa-related documentation with the relevant authorities. Students should verify the university's accreditation, clinical training arrangements, complete programme structure and applicable NMC requirements before paying admission fees.",
    steps: [
      {
        title: "Shortlist Medical Universities",
        description:
          "Compare universities based on tuition fees, location, institutional status, clinical facilities, hostel arrangements and teaching language.",
      },
      {
        title: "Verify NMC Compliance",
        description:
          "Request written details of the complete medical curriculum, internship arrangements, English-medium instruction and clinical training.",
      },
      {
        title: "Submit the Admission Application",
        description:
          "Complete the university application and provide your academic marksheets, passport copy and other requested documents.",
      },
      {
        title: "Receive the University Admission Letter",
        description:
          "Check the tuition fees, accommodation charges, refund policy and payment instructions.",
      },
      {
        title: "Obtain the Student Visa Invitation",
        description:
          "Follow the university's instructions for obtaining the necessary visa support or invitation from the competent Kyrgyz authorities.",
      },
      {
        title: "Apply for the Student Visa",
        description: (
          <>
            Kyrgyzstan identifies a Type S student visa for study purposes.
            Confirm the correct visa procedure for Indian passport holders
            through the official{" "}
            <a
              href="https://www.evisa.e-gov.kg/"
              target="_blank"
              rel="noopener noreferrer"
            >
              e-Visa system
            </a>{" "}
            or the Kyrgyz diplomatic mission, as applicable.
          </>
        ),
      },
      {
        title: "Complete Tuition Payment and Travel Preparations",
        description:
          "Pay the required tuition fee into the verified university account and arrange travel after the necessary visa approval.",
      },
      {
        title: "Complete Arrival Registration",
        description:
          "After arrival, complete university enrolment and local migration or residence formalities as instructed by the university and competent authorities.",
      },
    ],
    documents: [
      "Class 10 marksheet and passing certificate.",
      "Class 12 marksheet and passing certificate.",
      "NEET-UG scorecard.",
      "Valid Indian passport.",
      "Birth certificate, if requested.",
      "Recent passport-size photographs.",
      "Medical fitness certificate, if required.",
      "HIV test report, if required.",
      "Completed university application form.",
      "Official university admission letter.",
      "Student visa invitation or visa support document.",
      "Proof of tuition fee payment, if applicable.",
      "Apostilled, legalised or notarised academic documents and translations, where required.",
    ],
    note: "Student visa eligibility and application procedures should be confirmed for Indian citizens before travel. Do not assume that an ordinary tourist e-Visa is valid for long-term medical education.",
  },
  kazakhstan: {
    timelineRange: "6 – 10 Weeks",
    visaLabel: "C9 Visa",
    lead: "The MBBS admission process in Kazakhstan for Indian students involves university selection, academic eligibility verification, application submission and obtaining the required student visa.",
    leadExtra:
      "After admission confirmation, the university generally supports the student visa invitation process. Students should also verify the university's medical programme, clinical training arrangements, course duration and NMC eligibility before making a financial commitment.",
    steps: [
      {
        title: "Shortlist Medical Universities",
        description:
          "Compare universities based on tuition fees, location, academic facilities, teaching language and clinical hospital arrangements.",
      },
      {
        title: "Verify NMC Requirements",
        description:
          "Request written confirmation of the complete programme structure, course duration, internship arrangements and English-medium instruction.",
      },
      {
        title: "Submit Your Application",
        description:
          "Send academic certificates, passport details, photographs and the completed application form to the university.",
      },
      {
        title: "Receive the Admission Letter",
        description:
          "Review the admission offer, fee structure, accommodation arrangements and refund conditions.",
      },
      {
        title: "Complete Initial Payment",
        description:
          "Pay the prescribed amount directly into the university's official bank account and retain the receipt.",
      },
      {
        title: "Obtain the C9 Visa Invitation",
        description:
          "The university or authorised inviting organisation arranges the required visa support and invitation approval with Kazakhstan's competent authorities.",
      },
      {
        title: "Apply for the Kazakhstan C9 Student Visa",
        description: (
          <>
            Submit the visa application, passport, admission letter, approved
            visa support and other required documents to the{" "}
            <a
              href="https://www.gov.kz/memleket/entities/mfa-delhi"
              target="_blank"
              rel="noopener noreferrer"
            >
              Embassy of Kazakhstan in India
            </a>
            . Kazakhstan officially identifies C9 as an education visa category.
          </>
        ),
      },
      {
        title: "Travel and Complete Registration",
        description:
          "After visa approval, travel to Kazakhstan and follow the university's instructions for migration notification, registration and enrolment.",
      },
    ],
    documents: [
      "Class 10 marksheet and passing certificate.",
      "Class 12 marksheet and passing certificate.",
      "NEET-UG scorecard.",
      "Valid Indian passport.",
      "Birth certificate, if requested.",
      "Recent passport-size photographs.",
      "Medical fitness certificate, if required.",
      "HIV test report, if required.",
      "Completed university application form.",
      "Official university admission letter.",
      "Approved C9 visa invitation or visa support.",
      "Visa application form and fee receipt.",
      "Proof of tuition fee payment, if applicable.",
      "Apostilled or legalised academic certificates and required translations.",
    ],
    note: "Foreign-issued documents may need legalisation or apostille depending on the document and applicable rules. Confirm the current requirements with the university and Kazakhstan Embassy before submission.",
  },
  moldova: {
    timelineRange: "10 – 14 Weeks",
    visaLabel: "D/AS Visa",
    lead: "The MBBS admission process in Moldova for Indian students involves selecting an eligible medical institution, submitting academic documents, completing the university's admission assessment and obtaining the required study visa.",
    leadExtra:
      "Students planning to study medicine in Moldova should verify the institution's accreditation, course structure, language of instruction, clinical training arrangements and applicable Indian medical licensing requirements before applying.",
    steps: [
      {
        title: "Shortlist Medical Universities",
        description:
          "Compare tuition fees in euros, accommodation costs, location, academic facilities and the availability of English-medium medical programmes.",
      },
      {
        title: "Verify NMC Eligibility",
        description:
          "Confirm the complete medical programme, duration, internship structure, English-medium instruction and clinical training requirements in writing.",
      },
      {
        title: "Submit Your Application",
        description:
          "Send academic certificates, passport details and other required documents to the university's international admissions office. Complete any additional interview or evaluation.",
      },
      {
        title: "Receive the Official Admission Confirmation",
        description:
          "Obtain the university's acceptance documents and check the admission conditions, tuition schedule and refund policy.",
      },
      {
        title: "Complete Tuition Payment",
        description:
          "Pay the required tuition fee through the university's official payment channel and retain proof of payment.",
      },
      {
        title: "Prepare the Study Visa Application",
        description:
          "Collect the official acceptance confirmation, financial evidence, passport, criminal record certificate and health insurance documents.",
      },
      {
        title: "Apply for the Moldova Long-Stay Study Visa",
        description: (
          <>
            Indian applicants should check the applicable D/AS study visa
            requirements with the{" "}
            <a
              href="https://india.mfa.gov.md/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Moldovan Embassy responsible for India
            </a>
            . The official requirements include study confirmation, proof of
            financial means, criminal record documentation and medical
            insurance.
          </>
        ),
      },
      {
        title: "Travel and Complete Residence Formalities",
        description:
          "After visa approval, travel to Moldova and complete the applicable temporary residence procedure with support from the university.",
      },
    ],
    documents: [
      "Class 10 marksheet and passing certificate.",
      "Class 12 marksheet and passing certificate.",
      "NEET-UG scorecard.",
      "Valid Indian passport.",
      "Birth certificate, if requested.",
      "Recent passport-size photographs.",
      "Police Clearance Certificate (PCC).",
      "Medical fitness certificate, if required.",
      "Proof of financial means or sponsor's bank statement.",
      "Health insurance meeting Moldovan visa requirements.",
      "University admission or acceptance confirmation.",
      "Tuition fee payment receipt, if required.",
      "Visa application form and applicable fee.",
      "Apostilled or legalised academic documents and PCC, with certified Romanian or English translations where required.",
    ],
    note: "Moldova's official study visa guidance identifies the D/AS long-stay study visa. The invitation requirement depends on the applicant's circumstances. Check the applicable requirements for Indian citizens before applying.",
  },
  vietnam: {
    timelineRange: "6 – 10 Weeks",
    visaLabel: "DH Visa",
    lead: "The MBBS admission process in Vietnam for Indian students involves selecting an appropriate medical institution, verifying the programme's eligibility, submitting academic documents and completing the required student visa formalities.",
    leadExtra:
      "International students generally require university admission confirmation and sponsorship support to obtain the appropriate DH student visa. The university coordinates the necessary visa approval process with the Vietnamese immigration authorities.",
    leadExtra2:
      "Before applying, students should carefully verify whether the medical programme is taught entirely in English, its clinical training arrangements and its compliance with applicable NMC requirements.",
    steps: [
      {
        title: "Shortlist Medical Universities",
        description:
          "Compare tuition fees, location, medical facilities, hospital affiliations, programme structure and the actual language of instruction.",
      },
      {
        title: "Verify NMC Eligibility",
        description:
          "Obtain written confirmation of the complete medical course duration, internship arrangements, English-medium instruction and clinical training.",
      },
      {
        title: "Submit the Admission Application",
        description:
          "Complete the university application and submit academic certificates, passport details and other requested documents.",
      },
      {
        title: "Receive the Admission Offer",
        description:
          "Review the official admission letter, tuition fees, payment schedule, accommodation arrangements and refund conditions.",
      },
      {
        title: "Complete Document Legalisation",
        description:
          "Follow the university's instructions for MEA attestation, consular legalisation or other document authentication required by the Vietnamese authorities.",
      },
      {
        title: "Obtain DH Student Visa Sponsorship",
        description:
          "The university submits the necessary student visa sponsorship or pre-approval request to the Vietnamese Immigration Department. The DH visa is used for study purposes.",
      },
      {
        title: "Apply for the Vietnam DH Student Visa",
        description: (
          <>
            After receiving the immigration approval documents, submit your
            passport, visa application and other requested documents to the{" "}
            <a
              href="https://vnembassy-newdelhi.mofa.gov.vn/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Embassy of Vietnam in New Delhi
            </a>{" "}
            or designated Consulate.
          </>
        ),
      },
      {
        title: "Travel and Complete Registration",
        description:
          "Travel after receiving the appropriate student visa and complete university enrolment and local temporary residence registration procedures.",
      },
    ],
    documents: [
      "Class 10 marksheet and passing certificate.",
      "Class 12 marksheet and passing certificate.",
      "NEET-UG scorecard.",
      "Valid Indian passport.",
      "Birth certificate, if requested.",
      "Recent passport-size photographs.",
      "Police Clearance Certificate, if required.",
      "Medical fitness certificate, if required.",
      "Completed university admission application.",
      "Official university admission letter.",
      "Vietnam Immigration Department approval or visa sponsorship document.",
      "DH student visa application documents.",
      "Proof of tuition fee payment, if applicable.",
      "MEA attestation and Vietnamese consular legalisation of academic documents, where required.",
      "Certified Vietnamese or English translations, where required.",
    ],
    note: "Vietnam does not use the same apostille procedure as Hague Apostille Convention countries. Follow the authentication and consular legalisation process specified by the Vietnamese authorities for Indian-issued documents. Verify the requirements before arranging attestation.",
  },
};

function StepIcon({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 10l9-6 9 6" />
          <path d="M4 10h16M6 10v8M10 10v8M14 10v8M18 10v8M3 18h18" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
          <path d="M9.2 12.2l1.9 1.9 3.7-3.9" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z" />
          <path d="M14 3v5h5M9 13h6M9 17h4" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2.5" y="5.5" width="19" height="13" rx="2" />
          <path d="M2.5 10h19M6.5 14.5h4" />
        </svg>
      );
    case 5:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z" />
          <path d="M14 3v5h5M9 14l2 2 4-4" />
        </svg>
      );
    case 6:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a13 13 0 010 18M12 3a13 13 0 000 18" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M17.8 19.2L16 11l3.5-3.5a2.1 2.1 0 00-3-3L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
        </svg>
      );
  }
}

const NMC_ICON_ITEMS = [
  {
    text: "Minimum 54 months of medical education",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </svg>
    ),
  },
  {
    text: "At least 12 months of internship at the same institution",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20a7 7 0 0114 0" />
      </svg>
    ),
  },
  {
    text: "English as the medium of instruction",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 5.5A2.5 2.5 0 016.5 3H12v18H6.5A2.5 2.5 0 014 18.5v-13zM20 5.5A2.5 2.5 0 0017.5 3H12v18h5.5a2.5 2.5 0 002.5-2.5v-13z" />
      </svg>
    ),
  },
  {
    text: "Prescribed medical subjects and clinical training",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 21V7a2 2 0 012-2h12a2 2 0 012 2v14M9 21v-4h6v4M12 8v5M9.5 10.5h5" />
      </svg>
    ),
  },
  {
    text: "Required registration or licensing in the country",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="9" cy="11" r="2" />
        <path d="M6.5 16a3 3 0 015 0M14 10h4M14 14h3" />
      </svg>
    ),
  },
  {
    text: "Pass FMGE and complete the supervised internship in India",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 3v6a4 4 0 008 0V3M9 13v2a5 5 0 0010 0v-2" />
        <circle cx="19" cy="11" r="2" />
      </svg>
    ),
  },
];

interface CountryAdmissionSectionProps {
  country: string;
  countrySlug: string;
}

/**
 * Executive, visual Admission Process & Documents Required section placed
 * directly after Universities for MBBS in <Country> on all 7 country guide
 * pages (/study-mbbs-in-<country>-for-indian-students/).
 *
 * Layout: Header -> 5-item quick-stat strip -> Connected timeline Steps card
 * + Green-check Documents card with amber Important callout -> 6-column NMC
 * Requirements card.
 */
export default function CountryAdmissionSection({
  country,
  countrySlug,
}: CountryAdmissionSectionProps) {
  const data = COUNTRY_ADMISSION_DATA[countrySlug.toLowerCase()];
  if (!data) return null;

  return (
    <section
      id="admission-process"
      className="am-adm"
      aria-labelledby="am-adm-heading"
    >
      <div className="am-adm__inner">
        <div className="am-adm__head">
          <h2 id="am-adm-heading" className="am-adm__title">
            MBBS in <span className="am-adm__title-accent">{country}</span>{" "}
            Admission Process and Documents Required
          </h2>
          <p className="am-adm__lead">{data.lead}</p>
          {data.leadExtra && <p className="am-adm__lead">{data.leadExtra}</p>}
          {data.leadExtra2 && <p className="am-adm__lead">{data.leadExtra2}</p>}
        </div>

        {/* 5-item Horizontal Quick-Stat Strip */}
        <div className="am-adm__stats" role="list" aria-label={`Admission snapshot for ${country}`}>
          <div className="am-adm__stat" role="listitem">
            <span className="am-adm__stat-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
              </svg>
            </span>
            <span className="am-adm__stat-copy">
              <span className="am-adm__stat-label">Admission Timeline</span>
              <strong className="am-adm__stat-val">{data.timelineRange}</strong>
            </span>
          </div>

          <div className="am-adm__stat" role="listitem">
            <span className="am-adm__stat-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 10l10-5 10 5-10 5-10-5z" />
                <path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5M22 10v6" />
              </svg>
            </span>
            <span className="am-adm__stat-copy">
              <span className="am-adm__stat-label">Course Duration</span>
              <strong className="am-adm__stat-val">6 Years</strong>
            </span>
          </div>

          <div className="am-adm__stat" role="listitem">
            <span className="am-adm__stat-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18M12 3a13 13 0 010 18M12 3a13 13 0 000 18" />
              </svg>
            </span>
            <span className="am-adm__stat-copy">
              <span className="am-adm__stat-label">Student Visa</span>
              <strong className="am-adm__stat-val">{data.visaLabel}</strong>
            </span>
          </div>

          <div className="am-adm__stat" role="listitem">
            <span className="am-adm__stat-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 6h9M8.5 4v2M6 6c0 4.5 2.5 7 6 8.5M11 6c-1 3.5-3.5 6.5-6.5 8M14 20l3.5-9 3.5 9M15.2 17h4.6" />
              </svg>
            </span>
            <span className="am-adm__stat-copy">
              <span className="am-adm__stat-label">Medium of Instruction</span>
              <strong className="am-adm__stat-val">English</strong>
            </span>
          </div>

          <div className="am-adm__stat" role="listitem">
            <span className="am-adm__stat-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
                <path d="M9.2 12.2l1.9 1.9 3.7-3.9" />
              </svg>
            </span>
            <span className="am-adm__stat-copy">
              <span className="am-adm__stat-label">NEET Required</span>
              <strong className="am-adm__stat-val">(As per NMC)</strong>
            </span>
          </div>
        </div>

        {/* 2-Column Main Cards */}
        <div className="am-adm__layout">
          <div className="am-adm__card am-adm__steps-card">
            <h3 className="am-adm__card-title">
              Step-by-Step MBBS Admission Process in {country}
            </h3>
            <ol className="am-adm__steps">
              {data.steps.map((step, idx) => (
                <li key={step.title} className="am-adm__step">
                  <span className="am-adm__step-num" aria-hidden="true">
                    {idx + 1}
                  </span>
                  <div className="am-adm__step-panel">
                    <span className="am-adm__step-icon">
                      <StepIcon index={idx} />
                    </span>
                    <div className="am-adm__step-body">
                      <h4 className="am-adm__step-title">{step.title}</h4>
                      <p className="am-adm__step-desc">{step.description}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <aside
            className="am-adm__card am-adm__docs-card"
            aria-labelledby="am-adm-docs-heading"
          >
            <div className="am-adm__docs-head">
              <span className="am-adm__docs-head-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8l-5-5z" />
                  <path d="M14 3v5h5M9 13h6M9 17h6" />
                </svg>
              </span>
              <h3 id="am-adm-docs-heading" className="am-adm__card-title">
                Documents Required for MBBS Admission in {country}
              </h3>
            </div>

            <ul className="am-adm__docs-list">
              {data.documents.map((doc) => (
                <li key={doc} className="am-adm__doc-item">
                  <span className="am-adm__check" aria-hidden="true">
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3.5 8.5l2.8 2.8 6.2-6.2" />
                    </svg>
                  </span>
                  <span>{doc}</span>
                </li>
              ))}
            </ul>

            <div className="am-adm__docs-note">
              <span className="am-adm__note-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5M12 8h.01" />
                </svg>
              </span>
              <p>
                <strong>Important:</strong> {data.note}
              </p>
            </div>
          </aside>
        </div>

        {/* Bottom 6-Column NMC Requirements Card */}
        <div
          className="am-adm__card am-adm__nmc-card"
          role="region"
          aria-labelledby="am-adm-nmc-heading"
        >
          <div className="am-adm__nmc-head">
            <span className="am-adm__nmc-badge" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
                <path d="M9.2 12.2l1.9 1.9 3.7-3.9" />
              </svg>
            </span>
            <div>
              <h3 id="am-adm-nmc-heading" className="am-adm__nmc-title">
                NMC Requirements for Indian Students Studying MBBS Abroad
              </h3>
              <p className="am-adm__nmc-intro">
                Indian students must ensure their chosen university and
                programme meet the National Medical Commission (NMC) Foreign
                Medical Graduate Licentiate (FMGL) Regulations, 2021.
              </p>
            </div>
          </div>

          <ul className="am-adm__nmc-grid">
            {NMC_ICON_ITEMS.map((item) => (
              <li key={item.text} className="am-adm__nmc-item">
                <span className="am-adm__nmc-icon" aria-hidden="true">
                  {item.icon}
                </span>
                <span className="am-adm__nmc-text">{item.text}</span>
              </li>
            ))}
          </ul>

          <p className="am-adm__nmc-foot">
            The current NMC guidance identifies FMGE conducted by NBEMS as the
            applicable examination for foreign undergraduate medical graduates.
            Students must also fulfil the applicable registration requirements.
          </p>
        </div>
      </div>
    </section>
  );
}
