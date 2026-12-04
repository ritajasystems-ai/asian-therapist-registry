import type { Metadata } from "next";

// Shared by /signup, /signup/patient and /signup/clinician. Sign-up pages are not for search,
// so they are kept out of the index and carry no canonical URL.
export const metadata: Metadata = {
  title: "Create your AsianTherapist account",
  description: "Create a free patient or clinician account on AsianTherapist.",
  robots: { index: false, follow: true },
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
