import Link from "next/link";
import { LookupInput } from "@/components/LookupInput";

export default function Home() {
  return (
    <main style={{ minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <nav style={{ display: "flex", gap: 16, padding: "12px 20px" }}>
        <span className="dim">~/tto</span>
        <span style={{ marginLeft: "auto" }} className="dim" title="coming later">library</span>
        <Link href="/practice">practice</Link>
      </nav>
      <div className="enter" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, padding: "0 20px 15vh" }}>
        <div style={{ fontSize: 34, fontWeight: 700 }}>tto</div>
        <div className="lbl">{"// type a word or paste text"}</div>
        <LookupInput big />
      </div>
    </main>
  );
}
