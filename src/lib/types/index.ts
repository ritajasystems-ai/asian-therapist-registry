export type AccountType = 'patient' | 'clinician'

export type ClinicianType = 'psychologist' | 'psychiatrist' | 'counsellor' | 'other'

export type SubscriptionTier = 'free' | 'professional' | 'featured'

export type SessionFormat = 'online' | 'in_person' | 'phone'

export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'paused'

export type ReviewStatus = 'published' | 'flagged' | 'removed'

export interface Clinician {
  id: string
  user_id: string
  full_name: string
  slug: string
  clinician_type: ClinicianType
  bio: string
  country: string
  city: string
  ethnicity: string[]
  languages: string[]
  specialties: string[]
  therapy_types: string[]
  session_formats: SessionFormat[]
  fee_amount: number
  fee_currency: string
  accepting_patients: boolean
  subscription_tier: SubscriptionTier
  verification_status: VerificationStatus
  license_number: string | null
  years_experience: number | null
  avatar_url: string | null
  created_at: string
}

export interface Patient {
  id: string
  user_id: string
  full_name: string
  preferred_languages: string[]
  preferred_ethnicity: string | null
  presenting_issues: string[]
  preferred_format: SessionFormat | null
  created_at: string
}

export interface Review {
  id: string
  clinician_id: string
  patient_id: string
  rating: number
  body: string
  status: ReviewStatus
  created_at: string
}

export interface SearchFilters {
  query?: string
  country?: string
  city?: string
  ethnicity?: string[]
  languages?: string[]
  specialties?: string[]
  clinician_type?: ClinicianType[]
  session_formats?: SessionFormat[]
  accepting_patients?: boolean
  fee_min?: number
  fee_max?: number
  fee_currency?: string
  tier?: SubscriptionTier[]
}
