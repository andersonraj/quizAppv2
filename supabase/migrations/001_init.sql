-- Enable required extensions
create extension if not exists "pgcrypto";

-- Core tables
create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table if not exists public.trades (
  id uuid primary key default gen_random_uuid(),
  department_id uuid not null references public.departments(id) on delete cascade,
  name text not null,
  slug text not null unique,
  created_at timestamp with time zone not null default now(),
  unique (department_id, name)
);

create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  trade_id uuid not null references public.trades(id) on delete cascade,
  name text not null,
  order_index integer not null default 0,
  created_at timestamp with time zone not null default now(),
  unique (trade_id, name)
);

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('student', 'teacher', 'admin')),
  first_name text not null,
  last_name text not null,
  email text not null,
  is_disabled boolean not null default false,
  created_at timestamp with time zone not null default now()
);

create table if not exists public.student_profiles (
  user_id uuid primary key references public.profiles(user_id) on delete cascade,
  student_number text not null unique,
  department_id uuid not null references public.departments(id),
  trade_id uuid not null references public.trades(id),
  created_at timestamp with time zone not null default now()
);

create table if not exists public.teacher_trade_access (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(user_id) on delete cascade,
  trade_id uuid not null references public.trades(id) on delete cascade,
  created_at timestamp with time zone not null default now(),
  unique (teacher_id, trade_id)
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  trade_id uuid not null references public.trades(id) on delete cascade,
  unit_id uuid not null references public.units(id) on delete cascade,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  question_text text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_option text not null check (correct_option in ('A', 'B', 'C', 'D')),
  explanation text,
  is_active boolean not null default true,
  created_by uuid not null references public.profiles(user_id),
  created_at timestamp with time zone not null default now()
);

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  trade_id uuid not null references public.trades(id) on delete cascade,
  created_by uuid not null references public.profiles(user_id),
  name text,
  code text not null unique,
  settings jsonb not null default '{}'::jsonb,
  starts_at timestamp with time zone,
  ends_at timestamp with time zone,
  attempts_allowed integer not null default 1,
  is_active boolean not null default true,
  created_at timestamp with time zone not null default now()
);

create table if not exists public.quiz_units (
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  unit_id uuid not null references public.units(id) on delete cascade,
  primary key (quiz_id, unit_id)
);

create table if not exists public.quiz_questions (
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  primary key (quiz_id, question_id)
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid references public.quizzes(id) on delete set null,
  student_id uuid not null references public.profiles(user_id) on delete cascade,
  trade_id uuid not null references public.trades(id),
  unit_id uuid references public.units(id),
  started_at timestamp with time zone not null default now(),
  submitted_at timestamp with time zone,
  score integer,
  total integer not null default 0,
  time_taken_seconds integer,
  mode text not null check (mode in ('code', 'practice')),
  settings jsonb not null default '{}'::jsonb
);

create table if not exists public.attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_option text check (selected_option in ('A', 'B', 'C', 'D')),
  is_correct boolean,
  question_order integer not null default 0,
  created_at timestamp with time zone not null default now()
);

-- Helper functions
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.user_id = auth.uid() and p.role = 'admin'
  );
$$;

create or replace function public.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.user_id = auth.uid() and p.role = 'teacher'
  );
$$;

create or replace function public.is_student()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.user_id = auth.uid() and p.role = 'student'
  );
$$;

-- Enable RLS
alter table public.departments enable row level security;
alter table public.trades enable row level security;
alter table public.units enable row level security;
alter table public.profiles enable row level security;
alter table public.student_profiles enable row level security;
alter table public.teacher_trade_access enable row level security;
alter table public.questions enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_units enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.attempts enable row level security;
alter table public.attempt_answers enable row level security;

-- Public read for master data
create policy "Departments readable by anyone" on public.departments
  for select using (true);
create policy "Departments admin write" on public.departments
  for all using (public.is_admin()) with check (public.is_admin());
create policy "Trades readable by anyone" on public.trades
  for select using (true);
create policy "Trades admin write" on public.trades
  for all using (public.is_admin()) with check (public.is_admin());
create policy "Units readable by anyone" on public.units
  for select using (true);
create policy "Units admin write" on public.units
  for all using (public.is_admin()) with check (public.is_admin());

-- Profiles
create policy "Profiles self read" on public.profiles
  for select using (auth.uid() = user_id or public.is_admin());
create policy "Profiles teacher read students" on public.profiles
  for select using (
    public.is_teacher()
    and exists (
      select 1
      from public.student_profiles s
      join public.teacher_trade_access t on t.trade_id = s.trade_id
      where s.user_id = profiles.user_id
        and t.teacher_id = auth.uid()
    )
  );
create policy "Profiles insert" on public.profiles
  for insert with check (auth.uid() = user_id or public.is_admin());
create policy "Profiles self update" on public.profiles
  for update using (auth.uid() = user_id or public.is_admin());

-- Student profiles
create policy "Student profiles read" on public.student_profiles
  for select using (
    auth.uid() = user_id
    or public.is_admin()
    or (
      public.is_teacher()
      and exists (
        select 1 from public.teacher_trade_access t
        where t.teacher_id = auth.uid()
          and t.trade_id = student_profiles.trade_id
      )
    )
  );
create policy "Student profiles insert" on public.student_profiles
  for insert with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.profiles p
      where p.user_id = auth.uid() and p.role = 'student'
    )
  );
create policy "Student profiles update" on public.student_profiles
  for update using (public.is_admin());

-- Teacher trade access
create policy "Teacher access read" on public.teacher_trade_access
  for select using (public.is_admin() or auth.uid() = teacher_id);
create policy "Teacher access write" on public.teacher_trade_access
  for all using (public.is_admin()) with check (public.is_admin());

-- Questions
create policy "Questions select" on public.questions
  for select using (
    public.is_admin()
    or (
      public.is_teacher()
      and exists (
        select 1 from public.teacher_trade_access t
        where t.teacher_id = auth.uid()
          and t.trade_id = questions.trade_id
      )
    )
    or (
      public.is_student()
      and questions.is_active = true
      and questions.trade_id = (
        select s.trade_id from public.student_profiles s
        where s.user_id = auth.uid()
      )
    )
  );
create policy "Questions write" on public.questions
  for all using (
    public.is_admin()
    or (
      public.is_teacher()
      and exists (
        select 1 from public.teacher_trade_access t
        where t.teacher_id = auth.uid()
          and t.trade_id = questions.trade_id
      )
    )
  )
  with check (
    public.is_admin()
    or (
      public.is_teacher()
      and exists (
        select 1 from public.teacher_trade_access t
        where t.teacher_id = auth.uid()
          and t.trade_id = questions.trade_id
      )
      and created_by = auth.uid()
    )
  );

-- Quizzes
create policy "Quizzes select" on public.quizzes
  for select using (
    public.is_admin()
    or (public.is_teacher() and created_by = auth.uid())
    or (
      public.is_student()
      and is_active = true
      and trade_id = (
        select s.trade_id from public.student_profiles s
        where s.user_id = auth.uid()
      )
      and (starts_at is null or now() >= starts_at)
      and (ends_at is null or now() <= ends_at)
    )
  );
create policy "Quizzes write" on public.quizzes
  for all using (
    public.is_admin()
    or (public.is_teacher() and created_by = auth.uid())
  )
  with check (
    public.is_admin()
    or (public.is_teacher() and created_by = auth.uid())
  );

-- Quiz units
create policy "Quiz units select" on public.quiz_units
  for select using (
    public.is_admin()
    or (
      public.is_teacher()
      and exists (
        select 1 from public.quizzes q
        where q.id = quiz_units.quiz_id and q.created_by = auth.uid()
      )
    )
  );
create policy "Quiz units write" on public.quiz_units
  for all using (
    public.is_admin()
    or (
      public.is_teacher()
      and exists (
        select 1 from public.quizzes q
        where q.id = quiz_units.quiz_id and q.created_by = auth.uid()
      )
    )
  )
  with check (
    public.is_admin()
    or (
      public.is_teacher()
      and exists (
        select 1 from public.quizzes q
        where q.id = quiz_units.quiz_id and q.created_by = auth.uid()
      )
    )
  );

-- Quiz questions
create policy "Quiz questions select" on public.quiz_questions
  for select using (
    public.is_admin()
    or (
      public.is_teacher()
      and exists (
        select 1 from public.quizzes q
        where q.id = quiz_questions.quiz_id and q.created_by = auth.uid()
      )
    )
  );
create policy "Quiz questions write" on public.quiz_questions
  for all using (
    public.is_admin()
    or (
      public.is_teacher()
      and exists (
        select 1 from public.quizzes q
        where q.id = quiz_questions.quiz_id and q.created_by = auth.uid()
      )
    )
  )
  with check (
    public.is_admin()
    or (
      public.is_teacher()
      and exists (
        select 1 from public.quizzes q
        where q.id = quiz_questions.quiz_id and q.created_by = auth.uid()
      )
    )
  );

-- Attempts
create policy "Attempts select" on public.attempts
  for select using (
    auth.uid() = student_id
    or public.is_admin()
    or (
      public.is_teacher()
      and exists (
        select 1 from public.teacher_trade_access t
        where t.teacher_id = auth.uid()
          and t.trade_id = attempts.trade_id
      )
    )
  );
create policy "Attempts insert" on public.attempts
  for insert with check (auth.uid() = student_id);
create policy "Attempts update" on public.attempts
  for update using (auth.uid() = student_id or public.is_admin());

-- Attempt answers
create policy "Attempt answers select" on public.attempt_answers
  for select using (
    exists (
      select 1 from public.attempts a
      where a.id = attempt_answers.attempt_id and a.student_id = auth.uid()
    )
    or public.is_admin()
    or (
      public.is_teacher()
      and exists (
        select 1 from public.attempts a
        join public.teacher_trade_access t on t.trade_id = a.trade_id
        where a.id = attempt_answers.attempt_id and t.teacher_id = auth.uid()
      )
    )
  );
create policy "Attempt answers write" on public.attempt_answers
  for all using (
    exists (
      select 1 from public.attempts a
      where a.id = attempt_answers.attempt_id and a.student_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.attempts a
      where a.id = attempt_answers.attempt_id and a.student_id = auth.uid()
    )
  );

-- Grants for Supabase roles
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
