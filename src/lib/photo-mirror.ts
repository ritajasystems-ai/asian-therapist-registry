import { getAdminSupabase } from "@/lib/admin-auth";
import { isDirectProfilePhotoUrl, normalizeProfilePhotoUrl } from "@/lib/clinician-avatar";
import { normalizePhotoBuffer } from "@/lib/photo-normalize";

const SUPABASE_PUBLIC_MARKER = "/storage/v1/object/public/clinician-photos/";

export function isSupabaseClinicianPhotoUrl(url: string | null | undefined): boolean {
  return !!url?.includes(SUPABASE_PUBLIC_MARKER);
}

/** Download external photo and store in public clinician-photos bucket. */
export async function mirrorClinicianPhotoToStorage(
  userId: string,
  sourceUrl: string,
): Promise<{ ok: true; publicUrl: string } | { ok: false; error: string }> {
  const normalized = normalizeProfilePhotoUrl(sourceUrl);
  if (!normalized || !isDirectProfilePhotoUrl(normalized)) {
    return { ok: false, error: "URL is not a loadable image link" };
  }
  if (isSupabaseClinicianPhotoUrl(normalized)) {
    return { ok: true, publicUrl: normalized.split("?")[0]! };
  }

  let res: Response;
  try {
    res = await fetch(normalized, {
      headers: { "User-Agent": "AsianTherapist/1.0 (photo-mirror)" },
      redirect: "follow",
    });
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Download failed" };
  }

  if (!res.ok) {
    return { ok: false, error: `Download HTTP ${res.status}` };
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("text/html")) {
    return { ok: false, error: "URL returned HTML, not an image" };
  }

  let buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 500) {
    return { ok: false, error: "Downloaded file too small to be a photo" };
  }
  if (buf.length > 5 * 1024 * 1024) {
    return { ok: false, error: "Image exceeds 5MB" };
  }

  let encoded;
  try {
    encoded = await normalizePhotoBuffer(buf);
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Invalid image file" };
  }
  buf = Buffer.from(encoded.data);
  if (buf.length > 5 * 1024 * 1024) {
    return { ok: false, error: "Image exceeds 5MB after conversion" };
  }

  const path = `${userId}/photo.${encoded.ext}`;

  const sb = getAdminSupabase();
  const { error: uploadError } = await sb.storage
    .from("clinician-photos")
    .upload(path, buf, {
      upsert: true,
      contentType: encoded.contentType,
      cacheControl: "86400",
    });

  if (uploadError) {
    return { ok: false, error: uploadError.message };
  }

  const { data: pub } = sb.storage.from("clinician-photos").getPublicUrl(path);
  return { ok: true, publicUrl: `${pub.publicUrl}?v=${Date.now()}` };
}
