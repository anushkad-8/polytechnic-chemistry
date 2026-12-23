import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { courseProgress } from '@/lib/progress';
import { getCourseMeta } from '@/lib/course-meta';
import { CourseTabs } from '@/components/CourseTabs';
import { ProgressStrip } from '@/components/ph';
import { PhRailShell } from '@/components/PhRail';
import { HexPattern } from '@/components/ui';
import LockedCourse from '@/components/LockedCourse';
import type { Course } from '@/lib/types';

export default async function CourseLayout({ children, params }: { children: React.ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = await requireUser();
  if (profile.role === 'professor') redirect(`/admin/courses/${slug}`);

  const supabase = await createClient();
  const { data } = await supabase.from('courses').select('*').eq('slug', slug).maybeSingle();
  if (!data) notFound();
  const course = data as Course;

  const { data: enr } = await supabase.from('enrollments').select('status').eq('course_id', course.id).eq('user_id', profile.id).maybeSingle();
  if (enr?.status !== 'approved') return <LockedCourse course={course} status={enr?.status ?? null} />;

  const meta = getCourseMeta(slug, course.semester, course.title);
  const p = await courseProgress(profile.id, course.id);

  return (
    <PhRailShell courseSlug={slug}>
      <div className={`relative overflow-hidden rounded-lg2 p-5 sm:p-7 ${meta.theme.hero}`}>
        <HexPattern className="pointer-events-none absolute -right-6 -top-4 w-72 text-white/15" />
        <nav aria-label="Breadcrumb" className="relative text-sm text-white/80">
          <Link href="/dashboard" className="hover:text-white">My courses</Link> <span aria-hidden>/</span> <span className="text-white">{meta.title}</span>
        </nav>
        <div className="relative mt-3 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip bg-white/20 text-white">{meta.semesterLabel || `Semester ${course.semester}`}</span>
              {meta.code && <span className="chip bg-white/20 text-white">Course code {meta.code}</span>}
            </div>
            <h1 className="mt-3 text-3xl font-semibold !text-white sm:text-4xl">{meta.title}</h1>
          </div>
          <div className="w-full sm:w-72">
            <div className="mb-1.5 flex justify-between text-sm"><span className="text-white/85">Your progress</span><span className="font-semibold tabular-nums text-white">{p.percent}%</span></div>
            <ProgressStrip value={p.percent} label="Course progress" tone="white" className="bg-white/25" />
          </div>
        </div>
      </div>
      <div className="mt-6"><CourseTabs slug={slug} counts={p} theme={meta.theme.key} /></div>
      <div className="pt-6">{children}</div>
    </PhRailShell>
  );
}
