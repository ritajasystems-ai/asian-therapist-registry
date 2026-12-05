import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/admin-auth";
import { CODE_RE } from "@/lib/ritaja-link/codes";
import { readSignedJson } from "@/lib/ritaja-link/inbound";
import { consumeCode } from "@/lib/ritaja-link/store";

export const dynamic = "force-dynamic";

/** Ritaja -> AT, signed. Single-use, 30 minute code; returns the clinician payload from contract section 4. */
export async function POST(req: NextRequest) {
  const parsed = await readSignedJson(req);
  if (!parsed.ok) return parsed.response;

  const code = parsed.body.code;
  if (typeof code !== "string" || !CODE_RE.test(code)) {
    return NextResponse.json({ error: "invalid_code" }, { status: 400 });
  }

  // The code is consumed even if Ritaja later refuses (contract).
  const clinicianId = await consumeCode(code);
  if (!clinicianId) return NextResponse.json({ error: "invalid_code" }, { status: 404 });

  const sb = getAdminSupabase();
  const { data: c } = await sb
    .from("clinicians")
    .select(
      "id, full_name, email, country, license_number, clinician_type, session_fees, fee_amount, fee_currency, availability_days, availability_from, availability_to, verification_status, deleted_at",
    )
    .eq("id", clinicianId)
    .single();
  if (!c || c.deleted_at) return NextResponse.json({ error: "invalid_code" }, { status: 404 });

  const fees = Array.isArray(c.session_fees) && c.session_fees.length > 0
    ? c.session_fees
    : c.fee_amount
      ? [{ type: "Session", fee: Number(c.fee_amount), currency: c.fee_currency ?? "NPR", duration_min: 60 }]
      : [];

  return NextResponse.json({
    clinician_id: String(c.id).slice(0, 80),
    full_name: c.full_name ?? "",
    email: c.email ?? "",
    country: c.country ?? "",
    license_number: c.license_number ?? "",
    clinician_type: c.clinician_type ?? "",
    session_fees: fees,
    availability_days: c.availability_days ?? [],
    availability_from: c.availability_from ?? "",
    availability_to: c.availability_to ?? "",
    verification_status: c.verification_status ?? "",
  });
}
