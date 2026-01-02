-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (extends auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  phone text,
  location text,
  linkedin_url text,
  github_url text,
  website_url text,
  summary text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Work experiences table
create table public.work_experiences (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  company_name text not null,
  position_title text not null,
  location text,
  start_date date not null,
  end_date date,
  is_current boolean default false,
  description text,
  achievements jsonb default '[]'::jsonb, -- Array of achievement strings
  technologies jsonb default '[]'::jsonb, -- Array of technology strings
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Education table
create table public.education (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  institution_name text not null,
  degree text not null,
  field_of_study text,
  location text,
  start_date date not null,
  end_date date,
  is_current boolean default false,
  grade text,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Skills table
create table public.skills (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  category text, -- e.g., "Programming Languages", "Frameworks", "Tools", etc.
  proficiency_level text, -- e.g., "Beginner", "Intermediate", "Advanced", "Expert"
  years_of_experience integer,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, name)
);

-- CVs table
create table public.cvs (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null, -- e.g., "Data Scientist - Company A"
  position_title text not null,
  company_name text,
  job_description text,
  status text default 'draft', -- draft, in_progress, completed
  match_score decimal(5,2), -- Overall match score (0-100)
  template_id text, -- Reference to selected template
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Job descriptions analysis table
create table public.job_analyses (
  id uuid default uuid_generate_v4() primary key,
  cv_id uuid references public.cvs(id) on delete cascade not null unique,
  required_skills jsonb default '[]'::jsonb, -- Array of required skills extracted from JD
  preferred_skills jsonb default '[]'::jsonb, -- Array of preferred skills
  required_experiences jsonb default '[]'::jsonb, -- Array of experience requirements
  key_responsibilities jsonb default '[]'::jsonb, -- Array of key responsibilities
  education_requirements text,
  years_experience_required integer,
  analysis_summary text, -- AI-generated summary of the job
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Match scores and recommendations table
create table public.match_recommendations (
  id uuid default uuid_generate_v4() primary key,
  cv_id uuid references public.cvs(id) on delete cascade not null unique,
  overall_score decimal(5,2) not null, -- 0-100
  skills_match_score decimal(5,2), -- 0-100
  experience_match_score decimal(5,2), -- 0-100
  education_match_score decimal(5,2), -- 0-100
  missing_skills jsonb default '[]'::jsonb, -- Skills user doesn't have but job requires
  matching_skills jsonb default '[]'::jsonb, -- Skills user has that match
  gaps jsonb default '[]'::jsonb, -- Array of gap objects with descriptions
  recommendations jsonb default '[]'::jsonb, -- Array of recommendation objects
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- CV sections table (which experiences, education, skills to include in each CV)
create table public.cv_sections (
  id uuid default uuid_generate_v4() primary key,
  cv_id uuid references public.cvs(id) on delete cascade not null,
  section_type text not null, -- 'summary', 'experience', 'education', 'skill', 'custom'
  section_order integer not null,

  -- References to profile data
  work_experience_id uuid references public.work_experiences(id) on delete set null,
  education_id uuid references public.education(id) on delete set null,
  skill_id uuid references public.skills(id) on delete set null,

  -- Customized content for this CV (AI-generated or user-edited)
  custom_title text,
  custom_content text,
  custom_data jsonb, -- For flexible structured data

  is_visible boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Indexes for better query performance
create index work_experiences_user_id_idx on public.work_experiences(user_id);
create index education_user_id_idx on public.education(user_id);
create index skills_user_id_idx on public.skills(user_id);
create index cvs_user_id_idx on public.cvs(user_id);
create index cv_sections_cv_id_idx on public.cv_sections(cv_id);

-- Row Level Security (RLS) Policies
alter table public.profiles enable row level security;
alter table public.work_experiences enable row level security;
alter table public.education enable row level security;
alter table public.skills enable row level security;
alter table public.cvs enable row level security;
alter table public.job_analyses enable row level security;
alter table public.match_recommendations enable row level security;
alter table public.cv_sections enable row level security;

-- Profiles policies
create policy "Users can view their own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Work experiences policies
create policy "Users can view their own work experiences"
  on public.work_experiences for select
  using (auth.uid() = user_id);

create policy "Users can insert their own work experiences"
  on public.work_experiences for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own work experiences"
  on public.work_experiences for update
  using (auth.uid() = user_id);

create policy "Users can delete their own work experiences"
  on public.work_experiences for delete
  using (auth.uid() = user_id);

-- Education policies
create policy "Users can view their own education"
  on public.education for select
  using (auth.uid() = user_id);

create policy "Users can insert their own education"
  on public.education for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own education"
  on public.education for update
  using (auth.uid() = user_id);

create policy "Users can delete their own education"
  on public.education for delete
  using (auth.uid() = user_id);

-- Skills policies
create policy "Users can view their own skills"
  on public.skills for select
  using (auth.uid() = user_id);

create policy "Users can insert their own skills"
  on public.skills for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own skills"
  on public.skills for update
  using (auth.uid() = user_id);

create policy "Users can delete their own skills"
  on public.skills for delete
  using (auth.uid() = user_id);

-- CVs policies
create policy "Users can view their own CVs"
  on public.cvs for select
  using (auth.uid() = user_id);

create policy "Users can insert their own CVs"
  on public.cvs for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own CVs"
  on public.cvs for update
  using (auth.uid() = user_id);

create policy "Users can delete their own CVs"
  on public.cvs for delete
  using (auth.uid() = user_id);

-- Job analyses policies
create policy "Users can view job analyses for their CVs"
  on public.job_analyses for select
  using (exists (
    select 1 from public.cvs
    where cvs.id = job_analyses.cv_id
    and cvs.user_id = auth.uid()
  ));

create policy "Users can insert job analyses for their CVs"
  on public.job_analyses for insert
  with check (exists (
    select 1 from public.cvs
    where cvs.id = job_analyses.cv_id
    and cvs.user_id = auth.uid()
  ));

create policy "Users can update job analyses for their CVs"
  on public.job_analyses for update
  using (exists (
    select 1 from public.cvs
    where cvs.id = job_analyses.cv_id
    and cvs.user_id = auth.uid()
  ));

create policy "Users can delete job analyses for their CVs"
  on public.job_analyses for delete
  using (exists (
    select 1 from public.cvs
    where cvs.id = job_analyses.cv_id
    and cvs.user_id = auth.uid()
  ));

-- Match recommendations policies
create policy "Users can view match recommendations for their CVs"
  on public.match_recommendations for select
  using (exists (
    select 1 from public.cvs
    where cvs.id = match_recommendations.cv_id
    and cvs.user_id = auth.uid()
  ));

create policy "Users can insert match recommendations for their CVs"
  on public.match_recommendations for insert
  with check (exists (
    select 1 from public.cvs
    where cvs.id = match_recommendations.cv_id
    and cvs.user_id = auth.uid()
  ));

create policy "Users can update match recommendations for their CVs"
  on public.match_recommendations for update
  using (exists (
    select 1 from public.cvs
    where cvs.id = match_recommendations.cv_id
    and cvs.user_id = auth.uid()
  ));

create policy "Users can delete match recommendations for their CVs"
  on public.match_recommendations for delete
  using (exists (
    select 1 from public.cvs
    where cvs.id = match_recommendations.cv_id
    and cvs.user_id = auth.uid()
  ));

-- CV sections policies
create policy "Users can view CV sections for their CVs"
  on public.cv_sections for select
  using (exists (
    select 1 from public.cvs
    where cvs.id = cv_sections.cv_id
    and cvs.user_id = auth.uid()
  ));

create policy "Users can insert CV sections for their CVs"
  on public.cv_sections for insert
  with check (exists (
    select 1 from public.cvs
    where cvs.id = cv_sections.cv_id
    and cvs.user_id = auth.uid()
  ));

create policy "Users can update CV sections for their CVs"
  on public.cv_sections for update
  using (exists (
    select 1 from public.cvs
    where cvs.id = cv_sections.cv_id
    and cvs.user_id = auth.uid()
  ));

create policy "Users can delete CV sections for their CVs"
  on public.cv_sections for delete
  using (exists (
    select 1 from public.cvs
    where cvs.id = cv_sections.cv_id
    and cvs.user_id = auth.uid()
  ));

-- Function to handle updated_at timestamp
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Triggers for updated_at
create trigger set_updated_at before update on public.profiles
  for each row execute function public.handle_updated_at();

create trigger set_updated_at before update on public.work_experiences
  for each row execute function public.handle_updated_at();

create trigger set_updated_at before update on public.education
  for each row execute function public.handle_updated_at();

create trigger set_updated_at before update on public.skills
  for each row execute function public.handle_updated_at();

create trigger set_updated_at before update on public.cvs
  for each row execute function public.handle_updated_at();

create trigger set_updated_at before update on public.job_analyses
  for each row execute function public.handle_updated_at();

create trigger set_updated_at before update on public.match_recommendations
  for each row execute function public.handle_updated_at();

create trigger set_updated_at before update on public.cv_sections
  for each row execute function public.handle_updated_at();

-- Function to create profile on user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create profile when user signs up
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
