'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Paperclip } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { uploadFile } from '@/lib/upload';

const OK = ['application/pdf', 'image/jpeg', 'image/png'];

export default function SubmissionForm({ assignmentId, userId, existingText, hasFile }: { assignmentId: string; userId: string; existingText: string; hasFile: boolean }) {
  const router = useRouter();
  const [text, setText] = useState(existingText);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (file && !OK.includes(file.type)) return setMsg({ ok: false, text: 'Attach a PDF, JPG or PNG file.' });
    if (file && file.size > 10 * 1024 * 1024) return setMsg({ ok: false, text: 'The file must be under 10 MB.' });
    if (!text.trim() && !file && !hasFile) return setMsg({ ok: false, text: 'Write an answer or attach a file.' });
    setBusy(true);
    try {
      const path = file ? await uploadFile('submissions', `${userId}/${assignmentId}`, file) : null;
      const { error } = await createClient().rpc('submit_assignment', { p_assignment_id: assignmentId, p_text: text, p_file_path: path });
      if (error) throw new Error(error.message);
      setMsg({ ok: true, text: 'Submitted. You can update it until it is graded.' });
      setFile(null);
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'Could not submit. Try again.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="answer" className="label">Your answer</label>
        <textarea id="answer" rows={6} value={text} onChange={(e) => setText(e.target.value)} className="input" placeholder="Type your answer here (optional if you attach a file)" />
      </div>
      <div>
        <label className="label" htmlFor="file">Attach a file (optional)</label>
        <label htmlFor="file" className="flex cursor-pointer items-center gap-2 rounded-md2 border border-dashed border-line bg-bench px-4 py-3 text-sm text-ink-soft hover:border-litmus">
          <Paperclip className="h-4 w-4" aria-hidden />
          <span className="truncate">{file ? file.name : hasFile ? 'A file is already attached. Choose another to replace it.' : 'PDF, JPG or PNG, up to 10 MB. A photo of handwritten work is fine.'}</span>
        </label>
        <input id="file" type="file" accept=".pdf,.jpg,.jpeg,.png" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </div>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`rounded-md2 px-3 py-2 text-sm ${msg.ok ? 'bg-good-tint text-good' : 'bg-bad-tint text-bad'}`}>{msg.text}</p>}
      <button disabled={busy} className="btn btn-primary">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{busy ? 'Submitting' : hasFile || existingText ? 'Update submission' : 'Submit assignment'}</button>
    </form>
  );
}
