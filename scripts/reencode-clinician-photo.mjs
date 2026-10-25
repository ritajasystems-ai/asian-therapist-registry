/**
 * Re-download a clinician's stored photo, convert HEIC/mislabeled files to real JPEG, re-upload.
 *   node scripts/reencode-clinician-photo.mjs ms-farah-maneckshaw
 */
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import convert from "heic-convert";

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
if (!slug) {
  console.error("Usage: node scripts/reencode-clinician-photo.mjs <slug>");
  process.exit(1);
}

const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const { data: c, error } = await sb
  .from("clinicians")
  .select("id, slug, user_id, photo_url")
  .eq("slug", slug)
  .single();

if (error || !c?.photo_url || !c.user_id) {
  console.error("Clinician or photo_url not found", error?.message);
  process.exit(1);
}

const src = c.photo_url.split("?")[0];
console.log("Downloading", src);
const res = await fetch(src);
if (!res.ok) {
  console.error("Download failed", res.status);
  process.exit(1);
}
const raw = Buffer.from(await res.arrayBuffer());
console.log("Bytes", raw.length, "head", raw.slice(0, 12).toString("hex"));

const jpeg = Buffer.from(await convert({ buffer: raw, format: "JPEG", quality: 0.88 }));
console.log("JPEG bytes", jpeg.length, "head", jpeg.slice(0, 4).toString("hex"));

const path = `${c.user_id}/photo.jpg`;
const { error: upErr } = await sb.storage.from("clinician-photos").upload(path, jpeg, {
  upsert: true,
  contentType: "image/jpeg",
  cacheControl: "86400",
});
if (upErr) {
  console.error("Upload failed", upErr.message);
  process.exit(1);
}

const { data: pub } = sb.storage.from("clinician-photos").getPublicUrl(path);
const publicUrl = `${pub.publicUrl}?v=${Date.now()}`;
await sb.from("clinicians").update({ photo_url: publicUrl }).eq("id", c.id);
console.log("OK →", publicUrl);
