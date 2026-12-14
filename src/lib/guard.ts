import { auth } from "@/auth";

// Null when the allowed owner is signed in; otherwise the 401 to return.
export async function requireOwner(): Promise<Response | null> {
  const session = await auth();
  const email = session?.user?.email;
  if (email && email === process.env.ALLOWED_EMAIL) return null;
  return Response.json({ error: "sign in" }, { status: 401 });
}
