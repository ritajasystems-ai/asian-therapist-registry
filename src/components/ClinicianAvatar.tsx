"use client";

import { useEffect, useState } from "react";
import {
  clinicianAvatarSrc,
  clinicianInitialsAvatarUrl,
} from "@/lib/clinician-avatar";

type Props = {
  photoUrl: string | null | undefined;
  name: string | null;
  slug: string;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
};

export default function ClinicianAvatar({
  photoUrl,
  name,
  slug,
  size = 400,
  className,
  style,
}: Props) {
  const fallback = clinicianInitialsAvatarUrl(name, slug, size);
  const primary = clinicianAvatarSrc(photoUrl, name, slug, size);
  const [src, setSrc] = useState(primary);

  useEffect(() => {
    setSrc(clinicianAvatarSrc(photoUrl, name, slug, size));
  }, [photoUrl, name, slug, size]);

  return (
    // eslint-disable-next-line @next/next/no-img-element -- external + ui-avatars URLs; onError fallback
    <img
      src={src}
      alt={name ?? slug}
      className={className}
      style={style}
      loading="lazy"
      decoding="async"
      onError={() => {
        setSrc((current) => (current === fallback ? current : fallback));
      }}
    />
  );
}
