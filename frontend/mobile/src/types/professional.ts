export type Profession =
  | 'psychologist'
  | 'psychiatrist'
  | 'therapist'
  | 'counselor'
  | 'doctor';

export interface Professional {
  id: string;

  full_name: string;

  profession: Profession;

  qualifications: string | null;

  specialties: string[];

  experience_years: number | null;

  city: string;

  clinic_name: string | null;

  clinic_address?: string | null;

  consultation_fee: number | null;

  consultation_type: string[];

  languages?: string[];

  phone?: string | null;

  booking_url?: string | null;

  verified: boolean;

  is_demo: boolean;
}