"use client";

import Link from "next/link";
import { ResourceWorksheetViewer } from "@/components/resources/ResourceWorksheetSheet";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type PreviewContextValue = {
  openPreview: () => void;
  openDownloadGate: () => void;
};

const PreviewContext = createContext<PreviewContextValue | null>(null);

export function useResourcePreview() {
  const ctx = useContext(PreviewContext);
  if (!ctx) {
    return { openPreview: () => {}, openDownloadGate: () => {} };
  }
  return ctx;
}

type ProviderProps = {
  slug: string;
  title: string;
  canDownload: boolean;
  previewEnabled: boolean;
  previewContent: ReactNode;
  children: ReactNode;
};

function useModalLock(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
}

export function ResourcePreviewProvider({
  slug,
  title,
  canDownload,
  previewEnabled,
  previewContent,
  children,
}: ProviderProps) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);
  const signupHref = `/signup/clinician?next=${encodeURIComponent(`/resources/${slug}`)}`;
  const loginHref = `/login/patient?next=${encodeURIComponent(`/resources/${slug}`)}`;

  const openPreview = useCallback(() => {
    if (canDownload) {
      document.getElementById("resource-print-area")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (previewEnabled) setPreviewOpen(true);
  }, [canDownload, previewEnabled]);

  const openDownloadGate = useCallback(() => {
    if (canDownload) return;
    if (previewEnabled) setDownloadOpen(true);
  }, [canDownload, previewEnabled]);

  useModalLock(previewOpen, () => setPreviewOpen(false));
  useModalLock(downloadOpen, () => setDownloadOpen(false));

  const modalShell = (id: string, label: string, onClose: () => void, body: ReactNode, footer: ReactNode) => (
    <div
      className="resource-no-print fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={id}
    >
      <button
        type="button"
        className="absolute inset-0 border-0 cursor-default"
        style={{ background: "rgba(0,0,0,0.55)" }}
        aria-label="Close"
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border shadow-xl overflow-hidden"
        style={{ borderColor: "var(--border)", background: "var(--surface)" }}
      >
        <div
          className="flex items-start justify-between gap-3 px-5 py-4 border-b shrink-0"
          style={{ borderColor: "var(--border)", background: "var(--teal-50)" }}
        >
          <div className="min-w-0">
            <p className="text-xs m-0 mb-1" style={{ color: "var(--teal-800)" }}>
              {label}
            </p>
            <h2 id={id} className="font-serif text-lg font-normal m-0" style={{ color: "var(--text-primary)" }}>
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 w-9 h-9 rounded-lg border text-lg leading-none cursor-pointer"
            style={{ borderColor: "var(--border)", color: "var(--text-muted)", background: "var(--surface)" }}
            aria-label="Close"
          >
            ×
          </button>
        </div>
        {body}
        {footer}
      </div>
    </div>
  );

  return (
    <PreviewContext.Provider value={{ openPreview, openDownloadGate }}>
      {children}

      {previewOpen &&
        previewEnabled &&
        modalShell(
          "resource-preview-title",
          "Worksheet preview",
          () => setPreviewOpen(false),
          <div className="overflow-y-auto flex-1 resource-guest-read">
            <ResourceWorksheetViewer>{previewContent}</ResourceWorksheetViewer>
          </div>,
          <div
            className="shrink-0 px-5 py-4 border-t flex flex-wrap gap-2 justify-end"
            style={{ borderColor: "var(--border)", background: "var(--ground)" }}
          >
            <button
              type="button"
              onClick={() => {
                setPreviewOpen(false);
                setDownloadOpen(true);
              }}
              className="px-5 py-2.5 rounded-lg text-sm font-medium text-white border-0 cursor-pointer"
              style={{ background: "var(--saffron)" }}
            >
              Print or download →
            </button>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="px-5 py-2.5 rounded-lg text-sm font-medium border cursor-pointer"
              style={{ borderColor: "var(--border)", color: "var(--link)", background: "var(--surface)" }}
            >
              Close
            </button>
          </div>,
        )}

      {downloadOpen &&
        previewEnabled &&
        modalShell(
          "resource-download-title",
          "Free worksheet download",
          () => setDownloadOpen(false),
          <div className="px-5 py-6 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            <p className="mt-0">
              Create a <strong>free clinician account</strong> to open the full worksheet, print, save as PDF, or
              download Word for use in your practice.
            </p>
            <p className="text-xs mb-0" style={{ color: "var(--text-muted)" }}>
              Formats: Print / PDF / Word · No listing fee required to access the library.
            </p>
          </div>,
          <div
            className="shrink-0 px-5 py-4 border-t flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between"
            style={{ borderColor: "var(--border)", background: "var(--ground)" }}
          >
            <Link href={loginHref} className="text-xs underline" style={{ color: "var(--link)" }}>
              Already registered? Sign in
            </Link>
            <div className="flex flex-wrap gap-2">
              <Link
                href={signupHref}
                className="inline-block px-5 py-2.5 rounded-lg text-sm font-medium text-white no-underline text-center"
                style={{ background: "var(--saffron)" }}
              >
                Create free clinician account
              </Link>
              <button
                type="button"
                onClick={() => setDownloadOpen(false)}
                className="px-5 py-2.5 rounded-lg text-sm font-medium border cursor-pointer"
                style={{ borderColor: "var(--border)", color: "var(--link)", background: "var(--surface)" }}
              >
                Close
              </button>
            </div>
          </div>,
        )}
    </PreviewContext.Provider>
  );
}
