import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getCourse } from '@/lib/course-data';
import { Empty } from '@/components/Empty';
import { cn, formatDateTime } from '@/lib/utils';
import type { Assignment, Submission } from '@/lib/types';

export const metadata = { title: 'Assignments' };

export default async function Assignments({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = await requireUser();
  const course = await getCourse(slug);
  if (!course) notFound();
  const supabase = await createClient();
  const [{ data }, { data: subs }] = await Promise.all([
    supabase.from('assignments').select('*').eq('course_id', course.id).order('due_at', { nullsFirst: false }),
    supabase.from('submissions').select('*').eq('user_id', profile.id),
  ]);
  const list = (data ?? []) as Assignment[];
  const byAsg = new Map(((subs ?? []) as Submission[]).map((s) => [s.assignment_id, s]));
  if (!list.length) return <Empty title="No assignments yet" text="Assignments and their deadlines will appear here." />;

  return (
    <ul className="panel divide-y divide-line">
      {list.map((a) => {
        const s = byAsg.get(a.id);
        const overdue = a.due_at && new Date(a.due_at).getTime() < Date.now();
        const status = s?.marks != null ? { t: `Graded ${s.marks}/${a.max_marks}`, c: 'bg-good-tint text-good' } : s ? { t: 'Submitted', c: 'bg-litmus-tint text-litmus-dark' } : overdue ? { t: 'Overdue', c: 'bg-bad-tint text-bad' } : { t: 'To do', c: 'bg-warn-tint text-warn' };
        return (
          <li key={a.id}>
            <Link href={`/courses/${slug}/assignments/${a.id}`} className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-bench sm:p-5">
              <div>
                <p className="font-semibold">{a.title}</p>
                <p className="text-sm text-ink-soft">{a.due_at ? `Due ${formatDateTime(a.due_at)}` : 'No deadline'} · {a.max_marks} marks</p>
              </div>
              <span className={cn('chip', status.c)}>{status.t}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
