/**
 * Upload cropped photo + set verified (service role).
 *   node scripts/admin-set-photo-and-verify.mjs <slug> <image-path>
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

const slug = process.argv[2];
const imagePath = process.argv[3];
if (!slug || !imagePath) {
  console.error("Usage: node scripts/admin-set-photo-and-verify.mjs <slug> <image-path>");
  process.exit(1);
}

const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const { data: c, error: findErr } = await sb
  .from("clinicians")
  .select("id, user_id, full_name, verification_status, bio, specialties, countries_served, serve_global, photo_url")
  .eq("slug", slug)
  .single();

if (findErr || !c?.user_id) {
  console.error("Clinician not found", findErr?.message);
  process.exit(1);
}

const buf = readFileSync(imagePath);
const path = `${c.user_id}/photo.jpg`;
const { error: upErr } = await sb.storage.from("clinician-photos").upload(path, buf, {
  upsert: true,
  contentType: "image/jpeg",
  cacheControl: "86400",
});
if (upErr) {
  console.error("Upload failed", upErr.message);
  process.exit(1);
}

const { data: pub } = sb.storage.from("clinician-photos").getPublicUrl(path);
const photo_url = `${pub.publicUrl}?v=${Date.now()}`;

const { error: upClin } = await sb
  .from("clinicians")
  .update({
    photo_url,
    verification_status: "verified",
    rejection_reason: null,
    pause_reason: null,
  })
  .eq("id", c.id);

if (upClin) {
  console.error("DB update failed", upClin.message);
  process.exit(1);
}

console.log("OK", c.full_name);
console.log("photo_url", photo_url);
console.log("verification_status: verified");
