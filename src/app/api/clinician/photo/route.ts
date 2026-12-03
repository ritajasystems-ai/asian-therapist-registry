import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { getSignupSessionUser } from "@/lib/signup-auth";
import { normalizePhotoBuffer, sniffImageFormat } from "@/lib/photo-normalize";
import { publishImmediatelyIfReady } from "@/lib/clinician-status";

const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  const user = await getSignupSessionUser(req);
  if (!user?.email) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing image file" }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Image must be under 5MB" }, { status: 400 });
  }

  const raw = Buffer.from(await file.arrayBuffer());
  if (raw.length < 500) {
    return NextResponse.json({ error: "File too small to be a photo" }, { status: 400 });
  }

  const admin = getAdminSupabase();
  const { data: clinician, error: findErr } = await admin
    .from("clinicians")
    .select("id, user_id, deleted_at")
    .eq("email", user.email)
    .single();

  if (findErr || !clinician?.user_id || clinician.deleted_at) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  let encoded;
  try {
    encoded = await normalizePhotoBuffer(raw);
  } catch (e) {
    const sniffed = sniffImageFormat(raw);
    if (sniffed === "heic") {
      return NextResponse.json({
        error: "This iPhone (HEIC) photo could not be converted here. Please export as JPG and upload again.",
      }, { status: 400 });
    }
    return NextResponse.json({
      error: e instanceof Error ? e.message : "Invalid image file",
    }, { status: 400 });
  }

  if (encoded.data.length > MAX_BYTES) {
    return NextResponse.json({ error: "Image exceeds 5MB after conversion" }, { status: 400 });
  }

  const path = `${clinician.user_id}/photo.${encoded.ext}`;
  const { error: uploadError } = await admin.storage
    .from("clinician-photos")
    .upload(path, encoded.data, {
      upsert: true,
      contentType: encoded.contentType,
      cacheControl: "86400",
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: pub } = admin.storage.from("clinician-photos").getPublicUrl(path);
  const photo_url = `${pub.publicUrl}?v=${Date.now()}`;

  const { error: updateError } = await admin
    .from("clinicians")
    .update({ photo_url })
    .eq("id", clinician.id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 500 });
  }

  let published = false;
  try {
    published = await publishImmediatelyIfReady(clinician.id);
  } catch (e) {
    console.error("auto-publish after photo upload failed:", e);
  }

  return NextResponse.json({ ok: true, photo_url, published });
}
