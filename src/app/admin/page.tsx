import Link from 'next/link';
import { ArrowRight, BookOpenCheck, ClipboardCheck, Users, UserCheck } from 'lucide-react';
import { requireProfessor } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getCourseMeta } from '@/lib/course-meta';
import { ActionButton } from '@/components/forms';
import { Empty } from '@/components/Empty';
import { Initials, PageHeader, SectionTitle, StatCard } from '@/components/ui';
import { cn, formatDateTime } from '@/lib/utils';
import { decideEnrollment } from './actions';
import type { Course } from '@/lib/types';

export const metadata = { title: 'Overview' };

export default async function AdminHome() {
  const profile = await requireProfessor();
  const supabase = await createClient();

  const [{ data: courses }, { data: enr }, { data: ungraded }, { data: resources }, { data: quizzes }, { data: asg }, { data: pendingRows }] = await Promise.all([
    supabase.from('courses').select('*').order('semester'),
    supabase.from('enrollments').select('course_id,user_id,status'),
    supabase.from('submissions').select('id,submitted_at,assignment_id,profiles(full_name),assignments(title,courses(slug))').is('marks', null).order('submitted_at').limit(5),
    supabase.from('resources').select('course_id,kind'),
    supabase.from('quizzes').select('course_id,is_published'),
    supabase.from('assignments').select('course_id'),
    supabase.from('enrollments').select('id,requested_at,profiles(full_name,enrollment_id,college_name),courses(title)').eq('status', 'pending').order('requested_at').limit(5),
  ]);

  const enrolments = (enr ?? []) as any[];
  const pending = enrolments.filter((e) => e.status === 'pending').length;
  const students = new Set(enrolments.filter((e) => e.status === 'approved').map((e) => e.user_id)).size;
  const { count: ungradedCount } = await supabase.from('submissions').select('id', { count: 'exact', head: true }).is('marks', null);
  const publishedQuizzes = ((quizzes ?? []) as any[]).filter((q) => q.is_published).length;

  return (
    <div className="space-y-10">
      <PageHeader title={`Welcome, ${profile.full_name.split(' ')[0]}`} description="Here is what needs your attention today." />

      <section aria-label="Summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Waiting for approval" value={pending} icon={UserCheck} tone="gold" href="/admin/requests" hint={pending ? 'Review join requests' : 'All caught up'} />
        <StatCard label="Enrolled students" value={students} icon={Users} tone="sage" hint="Approved across both courses" />
        <StatCard label="Submissions to grade" value={ungradedCount ?? 0} icon={ClipboardCheck} tone="cool" hint={ungradedCount ? 'Oldest shown first below' : 'Nothing waiting'} />
        <StatCard label="Published quizzes" value={publishedQuizzes} icon={BookOpenCheck} tone="neutral" href="/admin/courses" />
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <SectionTitle action={<Link href="/admin/requests" className="link text-sm">See all</Link>}>Join requests</SectionTitle>
          {(pendingRows ?? []).length === 0 ? (
            <Empty icon={UserCheck} title="No pending requests" text="Students who enter a course code will appear here." />
          ) : (
            <ul className="panel divide-y divide-line">
              {(pendingRows as any[]).map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 p-4">
                  <Initials name={r.profiles.full_name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-ink">{r.profiles.full_name}</p>
                    <p className="truncate text-xs text-ink-soft">{r.courses.title} · {r.profiles.enrollment_id} · {r.profiles.college_name}</p>
                  </div>
                  <div className="flex gap-2">
                    <ActionButton variant="primary" action={decideEnrollment.bind(null, r.id, 'approved')}>Approve</ActionButton>
                    <ActionButton variant="danger" action={decideEnrollment.bind(null, r.id, 'rejected')}>Reject</ActionButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <SectionTitle>Waiting to be graded</SectionTitle>
          {(ungraded ?? []).length === 0 ? (
            <Empty icon={ClipboardCheck} title="Nothing to grade" text="Student submissions will appear here." />
          ) : (
            <ul className="panel divide-y divide-line">
              {(ungraded as any[]).map((s) => (
                <li key={s.id}>
                  <Link href={`/admin/courses/${s.assignments?.courses?.slug}/assignments/${s.assignment_id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-bench">
                    <span className="min-w-0"><span className="block truncate font-medium text-ink">{s.profiles?.full_name}</span><span className="block truncate text-xs text-ink-soft">{s.assignments?.title}</span></span>
                    <span className="shrink-0 text-xs text-ink-faint">{formatDateTime(s.submitted_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section>
        <SectionTitle>Your courses</SectionTitle>
        <div className="grid gap-5 md:grid-cols-2">
          {((courses ?? []) as Course[]).map((c) => {
            const meta = getCourseMeta(c.slug, c.semester, c.title);
            const mine = enrolments.filter((e) => e.course_id === c.id);
            const res = ((resources ?? []) as any[]).filter((r) => r.course_id === c.id);
            const stats = [
              ['Students', mine.filter((e) => e.status === 'approved').length],
              ['Notes', res.filter((r) => r.kind === 'note').length],
              ['Videos', res.filter((r) => r.kind === 'video').length],
              ['Assignments', ((asg ?? []) as any[]).filter((a) => a.course_id === c.id).length],
              ['Quizzes', ((quizzes ?? []) as any[]).filter((q) => q.course_id === c.id).length],
            ];
            return (
              <article key={c.id} className="panel overflow-hidden">
                <div className={cn('flex items-center justify-between border-b px-5 py-3', meta.theme.band)}>
                  <span className={cn('text-sm font-semibold', meta.theme.text)}>{meta.semesterLabel}</span>
                  {meta.code && <span className="text-xs text-ink-soft">Code {meta.code}</span>}
                </div>
                <div className="p-5">
                  <h3 className="text-xl font-semibold">{meta.title}</h3>
                  <dl className="mt-4 grid grid-cols-5 gap-2 text-center">
                    {stats.map(([k, v]) => (
                      <div key={k as string}><dd className="font-display text-xl font-semibold tabular-nums text-ink">{v}</dd><dt className="text-[11px] text-ink-soft">{k}</dt></div>
                    ))}
                  </dl>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link href={`/admin/courses/${c.slug}`} className="btn btn-primary btn-sm">Manage content <ArrowRight className="h-3.5 w-3.5" aria-hidden /></Link>
                    <Link href={`/admin/analytics?course=${c.slug}`} className="btn btn-secondary btn-sm">Analytics</Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
