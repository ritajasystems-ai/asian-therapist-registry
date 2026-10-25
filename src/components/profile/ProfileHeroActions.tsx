"use client";

import SaveTherapistButton from "@/components/search/SaveTherapistButton";

export default function ProfileHeroActions({ slug }: { slug: string }) {
  return <SaveTherapistButton slug={slug} showLabel />;
}
