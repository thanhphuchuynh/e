"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "antd";

export function MyNote({ itemId, initial }: { itemId: string; initial: string }) {
  const [value, setValue] = useState(initial);
  const [state, setState] = useState<"" | "saving" | "saved" | "error">("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function change(next: string) {
    setValue(next); setState("");
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      setState("saving");
      const res = await fetch(`/api/items/${itemId}`, {
        method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ myNote: next }),
      }).catch(() => null);
      setState(res?.ok ? "saved" : "error");
    }, 600);
  }

  return (
    <div>
      <Input.TextArea
        value={value} onChange={(e) => change(e.target.value)} placeholder="add your own note"
        autoSize={{ minRows: 2, maxRows: 10 }} aria-label="my note"
      />
      <div className="dim" style={{ minHeight: "1.55em", color: state === "error" ? "var(--k-red)" : undefined }}>
        {state === "saved" ? "saved" : state === "saving" ? "saving" : state === "error" ? "not saved: try again" : ""}
      </div>
    </div>
  );
}
