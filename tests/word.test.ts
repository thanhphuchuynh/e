import { beforeEach, expect, test } from "vitest";
import { testDb } from "./helpers/pglite";
import type { Db } from "@/lib/db";
import { AIError } from "@/lib/ai";
import { getItem } from "@/lib/items";
import { lookupWord, type WordAnswer } from "@/lib/word";

let db: Db;
beforeEach(async () => { db = await testDb(); });

const answer = (over: Partial<WordAnswer> = {}): WordAnswer => ({
  recognized: true, didYouMean: [], headword: "resilient", level: "C1", register: "neutral",
  stress: "re·SIL·i·ent", ipaUK: "/rɪˈzɪliənt/", ipaUS: "/rɪˈzɪljənt/", origin: null,
  meanings: [{ pos: "adjective", en: "able to recover quickly", vi: "kiên cường", examples: ["a", "b", "c"] }],
  usage: [{ en: "u1", vi: "v1" }, { en: "u2", vi: "v2" }, { en: "u3", vi: "v3" }],
  synonyms: Array.from({ length: 7 }, (_, i) => ({ word: `s${i}`, en: "e", vi: "v" })),
  antonyms: Array.from({ length: 7 }, (_, i) => `a${i}`),
  collocations: Array.from({ length: 8 }, (_, i) => `c${i}`),
  wordFamily: [{ word: "resilience", pos: "noun" }],
  ...over,
});

const counter = (a: WordAnswer) => {
  const calls: string[] = [];
  return { calls, ask: async (input: string) => { calls.push(input); return a; } };
};
const count = async () => (await db.query<{ n: number }>("select count(*)::int as n from items"))[0].n;

test("new word calls the AI once and keeps it", async () => {
  const f = counter(answer());
  const r = await lookupWord(db, "resilient", f.ask);
  expect(r.status).toBe("kept");
  expect(f.calls).toEqual(["resilient"]);
  const item = await getItem(db, (r as { id: string }).id);
  expect((item!.content as WordAnswer).headword).toBe("resilient");
});

test("looked up before: same id, no AI call", async () => {
  const f = counter(answer());
  const a = await lookupWord(db, "resilient", f.ask);
  const b = await lookupWord(db, "  RESILIENT ", f.ask);
  expect(b).toEqual(a);
  expect(f.calls.length).toBe(1);
});

test("not recognized keeps nothing", async () => {
  const f = counter(answer({ recognized: false, didYouMean: ["receive"] }));
  expect(await lookupWord(db, "recieve", f.ask)).toEqual({ status: "not_recognized", didYouMean: ["receive"] });
  expect(await count()).toBe(0);
});

test("AI error propagates and keeps nothing", async () => {
  const ask = async () => { throw new AIError("cut_off"); };
  await expect(lookupWord(db, "resilient", ask)).rejects.toBeInstanceOf(AIError);
  expect(await count()).toBe(0);
});

test("lists are cut to the spec limits before saving", async () => {
  const r = await lookupWord(db, "resilient", counter(answer()).ask);
  const c = (await getItem(db, (r as { id: string }).id))!.content as WordAnswer;
  expect(c.synonyms.length).toBe(5);
  expect(c.antonyms.length).toBe(5);
  expect(c.collocations.length).toBe(6);
  expect(c.usage.length).toBe(2);
  expect(c.meanings[0].examples.length).toBe(2);
});

test("AI that rejects a word but suggests the same word is asked once more", async () => {
  const replies = [answer({ recognized: false, didYouMean: ["hello", "hollow"] }), answer({ headword: "hello" })];
  const calls: string[] = [];
  const ask = async (input: string) => { calls.push(input); return replies[calls.length - 1]; };
  const r = await lookupWord(db, "Hello", ask);
  expect(r.status).toBe("kept");
  expect(calls).toEqual(["Hello", "Hello"]);
});
