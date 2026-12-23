-- =====================================================================
-- Polytechnic Chemistry by Suchita Dabhade : database schema
-- Run this whole file once in Supabase -> SQL Editor -> New query.
-- =====================================================================

-- ---------- Tables ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) > 0),
  enrollment_id text not null check (char_length(trim(enrollment_id)) > 0),
  college_name text not null check (char_length(trim(college_name)) > 0),
  email text not null,
  role text not null default 'student' check (role in ('student','professor')),
  notifications_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  semester int not null,
  description text not null default '',
  created_at timestamptz not null default now()
);

-- Course codes live in their own table so students can never read them.
create table public.course_codes (
  course_id uuid primary key references public.courses(id) on delete cascade,
  code text not null unique
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  requested_at timestamptz not null default now(),
  decided_at timestamptz,
  unique (user_id, course_id)
);

create table public.join_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  succeeded boolean not null,
  created_at timestamptz not null default now()
);

create table public.units (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  number int not null,
  title text not null,
  unique (course_id, number)
);

-- kind 'note' = PDF in storage (storage_path), kind 'video' = YouTube link (url)
create table public.resources (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  unit_id uuid references public.units(id) on delete set null,
  kind text not null check (kind in ('note','video')),
  title text not null,
  description text not null default '',
  storage_path text,
  url text,
  created_at timestamptz not null default now()
);

create table public.resource_progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  resource_id uuid not null references public.resources(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, resource_id)
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  unit_id uuid references public.units(id) on delete set null,
  title text not null,
  instructions text not null default '',
  file_path text,
  due_at timestamptz,
  max_marks int not null default 10 check (max_marks > 0),
  created_at timestamptz not null default now()
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  answer_text text not null default '',
  file_path text,
  submitted_at timestamptz not null default now(),
  marks numeric,
  feedback text,
  graded_at timestamptz,
  unique (assignment_id, user_id)
);

create table public.quizzes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  unit_id uuid references public.units(id) on delete set null,
  title text not null,
  description text not null default '',
  time_limit_minutes int check (time_limit_minutes is null or time_limit_minutes > 0),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  position int not null,
  text text not null,
  options jsonb not null,
  explanation text not null default ''
);

-- Answer keys are kept apart from questions. Students have NO access to this table.
create table public.question_keys (
  question_id uuid primary key references public.questions(id) on delete cascade,
  correct_index int not null check (correct_index >= 0)
);

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  score int,
  total int,
  ai_feedback jsonb
);

create table public.attempt_answers (
  attempt_id uuid not null references public.attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_index int,
  correct_index int not null,
  is_correct boolean not null,
  primary key (attempt_id, question_id)
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  course_id uuid references public.courses(id) on delete cascade, -- null = all courses
  title text not null,
  body text not null default '',
  kind text not null default 'announcement' check (kind in ('announcement','deadline')),
  due_at timestamptz,
  created_at timestamptz not null default now()
);

create index on public.enrollments (course_id, status);
create index on public.resources (course_id, kind);
create index on public.attempts (user_id, quiz_id);
create index on public.attempt_answers (question_id);
create index on public.announcements (created_at desc);

-- ---------- Helper functions ----------
create function public.is_professor() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'professor');
$$;

create function public.can_access_course(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_professor() or exists (
    select 1 from public.enrollments
    where course_id = cid and user_id = auth.uid() and status = 'approved');
$$;

create function public.can_view_quiz(qid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.quizzes q
    where q.id = qid and public.can_access_course(q.course_id)
      and (q.is_published or public.is_professor()));
$$;

-- New sign-ups always become students. The professor is promoted manually (see README).
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, enrollment_id, college_name, email)
  values (
    new.id,
    coalesce(trim(new.raw_user_meta_data->>'full_name'), ''),
    coalesce(trim(new.raw_user_meta_data->>'enrollment_id'), ''),
    coalesce(trim(new.raw_user_meta_data->>'college_name'), ''),
    new.email);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.course_codes enable row level security;
alter table public.enrollments enable row level security;
alter table public.join_attempts enable row level security;
alter table public.units enable row level security;
alter table public.resources enable row level security;
alter table public.resource_progress enable row level security;
alter table public.assignments enable row level security;
alter table public.submissions enable row level security;
alter table public.quizzes enable row level security;
alter table public.questions enable row level security;
alter table public.question_keys enable row level security;
alter table public.attempts enable row level security;
alter table public.attempt_answers enable row level security;
alter table public.announcements enable row level security;

-- profiles: read own (or all if professor). No update/insert policies: roles cannot be self-edited.
create policy "profiles read" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_professor());

-- courses: everyone signed in can see the list; only the professor edits.
create policy "courses read" on public.courses for select to authenticated using (true);
create policy "courses write" on public.courses for all to authenticated
  using (public.is_professor()) with check (public.is_professor());

create policy "codes professor only" on public.course_codes for all to authenticated
  using (public.is_professor()) with check (public.is_professor());

-- enrollments: students read their own; professor reads and decides. Requests go through request_enrollment().
create policy "enrollments read" on public.enrollments for select to authenticated
  using (user_id = auth.uid() or public.is_professor());
create policy "enrollments decide" on public.enrollments for update to authenticated
  using (public.is_professor()) with check (public.is_professor());
create policy "enrollments remove" on public.enrollments for delete to authenticated
  using (public.is_professor());

-- course content: visible only to approved students (and the professor)
create policy "units read" on public.units for select to authenticated using (public.can_access_course(course_id));
create policy "units write" on public.units for all to authenticated using (public.is_professor()) with check (public.is_professor());

create policy "resources read" on public.resources for select to authenticated using (public.can_access_course(course_id));
create policy "resources write" on public.resources for all to authenticated using (public.is_professor()) with check (public.is_professor());

create policy "progress own read" on public.resource_progress for select to authenticated
  using (user_id = auth.uid() or public.is_professor());
create policy "progress own insert" on public.resource_progress for insert to authenticated
  with check (user_id = auth.uid() and exists (
    select 1 from public.resources r where r.id = resource_id and public.can_access_course(r.course_id)));
create policy "progress own delete" on public.resource_progress for delete to authenticated
  using (user_id = auth.uid());

create policy "assignments read" on public.assignments for select to authenticated using (public.can_access_course(course_id));
create policy "assignments write" on public.assignments for all to authenticated using (public.is_professor()) with check (public.is_professor());

-- submissions: students read their own; writes go through submit_assignment(); professor grades.
create policy "submissions read" on public.submissions for select to authenticated
  using (user_id = auth.uid() or public.is_professor());
create policy "submissions grade" on public.submissions for update to authenticated
  using (public.is_professor()) with check (public.is_professor());

create policy "quizzes read" on public.quizzes for select to authenticated
  using (public.can_access_course(course_id) and (is_published or public.is_professor()));
create policy "quizzes write" on public.quizzes for all to authenticated using (public.is_professor()) with check (public.is_professor());

create policy "questions read" on public.questions for select to authenticated using (public.can_view_quiz(quiz_id));
create policy "questions write" on public.questions for all to authenticated using (public.is_professor()) with check (public.is_professor());

create policy "keys professor only" on public.question_keys for all to authenticated
  using (public.is_professor()) with check (public.is_professor());

create policy "attempts read" on public.attempts for select to authenticated
  using (user_id = auth.uid() or public.is_professor());
create policy "attempt answers read" on public.attempt_answers for select to authenticated
  using (public.is_professor() or exists (
    select 1 from public.attempts a where a.id = attempt_id and a.user_id = auth.uid()));

create policy "announcements read" on public.announcements for select to authenticated
  using (course_id is null or public.can_access_course(course_id));
create policy "announcements write" on public.announcements for all to authenticated
  using (public.is_professor()) with check (public.is_professor());

-- join_attempts has RLS on and no policies: only the functions below can touch it.

-- ---------- Functions the app calls ----------
create function public.request_enrollment(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := auth.uid();
  v_course public.courses;
  v_fails int;
begin
  if v_user is null then raise exception 'Not signed in'; end if;

  select count(*) into v_fails from public.join_attempts
   where user_id = v_user and succeeded = false and created_at > now() - interval '15 minutes';
  if v_fails >= 5 then
    return jsonb_build_object('ok', false, 'message', 'Too many wrong codes. Please wait 15 minutes and try again.');
  end if;

  select c.* into v_course from public.courses c
    join public.course_codes cc on cc.course_id = c.id
   where upper(cc.code) = upper(trim(p_code));

  if not found then
    insert into public.join_attempts (user_id, succeeded) values (v_user, false);
    return jsonb_build_object('ok', false, 'message', 'That course code is not valid. Check it with your professor.');
  end if;

  insert into public.join_attempts (user_id, succeeded) values (v_user, true);
  insert into public.enrollments (user_id, course_id, status) values (v_user, v_course.id, 'pending')
  on conflict (user_id, course_id) do update
    set status = case when public.enrollments.status = 'rejected' then 'pending' else public.enrollments.status end,
        requested_at = case when public.enrollments.status = 'rejected' then now() else public.enrollments.requested_at end;

  return jsonb_build_object('ok', true, 'slug', v_course.slug,
    'message', 'Request sent for ' || v_course.title || '. You get access once your professor approves it.');
end $$;

create function public.mark_notifications_seen() returns void
language sql security definer set search_path = public as $$
  update public.profiles set notifications_seen_at = now() where id = auth.uid();
$$;

create function public.start_attempt(p_quiz_id uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  q public.quizzes;
  a public.attempts;
  v_left int;
begin
  if auth.uid() is null or public.is_professor() then raise exception 'Only students can attempt quizzes'; end if;
  select * into q from public.quizzes where id = p_quiz_id and is_published;
  if not found or not public.can_access_course(q.course_id) then raise exception 'Quiz not available'; end if;

  select * into a from public.attempts
   where quiz_id = p_quiz_id and user_id = auth.uid() and submitted_at is null
     and (q.time_limit_minutes is null or started_at + make_interval(mins => q.time_limit_minutes) > now())
   order by started_at desc limit 1;

  if not found then
    insert into public.attempts (quiz_id, user_id) values (p_quiz_id, auth.uid()) returning * into a;
  end if;

  if q.time_limit_minutes is null then v_left := null;
  else v_left := greatest(0, (q.time_limit_minutes * 60 - extract(epoch from (now() - a.started_at)))::int);
  end if;
  return jsonb_build_object('attempt_id', a.id, 'seconds_left', v_left);
end $$;

-- Grades on the server. The answer key never leaves the database before this point.
create function public.submit_attempt(p_attempt_id uuid, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  a public.attempts;
  q public.quizzes;
  r record;
  v_sel int;
  v_score int := 0;
  v_total int := 0;
  v_late boolean := false;
begin
  select * into a from public.attempts
   where id = p_attempt_id and user_id = auth.uid() and submitted_at is null;
  if not found then raise exception 'Attempt not found or already submitted'; end if;
  select * into q from public.quizzes where id = a.quiz_id;

  -- 2 minutes of grace for slow networks; beyond that no answers count
  if q.time_limit_minutes is not null
     and now() > a.started_at + make_interval(mins => q.time_limit_minutes) + interval '2 minutes' then
    v_late := true;
  end if;

  for r in
    select qu.id, k.correct_index from public.questions qu
      join public.question_keys k on k.question_id = qu.id
     where qu.quiz_id = a.quiz_id order by qu.position
  loop
    v_sel := case when v_late then null else nullif(p_answers ->> (r.id::text), '')::int end;
    insert into public.attempt_answers (attempt_id, question_id, selected_index, correct_index, is_correct)
    values (a.id, r.id, v_sel, r.correct_index, v_sel is not null and v_sel = r.correct_index);
    v_total := v_total + 1;
    if v_sel is not null and v_sel = r.correct_index then v_score := v_score + 1; end if;
  end loop;

  update public.attempts set submitted_at = now(), score = v_score, total = v_total where id = a.id;
  return jsonb_build_object('attempt_id', a.id, 'score', v_score, 'total', v_total);
end $$;

create function public.save_ai_feedback(p_attempt_id uuid, p_feedback jsonb) returns void
language sql security definer set search_path = public as $$
  update public.attempts set ai_feedback = p_feedback
   where id = p_attempt_id and user_id = auth.uid() and submitted_at is not null and ai_feedback is null;
$$;

create function public.submit_assignment(p_assignment_id uuid, p_text text, p_file_path text) returns void
language plpgsql security definer set search_path = public as $$
declare a public.assignments;
begin
  select * into a from public.assignments where id = p_assignment_id;
  if not found or auth.uid() is null or public.is_professor() or not public.can_access_course(a.course_id) then
    raise exception 'Assignment not available';
  end if;
  if coalesce(trim(p_text), '') = '' and p_file_path is null then
    raise exception 'Write an answer or attach a file';
  end if;
  insert into public.submissions (assignment_id, user_id, answer_text, file_path)
  values (p_assignment_id, auth.uid(), coalesce(p_text, ''), p_file_path)
  on conflict (assignment_id, user_id) do update
    set answer_text = excluded.answer_text,
        file_path = coalesce(excluded.file_path, public.submissions.file_path),
        submitted_at = now()
    where public.submissions.marks is null;  -- no changes once graded
end $$;

-- ---------- Professor analytics ----------
create function public.course_quiz_stats(p_course uuid)
returns table (quiz_id uuid, title text, attempts int, students int, avg_pct numeric)
language sql stable security definer set search_path = public as $$
  select q.id, q.title, count(a.id)::int, count(distinct a.user_id)::int,
         round(avg(a.score * 100.0 / nullif(a.total, 0)), 1)
    from public.quizzes q
    left join public.attempts a on a.quiz_id = q.id and a.submitted_at is not null
   where q.course_id = p_course and public.is_professor()
   group by q.id, q.title order by q.created_at;
$$;

create function public.course_question_stats(p_course uuid)
returns table (question_id uuid, quiz_title text, question_text text, answered int, correct int)
language sql stable security definer set search_path = public as $$
  select qu.id, q.title, qu.text, count(aa.question_id)::int, (count(*) filter (where aa.is_correct))::int
    from public.questions qu
    join public.quizzes q on q.id = qu.quiz_id
    left join public.attempt_answers aa on aa.question_id = qu.id
   where q.course_id = p_course and public.is_professor()
   group by qu.id, q.title, qu.text;
$$;

create function public.course_student_stats(p_course uuid)
returns table (user_id uuid, full_name text, enrollment_id text, college_name text,
               resources_done int, resources_total int, assignments_done int, assignments_total int,
               quizzes_taken int, avg_pct numeric)
language sql stable security definer set search_path = public as $$
  select p.id, p.full_name, p.enrollment_id, p.college_name,
    (select count(*)::int from public.resource_progress rp join public.resources r on r.id = rp.resource_id
      where rp.user_id = p.id and r.course_id = p_course),
    (select count(*)::int from public.resources where course_id = p_course),
    (select count(*)::int from public.submissions s join public.assignments a on a.id = s.assignment_id
      where s.user_id = p.id and a.course_id = p_course),
    (select count(*)::int from public.assignments where course_id = p_course),
    (select count(distinct at.quiz_id)::int from public.attempts at join public.quizzes q on q.id = at.quiz_id
      where at.user_id = p.id and q.course_id = p_course and at.submitted_at is not null),
    (select round(avg(b.best), 1) from (
        select max(at.score * 100.0 / nullif(at.total, 0)) as best
          from public.attempts at join public.quizzes q on q.id = at.quiz_id
         where at.user_id = p.id and q.course_id = p_course and at.submitted_at is not null
         group by at.quiz_id) b)
  from public.enrollments e join public.profiles p on p.id = e.user_id
  where e.course_id = p_course and e.status = 'approved' and public.is_professor()
  order by p.full_name;
$$;

-- ---------- File storage (private buckets) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('course-files', 'course-files', false, 26214400, array['application/pdf']),
  ('submissions', 'submissions', false, 10485760, array['application/pdf','image/jpeg','image/png'])
on conflict (id) do nothing;

-- Course PDFs are stored under <course_id>/<file>. Only enrolled students and the professor can read.
create policy "course files read" on storage.objects for select to authenticated
  using (bucket_id = 'course-files' and public.can_access_course(((storage.foldername(name))[1])::uuid));
create policy "course files insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'course-files' and public.is_professor());
create policy "course files delete" on storage.objects for delete to authenticated
  using (bucket_id = 'course-files' and public.is_professor());

-- Student submissions are stored under <user_id>/<assignment_id>/<file>.
create policy "submission files read" on storage.objects for select to authenticated
  using (bucket_id = 'submissions' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_professor()));
create policy "submission files insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- The two courses and their join codes ----------
-- CHANGE THESE CODES before sharing them with students (or edit them later in the professor panel).
insert into public.courses (slug, title, semester, description) values
  ('basic-chemistry', 'Basic Chemistry', 1, 'Semester 1. Notes, video lectures, assignments and quizzes.'),
  ('applied-chemistry', 'Applied Chemistry', 2, 'Semester 2. Notes, video lectures, assignments and quizzes.');

insert into public.course_codes (course_id, code)
  select id, 'BASIC-CHEM-2026' from public.courses where slug = 'basic-chemistry';
insert into public.course_codes (course_id, code)
  select id, 'APPLIED-CHEM-2026' from public.courses where slug = 'applied-chemistry';
