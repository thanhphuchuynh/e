import { requireOwner } from "@/lib/guard";
import { neonDb } from "@/lib/db";
import { keptWordTexts } from "@/lib/items";

export async function GET() {
  const denied = await requireOwner();
  if (denied) return denied;
  return Response.json(await keptWordTexts(neonDb()));
}
