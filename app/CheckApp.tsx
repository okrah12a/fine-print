"use client";

import { useEffect, useState, type ReactNode } from "react";
import type { Result, Risk } from "../lib/analyze";
import { extractText } from "../lib/extract";
import { SAMPLES } from "../lib/samples";
import Chat from "./Chat";
import Compare from "./Compare";
import { History, SignIn } from "./Account";
import { mask, supabase } from "../lib/supabase";

type Checked = Result & { unverified?: number };

const TYPES = { job: "Job", rent: "Rent", loan: "Loan", scholarship: "Scholarship" };
const LANGS = ["English", "French", "Spanish", "Arabic", "Yoruba", "Hausa", "Igbo"];
const MARK: Record<Risk, string> = {
  high: "bg-[#FEE2E2] text-[#991B1B]",
  medium: "bg-[#FEF3C7] text-[#92400E]",
  low: "bg-[#DBEAFE] text-[#1E40AF]",
};

const card = "rounded-2xl border border-[#E3E1DA] bg-white p-6 shadow-sm";
const button = "rounded-lg border border-[#E3E1DA] bg-white px-4 py-2.5 text-sm font-semibold";
const primary = "rounded-lg bg-[#064E3B] px-8 py-2.5 text-sm font-semibold text-white disabled:opacity-50";
const soon = (names: string[]) =>
  names.map((n) => (
    <button key={n} disabled title="Coming soon" className={`${button} opacity-50`}>{n}</button>
  ));
const serif = { fontFamily: "'Crimson Pro', Georgia, serif" };

export default function CheckApp() {
  const [text, setText] = useState("");
  const [type, setType] = useState<keyof typeof TYPES>("job");
  const [language, setLanguage] = useState("English");
  const [result, setResult] = useState<Checked | null>(null);
  const [picked, setPicked] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [reply, setReply] = useState<string | null>(null);
  const [skip, setSkip] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);
  const [subject, setSubject] = useState("Questions before signing");

  function draft(r: Checked, skipped: number[]) {
    const asks = [...r.highlights.map((h) => h.ask), ...r.missing.map((m) => `Could you confirm this: ${m}?`)]
      .filter((ask, i) => ask && !skipped.includes(i)).map((ask, n) => `${n + 1}. ${ask}`);
    setSkip(skipped);
    setCopied(false);
    setReply(`Hello,\n\nThank you for sending the agreement. Before I sign, I would like to ask:\n\n${asks.join("\n")}\n\nKind regards,`);
  }

  const [reading, setReading] = useState(false);

  const [signedIn, setSignedIn] = useState(false);
  const [panel, setPanel] = useState<"signin" | "history" | "compare" | null>(null);
  const [saved, setSaved] = useState("");

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(!!session);
      if (!session) setPanel(null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function save() {
    if (!result) return;
    if (!signedIn) return setPanel("signin");
    if (!window.confirm("Save this document to your account? The text is stored. Emails, long numbers and anything you hid are dotted out; other details are not.")) return;
    setSaved("Saving…");
    const masked = JSON.parse(JSON.stringify(result), (_k, v) => (typeof v === "string" ? mask(v) : v));
    const { error } = await supabase.from("checks").insert({ type, result: masked });
    setSaved(error ? "Couldn’t save" : "Saved");
  }

  function openSaved(savedType: string, old: Checked) {
    setType(savedType as keyof typeof TYPES);
    setResult(old);
    setPicked(0);
    setReply(null);
    setSaved("Saved");
    setPanel(null);
  }

  const [preview, setPreview] = useState(false);
  const [hide, setHide] = useState("");

  function hidden() {
    let out = mask(text);
    for (const word of hide.split(",").map((w) => w.trim()).filter((w) => w.length > 1)) {
      const safe = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      out = out.replace(new RegExp(`(?<![\\p{L}\\p{N}])${safe}(?![\\p{L}\\p{N}])`, "giu"), (m) => "•".repeat(m.length));
    }
    return out;
  }

  // Visitors can use the sample. Their own documents need an account.
  function trySample() {
    const others = SAMPLES.filter((s) => s.text !== text);
    const pick = others[Math.floor(Math.random() * others.length)];
    setText(pick.text);
    setType(pick.type);
    setError("");
  }

  async function allowed(sampleOk = false) {
    const { data } = await supabase.auth.getSession();
    if (data.session || (sampleOk && SAMPLES.some((s) => s.text === text))) return true;
    sessionStorage.setItem("draft", text);
    window.location.assign("/signup");
    return false;
  }

  useEffect(() => {
    const draftText = sessionStorage.getItem("draft");
    if (draftText) setText(draftText);
    sessionStorage.removeItem("draft");
  }, []);

  async function upload(file?: File) {
    if (!file) return;
    if (text.trim() && !window.confirm("Replace the text already in the box?")) return;
    setReading(true);
    setError("");
    try {
      const found = await extractText(file);
      if (!found) throw new Error("empty");
      setText(found);
    } catch (e) {
      console.error(e);
      setError("Couldn’t read that file. For a scanned PDF, upload a photo or screenshot instead.");
    } finally {
      setReading(false);
    }
  }

  async function check() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: hidden(), type, language }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPicked(0);
      setReply(null);
      setSaved("");
      setResult(data);
      setPreview(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed. Try again.");
    } finally {
      setBusy(false);
    }
  }

  function marked(r: Checked) {
    const parts: ReactNode[] = [];
    let last = 0;
    r.highlights.forEach((h, i) => {
      parts.push(r.text.slice(last, h.start));
      parts.push(
        <button key={i} onClick={() => setPicked(i)}
          className={`inline rounded px-1 text-left font-semibold ${MARK[h.risk]} ${picked === i ? "ring-2 ring-current" : ""}`}>
          {r.text.slice(h.start, h.end)}
        </button>
      );
      last = h.end;
    });
    parts.push(r.text.slice(last));
    return parts;
  }

  const current = result?.highlights[picked];
  const count = (risk: Risk) => result?.highlights.filter((h) => h.risk === risk).length ?? 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#14181F]"
      style={{ fontFamily: "Commissioner, system-ui, sans-serif" }}>
      <link rel="stylesheet" precedence="default"
        href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;500;600;700&family=Crimson+Pro:wght@400;600;700&display=swap" />

      <header className="flex flex-wrap gap-2 items-center justify-between border-b border-[#E3E1DA] px-6 py-3">
        <button className="flex items-center gap-2 text-lg font-bold" style={serif} onClick={() => setResult(null)}>
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#064E3B] text-sm text-white">F</span>
          Fine Print
        </button>
        <nav className="flex flex-wrap gap-2">
          <button className={button} onClick={async () => { if (await allowed()) setPanel("compare"); }}>Compare</button>
          {signedIn && <button className={button} onClick={() => setPanel("history")}>History</button>}
          {signedIn && <button className={button} onClick={() => supabase.auth.signOut()}>Sign out</button>}
        </nav>
        <select className={button} value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="Language">
          {LANGS.map((l) => <option key={l}>{l}</option>)}
        </select>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10">
        {panel === "signin" && <SignIn done={() => setPanel(null)} />}
        {panel === "compare" && (
          <Compare language={language} first={result?.text ?? text} close={() => setPanel(null)} />
        )}
        {panel === "history" && <History open={openSaved} close={() => setPanel(null)} />}
        {preview && !result ? (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E3E1DA] pb-6">
              <div className="max-w-2xl">
                <span className="rounded-full bg-[#E6EFEA] px-3 py-1 text-xs font-bold text-[#064E3B]">Step 2 of 2 · Privacy preview</span>
                <h2 className="mt-3 text-3xl font-bold" style={serif}>Check what will be sent</h2>
                <p className="mt-2 text-[#4B5563]">Emails and long numbers are hidden automatically. Names and addresses are hidden only if you list them.</p>
              </div>
              <div className="flex gap-2">
                <button className={button} onClick={() => setPreview(false)} disabled={busy}>← Back</button>
                <button className={primary} onClick={check} disabled={busy}>{busy ? "Reading…" : "Analyse →"}</button>
              </div>
            </div>
            {error && <p role="alert" className="text-sm text-[#991B1B]">{error}</p>}

            <div className="grid gap-4 sm:grid-cols-3">
              {([
                ["Email addresses", (text.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) ?? []).length],
                ["Long numbers", (text.match(/\+?\d[\d ()-]{8,}\d/g) ?? []).filter((m) => m.replace(/\D/g, "").length >= 10).length],
                ["Your listed words", hide.split(",").filter((w) => w.trim().length > 1).length],
              ] as [string, number][]).map(([label, n]) => (
                <div key={label} className="rounded-2xl border border-[#E3E1DA] bg-white p-4">
                  <p className="text-xs font-semibold text-[#4B5563]">{label}</p>
                  <p className="font-bold">{n} {label === "Your listed words" ? "entered" : "hidden"}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
              <div className={card}>
                <div className="mb-4 flex justify-between border-b border-[#E3E1DA] pb-3">
                  <h3 className="font-semibold">Document sent for risk reading</h3>
                  <span className="text-xs font-bold text-[#064E3B]">Protected preview</span>
                </div>
                <div className="max-h-[28rem] overflow-auto whitespace-pre-wrap text-sm leading-7">
                  {hidden().split(/(•+)/).map((part, i) =>
                    part.startsWith("•")
                      ? <span key={i} className="rounded bg-[#E6EFEA] px-1 text-[#064E3B]">{part}</span>
                      : part)}
                </div>
              </div>
              <aside className="self-start rounded-2xl border border-[#E3E1DA] bg-[#F4F3EF] p-6 text-sm">
                <h3 className="font-semibold">Hide more details</h3>
                <input className="mt-3 w-full rounded-lg border border-[#E3E1DA] bg-white p-3"
                  placeholder="Ada Obi, 12 Palm Street" value={hide} onChange={(e) => setHide(e.target.value)} />
                <p className="mt-4 text-[#4B5563]">Only the text in this preview is sent for analysis. Your original stays in the box on your screen.</p>
                <p className="mt-2 text-[#4B5563]">Check for anything private that is still visible.</p>
              </aside>
            </div>
          </section>
        ) : !result ? (
          <div className="grid gap-12 lg:grid-cols-[2fr_3fr]">
            <section>
              <h1 className="text-5xl font-bold leading-tight" style={serif}>Know what you’re signing</h1>
              <p className="mt-4 text-[#4B5563]">
                Paste a job offer, lease, loan or scholarship agreement. Fine Print highlights traps,
                missing terms and questions to ask before you sign.
              </p>
              <h2 className="mt-8 border-t border-[#E3E1DA] pt-6 text-2xl font-bold" style={serif}>How it works</h2>
              {["Paste your agreement.", "See risks in plain words.", "Know what to ask."].map((step, i) => (
                <p key={step} className="border-b border-[#E3E1DA] py-4">
                  <span className="mr-4 text-[#064E3B]">0{i + 1}</span>{step}
                </p>
              ))}
            </section>

            <section className={`${card} self-start`}>
              <p className="mb-2 text-xs font-semibold text-[#4B5563]">What kind of document is this?</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(Object.keys(TYPES) as (keyof typeof TYPES)[]).map((t) => (
                  <button key={t} onClick={() => setType(t)} aria-pressed={type === t}
                    className={`${button} ${type === t ? "!border-[#064E3B] !bg-[#E6EFEA]" : ""}`}>
                    {TYPES[t]}
                  </button>
                ))}
              </div>
              <textarea className="mt-5 h-80 w-full rounded-lg border border-[#E3E1DA] bg-[#F4F3EF] p-4 text-sm"
                placeholder="Paste the full text of your agreement here…"
                value={text} onChange={(e) => setText(e.target.value)} />
              <p className="mt-2 text-sm font-semibold text-[#92400E]">
                Check the text for reading mistakes. When you click “Check it”, you can preview and hide private details before it goes to an AI service.
              </p>
              <div className="mt-4 flex flex-wrap justify-between gap-2 border-t border-[#E3E1DA] pt-4">
                <button className={button} onClick={trySample}>Try a sample</button>
                <label className={`${button} cursor-pointer`}>
                  {reading ? "Reading file…" : "Upload PDF or photo (English)"}
                  <input type="file" hidden accept="application/pdf,image/*" disabled={reading}
                    onChange={(e) => { upload(e.target.files?.[0]); e.target.value = ""; }}
                    onClick={async (e) => { if (!signedIn) { e.preventDefault(); await allowed(); } }} />
                </label>
                <button className={primary} onClick={async () => { if (await allowed(true)) setPreview(true); }} disabled={busy || reading || !text.trim()}>
                  Check it →
                </button>
              </div>
              {error && <p role="alert" className="mt-3 text-sm text-[#991B1B]">{error}</p>}
            </section>
          </div>
        ) : reply !== null ? (
            (() => {
              const issues = [
                ...result.highlights.map((h) => ({ title: result.text.slice(h.start, h.end), ask: h.ask, tag: `${h.risk} risk`, color: MARK[h.risk] })),
                ...result.missing.map((m) => ({ title: `Missing · ${m}`, ask: `Could you confirm this: ${m}?`, tag: "missing", color: "bg-[#E3E1DA]" })),
              ];
              const chosen = issues.filter((x, i) => x.ask && !skip.includes(i)).length;
              return (
                <section className="space-y-4">
                  <div className="border-b border-[#E3E1DA] pb-4">
                    <button className="text-sm font-semibold text-[#064E3B]" onClick={() => setReply(null)}>← Back to results</button>
                    <h2 className="mt-2 text-3xl font-bold" style={serif}>Write a polite reply</h2>
                    <p className="text-[#4B5563]">Pick the issues to raise, adjust the wording, and copy it into your email.</p>
                  </div>
                  <div className="grid gap-6 lg:grid-cols-[2fr_3fr]">
                    <div className={`${card} self-start`}>
                      <div className="flex justify-between">
                        <h3 className="font-semibold">Issues to include</h3>
                        <span className="text-xs text-[#064E3B]">{chosen} selected</span>
                      </div>
                      {issues.map((x, i) => x.ask && (
                        <label key={i} className="mt-2 flex gap-3 rounded-lg border border-[#E3E1DA] bg-[#F4F3EF] p-3 text-sm">
                          <input type="checkbox" className="accent-[#064E3B]" checked={!skip.includes(i)}
                            onChange={() => draft(result, skip.includes(i) ? skip.filter((s) => s !== i) : [...skip, i])} />
                          <span className="min-w-0 flex-1">
                            <span className="flex justify-between gap-2">
                              <b className="line-clamp-2">{x.title}</b>
                              <span className={`h-fit whitespace-nowrap rounded-full px-2 text-xs font-bold capitalize ${x.color}`}>{x.tag}</span>
                            </span>
                            <span className="text-[#4B5563]">{x.ask}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                    <div className={`${card} self-start`}>
                      <h3 className="border-b border-[#E3E1DA] pb-3 font-semibold">Editable email draft</h3>
                      <label className="mt-4 block text-xs font-semibold text-[#4B5563]">Subject
                        <input className="mt-1 w-full rounded-lg border border-[#E3E1DA] bg-[#F4F3EF] p-3 text-sm text-[#14181F]"
                          value={subject} onChange={(e) => { setSubject(e.target.value); setCopied(false); }} />
                      </label>
                      <label className="mt-4 block text-xs font-semibold text-[#4B5563]">Message
                        <textarea className="mt-1 h-80 w-full rounded-lg border border-[#E3E1DA] bg-[#F4F3EF] p-4 text-sm leading-6 text-[#14181F]"
                          value={reply} onChange={(e) => { setReply(e.target.value); setCopied(false); }} />
                      </label>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <span className="text-sm text-[#4B5563]">Changing a tick rewrites the message.</span>
                        <button className={primary}
                          onClick={() => navigator.clipboard.writeText(`Subject: ${subject}\n\n${reply}`).then(() => setCopied(true))}>
                          {copied ? "Copied" : "Copy"}
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              );
            })()
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-3xl font-bold" style={serif}>{TYPES[type]} agreement check</h1>
              <div className="flex flex-wrap gap-2">
                <button className={button} onClick={save} disabled={saved === "Saved" || saved === "Saving…"}>
                  {saved || "Save"}
                </button>
                <button className={button} onClick={async () => { if (await allowed()) setPanel("compare"); }}>Compare</button>
                <button className={primary} disabled={!result.highlights.length && !result.missing.length} onClick={async () => { if (await allowed()) { draft(result, []); window.scrollTo(0, 0); } }}>Write a reply</button>
                <button className={button} onClick={() => setResult(null)}>Check another</button>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {(["high", "medium", "low"] as Risk[]).map((r) => (
                <div key={r} className={`rounded-xl px-4 py-3 text-sm font-semibold capitalize ${MARK[r]}`}>
                  {r} risk: {count(r)}
                </div>
              ))}
            </div>
            {!!result.unverified && (
              <p className="text-sm text-[#92400E]">Some concerns couldn’t be matched to the text. Read it carefully.</p>
            )}
            <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
              <section className={`${card} self-start`}>
                <h2 className="mb-4 border-b border-[#E3E1DA] pb-3 font-semibold">Agreement text</h2>
                <div className="whitespace-pre-wrap text-sm leading-8">{marked(result)}</div>
              </section>
              <aside className="space-y-6">
                <section className={card}>
                  <h2 className="font-semibold">Top concerns</h2>
                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
                    {result.summary.map((s) => <li key={s}>{s}</li>)}
                  </ol>
                </section>
                {current && (
                  <section className={card}>
                    <h2 className="font-semibold">Selected clause</h2>
                    <h3 className="mt-3 text-sm font-bold">What this means</h3>
                    <p className="text-sm text-[#4B5563]">{current.meaning}</p>
                    <div className="mt-4 border-l-2 border-[#064E3B] bg-[#E6EFEA] p-4 text-sm">
                      <b>What to ask</b>
                      <p>{current.ask}</p>
                    </div>
                  </section>
                )}
                {result.missing.length > 0 && (
                  <section className="rounded-2xl border border-[#E3E1DA] bg-[#F4F3EF] p-6 text-sm">
                    <h2 className="font-semibold">Not mentioned in this document</h2>
                    <ul className="mt-2 list-disc pl-5">
                      {result.missing.map((m) => <li key={m}>{m}</li>)}
                    </ul>
                  </section>
                )}
              </aside>
            </div>
            {signedIn ? (
              <Chat key={result.text} text={result.text} language={language} />
            ) : (
              <section className={`${card} text-center`}>
                <p className="mb-3">Sign up free to ask questions, write a reply, compare and save.</p>
                <button className={primary} onClick={() => window.location.assign("/signup")}>Sign up →</button>
              </section>
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-[#E3E1DA] px-6 py-5 text-sm text-[#4B5563]">
        Fine Print is not legal advice. Laws differ by country. No warnings doesn’t mean it’s safe.
      </footer>
    </div>
  );
}
