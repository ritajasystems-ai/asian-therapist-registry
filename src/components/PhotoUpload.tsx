"use client";
import { useRef, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

const MAX_BYTES = 5 * 1024 * 1024; // 5MB
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const AVATAR_SIZE = 120; // px — shown at this size everywhere (profile card uses 80px, scaled down)

function avatarFallback(): string {
  return "https://ui-avatars.com/api/?name=%3F&background=1B4F5C&color=ffffff&size=200&bold=true&rounded=true&format=png";
}

export default function PhotoUpload({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError("");
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError("Please upload a JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("Image must be under 5MB.");
      return;
    }

    setUploading(true);
    const sb = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    const { data: { user } } = await sb.auth.getUser();
    if (!user) {
      setError("You must be logged in to upload a photo.");
      setUploading(false);
      return;
    }

    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${user.id}/photo.${ext}`;

    const { error: uploadError } = await sb.storage
      .from("clinician-photos")
      .upload(path, file, { upsert: true, cacheControl: "3600" });

    if (uploadError) {
      setError(uploadError.message);
      setUploading(false);
      return;
    }

    const { data: pub } = sb.storage.from("clinician-photos").getPublicUrl(path);
    // Cache-bust so a replaced photo shows immediately instead of the old cached image
    onChange(`${pub.publicUrl}?v=${Date.now()}`);
    setUploading(false);
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <img
          src={value || avatarFallback()}
          alt="Profile photo preview"
          style={{
            width: AVATAR_SIZE, height: AVATAR_SIZE, borderRadius: "50%",
            objectFit: "cover", border: "2px solid var(--border)", flexShrink: 0,
            background: "var(--ground)",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            style={{ display: "none" }}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            style={{
              padding: "8px 16px", borderRadius: 8, fontSize: 13, fontWeight: 600,
              border: "1px solid var(--teal-700)", background: uploading ? "var(--border)" : "var(--teal-700)",
              color: "#fff", cursor: uploading ? "not-allowed" : "pointer", width: "fit-content",
            }}
          >
            {uploading ? "Uploading…" : value ? "Change photo" : "Upload photo"}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              style={{
                padding: "6px 0", background: "none", border: "none",
                fontSize: 12, color: "var(--text-muted)", cursor: "pointer", textAlign: "left",
              }}
            >
              Remove photo
            </button>
          )}
          <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}>
            JPG, PNG or WEBP · shown as a circular photo on your public profile
          </p>
        </div>
      </div>
      {error && <p style={{ fontSize: 12, color: "#E53E3E", marginTop: 8 }}>{error}</p>}
    </div>
  );
}
