import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import type { Db } from "@/lib/db";

const schema = readFileSync(new URL("../../db/schema.sql", import.meta.url), "utf8");

export async function testDb(): Promise<Db> {
  const pg = new PGlite();
  await pg.exec(schema);
  return { query: async (text, params = []) => (await pg.query(text, params)).rows as never };
}
