import type { Db } from "./db";
import { toItem, type Item, type ItemRow } from "./items";
import { nextReview, type Grade } from "./schedule";

const DUE = "from items i join reviews r on r.item_id = i.id where i.starred and r.due_at <= $1";

export async function dueCount(db: Db, now: Date): Promise<number> {
  return Number((await db.query<{ n: string | number }>(`select count(*) as n ${DUE}`, [now.toISOString()]))[0].n);
}

export async function dueCards(db: Db, now: Date): Promise<Item[]> {
  return (await db.query<ItemRow>(`select i.* ${DUE} order by r.due_at, i.created_at`, [now.toISOString()])).map(toItem);
}

type ReviewRow = { due_at: Date | string; interval_days: number; ease: number; reps: number; lapses: number };

// ponytail: read-then-write; two tabs grading the same card at once keep the last grade.
export async function gradeCard(db: Db, itemId: string, grade: Grade, now: Date): Promise<void> {
  const r = (await db.query<ReviewRow>("select * from reviews where item_id::text = $1", [itemId]))[0];
  if (!r) return;
  const s = nextReview(
    { intervalDays: Number(r.interval_days), ease: Number(r.ease), reps: r.reps, lapses: r.lapses, dueAt: new Date(r.due_at) },
    grade, now,
  );
  await db.query(
    "update reviews set due_at = $2, interval_days = $3, ease = $4, reps = $5, lapses = $6 where item_id::text = $1",
    [itemId, s.dueAt.toISOString(), s.intervalDays, s.ease, s.reps, s.lapses],
  );
}
