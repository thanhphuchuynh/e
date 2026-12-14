import type { Grade } from "./schedule";

const GRADES: Record<string, Grade> = { "1": "forgot", "2": "hard", "3": "easy" };

// Space shows the answer; 1, 2, 3 grade it once shown. Keys typed in a text field,
// or held with Ctrl, Cmd or Alt (Cmd+3 switches browser tabs), are left alone.
export function practiceKey(key: string, inTextField: boolean, revealed: boolean, modified = false): "show" | Grade | null {
  if (inTextField || modified) return null;
  if (!revealed) return key === " " ? "show" : null;
  return GRADES[key] ?? null;
}
