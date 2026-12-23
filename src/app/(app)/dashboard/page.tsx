import Link from 'next/link';
import { Award, ArrowRight, CalendarClock, CheckCheck, Clock, FileText, History, Lock, Megaphone, PlayCircle, Target, Trophy } from 'lucide-react';
import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getCourseProgress, type CourseProgress } from '@/lib/progress';
import { achievements, gradeFor } from '@/lib/grading';
import { getCourseMeta } from '@/lib/course-meta';
import { CATEGORY_INFO, ELEMENTS } from '@/content/elements';
import { dayNumber, greeting } from '@/lib/today';
import { cn, formatDate, formatDateTime, percent } from '@/lib/utils';
import { ProgressRing, ProgressStrip } from '@/components/ph';
import { PhRailShell } from '@/components/PhRail';
import { Empty } from '@/components/Empty';
import { HexPattern, SectionTitle } from '@/components/ui';
import JoinForm from '@/components/JoinForm';
import type { Announcement, Course } from '@/lib/types';

export const metadata = { title: 'My courses' };

type Activity = { key: string; when: string; icon: typeof FileText; text: React.ReactNode; href: string };

export default async function Dashboard() {
  const profile = await requireUser();
  if (profile.role === 'professor') redirect('/admin');
  const supabase = await createClient();

  const [{ data: courses }, { data: enrollments }, { data: attempts }, { data: news }, { data: subs }, { data: reads }] = await Promise.all([
    supabase.from('courses').select('*').order('semester'),
    supabase.from('enrollments').select('course_id,status').eq('user_id', profile.id),
    supabase.from('attempts').select('id,quiz_id,score,total,submitted_at,quizzes(title,course_id)').eq('user_id', profile.id).not('submitted_at', 'is', null).order('submitted_at', { ascending: false }).limit(200),
    supabase.from('announcements').select('*').order('created_at', { ascending: false }).limit(3),
    supabase.from('submissions').select('assignment_id,submitted_at,marks,assignments(title,course_id)').eq('user_id', profile.id).order('submitted_at', { ascending: false }),
    supabase.from('resource_progress').select('resource_id,completed_at,resources(title,kind,course_id)').eq('user_id', profile.id).order('completed_at', { ascending: false }).limit(8),
  ]);

  const courseList = (courses ?? []) as Course[];
  const slugOf = new Map(courseList.map((c) => [c.id, c.slug]));
  const status = new Map((enrollments ?? []).map((e: any) => [e.course_id, e.status as string]));
  const approved = courseList.filter((c) => status.get(c.id) === 'approved');

  const progress = new Map<string, CourseProgress>();
  await Promise.all(approved.map(async (c) => progress.set(c.id, await getCourseProgress(supabase, profile.id, c.id))));

  // Upcoming assignments: for approved courses, with a future deadline, not yet submitted.
  const submittedIds = new Set((subs ?? []).map((s: any) => s.assignment_id));
  const { data: dueRaw } = approved.length
    ? await supabase.from('assignments').select('id,title,due_at,course_id').in('course_id', approved.map((c) => c.id)).gt('due_at', new Date().toISOString()).order('due_at').limit(12)
    : { data: [] };
  const due = ((dueRaw ?? []) as any[]).filter((d) => !submittedIds.has(d.id)).slice(0, 4);

  // Quiz performance, from real attempts: best score per quiz.
  const attemptList = (attempts ?? []) as any[];
  const best = new Map<string, number>();
  for (const a of attemptList) best.set(a.quiz_id, Math.max(best.get(a.quiz_id) ?? 0, percent(a.score, a.total)));
  const avgBest = best.size ? Math.round([...best.values()].reduce((t, v) => t + v, 0) / best.size) : null;

  const awards = achievements({
    attempts: attemptList,
    courseProgress: [...progress.values()].map((p) => ({ notesTotal: p.notes.total, notesDone: p.notes.done, percent: p.percent })),
  });

  // Recent activity: quizzes, submissions and material marked done, newest first.
  const activity: Activity[] = [
    ...attemptList.slice(0, 5).map((a) => ({
      key: `q-${a.id}`, when: a.submitted_at, icon: Trophy,
      text: <>Scored <strong>{percent(a.score, a.total)}%</strong> in {a.quizzes?.title ?? 'a quiz'}</>,
      href: `/courses/${slugOf.get(a.quizzes?.course_id)}/quizzes/${a.quiz_id}/result/${a.id}`,
    })),
    ...((subs ?? []) as any[]).slice(0, 5).map((s) => ({
      key: `s-${s.assignment_id}`, when: s.submitted_at, icon: CheckCheck,
      text: <>{s.marks != null ? 'Graded' : 'Submitted'}: {s.assignments?.title ?? 'an assignment'}</>,
      href: `/courses/${slugOf.get(s.assignments?.course_id)}/assignments/${s.assignment_id}`,
    })),
    ...((reads ?? []) as any[]).map((r) => ({
      key: `r-${r.resource_id}`, when: r.completed_at, icon: r.resources?.kind === 'video' ? PlayCircle : FileText,
      text: <>{r.resources?.kind === 'video' ? 'Watched' : 'Read'}: {r.resources?.title ?? 'material'}</>,
      href: `/courses/${slugOf.get(r.resources?.course_id)}/${r.resources?.kind === 'video' ? 'videos' : 'notes'}`,
    })),
  ].sort((a, b) => new Date(b.when).getTime() - new Date(a.when).getTime()).slice(0, 6);

  const firstName = profile.full_name.split(' ')[0];
  const unlocked = awards.filter((a) => a.unlocked).length;
  const el = ELEMENTS[dayNumber() % ELEMENTS.length];
  const elInfo = CATEGORY_INFO[el.category];

  return (
    <PhRailShell>
      <div className="space-y-10">
        {/* Welcome */}
        <section className="relative overflow-hidden rounded-lg2 bg-leaf-deep p-6 text-white sm:p-8" aria-label="Welcome">
          <HexPattern className="pointer-events-none absolute -right-8 -top-6 w-72 text-white/10" />
          <span className="absolute inset-x-0 top-0 h-1 bg-gold" aria-hidden />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-semibold !text-white sm:text-4xl">{greeting()}, {firstName}</h1>
              <p className="mt-2 max-w-md text-white/80">
                {approved.length ? 'Pick up where you left off, or practise with a quiz.' : 'Enter your course code to ask your professor for access.'}
              </p>
            </div>
            <dl className="grid grid-cols-3 gap-3 text-center md:gap-4">
              {[
                ['Courses open', String(approved.length)],
                ['Quizzes taken', String(best.size)],
                ['Average score', avgBest == null ? '–' : `${avgBest}%`],
              ].map(([k, v]) => (
                <div key={k} className="rounded-md2 bg-white/10 px-3 py-3 md:min-w-[104px]">
                  <dd className="font-display text-2xl font-semibold tabular-nums text-white">{v}</dd>
                  <dt className="text-xs text-white/75">{k}</dt>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Courses */}
        <section aria-labelledby="courses-h">
          <SectionTitle><span id="courses-h">My courses</span></SectionTitle>
          <div className="grid gap-5 md:grid-cols-2">
            {courseList.map((c) => {
              const s = status.get(c.id);
              const p = progress.get(c.id);
              const meta = getCourseMeta(c.slug, c.semester, c.title);
              const t = meta.theme;
              return (
                <article key={c.id} className="panel group flex flex-col overflow-hidden transition-shadow hover:shadow-lift">
                  <div className={cn('relative overflow-hidden px-5 py-4', t.hero)}>
                    <HexPattern className="pointer-events-none absolute -right-6 -top-5 w-52 text-white/15" />
                    <div className="relative flex items-center justify-between gap-3 text-sm text-white/85">
                      <span className="font-semibold">{meta.semesterLabel || `Semester ${c.semester}`}</span>
                      {meta.code && <span>Code {meta.code}</span>}
                    </div>
                    <h3 className="relative mt-1 text-2xl font-semibold !text-white">{meta.title}</h3>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    {s === 'approved' && p ? (
                      <>
                        <div className="flex items-center gap-5">
                          <ProgressRing value={p.percent} tone={t.tone} label={`${meta.title} progress`} />
                          <ul className="min-w-0 flex-1 space-y-2.5 text-sm">
                            {([['Notes', p.notes], ['Videos', p.videos], ['Assignments', p.assignments], ['Quizzes', p.quizzes]] as const).map(([k, v]) => (
                              <li key={k}>
                                <div className="flex justify-between"><span className="text-ink-soft">{k}</span><span className="tabular-nums text-ink">{v.done}/{v.total}</span></div>
                                <ProgressStrip value={percent(v.done, v.total)} tone={t.tone} label={`${k} progress`} className="mt-1 h-1" />
                              </li>
                            ))}
                          </ul>
                        </div>
                        <Link href={`/courses/${c.slug}`} className={cn('btn mt-5 self-start', t.solid)}>Open course <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></Link>
                      </>
                    ) : (
                      <p className={cn('flex items-start gap-2 text-sm', s === 'pending' ? 'text-warn' : s === 'rejected' ? 'text-bad' : 'text-ink-soft')}>
                        {s === 'pending' ? <Clock className="mt-0.5 h-4 w-4 shrink-0" /> : <Lock className="mt-0.5 h-4 w-4 shrink-0" />}
                        <span>
                          {s === 'pending' && 'Waiting for your professor to approve your request.'}
                          {s === 'rejected' && 'Your request was declined. Enter the code again or speak to your professor.'}
                          {!s && 'Locked. Enter the course code below to request access.'}
                        </span>
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          {approved.length < courseList.length && (
            <div className="panel mt-5 p-5">
              <h3 className="text-lg font-semibold">Have a course code?</h3>
              <p className="mb-3 mt-1 text-sm text-ink-soft">Your professor will approve your request. You will see the course here once she does.</p>
              <JoinForm />
            </div>
          )}
        </section>

        <div className="grid gap-8 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="space-y-8">
            <section aria-labelledby="due-h">
              <SectionTitle><span id="due-h">Upcoming assignments</span></SectionTitle>
              {due.length === 0 ? (
                <Empty icon={CalendarClock} title="Nothing due soon" text="Assignments with deadlines will appear here." />
              ) : (
                <ul className="panel divide-y divide-line">
                  {due.map((d) => (
                    <li key={d.id}>
                      <Link href={`/courses/${slugOf.get(d.course_id)}/assignments/${d.id}`} className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-leaf-tint">
                        <span className="min-w-0"><span className="block truncate font-medium text-ink">{d.title}</span><span className="text-xs text-ink-faint">{getCourseMeta(slugOf.get(d.course_id) ?? '').title}</span></span>
                        <span className="chip shrink-0 bg-gold-soft text-gold-dark">Due {formatDateTime(d.due_at)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="act-h">
              <SectionTitle><span id="act-h">Recent activity</span></SectionTitle>
              {activity.length === 0 ? (
                <Empty icon={History} title="No activity yet" text="Read a note, watch a lecture or take a quiz and it will show up here." />
              ) : (
                <ul className="panel divide-y divide-line">
                  {activity.map((a) => {
                    const Icon = a.icon;
                    return (
                      <li key={a.key}>
                        <Link href={a.href} className="flex items-center gap-3 p-4 transition-colors hover:bg-leaf-tint">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-leaf-soft text-leaf-dark"><Icon className="h-4 w-4" aria-hidden /></span>
                          <span className="min-w-0 flex-1 truncate text-sm text-slate-700">{a.text}</span>
                          <span className="shrink-0 text-xs text-ink-faint">{formatDate(a.when)}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          <div className="space-y-8">
            <section aria-labelledby="eod-h">
              <SectionTitle><span id="eod-h">Element of the day</span></SectionTitle>
              <div className="panel flex items-center gap-4 p-4">
                <div style={{ background: elInfo.dark }} className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-md2 text-white">
                  <span className="text-xs leading-none opacity-80">{el.z}</span>
                  <span className="font-display text-4xl font-semibold leading-none">{el.symbol}</span>
                </div>
                <div className="min-w-0">
                  <p className="font-display text-xl font-semibold text-ink">{el.name}</p>
                  <p className="text-sm text-ink-soft">Atomic mass {el.mass}</p>
                  <p className="mt-0.5 text-xs font-medium" style={{ color: elInfo.dark }}>{elInfo.label}</p>
                </div>
              </div>
            </section>

            <section aria-labelledby="perf-h">
              <SectionTitle><span id="perf-h">Quiz performance</span></SectionTitle>
              {attemptList.length === 0 ? (
                <Empty icon={Target} title="No quiz attempts yet" text="Your scores and grades will show here." />
              ) : (
                <div className="panel p-5">
                  <div className="flex items-end justify-between">
                    <div><p className="text-sm text-ink-soft">Average of your best scores</p><p className="font-display text-4xl font-semibold tabular-nums text-ink">{avgBest}%</p></div>
                    <span className="chip bg-gold-soft text-gold-dark">Grade {gradeFor(avgBest ?? 0).letter}</span>
                  </div>
                  <ul className="mt-4 space-y-2 border-t border-line pt-4">
                    {attemptList.slice(0, 3).map((a) => (
                      <li key={a.id} className="flex items-center justify-between gap-3 text-sm">
                        <span className="min-w-0 truncate">{a.quizzes?.title}</span>
                        <span className="shrink-0 font-semibold tabular-nums text-ink">{percent(a.score, a.total)}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>

            <section aria-labelledby="news-h">
              <SectionTitle action={<Link href="/notifications" className="link text-sm">See all</Link>}><span id="news-h">Announcements</span></SectionTitle>
              {(news ?? []).length === 0 ? (
                <Empty icon={Megaphone} title="No announcements yet" />
              ) : (
                <ul className="panel divide-y divide-line">
                  {((news ?? []) as Announcement[]).map((n) => (
                    <li key={n.id} className="p-4">
                      <p className="font-medium text-ink">{n.title}</p>
                      {n.body && <p className="mt-0.5 line-clamp-2 text-sm text-ink-soft">{n.body}</p>}
                      <p className="mt-1 text-xs text-ink-faint">{formatDate(n.created_at)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="awards-h">
              <SectionTitle><span id="awards-h">Achievements</span><span className="ml-2 text-sm font-normal text-ink-soft">{unlocked} of {awards.length}</span></SectionTitle>
              <ul className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                {awards.map((a) => (
                  <li key={a.id} className={cn('panel flex items-start gap-3 p-3.5 transition-transform', a.unlocked ? 'hover:-translate-y-0.5' : 'bg-bench shadow-none')}>
                    <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', a.unlocked ? 'bg-gold-soft text-gold-dark' : 'bg-bench-deep text-ink-faint')}><Award className="h-5 w-5" aria-hidden /></span>
                    <span>
                      <span className="block text-sm font-semibold text-ink">{a.title}</span>
                      <span className="block text-xs text-ink-soft">{a.unlocked ? 'Unlocked' : a.detail}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </PhRailShell>
  );
}
