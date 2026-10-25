import { Suspense } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import CrisisBanner from "@/components/layout/CrisisBanner";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <Header />
      </Suspense>
      <CrisisBanner />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
