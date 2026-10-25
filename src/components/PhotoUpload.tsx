"use client";
import { useRef, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";

const MAX_BYTES = 5 * 1024 * 1024; // 5MB
const AVATAR_SIZE = 120;

function avatarFallback(): string {
  return "https://ui-avatars.com/api/?name=%3F&background=1B4F5C&color=ffffff&size=200&bold=true&rounded=true&format=png";
}

export default function PhotoUpload({ value, onChange }: { value: string; onChange: (url: string) => void }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError("");
    if (file.size > MAX_BYTES) {
      setError("Image must be under 5MB.");
      return;
    }

    setUploading(true);
    try {
      const sb = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      );
      const { data: { session } } = await sb.auth.getSession();
      if (!session?.access_token) {
        setError("You must be logged in to upload a photo.");
        return;
      }

      const body = new FormData();
      body.append("file", file);

      const res = await fetch("/api/clinician/photo", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
        body,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Upload failed — please try again.");
        return;
      }
      if (typeof data.photo_url === "string") {
        onChange(data.photo_url);
      }
    } finally {
      setUploading(false);
    }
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
            accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.jpg,.jpeg,.png,.webp"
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
            JPG, PNG, WebP, or iPhone photo · saved to your public listing automatically
          </p>
        </div>
      </div>
      {error && <p style={{ fontSize: 12, color: "#E53E3E", marginTop: 8 }}>{error}</p>}
    </div>
  );
}
