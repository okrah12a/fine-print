"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

const GOOGLE = true; // change to true after Google sign-in is set up in Supabase

const serif = { fontFamily: "'Crimson Pro', Georgia, serif" };
const input = "mt-1 w-full rounded-lg border border-[#E3E1DA] bg-[#F4F3EF] p-3 text-sm";
const main = "w-full rounded-lg bg-[#064E3B] py-3 text-sm font-semibold text-white disabled:opacity-50";

function Shell({ back, href, children }: { back: string; href: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#14181F]"
      style={{ fontFamily: "Commissioner, system-ui, sans-serif" }}>
      <link rel="stylesheet" precedence="default"
        href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;500;600;700&family=Crimson+Pro:wght@400;600;700&display=swap" />
      <header className="flex items-center justify-between border-b border-[#E3E1DA] px-6 py-4">
        <Link href="/" className="text-lg font-bold" style={serif}>
          <span className="mr-2 rounded-lg bg-[#064E3B] px-3 py-1.5 text-sm text-white">F</span>Fine Print
        </Link>
        <Link href={href} className="text-sm font-semibold text-[#064E3B]">← {back}</Link>
      </header>
      <main className="grid flex-1 place-items-center px-4 py-10">
        <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#E3E1DA] bg-white p-8 shadow-sm">
          {children}
        </div>
      </main>
      <footer className="border-t border-[#E3E1DA] px-6 py-5 text-sm text-[#4B5563]">
        Fine Print is not legal advice. Laws differ by country. <a href="/privacy" className="underline">Privacy</a>
      </footer>
    </div>
  );
}

export function Login({ start }: { start: "signin" | "signup" }) {
  const [mode, setMode] = useState(start);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const isNew = mode === "signup";

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const login = { email, password };
    const { error } = isNew
      ? await supabase.auth.signUp(login)
      : await supabase.auth.signInWithPassword(login);
    if (error) {
      setMessage(error.message);
      setBusy(false);
    } else window.location.assign("/check");
  }

  return (
    <Shell back="Back to Check" href="/check">
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#ECEAE4] p-1 text-sm font-semibold">
        {(["signin", "signup"] as const).map((m) => (
          <button key={m} onClick={() => { setMode(m); setMessage(""); }}
            className={`rounded-lg py-2 ${mode === m ? "bg-white" : "text-[#4B5563]"}`}>
            {m === "signin" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>
      {GOOGLE && (
        <button className="w-full rounded-lg border border-[#E3E1DA] py-3 text-sm font-semibold"
          onClick={() => supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/check` } })}>
          Continue with Google
        </button>
      )}
      <h1 className="text-2xl font-bold" style={serif}>{isNew ? "Create your account" : "Welcome back"}</h1>
      <p className="text-sm text-[#4B5563]">Save your checks and open them again later.</p>
      <form className="space-y-4" onSubmit={submit}>
        <label className="block text-sm font-semibold">Email address
          <input className={input} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <div>
          <div className="flex justify-between text-sm font-semibold">
            <label htmlFor="password">Password</label>
            {!isNew && <Link href="/forgot" className="text-xs text-[#064E3B]">Forgot password?</Link>}
          </div>
          <div className="relative">
            <input id="password" className={input} type={show ? "text" : "password"} required minLength={6}
              value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" className="absolute right-3 top-4 text-xs font-semibold"
              onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
          </div>
        </div>
        <button className={main} disabled={busy}>{busy ? "Please wait…" : isNew ? "Create account →" : "Sign in →"}</button>
      </form>
      {message && <p role="alert" className="text-sm text-[#991B1B]">{message}</p>}
    </Shell>
  );
}

export function Forgot() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [value, setValue] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");
    const { error } =
      step === 1 ? await supabase.auth.resetPasswordForEmail(email)
      : step === 2 ? await supabase.auth.verifyOtp({ email, token: value.trim(), type: "recovery" })
      : await supabase.auth.updateUser({ password: value });
    setBusy(false);
    if (error) return setMessage(error.message);
    setValue("");
    setStep(step + 1);
  }

  return (
    <Shell back="Back to Sign in" href="/signin">
      {step === 4 ? (
        <>
          <h1 className="text-2xl font-bold" style={serif}>Password changed</h1>
          <Link href="/check" className={`${main} block text-center`}>Continue →</Link>
        </>
      ) : (
        <form className="space-y-4" onSubmit={submit}>
          <p className="text-xs font-bold text-[#064E3B]">Step {step} of 3 · Reset password</p>
          <h1 className="text-2xl font-bold" style={serif}>
            {["Reset your password", "Enter your code", "Choose a new password"][step - 1]}
          </h1>
          <p className="text-sm text-[#4B5563]">
            {step === 1 ? "Enter your account email and we’ll send a 6-digit code."
              : step === 2 ? `If ${email} has an account, a code is on its way. Check spam too.`
              : "Use at least 6 characters."}
          </p>
          {step === 1 ? (
            <input key="email" className={input} type="email" required placeholder="Email address"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          ) : (
            <input key={step} className={input} required value={value}
              type={step === 3 ? "password" : "text"} minLength={6}
              inputMode={step === 2 ? "numeric" : undefined}
              placeholder={step === 2 ? "6-digit code" : "New password"}
              onChange={(e) => setValue(e.target.value)} />
          )}
          <button className={main} disabled={busy}>
            {busy ? "Please wait…" : ["Send reset code →", "Verify code →", "Save password →"][step - 1]}
          </button>
          {message && <p role="alert" className="text-sm text-[#991B1B]">{message}</p>}
        </form>
      )}
    </Shell>
  );
}
