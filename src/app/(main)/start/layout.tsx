import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata({
  title: "Therapist Matcher Quiz — Psychologist or Psychiatrist?",
  description:
    "Not sure who to see? Answer a few questions and get a recommendation for an Asian therapist — psychologist, psychiatrist, or counsellor — matched to your situation.",
  pathname: "/start",
});

export default function StartLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
