/**
 * Apply clinician-photos storage RLS policies on Supabase Postgres.
 * Requires DATABASE_URL or SUPABASE_DB_URL in .env.local (Session pooler URI).
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const env = {};
for (const line of readFileSync(join(root, ".env.local"), "utf8").split("\n")) {
  const t = line.trim();
  if (!t || t.startsWith("#")) continue;
  const i = t.indexOf("=");
  if (i < 0) continue;
  env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, "");
}

const dbUrl = env.DATABASE_URL || env.SUPABASE_DB_URL || env.POSTGRES_URL;
if (!dbUrl) {
  console.error("Missing DATABASE_URL / SUPABASE_DB_URL in .env.local — paste migration SQL manually in Supabase SQL editor:");
  console.error("  supabase/migrations/20260815050000_add_clinician_photos_storage.sql");
  process.exit(1);
}

const sql = readFileSync(
  join(root, "supabase/migrations/20260815050000_add_clinician_photos_storage.sql"),
  "utf8",
);

const { default: pg } = await import("pg");
const client = new pg.Client({ connectionString: dbUrl, ssl: { rejectUnauthorized: false } });
await client.connect();
try {
  await client.query(sql);
  console.log("Storage policies applied OK");
} finally {
  await client.end();
}
