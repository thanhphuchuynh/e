import { beforeEach, expect, test } from "vitest";
import { testDb } from "./helpers/pglite";
import type { Db } from "@/lib/db";
import { findItemByKey, getItem, inboxId, insertWordItem, keptWordTexts, setMyNote, setStar } from "@/lib/items";

let db: Db;
beforeEach(async () => { db = await testDb(); });

const reviewOf = async (id: string) =>
  (await db.query<{ due_at: Date; interval_days: number; ease: number }>("select * from reviews where item_id = $1", [id]))[0];

test("insertWordItem stores a word in Inbox", async () => {
  const item = await insertWordItem(db, { text: "Resilient", content: { a: 1 } });
  expect(item.kind).toBe("word");
  expect(item.key).toBe("resilient");
  expect(item.collectionId).toBe(await inboxId(db));
  expect(item.starred).toBe(false);
  expect(item.myNote).toBe("");
  expect(item.content).toEqual({ a: 1 });
});

test("insertWordItem twice with other case/spaces returns the same item", async () => {
  const a = await insertWordItem(db, { text: "Resilient", content: {} });
  const b = await insertWordItem(db, { text: "resilient ", content: {} });
  expect(b.id).toBe(a.id);
  expect((await db.query<{ n: number }>("select count(*)::int as n from items"))[0].n).toBe(1);
});

test("several words are a phrase", async () => {
  expect((await insertWordItem(db, { text: "account for", content: {} })).kind).toBe("phrase");
});

test("findItemByKey", async () => {
  const a = await insertWordItem(db, { text: "resilient", content: {} });
  expect((await findItemByKey(db, "resilient"))?.id).toBe(a.id);
  expect(await findItemByKey(db, "nope")).toBeNull();
  expect((await getItem(db, a.id))?.text).toBe("resilient");
});

test("setStar makes a review due now and keeps it across unstar/star", async () => {
  const a = await insertWordItem(db, { text: "resilient", content: {} });
  const now = new Date("2026-12-14T10:00:00Z");
  await setStar(db, a.id, true, now);
  const r = await reviewOf(a.id);
  expect(new Date(r.due_at).getTime()).toBe(now.getTime());
  expect(r.interval_days).toBe(0);
  expect(r.ease).toBe(2.5);
  await setStar(db, a.id, false, now);
  expect((await getItem(db, a.id))?.starred).toBe(false);
  expect(await reviewOf(a.id)).toBeDefined();
  await setStar(db, a.id, true, new Date("2026-12-20T00:00:00Z"));
  expect(new Date((await reviewOf(a.id)).due_at).getTime()).toBe(now.getTime());
  expect((await getItem(db, a.id))?.starred).toBe(true);
});

test("setMyNote stores the note and moves updated_at", async () => {
  const a = await insertWordItem(db, { text: "resilient", content: {} });
  await new Promise((r) => setTimeout(r, 5));
  await setMyNote(db, a.id, "from class");
  const b = (await getItem(db, a.id))!;
  expect(b.myNote).toBe("from class");
  expect(b.updatedAt.getTime()).toBeGreaterThan(a.updatedAt.getTime());
});

test("keptWordTexts lists words and phrases", async () => {
  await insertWordItem(db, { text: "resilient", content: {} });
  await insertWordItem(db, { text: "account for", content: {} });
  expect((await keptWordTexts(db)).sort()).toEqual(["account for", "resilient"]);
});
