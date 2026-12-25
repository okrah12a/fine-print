"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import type { Result } from "../lib/analyze";

type Row = { id: string; type: string; result: Result; created_at: string };

const box = "rounded-2xl border border-[#E3E1DA] bg-white p-6 shadow-sm";
const input = "w-full rounded-lg border border-[#E3E1DA] bg-[#F4F3EF] p-3 text-sm";
const main = "rounded-lg bg-[#064E3B] px-5 py-2.5 text-sm font-semibold text-white";
const plain = "rounded-lg border border-[#E3E1DA] px-4 py-2 text-sm font-semibold";

export function SignIn({ done }: { done: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function go(isNew: boolean) {
    setMessage("Please wait…");
    const login = { email, password };
    const { error } = isNew
      ? await supabase.auth.signUp(login)
      : await supabase.auth.signInWithPassword(login);
    if (error) return setMessage(error.message);
    done();
  }

  return (
    <section className={`${box} mx-auto mb-6 max-w-md space-y-3`}>
      <h2 className="font-semibold">Sign in or create an account</h2>
      <input className={input} type="email" placeholder="Email" value={email}
        onChange={(e) => setEmail(e.target.value)} />
      <input className={input} type="password" placeholder="Password (6+ characters)" value={password}
        onChange={(e) => setPassword(e.target.value)} />
      <div className="flex gap-2">
        <button className={main} onClick={() => go(false)}>Sign in</button>
        <button className={plain} onClick={() => go(true)}>Create account</button>
        <button className={plain} onClick={done}>Close</button>
      </div>
      {message && <p role="status" className="text-sm">{message}</p>}
    </section>
  );
}

export function History({ open, close }: {
  open: (type: string, result: Result) => void;
  close: () => void;
}) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase.from("checks").select("*").order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message);
        setRows(data ?? []);
      });
  }, []);

  async function remove(id: string) {
    if (!window.confirm("Delete this saved check?")) return;
    const { error } = await supabase.from("checks").delete().eq("id", id);
    if (error) return setError(error.message);
    setRows((old) => old?.filter((r) => r.id !== id) ?? []);
  }

  return (
    <section className={`${box} mb-6`}>
      <div className="flex justify-between">
        <h2 className="font-semibold">History</h2>
        <button className={plain} onClick={close}>Close</button>
      </div>
      {error && <p role="alert" className="text-sm text-[#991B1B]">{error}</p>}
      {!rows && <p className="text-sm">Loading…</p>}
      {rows?.length === 0 && <p className="text-sm">Nothing saved yet.</p>}
      {rows?.map((r) => (
        <div key={r.id} className="mt-3 flex items-center justify-between gap-3 border-t border-[#E3E1DA] pt-3 text-sm">
          <span>
            <b className="capitalize">{r.type}</b> · {new Date(r.created_at).toLocaleDateString()}
            <br />{r.result.text.slice(0, 60)}…
          </span>
          <span className="flex gap-2">
            <button className={plain} onClick={() => open(r.type, r.result)}>Open</button>
            <button className={plain} onClick={() => remove(r.id)}>Delete</button>
          </span>
        </div>
      ))}
    </section>
  );
}
