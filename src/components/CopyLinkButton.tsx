"use client";
import { useState } from "react";

export default function CopyLinkButton({ slug }: { slug: string | null }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    const url = `https://asiantherapist.app/therapists/${slug}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    } else {
      // Fallback for older browsers
      const el = document.createElement("input");
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <button
      onClick={handleCopy}
      style={{ fontSize: 12, color: "#2E7D8E", background: "none", border: "none", cursor: "pointer", padding: 0 }}
    >
      {copied ? "Copied!" : "Copy link"}
    </button>
  );
}
