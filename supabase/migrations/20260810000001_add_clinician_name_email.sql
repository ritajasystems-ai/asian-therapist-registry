-- Add full_name and email to clinicians table
-- These are referenced throughout the codebase but were missing from schema
ALTER TABLE public.clinicians
  ADD COLUMN IF NOT EXISTS full_name text,
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS rating numeric(3,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS review_count int DEFAULT 0;

-- Create index for search
CREATE INDEX IF NOT EXISTS clinicians_full_name_idx ON public.clinicians (full_name);
