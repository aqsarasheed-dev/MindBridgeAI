-- For the user's EXISTING public.professionals schema.
-- Run only in the independent development Supabase project.
-- These are entirely fictional software-testing profiles, not healthcare providers.

begin;

-- Keep RLS enabled. Do not drop or recreate existing tables or policies.
alter table public.professionals enable row level security;

-- Keep the existing working read policy for the agent. Add a read-only
-- authenticated demo policy only if this named policy is not present.
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'professionals'
      and policyname = 'Mobile read demonstration profiles'
  ) then
    create policy "Mobile read demonstration profiles"
      on public.professionals for select to authenticated
      using (is_demo = true);
  end if;
end
$$;

-- Preserve existing privileges and enable authenticated demo reads.
grant select on table public.professionals to authenticated;

-- Seed only missing demo profiles. Existing records and IDs are preserved.
insert into public.professionals (
  full_name, profession, qualifications, specialties, experience_years,
  city, clinic_name, consultation_fee, consultation_type, languages, verified, is_demo
)
select
  seed.full_name, seed.profession, seed.qualifications, seed.specialties,
  seed.experience_years, seed.city, seed.clinic_name, seed.consultation_fee,
  seed.consultation_type, seed.languages, false, true
from (
  values
    ('Demo Psychologist A', 'psychologist', 'Example MS Clinical Psychology',
     array['Anxiety', 'Stress', 'Depression'], 5, 'Lahore',
     'Demonstration Wellness Clinic', 2500, array['online', 'in_person'], array['English', 'Urdu']),
    ('Demo Psychiatrist B', 'psychiatrist', 'Example MBBS, FCPS Psychiatry',
     array['Mental Health Assessment'], 8, 'Lahore',
     'Demonstration Psychiatry Clinic', 3500, array['online', 'in_person'], array['English', 'Urdu']),
    ('Demo Therapist C', 'therapist', 'Example Counseling Qualification',
     array['Stress', 'Emotional Support'], 4, 'Lahore',
     'Demonstration Therapy Center', 2000, array['online', 'in_person'], array['English', 'Urdu'])
) as seed(full_name, profession, qualifications, specialties, experience_years,
          city, clinic_name, consultation_fee, consultation_type, languages)
where not exists (
  select 1 from public.professionals as p
  where p.is_demo = true
    and lower(p.full_name) = lower(seed.full_name)
    and lower(p.city) = lower(seed.city)
    and p.profession = seed.profession
);

commit;

-- Verify. This SQL Editor query is not an RLS test for mobile users.
select id, full_name, profession, city, consultation_fee, is_demo, verified
from public.professionals where is_demo = true order by consultation_fee;

-- Inspect all existing policies, including any previously created ones.
select policyname, roles, cmd, qual, with_check
from pg_policies where schemaname = 'public' and tablename = 'professionals';
