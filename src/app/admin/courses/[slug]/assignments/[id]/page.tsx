import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';
import { requireProfessor } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { ActionForm } from '@/components/forms';
import { Empty } from '@/components/Empty';
import { formatDateTime } from '@/lib/utils';
import { gradeSubmission } from '../../../../actions';
import type { Assignment } from '@/lib/types';

export default async function Submissions({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  await requireProfessor();
  const supabase = await createClient();
  const { data } = await supabase.from('assignments').select('*').eq('id', id).maybeSingle();
  const a = data as Assignment | null;
  if (!a) notFound();

  const { data: subs } = await supabase.from('submissions').select('*, profiles(full_name,enrollment_id,college_name)').eq('assignment_id', id).order('submitted_at');
  const rows = await Promise.all(((subs ?? []) as any[]).map(async (s) => ({
    ...s,
    fileUrl: s.file_path ? (await supabase.storage.from('submissions').createSignedUrl(s.file_path, 3600)).data?.signedUrl : null,
  })));

  return (
    <div className="space-y-6">
      <Link href={`/admin/courses/${slug}?tab=assignments`} className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ArrowLeft className="h-4 w-4" /> Assignments</Link>
      <div>
        <h1 className="text-3xl font-semibold">{a.title}</h1>
        <p className="text-ink-soft">{rows.length} submitted · {a.max_marks} marks{a.due_at ? ` · due ${formatDateTime(a.due_at)}` : ''}</p>
      </div>
      {!rows.length ? <Empty title="No submissions yet" /> : (
        <ul className="space-y-4">
          {rows.map((s) => (
            <li key={s.id} className="panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{s.profiles.full_name}</p>
                  <p className="text-sm text-ink-soft">ID {s.profiles.enrollment_id} · {s.profiles.college_name}</p>
                </div>
                <p className="text-sm text-ink-soft">
                  {formatDateTime(s.submitted_at)}
                  {a.due_at && new Date(s.submitted_at) > new Date(a.due_at) && <span className="chip ml-2 bg-bad-tint text-bad">Late</span>}
                </p>
              </div>
              {s.answer_text && <p className="mt-3 whitespace-pre-line rounded-md2 bg-bench p-3 text-sm">{s.answer_text}</p>}
              {s.fileUrl && <p className="mt-3 text-sm"><a href={s.fileUrl} target="_blank" rel="noopener noreferrer" className="link">Open attached file</a></p>}
              <div className="mt-4 border-t border-line pt-4">
                <ActionForm action={gradeSubmission.bind(null, s.id, a.max_marks)} submitLabel={s.marks != null ? 'Update grade' : 'Save grade'} resetOnSuccess={false} buttonClassName="btn-sm">
                  <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
                    <div><label className="label">Marks (out of {a.max_marks})</label><input name="marks" type="number" step="0.5" min={0} max={a.max_marks} defaultValue={s.marks ?? ''} required className="input" /></div>
                    <div><label className="label">Feedback (optional)</label><input name="feedback" defaultValue={s.feedback ?? ''} className="input" /></div>
                  </div>
                </ActionForm>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
