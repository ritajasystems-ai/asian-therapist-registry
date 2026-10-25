/**
 * Create public clinician-photos bucket on Supabase (prod-safe if missing).
 *   node scripts/ensure-photo-bucket.mjs
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const env = {};
for (const line of readFileSync(join(root, ".env.local"), "utf8").split("\n")) {
  const t = line.trim();
  if (!t || t.startsWith("#")) continue;
  const i = t.indexOf("=");
  if (i < 0) continue;
  env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, "");
}

const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

const { data: buckets, error: listErr } = await sb.storage.listBuckets();
if (listErr) {
  console.error("listBuckets:", listErr.message);
  process.exit(1);
}

const exists = buckets?.some((b) => b.id === "clinician-photos");
if (exists) {
  console.log("clinician-photos bucket already exists");
} else {
  const { error: createErr } = await sb.storage.createBucket("clinician-photos", {
    public: true,
    fileSizeLimit: 5 * 1024 * 1024,
  });
  if (createErr) {
    console.error("createBucket:", createErr.message);
    process.exit(1);
  }
  console.log("Created clinician-photos bucket (public)");
}

console.log("\nIf clinician uploads still fail, run storage policies SQL in Supabase:");
console.log("  supabase/migrations/20260815050000_add_clinician_photos_storage.sql");
