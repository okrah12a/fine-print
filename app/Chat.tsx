"use client";

import { useState } from "react";

type Turn = { question: string; answer: string; quote: string };

export default function Chat({ text, language }: { text: string; language: string }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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
    <section className="rounded-2xl border border-[#E3E1DA] bg-white p-6 shadow-sm">
      <h2 className="font-semibold">Ask about this document</h2>
      {turns.map((t, i) => (
        <div key={i} className="mt-4 text-sm">
          <p className="font-bold">{t.question}</p>
          <p>{t.answer}</p>
          {t.quote ? (
            <blockquote className="mt-1 border-l-2 border-[#064E3B] bg-[#E6EFEA] p-3">{t.quote}</blockquote>
          ) : (
            <p className="mt-1 text-[#92400E]">No matching quote in the document. Check it yourself.</p>
          )}
        </div>
      ))}
      <div className="mt-4 flex gap-2">
        <input className="flex-1 rounded-lg border border-[#E3E1DA] bg-[#F4F3EF] p-3 text-sm"
          placeholder="Can I leave early?" maxLength={500} value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask()} />
        <button className="rounded-lg bg-[#064E3B] px-5 text-sm font-semibold text-white disabled:opacity-50"
          onClick={ask} disabled={busy}>
          {busy ? "Thinking…" : "Ask"}
        </button>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-[#991B1B]">{error}</p>}
    </section>
  );
}
