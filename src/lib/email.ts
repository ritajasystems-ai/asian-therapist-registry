import nodemailer from "nodemailer";

function getTransport() {
  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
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
}: {
  to: string;
  subject: string;
  html: string;
}) {
  const transport = getTransport();
  await transport.sendMail({
    from: `"AsianTherapist" <${process.env.GMAIL_USER}>`,
    to,
    subject,
    html,
  });
}
