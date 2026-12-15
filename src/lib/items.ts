import type { Db } from "./db";
import { normalizeKey, normalizeText, wordKind } from "./text";

export type ItemKind = "word" | "phrase" | "text" | "note";
export type Item = {
  id: string; collectionId: string; kind: ItemKind; text: string; key: string | null;
  content: unknown; sourceSentence: string | null; myNote: string; starred: boolean;
  createdAt: Date; updatedAt: Date;
};

export type ItemRow = {
  id: string; collection_id: string; kind: ItemKind; text: string; key: string | null; content: unknown;
  source_sentence: string | null; my_note: string; starred: boolean; created_at: Date | string; updated_at: Date | string;
};

export const toItem = (r: ItemRow): Item => ({
  id: r.id, collectionId: r.collection_id, kind: r.kind, text: r.text, key: r.key, content: r.content,
  sourceSentence: r.source_sentence, myNote: r.my_note, starred: r.starred,
  createdAt: new Date(r.created_at), updatedAt: new Date(r.updated_at),
});

export async function inboxId(db: Db): Promise<string> {
  return (await db.query<{ id: string }>("select id from collections where is_inbox"))[0].id;
}

export async function getItem(db: Db, id: string): Promise<Item | null> {
  const rows = await db.query<ItemRow>("select * from items where id::text = $1", [id]);
  return rows[0] ? toItem(rows[0]) : null;
}

export async function findItemByKey(db: Db, key: string): Promise<Item | null> {
  const rows = await db.query<ItemRow>("select * from items where key = $1", [normalizeKey(key)]);
  return rows[0] ? toItem(rows[0]) : null;
}

// One item per word or phrase in the whole app; a race or repeat returns the existing row.
export async function insertWordItem(db: Db, { text, content }: { text: string; content: unknown }): Promise<Item> {
  const clean = normalizeText(text);
  const key = normalizeKey(clean);
  const rows = await db.query<ItemRow>(
    `insert into items (collection_id, kind, text, key, content)
     values ((select id from collections where is_inbox), $1, $2, $3, $4)
     on conflict (key) where key is not null do nothing returning *`,
    [wordKind(clean), clean, key, JSON.stringify(content)],
  );
  return rows[0] ? toItem(rows[0]) : (await findItemByKey(db, key))!;
}

export async function setMyNote(db: Db, id: string, note: string): Promise<void> {
  await db.query("update items set my_note = $2, updated_at = now() where id::text = $1", [id, note]);
}

// First star creates the review, due now. Later stars keep the remembered schedule.
export async function setStar(db: Db, id: string, starred: boolean, now: Date): Promise<void> {
  await db.query("update items set starred = $2, updated_at = now() where id::text = $1", [id, starred]);
  if (starred) {
    await db.query(
      `insert into reviews (item_id, due_at, interval_days, ease) values ($1, $2, 0, 2.5)
       on conflict (item_id) do nothing`,
      [id, now.toISOString()],
    );
  }
}

export async function keptWordTexts(db: Db): Promise<string[]> {
  return (await db.query<{ text: string }>("select text from items where kind in ('word','phrase')")).map((r) => r.text);
}
