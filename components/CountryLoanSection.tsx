import Link from "next/link";

interface CountryLoanSectionProps {
  country: string;
  scholarshipNote?: {
    label: string;
    text: string;
  };
}

function getLoanPoints(country: string) {
  return [
    {
      label: "Loan Coverage for MBBS Abroad",
      text: `Covers tuition fees, hostel charges, examination fees, books, travel and eligible living expenses for studying MBBS in ${country} (subject to lender policy and sanctioned limit).`,
    },
    {
      label: "Documents Required for Education Loan",
      text: "NEET-UG scorecard, university admission letter, official fee structure, proof of the university's standing, 10th & 12th mark sheets, valid passport, student & co-applicant KYC, income proof (ITR, salary slips, 6-month bank statements) and property/asset documents for secured loans.",
    },
    {
      label: "Loan Amount, Margin Money & Collateral",
      text: "Loan limits vary by university and co-borrower income profile. Loans above ₹7.5 lakh usually require collateral and a co-borrower; collateral-free (unsecured) MBBS education loan options may be available up to lender-defined limits. Margin money requirements vary by bank.",
    },
    {
      label: "Moratorium Period & EMI Repayment",
      text: "Repayment usually spans 5 to 10 years, with a moratorium period covering the course duration (plus a lender-specified grace period) so full EMIs start after course completion.",
    },
    {
      label: "Government Banks, Private Banks, NBFCs & Vidya Lakshmi",
      text: `Indian public sector and private banks (such as SBI, PNB, HDFC and Axis Bank) as well as NBFCs offer education loans for MBBS in ${country}. You can compare and apply to multiple banks in one place through the Vidya Lakshmi portal.`,
    },
    {
      label: "Interest Rates, Subsidies & Tax Rules",
      text: "Interest rates, processing fees, currency-transfer charges and eligible government subsidy schemes vary by lender and student profile. Under India's old tax regime, education loan interest may qualify for deduction subject to prevailing Income Tax Act rules — confirm current terms in writing with your lender or tax advisor.",
    },
  ];
}

function getSummaryRows(country: string) {
  return [
    ["Destination", `MBBS in ${country} (Indian students)`],
    ["Eligibility", "Indian citizen, NEET-UG qualified, confirmed admission offer, co-applicant"],
    ["Lenders", "Public sector banks, private banks & NBFCs (via Vidya Lakshmi or direct)"],
    ["Collateral Threshold", "Typically required above ₹7.5 lakh (unsecured limits vary by lender)"],
    ["Expenses Covered", "Tuition, hostel, exam fees, books, travel & eligible living costs"],
    ["Moratorium & Repayment", "Course duration + grace period; typically 5–10 year EMI tenure"],
    ["Approval & Rates", "Decided solely by the lending bank or NBFC"],
  ];
}

/**
 * Unified Education Loan & Scholarships section for all 7 country guide pages
 * (/study-mbbs-in-<country>-for-indian-students/).
 *
 * SEO & GEO design:
 * - Answer-first lead paragraph for featured snippets and AI answer engines.
 * - Clean HTML label-value table for easy extraction/citation.
 * - Natural long-tail keywords (collateral-free / secured education loan,
 *   documents required, moratorium period, Vidya Lakshmi portal, EMI repayment,
 *   margin money, scholarships) without stuffing or unverified guarantees.
 * - Single FAQPage schema stays driven by the page's visible FAQ accordion so
 *   we never emit duplicate FAQPage JSON-LD on the same URL.
 */
export default function CountryLoanSection({
  country,
  scholarshipNote,
}: CountryLoanSectionProps) {
  const loanPoints = getLoanPoints(country);
  const summaryRows = getSummaryRows(country);

  return (
    <section
      id="education-loan"
      className="am-loan"
      aria-labelledby="am-loan-heading"
    >
      <div className="am-loan__inner">
        <p className="am-loan__eyebrow">Loan</p>
        <h2 id="am-loan-heading" className="am-loan__title">
          Education Loan for Indian Students to Study MBBS in {country}
        </h2>
        <p className="am-loan__lead">
          Indian students can apply for an{" "}
          <strong>MBBS education loan for {country}</strong> from Indian public
          sector banks, private banks and NBFCs to cover tuition fees, hostel
          charges and living expenses. Full scholarships for MBBS in {country}{" "}
          are rare, so most families combine savings with a secured or
          collateral-free education loan after checking{" "}
          <Link href="/blog/is-mbbs-abroad-valid-in-india/">
            NMC FMGL Regulations, 2021
          </Link>{" "}
          compliance for their chosen university.
        </p>

        <div className="am-table-scroll am-loan__table-wrap">
          <table className="am-loan__table">
            <caption className="am-loan__caption">
              Quick Summary: Education Loan for MBBS in {country}
            </caption>
            <tbody>
              {summaryRows.map(([label, value]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ul className="am-loan__checklist">
          {loanPoints.map((point) => (
            <li key={point.label} className="am-loan__item">
              <strong>{point.label}</strong> &ndash; {point.text}
            </li>
          ))}
        </ul>

        <div className="am-loan__scholarships">
          <h3 className="am-loan__subhead">
            Scholarships and Financial Support for MBBS in {country}
          </h3>
          <ul className="am-loan__bullets">
            {scholarshipNote && (
              <li>
                <strong>{scholarshipNote.label}</strong> {scholarshipNote.text}
              </li>
            )}
            <li>
              <strong>Indian state schemes.</strong> Some Indian state governments
              offer scholarships or interest-subsidy support for students studying
              abroad. Check your state&rsquo;s official scheme for current
              eligibility and funding caps.
            </li>
          </ul>
        </div>

        <div className="am-loan__tip" role="note">
          <div className="am-loan__tip-body">
            <p>
              <strong>Apply early.</strong> Loan sanction can take several weeks,
              and the first-year tuition fee usually has to be paid before the
              university invitation letter is issued.
            </p>
            <p className="am-loan__disclaimer">
              Atlas Mentor helps families organise admission letters, official fee
              schedules and six-year MBBS cost estimates. Education loan approval,
              sanctioned amounts and interest rates are decided solely by the bank
              or NBFC.
            </p>
          </div>
          <Link href="/contact-us/" className="am-loan__cta">
            Get Loan Guidance
          </Link>
        </div>
      </div>
    </section>
  );
}
