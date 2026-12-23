import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getCourse, getUnits } from '@/lib/course-data';
import { groupByUnit } from '@/lib/group';
import { youtubeId } from '@/lib/utils';
import { Empty } from '@/components/Empty';
import VideoCard from '@/components/VideoCard';
import type { Resource } from '@/lib/types';

export const metadata = { title: 'Video lectures' };

export default async function Videos({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = await requireUser();
  const course = await getCourse(slug);
  if (!course) notFound();
  const supabase = await createClient();
  const [units, { data }, { data: done }] = await Promise.all([
    getUnits(course.id),
    supabase.from('resources').select('*').eq('course_id', course.id).eq('kind', 'video').order('created_at'),
    supabase.from('resource_progress').select('resource_id').eq('user_id', profile.id),
  ]);
  const doneIds = new Set((done ?? []).map((d: any) => d.resource_id));
  const videos = ((data ?? []) as Resource[]).filter((v) => v.url && youtubeId(v.url));
  const groups = groupByUnit(units, videos);
  if (!groups.length) return <Empty title="No videos yet" text="Video lectures will appear here once your professor adds them." />;

  return (
    <div className="space-y-10">
      {groups.map((g) => (
        <section key={g.key}>
          <h2 className="mb-3 text-lg font-semibold">{g.title}</h2>
          <div className="grid gap-5 md:grid-cols-2">
            {g.items.map((v) => (
              <VideoCard key={v.id} id={v.id} slug={slug} title={v.title} description={v.description} videoId={youtubeId(v.url!)!} done={doneIds.has(v.id)} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
