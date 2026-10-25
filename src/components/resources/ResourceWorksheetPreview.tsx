"use client";

type Props = {
  title: string;
  categoryLabel: string;
  pageCount: number;
  /** Stable seed for line widths (usually slug). */
  seed: string;
  compact?: boolean;
  /** detail = GoodTherapy-style large thumb on resource page */
  variant?: "compact" | "detail";
  onClick?: () => void;
};

function lineWidth(seed: string, index: number): string {
  let h = 0;
  const s = `${seed}-${index}`;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  const pct = 55 + (h % 40);
  return `${pct}%`;
}

/** GoodTherapy-style document thumbnail — CSS only, no per-slug image assets. */
export default function ResourceWorksheetPreview({
  title,
  categoryLabel,
  pageCount,
  seed,
  compact,
  variant = compact ? "compact" : "detail",
  onClick,
}: Props) {
  const lines = variant === "compact" ? 5 : variant === "detail" ? 12 : 8;
  const widthClass =
    variant === "detail" ? "w-full max-w-[280px]" : variant === "compact" ? "w-full max-w-[140px]" : "w-[160px]";
  const interactive = Boolean(onClick);
  const Wrapper = interactive ? "button" : "div";
  return (
    <Wrapper
      type={interactive ? "button" : undefined}
      onClick={onClick}
      className={`rounded-lg border overflow-hidden shrink-0 text-left ${widthClass} ${interactive ? "cursor-pointer transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2" : ""}`}
      style={{
        borderColor: "var(--border)",
        background: "white",
        boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
      }}
      aria-label={interactive ? `Preview worksheet: ${title}` : undefined}
    >
      <div className="px-2.5 py-2 border-b" style={{ borderColor: "var(--border)", background: "var(--teal-50)" }}>
        <div className="text-[9px] font-medium truncate" style={{ color: "var(--teal-800)" }}>
          AsianTherapist
        </div>
        <div className="text-[8px] truncate" style={{ color: "var(--text-muted)" }}>
          {categoryLabel}
        </div>
      </div>
      <div className="px-2.5 py-2">
        <div
          className="text-[9px] font-medium leading-tight mb-2 line-clamp-2"
          style={{ color: "var(--text-primary)" }}
        >
          {title}
        </div>
        {Array.from({ length: lines }, (_, i) => (
          <div
            key={i}
            className="h-1.5 rounded-full mb-1.5"
            style={{ width: lineWidth(seed, i), background: "var(--ground)" }}
          />
        ))}
        <div className="text-[7px] mt-1" style={{ color: "var(--text-muted)" }}>
          {pageCount} pg · {interactive ? "Tap to preview" : "Print / PDF / Word"}
        </div>
      </div>
    </Wrapper>
  );
}
