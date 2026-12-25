"use client";

import { useState } from "react";

type Turn = { question: string; answer: string; quote: string };

export default function Chat({ text, language }: { text: string; language: string }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const last = turns[turns.length - 1]?.quote;
  const at = last ? text.toLowerCase().indexOf(last.toLowerCase()) : -1;

  async function ask() {
    if (!question.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, question, language }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTurns((old) => [...old, { question, ...data }]);
      setQuestion("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn’t answer. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
      <aside className="space-y-6">
        <section className="rounded-2xl border border-[#E3E1DA] bg-[#F4F3EF] p-6">
          <h2 className="font-semibold">Suggested questions</h2>
          {["Can I end this agreement early?", "What fees or costs do I have to pay?",
            "What happens if I miss a deadline?"].map((q) => (
            <button key={q} onClick={() => setQuestion(q)}
              className="mt-2 block w-full rounded-lg border border-[#E3E1DA] bg-white px-3 py-1.5 text-left text-sm">
              “{q}”
            </button>
          ))}
        </section>
        <section className="rounded-2xl border border-[#E3E1DA] bg-white p-6 shadow-sm">
          <h2 className="border-b border-[#E3E1DA] pb-3 font-semibold">Document reference</h2>
          <div className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap text-sm leading-7 text-[#4B5563]">
            {at < 0 ? text : (
              <>
                {text.slice(0, at)}
                <mark className="bg-[#E6EFEA] text-[#14181F]">{text.slice(at, at + last!.length)}</mark>
                {text.slice(at + last!.length)}
              </>
            )}
          </div>
        </section>
      </aside>

      <section className="self-start overflow-hidden rounded-2xl border border-[#E3E1DA] bg-white shadow-sm">
        <div className="flex flex-wrap justify-between gap-2 border-b border-[#E3E1DA] px-6 py-4">
          <h2 className="font-semibold">Document Q&amp;A</h2>
          <span className="text-xs font-semibold text-[#4B5563]">Quotes are checked against your document</span>
        </div>
        <div className="max-h-[32rem] min-h-64 space-y-4 overflow-auto p-6 text-sm">
          {turns.length === 0 && <p className="text-[#4B5563]">Ask anything about this document.</p>}
          {turns.map((t, i) => (
            <div key={i} className="space-y-4">
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl bg-[#064E3B] px-4 py-2 text-white">{t.question}</p>
              <div className="max-w-[85%] rounded-2xl border border-[#E3E1DA] bg-[#F4F3EF] p-4">
                {!t.quote && (
                  <span className="mb-2 inline-block rounded-full bg-[#E3E1DA] px-3 py-0.5 text-xs font-bold">
                    No matching quote. Check it yourself.
                  </span>
                )}
                <p>{t.answer}</p>
                {t.quote && (
                  <blockquote className="mt-2 border-l-2 border-[#064E3B] pl-3 italic text-[#4B5563]">“{t.quote}”</blockquote>
                )}
              </div>
            </div>
          ))}
          {error && <p role="alert" className="text-[#991B1B]">{error}</p>}
        </div>
        <div className="flex gap-2 border-t border-[#E3E1DA] bg-[#F4F3EF] p-4">
          <input className="min-w-0 flex-1 rounded-lg border border-[#E3E1DA] bg-white p-3 text-sm"
            placeholder="Ask about fees, notice or penalties…" maxLength={500} value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && ask()} />
          <button className="rounded-lg bg-[#064E3B] px-6 text-sm font-semibold text-white disabled:opacity-50"
            onClick={ask} disabled={busy}>
            {busy ? "Thinking…" : "Ask"}
          </button>
        </div>
      </section>
    </div>
  );
}
