import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

// Hide emails and long numbers. Same length, so highlight positions still match.
export function mask(value: string) {
  const dots = (s: string) => "•".repeat(s.length);
  return value
    .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, dots)
    .replace(/\+?\d[\d ()-]{8,}\d/g, (m) => (m.replace(/\D/g, "").length >= 10 ? dots(m) : m));
}
