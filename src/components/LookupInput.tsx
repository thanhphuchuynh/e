"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Spinner } from "./Spinner";

type Result = { status: "kept"; id: string } | { status: "not_recognized"; didYouMean: string[] } | { error: string };

export const isTextField = (el: Element | null) =>
  !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || (el as HTMLElement).isContentEditable);

export function LookupInput({ big = false }: { big?: boolean }) {
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [last, setLast] = useState("");

  // "/" focuses the input from anywhere, unless typing in another field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !isTextField(document.activeElement)) { e.preventDefault(); ref.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function look(input: string) {
    if (!input.trim() || busy) return;
    setBusy(true); setResult(null); setLast(input);
    try {
      const res = await fetch("/api/lookup", {
        method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ input }),
      });
      const data: Result = await res.json().catch(() => ({ error: "Something went wrong. Try again." }));
      if ("status" in data && data.status === "kept") { setValue(""); router.push(`/item/${data.id}`); return; }
      setResult(data);
    } catch {
      setResult({ error: "No connection. Try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ width: "100%", maxWidth: big ? 640 : 520, position: "relative" }}>
      <label style={{
        display: "flex", alignItems: "center", gap: 8, border: "1px solid var(--k-line)", background: "var(--k-panel)",
        padding: big ? "10px 14px" : "4px 10px", fontSize: big ? 17 : 13,
      }}>
        <span style={{ color: "var(--k-acc)" }}>❯</span>
        <input
          ref={ref} value={value} autoFocus={big} aria-label="type a word or paste text"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") look(value); }}
          style={{ flex: 1, background: "none", border: 0, outline: 0, color: "inherit", font: "inherit" }}
        />
        <span className="dim">{big ? "↵" : "/"}</span>
      </label>
      <div style={{ minHeight: 22, marginTop: 6, fontSize: 13 }} aria-live="polite">
        {busy && <Spinner label="looking up" />}
        {result && "didYouMean" in result && (
          <span className="rise">
            <span className="dim">not recognized · did you mean </span>
            {result.didYouMean.map((w) => (
              <button key={w} onClick={() => { setValue(w); look(w); }}
                style={{ background: "none", border: 0, color: "var(--k-acc)", font: "inherit", cursor: "pointer" }}>
                {w}
              </button>
            ))}
          </span>
        )}
        {result && "error" in result && (
          <span className="rise" style={{ color: "var(--k-red)" }}>
            {result.error}{" "}
            <button onClick={() => look(last)}
              style={{ background: "none", border: 0, color: "var(--k-acc)", font: "inherit", cursor: "pointer" }}>
              retry
            </button>
          </span>
        )}
      </div>
    </div>
  );
}
