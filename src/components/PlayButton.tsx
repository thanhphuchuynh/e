"use client";

import { useState } from "react";
import { speak } from "@/lib/speak";

export function PlayButton({ text, accent, rate }: { text: string; accent: "us" | "uk"; rate?: number }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button" className="play" aria-label={`play ${accent.toUpperCase()}`} disabled={busy}
      onClick={async () => { setBusy(true); try { await speak(text, accent, rate); } finally { setBusy(false); } }}
    >
      {busy ? <span className="spin" /> : "[▶]"}
    </button>
  );
}
