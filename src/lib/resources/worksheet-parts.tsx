import type { ReactNode } from "react";

export function FillBlock({ lines = 3, className = "" }: { lines?: number; className?: string }) {
  return (
    <div
      className={`border rounded mt-2 ${className}`}
      style={{ borderColor: "var(--border)", minHeight: `${lines * 1.75}rem` }}
    />
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-sm font-semibold mt-6 mb-2 first:mt-0" style={{ color: "var(--text-primary)" }}>
      {children}
    </h2>
  );
}

export function Intro({ children }: { children: ReactNode }) {
  return (
    <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--text-secondary)" }}>
      {children}
    </p>
  );
}

export function GuidedQuestions({ items }: { items: { prompt: string; hint?: string; lines?: number }[] }) {
  return (
    <div className="space-y-5 text-sm" style={{ color: "var(--text-secondary)" }}>
      {items.map((item) => (
        <div key={item.prompt}>
          <p className="font-medium" style={{ color: "var(--text-primary)" }}>
            {item.prompt}
          </p>
          {item.hint && (
            <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
              {item.hint}
            </p>
          )}
          <FillBlock lines={item.lines ?? 2} />
        </div>
      ))}
    </div>
  );
}

export function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 text-sm" style={{ color: "var(--text-secondary)" }}>
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <span className="shrink-0">☐</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function RatingTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: number;
}) {
  return (
    <table className="w-full text-sm border-collapse mb-4" style={{ borderColor: "var(--border)" }}>
      <thead>
        <tr style={{ background: "var(--teal-50)" }}>
          {headers.map((h) => (
            <th key={h} className="border p-2 text-left">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }).map((_, i) => (
          <tr key={i}>
            {headers.map((h) => (
              <td key={h} className="border p-2 h-16 align-top" />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
