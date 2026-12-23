'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { uploadFile } from '@/lib/upload';
import { createClient } from '@/lib/supabase/client';
import { addNote, createAssignment, createQuiz } from '@/app/admin/actions';
import type { Unit } from '@/lib/types';

type Msg = { ok: boolean; text: string } | null;

function Notice({ m }: { m: Msg }) {
  if (!m) return null;
  return <p role={m.ok ? 'status' : 'alert'} className={`rounded-md2 px-3 py-2 text-sm ${m.ok ? 'bg-good-tint text-good' : 'bg-bad-tint text-bad'}`}>{m.text}</p>;
}

function UnitSelect({ units, name = 'unit' }: { units: Unit[]; name?: string }) {
  return (
    <select name={name} className="input" defaultValue="">
      <option value="">No unit (shown under "Other material")</option>
      {units.map((u) => <option key={u.id} value={u.id}>Unit {u.number}: {u.title}</option>)}
    </select>
  );
}

export function NoteUploadForm({ courseId, units }: { courseId: string; units: Unit[] }) {
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get('file') as File;
    if (!file || !file.size) return setMsg({ ok: false, text: 'Choose a PDF file.' });
    if (file.type !== 'application/pdf') return setMsg({ ok: false, text: 'Only PDF files are supported. In PowerPoint, use File > Export > PDF.' });
    if (file.size > 25 * 1024 * 1024) return setMsg({ ok: false, text: 'The file must be under 25 MB.' });
    setBusy(true); setMsg(null);
    let path: string | null = null;
    try {
      path = await uploadFile('course-files', courseId, file);
      const res = await addNote({ courseId, unitId: String(fd.get('unit') ?? ''), title: String(fd.get('title') ?? ''), description: String(fd.get('description') ?? ''), path });
      if (res?.error) {
        await createClient().storage.from('course-files').remove([path]);
        setMsg({ ok: false, text: res.error });
      } else {
        setMsg({ ok: true, text: res?.success ?? 'Published.' });
        ref.current?.reset();
        router.refresh();
      }
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'Upload failed.' });
    } finally { setBusy(false); }
  }

  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Title</label><input name="title" required className="input" placeholder="e.g. Unit 2: Water treatment" /></div>
        <div><label className="label">Unit</label><UnitSelect units={units} /></div>
      </div>
      <div><label className="label">Short description (optional)</label><input name="description" className="input" /></div>
      <div>
        <label className="label">PDF file</label>
        <input name="file" type="file" accept="application/pdf" required className="input file:mr-3 file:rounded-md file:border-0 file:bg-bench-deep file:px-3 file:py-1.5 file:text-sm" />
        <p className="hint">Have a PowerPoint? Export it as PDF first. Students read it in the browser and cannot download it from the site.</p>
      </div>
      <Notice m={msg} />
      <button disabled={busy} className="btn btn-primary">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{busy ? 'Uploading' : 'Upload and publish'}</button>
    </form>
  );
}

export function AssignmentForm({ courseId, units }: { courseId: string; units: Unit[] }) {
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const file = fd.get('file') as File | null;
    if (file && file.size && (file.type !== 'application/pdf' || file.size > 25 * 1024 * 1024)) return setMsg({ ok: false, text: 'The attachment must be a PDF under 25 MB.' });
    setBusy(true); setMsg(null);
    let path: string | null = null;
    try {
      if (file && file.size) path = await uploadFile('course-files', courseId, file);
      const res = await createAssignment({
        courseId, unitId: String(fd.get('unit') ?? ''), title: String(fd.get('title') ?? ''), instructions: String(fd.get('instructions') ?? ''),
        dueAt: String(fd.get('due') ?? ''), maxMarks: parseInt(String(fd.get('marks') ?? '10'), 10), filePath: path,
      });
      if (res?.error) {
        if (path) await createClient().storage.from('course-files').remove([path]);
        setMsg({ ok: false, text: res.error });
      } else { setMsg({ ok: true, text: res?.success ?? 'Published.' }); ref.current?.reset(); router.refresh(); }
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'Upload failed.' });
    } finally { setBusy(false); }
  }

  return (
    <form ref={ref} onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Title</label><input name="title" required className="input" /></div>
        <div><label className="label">Unit</label><UnitSelect units={units} /></div>
      </div>
      <div><label className="label">Instructions</label><textarea name="instructions" rows={4} className="input" /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Deadline (India time)</label><input name="due" type="datetime-local" className="input" /></div>
        <div><label className="label">Maximum marks</label><input name="marks" type="number" min={1} max={1000} defaultValue={10} required className="input" /></div>
      </div>
      <div>
        <label className="label">Question paper PDF (optional)</label>
        <input name="file" type="file" accept="application/pdf" className="input file:mr-3 file:rounded-md file:border-0 file:bg-bench-deep file:px-3 file:py-1.5 file:text-sm" />
      </div>
      <Notice m={msg} />
      <button disabled={busy} className="btn btn-primary">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{busy ? 'Publishing' : 'Publish assignment'}</button>
    </form>
  );
}

type QDraft = { text: string; options: string[]; correct: number; explanation: string };
const blank = (): QDraft => ({ text: '', options: ['', '', '', ''], correct: 0, explanation: '' });

export function QuizBuilder({ courseId, units }: { courseId: string; units: Unit[] }) {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [unitId, setUnitId] = useState('');
  const [timeLimit, setTimeLimit] = useState('');
  const [qs, setQs] = useState<QDraft[]>([blank()]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);

  const patch = (i: number, p: Partial<QDraft>) => setQs((l) => l.map((q, n) => (n === i ? { ...q, ...p } : q)));

  async function save(publish: boolean) {
    setBusy(true); setMsg(null);
    const res = await createQuiz({ courseId, unitId, title, description, timeLimit, publish, questions: qs });
    setBusy(false);
    if (res?.error) return setMsg({ ok: false, text: res.error });
    setMsg({ ok: true, text: res?.success ?? 'Saved.' });
    setTitle(''); setDescription(''); setTimeLimit(''); setQs([blank()]);
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Quiz title</label><input value={title} onChange={(e) => setTitle(e.target.value)} className="input" placeholder="e.g. Unit 1 practice quiz" /></div>
        <div>
          <label className="label">Unit</label>
          <select value={unitId} onChange={(e) => setUnitId(e.target.value)} className="input">
            <option value="">No unit</option>
            {units.map((u) => <option key={u.id} value={u.id}>Unit {u.number}: {u.title}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2"><label className="label">Description (optional)</label><input value={description} onChange={(e) => setDescription(e.target.value)} className="input" /></div>
        <div><label className="label">Time limit in minutes (optional)</label><input value={timeLimit} onChange={(e) => setTimeLimit(e.target.value)} type="number" min={1} className="input" placeholder="Leave empty for no limit" /></div>
      </div>

      <div className="space-y-4">
        {qs.map((q, i) => (
          <fieldset key={i} className="rounded-lg2 border border-line bg-bench p-4">
            <div className="mb-3 flex items-center justify-between">
              <legend className="font-display text-base font-semibold">Question {i + 1}</legend>
              {qs.length > 1 && <button type="button" onClick={() => setQs((l) => l.filter((_, n) => n !== i))} className="btn btn-danger btn-sm" aria-label={`Remove question ${i + 1}`}><Trash2 className="h-4 w-4" /></button>}
            </div>
            <textarea value={q.text} onChange={(e) => patch(i, { text: e.target.value })} rows={2} className="input" placeholder="Type the question" aria-label={`Question ${i + 1} text`} />
            <div className="mt-3 space-y-2">
              {q.options.map((o, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input type="radio" name={`correct-${i}`} checked={q.correct === idx} onChange={() => patch(i, { correct: idx })} aria-label={`Option ${String.fromCharCode(65 + idx)} is correct`} className="h-4 w-4 accent-[#1B7F55]" />
                  <span className="w-5 text-sm font-semibold text-ink-soft">{String.fromCharCode(65 + idx)}</span>
                  <input value={o} onChange={(e) => patch(i, { options: q.options.map((x, n) => (n === idx ? e.target.value : x)) })} className="input" placeholder={idx < 2 ? 'Option (required)' : 'Option (optional)'} />
                </div>
              ))}
              <p className="hint">Select the circle next to the correct option.</p>
            </div>
            <input value={q.explanation} onChange={(e) => patch(i, { explanation: e.target.value })} className="input mt-3" placeholder="Why is this the answer? (optional, shown to students after the quiz)" />
          </fieldset>
        ))}
        <button type="button" onClick={() => setQs((l) => [...l, blank()])} className="btn btn-secondary"><Plus className="h-4 w-4" />Add question</button>
      </div>

      <Notice m={msg} />
      <div className="flex flex-wrap gap-2">
        <button disabled={busy} onClick={() => save(true)} className="btn btn-primary">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Publish quiz</button>
        <button disabled={busy} onClick={() => save(false)} className="btn btn-secondary">Save as draft</button>
      </div>
    </div>
  );
}
