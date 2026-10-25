export type ResourceCategory =
  | "anxiety"
  | "depression"
  | "cbt"
  | "ocd"
  | "phobia"
  | "dbt"
  | "mindfulness"
  | "family-culture"
  | "parenting"
  | "guides"
  | "safety"
  | "trauma"
  | "practice-ops";

export type ResourceTier = "clinical" | "practice";

export type ResourceAsset = {
  slug: string;
  title: string;
  excerpt: string;
  category: ResourceCategory;
  tier: ResourceTier;
  audience: "client" | "clinician" | "both";
  pageCount: number;
  languages: string[];
  updatedAt: string;
  pdfPath?: string;
  docxPath?: string;
  /** When true, logged-out visitors can read the full on-screen worksheet (downloads still need account). */
  publicFullView?: boolean;
  /** Branded file published under public/resources/files */
  hasStaticPdf?: boolean;
  hasStaticDocx?: boolean;
  relatedSlugs?: string[];
  requiresAuthToView?: boolean;
  requiresClinicianLogin?: boolean;
  tags: string[];
};
