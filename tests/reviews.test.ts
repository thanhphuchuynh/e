import { beforeEach, expect, test } from "vitest";
import { testDb } from "./helpers/pglite";
import type { Db } from "@/lib/db";
import { insertWordItem, setStar } from "@/lib/items";
import { dueCards, dueCount, gradeCard } from "@/lib/reviews";

let db: Db;
beforeEach(async () => { db = await testDb(); });

const now = new Date("2026-12-14T08:00:00Z");
const later = (days: number) => new Date(now.getTime() + days * 86_400_000);

test("a word starred now is due now", async () => {
  const item = await insertWordItem(db, { text: "resilient", content: {} });
  await setStar(db, item.id, true, now);
  expect((await dueCards(db, now)).map((i) => i.id)).toEqual([item.id]);
  expect(await dueCount(db, now)).toBe(1);
});

test("after easy it is due in 3 days, not now", async () => {
  const item = await insertWordItem(db, { text: "resilient", content: {} });
  await setStar(db, item.id, true, now);
  await gradeCard(db, item.id, "easy", now);
  expect(await dueCount(db, now)).toBe(0);
  expect(await dueCount(db, later(3))).toBe(1);
});

test("oldest due comes first", async () => {
  const a = await insertWordItem(db, { text: "alpha", content: {} });
  const b = await insertWordItem(db, { text: "beta", content: {} });
  await setStar(db, b.id, true, now);
  await setStar(db, a.id, true, later(-1));
  expect((await dueCards(db, now)).map((i) => i.text)).toEqual(["alpha", "beta"]);
});

test("an unstarred card is not due; starred again it keeps its schedule", async () => {
  const item = await insertWordItem(db, { text: "resilient", content: {} });
  await setStar(db, item.id, true, now);
  await gradeCard(db, item.id, "easy", now);
  await setStar(db, item.id, false, now);
  expect(await dueCount(db, later(5))).toBe(0);
  await setStar(db, item.id, true, later(1));
  expect(await dueCount(db, later(2))).toBe(0);
  expect(await dueCount(db, later(3))).toBe(1);
});
