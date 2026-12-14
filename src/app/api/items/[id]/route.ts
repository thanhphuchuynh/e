import { requireOwner } from "@/lib/guard";
import { neonDb } from "@/lib/db";
import { setMyNote } from "@/lib/items";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireOwner();
  if (denied) return denied;
  const { myNote } = await req.json().catch(() => ({}));
  if (typeof myNote !== "string") return Response.json({ error: "myNote must be text" }, { status: 400 });
  await setMyNote(neonDb(), (await params).id, myNote);
  return new Response(null, { status: 204 });
}
