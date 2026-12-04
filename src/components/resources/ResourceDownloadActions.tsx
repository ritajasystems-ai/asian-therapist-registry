"use client";

import Link from "next/link";
import { useResourcePreview } from "@/components/resources/ResourcePreviewProvider";

type Props = {
  slug: string;
  canDownload: boolean;
  isLoggedIn: boolean;
  pdfPath?: string;
  docxPath?: string;
};

const btnBase =
  "px-5 py-2.5 rounded-lg text-sm font-medium no-underline border inline-flex items-center gap-2 cursor-pointer";

export default function ResourceDownloadActions({
  slug,
  canDownload,
  isLoggedIn,
  pdfPath,
  docxPath,
}: Props) {
  const { openPreview, openDownloadGate } = useResourcePreview();
  const next = encodeURIComponent(`/resources/${slug}`);
  const signupHref = `/signup/clinician?next=${next}`;
  const loginHref = `/login/patient?next=${next}`;

  if (!canDownload) {
    return (
      <div className="resource-no-print w-full space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={openPreview}
            className="px-5 py-2.5 rounded-lg text-sm font-medium border cursor-pointer"
            style={{ borderColor: "var(--link)", color: "var(--link)", background: "var(--surface)" }}
          >
            View full preview
          </button>
        </div>

        <div
          className="rounded-2xl border p-5 md:p-6"
          style={{ borderColor: "var(--border)", background: "var(--surface)" }}
        >
          <h2 className="font-serif text-xl font-normal mt-0 mb-2" style={{ color: "var(--teal-800)" }}>
            Free worksheet downloads
          </h2>
          <p className="text-sm mb-4 m-0" style={{ color: "var(--text-secondary)" }}>
            Preview the worksheet above. To print or save, create a free clinician account — no listing fee required.
          </p>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <button
              type="button"
              onClick={openDownloadGate}
              className="px-5 py-2.5 rounded-lg text-sm font-medium text-white border-0 cursor-pointer"
              style={{ background: "var(--link)" }}
            >
              Print / save as PDF
            </button>
            <button
              type="button"
              onClick={openDownloadGate}
              className={btnBase}
              style={{ borderColor: "var(--border)", color: "var(--link)", background: "var(--ground)" }}
            >
              Download PDF
            </button>
            <button
              type="button"
              onClick={openDownloadGate}
              className={btnBase}
              style={{ borderColor: "var(--border)", color: "var(--link)", background: "var(--ground)" }}
            >
              Download Word
            </button>
          </div>
          <p className="text-xs m-0" style={{ color: "var(--text-muted)" }}>
            {isLoggedIn ? (
              <>
                Patient account?{" "}
                <Link href={signupHref} className="underline" style={{ color: "var(--link)" }}>
                  Register as a clinician
                </Link>
              </>
            ) : (
              <>
                <Link href={signupHref} className="underline font-medium" style={{ color: "var(--saffron)" }}>
                  Create free clinician account
                </Link>
                {" · "}
                <Link href={loginHref} className="underline" style={{ color: "var(--link)" }}>
                  Sign in
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="resource-no-print flex flex-wrap items-center gap-3 w-full">
      <button
        type="button"
        onClick={() => window.print()}
        className="px-5 py-2.5 rounded-lg text-sm font-medium text-white border-0 cursor-pointer"
        style={{ background: "var(--link)" }}
      >
        Print / save as PDF
      </button>
      {pdfPath ? (
        <a
          href={pdfPath}
          download
          className={btnBase}
          style={{ borderColor: "var(--border)", color: "var(--link)", background: "var(--surface)" }}
        >
          Download PDF
        </a>
      ) : (
        <button
          type="button"
          onClick={() => window.print()}
          className={`${btnBase} opacity-90`}
          style={{ borderColor: "var(--border)", color: "var(--text-muted)", background: "var(--surface)" }}
          title="Use Print / save as PDF until the branded PDF is published"
        >
          PDF (use print for now)
        </button>
      )}
      {docxPath ? (
        <a
          href={docxPath}
          download
          className={btnBase}
          style={{ borderColor: "var(--border)", color: "var(--link)", background: "var(--surface)" }}
        >
          Download Word
        </a>
      ) : (
        <span
          className={`${btnBase} opacity-70 cursor-default`}
          style={{ borderColor: "var(--border)", color: "var(--text-muted)", background: "var(--surface)" }}
          title="Editable Word file coming soon"
        >
          Word (.docx) — coming soon
        </span>
      )}
    </div>
  );
}
