-- inquiries table
create table if not exists public.inquiries (
  id uuid primary key default uuid_generate_v4(),
  clinician_id uuid not null references public.clinicians(id) on delete cascade,
  patient_name text not null,
  patient_email text not null,
  topic text,
  message text not null,
  session_format text default 'online',
  status text not null default 'new', -- new | viewed | replied | closed
  viewed_at timestamptz,
  replied_at timestamptz,
  review_requested_at timestamptz,
  created_at timestamptz default now()
);
create index on public.inquiries (clinician_id, status);
create index on public.inquiries (created_at desc);

-- messages table (thread replies)
create table if not exists public.inquiry_messages (
  id uuid primary key default uuid_generate_v4(),
  inquiry_id uuid not null references public.inquiries(id) on delete cascade,
  sender text not null, -- 'patient' | 'clinician'
  body text not null,
  created_at timestamptz default now()
);
create index on public.inquiry_messages (inquiry_id, created_at);

-- reviews table
create table if not exists public.reviews (
  id uuid primary key default uuid_generate_v4(),
  inquiry_id uuid references public.inquiries(id) on delete set null,
  clinician_id uuid not null references public.clinicians(id) on delete cascade,
  patient_name text not null,
  rating integer not null check (rating between 1 and 5),
  body text,
  status text not null default 'pending', -- pending | published | rejected
  moderated_at timestamptz,
  created_at timestamptz default now()
);
create index on public.reviews (clinician_id, status);
