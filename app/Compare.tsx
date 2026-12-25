"use client";

import { useState, type ReactNode } from "react";
import type { Result, Risk } from "../lib/analyze";
import { mask } from "../lib/supabase";

const box = "rounded-2xl border border-[#E3E1DA] bg-white p-6 shadow-sm";
const input = "w-full rounded-lg border border-[#E3E1DA] bg-[#F4F3EF] p-3 text-sm";

export default function Compare({ language, first, close }: {
  language: string;
  first: string;
  close: () => void;
}) {
  const [type, setType] = useState("job");
  const [docs, setDocs] = useState([first, ""]);
  const [hide, setHide] = useState("");
  const [results, setResults] = useState<Result[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function hidden(text: string) {
    let out = mask(text);
    for (const word of hide.split(",").map((w) => w.trim()).filter((w) => w.length > 1)) {
      const safe = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      out = out.replace(new RegExp(`(?<![\\p{L}\\p{N}])${safe}(?![\\p{L}\\p{N}])`, "giu"),
        (m) => "•".repeat(m.length));
    }
    return out;
  }

  async function run() {
    setBusy(true);
    setError("");
    setResults(null);
    try {
      const both = await Promise.all(docs.map(async (doc) => {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: hidden(doc), type, language }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        return data as Result;
      }));
      setResults(both);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Comparison failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  const serif = { fontFamily: "'Crimson Pro', Georgia, serif" };
  const level = (r: Result) =>
    (["high", "medium", "low"] as Risk[]).find((k) => r.highlights.some((h) => h.risk === k));
  const badge = (r: Result) => {
    const k = level(r);
    const color = k === "high" ? "bg-[#FEE2E2] text-[#991B1B]" : k === "medium"
      ? "bg-[#FEF3C7] text-[#92400E]" : "bg-[#DBEAFE] text-[#1E40AF]";
    return <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${color}`}>
      {k ? `● ${k[0].toUpperCase()}${k.slice(1)} risk` : "No risks flagged, still read"}
    </span>;
  };
  const rows: [string, (r: Result) => ReactNode][] = [
    ["Pay or cost", (r) => r.terms.pay],
    ["Penalties", (r) => r.terms.penalties],
    ["Notice period", (r) => r.terms.notice],
    ["Risks", (r) => <>{badge(r)}<p className="mt-1 text-[#4B5563]">{r.summary.join(" ")}</p>
      {r.unverified > 0 && <p className="text-[#92400E]">Some concerns couldn’t be matched to the text.</p>}</>],
    ["Missing terms", (r) => r.missing.join(", ") || "None noted"],
  ];

  return (
    <div className="fixed inset-0 z-20 overflow-auto bg-[#FAF9F6] px-6 py-10 text-[#14181F]">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E3E1DA] pb-6">
          <div className="max-w-2xl">
            <button className="mb-4 text-sm font-semibold text-[#064E3B]" onClick={close}>← Back</button>
            <h1 className="text-3xl font-bold" style={serif}>Compare two documents</h1>
            <p className="mt-2 text-[#4B5563]">Place two agreements of the same type side by side to spot
              differences in pay, penalties, notice periods and missing terms.</p>
          </div>
          <label className="text-xs font-semibold text-[#4B5563]">Document type:{" "}
            <select className="ml-1 rounded-lg border border-[#E3E1DA] bg-white px-4 py-2 text-sm" value={type}
              onChange={(e) => { setType(e.target.value); setResults(null); }}>
              <option value="job">Job offer</option>
              <option value="rent">Rental agreement</option>
              <option value="loan">Loan</option>
              <option value="scholarship">Scholarship</option>
            </select>
          </label>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {["Document A", "Document B"].map((label, i) => (
            <div key={label} className={box}>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#064E3B]">{label}</span>
                {results && badge(results[i])}
                {results && <p className="text-sm text-[#92400E]">Pay, penalties and notice are AI summaries. Check them against your documents.</p>}
                {results && (
                  <button className="ml-auto rounded-lg border border-[#E3E1DA] bg-[#F4F3EF] px-4 py-1 text-xs font-bold"
                    onClick={() => setResults(null)}>Change</button>
                )}
              </div>
              {results ? (
                <p className="mt-4 font-bold">{results[i].text.slice(0, 60)}…</p>
              ) : (
                <textarea className={`${input} mt-3 h-40`} placeholder={`Paste ${label} here`} value={docs[i]}
                  onChange={(e) => setDocs(docs.map((d, n) => (n === i ? e.target.value : d)))} />
              )}
            </div>
          ))}
        </div>

        {!results && (
          <div className="space-y-3">
            <input className={input} placeholder="Names or addresses to hide, separated by commas"
              value={hide} onChange={(e) => setHide(e.target.value)} />
            <p className="text-xs text-[#92400E]">
              Both documents go to an AI service. Emails, long numbers and the words you list are hidden first.
            </p>
            <button className="rounded-lg bg-[#064E3B] px-8 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              onClick={run} disabled={busy || docs.some((d) => d.trim().length < 50)}>
              {busy ? "Comparing…" : "Compare"}
            </button>
          </div>
        )}
        {error && <p role="alert" className="text-sm text-[#991B1B]">{error}</p>}

        {results && (
          <div className="overflow-x-auto rounded-xl border border-[#E3E1DA] bg-white shadow-sm">
            <table className="w-full min-w-[640px] table-fixed text-left text-sm">
              <thead className="bg-[#F4F3EF]">
                <tr>
                  <th className="w-1/5 p-4 text-xs text-[#4B5563]">Term</th>
                  <th className="p-4 text-base">Document A</th>
                  <th className="p-4 text-base">Document B</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([name, cell]) => (
                  <tr key={name} className="border-t border-[#E3E1DA] align-top">
                    <th className="p-4">{name}</th>
                    {results.map((r, i) => <td key={i} className="p-4">{cell(r)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
