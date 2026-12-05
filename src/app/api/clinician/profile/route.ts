import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { getSignupSessionUser } from "@/lib/signup-auth";
import { normalizeProfilePhotoUrl, profilePhotoValidationError } from "@/lib/clinician-avatar";
import { isSupabaseClinicianPhotoUrl, mirrorClinicianPhotoToStorage } from "@/lib/photo-mirror";
import { publishImmediatelyIfReady } from "@/lib/clinician-status";
import { cleanCity, cleanLanguages } from "@/lib/clinician-languages";
import { notifyRitajaIfLinked } from "@/lib/ritaja-link/client";
import { getBookingView } from "@/lib/ritaja-link/booking-view";

export async function GET(req: NextRequest) {
  const user = await getSignupSessionUser(req);
  if (!user?.email) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const admin = getAdminSupabase();
  const { data: clinician, error } = await admin
    .from("clinicians")
    .select("clinician_type, bio, affiliation, city, languages, ethnicity, specialties, therapy_types, session_formats, countries_served, serve_global, fee_currency, fee_amount, session_fees, years_experience, availability_days, availability_from, availability_to, booking_methods, contact_email, contact_phone, contact_whatsapp, photo_url, linkedin_url, youtube_url, tiktok_url")
    .eq("email", user.email)
    .single();

  if (error || !clinician) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  const booking = await getBookingView(admin, user.email);
  return NextResponse.json({ clinician, booking });
}

export async function PATCH(req: NextRequest) {
  const user = await getSignupSessionUser(req);
  if (!user?.email) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const allowed = [
    "bio", "affiliation", "ethnicity", "specialties", "therapy_types",
    "session_formats", "countries_served", "serve_global", "fee_currency", "fee_amount",
    "session_fees", "years_experience",
    "availability_days", "availability_from", "availability_to", "booking_methods",
    "contact_email", "contact_phone", "contact_whatsapp",
    "photo_url", "linkedin_url", "youtube_url", "tiktok_url",
  ];
  // accepting_patients is only taken as a real boolean (it is mirrored to Ritaja below).
  const acceptingInBody = typeof body.accepting_patients === "boolean";
  const update: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) update[key] = body[key];
  }
  if (acceptingInBody) update.accepting_patients = body.accepting_patients;
  if ("city" in body) update.city = cleanCity(body.city);
  if ("languages" in body) update.languages = cleanLanguages(body.languages);

  const admin = getAdminSupabase();

  // This form always submits the full profile, so we can validate the resulting state directly —
  // a verified clinician must not be able to blank out required fields and stay live with junk data.
  const { data: current } = await admin
    .from("clinicians")
    .select("id, user_id, verification_status, bio, specialties, countries_served, serve_global, deleted_at, accepting_patients")
    .eq("email", user.email)
    .single();

  if (!current || current.deleted_at) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const nextBio = "bio" in update ? update.bio : current?.bio;
  const nextSpecs = "specialties" in update ? update.specialties : current?.specialties;
  const nextCountries = "countries_served" in update ? update.countries_served : current?.countries_served;
  const nextServeGlobal = "serve_global" in update ? update.serve_global : current?.serve_global;

  const missingBio = !nextBio || !String(nextBio).trim();
  const missingSpecs = !Array.isArray(nextSpecs) || nextSpecs.length === 0;
  const missingCountry = !nextServeGlobal && (!Array.isArray(nextCountries) || nextCountries.length === 0);

  if (missingBio || missingSpecs || missingCountry) {
    return NextResponse.json({
      error: "Please keep a bio, at least one specialty, and a country/region (or mark as fully online) — these are required.",
    }, { status: 400 });
  }

  if ("photo_url" in update) {
    const raw = update.photo_url;
    const normalized =
      typeof raw === "string" && raw.trim() ? normalizeProfilePhotoUrl(raw) ?? "" : "";
    update.photo_url = normalized || null;
    const photoErr = profilePhotoValidationError(
      typeof update.photo_url === "string" ? update.photo_url : null,
    );
    if (photoErr) return NextResponse.json({ error: photoErr }, { status: 400 });

    if (
      typeof update.photo_url === "string" &&
      update.photo_url &&
      !isSupabaseClinicianPhotoUrl(update.photo_url) &&
      current?.user_id
    ) {
      const mirrored = await mirrorClinicianPhotoToStorage(current.user_id, update.photo_url);
      if (mirrored.ok) update.photo_url = mirrored.publicUrl;
    }
  }

  const { error } = await admin
    .from("clinicians")
    .update(update)
    .eq("email", user.email);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Admin already green-lit credentials → go live the moment the profile is complete.
  let published = false;
  try {
    published = await publishImmediatelyIfReady(current.id);
  } catch (e) {
    console.error("auto-publish after profile update failed:", e);
  }

  if (acceptingInBody && body.accepting_patients !== current.accepting_patients) {
    await notifyRitajaIfLinked(current.id, ["accepting_changed"]);
  }

  return NextResponse.json({ ok: true, published });
}
