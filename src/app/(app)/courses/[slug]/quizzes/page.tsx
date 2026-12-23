import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Timer } from 'lucide-react';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getCourse } from '@/lib/course-data';
import { gradeFor } from '@/lib/grading';
import { Empty } from '@/components/Empty';
import { percent } from '@/lib/utils';

export const metadata = { title: 'Quizzes' };

export default async function Quizzes({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = await requireUser();
  const course = await getCourse(slug);
  if (!course) notFound();
  const supabase = await createClient();
  const [{ data }, { data: att }] = await Promise.all([
    supabase.from('quizzes').select('*, questions(count)').eq('course_id', course.id).eq('is_published', true).order('created_at'),
    supabase.from('attempts').select('id,quiz_id,score,total').eq('user_id', profile.id).not('submitted_at', 'is', null).order('submitted_at', { ascending: false }),
  ]);
  const quizzes = (data ?? []) as any[];
  if (!quizzes.length) return <Empty title="No quizzes yet" text="Practice quizzes will appear here once they are published." />;

  const stats = new Map<string, { best: number; count: number; last: string }>();
  for (const a of (att ?? []) as any[]) {
    const pct = percent(a.score, a.total);
    const cur = stats.get(a.quiz_id);
    stats.set(a.quiz_id, { best: Math.max(cur?.best ?? 0, pct), count: (cur?.count ?? 0) + 1, last: cur?.last ?? a.id });
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {quizzes.map((q) => {
        const s = stats.get(q.id);
        const n = q.questions?.[0]?.count ?? 0;
        return (
          <div key={q.id} className="panel flex flex-col p-5">
            <h3 className="text-lg font-semibold">{q.title}</h3>
            {q.description && <p className="mt-1 text-sm text-ink-soft">{q.description}</p>}
            <p className="mt-3 flex items-center gap-3 text-sm text-ink-soft">
              <span>{n} questions</span>
              {q.time_limit_minutes && <span className="flex items-center gap-1"><Timer className="h-4 w-4" />{q.time_limit_minutes} min</span>}
            </p>
            {s && (
              <p className="mt-3 text-sm">Best score <strong className="tabular-nums">{s.best}%</strong> (grade {gradeFor(s.best).letter}) after {s.count} {s.count === 1 ? 'attempt' : 'attempts'}.</p>
            )}
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href={`/courses/${slug}/quizzes/${q.id}`} className="btn btn-primary">{s ? 'Try again' : 'Start quiz'}</Link>
              {s && <Link href={`/courses/${slug}/quizzes/${q.id}/result/${s.last}`} className="btn btn-secondary">Last result</Link>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
