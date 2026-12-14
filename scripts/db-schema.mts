// Applies db/schema.sql to DATABASE_URL. Run: DATABASE_URL=... npm run db:schema
import { readFileSync } from "node:fs";
import { neonDb } from "../src/lib/db";

const db = neonDb();
const statements = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8")
  .split(/;\s*$/m).map((s) => s.trim()).filter(Boolean);
for (const s of statements) await db.query(s);
console.log(`applied ${statements.length} statements`);
