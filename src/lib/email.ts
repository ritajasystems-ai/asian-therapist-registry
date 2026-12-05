import { Resend } from "resend";
import nodemailer from "nodemailer";

/** Reserved / non-mail domains — skip sends to avoid bounces flooding the provider. */
const UNDELIVERABLE_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test",
  "localhost",
]);

export function isDeliverableEmail(email: string): boolean {
  const trimmed = email.trim().toLowerCase();
  const at = trimmed.lastIndexOf("@");
  if (at <= 0) return false;
  const domain = trimmed.slice(at + 1);
  if (UNDELIVERABLE_DOMAINS.has(domain)) return false;
  if (domain.endsWith(".invalid") || domain.endsWith(".test") || domain.endsWith(".local")) return false;
  return true;
}

/**
 * Sender identity. Must be an address on a domain verified in Resend
 * (SPF + DKIM), otherwise the provider rejects or spam-files the message.
 */
const FROM_ADDRESS = process.env.EMAIL_FROM ?? "AsianTherapist <hello@asiantherapist.app>";

/**
 * Resend is the primary transport: it sends as hello@asiantherapist.app with
 * a signature the receiving server can verify. Gmail SMTP is retained only as
 * a fallback — it authenticates as a personal Gmail account and cannot send
 * as the custom domain unless that address is a verified alias.
 */
function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  return key ? new Resend(key) : null;
}

function getGmailTransport() {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
}

export async function sendEmail({
  to,
  subject,
  html,
  replyTo,
}: {
  to: string;
  subject: string;
  html: string;
  /** Where native replies should go, e.g. the patient's address on a clinician notification. */
  replyTo?: string;
}) {
  if (!isDeliverableEmail(to)) {
    console.warn("[email] skipped undeliverable recipient:", to.replace(/(.{2}).*@/, "$1…@"));
    return;
  }

  const resend = getResend();
  if (resend) {
    const { error } = await resend.emails.send({
      from: FROM_ADDRESS,
      to,
      subject,
      html,
      ...(replyTo ? { replyTo } : {}),
    });
    if (error) {
      // Surface provider rejections (unverified domain, invalid recipient)
      // instead of silently reporting success upstream.
      throw new Error(`[email] resend rejected for ${to.replace(/(.{2}).*@/, "$1…@")}: ${error.message}`);
    }
    return;
  }

  // Fallback: Gmail SMTP. Only reliable when hello@asiantherapist.app is a
  // verified "Send mail as" alias on the authenticated Google account.
  console.warn("[email] RESEND_API_KEY not set — falling back to Gmail SMTP");
  const transport = getGmailTransport();
  await transport.sendMail({
    from: FROM_ADDRESS,
    to,
    subject,
    html,
    ...(replyTo ? { replyTo } : {}),
  });
}

export async function sendInquiryConfirmation({
  patientName,
  patientEmail,
  clinicianName,
}: {
  patientName: string;
  patientEmail: string;
  clinicianName: string;
}) {
  await sendEmail({
    to: patientEmail,
    subject: `Your enquiry to ${clinicianName} — AsianTherapist`,
    html: `<p>Hi ${patientName},</p>
<p>Thanks for reaching out to <strong>${clinicianName}</strong> through AsianTherapist. We've passed your message along and they'll be in touch with you shortly.</p>
<p>In the meantime, feel free to browse more therapists at <a href="https://asiantherapist.app">asiantherapist.app</a>.</p>
<p>— The AsianTherapist Team</p>`,
  });
}

export async function sendNewInquiryNotification({
  clinicianName,
  clinicianEmail,
  patientName,
  patientEmail,
  patientPhone,
  topic,
  messageSnippet,
}: {
  clinicianName: string;
  clinicianEmail: string;
  patientName: string;
  patientEmail?: string;
  patientPhone?: string;
  topic: string | null;
  messageSnippet: string;
}) {
  await sendEmail({
    to: clinicianEmail,
    subject: `New patient enquiry from ${patientName} — AsianTherapist`,
    ...(patientEmail ? { replyTo: patientEmail } : {}),
    html: `<p>Hi ${clinicianName},</p>
<p>You have a new enquiry from <strong>${patientName}</strong>${topic ? ` about <strong>${topic}</strong>` : ""}:</p>
<blockquote style="border-left:3px solid #ccc;padding-left:12px;color:#555">${messageSnippet}</blockquote>
${patientEmail || patientPhone ? `<p>Contact details:${patientEmail ? ` ✉️ ${patientEmail}` : ""}${patientPhone ? ` · 📞 ${patientPhone}` : ""}</p>` : ""}
<p><a href="https://www.asiantherapist.app/dashboard/clinician">Reply from your dashboard</a> so your response time is recorded — patients who hear back within 24 hours are far more likely to book.</p>
<p>— The AsianTherapist Team</p>`,
  });
}

export async function sendReplyNotification({
  patientName,
  patientEmail,
  clinicianName,
  replySnippet,
}: {
  patientName: string;
  patientEmail: string;
  clinicianName: string;
  replySnippet: string;
}) {
  await sendEmail({
    to: patientEmail,
    subject: `${clinicianName} has replied to your enquiry`,
    html: `<p>Hi ${patientName},</p>
<p><strong>${clinicianName}</strong> has replied to your enquiry:</p>
<blockquote style="border-left:3px solid #ccc;padding-left:12px;color:#555">${replySnippet}</blockquote>
<p>You can reply directly to this email or contact them through <a href="https://asiantherapist.app">asiantherapist.app</a>.</p>
<p>— The AsianTherapist Team</p>`,
  });
}

export async function sendReviewRequest({
  patientName,
  patientEmail,
  clinicianName,
  inquiryId,
}: {
  patientName: string;
  patientEmail: string;
  clinicianName: string;
  inquiryId: string;
}) {
  await sendEmail({
    to: patientEmail,
    subject: `How was your session with ${clinicianName}?`,
    html: `<p>Hi ${patientName},</p>
<p>We hope your session with <strong>${clinicianName}</strong> went well. Would you mind leaving a quick review? It helps other people in the Asian community find the right therapist.</p>
<p><a href="https://asiantherapist.app/review/${inquiryId}" style="background:#E8A04A;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:8px">Leave a review</a></p>
<p>Thank you for supporting Asian mental health.</p>
<p>— The AsianTherapist Team</p>`,
  });
}

export async function sendPromoExpiryReminder({
  clinicianName,
  clinicianEmail,
  expiresAt,
}: {
  clinicianName: string;
  clinicianEmail: string;
  expiresAt: string;
}) {
  const date = new Date(expiresAt).toLocaleDateString("en-GB", { dateStyle: "long" });
  await sendEmail({
    to: clinicianEmail,
    subject: `Your free Featured listing ends in 7 days`,
    html: `<p>Hi ${clinicianName},</p>
<p>Your promotional Featured listing on AsianTherapist ends on <strong>${date}</strong>. After that, your profile will automatically move to the Free plan unless you upgrade.</p>
<p>Featured keeps your profile at the top of search results, unlocks your professional photo and social links, and shows your direct contact details to patients.</p>
<p><a href="https://asiantherapist.app/dashboard/clinician" style="background:#E8A04A;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:8px">Upgrade to keep Featured</a></p>
<p>— The AsianTherapist Team</p>`,
  });
}

export async function sendPromoExpiredNotice({
  clinicianName,
  clinicianEmail,
}: {
  clinicianName: string;
  clinicianEmail: string;
}) {
  await sendEmail({
    to: clinicianEmail,
    subject: `Your free Featured listing has ended`,
    html: `<p>Hi ${clinicianName},</p>
<p>Your promotional Featured period on AsianTherapist has ended, and your profile has moved to the Free plan. Your listing is still live and searchable.</p>
<p>You can upgrade back to Featured or Professional anytime from your dashboard.</p>
<p><a href="https://asiantherapist.app/dashboard/clinician" style="background:#1B4F5C;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:8px">View my dashboard</a></p>
<p>— The AsianTherapist Team</p>`,
  });
}

export async function sendRejectionEmail({
  clinicianName,
  clinicianEmail,
  reason,
}: {
  clinicianName: string;
  clinicianEmail: string;
  reason: string | null;
}) {
  await sendEmail({
    to: clinicianEmail,
    subject: "Update on your AsianTherapist verification",
    html: `<p>Hi ${clinicianName},</p>
<p>We were unable to verify your license with the details provided.</p>
${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ""}
<p>Please <a href="https://asiantherapist.app/verify-credentials">re-submit your credentials</a> with the correct details, or reply to this email if you believe this is an error.</p>
<p>— The AsianTherapist Team</p>`,
  });
}

export async function sendPauseNotice({
  clinicianName,
  clinicianEmail,
  reason,
}: {
  clinicianName: string;
  clinicianEmail: string;
  reason: string | null;
}) {
  await sendEmail({
    to: clinicianEmail,
    subject: "Your AsianTherapist profile has been paused",
    html: `<p>Hi ${clinicianName},</p>
<p>Your profile on AsianTherapist has been temporarily paused and is no longer visible to patients.</p>
${reason ? `<p><strong>Reason:</strong> ${reason}</p>` : ""}
<p>Please <a href="https://asiantherapist.app/dashboard/clinician/edit-profile">complete or correct your profile</a>, then reply to this email or contact us so we can review and reinstate your listing.</p>
<p>— The AsianTherapist Team</p>`,
  });
}

export async function sendDetailsRequest({
  clinicianName,
  clinicianEmail,
  message,
}: {
  clinicianName: string;
  clinicianEmail: string;
  message: string;
}) {
  await sendEmail({
    to: clinicianEmail,
    subject: "We need a bit more information — AsianTherapist",
    html: `<p>Hi ${clinicianName},</p>
<p>Thanks for applying to join AsianTherapist. Before we can complete your review, we need some additional information:</p>
<blockquote style="border-left:3px solid #ccc;padding-left:12px;color:#555">${message}</blockquote>
<p>You can update your profile from your <a href="https://asiantherapist.app/dashboard/clinician">dashboard</a>, or reply directly to this email.</p>
<p>— The AsianTherapist Team</p>`,
  });
}

/** Sent when a listing is live but missing details that help search ranking. */
export async function sendRecoveredListingNotice({
  clinicianName,
  clinicianEmail,
  slug,
  missingLabels,
}: {
  clinicianName: string;
  clinicianEmail: string;
  slug: string;
  missingLabels?: string[];
}) {
  const missing =
    missingLabels && missingLabels.length > 0
      ? missingLabels.join(", ")
      : "photo, bio, languages, city, specialties, and fees";
  await sendEmail({
    to: clinicianEmail,
    subject: "Complete your AsianTherapist profile — rank higher in search",
    html: `<p>Hi ${clinicianName},</p>
<p>Your listing is live on AsianTherapist. Profiles with complete details appear more often in search and look more trustworthy to patients.</p>
<p>Please add or update: <strong>${missing}</strong>.</p>
<p><a href="https://www.asiantherapist.app/dashboard/clinician/edit-profile" style="background:#1B4F5C;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:8px">Complete my profile</a></p>
<p>Your public page: <a href="https://www.asiantherapist.app/therapists/${slug}">asiantherapist.app/therapists/${slug}</a></p>
<p>Log in at <a href="https://www.asiantherapist.app/login">asiantherapist.app/login</a> with your clinician email (use &ldquo;Email me a sign-in link&rdquo; if you prefer).</p>
<p>Questions? Just reply to this email.</p>
<p>— The AsianTherapist Team</p>`,
  });
}

export async function sendClinicianNudge({
  clinicianName,
  clinicianEmail,
  patientName,
  topic,
  inquiryDate,
}: {
  clinicianName: string;
  clinicianEmail: string;
  patientName: string;
  topic: string | null;
  inquiryDate: string;
}) {
  const date = new Date(inquiryDate).toLocaleDateString("en-GB", { dateStyle: "medium" });
  await sendEmail({
    to: clinicianEmail,
    subject: `Reminder: unanswered enquiry from ${patientName}`,
    html: `<p>Hi ${clinicianName},</p>
<p>You have an unanswered enquiry from <strong>${patientName}</strong>${topic ? ` regarding <em>${topic}</em>` : ""}, received on ${date}.</p>
<p><a href="https://asiantherapist.app/dashboard/clinician/inquiries" style="background:#1B4F5C;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none;display:inline-block;margin-top:8px">View enquiry</a></p>
<p>Responding promptly helps build trust with patients. If you're unable to take this client, a brief reply still goes a long way.</p>
<p>— The AsianTherapist Team</p>`,
  });
}
