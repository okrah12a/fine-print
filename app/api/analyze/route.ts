import { analyze } from "../../../lib/analyze";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const { text, type, language } = await req.json();
    if (typeof text !== "string" || text.trim().length < 50) {
      return Response.json({ error: "Paste more of the document." }, { status: 400 });
    }
    if (text.length > 20_000) {
      return Response.json({ error: "Too long. Paste up to 20,000 characters, one section at a time." }, { status: 400 });
    }
    return Response.json(await analyze(text, type, String(language || "English").slice(0, 30)));
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Analysis failed. Try again." }, { status: 500 });
  }
}
