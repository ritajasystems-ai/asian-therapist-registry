import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
};

/** Forces print/PDF-style white paper + light-theme tokens (works in dark mode UI). */
export function ResourceWorksheetSheet({ children, className = "" }: Props) {
  return <div className={`resource-worksheet-sheet ${className}`.trim()}>{children}</div>;
}

/** Gray backdrop + centered paper (modal / inline viewer). */
export function ResourceWorksheetViewer({ children, className = "" }: Props) {
  return (
    <div className={`resource-worksheet-viewer p-4 sm:p-6 ${className}`.trim()}>
      <ResourceWorksheetSheet className="resource-worksheet-paper mx-auto max-w-[42rem] p-6 md:p-8">
        {children}
      </ResourceWorksheetSheet>
    </div>
  );
}
