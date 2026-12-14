import { neon, neonConfig } from "@neondatabase/serverless";

// Local development: docker-compose.yml runs Postgres behind Neon's HTTP proxy.
if (process.env.DATABASE_URL?.includes("db.localtest.me")) {
  neonConfig.fetchEndpoint = (host) => `http://${host}:4444/sql`;
}

export type Db = { query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]> };

export function neonDb(url = process.env.DATABASE_URL): Db {
  if (!url) throw new Error("DATABASE_URL is not set");
  const sql = neon(url);
  return { query: async (text, params = []) => (await sql.query(text, params)) as never };
}
