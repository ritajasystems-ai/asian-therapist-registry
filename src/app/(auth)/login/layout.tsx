import type { Metadata } from "next";

// Shared by /login, /login/patient and /login/complete. Log-in pages are account screens,
// not search results. Child layouts override the title.
export const metadata: Metadata = {
  title: "Clinician log in | AsianTherapist",
  robots: { index: false, follow: true },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
