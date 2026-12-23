import Link from 'next/link';
import { Check, FileText } from 'lucide-react';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getCourse, getUnits } from '@/lib/course-data';
import { groupByUnit } from '@/lib/group';
import { Empty } from '@/components/Empty';
import { cn } from '@/lib/utils';
import type { Resource } from '@/lib/types';

export const metadata = { title: 'Notes' };

export default async function Notes({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = await requireUser();
  const course = await getCourse(slug);
  if (!course) notFound();
  const supabase = await createClient();
  const [units, { data }, { data: done }] = await Promise.all([
    getUnits(course.id),
    supabase.from('resources').select('*').eq('course_id', course.id).eq('kind', 'note').order('created_at'),
    supabase.from('resource_progress').select('resource_id').eq('user_id', profile.id),
  ]);
  const doneIds = new Set((done ?? []).map((d: any) => d.resource_id));
  const groups = groupByUnit(units, (data ?? []) as Resource[]);
  if (!groups.length) return <Empty title="No notes yet" text="Your professor has not published notes for this course. Check back soon." />;

  return (
    <div className="space-y-8">
      {groups.map((g) => (
        <section key={g.key}>
          <h2 className="mb-3 text-lg font-semibold">{g.title}</h2>
          <ul className="panel divide-y divide-line">
            {g.items.map((r) => (
              <li key={r.id}>
                <Link href={`/courses/${slug}/notes/${r.id}`} className="flex items-center gap-3 p-4 hover:bg-bench">
                  <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-md2', doneIds.has(r.id) ? 'bg-good-tint text-good' : 'bg-litmus-tint text-litmus')}>
                    {doneIds.has(r.id) ? <Check className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{r.title}</span>
                    {r.description && <span className="block truncate text-sm text-ink-soft">{r.description}</span>}
                  </span>
                  <span className="text-sm text-ink-soft">{doneIds.has(r.id) ? 'Read' : 'Open'}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
