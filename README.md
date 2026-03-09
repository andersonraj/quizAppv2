# CTS/CITS Quiz Portal

Production-ready Next.js 14+ app for a single organization with student, teacher, and admin workflows. Built with Supabase Auth + Postgres, Tailwind, and shadcn/ui. Designed for Vercel free plan.

## Features
- Students: self-register, enter quiz codes, practice by unit, review results.
- Teachers: manage trade workspaces, upload Excel questions, create quizzes, view results, export CSV.
- Admins: approve/create teachers, assign trade access, manage trades/units, correct student profiles.

## Tech Stack
- Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui
- Supabase Auth + Postgres + Storage (storage optional for this MVP)
- Excel parsing with `xlsx`

## Local Setup
1) Install dependencies:
```bash
npm install
```

2) Create a Supabase project and grab keys.

3) Copy envs:
```bash
cp .env.example .env.local
```

4) Update `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

5) Run Supabase migrations:
- In Supabase SQL editor, run:
  - `supabase/migrations/001_init.sql`
  - `supabase/migrations/002_seed.sql`

6) Start dev server:
```bash
npm run dev
```

## Seed Data
`supabase/migrations/002_seed.sql` includes:
- Departments: CTS, CITS
- 10 trades (5 CTS, 5 CITS)
- 5 units per trade

Replace trade/unit lists by editing `002_seed.sql` and re-running on a fresh database.

## Excel Template
Template is located at:
- `public/templates/questions-template.xlsx`

Required headers:
- `unit`
- `difficulty` (Easy/Medium/Hard)
- `question`
- `option_a`
- `option_b`
- `option_c`
- `option_d`
- `correct_option` (A/B/C/D)
- `explanation` (optional)

## Excel Import Flow
- Teacher opens a trade workspace and navigates to Upload Questions.
- Questions are validated row-by-row; invalid rows are reported.
- Import report includes row numbers and error messages.

## Quiz Code Rules
- Codes are short, uppercase, and avoid ambiguous characters.
- Validation checks: active, trade match, availability window, attempts remaining.

## Supabase RLS Summary
RLS is enabled on all tables. Policies include:
- Users can read/write own profiles.
- Teachers can access only assigned trades.
- Students can access only their own data.
- Admins can manage all data.

See `supabase/migrations/001_init.sql` for full policies.

## Testing
Run tests:
```bash
npm run test
```

Included tests:
- Excel parsing validation (`src/lib/excel/parse-questions.test.ts`)
- Quiz eligibility validation (`src/lib/quizzes/validate-quiz.test.ts`)

## Vercel Deployment (Free Plan)
1) Push repo to GitHub.
2) Create a new Vercel project.
3) Add environment variables from `.env.local` in Vercel settings.
4) Deploy.

## Admin Setup
Create your first admin user:
1) Create a Supabase Auth user manually in Supabase dashboard.
2) Insert a profile row with role `admin`:
```sql
insert into public.profiles (user_id, role, first_name, last_name, email)
values ('0f6d5cf3-c2e5-4eed-823a-d7f17ca027b0', 'admin', 'Admin', 'User', 'admin@example.com');
```

## Project Structure
- `src/app` - App Router pages and route handlers
- `src/lib` - Supabase clients, auth helpers, quiz and Excel utilities
- `supabase/migrations` - Schema + RLS policies + seed data
- `public/templates` - Excel template
