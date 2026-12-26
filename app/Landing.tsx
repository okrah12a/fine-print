import Link from "next/link";

const serif = { fontFamily: "'Crimson Pro', Georgia, serif" };
const main = "rounded-lg bg-[#064E3B] px-6 py-2.5 text-sm font-semibold text-white";
const plain = "rounded-lg border border-[#E3E1DA] bg-white px-5 py-2.5 text-sm font-semibold";
const wrap = "mx-auto max-w-7xl px-6";
const HIGH = "bg-[#FEE2E2] text-[#991B1B]";
const MED = "bg-[#FEF3C7] text-[#92400E]";
const LOW = "bg-[#DBEAFE] text-[#1E40AF]";
const pill = "h-fit whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold";

const TYPES = [
  ["Job & internship offers", "Spots broad non-competes, unpaid overtime clauses and ownership of side projects.", "High risk", HIGH, "e.g. Non-compete"],
  ["Rental leases", "Flags automatic rent hikes, non-refundable deposits and notice traps.", "High risk", HIGH, "e.g. Auto-renewal"],
  ["Loans & credit", "Highlights changing interest, early repayment penalties and guarantor duties.", "Medium risk", MED, "e.g. Variable rate"],
  ["Scholarships & grants", "Clarifies grade rules, service bonds and repayment conditions.", "Low risk", LOW, "e.g. Service bond"],
];
const STEPS = [
  ["Hide your private details", "Preview the text first. Emails and long numbers are hidden, plus any names or addresses you list."],
  ["Spot risks in plain words", "Flagged clauses are rated high, medium or low, with what they mean and what is missing."],
  ["Ask or reply with confidence", "Ask questions about your document, compare two offers, or draft a polite email."],
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#14181F]" style={{ fontFamily: "Commissioner, system-ui, sans-serif" }}>
      <link rel="stylesheet" precedence="default"
        href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;500;600;700&family=Crimson+Pro:wght@400;600;700&display=swap" />

      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3E1DA] px-6 py-3">
        <span className="text-lg font-bold" style={serif}>
          <span className="mr-2 rounded-lg bg-[#064E3B] px-3 py-1.5 text-sm text-white">F</span>Fine Print
        </span>
        <div className="flex gap-3">
          <Link href="/signin" className={plain}>Sign in</Link>
          <Link href="/signup" className={main}>Get started</Link>
        </div>
      </header>

      <section className={`${wrap} grid gap-12 py-12 lg:grid-cols-[2fr_3fr]`}>
        <div>
          <span className="rounded-full bg-[#E6EFEA] px-3 py-1 text-xs font-bold text-[#064E3B]">● Plain-English contract reader</span>
          <h1 className="mt-6 text-5xl font-bold leading-tight" style={serif}>Know what you’re signing</h1>
          <p className="mt-4 text-[#4B5563]">Before you sign a job offer, rental lease, loan or scholarship agreement,
            see the hidden traps, missing protections and questions to ask.</p>
          <div className="mt-7 flex flex-wrap gap-2">
            <Link href="/signup" className={main}>Get started →</Link>
            <Link href="/check" className={plain}>▷ Try a sample</Link>
          </div>
          <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-[#E3E1DA] pt-6">
            {[["Agreements", "4 types"], ["Languages", "7 options"], ["Privacy", "Preview first"]].map(([k, v]) => (
              <div key={k}><dt className="text-xs font-semibold text-[#4B5563]">{k}</dt><dd className="font-bold">{v}</dd></div>
            ))}
          </dl>
        </div>

        <div className="space-y-4 rounded-2xl border border-[#E3E1DA] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap justify-between gap-2 border-b border-[#E3E1DA] pb-3">
            <b>Sample job offer: Meridian Studio</b>
            <span className="rounded-full border border-[#E3E1DA] bg-[#F4F3EF] px-3 py-1 text-xs font-semibold text-[#4B5563]">
              Free sample · Sign in for your own files
            </span>
          </div>
          <div className="space-y-4 rounded-lg border border-[#E3E1DA] bg-[#F4F3EF] p-4 text-sm">
            <p>EMPLOYMENT OFFER: MERIDIAN STUDIO</p>
            <p>8.1 Non-Compete: For 18 months after leaving for any reason, Employee shall not work for any business
              offering similar services within 100 miles.</p>
            <p>9.3 Intellectual Property: Any design created by Employee during employment, including on personal time
              and equipment, belongs to the Company.</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {[["8.1 Non-compete", "High risk", HIGH, "Blocks you from working in your field for 18 months."],
              ["9.3 Side projects", "Medium risk", MED, "Claims ownership of work done outside work hours."]].map(([t, r, c, d]) => (
              <div key={t} className="rounded-lg border border-[#E3E1DA] bg-[#FAF9F6] p-4 text-sm">
                <div className="flex justify-between gap-2"><b>{t}</b><span className={`${pill} ${c}`}>{r}</span></div>
                <p className="mt-1 text-[#4B5563]">{d}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E3E1DA] bg-[#F4F3EF] p-4 text-sm">
            <span>Ready to check your real agreement?</span>
            <Link href="/signup" className={main}>Sign up to check yours →</Link>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E3E1DA] py-12">
        <div className={wrap}>
          <p className="text-xs font-bold text-[#064E3B]">WHAT WE LOOK FOR</p>
          <h2 className="mt-2 text-3xl font-bold" style={serif}>Four everyday agreements, decoded</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TYPES.map(([title, text, risk, color, example]) => (
              <div key={title} className="rounded-2xl border border-[#E3E1DA] bg-white p-6">
                <span className={`${pill} ${color}`}>{risk}</span>
                <h3 className="mt-3 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm text-[#4B5563]">{text}</p>
                <p className="mt-4 border-t border-[#E3E1DA] pt-2 font-mono text-xs">{example}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-[#E3E1DA] py-12">
        <div className={wrap}>
          <h2 className="text-3xl font-bold" style={serif}>How Fine Print works</h2>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <div key={title} className="border-t-2 border-[#064E3B] pt-4">
                <span className="font-mono text-xs text-[#064E3B]">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-bold">{title}</h3>
                <p className="mt-2 text-sm text-[#4B5563]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-[#E3E1DA] bg-[#F4F3EF] py-12">
        <div className={`${wrap} flex flex-wrap items-center justify-between gap-4`}>
          <div>
            <h2 className="text-3xl font-bold" style={serif}>Ready to check your own agreement?</h2>
            <p className="mt-1 text-[#4B5563]">Create a free account to upload PDFs, hide private details and save your checks.</p>
          </div>
          <Link href="/signup" className={main}>Get started →</Link>
        </div>
      </section>

      <footer className={`${wrap} py-6 text-sm text-[#4B5563]`}>Fine Print is not legal advice. Laws differ by country. <a href="/privacy" className="underline">Privacy</a></footer>
    </div>
  );
}
