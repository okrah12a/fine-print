export const metadata = { title: "Privacy | Fine Print" };

const SECTIONS = [
  ["What we collect", "If you create an account, we keep your email address. If you sign in with Google, we receive your name, email address and profile picture."],
  ["Your documents", "Text you analyse, compare or chat about is sent to an AI service (Adaption). Emails, long numbers and words you choose to hide are dotted out first in analysis and comparison. Names and addresses are not hidden unless you list them."],
  ["Saved checks", "A document is stored only if you press Save. It is kept in our database (Supabase), and you can delete it from History at any time."],
  ["Services we use", "Vercel hosts the site, Supabase handles accounts and storage, and Adaption provides the AI model."],
    ["AI provider data", "We have not confirmed whether the AI provider keeps or trains on submitted text. Do not submit anything you would not want it to see."],
   ["Contact and deletion", "To ask a question or have your account deleted, email YOUR_EMAIL from the address on your account."],
];

export default function Privacy() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-3xl font-bold">Fine Print privacy policy</h1>
      <p className="mt-2 text-sm">Last updated 26 December 2026. Fine Print is a student hackathon project.</p>
      {SECTIONS.map(([title, text]) => (
        <section key={title} className="mt-8">
          <h2 className="text-xl font-semibold">{title}</h2>
          <p className="mt-2">{text}</p>
        </section>
      ))}
    </main>
  );
}
