import Link from "next/link";
import { LookupInput } from "./LookupInput";

export function TopBar({ due }: { due?: number }) {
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
