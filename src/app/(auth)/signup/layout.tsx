import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Patient Waitlist — Get Notified When We Match You",
  description:
    "Join the AsianTherapist patient waitlist. Tell us your language and background; we email you when a verified Asian therapist matching your needs is available.",
  pathname: "/signup",
});

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
