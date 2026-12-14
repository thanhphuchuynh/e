"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AutoComplete, type RefSelectProps } from "antd";
import { Spinner } from "./Spinner";
import { suggest } from "@/lib/suggest";

type Result = { status: "kept"; id: string } | { status: "not_recognized"; didYouMean: string[] } | { error: string };

export const isTextField = (el: Element | null) =>
  !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || (el as HTMLElement).isContentEditable);

export function LookupInput({ big = false }: { big?: boolean }) {
  const router = useRouter();
  const ref = useRef<RefSelectProps>(null);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [last, setLast] = useState("");
  const [typing, setTyping] = useState(false);
  const [lists, setLists] = useState<{ kept: string[]; words: string[] } | null>(null);
  const loading = useRef(false);
  const inflight = useRef(false);

  // Both lists load once, on first focus.
  function loadLists() {
    if (loading.current) return;
    loading.current = true;
    const get = (url: string, read: (r: Response) => Promise<string[]>) =>
      fetch(url).then((r) => (r.ok ? read(r) : [])).catch(() => [] as string[]);
    Promise.all([
      get("/api/kept-words", (r) => r.json()),
      get("/words.txt", async (r) => (await r.text()).split("\n").filter(Boolean)),
    ]).then(([kept, words]) => setLists({ kept, words }));
  }
  // The typed text leads the list: antd activates the first option that starts with it, so a plain Enter keeps what was typed.
  const found = typing && lists ? suggest(value, lists.kept, lists.words) : [];
  const typed = value.trim().toLowerCase();
  const options = found.length === 0 ? [] : [
    { value, label: <span className="dim">{value}</span> },
    ...found.filter((w) => w.toLowerCase() !== typed).map((w) => ({ value: w })),
  ];

  // "/" focuses the input from anywhere, unless typing in another field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !isTextField(document.activeElement)) { e.preventDefault(); ref.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function look(input: string) {
    if (!input.trim() || inflight.current) return;
    inflight.current = true; setTyping(false);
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
      setBusy(false); inflight.current = false;
    }
  }

  return (
    <div style={{ width: "100%", maxWidth: big ? 640 : 520, position: "relative" }}>
      <label className="lookup" style={{
        display: "flex", alignItems: "center", gap: 8, border: "1px solid var(--k-line)", background: "var(--k-panel)",
        padding: big ? "10px 14px" : "4px 10px", fontSize: big ? 17 : 13,
      }}>
        <span style={{ color: "var(--k-acc)" }}>❯</span>
        <AutoComplete
          ref={ref} value={value} options={options} open={options.length > 0} defaultActiveFirstOption={false}
          variant="borderless" listHeight={320} popupMatchSelectWidth={false} autoFocus={big}
          aria-label="type a word or paste text" style={{ flex: 1, fontSize: "inherit" }}
          onFocus={loadLists}
          onChange={(v: string) => { setValue(v); setTyping(true); }}
          onSelect={(w: string) => { setValue(w); look(w); }}
          onBlur={() => setTyping(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setTyping(false);
            // An active suggestion is looked up by onSelect; the timeout lets it go first.
            if (e.key === "Enter") { const v = (e.target as HTMLInputElement).value; setTimeout(() => look(v)); }
          }}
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
