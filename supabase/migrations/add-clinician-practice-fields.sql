-- Add practice detail fields collected in signup Step 3
ALTER TABLE public.clinicians
  ADD COLUMN IF NOT EXISTS degree text,
  ADD COLUMN IF NOT EXISTS bio text,
  ADD COLUMN IF NOT EXISTS affiliation text,
  ADD COLUMN IF NOT EXISTS countries_served text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS serve_global boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS availability_days text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS availability_from text DEFAULT '09:00',
  ADD COLUMN IF NOT EXISTS availability_to text DEFAULT '17:00',
  ADD COLUMN IF NOT EXISTS booking_methods text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS contact_email text,
  ADD COLUMN IF NOT EXISTS contact_phone text,
  ADD COLUMN IF NOT EXISTS contact_whatsapp text;
