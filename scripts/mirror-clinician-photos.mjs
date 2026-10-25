/**
 * Mirror external clinician photos into Supabase storage (fixes Google Drive / hotlink failures).
 * Requires: .env.local with SUPABASE_SERVICE_ROLE_KEY
 *   node scripts/mirror-clinician-photos.mjs
 *   node scripts/mirror-clinician-photos.mjs ms-farah-maneckshaw
 */
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const env = {};
for (const line of readFileSync(join(root, ".env.local"), "utf8").split("\n")) {
  const t = line.trim();
  if (!t || t.startsWith("#")) continue;
  const i = t.indexOf("=");
  if (i < 0) continue;
  env[t.slice(0, i).trim()] = t.slice(i + 1).trim().replace(/^["']|["']$/g, "");
}

const slugFilter = process.argv[2];
const sb = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

const MARKER = "/storage/v1/object/public/clinician-photos/";

function normalize(url) {
  if (!url?.trim()) return null;
  const u = url.trim();
  const m = u.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (m) return `https://drive.google.com/uc?export=download&id=${m[1]}`;
  if (u.includes("drive.google.com/uc")) {
    return u.replace("export=view", "export=download");
  }
  return u;
}

let q = sb.from("clinicians").select("id, slug, user_id, photo_url, full_name").eq("verification_status", "verified");
if (slugFilter) q = q.eq("slug", slugFilter);
const { data: rows } = await q;

for (const c of rows ?? []) {
  if (!c.photo_url || c.photo_url.includes(MARKER)) {
    console.log(`${c.slug}: skip (${c.photo_url ? "already supabase" : "no url"})`);
    continue;
  }
  const src = normalize(c.photo_url);
  console.log(`${c.slug}: mirroring ${src}`);
  const res = await fetch(src, {
    headers: { "User-Agent": "AsianTherapist/1.0 (photo-mirror)" },
    redirect: "follow",
  });
  if (!res.ok) {
    console.log(`  FAIL download ${res.status}`);
    continue;
  }
  const ct = res.headers.get("content-type") ?? "";
  if (ct.includes("text/html")) {
    console.log("  FAIL got HTML");
    continue;
  }
  const raw = Buffer.from(await res.arrayBuffer());
  if (raw.length < 500) {
    console.log("  FAIL too small", raw.length);
    continue;
  }
  let buf = raw;
  let uploadType = "image/jpeg";
  let ext = "jpg";
  const isJpeg = raw.length >= 3 && raw[0] === 0xff && raw[1] === 0xd8;
  const isHeic =
    raw.length >= 12 &&
    raw.subarray(4, 8).toString("ascii") === "ftyp" &&
    ["heic", "heix", "mif1"].includes(raw.subarray(8, 12).toString("ascii"));
  if (!isJpeg || isHeic) {
    try {
      buf = await sharp(raw, { failOn: "none" }).rotate().jpeg({ quality: 88, mozjpeg: true }).toBuffer();
      console.log("  converted to JPEG", buf.length);
    } catch (e) {
      console.log("  FAIL convert", e instanceof Error ? e.message : e);
      continue;
    }
  } else if (ct.includes("png")) {
    ext = "png";
    uploadType = "image/png";
    buf = raw;
  } else if (ct.includes("webp")) {
    ext = "webp";
    uploadType = "image/webp";
    buf = raw;
  }
  const path = `${c.user_id}/photo.${ext}`;
  const { error: upErr } = await sb.storage.from("clinician-photos").upload(path, buf, {
    upsert: true,
    contentType: uploadType,
  });
  if (upErr) {
    console.log("  FAIL upload", upErr.message);
    continue;
  }
  const { data: pub } = sb.storage.from("clinician-photos").getPublicUrl(path);
  const publicUrl = `${pub.publicUrl}?v=${Date.now()}`;
  await sb.from("clinicians").update({ photo_url: publicUrl }).eq("id", c.id);
  console.log(`  OK → ${publicUrl}`);
}
