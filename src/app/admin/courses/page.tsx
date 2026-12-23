import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { requireProfessor } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getCourseMeta } from '@/lib/course-meta';
import { PageHeader } from '@/components/ui';
import { cn } from '@/lib/utils';
import type { Course } from '@/lib/types';

export const metadata = { title: 'Course content' };

export default async function CourseList() {
  await requireProfessor();
  const supabase = await createClient();
  const { data } = await supabase.from('courses').select('*').order('semester');
  return (
    <div className="space-y-8">
      <PageHeader title="Course content" description="Choose a course to add notes, videos, assignments and quizzes." />
      <div className="grid gap-5 md:grid-cols-2">
        {((data ?? []) as Course[]).map((c) => {
          const meta = getCourseMeta(c.slug, c.semester, c.title);
          return (
            <Link key={c.id} href={`/admin/courses/${c.slug}`} className="panel group block overflow-hidden transition-shadow hover:shadow-lift">
              <div className={cn('flex items-center justify-between border-b px-5 py-3', meta.theme.band)}>
                <span className={cn('text-sm font-semibold', meta.theme.text)}>{meta.semesterLabel}</span>
                {meta.code && <span className="text-xs text-ink-soft">Code {meta.code}</span>}
              </div>
              <div className="p-5">
                <h2 className="text-xl font-semibold">{meta.title}</h2>
                <p className="mt-2 text-sm text-ink-soft">{c.description || meta.blurb}</p>
                <p className="mt-4 flex items-center gap-1.5 text-sm font-semibold text-ink">Manage content <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden /></p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
