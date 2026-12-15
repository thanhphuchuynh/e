import { describe, expect, it } from "vitest";
import { nextReview, START_EASE, type ReviewState } from "@/lib/schedule";

const now = new Date("2026-12-14T08:00:00Z");
const DAY = 86_400_000;
const fresh: ReviewState = { intervalDays: 0, ease: START_EASE, reps: 0, lapses: 0, dueAt: now };

describe("nextReview", () => {
  it("forgot on a new card: 1 day, ease down, a lapse", () => {
    expect(nextReview(fresh, "forgot", now)).toMatchObject({ intervalDays: 1, ease: 2.3, reps: 1, lapses: 1 });
  });
  it("hard on a new card: 1 day, ease down a little", () => {
    expect(nextReview(fresh, "hard", now)).toMatchObject({ intervalDays: 1, ease: 2.35, reps: 1, lapses: 0 });
  });
  it("easy on a new card: 3 days, ease up", () => {
    expect(nextReview(fresh, "easy", now)).toMatchObject({ intervalDays: 3, ease: 2.65, reps: 1, lapses: 0 });
  });
  it("easy three times gives 3, 8, 22 days and ease 2.95", () => {
    let s = fresh;
    const days: number[] = [];
    for (let i = 0; i < 3; i++) { s = nextReview(s, "easy", now); days.push(s.intervalDays); }
    expect(days).toEqual([3, 8, 22]);
    expect(s.ease).toBeCloseTo(2.95);
  });
  it("hard grows less than easy from the same state", () => {
    const three = { ...fresh, intervalDays: 3 };
    expect(nextReview(fresh, "hard", now).intervalDays).toBe(1);
    expect(nextReview(three, "hard", now).intervalDays).toBe(4);
    expect(nextReview(fresh, "hard", now).intervalDays).toBeLessThan(nextReview(fresh, "easy", now).intervalDays);
    expect(nextReview(three, "hard", now).intervalDays).toBeLessThan(nextReview(three, "easy", now).intervalDays);
  });
  it("forgot on a 30-day card: back to 1 day, one more lapse", () => {
    const s = nextReview({ ...fresh, intervalDays: 30, reps: 5, lapses: 2 }, "forgot", now);
    expect(s).toMatchObject({ intervalDays: 1, lapses: 3, reps: 6 });
  });
  it("ease never drops below 1.3", () => {
    let s = fresh;
    for (let i = 0; i < 20; i++) s = nextReview(s, i % 2 ? "forgot" : "hard", now);
    expect(s.ease).toBeCloseTo(1.3);
  });
  it("dueAt is now plus the interval", () => {
    const s = nextReview({ ...fresh, intervalDays: 8, ease: 2.8 }, "easy", now);
    expect(s.dueAt.getTime() - now.getTime()).toBe(s.intervalDays * DAY);
  });
});
