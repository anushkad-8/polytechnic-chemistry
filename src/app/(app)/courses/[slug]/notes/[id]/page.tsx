import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getCourse } from '@/lib/course-data';
import PdfViewer from '@/components/PdfViewer';
import MarkDoneButton from '@/components/MarkDoneButton';
import type { Resource } from '@/lib/types';

export default async function NoteViewer({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const profile = await requireUser();
  const course = await getCourse(slug);
  if (!course) notFound();
  const supabase = await createClient();

  const { data } = await supabase.from('resources').select('*').eq('id', id).eq('course_id', course.id).eq('kind', 'note').maybeSingle();
  const note = data as Resource | null;
  if (!note || !note.storage_path) notFound();

  const [{ data: signed }, { data: done }] = await Promise.all([
    supabase.storage.from('course-files').createSignedUrl(note.storage_path, 3600),
    supabase.from('resource_progress').select('resource_id').eq('user_id', profile.id).eq('resource_id', id).maybeSingle(),
  ]);

  return (
    <div className="space-y-4">
      <Link href={`/courses/${slug}/notes`} className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ArrowLeft className="h-4 w-4" /> All notes</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">{note.title}</h2>
          {note.description && <p className="mt-1 text-ink-soft">{note.description}</p>}
        </div>
        <MarkDoneButton resourceId={note.id} slug={slug} done={!!done} label="Mark as read" />
      </div>
      {signed?.signedUrl ? <PdfViewer url={signed.signedUrl} /> : <p className="panel p-6 text-bad">This file is not available right now.</p>}
    </div>
  );
}
