import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';
import { requireUser } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getCourse } from '@/lib/course-data';
import { formatDateTime } from '@/lib/utils';
import PdfViewer from '@/components/PdfViewer';
import SubmissionForm from '@/components/SubmissionForm';
import type { Assignment, Submission } from '@/lib/types';

export default async function AssignmentPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const profile = await requireUser();
  const course = await getCourse(slug);
  if (!course) notFound();
  const supabase = await createClient();

  const { data } = await supabase.from('assignments').select('*').eq('id', id).eq('course_id', course.id).maybeSingle();
  const a = data as Assignment | null;
  if (!a) notFound();

  const { data: sub } = await supabase.from('submissions').select('*').eq('assignment_id', id).eq('user_id', profile.id).maybeSingle();
  const s = sub as Submission | null;
  const graded = s?.marks != null;
  const overdue = a.due_at && new Date(a.due_at).getTime() < Date.now();
  const fileUrl = a.file_path ? (await supabase.storage.from('course-files').createSignedUrl(a.file_path, 3600)).data?.signedUrl : null;

  return (
    <div className="max-w-3xl space-y-6">
      <Link href={`/courses/${slug}/assignments`} className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ArrowLeft className="h-4 w-4" /> All assignments</Link>
      <div>
        <h2 className="text-2xl font-semibold">{a.title}</h2>
        <p className={`mt-1 text-sm ${overdue ? 'text-bad' : 'text-ink-soft'}`}>{a.due_at ? `${overdue ? 'Was due' : 'Due'} ${formatDateTime(a.due_at)}` : 'No deadline'} · {a.max_marks} marks</p>
      </div>
      {a.instructions && <div className="panel whitespace-pre-line p-5 text-[15px]">{a.instructions}</div>}
      {fileUrl && <PdfViewer url={fileUrl} />}

      {graded && (
        <div className="panel border-good/40 bg-good-tint p-5">
          <p className="text-sm font-semibold text-good">Graded</p>
          <p className="mt-1 font-display text-3xl font-semibold">{s!.marks}<span className="text-lg text-ink-soft"> / {a.max_marks}</span></p>
          {s!.feedback && <p className="mt-3 whitespace-pre-line text-sm">{s!.feedback}</p>}
        </div>
      )}

      <section className="panel p-5">
        <h3 className="mb-1 text-lg font-semibold">Your submission</h3>
        {s && <p className="mb-4 text-sm text-ink-soft">Submitted {formatDateTime(s.submitted_at)}{overdue && new Date(s.submitted_at) > new Date(a.due_at!) ? ' (late)' : ''}</p>}
        {graded ? (
          <p className="whitespace-pre-line text-sm text-ink-soft">{s!.answer_text || 'You attached a file.'}</p>
        ) : (
          <SubmissionForm assignmentId={a.id} userId={profile.id} existingText={s?.answer_text ?? ''} hasFile={!!s?.file_path} />
        )}
      </section>
    </div>
  );
}
