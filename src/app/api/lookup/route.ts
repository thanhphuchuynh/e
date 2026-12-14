import { requireOwner } from "@/lib/guard";
import { neonDb } from "@/lib/db";
import { AIError } from "@/lib/ai";
import { classifyInput, MAX_INPUT } from "@/lib/text";
import { lookupWord } from "@/lib/word";

export const maxDuration = 60;

export async function POST(req: Request) {
  const denied = await requireOwner();
  if (denied) return denied;

  const body = await req.json().catch(() => ({}));
  const input = typeof body.input === "string" ? body.input.trim() : "";
  if (!input) return Response.json({ error: "Type a word first." }, { status: 400 });
  if (input.length > MAX_INPUT) return Response.json({ error: "Too long: 3,000 characters at most." }, { status: 400 });
  if (classifyInput(input) !== "word") return Response.json({ error: "Text pages are not built yet." }, { status: 422 });

  try {
    return Response.json(await lookupWord(neonDb(), input));
  } catch (e) {
    if (e instanceof AIError) return Response.json({ error: e.message, reason: e.reason }, { status: 502 });
    throw e;
  }
}
