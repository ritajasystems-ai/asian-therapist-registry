/**
 * Normalize stored photo_url values (e.g. Google Drive share → direct view URL).
 *   node scripts/fix-photo-urls.mjs
 *   node scripts/fix-photo-urls.mjs --dry-run
 */
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

function normalize(url) {
  if (!url?.trim()) return null;
  let u = url.trim();
  const m = u.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (m) return `https://drive.google.com/uc?export=view&id=${m[1]}`;
  return u;
}

const dry = process.argv.includes("--dry-run");
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const env = {};
const envPath = join(root, ".env.local");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const t = line.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i < 0) continue;
    env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
}

const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const { data } = await sb.from("clinicians").select("id, slug, photo_url").not("photo_url", "is", null);

for (const c of data ?? []) {
  const next = normalize(c.photo_url);
  if (next && next !== c.photo_url) {
    console.log(`${c.slug}: ${c.photo_url} → ${next}`);
    if (!dry) {
      await sb.from("clinicians").update({ photo_url: next }).eq("id", c.id);
    }
  }
}
console.log(dry ? "(dry run)" : "done");
