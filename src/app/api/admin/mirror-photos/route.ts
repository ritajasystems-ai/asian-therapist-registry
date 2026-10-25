import { NextResponse } from "next/server";
import { requireAdmin, getAdminSupabase } from "@/lib/admin-auth";
import { isSupabaseClinicianPhotoUrl, mirrorClinicianPhotoToStorage } from "@/lib/photo-mirror";

export async function POST() {
  await requireAdmin();
  const sb = getAdminSupabase();

  const { data: rows } = await sb
    .from("clinicians")
    .select("id, slug, user_id, photo_url")
    .not("photo_url", "is", null)
    .is("deleted_at", null);

  const results: { slug: string; status: string }[] = [];

  for (const c of rows ?? []) {
    if (!c.photo_url || !c.user_id || isSupabaseClinicianPhotoUrl(c.photo_url)) {
      results.push({ slug: c.slug, status: "skipped" });
      continue;
    }
    const mirrored = await mirrorClinicianPhotoToStorage(c.user_id, c.photo_url);
    if (!mirrored.ok) {
      results.push({ slug: c.slug, status: `failed: ${mirrored.error}` });
      continue;
    }
    await sb.from("clinicians").update({ photo_url: mirrored.publicUrl }).eq("id", c.id);
    results.push({ slug: c.slug, status: "mirrored" });
  }

  return NextResponse.json({ results });
}
