"use client";

import { useState } from "react";

export function Star({ itemId, starred }: { itemId: string; starred: boolean }) {
  const [on, setOn] = useState(starred);
  const [pop, setPop] = useState(0);
  const [error, setError] = useState("");

  async function toggle() {
    const next = !on;
    setOn(next); setPop((n) => n + 1); setError("");
    const res = await fetch(`/api/items/${itemId}/star`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ starred: next }),
    }).catch(() => null);
    if (!res?.ok) { setOn(!next); setError("could not save the star"); }
  }

  return (
    <span>
      {error && <span style={{ color: "var(--k-red)", marginRight: 10 }}>{error}</span>}
      <button type="button" className="play" onClick={toggle} aria-pressed={on} title={on ? "remove from practice" : "practice this"}>
        <span key={pop} className={pop ? "popin" : ""} style={{ display: "inline-block", color: on ? "var(--k-you)" : undefined }}>
          {on ? "★" : "☆"}
        </span>{" "}practice
      </button>
    </span>
  );
}
