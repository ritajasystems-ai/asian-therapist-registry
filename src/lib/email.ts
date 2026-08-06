import { Resend } from "resend";

function getResend() {
  return new Resend(process.env.RESEND_API_KEY ?? "placeholder");
}

const FROM = "AsianTherapist <noreply@asiantherapist.app>";

export async function sendInquiryConfirmation({
  patientName,
  patientEmail,
  clinicianName,
}: {
  patientName: string;
  patientEmail: string;
  clinicianName: string;
}) {
  await getResend().emails.send({
    from: FROM,
    to: patientEmail,
    subject: `Your message to ${clinicianName} was sent`,
    html: `
      <div style="font-family:sans-serif;max-width:540px;margin:0 auto;color:#1a2a35;">
        <p style="font-size:20px;font-weight:700;color:#1B4F5C;">AsianTherapist</p>
        <p>Hi ${patientName},</p>
        <p>Your message to <strong>${clinicianName}</strong> has been sent. They'll be in touch with you directly.</p>
        <p>While you wait, you can browse other therapists at <a href="https://www.asiantherapist.app" style="color:#1B4F5C;">asiantherapist.app</a>.</p>
        <hr style="border:none;border-top:1px solid #e0e0e0;margin:24px 0;">
        <p style="font-size:12px;color:#9ABBC8;">If you didn't send this message, please ignore this email.</p>
      </div>
    `,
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
  await getResend().emails.send({
    from: FROM,
    to: patientEmail,
    subject: `${clinicianName} replied to your inquiry`,
    html: `
      <div style="font-family:sans-serif;max-width:540px;margin:0 auto;color:#1a2a35;">
        <p style="font-size:20px;font-weight:700;color:#1B4F5C;">AsianTherapist</p>
        <p>Hi ${patientName},</p>
        <p><strong>${clinicianName}</strong> has replied to your inquiry:</p>
        <blockquote style="border-left:3px solid #1B4F5C;padding:8px 16px;margin:16px 0;color:#3a5a6a;font-style:italic;">
          ${replySnippet.slice(0, 300)}${replySnippet.length > 300 ? "…" : ""}
        </blockquote>
        <p>Please reply to ${clinicianName} directly using the contact details they provided, or via the method you agreed on.</p>
        <hr style="border:none;border-top:1px solid #e0e0e0;margin:24px 0;">
        <p style="font-size:12px;color:#9ABBC8;">You received this because you sent an inquiry on asiantherapist.app.</p>
      </div>
    `,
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
  const reviewUrl = `https://www.asiantherapist.app/review/${inquiryId}`;
  await getResend().emails.send({
    from: FROM,
    to: patientEmail,
    subject: `How was your experience with ${clinicianName}?`,
    html: `
      <div style="font-family:sans-serif;max-width:540px;margin:0 auto;color:#1a2a35;">
        <p style="font-size:20px;font-weight:700;color:#1B4F5C;">AsianTherapist</p>
        <p>Hi ${patientName},</p>
        <p>We hope your conversation with <strong>${clinicianName}</strong> went well.</p>
        <p>If you're comfortable, please take 30 seconds to leave a rating — it helps other members of the Asian community find trustworthy therapists.</p>
        <p style="margin:28px 0;">
          <a href="${reviewUrl}" style="background:#E8A04A;color:#fff;text-decoration:none;padding:12px 28px;border-radius:6px;font-weight:600;font-size:15px;">
            Leave a review
          </a>
        </p>
        <p style="font-size:13px;color:#6B8A9A;">Reviews are anonymous. All reviews are moderated before being published.</p>
        <hr style="border:none;border-top:1px solid #e0e0e0;margin:24px 0;">
        <p style="font-size:12px;color:#9ABBC8;">You can only submit one review per inquiry. If you'd prefer not to, simply ignore this email.</p>
      </div>
    `,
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
  await getResend().emails.send({
    from: FROM,
    to: clinicianEmail,
    subject: `You have an unread inquiry from ${patientName}`,
    html: `
      <div style="font-family:sans-serif;max-width:540px;margin:0 auto;color:#1a2a35;">
        <p style="font-size:20px;font-weight:700;color:#1B4F5C;">AsianTherapist</p>
        <p>Hi ${clinicianName},</p>
        <p>You have an inquiry from <strong>${patientName}</strong>${topic ? ` about <em>${topic}</em>` : ""} that has been waiting since ${new Date(inquiryDate).toLocaleDateString("en-GB", { day: "numeric", month: "long" })}.</p>
        <p style="margin:28px 0;">
          <a href="https://www.asiantherapist.app/dashboard/clinician/inquiries" style="background:#1B4F5C;color:#fff;text-decoration:none;padding:12px 28px;border-radius:6px;font-weight:600;font-size:15px;">
            View inquiry
          </a>
        </p>
        <p style="font-size:13px;color:#6B8A9A;">Responding promptly improves your visibility on the platform.</p>
        <hr style="border:none;border-top:1px solid #e0e0e0;margin:24px 0;">
        <p style="font-size:12px;color:#9ABBC8;">You're receiving this because you have a listing on asiantherapist.app.</p>
      </div>
    `,
  });
}
