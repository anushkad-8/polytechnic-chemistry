import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireProfessor } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { getCourse, getUnits } from '@/lib/course-data';
import { ActionButton, ActionForm } from '@/components/forms';
import { Empty } from '@/components/Empty';
import { getCourseMeta } from '@/lib/course-meta';
import { AssignmentForm, NoteUploadForm, QuizBuilder } from '@/components/admin/forms';
import { cn, formatDateTime, youtubeId } from '@/lib/utils';
import { addUnit, addVideo, deleteAssignment, deleteQuiz, deleteResource, deleteUnit, toggleQuiz, updateCourseCode } from '../../actions';
import type { Assignment, Resource, Unit } from '@/lib/types';

const TABS = [['notes', 'Notes'], ['videos', 'Videos'], ['assignments', 'Assignments'], ['quizzes', 'Quizzes'], ['setup', 'Units and code']] as const;

export default async function ManageCourse({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ tab?: string }> }) {
  const { slug } = await params;
  const { tab: t } = await searchParams;
  const tab = TABS.some(([k]) => k === t) ? t! : 'notes';
  await requireProfessor();
  const course = await getCourse(slug);
  if (!course) notFound();
  const supabase = await createClient();
  const units = await getUnits(course.id);
  const unitName = (id: string | null) => { const u = units.find((x) => x.id === id); return u ? `Unit ${u.number}: ${u.title}` : 'No unit'; };
  const meta = getCourseMeta(slug, course.semester, course.title);
  const [{ data: rs }, { count: nAsg }, { count: nQz }] = await Promise.all([
    supabase.from('resources').select('kind').eq('course_id', course.id),
    supabase.from('assignments').select('id', { count: 'exact', head: true }).eq('course_id', course.id),
    supabase.from('quizzes').select('id', { count: 'exact', head: true }).eq('course_id', course.id),
  ]);
  const counts: Record<string, number> = {
    notes: (rs ?? []).filter((r: any) => r.kind === 'note').length,
    videos: (rs ?? []).filter((r: any) => r.kind === 'video').length,
    assignments: nAsg ?? 0,
    quizzes: nQz ?? 0,
    setup: units.length,
  };

  return (
    <div className="space-y-6">
      <div className={cn('rounded-lg2 border p-5 sm:p-6', meta.theme.band)}>
        <nav aria-label="Breadcrumb" className="text-sm text-ink-soft"><Link href="/admin/courses" className="hover:text-ink">Course content</Link> <span aria-hidden>/</span> <span className="text-ink">{meta.title}</span></nav>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-semibold">{meta.title}</h1>
            <p className="mt-1 text-sm text-ink-soft">{meta.semesterLabel}{meta.code ? ` · Course code ${meta.code}` : ''}</p>
          </div>
          <Link href={`/admin/analytics?course=${slug}`} className="btn btn-secondary btn-sm">View analytics</Link>
        </div>
      </div>
      <nav className="-mx-4 overflow-x-auto px-4" aria-label="Sections">
        <ul className="flex min-w-max gap-1 border-b border-line">
          {TABS.map(([k, label]) => (
            <li key={k}>
              <Link href={`/admin/courses/${slug}?tab=${k}`} aria-current={tab === k ? 'page' : undefined} className={cn('-mb-px flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors', tab === k ? meta.theme.tabActive : 'border-transparent text-ink-soft hover:text-ink')}>
                {label}<span className="rounded-full bg-bench-deep px-2 py-0.5 text-xs tabular-nums text-ink-soft">{counts[k]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {tab === 'notes' && <Notes courseId={course.id} units={units} unitName={unitName} />}
      {tab === 'videos' && <Videos courseId={course.id} units={units} unitName={unitName} />}
      {tab === 'assignments' && <Assignments courseId={course.id} slug={slug} units={units} unitName={unitName} />}
      {tab === 'quizzes' && <Quizzes courseId={course.id} units={units} unitName={unitName} />}
      {tab === 'setup' && <Setup courseId={course.id} units={units} />}
    </div>
  );
}

type Sub = { courseId: string; units: Unit[]; unitName: (id: string | null) => string };

async function Notes({ courseId, units, unitName }: Sub) {
  const supabase = await createClient();
  const { data } = await supabase.from('resources').select('*').eq('course_id', courseId).eq('kind', 'note').order('created_at', { ascending: false });
  const list = (data ?? []) as Resource[];
  return (
    <div className="space-y-8">
      <section className="panel p-5"><h2 className="mb-4 text-lg font-semibold">Add notes or slides</h2><NoteUploadForm courseId={courseId} units={units} /></section>
      <section>
        <h2 className="mb-3 text-lg font-semibold">Published notes ({list.length})</h2>
        {!list.length ? <Empty title="Nothing uploaded yet" /> : (
          <ul className="panel divide-y divide-line">
            {list.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0"><p className="font-medium">{r.title}</p><p className="text-sm text-ink-soft">{unitName(r.unit_id)}</p></div>
                <ActionButton variant="danger" confirm="Delete this note? Students lose access and their read ticks for it." action={deleteResource.bind(null, r.id)}>Delete</ActionButton>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

async function Videos({ courseId, units, unitName }: Sub) {
  const supabase = await createClient();
  const { data } = await supabase.from('resources').select('*').eq('course_id', courseId).eq('kind', 'video').order('created_at', { ascending: false });
  const list = (data ?? []) as Resource[];
  return (
    <div className="space-y-8">
      <section className="panel p-5">
        <h2 className="mb-4 text-lg font-semibold">Add a YouTube lecture</h2>
        <ActionForm action={addVideo.bind(null, courseId)} submitLabel="Add video" pendingText="Adding">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Title</label><input name="title" required className="input" /></div>
            <div><label className="label">Unit</label>
              <select name="unit" className="input" defaultValue=""><option value="">No unit</option>{units.map((u) => <option key={u.id} value={u.id}>Unit {u.number}: {u.title}</option>)}</select>
            </div>
          </div>
          <div><label className="label">YouTube link</label><input name="url" required className="input" placeholder="https://www.youtube.com/watch?v=..." /></div>
          <div><label className="label">Description (optional)</label><input name="description" className="input" /></div>
        </ActionForm>
      </section>
      <section>
        <h2 className="mb-3 text-lg font-semibold">Added videos ({list.length})</h2>
        {!list.length ? <Empty title="No videos yet" /> : (
          <ul className="panel divide-y divide-line">
            {list.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0"><p className="font-medium">{r.title}</p><p className="text-sm text-ink-soft">{unitName(r.unit_id)}{r.url && !youtubeId(r.url) ? ' · invalid link' : ''}</p></div>
                <ActionButton variant="danger" confirm="Remove this video?" action={deleteResource.bind(null, r.id)}>Delete</ActionButton>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

async function Assignments({ courseId, slug, units, unitName }: Sub & { slug: string }) {
  const supabase = await createClient();
  const [{ data }, { data: subs }] = await Promise.all([
    supabase.from('assignments').select('*').eq('course_id', courseId).order('created_at', { ascending: false }),
    supabase.from('submissions').select('assignment_id,marks'),
  ]);
  const list = (data ?? []) as Assignment[];
  return (
    <div className="space-y-8">
      <section className="panel p-5"><h2 className="mb-4 text-lg font-semibold">Create an assignment</h2><AssignmentForm courseId={courseId} units={units} /></section>
      <section>
        <h2 className="mb-3 text-lg font-semibold">Assignments ({list.length})</h2>
        {!list.length ? <Empty title="No assignments yet" /> : (
          <ul className="panel divide-y divide-line">
            {list.map((a) => {
              const mine = (subs ?? []).filter((s: any) => s.assignment_id === a.id);
              const ungraded = mine.filter((s: any) => s.marks == null).length;
              return (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="font-medium">{a.title}</p>
                    <p className="text-sm text-ink-soft">{unitName(a.unit_id)} · {a.due_at ? `due ${formatDateTime(a.due_at)}` : 'no deadline'} · {mine.length} submitted, {ungraded} to grade</p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/admin/courses/${slug}/assignments/${a.id}`} className="btn btn-secondary btn-sm">Submissions</Link>
                    <ActionButton variant="danger" confirm="Delete this assignment and all its submissions?" action={deleteAssignment.bind(null, a.id)}>Delete</ActionButton>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

async function Quizzes({ courseId, units, unitName }: Sub) {
  const supabase = await createClient();
  const { data } = await supabase.from('quizzes').select('*, questions(count)').eq('course_id', courseId).order('created_at', { ascending: false });
  const list = (data ?? []) as any[];
  return (
    <div className="space-y-8">
      <section className="panel p-5"><h2 className="mb-4 text-lg font-semibold">Create a quiz</h2><QuizBuilder courseId={courseId} units={units} /></section>
      <section>
        <h2 className="mb-3 text-lg font-semibold">Quizzes ({list.length})</h2>
        {!list.length ? <Empty title="No quizzes yet" /> : (
          <ul className="panel divide-y divide-line">
            {list.map((q) => (
              <li key={q.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="font-medium">{q.title} <span className={cn('chip ml-1', q.is_published ? 'bg-good-tint text-good' : 'bg-bench-deep text-ink-soft')}>{q.is_published ? 'Published' : 'Draft'}</span></p>
                  <p className="text-sm text-ink-soft">{unitName(q.unit_id)} · {q.questions?.[0]?.count ?? 0} questions{q.time_limit_minutes ? ` · ${q.time_limit_minutes} min` : ''}</p>
                </div>
                <div className="flex gap-2">
                  <ActionButton action={toggleQuiz.bind(null, q.id, !q.is_published)}>{q.is_published ? 'Unpublish' : 'Publish'}</ActionButton>
                  <ActionButton variant="danger" confirm="Delete this quiz and all student attempts?" action={deleteQuiz.bind(null, q.id)}>Delete</ActionButton>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

async function Setup({ courseId, units }: { courseId: string; units: Unit[] }) {
  const supabase = await createClient();
  const { data } = await supabase.from('course_codes').select('code').eq('course_id', courseId).maybeSingle();
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section className="panel p-5">
        <h2 className="text-lg font-semibold">Course code</h2>
        <p className="mb-4 mt-1 text-sm text-ink-soft">Students enter this code to request access. You still approve each student. Changing it does not affect students already approved.</p>
        <ActionForm action={updateCourseCode.bind(null, courseId)} submitLabel="Save code" resetOnSuccess={false}>
          <input name="code" required defaultValue={data?.code ?? ''} className="input font-mono uppercase" aria-label="Course code" />
        </ActionForm>
      </section>
      <section className="panel p-5">
        <h2 className="text-lg font-semibold">Units</h2>
        <p className="mb-4 mt-1 text-sm text-ink-soft">Notes, videos, assignments and quizzes are grouped under these.</p>
        {units.length > 0 && (
          <ul className="mb-4 divide-y divide-line rounded-md2 border border-line">
            {units.map((u) => (
              <li key={u.id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
                <span>Unit {u.number}: {u.title}</span>
                <ActionButton variant="danger" confirm="Delete this unit? Its material stays but moves to 'Other material'." action={deleteUnit.bind(null, u.id)}>Delete</ActionButton>
              </li>
            ))}
          </ul>
        )}
        <ActionForm action={addUnit.bind(null, courseId)} submitLabel="Add unit" pendingText="Adding">
          <div className="grid grid-cols-[90px_1fr] gap-3">
            <div><label className="label">No.</label><input name="number" type="number" min={1} required defaultValue={units.length + 1} className="input" /></div>
            <div><label className="label">Unit title</label><input name="title" required className="input" /></div>
          </div>
        </ActionForm>
      </section>
    </div>
  );
}
