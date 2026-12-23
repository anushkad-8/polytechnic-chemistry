import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, BookOpen, CalendarClock, ClipboardCheck, FileText, Megaphone, PlayCircle, Trophy } from 'lucide-react';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getCourse } from '@/lib/course-data';
import { courseProgress } from '@/lib/progress';
import { getCourseMeta } from '@/lib/course-meta';
import { gradeFor } from '@/lib/grading';
import { cn, formatDate, formatDateTime, percent } from '@/lib/utils';
import { ProgressStrip } from '@/components/ph';
import { Empty } from '@/components/Empty';
import { SectionTitle } from '@/components/ui';

export const metadata = { title: 'Course overview' };

export default async function CourseOverview({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = await requireUser();
  const course = await getCourse(slug);
  if (!course) notFound();
  const meta = getCourseMeta(slug, course.semester, course.title);
  const supabase = await createClient();

  const [p, { data: asg }, { data: subs }, { data: news }, { data: att }] = await Promise.all([
    courseProgress(profile.id, course.id),
    supabase.from('assignments').select('id,title,due_at').eq('course_id', course.id).not('due_at', 'is', null).gt('due_at', new Date().toISOString()).order('due_at').limit(10),
    supabase.from('submissions').select('assignment_id').eq('user_id', profile.id),
    supabase.from('announcements').select('id,title,body,created_at').or(`course_id.eq.${course.id},course_id.is.null`).order('created_at', { ascending: false }).limit(3),
    supabase.from('attempts').select('id,quiz_id,score,total,submitted_at,quizzes!inner(title,course_id)').eq('user_id', profile.id).eq('quizzes.course_id', course.id).not('submitted_at', 'is', null).order('submitted_at', { ascending: false }).limit(4),
  ]);

  const submitted = new Set((subs ?? []).map((s: any) => s.assignment_id));
  const upcoming = ((asg ?? []) as any[]).filter((a) => !submitted.has(a.id)).slice(0, 4);
  const attempts = (att ?? []) as any[];

  const sections = [
    { key: 'notes', label: 'Notes', text: 'Read unit-wise notes and slides.', icon: FileText, ...p.notes },
    { key: 'videos', label: 'Video lectures', text: 'Watch lectures for each unit.', icon: PlayCircle, ...p.videos },
    { key: 'assignments', label: 'Assignments', text: 'Submit work and see your marks.', icon: BookOpen, ...p.assignments },
    { key: 'quizzes', label: 'Quizzes', text: 'Practise with MCQs and get feedback.', icon: ClipboardCheck, ...p.quizzes },
  ];

  return (
    <div className="space-y-8">
      <section aria-label="Course sections" className="grid gap-4 sm:grid-cols-2">
        {sections.map(({ key, label, text, icon: Icon, done, total }) => (
          <Link key={key} href={`/courses/${slug}/${key}`} className="panel group block p-5 transition-shadow hover:shadow-lift">
            <div className="flex items-start gap-4">
              <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-md2', meta.theme.iconWrap)}><Icon className="h-5 w-5" aria-hidden /></span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-sans text-base font-semibold text-ink">{label}</h2>
                  <ArrowRight className="h-4 w-4 text-ink-faint transition-transform group-hover:translate-x-0.5" aria-hidden />
                </div>
                <p className="text-sm text-ink-soft">{text}</p>
                <div className="mt-3 flex items-center gap-3">
                  <ProgressStrip value={percent(done, total)} tone={meta.theme.tone} label={`${label} progress`} className="flex-1" />
                  <span className="text-xs tabular-nums text-ink-soft">{total ? `${done} of ${total}` : 'Nothing yet'}</span>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </section>

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <SectionTitle>Next up</SectionTitle>
          {upcoming.length === 0 ? (
            <Empty icon={CalendarClock} title="No upcoming deadlines" text="Assignments with a deadline will appear here." />
          ) : (
            <ul className="panel divide-y divide-line">
              {upcoming.map((a) => (
                <li key={a.id}>
                  <Link href={`/courses/${slug}/assignments/${a.id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-bench">
                    <span className="min-w-0 font-medium text-ink">{a.title}</span>
                    <span className="shrink-0 text-sm text-warn">Due {formatDateTime(a.due_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <SectionTitle action={<Link href={`/courses/${slug}/quizzes`} className="link text-sm">All quizzes</Link>}>Recent quiz results</SectionTitle>
          {attempts.length === 0 ? (
            <Empty icon={Trophy} title="No quizzes attempted yet" text="Your scores and grades will appear here." />
          ) : (
            <ul className="panel divide-y divide-line">
              {attempts.map((a) => {
                const pct = percent(a.score, a.total);
                return (
                  <li key={a.id}>
                    <Link href={`/courses/${slug}/quizzes/${a.quiz_id}/result/${a.id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-bench">
                      <span className="min-w-0"><span className="block truncate font-medium text-ink">{a.quizzes?.title}</span><span className="text-xs text-ink-faint">{formatDate(a.submitted_at)}</span></span>
                      <span className={cn('chip shrink-0', meta.theme.chip)}>{pct}% · {gradeFor(pct).letter}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section>
        <SectionTitle action={<Link href="/notifications" className="link text-sm">All notifications</Link>}>Announcements</SectionTitle>
        {(news ?? []).length === 0 ? (
          <Empty icon={Megaphone} title="No announcements" text="Updates from your professor will appear here." />
        ) : (
          <ul className="panel divide-y divide-line">
            {(news as any[]).map((n) => (
              <li key={n.id} className="p-4">
                <p className="font-medium text-ink">{n.title}</p>
                {n.body && <p className="mt-0.5 line-clamp-2 text-sm text-ink-soft">{n.body}</p>}
                <p className="mt-1 text-xs text-ink-faint">{formatDate(n.created_at)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
