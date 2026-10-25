import type { ResourceAsset } from "@/lib/resources/manifest-types";

/** Static PDF/DOCX in public/resources/files — until published, use Print / save as PDF. */
export function withDownloadPaths(partial: ResourceAsset): ResourceAsset {
  const hasStaticPdf = partial.hasStaticPdf ?? false;
  const hasStaticDocx = partial.hasStaticDocx ?? false;
  return {
    ...partial,
    hasStaticPdf,
    hasStaticDocx,
    pdfPath: hasStaticPdf
      ? (partial.pdfPath ?? `/resources/files/${partial.slug}.pdf`)
      : undefined,
    docxPath: hasStaticDocx
      ? (partial.docxPath ?? `/resources/files/${partial.slug}.docx`)
      : undefined,
  };
}
