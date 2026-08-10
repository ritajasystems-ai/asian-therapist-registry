import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AsianTherapist — Find your cultural match",
  description: "Global directory of verified Asian psychologists and psychiatrists. Search by ethnicity, language, location and specialty.",
  metadataBase: new URL("https://www.asiantherapist.app"),
  alternates: {
    canonical: "https://www.asiantherapist.app",
  },
  verification: {
    google: "6ZiIR1o7wC9Fn1awsHG73dODRqjPRVocxpLF69iz-v4z",
    other: { "msvalidate.01": "9FE1CFF2432CB99AA2283846424694D9" },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
