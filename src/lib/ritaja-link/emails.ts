import { sendEmail } from "@/lib/email";

function firstName(full: string | null | undefined): string {
  const f = (full ?? "").replace(/^(dr\.?|mr\.?|ms\.?|mrs\.?)\s+/i, "").trim().split(/\s+/)[0];
  return (f || "there").replace(/[<>&"']/g, "");
}

export async function sendLinkedEmail(to: string, fullName: string | null) {
  await sendEmail({
    to,
    subject: "Online booking is connected to your AsianTherapist profile",
    html: `<p>Namaste 🙏 ${firstName(fullName)},</p>
<p>Online booking is now connected to your AsianTherapist profile. You can switch the Book button on or off any time from Edit profile → Contact and booking.</p>
<p>If this wasn't you, reply to this email.</p>
<p>— The AsianTherapist Team</p>`,
  });
}

export async function sendUnlinkedEmail(to: string, fullName: string | null) {
  await sendEmail({
    to,
    subject: "Online booking was disconnected from your AsianTherapist profile",
    html: `<p>Namaste 🙏 ${firstName(fullName)},</p>
<p>Online booking has been disconnected from your AsianTherapist profile. Clients will see the enquiry form as before.</p>
<p>If this wasn't you, reply to this email.</p>
<p>— The AsianTherapist Team</p>`,
  });
}
