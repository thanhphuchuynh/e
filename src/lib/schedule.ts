export type Grade = "forgot" | "hard" | "easy";
export type ReviewState = { intervalDays: number; ease: number; reps: number; lapses: number; dueAt: Date };

export const START_EASE = 2.5;
const MIN_EASE = 1.3;
const DAY_MS = 86_400_000;
const round2 = (x: number) => Math.round(x * 100) / 100;

// The interval uses the ease from before this grade.
export function nextReview(s: ReviewState, g: Grade, now: Date): ReviewState {
  const i = s.intervalDays;
  const [intervalDays, ease] =
    g === "forgot" ? [1, s.ease - 0.2]
    : g === "hard" ? [i === 0 ? 1 : Math.max(i + 1, Math.round(i * 1.2)), s.ease - 0.15]
    : [i === 0 ? 3 : Math.round(i * s.ease), s.ease + 0.15];
  return {
    intervalDays,
    ease: Math.max(MIN_EASE, round2(ease)),
    reps: s.reps + 1,
    lapses: s.lapses + (g === "forgot" ? 1 : 0),
    dueAt: new Date(now.getTime() + intervalDays * DAY_MS),
  };
}
