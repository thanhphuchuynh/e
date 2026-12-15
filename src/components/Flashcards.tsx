"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import type { WordAnswer } from "@/lib/word";
import type { Grade } from "@/lib/schedule";
import { practiceKey } from "@/lib/practice-keys";
import { PlayButton } from "./PlayButton";
import { isTextField } from "./LookupInput";

export type Card = { id: string; text: string; word: WordAnswer | null };

const btn: CSSProperties = { background: "none", border: "1px solid var(--k-line)", color: "inherit", font: "inherit", padding: "6px 14px", cursor: "pointer" };

export function Flashcards({ cards }: { cards: Card[] }) {
  const router = useRouter();
  const [queue, setQueue] = useState(cards);
  const [done, setDone] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState("");
  const [hadCards] = useState(cards.length > 0); // the refreshed prop empties as cards are graded
  const card = queue[0];
  const total = done + queue.length;

  const grade = useCallback(async (g: Grade) => {
    if (!card) return;
    setError("");
    // Forgot keeps the card for later in this session; the others leave the queue.
    setQueue((q) => (g === "forgot" ? [...q.slice(1), q[0]] : q.slice(1)));
    if (g !== "forgot") setDone((n) => n + 1);
    setRevealed(false);
    const res = await fetch("/api/review", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ itemId: card.id, grade: g }),
    }).catch(() => null);
    if (!res?.ok) setError(`"${card.text}" was not saved. It stays due.`);
    router.refresh();
  }, [card, router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const action = practiceKey(e.key, isTextField(document.activeElement), revealed, e.metaKey || e.ctrlKey || e.altKey);
      if (!action || !card) return;
      e.preventDefault();
      if (action === "show") setRevealed(true); else grade(action);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [revealed, card, grade]);

  if (!hadCards) return <p>nothing due. type a word above to start.</p>;
  if (!card) return <p className="rise">all done. come back tomorrow.{error && <span style={{ color: "var(--k-red)" }}> {error}</span>}</p>;

  const w = card.word;
  const example = w?.meanings.flatMap((m) => m.examples)[0];
  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <div className="lbl" style={{ display: "flex" }}>
        <span>{"// practice · card"}</span><span style={{ marginLeft: "auto" }}>{done + 1}/{total}</span>
      </div>
      <div key={`${card.id}-${done}-${queue.length}`} className="slide" style={{ fontSize: 34, fontWeight: 700, textAlign: "center", margin: "48px 0 32px" }}>
        {card.text}
      </div>
      {!revealed ? (
        <div style={{ textAlign: "center" }}>
          <button type="button" style={btn} onClick={() => setRevealed(true)}>show answer <span className="dim">space</span></button>
        </div>
      ) : (
        <>
          {w && (
            <div className="rise" style={{ "--i": 0 } as CSSProperties}>
              {w.meanings.map((m, i) => (
                <div key={i} style={{ marginBottom: 6 }}>
                  <span className="dim">({m.pos})</span> {m.en}
                  <div className="vi">{m.vi}</div>
                </div>
              ))}
              <div style={{ marginTop: 8 }}>
                <span className="dim">UK</span> {w.ipaUK} <PlayButton text={card.text} accent="uk" />
                {"  "}<span className="dim">US</span> {w.ipaUS} <PlayButton text={card.text} accent="us" />
              </div>
              {example && <div style={{ marginTop: 8 }}><span className="dim">› </span>{example}</div>}
            </div>
          )}
          {!w && <div className="dim rise">no answer kept for this card.</div>}
          <div className="rise" style={{ "--i": 1, display: "flex", gap: 10, justifyContent: "center", marginTop: 28, flexWrap: "wrap" } as CSSProperties}>
            <button type="button" style={{ ...btn, color: "var(--k-red)" }} onClick={() => grade("forgot")}>forgot <span className="dim">1</span></button>
            <button type="button" style={{ ...btn, color: "var(--k-you)" }} onClick={() => grade("hard")}>hard <span className="dim">2</span></button>
            <button type="button" style={{ ...btn, color: "var(--k-acc)" }} onClick={() => grade("easy")}>easy <span className="dim">3</span></button>
          </div>
        </>
      )}
      {error && <p style={{ color: "var(--k-red)", textAlign: "center" }}>{error}</p>}
    </div>
  );
}
