import Link from "next/link";
import { LookupInput } from "./LookupInput";
import { neonDb } from "@/lib/db";
import { dueCount } from "@/lib/reviews";

export async function TopBar() {
  const due = await dueCount(neonDb(), new Date());
  return (
    <header style={{
      display: "flex", alignItems: "flex-start", gap: 16, padding: "10px 20px 0", borderBottom: "1px solid var(--k-line)",
    }}>
      <Link href="/" style={{ paddingTop: 5 }}>~/tto</Link>
      <LookupInput />
      <nav style={{ marginLeft: "auto", display: "flex", gap: 16, paddingTop: 5 }}>
        <span className="dim" title="coming later">library</span>
        <Link href="/practice">practice{due ? ` (${due})` : ""}</Link>
      </nav>
    </header>
  );
}
