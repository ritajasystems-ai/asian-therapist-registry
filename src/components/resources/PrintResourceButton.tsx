"use client";

export default function PrintResourceButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="px-5 py-2.5 rounded-lg text-sm font-medium text-white"
      style={{ background: "var(--teal-700)" }}
    >
      Print / save as PDF
    </button>
  );
}
