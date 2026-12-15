import { requireOwner } from "@/lib/guard";
import { neonDb } from "@/lib/db";
import { gradeCard } from "@/lib/reviews";

const GRADES = ["forgot", "hard", "easy"] as const;

export async function POST(req: Request) {
  const denied = await requireOwner();
  if (denied) return denied;
  const { itemId, grade } = await req.json().catch(() => ({}));
  if (typeof itemId !== "string" || !GRADES.includes(grade)) {
    return Response.json({ error: "itemId and a grade of forgot, hard or easy are needed" }, { status: 400 });
  }
  await gradeCard(neonDb(), itemId, grade, new Date());
  return new Response(null, { status: 204 });
}
