import { requireOwner } from "@/lib/guard";
import { neonDb } from "@/lib/db";
import { setStar } from "@/lib/items";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireOwner();
  if (denied) return denied;
  const { starred } = await req.json().catch(() => ({}));
  if (typeof starred !== "boolean") return Response.json({ error: "starred must be true or false" }, { status: 400 });
  await setStar(neonDb(), (await params).id, starred, new Date());
  return new Response(null, { status: 204 });
}
