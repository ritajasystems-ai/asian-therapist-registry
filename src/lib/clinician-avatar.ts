/** Turn share links (Google Drive, etc.) into URLs browsers can load in img tags. */
export function normalizeProfilePhotoUrl(url: string | null | undefined): string | null {
  if (!url?.trim()) return null;
  let u = url.trim();
  const driveFile = u.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (driveFile) {
    return `https://drive.google.com/uc?export=view&id=${driveFile[1]}`;
  }
  if (u.includes("drive.google.com/open?id=")) {
    const id = new URL(u).searchParams.get("id");
    if (id) return `https://drive.google.com/uc?export=view&id=${id}`;
  }
  return u;
}

/** Fallback square avatar when no photo or the stored URL fails to load. */
export function clinicianInitialsAvatarUrl(
  name: string | null,
  slug: string,
  size = 400,
): string {
  const label = (name ?? slug)
    .replace(/^(Dr|Ms|Mr|Mrs)\.?\s+/i, "")
    .trim();
  const n = encodeURIComponent(label || slug);
  return `https://ui-avatars.com/api/?name=${n}&background=1B4F5C&color=ffffff&size=${size}&bold=true&font-size=0.35&rounded=false&format=png`;
}

export function isUsablePhotoUrl(url: string | null | undefined): url is string {
  if (!url?.trim()) return false;
  const t = url.trim();
  return t.startsWith("https://") || t.startsWith("http://");
}

/** Must be a direct image URL or our Supabase public object — not a website homepage. */
export function isDirectProfilePhotoUrl(url: string | null | undefined): boolean {
  const u = normalizeProfilePhotoUrl(url);
  if (!u || !isUsablePhotoUrl(u)) return false;
  if (u.includes("/storage/v1/object/public/clinician-photos/")) return true;
  if (u.includes("ui-avatars.com/api")) return true;
  if (u.includes("drive.google.com/uc")) return true;
  if (u.includes("drive.usercontent.google.com/")) return true;
  try {
    const path = new URL(u).pathname;
    if (/\.(jpe?g|png|webp|gif)$/i.test(path)) return true;
  } catch {
    return false;
  }
  return false;
}

export function profilePhotoValidationError(url: string | null | undefined): string | null {
  if (!url?.trim()) return null;
  const normalized = normalizeProfilePhotoUrl(url);
  if (!normalized || !isUsablePhotoUrl(normalized)) return "Photo must be a full https:// link.";
  if (!isDirectProfilePhotoUrl(normalized)) {
    return "Use Upload photo in your dashboard, or paste a direct image link (.jpg/.png/.webp) or a Google Drive share link to the image file.";
  }
  return null;
}

/** Primary src for <img> — invalid URLs never hit the network. */
export function clinicianAvatarSrc(
  photoUrl: string | null | undefined,
  name: string | null,
  slug: string,
  size = 400,
): string {
  const normalized = normalizeProfilePhotoUrl(photoUrl);
  if (normalized && isDirectProfilePhotoUrl(normalized)) return normalized;
  return clinicianInitialsAvatarUrl(name, slug, size);
}
