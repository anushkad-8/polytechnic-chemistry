import Link from 'next/link';
import { requireProfessor } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { Empty } from '@/components/Empty';
import { PageHeader, StatCard } from '@/components/ui';
import { BarChart3, ClipboardCheck, Users } from 'lucide-react';
import { ProgressStrip } from '@/components/ph';
import { cn, percent } from '@/lib/utils';
import type { Course } from '@/lib/types';

export const metadata = { title: 'Analytics' };

export default async function Analytics({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const { course: slug } = await searchParams;
  await requireProfessor();
  const supabase = await createClient();
  const { data: cs } = await supabase.from('courses').select('*').order('semester');
  const courses = (cs ?? []) as Course[];
  const course = courses.find((c) => c.slug === slug) ?? courses[0];
  if (!course) return <Empty title="No courses found" />;

  const [{ data: quizStats }, { data: qStats }, { data: students }] = await Promise.all([
    supabase.rpc('course_quiz_stats', { p_course: course.id }),
    supabase.rpc('course_question_stats', { p_course: course.id }),
    supabase.rpc('course_student_stats', { p_course: course.id }),
  ]);
  const quizzes = (quizStats ?? []) as any[];
  const studs = (students ?? []) as any[];
  const hardest = ((qStats ?? []) as any[])
    .filter((q) => q.answered >= 3)
    .map((q) => ({ ...q, rate: percent(q.correct, q.answered) }))
    .sort((a, b) => a.rate - b.rate)
    .slice(0, 5);
  const classAvg = studs.filter((s) => s.avg_pct != null);
  const avg = classAvg.length ? Math.round(classAvg.reduce((t, s) => t + Number(s.avg_pct), 0) / classAvg.length) : null;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Analytics"
        description="How your students are doing."
        action={
          <nav className="flex gap-1 rounded-md2 bg-bench-deep p-1" aria-label="Course">
            {courses.map((c) => (
              <Link key={c.id} href={`/admin/analytics?course=${c.slug}`} aria-current={c.id === course.id ? 'page' : undefined} className={cn('rounded-md px-3 py-1.5 text-sm font-medium', c.id === course.id ? 'bg-white text-ink shadow-card' : 'text-ink-soft hover:text-ink')}>{c.title}</Link>
            ))}
          </nav>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Enrolled students" value={studs.length} icon={Users} tone="sage" />
        <StatCard label="Average best quiz score" value={avg == null ? '–' : `${avg}%`} icon={BarChart3} tone="cool" />
        <StatCard label="Quiz attempts" value={quizzes.reduce((t, q) => t + q.attempts, 0)} icon={ClipboardCheck} tone="gold" />
      </div>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Quizzes</h2>
        {!quizzes.length ? <Empty title="No quizzes yet" /> : (
          <div className="panel overflow-x-auto">
            <table className="w-full min-w-[520px]">
              <thead className="border-b border-line bg-bench"><tr><th className="table-th">Quiz</th><th className="table-th">Students</th><th className="table-th">Attempts</th><th className="table-th">Average</th></tr></thead>
              <tbody className="divide-y divide-line">
                {quizzes.map((q) => (
                  <tr key={q.quiz_id}><td className="table-td font-medium">{q.title}</td><td className="table-td tabular-nums">{q.students}</td><td className="table-td tabular-nums">{q.attempts}</td><td className="table-td tabular-nums">{q.avg_pct != null ? `${q.avg_pct}%` : '–'}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-1 text-xl font-semibold">Hardest questions</h2>
        <p className="mb-3 text-sm text-ink-soft">Lowest correct rate, for questions answered at least 3 times. Good topics to revisit in class.</p>
        {!hardest.length ? <Empty title="Not enough data yet" text="This fills in once a few students have taken your quizzes." /> : (
          <ul className="panel divide-y divide-line">
            {hardest.map((q) => (
              <li key={q.question_id} className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0"><p className="line-clamp-2 text-sm font-medium">{q.question_text}</p><p className="text-xs text-ink-soft">{q.quiz_title}</p></div>
                <p className="shrink-0 text-right text-sm"><span className="font-display text-xl font-semibold tabular-nums">{q.rate}%</span><br /><span className="text-xs text-ink-soft">{q.correct}/{q.answered} correct</span></p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-semibold">Students</h2>
        {!studs.length ? <Empty title="No approved students yet" /> : (
          <div className="panel overflow-x-auto">
            <table className="w-full min-w-[720px]">
              <thead className="border-b border-line bg-bench"><tr><th className="table-th">Student</th><th className="table-th">Material viewed</th><th className="table-th">Assignments</th><th className="table-th">Quizzes taken</th><th className="table-th">Avg score</th></tr></thead>
              <tbody className="divide-y divide-line">
                {studs.map((s) => (
                  <tr key={s.user_id}>
                    <td className="table-td"><span className="font-medium">{s.full_name}</span><br /><span className="text-xs text-ink-soft">{s.enrollment_id} · {s.college_name}</span></td>
                    <td className="table-td w-44"><ProgressStrip value={percent(s.resources_done, s.resources_total)} label="Material viewed" /><span className="text-xs text-ink-soft">{s.resources_done}/{s.resources_total}</span></td>
                    <td className="table-td tabular-nums">{s.assignments_done}/{s.assignments_total}</td>
                    <td className="table-td tabular-nums">{s.quizzes_taken}/{quizzes.length}</td>
                    <td className={cn('table-td font-semibold tabular-nums', s.avg_pct != null && Number(s.avg_pct) < 40 && 'text-bad')}>{s.avg_pct != null ? `${s.avg_pct}%` : '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
