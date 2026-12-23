# Polytechnic Chemistry by Suchita Dabhade

A learning site for two courses (Basic Chemistry, Applied Chemistry): registration, course-code access with professor approval, notes (PDF) read in the browser, YouTube lectures, assignments with submissions and grading, auto-graded quizzes with AI explanations, progress bars, achievements, notifications, and a professor panel with analytics.

Stack: Next.js 15 (App Router) + TypeScript, Tailwind CSS 3, Supabase (Postgres, Auth, Storage with Row Level Security).

## 1. Run it on your computer

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local      # then fill it in (step 2)
npm run dev                     # http://localhost:3000
```

## 2. Set up Supabase (free tier is enough to start)

1. Create a project at https://supabase.com.
2. **SQL Editor -> New query**: paste the whole of `supabase/schema.sql` and press Run. It creates tables, security rules, private storage buckets, and the two courses with starter codes `BASIC-CHEM-2026` and `APPLIED-CHEM-2026`. Run it only once.
3. **Project Settings -> API**: copy the Project URL and the `anon public` key into `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. **Authentication -> URL Configuration**: set Site URL to `http://localhost:3000` for now. Add `http://localhost:3000/auth/callback` under Redirect URLs. Do the same for your real domain when you deploy.
5. **Authentication -> Providers -> Email**: keep "Confirm email" ON for production. For quick local testing you can switch it off.
   Supabase's built-in email sender is rate limited. Before real students sign up, add your own SMTP provider under Authentication -> SMTP Settings.

## 3. Create the professor account

1. Open the site and register normally with the professor's email.
2. In Supabase **SQL Editor** run (use the real email):

```sql
update public.profiles set role = 'professor' where email = 'professor@example.com';
```

3. Sign out and sign in again. She now lands in the professor panel.

Nobody can make themselves a professor from the website. Only this SQL statement does it.

## 4. First use (professor)

1. **Course content -> choose a course -> Units and code**: add units, and change the course code to your own.
2. Upload notes (PDF), add YouTube links, create assignments and quizzes.
3. Tell students the course code. They register, enter the code, and appear under **Join requests** for approval.

## 5. AI explanations on quiz results (optional)

Add `ANTHROPIC_API_KEY` to `.env.local` (from https://console.anthropic.com). Without it, quizzes still work and show the professor's own explanations; the AI button shows a friendly message. The key stays on the server. Feedback is generated once per attempt and saved, so cost is small. `ANTHROPIC_MODEL` can override the model.

## 6. Deploy on Vercel

1. Push this folder to a GitHub repository.
2. Import it at https://vercel.com/new.
3. Add the environment variables from `.env.example` (set `NEXT_PUBLIC_SITE_URL` to your real https address).
4. In Supabase, update Site URL and Redirect URLs to the real domain.
5. Before real use: upgrade Supabase to a paid plan if you need automatic backups, and configure SMTP (step 2.5).

## How access control works

- Row Level Security is enabled on every table. Students can read a course's content only after approval.
- Course codes and quiz answer keys are in tables students cannot read. Quiz grading and joining run inside the database.
- Wrong course codes are limited to 5 per 15 minutes per student.
- PDFs are in private storage and served with short-lived links.
- The `service_role` key is never used by this app. Do not add it.

## Known limits

- Notes must be PDFs. For PowerPoint files, export to PDF first.
- Students read PDFs without a download button, but screenshots can't be prevented.
- Quizzes are multiple choice (2 to 4 options). Existing quizzes can be unpublished or deleted but not edited; recreate to change questions.
- Quiz timing is checked on the server, but this is not exam-grade proctoring. Use quizzes for practice and low-stakes marks.
