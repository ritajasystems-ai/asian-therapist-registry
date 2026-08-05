import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AsianTherapist — Find your cultural match",
  description: "Global directory of verified Asian psychologists and psychiatrists. Search by ethnicity, language, location and specialty.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
