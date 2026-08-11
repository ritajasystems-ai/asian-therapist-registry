import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Find the right therapist for you | AsianTherapist",
  description: "Answer 7 quick questions and we'll recommend the right type of therapist — psychologist, psychiatrist, or counsellor — matched to your situation.",
};

export default function StartLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
