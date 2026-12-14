import { neon } from "@neondatabase/serverless";

export type Db = { query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]> };

export function neonDb(url = process.env.DATABASE_URL): Db {
  if (!url) throw new Error("DATABASE_URL is not set");
  const sql = neon(url);
  return { query: async (text, params = []) => (await sql.query(text, params)) as never };
}
