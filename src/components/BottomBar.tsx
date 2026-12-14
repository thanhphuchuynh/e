import type { ReactNode } from "react";
import { Star } from "./Star";

export function BottomBar({ left, itemId, starred }: { left?: ReactNode; itemId: string; starred: boolean }) {
  return (
    <footer style={{ display: "flex", gap: 20, padding: "8px 20px", borderTop: "1px solid var(--k-line)" }}>
      <span className="dim">{left}</span>
      <span style={{ marginLeft: "auto" }}><span style={{ color: "var(--k-acc)" }}>●</span> kept in Inbox</span>
      <Star itemId={itemId} starred={starred} />
    </footer>
  );
}
